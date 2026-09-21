# T08 — Shopping aggregation: design and policy proposal

**Status:** DESIGN ONLY; review required; not an implemented or approved ADR. **Issue:** #38. **Owner:** Codex for this plan and future isolated engine/tests; Maintainer owns ADR/board and contract integration; AGY owns real ingredient, pack and SKU provenance; Owner decides a material contract/UX change. **Starting baseline:** `main` `7a3508c362b3321c0f5466d2b393c316775c9e11` (21 September 2026). No real recipes verified/published; 30 QA HOLD. AGY #30/#33 are unmerged drafts, not evidence that any real SKU or package is approved.

## Purpose, immutable contracts, scope

Give users an explainable, read-only purchasing plan for a selected menu: per-dish requirements, one total of required/assigned/known missing, separate *exact amount needed* versus *label-proven amount to buy* and any surplus. A draft must never purchase, reserve or physically decrement stock. Target v1 is single-device personal use, no pricing, product links, checkout, substitution inference or automatic drink inclusion.

Read-only dependencies actually merged on main:

- `src/domain/types.ts`: `AllocationResult` contains `snapshotId`, original `inventorySnapshot`, `perDish`, `shopping: ShoppingList` and derived `remaining`; `ShoppingLine` has `ingredientId`, `requiredTotal`, `assignedFromStock`, `shortage`, `unknownStock`, `purchaseQuantity`, `consumers` (selection IDs).
- `src/domain/allocate.ts`: `allocateMenu({catalog,selections,inventorySnapshot,snapshotId,asOfDate})` creates a validated ONE-snapshot result, aggregating shopping once per canonical `ingredientId`. A safe `unknown` lot is unresolved even when expired; known expired/unsafe lots are excluded. Consumers are actual menu selection IDs, not recipe IDs.
- `src/domain/contract.ts`: v1 requires `requiredTotal = assignedFromStock + shortage`; `unknownStock => purchaseQuantity=null`; otherwise `purchaseQuantity` **equals exact shortage**, not rounded packs. The validator cross-checks per-dish vs shopping and lot conservation. `Ingredient` has `id`, `form`, optional `skuId` and `purchaseGroupId`, but `purchaseGroupId` alone is not a reviewed interchangeability or pack-sizing rule.

Do not edit v1 schemas, `allocate.ts`, `types.ts`, catalog, session records or derived `remaining` for T08. Pack conversion is a distinct, ephemeral *view model*. Never rename or overwrite v1 `purchaseQuantity`.

## Alternatives and decision proposed for review

A. **Conservative per-ingredient projection (proposed):** consume only validated `allocation.shopping.lines`, retain its ordering and exact original summaries, and optionally attach independently reviewed same-form/SKU pack evidence. No cross-ID merge. Simple, preserves v1 and makes blockers conspicuous; multiple canonical IDs remain separate until a documented rule is accepted.

B. Group all items sharing `purchaseGroupId` or normalized names: shorter list, but can mix cuts, raw/processed forms, allergens and packaging; **reject** without explicit approved equivalence and migration tests.

C. Edit frozen `ShoppingLine.purchaseQuantity` to carry pack-rounded amounts: smaller UI type, but violates currently merged validation and consumers, risks a silent contract break; **reject**. Any later cross-ID grouping or persisted package choice needs a separate Maintainer ADR/Owner acceptance and migration/test impact.

## Proposed pure interface (not yet code)

```ts
// Types local to src/domain/shopping.ts; nothing added to frozen v1 types or session JSON.
type ReviewedPackOffer = {
  ingredientId: string; form: string; skuId: string;
  packQuantity: Quantity; // net package content, NOT number of packages
  sourceId: string; evidenceReference: string;
  reviewedBy: string; reviewedAt: string; // reviewer confirms exact label/form/SKU
};
type PurchasePlanLine = {
  ingredientId: string; form: string; skuId: string | null;
  requiredTotal: Quantity; assignedFromStock: Quantity; knownShortage: Quantity;
  unknownStock: boolean; exactNeeded: Quantity | null;
  consumers: string[];
  buyQuantity: Quantity | null; packCount: number | null;
  expectedSurplus: Quantity | null;
  status: 'none-needed' | 'unresolved-stock' | 'unresolved-pack' | 'pack-rounded';
  reason?: string;
};
type PurchasePlan = { snapshotId: string; lines: PurchasePlanLine[]; warnings: string[] };
function aggregateShopping(input: {
  allocation: AllocationResult;
  ingredients: readonly Ingredient[];
  reviewedPacks: readonly ReviewedPackOffer[];
}): ValidationResult<PurchasePlan>;
```

An offer is separate input, **not a fact inferred from `Ingredient.sourceIds`, `rightsStatus`, alias, `purchaseGroupId` or a draft SKU**. The final input source/approval mechanism must be agreed with AGY/Maintainer before a real-data implementation; these fields define the evidence required rather than asserting it exists. A reviewer identifier alone does not establish genuine label evidence. Exactly one unambiguous approved offer per ingredient for MVP; zero or multiple competing offers produce `unresolved-pack`, never arbitrarily pick a product. Same `ingredientId` with another `form`/`skuId` is invalid input, not a fallback. Unconfirmed recommended drinks are absent from the allocation's selections/consumers and cannot appear in T08 output.

## Deterministic transformation, guardrails, errors

1. Require `validateAllocationResult(allocation).ok`, `snapshotId === allocation.shopping.snapshotId`, matching canonical ingredient IDs and no duplicate catalog IDs/offers. Treat structurally invalid or missing IDs as an explicit error, not empty results. Optionally check complete catalog relations using existing validators where the required inputs exist; never forge selections to make a validator pass.
2. Iterate `allocation.shopping.lines` once, without re-summing `perDish` or invoking `allocateMenu` again. Copy `requiredTotal`, `assignedFromStock`, `shortage` and `consumers` unchanged. Preserve their ordering and selection multiplicity. `remaining` MUST NOT be used as a new inventory input. No on-disk mutations or stock writes.
3. If `unknownStock=true`, set `exactNeeded=null`, `buyQuantity=null`, `packCount=null`, `expectedSurplus=null`, `status=unresolved-stock`, regardless of numeric *known gap* `shortage` or an otherwise reviewed pack. Show the known gap separately; a safe unknown expired lot stays unresolved under current v1 rather than being interpreted as zero.
4. If known shortage is zero, return `exactNeeded=0`, `buyQuantity=0`, `packCount=0`, `expectedSurplus=0` with same unit and `none-needed` even without pack evidence; no empty-cart duplicate. If positive, `exactNeeded` is **the original `purchaseQuantity`**; no packing available means `unresolved-pack` with `buyQuantity=null`, not a made-up pack or a declaration of purchase completion. UI may still display the exact missing amount.
5. Accept pack evidence only when: exact ingredient ID, canonical purchased form and nonblank confirmed `skuId` match; source exists, label reference is reviewable, approval metadata valid; pack content finite and strictly positive, compatible with exact shortage's dimension, and expressible through existing trusted `g↔kg` or `ml↔l` only. No `piece↔g`, `pack↔piece`, density, raw↔edible, cooked↔raw or item substitution conversion. For discrete `piece`/`pack`, offer content and shortage must be positive whole counts; ambiguous fractional counts block rounding. Fractional mass/volume offers can be valid only when the labeled content and precision policy are explicit; unreviewed decimals or overflow/nonfinite ratio block. Invalid offers must not silently disappear into plausible computed results: return unresolved reason or validation error according to design review.
6. Normalize compatible quantities to the existing base unit without early display rounding. For an approved offer and known positive shortage: `packCount = ceil(exactNeeded / packQuantity)` (with checked floating-point boundary, finite safe integer and conservation tests); `buyQuantity = packCount * packQuantity`; `expectedSurplus = buyQuantity - exactNeeded`. Require all finite, nonnegative, same dimension and `buy >= needed`. Display may format but never alter totals. No price, shop recommendation or purchase-action side effect.
7. A source may state package weight but not prove the recipe's edible yield or SKU allergen clearance. These remain independent QA/release gates. When no evidence is ready, block pack suggestion, not the correctness of known shortage.

## Synthetic acceptance matrix (fixtures only; NOT actual package claims)

| Case | Input | Expected |
|---|---|---|
| Q04/Q33 | two selections need 800 g + 400 g from one original safe 1,000 g lot | one T06 shopping line: required 1,200; assigned 1,000; shortage/exact needed 200; consumers contain both selection IDs; no double deduction |
| Q11 | same 200 g shortage, synthetic *reviewed* 300 g pack of matching form/SKU | original v1 purchaseQuantity remains 200 g; derived buy 300 g, packCount 1, surplus 100 g |
| Q10 | raw tomato vs sauce; pork shoulder vs belly; distinct ingredient IDs or forms | never combine, even if names/purchaseGroupId appear similar |
| Q31/Q32 | a drink is suggested but not confirmed, then explicitly added | first plan unchanged; only a *new* T06 result after explicit selection may alter consumers/shortage |
| Q34 | one safe unknown lot, including expired safe unknown | `unknownStock=true`, final needed and buy null; show known gap, no pack computation |
| Known zero | known stock 0, 200 g demand | exact needed 200; no pack evidence => buy null and `unresolved-pack` |
| No shortage | known 300 g assigned against demand 300 g | exact needed/buy/surplus zero; no proposed packages |
| Evidence invalid | SKU absent/mismatched, wrong form, pack 0/negative/NaN/Infinity, duplicate offers, incompatible units | no pack-rounded buy; report explicit error/unresolved state |
| Precision and limit | positive fractional labeled mass, fractional piece counts, large ratio near integer/overflow | mass only with approved precision policy; fractional piece/overflow rejected, no silent integer underbuy |
| Repeat/edit | same allocation invoked twice; selection edited/removed and freshly allocated from original | stable identical projection per input; changed plan only derives from fresh validated allocation |

## Proposed engineering slices and review gates

1. **This PR: design only.** Maintainer reviews strict identity, treatment of packless known shortage and error vs unresolved behavior; records any approved pack policy in a separate maintainer-owned ADR (or attaches an explicit review decision to Issue #38). Owner decides if persisted choice, cross-ID equivalence or contract change is desired. AGY provides verified package label evidence when available.
2. **Later, separate engineering PR after review/explicit synthetic-only authorization:** create `feat/T08-shopping` from fresh main; add only `src/domain/shopping.ts`, `tests/domain/shopping.test.ts`, Codex plan if required. Write RED tests for the matrix, observe failure, implement GREEN, run `npm ci`, `npm audit --audit-level=moderate`, `npm run typecheck`, `npm run lint`, `npm test -- --run`, `npm run build`, inspect exact HEAD CI and request Maintainer review. No self-merge. Do not claim local execution from CI or CI from a proposed test list.
3. **Real content is separately gated:** T03 accepted matching form/SKU/pack evidence, QA rights and food safety, and release approval. Without this, only synthetic behavior is testable; source photographs/prose and packaged purchasing remain unapproved.

**Rollback:** design PR adds only this Markdown file. Subsequent implementation would remain a pure derived adapter, removable without changing frozen catalog, session JSON or stock snapshots.
