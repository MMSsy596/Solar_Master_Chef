# T02 — Contract v1 proposal (review required)

Task: Issue #2. Engineering branch: `feat/T02-contract`, branched from `main` SHA `053ba18327009ddb19ce507f08969188e41ef2ea`. This is a PROPOSAL, not a frozen schema or accepted recipe catalog.

## Scope and design

A single draft-07 JSON Schema (`schemas/contract.schema.json`) owns reusable definitions. Seven named entity schemas reference its definitions: Ingredient, Recipe, Source, MenuSelection, InventoryLot, AllocationResult, ShoppingList. Matching TypeScript interfaces live in `src/domain/types.ts`; `src/domain/contract.ts` uses Ajv for structural validation and performs explicit semantic/cross-record checks. `scripts/validate-content.ts` reads only local JSON; fixtures live in `tests/fixtures/`, never `content/`. No recipe engine, UI, real recipes, migration executor, or online API is added.

Canonical IDs are immutable lowercase kebab-case. Aliases are trimmed, Unicode-normalized and case-folded within one catalog, with collisions across canonical names/aliases rejected. Same spelling does not authorize substitution; purchaseGroupId must not automatically authorize stock interchange. Units distinguish mass (g/kg), volume (ml/l), piece and pack; only in-dimension g/kg or ml/l conversion is admissible in this contract. No piece-to-mass, pack-to-mass or mass-to-volume conversion is attempted without a separate reviewed factor/source contract. Quantities must be finite and nonnegative; recipe line quantities/servings must be positive. Ingredient allergen metadata can be `unknown` and strict-allergy screening must fail closed rather than treating an empty tag array as proof of safety. A seasoning line must use `scaling: review`.

Inventory `stock.kind=unknown` never means zero. Allocation results include an immutable `snapshotId`, the original inventory snapshot, per-dish assigned lot quantities, the remaining lots, and a derived shopping summary. All summary fields (`requiredTotal`, `assignedFromStock`, `shortage`, `unknownStock`, `purchaseQuantity`, `consumers`) share the same snapshot; confirmed known-stock gap is `requiredTotal - assignedFromStock`, whereas an unknown lot makes final purchase quantity `null`. Pack-rounding is only represented when package size is actually known; cannot silently invent a pack size.

`verified` or `published` requires a valid referenced Source record, reviewer identity and timestamp, a safety review, nonempty ingredient/step details and an acyclic step graph. Structural verification cannot establish factual accuracy, license or food-safety approval; content and public release retain separate independent gates. Fixtures remain `fixture` and use `.invalid` URLs where a URL-shaped example is necessary.

## Migration policy

`schemaVersion` is exactly `1` on every persisted record. Import/build validation rejects missing or unsupported versions; it never silently downgrades or guesses field mappings. A later version needs a reviewed ADR, explicit `v1 → vN` migration, fixture round-trip tests, and a separate PR. The current proposal has **no automated migration**.

## Implementation sequence / evidence

1. Commit invalid-case and valid-fixture tests first; execute CI to capture an actual RED state.
2. Add JSON Schemas, TS interfaces and runtime/CLI validators; add Ajv as a declared dependency and regenerate lockfile deterministically.
3. Run `npm ci`, `npm audit --audit-level=moderate`, `npm run validate:content`, `npm run typecheck`, `npm run lint`, `npm test -- --run`, `npm run build` in GitHub Actions; capture exact SHA and logs. Confirm sample serialization and invalid cases.
4. Open PR for owner/maintainer and AGY schema review. No editing AGY content, `docs/decisions.md`, maintainer task board or `main`. Do not merge or declare the contract frozen.

## Review decisions requested

Confirm whether the proposed required `allergenStatus` field and separate `pack` unit are acceptable to AGY; whether publishing requires an additional formal rights approval object; and whether the allocation snapshot should be embedded in results or referenced via a revisioned immutable identifier. These are explicit proposal choices, not silently approved business rules.
