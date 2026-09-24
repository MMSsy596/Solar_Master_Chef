/**
 * @file schedule.ts
 * T09: Deterministic cooking schedule DAG (serial synthetic slice).
 *
 * Implements ADR #59 D2:
 * - Module-local scheduleCooking with explicit (selectionId, stepId) identity.
 * - Serial-only scheduling: steps execute strictly in sequence.
 * - DAG cycle or malformed timing/clock -> INVALID.
 * - Missing reviewed stage/timing or missing equipment or raw-to-cooked cross-contact -> BLOCKED with timeline: null.
 * - Deterministic UTC timestamps with explicit timezone confirmation.
 */

import type {
  ContractBundle,
  MenuSelection,
  ValidationResult,
  Recipe,
  CookingStep,
} from './types';

export interface StepSidecarAnnotation {
  stage: 'prep' | 'cook' | 'rest' | 'serve';
  handlingType?: 'raw' | 'cooked' | 'neutral';
  passiveMinutes?: number;
  evidenceRef?: string;
  reviewedBy?: string;
  reviewedAt?: string;
}

export interface ScheduleInput {
  catalog: Pick<ContractBundle, 'recipes'>;
  selections: MenuSelection[];
  startTimeIso: string;
  timeZone: string;
  availableEquipment?: readonly string[];
  sidecarAnnotations?: Record<string, StepSidecarAnnotation>;
}

export interface ScheduledStep {
  selectionId: string;
  stepId: string;
  recipeId: string;
  titleVi: string;
  stage: 'prep' | 'cook' | 'rest' | 'serve';
  startUtc: string;
  endUtc: string;
  durationMinutes: number;
  activeMinutes: number;
  passiveMinutes: number;
  equipment: string[];
}

export type ScheduleStatus = 'READY' | 'BLOCKED' | 'INVALID';

export interface ScheduleOutput {
  status: ScheduleStatus;
  timeline: ScheduledStep[] | null;
  totalDurationMinutes: number | null;
  endUtc: string | null;
  errors: string[];
  warnings: string[];
}

const invalidOutput = (errors: string[]): ValidationResult<ScheduleOutput> => ({
  ok: true,
  value: {
    status: 'INVALID',
    timeline: null,
    totalDurationMinutes: null,
    endUtc: null,
    errors,
    warnings: [],
  },
  errors: [],
});

const blockedOutput = (errors: string[], warnings: string[] = []): ValidationResult<ScheduleOutput> => ({
  ok: true,
  value: {
    status: 'BLOCKED',
    timeline: null,
    totalDurationMinutes: null,
    endUtc: null,
    errors,
    warnings,
  },
  errors: [],
});

const isValidIanaTimeZone = (tz: string): boolean => {
  try {
    Intl.DateTimeFormat(undefined, { timeZone: tz });
    return true;
  } catch {
    return false;
  }
};

export function scheduleCooking(input: ScheduleInput): ValidationResult<ScheduleOutput> {
  if (!input || typeof input !== 'object') {
    return { ok: false, errors: ['scheduleCooking requires an input object'] };
  }

  // 1. Clock and Timezone verification
  if (typeof input.timeZone !== 'string' || !isValidIanaTimeZone(input.timeZone)) {
    return invalidOutput([`Invalid IANA time zone: ${input.timeZone}`]);
  }

  if (typeof input.startTimeIso !== 'string' || Number.isNaN(new Date(input.startTimeIso).getTime())) {
    return invalidOutput([`Invalid start timestamp: ${input.startTimeIso}`]);
  }

  // 2. Selections and Catalog verification
  if (!input.catalog || !Array.isArray(input.catalog.recipes)) {
    return invalidOutput(['catalog with recipes array is required']);
  }
  if (!Array.isArray(input.selections)) {
    return invalidOutput(['selections array is required']);
  }

  const recipeMap = new Map<string, Recipe>(input.catalog.recipes.map(r => [r.id, r]));
  const seenSelectionIds = new Set<string>();

  for (const selection of input.selections) {
    if (!selection || typeof selection.selectionId !== 'string' || !selection.selectionId.trim()) {
      return invalidOutput(['Each selection requires a nonblank selectionId']);
    }
    if (seenSelectionIds.has(selection.selectionId)) {
      return invalidOutput([`Duplicate selectionId: ${selection.selectionId}`]);
    }
    seenSelectionIds.add(selection.selectionId);

    const recipe = recipeMap.get(selection.recipeId);
    if (!recipe) {
      return invalidOutput([`Unknown recipeId in selections: ${selection.recipeId}`]);
    }
  }

  // 3. Step DAG verification for all selected recipes
  for (const selection of input.selections) {
    const recipe = recipeMap.get(selection.recipeId)!;
    const stepById = new Map<string, CookingStep>();

    for (const step of recipe.steps) {
      if (stepById.has(step.id)) {
        return invalidOutput([`Recipe ${recipe.id} has duplicate stepId: ${step.id}`]);
      }
      if (!Number.isFinite(step.activeMinutes) || step.activeMinutes < 0) {
        return invalidOutput([`Step ${step.id} has invalid non-finite activeMinutes`]);
      }
      stepById.set(step.id, step);
    }

    // Check dependencies and detect cycles
    const state = new Map<string, 0 | 1 | 2>();
    let cycleFound = false;

    const dfs = (stepId: string) => {
      if (cycleFound) return;
      state.set(stepId, 1);
      const step = stepById.get(stepId);
      if (!step) return;

      for (const dep of step.dependsOn) {
        if (!stepById.has(dep)) {
          return;
        }
        const s = state.get(dep) ?? 0;
        if (s === 1) {
          cycleFound = true;
          return;
        }
        if (s === 0) {
          dfs(dep);
        }
      }
      state.set(stepId, 2);
    };

    for (const step of recipe.steps) {
      for (const dep of step.dependsOn) {
        if (!stepById.has(dep)) {
          return invalidOutput([`Step ${step.id} references unknown dependency: ${dep}`]);
        }
      }
    }

    for (const step of recipe.steps) {
      if ((state.get(step.id) ?? 0) === 0) {
        dfs(step.id);
        if (cycleFound) {
          return invalidOutput([`Cycle detected in cooking steps for recipe ${recipe.id}`]);
        }
      }
    }
  }

  // 4. Equipment, stage, and sanitation gate checks (BLOCKED conditions)
  const blockedReasons: string[] = [];
  const equipmentLastHandling = new Map<string, 'raw' | 'cooked' | 'neutral'>();

  const availableEquipmentSet = input.availableEquipment
    ? new Set(input.availableEquipment)
    : null;

  interface ResolvedStep {
    selectionId: string;
    step: CookingStep;
    recipeId: string;
    stage: 'prep' | 'cook' | 'rest' | 'serve';
    handlingType: 'raw' | 'cooked' | 'neutral';
    passiveMinutes: number;
  }

  const allResolvedSteps: ResolvedStep[] = [];

  for (const selection of input.selections) {
    const recipe = recipeMap.get(selection.recipeId)!;
    const stepById = new Map<string, CookingStep>(recipe.steps.map(s => [s.id, s]));

    // Topologically sort recipe steps
    const visited = new Set<string>();
    const sortedRecipeSteps: CookingStep[] = [];

    const visit = (stepId: string) => {
      if (visited.has(stepId)) return;
      const step = stepById.get(stepId)!;
      for (const dep of step.dependsOn) {
        visit(dep);
      }
      visited.add(stepId);
      sortedRecipeSteps.push(step);
    };

    for (const step of recipe.steps) {
      visit(step.id);
    }

    for (const step of sortedRecipeSteps) {
      const annotationKey = `${selection.selectionId}:${step.id}`;
      const sidecar = input.sidecarAnnotations?.[annotationKey];

      // Equipment availability check
      if (availableEquipmentSet) {
        for (const eq of step.equipment) {
          if (!availableEquipmentSet.has(eq)) {
            blockedReasons.push(`Missing equipment: ${eq} required by step ${annotationKey}`);
          }
        }
      }

      // Stage check
      const stage = sidecar?.stage;
      if (!stage || !['prep', 'cook', 'rest', 'serve'].includes(stage)) {
        blockedReasons.push(`Missing reviewed stage for step ${annotationKey}`);
      }

      // Timing check: passive duration must be reviewed
      const passiveMinutes = sidecar?.passiveMinutes !== undefined
        ? sidecar.passiveMinutes
        : step.passiveMinutes;

      if (passiveMinutes === undefined || !Number.isFinite(passiveMinutes) || passiveMinutes < 0) {
        blockedReasons.push(`Missing reviewed passive timing for step ${annotationKey}`);
      }

      // Sanitation / cross-contact check
      const handling = sidecar?.handlingType ?? 'neutral';
      for (const eq of step.equipment) {
        const lastHandling = equipmentLastHandling.get(eq);
        if (lastHandling === 'raw' && handling === 'cooked') {
          blockedReasons.push(
            `Unsafe raw-to-cooked cross-contact on equipment '${eq}' in step ${annotationKey}`
          );
        }
        if (handling !== 'neutral') {
          equipmentLastHandling.set(eq, handling);
        }
      }

      if (stage && passiveMinutes !== undefined) {
        allResolvedSteps.push({
          selectionId: selection.selectionId,
          step,
          recipeId: recipe.id,
          stage,
          handlingType: handling,
          passiveMinutes,
        });
      }
    }
  }

  if (blockedReasons.length > 0) {
    return blockedOutput(blockedReasons);
  }

  // 5. Generate serial timeline
  let cursorMs = new Date(input.startTimeIso).getTime();
  const initialStartMs = cursorMs;
  const timeline: ScheduledStep[] = [];

  for (const item of allResolvedSteps) {
    const durationMinutes = item.step.activeMinutes + item.passiveMinutes;
    const startUtc = new Date(cursorMs).toISOString();
    cursorMs += durationMinutes * 60 * 1000;
    const endUtc = new Date(cursorMs).toISOString();

    timeline.push({
      selectionId: item.selectionId,
      stepId: item.step.id,
      recipeId: item.recipeId,
      titleVi: item.step.titleVi,
      stage: item.stage,
      startUtc,
      endUtc,
      durationMinutes,
      activeMinutes: item.step.activeMinutes,
      passiveMinutes: item.passiveMinutes,
      equipment: [...item.step.equipment],
    });
  }

  const totalDurationMinutes = Math.round((cursorMs - initialStartMs) / (60 * 1000));
  const finalEndUtc = new Date(cursorMs).toISOString();

  return {
    ok: true,
    value: {
      status: 'READY',
      timeline,
      totalDurationMinutes,
      endUtc: finalEndUtc,
      errors: [],
      warnings: ['Serial scheduling only; no parallel concurrency optimization in this slice'],
    },
    errors: [],
  };
}
