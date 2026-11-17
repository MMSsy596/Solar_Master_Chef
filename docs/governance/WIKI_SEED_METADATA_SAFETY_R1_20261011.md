# WIKI / SEED / METADATA — Deferred safety and provenance gate

Maintainer audit date: 2026-10-11 (Asia/Ho_Chi_Minh).  
Status: **DEFERRED / BLOCKING BEFORE ANY WIKI OR SEED MERGE**, not authorized to execute ahead of CODE-01 R1.  
Observed code: PR #84 at `ce071721e63b4a47ab608c7f633b0db88ef18fda`; asset PR #83 at `93386bcb1bb9408aca75e7fbced583735497de1e`.

## Dependency / dispatch order

**First complete `docs/governance/LOCAL_AGENT_NEXT_CODE_20261005.md` and the authoritative `docs/governance/CODE_01_PWA_OFFLINE_R1_20260928.md`.** Preserve unrelated wiki/seed/icon work on a recoverable ref before removing it from PR #84. This document is a follow-on safety gate for that preserved work, not permission to expand the PWA PR or begin new features.

## Verified findings (read from PR #84 exact HEAD)

1. **P0 for future public exposure — unsupported health/medical and traditional-medicine assertions.**
   - `src/data/dishMetadata.ts` lines 34–50 default to positive nutrition/health/medicinal claims even for unknown dishes and ingredients; `getDishMetadata` / `getIngredientMetadata` (end of file) propagate these defaults.
   - Numerous entries assert prevention/treatment/physiological effects (e.g. cancer prevention, blood lipids, immunity, post-partum benefits, thrombosis, antihypertensive effects) without a claim-level, verified evidence record. Examples include dish metadata near lines 78–109 and ingredient metadata near lines 500–596.
   - The Wiki renders these fields as facts (e.g. `src/features/wiki/WikiPage.tsx` around lines 379–437, 577–603), including a “Dược tính Y học Cổ truyền” section.
   - The presence of a recipe blog `sourceUrl` is **not** clinical/nutritional evidence for a specific health claim. Some URLs contain generic-looking `-12345` suffixes and must be independently verified rather than assumed valid.
2. **P1 — canonical ingredient catalog integrity / misleading inventory.**
   - `src/features/wiki/WikiPage.tsx` around lines 70–96 synthesizes `Ingredient` objects from `INGREDIENT_METADATA` even when they are absent from the authoritative `ingredients` prop; it guesses `defaultUnit`, `allowedUnits`, `purchaseGroupId`, form and other domain attributes.
   - A dictionary entry must not be represented as a canonical ingredient merely because descriptive metadata exists. Metadata-only material can be a clearly separated, non-actionable research note; no synthetic domain `Ingredient` record.
3. **P1 — unverifiable editorial review markers and recipe measurement gaps.**
   - `src/data/seedCatalog.ts` includes `reviewedBy: 'Master Chef Reviewer'`, `reviewedAt` dates and `safetyReview: null` on draft recipes (example around lines 600–670, 2010–2200). These markers must not imply an identified human cook-test or review.
   - Some recipe instructions reference ingredients/seasonings not present in the ingredient quantities; draft serving values and scaling may be plausible-looking but do not constitute ADR-009/010 evidence. Do not treat draft as verified.
   - The current public `src/data/defaultCatalog.ts` still imports `publicCatalog.generated.ts` and `src/domain/recipeEligibility.ts` excludes draft; **no current public-recipe bypass was established by this audit**. Preserve this boundary.
4. **P1 — exact asset duplication / PR ownership.**
   - `public/ingredient-icons/sprite.svg` blob SHA is `d4875daeee7338ff4e2e10e0ecee15c322d7145a` in BOTH PR #83 and #84.
   - `public/ingredient-icons/manifest.json` blob SHA is `0ec84654c82b6aa69f388e85203732d0dc3e3d7e` in BOTH PR #83 and #84.
   - Keep asset ownership with PR #83; do not introduce a second copy through the PWA or wiki PR. PR #83 still needs its real-browser/UI acceptance and remains draft.

## Mandatory follow-on local-agent work (AFTER PWA gate acceptance)

A. Split the preserved wiki/seed/metadata work into a **separate scoped branch and PR**, based on refreshed main. Do not merge, deploy or publish during this task.

B. Replace unsupported health/disease/medical/TCM copy with **no claim shown** by default. Require claim-specific evidence and editorial approval before future exposure. Nutrition claims need source, ingredient preparation/basis, quantity/unit and applicability; a generic cooking blog URL is insufficient. Keep recipe source citations distinct from health evidence. Do not substitute a disclaimer for missing evidence.

C. Make the Wiki dictionary derive its actionable `Ingredient` list only from the authoritative catalog. Metadata-only candidates must not create domain records or default quantities/units; any optional research view must be clearly separated and non-actionable.

D. Audit `seedCatalog.ts` for source existence, ID cross-references, ingredients mentioned in steps but missing from quantities, serving/scaling provenance, and fabricated reviewer labels. Maintain all unverified recipes as draft/researched, not verified/published; remove unsubstantiated human-review assertions. Do not fabricate cook-test or rights evidence.

E. Reconcile icon asset duplication: leave canonical sprite/manifest with PR #83. Rebase/split safely without force-push or destructive history rewrite; preserve branch/ref SHA and provide explicit traceability.

F. Reconcile `docs/qa/COMPLETENESS_AUDIT_REPORT.md`: do not present “seed lots of recipes” or a test/QA fixture toggle as an authorized workaround for an approvedCount=0 public catalog. Explicitly state the release/publication gates remain closed.

## Acceptance / tests

- Public mode with approvedCount=0 continues to expose **zero** unapproved recipes, including direct route/search/menu/backup paths.
- Unknown dish/ingredient metadata renders **no fabricated nutrition, health, disease, or medicinal claims**.
- Wiki dictionary contains no fabricated canonical Ingredient, unit, allergen or purchase-group entries.
- Missing or unverifiable source/claim is not shown as verified; no fabricated reviewer/cook-test/rights record.
- Draft recipes remain non-public even if visually rich, with unknown/unsupported measurements retained as unknown/review.
- Asset ownership and changed-files diff are isolated; PR #84 stays CODE-01-only.
- Add focused automated regression tests and run `npm ci`, `npm audit --audit-level=moderate`, `npm run typecheck`, `npm run lint`, `npm test -- --run`, `npm run build`, existing dist/public leakage audit. Report counts and official exact-head CI.
- Real browser QA remains a separate gate; never infer it from unit tests.

## Required handoff

`WIKI-SAFETY-R1 | status | dependency CODE-01 acceptance ref | preserved source branch+SHA | new scoped PR+full HEAD | health/claims inventory and evidence disposition | canonical dictionary check | seed/source/reviewer audit | asset ownership | tests/counts | exact-head CI | blockers | Maintainer review`

## Maintainer decision

No acceptance for the mixed Wiki/seed/metadata content in PR #84. Do not claim production impact from unmerged code. No override of CODE-01 R1, ADR-009/010, trusted publication gate or Owner release approval.
