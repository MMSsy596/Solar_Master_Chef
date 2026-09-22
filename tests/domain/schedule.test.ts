import { describe, it, expect } from 'vitest';
import { scheduleCooking, type ScheduleInput } from '../../src/domain/schedule';
import { recipe } from '../fixtures/contract';
import type { Recipe, CookingStep } from '../../src/domain/types';

describe('T09 - scheduleCooking DAG scheduler', () => {
  const baseStepA: CookingStep = {
    id: 'step-prep',
    titleVi: 'Sơ chế nguyên liệu',
    dependsOn: [],
    activeMinutes: 10,
    passiveMinutes: 0,
    equipment: ['knife', 'cutting-board'],
  };

  const baseStepB: CookingStep = {
    id: 'step-cook',
    titleVi: 'Nấu chín',
    dependsOn: ['step-prep'],
    activeMinutes: 20,
    passiveMinutes: 5,
    equipment: ['pot'],
  };

  const testRecipe: Recipe = {
    ...(structuredClone(recipe) as Recipe),
    id: 'scheduled-dish',
    steps: [baseStepA, baseStepB],
  };

  const baseInput = (): ScheduleInput => ({
    catalog: { recipes: [structuredClone(testRecipe)] },
    selections: [{ schemaVersion: 1, selectionId: 'sel-1', recipeId: 'scheduled-dish', servings: 4 }],
    startTimeIso: '2026-09-21T10:00:00Z',
    timeZone: 'Asia/Ho_Chi_Minh',
    sidecarAnnotations: {
      'sel-1:step-prep': { stage: 'prep', handlingType: 'raw' },
      'sel-1:step-cook': { stage: 'cook', handlingType: 'cooked' },
    },
  });

  it('schedules steps serially and computes deterministic start/end timeline with status READY', () => {
    const input = baseInput();
    const res = scheduleCooking(input);
    expect(res.ok).toBe(true);
    if (!res.ok) return;

    expect(res.value.status).toBe('READY');
    expect(res.value.timeline).toHaveLength(2);
    expect(res.value.totalDurationMinutes).toBe(35); // 10 + (20+5) = 35
    expect(res.value.timeline![0]).toMatchObject({
      selectionId: 'sel-1',
      stepId: 'step-prep',
      stage: 'prep',
      durationMinutes: 10,
      startUtc: '2026-09-21T10:00:00.000Z',
      endUtc: '2026-09-21T10:10:00.000Z',
    });
    expect(res.value.timeline![1]).toMatchObject({
      selectionId: 'sel-1',
      stepId: 'step-cook',
      stage: 'cook',
      durationMinutes: 25,
      startUtc: '2026-09-21T10:10:00.000Z',
      endUtc: '2026-09-21T10:35:00.000Z',
    });
    expect(res.value.endUtc).toBe('2026-09-21T10:35:00.000Z');
  });

  it('marks INVALID on malformed DAG (cycles, missing step dependencies)', () => {
    const cyclicRecipe: Recipe = {
      ...(structuredClone(testRecipe) as Recipe),
      id: 'cyclic-dish',
      steps: [
        { id: 's1', titleVi: 'Bước 1', dependsOn: ['s2'], activeMinutes: 5, equipment: [] },
        { id: 's2', titleVi: 'Bước 2', dependsOn: ['s1'], activeMinutes: 5, equipment: [] },
      ],
    };
    const input = baseInput();
    input.catalog.recipes = [cyclicRecipe];
    input.selections = [{ schemaVersion: 1, selectionId: 'sel-c', recipeId: 'cyclic-dish', servings: 2 }];

    const res = scheduleCooking(input);
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.value.status).toBe('INVALID');
    expect(res.value.timeline).toBeNull();
    expect(res.value.errors).toContainEqual(expect.stringMatching(/cycle/i));
  });

  it('marks INVALID on invalid timezone or malformed clock timestamp', () => {
    const badTz = baseInput();
    badTz.timeZone = 'Invalid/Zone_Name';
    const resTz = scheduleCooking(badTz);
    expect(resTz.ok).toBe(true);
    if (!resTz.ok) return;
    expect(resTz.value.status).toBe('INVALID');

    const badClock = baseInput();
    badClock.startTimeIso = 'not-a-timestamp';
    const resClock = scheduleCooking(badClock);
    expect(resClock.ok).toBe(true);
    if (!resClock.ok) return;
    expect(resClock.value.status).toBe('INVALID');
  });

  it('marks BLOCKED with timeline:null when required equipment is missing', () => {
    const input = baseInput();
    input.availableEquipment = ['knife']; // pot is required by step-cook, but missing!
    const res = scheduleCooking(input);
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.value.status).toBe('BLOCKED');
    expect(res.value.timeline).toBeNull();
    expect(res.value.errors).toContainEqual(expect.stringMatching(/missing equipment.*pot/i));
  });

  it('marks BLOCKED with timeline:null when step stage or timing is missing/unreviewed', () => {
    const input = baseInput();
    delete input.sidecarAnnotations!['sel-1:step-prep']; // missing stage annotation!
    const res = scheduleCooking(input);
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.value.status).toBe('BLOCKED');
    expect(res.value.timeline).toBeNull();
    expect(res.value.errors).toContainEqual(expect.stringMatching(/stage/i));
  });

  it('marks BLOCKED on unsafe raw-to-cooked transition on same equipment without sanitization', () => {
    const unsafeStepA: CookingStep = {
      id: 'step-raw-meat',
      titleVi: 'Thái thịt sống',
      dependsOn: [],
      activeMinutes: 10,
      passiveMinutes: 0,
      equipment: ['cutting-board'],
    };
    const unsafeStepB: CookingStep = {
      id: 'step-cooked-salad',
      titleVi: 'Thái đồ ăn chín',
      dependsOn: ['step-raw-meat'],
      activeMinutes: 10,
      passiveMinutes: 0,
      equipment: ['cutting-board'], // reused cutting-board from raw to cooked without sanitization
    };
    const unsafeRecipe: Recipe = {
      ...(structuredClone(testRecipe) as Recipe),
      id: 'cross-contact-dish',
      steps: [unsafeStepA, unsafeStepB],
    };
    const input = baseInput();
    input.catalog.recipes = [unsafeRecipe];
    input.selections = [{ schemaVersion: 1, selectionId: 'sel-x', recipeId: 'cross-contact-dish', servings: 2 }];
    input.sidecarAnnotations = {
      'sel-x:step-raw-meat': { stage: 'prep', handlingType: 'raw' },
      'sel-x:step-cooked-salad': { stage: 'prep', handlingType: 'cooked' },
    };

    const res = scheduleCooking(input);
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.value.status).toBe('BLOCKED');
    expect(res.value.timeline).toBeNull();
    expect(res.value.errors).toContainEqual(expect.stringMatching(/sanitation|cross-contact|raw/i));
  });

  it('schedules multiple dishes sequentially without overlapping', () => {
    const input = baseInput();
    input.selections = [
      { schemaVersion: 1, selectionId: 'sel-1', recipeId: 'scheduled-dish', servings: 4 },
      { schemaVersion: 1, selectionId: 'sel-2', recipeId: 'scheduled-dish', servings: 2 },
    ];
    input.sidecarAnnotations = {
      'sel-1:step-prep': { stage: 'prep', handlingType: 'raw' },
      'sel-1:step-cook': { stage: 'cook', handlingType: 'cooked' },
      'sel-2:step-prep': { stage: 'prep', handlingType: 'raw' },
      'sel-2:step-cook': { stage: 'cook', handlingType: 'cooked' },
    };

    const res = scheduleCooking(input);
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.value.status).toBe('READY');
    expect(res.value.timeline).toHaveLength(4);
    expect(res.value.totalDurationMinutes).toBe(70); // 35 * 2 = 70
  });
});
