# T07 — Deterministic recommendation: design and conditional implementation plan

**Status: DESIGN ONLY / BLOCKED on Maintainer interface sign-off.** Task [#43](https://github.com/MMSsy596/Solar_Master_Chef/issues/43); outstanding contract decisions [#51](https://github.com/MMSsy596/Solar_Master_Chef/issues/51). Owner: Dev-T07. Baseline verified before drafting: `main` `a28cd1da96f8408843dde1a609012d843573231c` (PR #56 docs only; post-merge check `validate` run #35579894832 SUCCESS). This document is a proposal, not an approved ADR, test result or license/safety attestation. Do not implement until Maintainer explicitly signs the interface on #43 and resolves the relevant interim policy on #51.

## Purpose and owned paths

Generate explainable, deterministic **suggestions**, using synthetic fixtures initially. No selection, allocation commitment, stock write, cart line, real recipe publication or AI scoring. Only new files within T07 ownership: this document, `src/domain/recommend.ts`, `tests/domain/recommend.test.ts`. Never edit `src/domain/{types,contract,scale,allocate,units}.ts`, schemas, content, QA, session, App/router, CI or board. 30 research dossiers remain QA HOLD, zero verified or published recipe JSON. Synthetic output must never leak into a production catalog.

Read-only contracts confirmed from main: `Recipe` includes status/mealTypes/ingredients/serving range, `Ingredient` exact ID/form/allowedUnits and SKU-scoped allergen metadata, `InventoryLot` has ingredient ID/form/stock/safety/expiry but **no lot SKU**, `scaleRecipe(recipe,{servings})` keeps fixed quantities and returns `null` for `review`, `allocateMenu` accepts original snapshot + explicit `asOfDate`, computes a fresh per-dish allocation without persisting, and `strictAllergySafe` is only metadata exclusion. `unknownStock=true` implies `purchaseQuantity=null`; no lot is not a proven zero. T08 buy/pack quantities are outside this module.

## Proposed isolated API — pending sign-off

```ts
interface RecommendInput {
  catalog: Pick<ContractBundle, 'ingredients' | 'recipes' | 'sources'>;
  inventorySnapshot: InventoryLot[]; // immutable ORIGINAL, not a previous remaining result
  asOfDate: string; // explicit valid YYYY-MM-DD
  servings: number; // positive safe integer, evaluated per recipe limits
  mealType?: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  availableEquipment?: readonly string[]; // omitted = not checked, NOT proven available
  excludedAllergenTags: readonly string[];
  selectedSkuByIngredient: Readonly<Record<string, string>>; // independently confirmed; NOT lot identity
  onlyOnHand?: boolean;
  includeDrinkSuggestions?: boolean;
  exposure: { kind: 'synthetic' } | { kind: 'public' }; // public HARD EMPTY in T07 v1
}
interface Recommendation {
  recipeId: string;
  kind: 'dish' | 'optional_drink';
  availability: 'sufficient' | 'shortage' | 'needs_confirmation';
  lines: Array<{
    ingredientId: string;
    required: Quantity;
    assignedFromKnownStock: Quantity;
    knownStockGap: Quantity | null; // not a final purchase quote; null if any unresolved stock
    unknownStock: boolean;
    missingEligibleLot: boolean;
  }>;
  publicEligible: false; // synthetic-only until an independently audited integration exists
  warnings: string[];
}
interface RecommendOutput {
  suggestions: Recommendation[];
  blocked: Array<{ recipeId: string; reasons: string[] }>;
}
function recommendRecipes(input: RecommendInput): ValidationResult<RecommendOutput>;
```

The earlier #43 proposal included `exposure.public.qaAcceptedRecipeIds`; **remove that field**: a caller-controlled list is a self-certification bypass. `{kind:'public'}` yields `{suggestions:[],blocked:[]}` in this slice even if the catalog carries `status:'verified'` or `'published'`. A later trusted, reviewed manifest/loader with exact recipe revision, QA + rights evidence and owner must be designed separately by Maintainer; T07 cannot invent such authority. No public blocked diagnostics or HOLD recipe IDs. Existing `publicEligible` is always `false` for synthetic results; this may be dropped if Maintainer prefers a narrower type.

## Proposed algorithm and invariants

1. Validate input shape, catalog and **original** lots with frozen `validateBundle({ ...catalog, selections: [], lots: inventorySnapshot })`, ISO `asOfDate` as in T06, integer servings and filter values; reject malformed global inputs via `ValidationResult`, sort diagnostic errors for stable output. Short-circuit public mode to empty without exposing any catalog metadata. A stricter validation boundary may be required for malicious caller-provided objects; no untrusted manifest accepted.
2. In synthetic mode only consider `status:'fixture'`. Match meal type exactly when specified. A recipe listing `drink` is a separately labeled `optional_drink` only when `includeDrinkSuggestions=true`; it never produces a selection or shopping entry. If equipment list is supplied, require every `requiredEquipment`; otherwise do not claim equipment availability. Defer time and kcal hard filters: scaling keeps times unchanged with an uncertainty warning, nutrition has no numeric kcal evidence. Request separate Maintainer approval if these filters are mandatory for this slice.
3. When excluded allergens are supplied, invoke frozen `strictAllergySafe(recipe, ingredients, excludedTags, selectedSkuByIngredient)` and reject unless **all** excluded tags are cleared with exact Ingredient ID/form/SKU scope and separately supplied selected SKU. A positive tag or missing clearance fails closed; empty tags alone never clear. Passing this is **metadata filtering only**: `InventoryLot` has no SKU, so do not infer that a physical pantry lot or prepared dish is allergen-safe. Whether any stock-backed recommendation can be shown under a strict allergy filter before lot SKU binding is an explicit #51 decision; conservative fallback is block its stock-coverage claim rather than assert allergy-safe stock.
4. Call `scaleRecipe` for each candidate with requested servings. `fixed` remains fixed. If any ingredient has `scaling:'review'` or a `null` scaled quantity, mark the candidate blocked with `manual_quantity_review` and do not silently use zero, source quantity or a fabricated override. T06 accepts explicit review overrides **after** user selection; T07 does not create them. No implicit substitutions, alias/purchaseGroup matching, food-form conversion, density, edible yield or pack rounding.
5. For an otherwise eligible candidate invoke `allocateMenu` for **one ephemeral synthetic MenuSelection**, a constant nonblank ephemeral snapshot ID and the original lots/date; inspect only `perDish[0].lines`. Never expose its `shopping`, `remaining` or synthetic `selectionId` as a user action, and never mutate stock. Multi-dish competition and no-double-deduction are T06's job after explicit menu selection, not a promise that independently suggested dishes can all be cooked together.
6. Distinguish at least: safe unexpired `known` positive, safe unexpired explicit `known 0`, safe `unknown`, missing eligible lot, and unsafe/expired-only lots. A valid known-zero eligible lot is not `unknown`. Safe unknown (including T06 uncertainty flag) or **no eligible safe unexpired lot** means `needs_confirmation` and `knownStockGap=null`; do not turn T06's arithmetic no-lot shortage into a confirmed shopping amount. A present eligible known lot with a positive residual gap may produce `shortage`, but this is only a **gap relative to recorded eligible lots**, not evidence that the entire pantry has been inventoried; no purchase order from T07. If there is an unknown lot, `knownStockGap=null` even where known stock happens to meet the requirement.
7. Aggregate status: unresolved line first -> `needs_confirmation`; otherwise positive recorded gap -> `shortage`; otherwise `sufficient`. `onlyOnHand=true` retains `sufficient` only, without claiming joint availability across multiple suggested dishes. Deterministic sort: availability order `sufficient`, `shortage`, `needs_confirmation`; then number of positive-gap lines; then lexicographic `recipeId`. Sort line IDs, reason codes and warnings deterministically, avoid sum of incompatible dimensions, locale-sensitive or random ranking. Inputs remain deep-equal to originals under both success/failure; no `Date.now`, network or persistence.

## Test-first plan (NOT YET EXECUTED)

After #43/#51 sign-off, write only `tests/domain/recommend.test.ts` using isolated synthetic fixtures; capture **actual RED** on tests failing for expected missing behavior. Cover: global validation/date/duplicate IDs; fixture-only and public empty even if a caller forges `verified`; meal/equipment; quantity known enough/partial/zero/unknown/no-lot/expired/unsafe-only; kg↔g compatibility vs g↔ml/piece↔g rejection and exact forms; scoped allergen positives/cross-contact/per-tag/missing/mismatched SKU; review `null` blocked/fixed preserved; drink optional without selection/cart; immutable original snapshot; reorder-stability (catalog, lots and recipe ingredient order); deterministic tie-breaking; unknown cannot become a definite purchase; no claim that independent suggestions share a reserved stock budget. Build minimal implementation in `src/domain/recommend.ts`, run **actual GREEN**, then `npm ci`, `npm audit --audit-level=moderate`, `npm run typecheck`, `npm run lint`, `npm test -- --run`, `npm run build`. Record actual command outputs and test counts; before PR verify main/branch, update safely, rerun checks, open review-only PR with exact HEAD and official CI. No self-merge or deployment.

## Maintainer review checklist / blockers

- [ ] #51 records authoritative manifest/revision/QA/rights trust boundary; interim T07 `public` hard-empty, not caller-provided approval IDs.
- [ ] #51 decides SKU-scoped allergy metadata filtering vs per-lot identity and whether to block stock coverage under strict allergy without lot binding. Never claim universal allergen safety.
- [ ] #51 confirms no-lot/unsafe-only vs explicit known-zero and the meaning of `knownStockGap` (not purchase quantity).
- [ ] #43 explicitly approves or adjusts API, public return shape, deterministic sort, equipment/date/time scope and test plan.
- [ ] If the approved contract requires schema/T05/T06/T10/shared-file changes, issue an ADR/owner handoff rather than modifying them here.

**Handoff:** T07 | `blocked` on interface decisions | Dev-T07 | branch `feat/T07-recommend-synthetic`, baseline main `a28cd1da96f8408843dde1a609012d843573231c` (branch plan commit tracked separately) | plan only; code/test untouched | no T07 RED/GREEN, npm or PR CI claimed | #51 + #43 Maintainer sign-off | then test RED -> code GREEN -> full validation -> independent PR review.
