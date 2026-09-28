import { describe, expect, it } from 'vitest';
import { isConversionPermitted, normalizeQuantity } from '../../src/research/quantityNormalizer.ts';
import { resolveIngredient } from '../../src/research/ingredientResolver.ts';
import { buildRecipeCandidate } from '../../src/research/recipeCandidateBuilder.ts';
import { buildResearchDossier } from '../../src/research/dossierBuilder.ts';
import { defaultIngredients } from '../../src/data/defaultCatalog.ts';
import type { DishResearchDossier, DishVariantResearch } from '../../src/research/types.ts';

describe('C04: Quantity Normalizer, Ingredient Resolver & Recipe Candidate Builder', () => {
  describe('R14-R17: Quantity Normalization & Conversion Limits', () => {
    it('normalizes ADR-009 spoons to ml (R14)', () => {
      const tsp = normalizeQuantity(1, 'tsp');
      expect(tsp.ok).toBe(true);
      expect(tsp.value).toBe(5);
      expect(tsp.unit).toBe('ml');

      const tbsp = normalizeQuantity(2, 'muỗng canh');
      expect(tbsp.ok).toBe(true);
      expect(tbsp.value).toBe(30);
      expect(tbsp.unit).toBe('ml');
    });

    it('converts kg to g and l to ml (R16)', () => {
      const kg = normalizeQuantity(1.5, 'kg');
      expect(kg.ok).toBe(true);
      expect(kg.value).toBe(1500);
      expect(kg.unit).toBe('g');

      const liter = normalizeQuantity(0.5, 'l');
      expect(liter.ok).toBe(true);
      expect(liter.value).toBe(500);
      expect(liter.unit).toBe('ml');
    });

    it('strictly blocks cross-dimension conversion tsp -> g (R15)', () => {
      const check = isConversionPermitted('tsp', 'g');
      expect(check.permitted).toBe(false);
      expect(check.reason).toContain('thể tích');
    });

    it('strictly blocks cross-dimension conversion piece -> g (R17)', () => {
      const check = isConversionPermitted('quả', 'g');
      expect(check.permitted).toBe(false);
      expect(check.reason).toContain('đơn vị đếm');
    });
  });

  describe('R18-R20: Ingredient Resolution & Domain Invariants', () => {
    it('resolves exact canonical names and aliases (R18)', () => {
      const resName = resolveIngredient('Trứng gà sống nguyên vỏ', defaultIngredients);
      expect(resName.kind).toBe('resolved');
      if (resName.kind === 'resolved') {
        expect(resName.ingredientId).toBe('egg-chicken-raw');
      }

      const resAlias = resolveIngredient('Trứng vịt nguyên vỏ sống', defaultIngredients);
      expect(resAlias.kind).toBe('resolved');
      if (resAlias.kind === 'resolved') {
        expect(resAlias.ingredientId).toBe('egg-duck-raw');
      }

      // Generic or form-divergent names suggest candidates
      const resGeneric = resolveIngredient('Trứng gà', defaultIngredients);
      expect(resGeneric.kind).toBe('candidate');
      if (resGeneric.kind === 'candidate') {
        expect(resGeneric.reason).toContain('độ chi tiết');
      }
    });

    it('flags non-mergeable cuts like thịt ba chỉ as distinct candidates without merging into thịt heo', () => {
      const res = resolveIngredient('thịt ba chỉ', defaultIngredients);
      expect(res.kind).toBe('candidate');
      if (res.kind === 'candidate') {
        expect(res.form).toBe('thịt ba chỉ');
        expect(res.reason).toContain('không được tự động gộp');
      }
    });

    it('flags non-mergeable derivatives like sốt cà chua without merging into cà chua', () => {
      const res = resolveIngredient('sốt cà chua', defaultIngredients);
      expect(res.kind).toBe('candidate');
      if (res.kind === 'candidate') {
        expect(res.reason).toContain('không được tự động gộp');
      }
    });

    it('returns unresolved for ingredients not in catalog and not matching candidates (R20)', () => {
      const res = resolveIngredient('nấm đông cô tươi', defaultIngredients);
      expect(res.kind).toBe('unresolved');
      if (res.kind === 'unresolved') {
        expect(res.rawName).toBe('nấm đông cô tươi');
      }
    });
  });

  describe('R10 & R26: Dossier Builder', () => {
    it('builds a partial dossier when blockers or missing sources exist (R26)', () => {
      const dossier = buildResearchDossier({
        request: {
          schemaVersion: 1,
          requestId: 'req-01',
          query: 'trứng chiên',
          locale: 'vi-VN',
          variantPolicy: { mode: 'discover', maxVariants: 5 },
          sourcePolicy: { maxSources: 5, maxSourcesPerVariant: 2, preferredLanguages: ['vi'], allowedSourceKinds: ['recipe'] },
          include: { variants: true, nutrition: false, safety: true, rights: true, outcome: true },
        },
        dish: { canonicalNameVi: 'Trứng chiên', aliases: [] },
        sources: [], // No sources => blocker
        variants: [],
        conflicts: [],
        unresolved: [],
        ingredientResolution: [],
        safety: { status: 'unknown', summaryVi: '', items: [], sourceRefs: [] },
        nutrition: { status: 'unknown', summaryVi: '', items: [], sourceRefs: [] },
        rights: { status: 'unknown', summaryVi: '', items: [], sourceRefs: [] },
        providerInfo: ['mock'],
      });

      expect(dossier.status).toBe('partial');
      expect(dossier.quality.blockers.length).toBeGreaterThan(0);
    });
  });

  describe('R21, R27, R28: Recipe Candidate Builder', () => {
    const createMockVariant = (overrides?: Partial<DishVariantResearch>): DishVariantResearch => ({
      variantId: 'var-tc-basic',
      nameVi: 'Trứng chiên hành',
      aliases: [],
      status: 'supported',
      sourceRefs: ['src-01'],
      mealTypes: ['breakfast', 'lunch'],
      servings: { value: 2, sourceRefs: ['src-01'], conflicts: [] },
      ingredients: [
        {
          rawText: '2 quả trứng gà',
          nameVi: 'Trứng gà',
          quantity: { rawValue: '2', normalizedValue: 2, unit: 'piece' },
          role: 'main',
          required: true,
          resolvedIngredientId: 'egg-chicken-raw',
          sourceRefs: ['src-01'],
        },
      ],
      equipment: { value: ['chảo'], sourceRefs: ['src-01'] },
      timing: {
        prepMinutes: { value: 5, sourceRefs: ['src-01'] },
        cookMinutes: { value: 5, sourceRefs: ['src-01'] },
      },
      steps: [
        {
          stepIndex: 0,
          titleVi: 'Đánh trứng',
          instructionVi: 'Đánh tan 2 quả trứng với hành và gia vị.',
          activeMinutes: 3,
          equipment: ['bát'],
          foodSafetyNotes: [],
          sourceRefs: ['src-01'],
        },
      ],
      outcome: {
        appearance: { value: ['Vàng đều'], sourceRefs: ['src-01'] },
        texture: { value: ['Mềm xốp'], sourceRefs: ['src-01'] },
        aroma: { value: ['Thơm'], sourceRefs: ['src-01'] },
        donenessCues: { value: ['Chín'], sourceRefs: ['src-01'] },
        servingNotes: { value: ['Ăn nóng'], sourceRefs: ['src-01'] },
      },
      safety: { value: ['Nấu chín kỹ'], sourceRefs: ['src-01'] },
      nutrition: { status: 'unknown', sourceRefs: [] },
      ...overrides,
    });

    const createMockDossier = (variant: DishVariantResearch): DishResearchDossier => ({
      schemaVersion: 1,
      dossierId: 'dossier-01',
      request: {
        schemaVersion: 1,
        requestId: 'req-01',
        query: 'trứng chiên',
        locale: 'vi-VN',
        variantPolicy: { mode: 'discover', maxVariants: 5 },
        sourcePolicy: { maxSources: 5, maxSourcesPerVariant: 2, preferredLanguages: ['vi'], allowedSourceKinds: ['recipe'] },
        include: { variants: true, nutrition: false, safety: true, rights: true, outcome: true },
      },
      dish: { canonicalNameVi: 'Trứng chiên', aliases: [] },
      status: 'researched',
      sources: [],
      variants: [variant],
      conflicts: [],
      unresolved: [],
      ingredientResolution: [],
      safety: { status: 'sourced', summaryVi: 'Ok', items: [], sourceRefs: ['src-01'] },
      nutrition: { status: 'unknown', summaryVi: '', items: [], sourceRefs: [] },
      rights: { status: 'sourced', summaryVi: 'Ok', items: [], sourceRefs: ['src-01'] },
      quality: {
        coverage: { identity: 1, servings: 1, quantities: 1, steps: 1, timing: 1, ingredients: 1, safety: 1, nutrition: 0, rights: 1, outcome: 1 },
        sourceCount: 1,
        independentDomainCount: 1,
        conflictCount: 0,
        unresolvedCount: 0,
        blockers: [],
        warnings: [],
      },
      generatedAt: '2026-09-27T00:00:00Z',
      generator: { engineVersion: '0.1.0', providerInfo: ['mock'] },
    });

    it('blocks candidate recipe building if servings is missing or conflicting (R21 & R27)', () => {
      const variantNoServings = createMockVariant({
        servings: { value: null, sourceRefs: [], conflicts: [] },
      });
      const dossier1 = createMockDossier(variantNoServings);
      const res1 = buildRecipeCandidate(dossier1, variantNoServings.variantId);
      expect(res1.ok).toBe(false);
      if (!res1.ok) {
        expect(res1.gaps.some((g) => g.field === 'baseServings')).toBe(true);
      }

      const variantConflictServings = createMockVariant({
        servings: { value: null, sourceRefs: [], conflicts: [2, 4] },
      });
      const dossier2 = createMockDossier(variantConflictServings);
      const res2 = buildRecipeCandidate(dossier2, variantConflictServings.variantId);
      expect(res2.ok).toBe(false);
      if (!res2.ok) {
        expect(res2.gaps.some((g) => g.gapId.includes('conflicting-servings'))).toBe(true);
      }
    });

    it('emits candidate with draft status and publicationEligible: false (R28)', () => {
      const variant = createMockVariant();
      const dossier = createMockDossier(variant);
      const res = buildRecipeCandidate(dossier, variant.variantId);

      expect(res.ok).toBe(true);
      if (res.ok) {
        expect(res.publicationEligible).toBe(false);
        expect(res.recipe.status).toBe('draft');
        expect(res.recipe.status).not.toBe('verified');
        expect(res.recipe.status).not.toBe('published');
        expect(res.recipe.safetyReview).toBeNull();
        expect(res.recipe.reviewedBy).toBeNull();
        expect(res.recipe.baseServings).toBe(2);
      }
    });
  });
});
