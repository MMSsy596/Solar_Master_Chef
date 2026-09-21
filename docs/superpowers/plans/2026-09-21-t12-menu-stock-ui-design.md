# T12 — Menu draft and inventory UI design (synthetic-only)

**Status:** DESIGN ONLY; revisions submitted for Maintainer/Owner review, NOT implementation approval. **Issue:** #39; design PR #42, owned by Codex. **Refreshed evidence:** main `a28cd1da96f8408843dde1a609012d843573231c` (2026-09-21); original PR branch forked at `7a3508c362b3321c0f5466d2b393c316775c9e11`. T02 v1/T05/T06/T10 merged; T08 design #41 merged for a **separate synthetic-code PR only**. AGY #30 is merged as provisional ingredients/source pointers; #33 is not accepted. All 30 recipes remain QA HOLD; 0 verified/published and no release permission. This document changes neither runtime nor the frozen contract.

## Intent, constraints and approach

One person enters ORIGINAL inventory lots, selects multiple occurrences of synthetic recipes, explicitly resolves quantities requiring review, sees per-dish allocations and one global known shortage, then optionally saves/backs up the *inputs*. Recompute after each edit from the unchanged original pantry; derived `remaining` is never physical stock. Unknown is neither zero nor safe; no prices, purchasing, live food guidance, login, photos, recipe prose, nutrition claims or automatic drinks. Public production remains a truthful empty state without independently QA/rights-approved recipes.

Use a **single sectioned page**: pantry → selection → allocation → totals → save/backup. A multi-page wizard would obscure the shared stock total, and editing `remaining` would double-deduct on edits; both are excluded. This is an architectural design revision of the existing PR, not permission to code.

Accepted API boundaries (read from main): `scaleRecipe(recipe,{servings})` or `scaleRecipe(recipe,{ingredientOverride})`; `allocateMenu({catalog,selections,inventorySnapshot,snapshotId,asOfDate}): ValidationResult<AllocationResult>`; `createSessionRepository().load(catalogRevision)`, `.save(draft,{expectedRevision})`, `.exportJson()`, `.importJson(json,{catalogRevision,confirmReplace,expectedRevision})`. Frozen T10 `SessionDraft` has exactly `catalogRevision`, `selections`, `inventorySnapshot`; neither `asOfDate`, `snapshotId`, allocation, acknowledgment nor `remaining` can enter it. Use the accepted T05/T06/T10 modules without modifying them.

## Literal wireframes, placement and accessibility

```text
Desktop >= 768 px (two columns; semantic document order follows reading order)
+--------------------------------------------------------------------------+
| Solar Master Chef | FIXTURE ONLY in tests / truthful empty public catalog|
| asOfDate [YYYY-MM-DD, explicitly chosen] | storage: loading/dirty/saved/error|
+--------------------------------------+-----------------------------------+
| Pantry: original inventory lots       | Allocation preview (one T06 result) |
| [Ingredient] [canonical form]         | Per occurrence cards:               |
| [Known 0 / known number / unknown]    | required / allocated / known gap     |
| [Unit] [Expiry] [reported safety]     | unknown flag / warnings / lot detail|
| Add / edit / remove; inline errors    |                                   |
+--------------------------------------+-----------------------------------+
| Menu occurrences                      | Global shopping from SAME result    |
| recipe / unique selection ID          | required / assigned / known gap      |
| integer servings / review overrides  | purchaseQuantity exact or NULL      |
| use-all-main confirmation (Q02)       | consumer IDs, no pack rounding      |
| optional drink suggestion -> Add      | pending review/date -> NO OLD TOTAL |
+--------------------------------------+-----------------------------------+
| Acknowledge preview (ephemeral) | Save draft | Export LAST SAVED | Import |
| Persistent inline status/error; explicit recover/reload/compare actions  |
+--------------------------------------------------------------------------+

Mobile 360 px (one column, same reading/focus order)
[Fixture-only or truthful empty state]
[Explicit date] [Storage status and errors]
[Pantry: one lot/card, known 0 vs unknown, labels wrapping]
[Menu: one occurrence/card, servings/review/use-all/drink opt-in]
[Per-dish cards: expandable, text summary remains visible]
[Global: totals, unknown warning, consumers and exact/null buy]
[Acknowledge] [Save draft] [Export saved] [Import] [Recovery message]
```

Controls have visible labels, associated inline errors, text status independent of color and keyboard-operable native buttons/inputs; provide a real heading hierarchy, unique label IDs and `aria-live` for result/storage changes. At 360 px use `min-width:0`, wrapping text, full-width fields/buttons and no horizontally scrolling table for critical quantities. Expanders are native `<details>` or accessible buttons with `aria-expanded`. Any custom modal must trap focus, close via Escape unless a destructive action is mid-commit, and restore focus to its trigger; prefer native confirmation where appropriate. These are design assertions, NOT measured CSS/browser QA.

**Placement by state:** loading displays a banner and disables editing/actions that need catalog/revision; no selections shows `Chưa chọn món`, not a success preview; invalid date/unit/form or unresolved review clears earlier totals and displays an inline correction next to the field plus a summary at preview; storage failure shows `Chưa lưu` and accessible error beside Save; `REVISION_CONFLICT` displays Stop/Reload-and-compare (no blind retry). An unsaved-edit badge is distinct from `Đã lưu phiên bản cũ` and from ephemeral acknowledgment. Production empty catalog never offers a fixture selector or misleading verified badge.

## Interaction, quantity and allocation rules

1. **Date:** `asOfDate` is a required valid explicit `YYYY-MM-DD` input, initially blank, never silently initialized from the current clock. It is the caller's expiry comparison date, NOT a food-safety declaration; a lot with expiry equal to this date remains eligible in T06's calendar comparison only. On startup/reload/import, set date to null, discard preview and acknowledgment, mint a new runtime snapshot ID; do not compute until user selects a valid date. Changing date invalidates prior allocation and acknowledgment. T10 cannot persist date or ID.
2. **Pantry:** each `InventoryLot` has unique schema-valid `id`, canonical `ingredientId`, catalog-controlled read-only `form` and unit compatible with ingredient `allowedUnits`. Separate input choice `known` (quantity can be exactly 0) from `unknown` (no numeric quantity). Reject negative, NaN/Infinity, malformed date, incompatible dimension, invalid form or duplicate ID without replacing a valid prior result with false zeros. Optional `expiryDate`; required `safetyStatus` is user-declared (`safe`, `unknown`, `unsafe`), not certification. Expired/unsafe known lots remain original inputs but cannot be automatically allocated. A safe UNKNOWN lot still makes final `purchaseQuantity:null` under frozen v1, **even if expired**; surface that caveat and require a user check rather than quietly treating it as zero.
3. **Menu:** add each occurrence with a fresh unique valid `selectionId`, even for repeated `recipeId`; edit/remove by occurrence ID. Start from recipe's integer serving bounds and reject nonintegers, zero, negatives and out-of-range choices. A drink is an unselected suggestion until the user explicitly adds it; Cancel makes no change. No HOLD real recipes may be offered as verified or enter public fixture JSON-LD.
4. **Q02 use all of a main ingredient:** on a user request for 1,000 g instead of recipe base 800 g, call `scaleRecipe(recipe,{ingredientOverride:{ingredientId,quantity:{value:1000,unit:'g'}}})`. Example base 4 servings implies 5; show 4→5 and ask for an explicit confirmation. Only after confirmation persist `selection.servings=5`, then call T06 with that selection; **do not** save a conflicting 1,000 g override for a linearly scaled main line. If implied servings are noninteger/out of bounds, or T05 rejects the override, stop with actionable error rather than invent a portion. `review` lines remain unresolved independently after the servings change.
5. **Other quantity review:** display T05's `scaling:'review'` as `Chưa xác nhận`, quantity `null`, never 0. Require explicit finite positive, dimension-compatible `selection.overrides[ingredientId]`; caller confirmation is not QA/safety verification. `linear`/`fixed` can only have an equivalent restatement, not a contradictory override: edit servings or use the Q02 flow instead. Do not scale cooking/prep time, seasoning, temperature or nutrition automatically.
6. **Allocation:** from the validated current inputs, call `allocateMenu` ONCE with the original `inventorySnapshot`, all selections, runtime ID and selected date. Never feed `previousResult.remaining` back into allocation; never mutate original lots or physically subtract on draft/save/acknowledge. Any pantry/menu/override/date change invalidates old preview before recomputation. On failure show errors and no stale totals/ack. Render `perDish` and `shopping.lines` from the SAME successful result; map `shopping.lines[].consumers` to actual occurrence IDs. Display `requiredTotal`, `assignedFromStock`, known `shortage`, `unknownStock` and v1 `purchaseQuantity` independently. A 1,000 g known lot shared by 800+400 g needs 1,200, assigns at most 1,000, known gap and exact purchase 200; unknown makes final buy null even if the numeric known gap can be shown. T08's pack/buy/surplus projection is not integrated until its code/API separately passes review; never call v1 exact quantity a rounded pack quantity.
7. **Acknowledgment:** button `Xác nhận bản nháp` records only a volatile user acknowledgment of a valid current preview; it is neither an order, stock deduction nor persisted confirmation. Block it for missing date, unresolved review, invalid catalog/stock, failed allocation or stale revision. Editing or reloading invalidates it. **Save draft remains a separate action** and may preserve valid original inputs even when a `review:null` line blocks allocation, but it must not persist acknowledgment or show obsolete totals. Durable confirmation, persisted date or persistent identity require a separately approved ADR, migration and tests.

## Snapshot ID and application state

For each freshly loaded/created draft, mint `snapshot-${crypto.randomUUID()}` and `selection-${crypto.randomUUID()}` / `lot-${crypto.randomUUID()}` for new IDs (or inject a deterministic test factory producing the same lowercase hyphenated format); prefix is essential because an unprefixed UUID can start with a digit while v1 IDs must match `^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$`, maximum 120 chars. Check ID collision against current instances; never use recipe ID or an array index as occurrence ID. Keep runtime snapshot ID stable through selection/serving edits and rotate it only when original pantry lots change or on fresh load/import. This identity is NEVER claimed durable across reloads or devices.

In-memory UI state is `{catalogRevision, originalInventorySnapshot, selections, selectedAsOfDate, runtimeSnapshotId, allocationResult?, storedRevision?, savedInputGeneration?, inputGeneration, acknowledgment?, status}`; only frozen three-field `SessionDraft` is passed to T10. Increment generation on any input change and discard asynchronous previews/load responses with a stale generation (or operation token). Keep a copy of the generation sent to each save so a late successful save cannot mark newer edits as saved. `SessionEnvelope.revision` from T10, not a guessed number, is the concurrency token.

## Storage state machine, error and recovery

```text
start -> read current catalog/revision -> T10 load(currentCatalogRevision)
  -> empty: editor with no saved badge, date=null
  -> stored same revision: restore ONLY original lots + selections, date=null, new runtime ID, reallocate after explicit date
  -> needsReevaluation: STALE_CATALOG, clear preview/ack; load real current catalog, ask for explicit re-evaluation;
     missing/deleted ingredient/recipe IDs BLOCK, never silently remap/drop; only then permit saved draft
  -> UNAVAILABLE/OPEN_FAILED/BLOCKED/READ_FAILED/STORAGE_CORRUPT/VERSION_UNSUPPORTED:
     show error and no saved badge; no fictional backup capability
edit -> inputGeneration++, dirty, clear preview/ack -> validate -> T05/T06 once or error
save(valid SessionDraft,{expectedRevision:storedRevision ?? null}) -> saving:
  -> success only after T10 returns ok from IDB transaction oncomplete; ALWAYS adopt returned revision/savedAt
     if inputGeneration matches submitted generation: saved; otherwise "Phiên bản cũ đã lưu; thay đổi mới chưa lưu"
  -> failure: retain current dirty inputs, no saved success, typed error (quota/blocked/etc.)
REVISION_CONFLICT -> stop writes, do not overwrite; reread existing revision and offer explicit compare/retry decision
export clicked -> T10 exportJson() -> export LAST COMMITTED envelope only; do not claim unsaved edits included
import clicked -> inspect file.size before reading (adapter default byte limit 1 MiB); then T10 still checks
  UTF-8 bytes/JSON/schema/version/catalog; confirmReplace:false IS NOT A DRY RUN and can WRITE if DB empty
  -> existing session: CONFIRMATION_REQUIRED -> explain replacement, request explicit consent,
     then importJson(...,{catalogRevision:current,confirmReplace:true,expectedRevision:exactStoredRevision})
  -> success: adopt returned revision, replace original inputs, clear date/preview/ack, mint new runtime ID
  -> mismatch/oversize/malicious JSON/conflict: preserve prior stored session and show typed error
```

Before importing, clearly warn that the import action itself can create a session when no stored session exists; if an existing session is detected, require explicit replacement consent. The first call with `confirmReplace:false` is a guarded attempted import, **not** a pure validation preview. After import, reselect date and rerun allocation. If a catalog changed since the last load, re-read the actual catalog and preserve incompatible selections as blocked for explicit user remediation; never silently pretend it matched.

An export is only the **last saved revision** and is available only if T10 can read a session. If there are unsaved edits, label the download accordingly and prompt Save first; failure to save or inaccessible storage must not imply that T10 can export those edits. Quota, incognito, eviction, version-upgrade blocking and tab-close durability are real-browser QA concerns, NOT established by a JSDOM/IDB double. A separate unsaved-input backup feature would need its own reviewed contract/design; do not smuggle it into this PR.

## Component/file ownership and runnable test boundary

After design acceptance, a NEW branch `feat/T12-synthetic-menu-ui` may change only task-assigned new `src/pages/Menu.tsx`, new T12-owned components if needed, `tests/pages/menu.test.tsx` / T12 component tests and `tests/fixtures/` synthetic data. Use controlled accessible React 19 inputs, existing Vitest/Testing Library/JSDOM; no router/state manager/UI kit by default. Existing `src/App.tsx` currently contains only a wiki-under-construction message: **T12 does not own App/router/catalog manifest, shared CSS, schemas, T05/T06/T10, AGY content, CI or maintainer board**. Run the component in a test harness with injected synthetic catalog/repository only; neither import fixtures into a production bundle nor silently create a public route. If a runnable dev browser preview is required by QA #45, request an explicit shared-entrypoint owner/integration issue and have that owner wire an isolated development-only entry/build after review; until then mark physical browser UI scenarios NOT_RUN. No deployment authorized.

## Test-first acceptance matrix (future code PR, not executed by this document)

| Cases | Synthetic interaction | Expected UI/engine outcome |
|---|---|---|
| Q01/Q03/Q04/Q33 | 1,000 g known lot; 800 g + 400 g on two selection IDs | required 1,200, assigned <=1,000, known gap/exact purchase 200; both consumers; one original-snapshot allocation |
| Q02/Q05/Q06 | use-all-main 800→1,000 on base four servings; edit/remove/reload | T05 implies integer five servings and requires confirmation; review remains blocked; on change return to original 1,000 g |
| Q07/Q08/Q34 | unknown vs known zero, negative known lot | unknown buy null, zero known full shortage; invalid negative input blocked, no stale preview |
| Q18/Q26 | many lots, expired/unsafe and expired safe unknown | per-lot conservation; only eligible known assigned; expired safe unknown final purchase remains unresolved |
| Q19/Q20/Q21/Q29 | reload/date reset, export/import, malformed/future/oversize, quota/blocked, stale catalog/revision | explicit typed errors, no silent replacement or false save; stored envelope only, compare on conflict |
| Q24/Q27 | 360 px, keyboard, focus, invalid servings/NaN/Infinity/wrong units | accessible labels/keyboard/alerts; no invalid totals; actual overflow/focus requires browser QA |
| Q31/Q32 | unselected drink → Cancel → deliberate Add | Cancel no mutation; Add reruns whole menu once from original stock |
| Review | `scaling:'review'` null then positive compatible override | block preview/ack until resolved; save unconfirmed draft allowed with truthful status |
| Async save | edit while write is pending, then successful oncomplete | commit revision adopted; newer edit remains dirty; next save uses returned expectedRevision |
| Import boundary | import into empty vs occupied store | false can write to empty; occupied requires explicit replace and exact revision |

RED tests before implementation, then minimal GREEN and targeted tests. Before code PR report actual `npm ci`, `npm audit --audit-level=moderate`, `npm run typecheck`, `npm run lint`, `npm test -- --run`, `npm run build`, precise HEAD CI, and any unavailable commands as NOT_RUN. Real 360 px browser overflow/keyboard, IDB incognito/quota/eviction/upgrade/tab-close remain T14 NOT_VERIFIED unless run physically on a specified build. No self-merge, no public release or real recipe claims.

## Outstanding decisions and rollback

1. Maintainer/Owner review single-page/360 px behavior, acknowledgment-only policy, explicit date after each load and runtime non-durable IDs. Persisted confirmed state/date/ID instead would require ADR plus migration; no stealth T10 change.
2. Maintainer assign an independent owner to any future `src/App.tsx`, router, shared CSS/catalog manifest and QA browser preview integration. T12 code remains a harness-tested feature until integration is authorized; T08 packaging and T13 sidecar have separate gates.
3. 30/30 real recipes QA HOLD: no public release, verified badges, fixture exposure, food-safety assertions or invented SKU/pack/yield/rights. This design PR can be closed/reverted without runtime or stored-data changes; a later independently reviewed synthetic-code PR is separately reversible.
