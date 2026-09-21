# T05 Units and Portion Scaling Implementation Plan

> **For agentic workers:** use superpowers:executing-plans task-by-task; tests first, verify actual CI before review.

**Goal:** Implement deterministic, source-agnostic same-dimension quantity arithmetic and recipe scaling without altering frozen T02 contract or recipe source records.

**Architecture:** Pure `units.ts` validates and converts g/kg, ml/l, piece, pack; `scale.ts` consumes frozen `Recipe` and `Quantity`, computes servings/main-override factor and explicit unresolved `review` quantities. No persistence, catalog writes, density, yield/form transformation, pack rounding, food safety or nutrition inference.

**Tech Stack:** Node >=22, TypeScript, Vitest; no new runtime dependencies.

**Spec:** Owner-approved Issue #20, `docs/governance/NEXT_AGENT_WORK_PACKAGES_20260920.md`, main `src/domain/types.ts`, planning/02, /04 and /06.

## Global Constraints

- Start task branch from verified main `ac4b99760ddc511005d4ca5a3adf989f83c86e46`; only T05-owned files, no schema/content/board edits.
- Reject invalid numeric values and incompatible dimensions; do not convert raw/edible, lot form or unknown yield.
- Compute with native finite numeric values and no premature rounding. Document normal floating-point precision rather than claiming exact arbitrary decimals.
- For scaling, enforce frozen integer servings and recipe bounds; only one override or servings input, no ambiguous simultaneous controls.
- Review ingredients yield `quantity:null` plus `requiresReview:true`, never silently scale; duration fields stay unchanged with uncertainty warning.

## Review Focus

1. Runtime invalid Quantity units or NaN/Infinity: typed errors instead of contaminated outputs — `units.test.ts`.
2. Mass↔volume and piece/pack↔g: explicit incompatibility — `units.test.ts`.
3. Same ingredient duplicated/ambiguous main override and two simultaneous controls: reject — `scale.test.ts`.
4. Odd or extreme inferred servings, bounds, overflow: reject without NaN — `scale.test.ts`.
5. Fixture immutability and repeatability plus unscaled time/unknown nutrition: compare input and output — `scale.test.ts`.

---

### Task 1: Unit operations
**Files:** create `tests/domain/units.test.ts`, `src/domain/units.ts`.
**Interfaces:** consumes frozen `Quantity`/`Unit`; produces `convertQuantity(quantity,toUnit)`, `normalizeQuantity(quantity)`, `addQuantities(a,b)`, `multiplyQuantity(quantity,factor)`, `QuantityOperationError` with a stable code.
- [ ] Write Q09 and negative/overflow tests; run `npm test -- --run tests/domain/units.test.ts` and witness expected RED.
- [ ] Implement validation, dimensional compatibility and deterministic arithmetic with no conversion factor for unsupported dimensions.
- [ ] Run targeted tests GREEN and ensure no mutations; commit.

### Task 2: Recipe scaling
**Files:** create `tests/domain/scale.test.ts`, `src/domain/scale.ts`.
**Interfaces:** consumes frozen `Recipe` and target `{servings?:number,ingredientOverride?:{ingredientId:string,quantity:Quantity}}`; produces `ScaleResult` discriminated `ok`, unchanged metadata and lines with reviewed quantities unresolved.
- [ ] Write Q02/Q14/Q27 plus duplicate ID, conflicting override, immutability/determinism, unknown nutrition tests and capture RED.
- [ ] Implement validation with `validateRecipe`, factor, safe quantity operations, `review` pending lines and warnings. Do not mutate `Recipe`.
- [ ] Run targeted tests GREEN; commit.

### Task 3: Integration and review handoff
**Files:** this plan and only four files above.
- [ ] Run npm ci, npm audit --audit-level=moderate, npm run typecheck, npm run lint, npm test -- --run, npm run build (remote CI if local network unavailable).
- [ ] Open independent PR against `main`; verify exact-head CI, summarize actual RED/GREEN, changed filenames and limitations. Do not self-merge. T06 waits for accepted T05 API and merge.
