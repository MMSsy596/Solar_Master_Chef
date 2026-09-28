import type {
  DishVariantResearch,
  ResearchEvidenceValue,
  ResearchIngredientLine,
  ResearchStep,
} from './types.ts';
import { slugifyVietnamese } from './normalizeDishQuery.ts';

export interface RawVariantCandidate {
  nameVi: string;
  aliases?: string[];
  sourceRefs: string[];
  mealTypes?: string[];
  servings?: number | null;
  ingredients?: ResearchIngredientLine[];
  equipment?: string[];
  prepMinutes?: number | null;
  cookMinutes?: number | null;
  steps?: ResearchStep[];
  outcome?: {
    appearance?: string[];
    texture?: string[];
    aroma?: string[];
    donenessCues?: string[];
    servingNotes?: string[];
  };
  safety?: string[];
  nutrition?: {
    calories?: number | null;
    notes?: string[];
  };
}

function makeEvidenceValue<T>(value: T, sourceRefs: string[]): ResearchEvidenceValue<T> {
  return {
    value,
    sourceRefs: [...sourceRefs],
    confidence: sourceRefs.length > 1 ? 'multi-source' : sourceRefs.length === 1 ? 'single-source' : 'unknown',
  };
}

export function clusterVariants(
  dishSlug: string,
  candidates: RawVariantCandidate[],
  maxVariants = 8,
): DishVariantResearch[] {
  // Map normalized variant name to aggregated cluster
  const clusters = new Map<string, {
    nameVi: string;
    aliases: Set<string>;
    sourceRefs: Set<string>;
    mealTypes: Set<string>;
    servingsValues: Array<{ val: number; sourceRefs: string[] }>;
    ingredients: ResearchIngredientLine[];
    equipment: Set<string>;
    prepMinutes: Array<{ val: number; sourceRefs: string[] }>;
    cookMinutes: Array<{ val: number; sourceRefs: string[] }>;
    steps: ResearchStep[];
    outcomeAppearance: Set<string>;
    outcomeTexture: Set<string>;
    outcomeAroma: Set<string>;
    outcomeDonenessCues: Set<string>;
    outcomeServingNotes: Set<string>;
    safety: Set<string>;
    calories: number | null;
    nutritionNotes: Set<string>;
  }>();

  for (const c of candidates) {
    const normName = c.nameVi.normalize('NFC').trim().toLocaleLowerCase('vi');
    if (!normName) continue;

    let cluster = clusters.get(normName);
    if (!cluster) {
      cluster = {
        nameVi: c.nameVi.trim(),
        aliases: new Set<string>(),
        sourceRefs: new Set<string>(),
        mealTypes: new Set<string>(),
        servingsValues: [],
        ingredients: [],
        equipment: new Set<string>(),
        prepMinutes: [],
        cookMinutes: [],
        steps: [],
        outcomeAppearance: new Set<string>(),
        outcomeTexture: new Set<string>(),
        outcomeAroma: new Set<string>(),
        outcomeDonenessCues: new Set<string>(),
        outcomeServingNotes: new Set<string>(),
        safety: new Set<string>(),
        calories: null,
        nutritionNotes: new Set<string>(),
      };
      clusters.set(normName, cluster);
    }

    // Merge source references
    for (const s of c.sourceRefs) cluster.sourceRefs.add(s);
    if (c.aliases) {
      for (const a of c.aliases) cluster.aliases.add(a.trim());
    }
    if (c.mealTypes) {
      for (const m of c.mealTypes) cluster.mealTypes.add(m);
    }

    if (c.servings !== undefined && c.servings !== null) {
      cluster.servingsValues.push({ val: c.servings, sourceRefs: c.sourceRefs });
    }

    if (c.prepMinutes !== undefined && c.prepMinutes !== null) {
      cluster.prepMinutes.push({ val: c.prepMinutes, sourceRefs: c.sourceRefs });
    }

    if (c.cookMinutes !== undefined && c.cookMinutes !== null) {
      cluster.cookMinutes.push({ val: c.cookMinutes, sourceRefs: c.sourceRefs });
    }

    if (c.ingredients) {
      for (const ing of c.ingredients) {
        // Only add if not already in list
        const exists = cluster.ingredients.some(
          (item) => item.nameVi.toLowerCase() === ing.nameVi.toLowerCase(),
        );
        if (!exists) {
          cluster.ingredients.push(ing);
        }
      }
    }

    if (c.equipment) {
      for (const eq of c.equipment) cluster.equipment.add(eq.trim());
    }

    if (c.steps && cluster.steps.length === 0) {
      cluster.steps = [...c.steps];
    }

    if (c.outcome) {
      if (c.outcome.appearance) for (const item of c.outcome.appearance) cluster.outcomeAppearance.add(item);
      if (c.outcome.texture) for (const item of c.outcome.texture) cluster.outcomeTexture.add(item);
      if (c.outcome.aroma) for (const item of c.outcome.aroma) cluster.outcomeAroma.add(item);
      if (c.outcome.donenessCues) for (const item of c.outcome.donenessCues) cluster.outcomeDonenessCues.add(item);
      if (c.outcome.servingNotes) for (const item of c.outcome.servingNotes) cluster.outcomeServingNotes.add(item);
    }

    if (c.safety) {
      for (const s of c.safety) cluster.safety.add(s.trim());
    }

    if (c.nutrition?.calories !== undefined && c.nutrition.calories !== null && cluster.calories === null) {
      cluster.calories = c.nutrition.calories;
    }
    if (c.nutrition?.notes) {
      for (const n of c.nutrition.notes) cluster.nutritionNotes.add(n);
    }
  }

  // Convert clusters into DishVariantResearch array
  const variants: DishVariantResearch[] = [];

  for (const cluster of clusters.values()) {
    const sourceRefs = Array.from(cluster.sourceRefs).sort();
    const variantSlug = slugifyVietnamese(cluster.nameVi);
    const variantId = `var-${dishSlug}-${variantSlug}`;

    // Status: R25 - If 0 sources, must be incomplete / hypothesis!
    let status: DishVariantResearch['status'] = 'supported';
    if (sourceRefs.length === 0) {
      status = 'incomplete';
    }

    // Servings resolution
    let resolvedServings: number | null = null;
    const servingsConflicts: unknown[] = [];
    if (cluster.servingsValues.length > 0) {
      const distinctServings = Array.from(new Set(cluster.servingsValues.map((s) => s.val)));
      if (distinctServings.length === 1) {
        resolvedServings = distinctServings[0];
      } else {
        // Conflicting servings: DO NOT average! Keep conflict
        servingsConflicts.push(...cluster.servingsValues);
        status = 'conflicting';
      }
    }

    // Prep / cook minutes resolution
    const prepMinVal = cluster.prepMinutes.length > 0 ? cluster.prepMinutes[0].val : null;
    const cookMinVal = cluster.cookMinutes.length > 0 ? cluster.cookMinutes[0].val : null;

    variants.push({
      variantId,
      nameVi: cluster.nameVi,
      aliases: Array.from(cluster.aliases).sort(),
      status,
      sourceRefs,
      mealTypes: Array.from(cluster.mealTypes).sort(),
      servings: {
        value: resolvedServings,
        sourceRefs,
        conflicts: servingsConflicts,
      },
      ingredients: cluster.ingredients,
      equipment: makeEvidenceValue(Array.from(cluster.equipment).sort(), sourceRefs),
      timing: {
        prepMinutes: makeEvidenceValue(prepMinVal, sourceRefs),
        cookMinutes: makeEvidenceValue(cookMinVal, sourceRefs),
      },
      steps: cluster.steps,
      outcome: {
        appearance: makeEvidenceValue(Array.from(cluster.outcomeAppearance).sort(), sourceRefs),
        texture: makeEvidenceValue(Array.from(cluster.outcomeTexture).sort(), sourceRefs),
        aroma: makeEvidenceValue(Array.from(cluster.outcomeAroma).sort(), sourceRefs),
        donenessCues: makeEvidenceValue(Array.from(cluster.outcomeDonenessCues).sort(), sourceRefs),
        servingNotes: makeEvidenceValue(Array.from(cluster.outcomeServingNotes).sort(), sourceRefs),
      },
      safety: makeEvidenceValue(Array.from(cluster.safety).sort(), sourceRefs),
      nutrition: {
        status: cluster.calories !== null ? 'known' : 'unknown',
        calories: cluster.calories,
        notes: Array.from(cluster.nutritionNotes),
        sourceRefs: cluster.calories !== null ? sourceRefs : [],
      },
    });
  }

  // R24: Deterministic ordering: most supported first, then alphabetical by nameVi
  variants.sort((a, b) => {
    if (b.sourceRefs.length !== a.sourceRefs.length) {
      return b.sourceRefs.length - a.sourceRefs.length;
    }
    return a.nameVi.localeCompare(b.nameVi, 'vi');
  });

  return variants.slice(0, maxVariants);
}
