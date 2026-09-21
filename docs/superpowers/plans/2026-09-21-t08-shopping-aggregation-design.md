# T08 — Shopping aggregation: design review and decision requests

**Status:** DESIGN ONLY / DRAFT / NOT APPROVED. **Issue:** #38; **design PR:** #41. **Owner:** Codex owns this plan and (only after gate) `src/domain/shopping.ts` plus `tests/domain/shopping.test.ts`. Maintainer owns architectural review, any ADR and `docs/task-board.md`; AGY owns `content/` and actual purchased form/SKU/pack provenance; QA audits food safety, source and rights; Project Owner approves material contract/UX changes and release. The PR was created from `main` `7a3508c362b3321c0f5466d2b393c316775c9e11`. On 2026-09-21, live main had advanced to `6c451e5392be9ff97b702cc04ebe93fef29d565f` (governance, research and board changes; no T02/T06 code change in that comparison). Recheck both refs, exact diff and CI before review/merge; these SHAs are evidence at a point in time, not live pointers.

**Evidence boundary:** T02 #19, T05 #28, T06 #35 and T10 #31 have merged in their respective technical scopes. AGY JSON #30/#33 remain draft, 30/30 research recipes remain QA HOLD, zero verified/published, no approved real pack/SKU or image/prose rights. Existing PR #41 CI `35560018768` succeeded for its *previous* HEAD `804bf2990c36a37c140d1c5bd67cc55568de924c`; that run MUST NOT be described as CI for this revision. No local npm/product tests were performed for this design document.

## 1. Intended outcome, actual frozen dependency and conflict resolution

The user sees (a) requirements/allocations/known shortage for each dish, (b) the ONE T06 aggregate for the menu and actual `selectionId` consumers, and (c) an optional derived purchase-pack suggestion only if identity and package evidence are approved. A shopping plan does not execute a purchase, reserve/consume stock, set checklist completion, generate prices/links or persist inferred facts.

Merged `src/domain/types.ts` and `src/domain/contract.ts` define `AllocationResult.shopping: ShoppingList` and `ShoppingLine` with `ingredientId`, `requiredTotal`, `assignedFromStock`, `shortage`, `unknownStock`, `purchaseQuantity`, `consumers`. Validator enforces `requiredTotal = assignedFromStock + shortage` and **known: `purchaseQuantity` exactly equals `shortage`; unknown: `purchaseQuantity = null`**. T06 `allocateMenu({catalog,selections,inventorySnapshot,snapshotId,asOfDate})` aggregates once from original snapshot; safe unknown quantity remains unresolved even when its lot is expired under current validator. Exclude expired or non-safe *known* lots from automatic assignment. `remaining` is a computed result, NEVER a fresh stock input. `Ingredient` carries canonical `id`, `form` and optional `skuId`; `InventoryLot` and `ShoppingLine` do **not** preserve per-lot SKU. `purchaseGroupId`, alias and a similar display name do not establish interchangeable forms or pack content.

**Conflict note:** the historical *proposed* `docs/planning/02_ARCHITECTURE_CONTRACTS.md` illustrates a pack-rounded `purchaseQuantity`, but the subsequently merged T02 v1 types/validator and `docs/decisions.md` specify exact shortage. Apply frozen code, not the older example. Maintainer may record a separate ADR if broadening behavior; this PR does not rewrite the historical document or schema.

**Approach A (recommend for review):** immutable per-`ingredientId` projection of ONE valid T06 allocation, with optional ephemeral buy-pack model and explicit unknown/unresolved states. Retain input line order and consumer selection IDs; never combine distinct canonical IDs. **Approach B:** consolidate `purchaseGroupId`/aliases: reject in MVP because identity, form, allergen and substitution evidence are missing. **Approach C:** overwrite v1 `purchaseQuantity` with rounded buy quantity: reject because it breaks frozen validation and downstream meaning. A future approved cross-ID equivalence, persisted offer choice, or schema change requires Maintainer ADR, migration/consumer impact, tests and Owner approval when material.

## 2. Proposed local-only API (requires Maintainer review, not committed code)

```ts
// These types would live ONLY in src/domain/shopping.ts; NOT schemas/types.ts/session JSON.
type ReviewedPackOffer = {
  ingredientId: string;
  form: string;
  skuId: string;
  packContent: Quantity; // amount of matching ingredient per ONE retail package
  retailUnit: 'pack'; // packaging/count axis, NOT a conversion from Quantity.unit
  sourceId: string; labelEvidenceRef: string;
  reviewedBy: string; reviewedAt: string; // metadata, NOT proof by itself
};
type PurchasePlanLine = {
  ingredientId: string; form: string; skuId: string | null;
  requiredTotal: Quantity; assignedFromStock: Quantity;
  knownShortage: Quantity; unknownStock: boolean;
  exactNeeded: Quantity | null; consumers: string[];
  buyQuantity: Quantity | null; packCount: number | null;
  expectedSurplus: Quantity | null;
  status: 'none-needed' | 'unresolved-stock' | 'unresolved-pack' |
          'unresolved-precision' | 'pack-rounded';
  reason?: string;
};
type PurchasePlan = { snapshotId: string; lines: PurchasePlanLine[]; warnings: string[] };
function aggregateShopping(input: {
  allocation: AllocationResult; // exactly one T06 result
  ingredients: readonly Ingredient[]; sources: readonly Source[];
  reviewedPacks: readonly ReviewedPackOffer[];
  eligibleSelectionIds: readonly string[]; // explicit menu-add/confirmation whitelist
}): ValidationResult<PurchasePlan>;
```

The whitelist is an upstream T12/T13 integration requirement: consumers must represent selections explicitly added by the user; an unconfirmed recommended drink MUST NOT be included. T08 itself cannot deduce drink confirmation from `AllocationResult` (it contains no recommendation/confirmation event or recipe meal type). Reject any allocation consumer not in the supplied eligible selection set, and test that upstream only constructs this set on explicit user action; this is a **caller/UI trust boundary**, not cryptographic proof. The `Source` array checks existence/shape and `sourceId` reference only: a source URL, `rightsStatus`, nonblank reviewer, or an `approved` flag supplied by an arbitrary caller cannot prove a real product label. AGY + QA must review the real evidence out of band before offers are accepted into an approved catalog. Until such a mechanism exists, use synthetic offers only.

A canonical ingredient must be unique in the provided catalog and must match the shopping `ingredientId`. `Ingredient.form` must equal offer `form`, and **both ingredient and offer must have the same nonblank, independently confirmed `skuId`**. No SKU => still show known need, but derived buy is unresolved. Two canonical ingredient IDs with identical SKU are still two T06 lines: do not pool because the frozen allocation/stock identity is ingredient-ID scoped. Two different SKUs for one canonical ingredient cannot be disambiguated by T06's lot/shopping records: fail closed, request an AGY identity decision, do not assume a preferred product. `purchaseGroupId` is for display at most, never authorization to pool, substitute or merge quantities.

## 3. Decision proposal: errors, stock, purchase and package evidence

1. **Reject entire input with `ValidationResult.ok=false`** for malformed allocation/contract, mismatched shopping vs allocation snapshot IDs, duplicate/missing ingredient identities, catalog ingredient failing validation, missing shopping ingredient, bad or duplicate selection whitelist IDs, consumer not in whitelist, inconsistent required/assigned/shortage, or nonfinite/negative core quantities. Run `validateAllocationResult`; where a full catalog bundle is actually available, call its validator with the true corresponding selections and lots rather than inventing inputs. Check every provided ingredient and source with v1 validators; reject malformed source registries. Preserve original error evidence.
2. **Return a valid line with explicit unresolved status** for otherwise valid core inputs when pack is missing, unsupported, multiple competing offers, mismatched form/SKU/unit, missing approval evidence, fractional precision outside accepted policy, or excess integer range. Reject malformed offer metadata at input level if it prevents identity attribution (e.g., blank ingredient ID); never silently skip an invalid offer to choose another. Duplicate offers for the same exact identity yield `unresolved-pack` (not arbitrary first-match), even if numbers match. Unreferenced/orphan offers must not be treated as substitutions: report error, not a plausible buy result. Maintain a diagnostic `reason`; do not call unresolved `buyQuantity=0` or mark it purchased.
3. **Stock precedence:** first branch on `unknownStock=true`: copy numeric `shortage` only as `knownShortage` (a known-stock gap, NOT the final need); set `exactNeeded`, `buyQuantity`, `packCount`, `expectedSurplus` all `null`, status `unresolved-stock` regardless of available pack or zero known gap. The current T06 validator flags safe unknown lot even if expired: disclose this conservative caveat; fixing expiry semantics belongs to a separate reviewed T06 contract/task, NOT T08. Other unsafe/expiry-excluded known lots never become allocatable or a hidden zero-stock assertion.
4. **Known shortage zero:** `exactNeeded`, `buyQuantity`, `expectedSurplus` are zero in the same base unit, `packCount=0`, status `none-needed`, no pack evidence required. **Known shortage positive:** `exactNeeded` is a copy of original numeric `purchaseQuantity`/`shortage` (same unit); no acceptable offer => `buyQuantity/packCount/expectedSurplus=null`, status `unresolved-pack` or `unresolved-precision`. UI labels known exact missing separately and invites package check; null is never presented as zero or a ready-to-buy pack.
5. **Pack evidence gate:** AGY supplies original packaging label/authoritative product listing reference tied to exact ingredient/form/SKU, labeled *net usable content* and its explicit unit, dated evidence and a real review trail. Source ID must resolve to a provided source, label reference must be directly reviewable and specific to the product; approval metadata must be validated and independently verified before real use. Distinguish a packaging label (what is sold) from edible yield, food safety, allergen clearance and rights to reuse images/prose: one cannot imply the others. No invented SKU, pack size, density, trimming factor, count-to-mass coefficient, real price, inventory or seller availability. Retail package count uses `packCount` and `retailUnit='pack'`; `packContent.unit` is g/kg, ml/l or `piece`, **not** an invented `pack -> piece/gram` conversion. If the required ingredient quantity itself has unit `pack`, its pack-of-packs semantics are unresolved in this MVP and need separate evidence/policy.
6. **Units and form:** permit only `g<->kg`, `ml<->l`, or identical `piece` through existing trusted `normalizeQuantity`; verify same dimension and exact form/SKU before numeric calculation. Reject g↔ml, piece↔g, piece↔pack, raw↔cooked, purchased↔edible, substitution and portion/yield inference. Piece counts must be whole safe integers. Preserve source units as evidence; normalize computation only, use consistent base unit for derived quantities and never change `ShoppingLine`.
7. **Read-only and identity invariants:** iterate T06 `shopping.lines` once, never re-sum `perDish`, never call allocation again from `remaining`, never mutate allocation/catalog/pack offers or write session/stock. Copy per-dish details from *that same allocation* only in UI; don't manufacture a second per-dish shopping result. Repeat identical input produces identical output; editing/removing menu/adding a confirmed drink requires a NEW T06 allocation from its original snapshot and explicit date, not incremental subtraction. `snapshotId` does not prove date/currentness or durable identity across reload; T10 v1 does not persist `asOfDate` or `snapshotId`, so T12 must re-confirm date/reallocate before final confirmation. T08 must not claim real-time inventory.

## 4. Precision and arithmetic — explicit conservative synthetic-only policy for approval

**Proposed initial policy:** pack rounding only when normalized `exactNeeded` and `packContent` are finite, positive, **integer quantities in base g/ml/piece**, and each is a safe integer (`Number.isSafeInteger`). For fractional mass/volume demand or labeled pack content, preserve known exact shortage but set `unresolved-precision`; request a later documented decimal-scale/precision ADR plus fixtures and source granularity. Fractional pieces are unsupported. This is intentionally restrictive, not a claim that every real g/ml label is integral. No hidden epsilon or conventional UI rounding may turn a fractional need into an integer. Invalid zero/negative/NaN/Infinity pack evidence => explicit unresolved/error, never divide by it.

For valid positive integer `needed` and `pack` use `count = Math.floor((needed - 1) / pack) + 1`; this avoids unsafe `needed + pack - 1` and avoids floating division `ceil` close to an integer boundary. Reject if count is not a safe integer, if `count > Math.floor(Number.MAX_SAFE_INTEGER / pack)`, or if computed `buy = count * pack`, `surplus = buy - needed` violate safety/nonnegative checks. Require `buy >= needed` and `(count - 1) * pack < needed <= count * pack`. Return count as packages and buy/surplus in the normalized ingredient base unit, with no display rounding in stored totals. Overflow or fractional cases fail closed per-line. Maintainer may select a rigorously tested decimal integer/BigInt policy instead, but this MUST be decided *before* code, not improvised during implementation.

**Example, synthetic evidence only:** two selected dishes 800 g + 400 g from one ORIGINAL known safe 1,000 g lot => total required 1,200 g, assigned 1,000 g, shortage/purchaseQuantity 200 g and two original selection IDs. Given a separately approved synthetic exact-form/SKU 300 g retail pack => derived `exactNeeded=200 g`, `packCount=1`, `buyQuantity=300 g`, `expectedSurplus=100 g`; the original `purchaseQuantity` remains 200 g. If evidence is missing, the same 200 g known shortage remains, but derived buy is null, not guessed.

## 5. Synthetic RED→GREEN acceptance matrix (not tests already run)

| Cases | Fixture / adversarial condition | Required assertion |
|---|---|---|
| Q04, Q33 | 800+400 g, one original 1,000 g safe lot, two distinct selection IDs | T06 validates 1,200 required / 1,000 assigned / 200 short, one shopping ID, both consumers; T08 projects unchanged, never allocates stock twice. |
| Q11 | 200 g known short; *synthetic* same-ID/form/SKU reviewed 300 g pack | v1 purchaseQuantity 200; derived count 1, buy 300, surplus 100. |
| Q10 | raw tomato vs tomato sauce; pork shoulder vs pork belly, same alias/group; distinct IDs | No merge or substitution even with shared purchaseGroupId; mismatch offer never accepted. |
| Q31 | suggested drink not explicitly added | No T06 selection/eligible ID for drink; plan and shopping unchanged; forced unconfirmed consumer is rejected. |
| Q32 | user explicitly adds drink consuming ingredient already needed by another dish | Fresh allocation from original 1,000 g snapshot; shared stock never overallocated; consumer IDs reflect new explicit selection. |
| Q34 | safe unknown stock, including an expired safe unknown lot, plus known gap | Final exactNeeded and all pack totals null; knownShortage remains visible and is NOT a final buying recommendation. |
| Known-zero vs no-need | 0 g in known stock with 200 g demand; separately fully assigned 300/300 g | Zero stock => exact need 200, packless derived buy null; zero shortage => all outputs zero with no package. |
| SKU and evidence | no catalog SKU; different SKU; wrong form; missing label reference/source/reviewer; two offers; orphan offer | Unresolved or explicit invalid-input error per §3; never first-offer, cross-SKU or invented pack. |
| Dimensions | kg/g, l/ml valid; piece↔g, pack↔piece, g↔ml and raw↔cooked unsupported | Only same dimension + form/SKU may round; incompatible inputs fail closed. |
| Arithmetic | 0/negative/NaN/Infinity, fractional piece, fractional base g/ml, ratio at integer boundary, overflow | Nonpositive/invalid offers blocked; fractional/overflow unresolved; safe integer count does not underbuy or produce Infinity. |
| Mutation/reload | same projection twice, menu edits/removes, stale date after T10 reload | Deterministic no mutation; rerun T06 original snapshot/date; no asserted durable/current inventory. |

Additional unit assertions: `validateAllocationResult` remains true before/after projection; full input deep-equals its pre-call value; stable line ordering and unique IDs; output uses original `consumers`; no extra item/side effect; `buyQuantity` is never mistaken for T02 `purchaseQuantity`. Synthetic fixtures are engineering examples, not real SKU or safe recipe verification.

## 6. Decision log / review gates / ownership

| Decision / question | Proposed choice | Who must decide or supply evidence | Status |
|---|---|---|---|
| D1 identity, Q10 | Same canonical `ingredientId` ONLY; exact `form` and confirmed `skuId` required for pack rounding; never purchaseGroup/alias substitution | Maintainer reviews; AGY verifies ID/form/SKU; Owner for future cross-ID UX | OPEN |
| D2 unknown/expiry, Q34 | `unknownStock` wins over known gap; pack null; preserve T06 expired-safe-unknown behavior and warn | Maintainer; separate T06 owner/ADR only if semantics change | OPEN |
| D3 packless vs invalid | Packless known shortage remains exact with buy=null; ambiguous offers unresolved; malformed identity inputs fail | Maintainer confirms error taxonomy and UI T13 handling | OPEN |
| D4 precision/limit, Q11 | Integer normalized base unit + safe-integer checked arithmetic only in first synthetic slice; fractional => unresolved-precision | Maintainer; Owner if UX restriction unacceptable / decimal policy needed | OPEN |
| D5 provenance | Real offer requires AGY exact label net content, product form/SKU, source and review; QA independent source/rights/safety; no real offer currently | AGY + QA; Maintainer evidence acceptance | BLOCKED for real data |
| D6 drink consumer, Q31–32 | Upstream explicit add/confirm whitelist; T08 rejects noneligible consumer; fresh T06 only | Maintainer/T12/T13 integration owner; Owner if changing UX | OPEN |
| D7 compatibility, Q04/Q33 | No schema/allocator/IndexedDB change; derived T08 ephemeral projection only | Maintainer records scope decision; Owner only for material change | OPEN |

No ADR has been adopted by this document. If Maintainer accepts D1–D7 without a shared contract change, record exact acceptance on #38/#41 (and make a focused maintainer-owned ADR if required by governance). If changing `ShoppingLine`, canonical identity, persistence, expiry meaning, precision policy beyond this narrow isolated API or drink confirmation UX, pause code and request focused ADR with migration tests and Owner decision. The old planning formula is not itself authorization to bypass the frozen contract.

**Allowed file ownership:** Codex changes *this single Markdown plan on PR #41*. After acceptance and explicit synthetic-only authorization, a separate clean-main `feat/T08-shopping` PR may change **only** `src/domain/shopping.ts` and `tests/domain/shopping.test.ts` (any extra file needs owner agreement before writing). Maintainer solely edits ADR/board; AGY solely edits actual `content/` pack/SKU references; T06/T12/T13 owners keep their engine/UI files. No schema, `types.ts`, `allocate.ts`, `contract.ts`, `session.ts`, shared UI, content, governance or CI edits in this PR. No merge, deployment, purchases, fees or public publish.

**Implementation gate (NOT MET):** Maintainer accepts API, D1–D7 and explicitly authorizes *synthetic-only engineering* (or later AGY+QA real-data proof and necessary ADR). Then fetch main safely, create separate fresh branch, write behavioral tests RED and capture actual failing output, implement GREEN, run `npm ci`, `npm audit --audit-level=moderate`, `npm run typecheck`, `npm run lint`, `npm test -- --run`, `npm run build`; verify separate code PR exact HEAD/diff/official CI and await review. Never describe a proposed test as executed or an old PR CI as evidence of new commits.

**Rollback:** close design PR #41 without merge, leaving runtime unchanged; if merged docs are later withdrawn, use a reviewed revert of its single file. A later isolated T08 engine can be removed by a separate reviewed code revert; no schema/session migration or physical stock restore should be needed because the projection is pure and ephemeral. Any future persisted purchase or identity change needs its own rollback and migration plan. **Handoff:** T08 `review` (design only), engineering `blocked` pending decisions above; owner Codex; design branch/PR #41; only this plan file; prior-doc CI is not this revision's CI; next Maintainer reviews D1–D7 and either scopes synthetic code or issues ADR/Owner decision.