# T02 — Contract v1 proposal (review required)

Task: Issue #2. Engineering branch: `feat/T02-contract`, branched from `main` SHA `053ba18327009ddb19ce507f08969188e41ef2ea`. This is a PROPOSAL, not a frozen schema or accepted recipe catalog.

## Scope and design

A draft-07 JSON Schema (`schemas/contract.schema.json`) owns reusable definitions. Seven named entity schemas reference its definitions: Ingredient, Recipe, Source, MenuSelection, InventoryLot, AllocationResult, ShoppingList. Matching TypeScript interfaces live in `src/domain/types.ts`; `src/domain/contract.ts` uses Ajv for structural validation and performs explicit semantic/cross-record checks. `scripts/validate-content.ts` reads only local JSON; fixtures live in `tests/fixtures/`, never `content/`. No recipe engine, UI, real recipes, migration executor, or online API is added.

Canonical IDs are immutable lowercase kebab-case. Aliases are trimmed, Unicode-normalized and case-folded within one catalog, with collisions across canonical names/aliases rejected. Same spelling does not authorize substitution; purchaseGroupId must not automatically authorize stock interchange. Units distinguish mass (g/kg), volume (ml/l), piece and pack; only same-dimension g/kg or ml/l conversion is admissible in v1. No piece-to-mass, pack-to-mass or mass-to-volume conversion is attempted without a separately reviewed factor/source contract. Quantities must be finite and nonnegative; recipe line quantities/servings must be positive. Ingredient allergen metadata can be `unknown` and strict-allergy screening fails closed rather than treating an empty tag array as proof of safety. Seasoning lines must use `scaling: review`.

Inventory `stock.kind=unknown` never means zero. Allocation results include an immutable `snapshotId`, the original inventory snapshot, per-dish assigned lot quantities, remaining lots, and a shopping summary. All summary fields (`requiredTotal`, `assignedFromStock`, `shortage`, `unknownStock`, `purchaseQuantity`, `consumers`) share the same snapshot; confirmed known-stock gap equals `requiredTotal - assignedFromStock`, whereas an unknown lot makes final purchase quantity `null`.

**Unfrozen pack-size semantics:** The current validator enforces `purchaseQuantity >= shortage` for known stock and `purchaseQuantity=null` for unknown stock, but has no packSize field or provenance. It cannot prove that a rounded amount corresponds to a real package. Do not invent pack sizes. Reviewer must approve a user-provided or sourced pack-size representation and rounding validation before T08 uses this field for actual package quantities.

`verified` or `published` requires a referenced Source record, reviewer identity and timestamp, safety-review metadata, ingredient/step entries and an acyclic step graph. These structural checks do **not** prove factual accuracy, detailed instructions, reuse rights or food-safety approval; content and public-release decisions retain separate independent gates. Fixtures remain `fixture` and use `.invalid` URLs where a URL-shaped example is necessary. Expired-lot eligibility by a reproducible snapshot date is owned by the later T06 allocation engine; T02 checks expiry-date syntax, not whether a lot is currently safe.

## Migration policy

`schemaVersion` is exactly `1` on every persisted record. Import/build validation rejects missing or unsupported versions; it never silently downgrades or guesses field mappings. A later version needs a reviewed ADR, explicit `v1 → vN` migration, fixture round-trip tests, and a separate PR. This proposal has **no automated migration**.

## Verified implementation / evidence

- Test/fixture commit preceded implementation; first standard PR CI **RED** because the production module did not yet exist: https://github.com/MMSsy596/Solar_Master_Chef/actions/runs/35515664625 (TS2307).
- Seven schema wrappers, reusable definitions, typed entities, cross-entity validation, local CLI, synthetic positive and negative fixtures, declared Ajv and lockfile committed to branch. Temporary write-enabled lockfile and patch workflows were subsequently deleted; final tree retains only read-only standard CI.
- Latest verified standard PR CI before this documentation-only commit: https://github.com/MMSsy596/Solar_Master_Chef/actions/runs/35516216787 — `npm ci`, `npm audit --audit-level=moderate`, `npm run typecheck`, `npm run lint`, `npm test -- --run` (13 tests pass across 2 files), and `npm run build` (including `validate:content`) passed. Audit reported zero known vulnerabilities against that lockfile. Verify newest HEAD again after documentation updates.
- Empty `content/` passes structural validation with 0 recipes; this explicitly does NOT assert published/verified recipes or successful source QA. The historic first RED was typecheck, not observed execution of failing Vitest assertions.
- No AGY `content/`, `docs/decisions.md`, `docs/task-board.md` or `main` were changed. No deployed preview and no schema freeze claimed.

## Decisions for independent architecture/AGY review

1. Confirm the mandatory `allergenStatus` and separate `pack` unit, including whether AGY's candidate ingredient identities can supply this metadata without false safety assurance.
2. Agree on explicit provenance and rounding checks for packSize / purchaseQuantity, and whether purchaseGroupId must remain grouping-only rather than stock equivalence.
3. Decide whether `published` needs a separate rights-approval record and whether verified steps need a mandatory instruction text beyond `titleVi` (current checks only guarantee nonempty titles and a step DAG).
4. Confirm embedded inventorySnapshot versus immutable revisioned snapshot reference; define reproducible `asOfDate` for T06 expiry gating.
5. Agree that actual recipe sources, license, food safety and verified status still need independent audit. No self-review, auto-merge or contract freeze.
