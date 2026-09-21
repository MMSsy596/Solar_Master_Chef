# T12 — Menu draft and inventory UI design (synthetic-only)

**Status:** DESIGN ONLY, pending Maintainer/Owner review. **Issue:** #39. **Owner:** Codex (`src/pages/`, components and own tests); Maintainer reviews UX and integrations; Owner decides material UX/release changes. **Baseline:** `main` `7a3508c362b3321c0f5466d2b393c316775c9e11` (2026-09-21). T02 schema v1, T05, T06 and T10 are merged engineering modules; AGY #30/#33 unmerged, 30/30 recipes QA HOLD, 0 verified and 0 published. This proposal does not grant content or deployment clearance.

## Intent and bounded MVP

Allow a single user to enter original pantry lots, choose multiple occurrences of a **synthetic fixture** recipe, explicitly confirm the quantities needing human review, inspect allocations for each occurrence and one global shortage summary, and save/restore only the original inputs. Recompute from the same snapshot after any change; show unresolvable facts as unknown, not zero or safe. No login, price, checkout, actual purchase, third-party recipe photos/text, unreviewed food safety advice or automatic drinks. The production app without approved recipes displays an honest empty-state; synthetic fixture routes/data stay restricted to development/tests, not public catalog or JSON-LD.

Actual APIs: `scaleRecipe(recipe,{servings})` yields `quantity:null` for `scaling:'review'` and warns on unchanged time; `allocateMenu({catalog,selections,inventorySnapshot,snapshotId,asOfDate})` validates T02 relations and yields `ValidationResult<AllocationResult>`; `createSessionRepository().load(catalogRevision)`, `.save(draft,{expectedRevision})`, `.exportJson()`, `.importJson(json,{catalogRevision,confirmReplace,expectedRevision})` return discriminated results. Frozen `SessionDraft` contains ONLY `catalogRevision`, `selections`, `inventorySnapshot`; no `remaining`, `snapshotId`, `asOfDate`, allocation, chosen purchase pack or physical stock mutations.

## UX approaches and proposed minimal composition

A. **One page, sectioned workflow (proposed):** inventory editor → selection list → allocation detail → totals/backup; one visible primary operation at a time. Easier to reconcile stock provenance, keyboard and 360 px; components can remain independent, with pure engine outside React.

B. Multi-page wizard: narrower individual screens but back/forward could imply a stale reservation and obscures the shared total. Defer until evidence of usability need. C. Directly edit `remaining` as user stock: fewer input controls but double-deducts on edits/reloads; reject.

**Desktop, ≥768 px:** page heading/status (`fixture demo`), explicit date and storage banner; left column pantry/recipe editor, right column per-dish summary and total shopping. Sticky elements only if they do not obscure content. **Mobile, 360 px:** one column in same order, full-width controls, collapsible per-dish details with text summaries, horizontally non-scrolling quantity rows, dialogs fitted to viewport. No data table requiring horizontal swipe for essential numbers. On 360 px, labels and quantities wrap instead of cropping; consistent visible focus and high-contrast status *text* beyond color.

### Interaction order and controls

1. `asOfDate`: labeled real calendar-date input `YYYY-MM-DD`; valid explicit user choice required before allocation or confirmation. Explain it affects expiry eligibility. T10 does not persist the date, so after reload/import require date selection **again** and recomputation; never claim old results are still current. No invented food expiry guarantees.
2. Pantry: add/edit/remove `InventoryLot` with unique canonical `id`, selected canonical `ingredientId`, immutable catalog `form` displayed (not editable free text to bypass validation), known quantity including **0**, or `unknown` as separate radio choice. For known stock choose unit only from ingredient's compatible `allowedUnits`; block negative/NaN/Infinity/incompatible dimensional input. An `unknown` lot has no numeric value and zero has `kind:'known',value:0`. Optional ISO expiry date; mandatory user-reported `safetyStatus` safe/unknown/unsafe with description **not QA certification**. Unsafe or expired known lots remain in snapshot but are not allocated. Show T06 warning for expired safe unknown and preserve unresolved final purchase; never turn it to known zero.
3. Menu occurrences: selector displays only explicitly allowed synthetic recipes in dev/test and only QA-approved published catalog later. Each Add action allocates a fresh unique schema-valid `selectionId` even if recipeId repeats; initial integer servings use recipe bounds. User edits servings or removes one occurrence individually; a suggested drink is a separate unselected suggestion. Only a deliberate Add of a drink adds an occurrence; Cancel makes no state change. No recipe marked verified from a test fixture.
4. Quantity review: invoke `scaleRecipe` for each selected occurrence. Show requested `linear`/`fixed` amounts and any `review` row as **'Chưa xác nhận'** (`null`, never 0). Require a positive finite manually entered override with compatible dimensions for each such row; warn that user input is not verified food safety or evidence. Reject a conflicting override on linear/fixed line (T06 expects selected servings to be updated instead). No forced scaling of spice, temperature, preparation/cooking time or nutrition.
5. Compute one `allocateMenu` after validated changes with the ORIGINAL `inventorySnapshot` and all current selections. The editable snapshot remains separate from the derived `result.inventorySnapshot`/`remaining` copies. Whenever pantry, selections, overrides or date change, invalidate previous result, recompute and replace as one unit; a validation failure clears prior totals and blocks confirmation/save-as-confirmed. No `allocateMenu(..., previousResult.remaining, ...)` ever. Do not recompute or aggregate perDish totals independently for UI: render `perDish` and `shopping.lines` **from the same successful result**.
6. Per occurrence display `selectionId`, title marked fixture, servings, each ingredient's required, assigned by stock (with lot IDs optional details), known shortage, and explicit `unknownStock`. Global summary shows `requiredTotal`, `assignedFromStock`, **known shortage**, `purchaseQuantity` (exact known shortage or `null`) and `consumers` mapped back to occurrence names/IDs, with warnings. Unknown means 'Cần kiểm tra lượng tồn; chưa thể chốt lượng mua' even if numeric gap shows. Pack-rounded `buy`/surplus remains absent until T08 reviewed integration, never relabel exact shortage as a pack quantity. If no selections, empty summary, not fake success.
7. 'Xác nhận bản nháp' means only user acknowledgment of a currently valid preview; it is **not** a physical stock deduction or persisted completed-order state. Disable while review/stock/catalog/date/storage state unresolved. Any edit invalidates acknowledgment; after reload repeat verification. A durable confirmed-menu state would require a separate approved data/UX contract, not a new undocumented `SessionDraft` field.

## Snapshot identity and lifecycle: existing v1 gaps handled explicitly

`allocateMenu` requires `snapshotId` matching the lowercase hyphenated schema ID, but T10 does not persist it; T10 also does not persist `asOfDate`. At each fresh session load/create, generate a **new schema-valid runtime snapshot ID** for the immutable current pantry revision, retain it across selection/servings edits, and rotate/invalidate it when pantry lots change. A reload/import creates a fresh runtime ID and requires reallocation; do **not** claim cross-reload identity. Preserve actual stored `SessionEnvelope.revision` for optimistic concurrency. Persisting stable IDs across devices/dates is outside frozen session v1; escalate via Maintainer ADR if truly required, rather than sneaking extra JSON into backup. Generate IDs via a collision-resistant browser primitive or explicit injected deterministic test factory, never `recipeId` or array index reused as selection ID. Validation should reject duplicates rather than silently deduplicate.

Keep application data as `{ catalogRevision, originalInventorySnapshot, selections, selectedAsOfDate, runtimeSnapshotId, allocationResult?, storedRevision?, status }`. Only the three frozen `SessionDraft` fields pass to T10 save; date/runtime ID/result/status remain local ephemeral state. Dirty checks operate on inputs, not `remaining`. Rapid edits: cancel/invalidate stale async save/load or associate them with an input generation; a completed save of an older draft must be labeled 'older version saved; current changes unsaved', not falsely 'all saved'. No DOM-derived arithmetic.

## Storage state machine (one personal session)

```text
startup -> loading catalog/current revision -> load(expectedCatalogRevision)
  -> no session: empty/editor; current session: draft/editor
  -> needsReevaluation: STALE_CATALOG; block confirmation and saving until current catalog fetched, explicit user reevaluation, compatible reallocation and acknowledgment; unknown/deleted IDs remain blocked, never silently removed
  -> load error UNAVAILABLE/OPEN_FAILED/BLOCKED/STORAGE_CORRUPT/VERSION_UNSUPPORTED: readable error, no saved badge
edit -> dirty -> validated allocation (or invalid with error list)
save(draft,{expectedRevision: loadedRevision | null}) -> saving -> success only after T10 resolves ok (transaction complete): update revision and savedAt; failure: retain dirty state, accessible error, no saved badge
REVISION_CONFLICT -> stop writes, reload current state and offer non-destructive compare/retry; never overwrite without a new explicit decision
export button -> T10 exportJson() -> if ok let user explicitly save local backup; if failure, say export failed (unsaved edits are NOT included in repository export)
import button -> file picker and bounded read -> importJson(...,{catalogRevision:current,confirmReplace:false,expectedRevision}) -> if existing, ask explicit replace confirmation and call again with confirmReplace:true AND exact revision; mismatch/version/size/unsafe JSON -> no mutation, show reason
```

The adapter's `exportJson()` exports last **saved** session, not unsaved edits. UI must label this and invite successful save first; if storage is unavailable, don't claim backup is possible through T10. An explicit additional validated download of unsaved inputs would require an approved adapter/interface change or independently reviewed export design. For quota/blocked/private browsing, state 'not saved; browser storage may be temporary', offer export **only if repository export actually succeeds**, and do not promise persistence. Import mismatch returns `CATALOG_MISMATCH` without writing; old loaded catalog revision triggers reevaluation, not automatic remapping. Before saving reevaluated content require actual current catalog and the existing exact revision.

No browser quota/incognito/eviction/blocked upgrade/tab-close test has been executed by this design; these are T14 physical browser QA. Never claim an IDB test double proves actual device persistence.

## Components, ownership and incremental implementation (separate PR AFTER review)

- `src/pages/Menu.tsx`: feature container composing `PantryEditor`, `SelectionEditor`, `AllocationSummary`, `SessionControls` (new `src/components/` files only as necessary). Use controlled accessible form inputs, validation and explicit state. No editing of T02/T05/T06/T10 code, validators, `content/`, researcher/QA docs or Maintainer board.
- `tests/pages/menu.test.tsx` (and optionally `tests/components/*.test.tsx`): React Testing Library/JSDOM for labels, event input, focus, state flags, accessibility keyboard behavior; integration assertions use real T05/T06 and injected T10 session repository adapter/test double. Existing npm dependencies already include React 19, Vitest, Testing Library, JSDOM; do not install another state manager/router/UI kit by default.
- Keep synthetic recipes/ingredients/lots under `tests/fixtures/` (Codex-owned), never as verified `content/` or unguarded production demo. App currently shows only 'wiki under construction'; production empty state stays truthful until QA/Owner approval. If exposing a dev route would require routing/deployment behavior, bring that separately for review.

## Test-first acceptance matrix for the later code PR

| Cases | Synthetic interaction | Expected UI/engine outcome |
|---|---|---|
| Q01/Q03/Q04/Q33 | 1,000 g stock; choose 800 g then 400 g on two occurrences | one allocation: required 1,200, assigned ≤1,000, known shortage/exact need 200; consumers both occurrences; no second subtraction |
| Q02/Q05/Q06 | change servings/main equivalent, remove one, rerender/reload | T05 respects serving bounds and review; result always restarts original 1,000 g; no cumulative consumption |
| Q07/Q08/Q34 | safe unknown vs known zero; negative stock | unknown buy `null`, zero exact shortage; negative blocked, no stale totals |
| Q18/Q26 | multiple lots with expiry/unsafe; safe unknown expired | only eligible known lots assigned, per-lot conservation; expired safe unknown remains unresolved as frozen v1 dictates |
| Q19/Q20/Q21/Q29 | reload/export/import; malformed/future/oversized payload; quota, blocked DB; stale catalog/revision | clear typed errors, explicit replacement and revision, no silent overwrite, no saved-success until transaction completion; stale cannot confirm |
| Q24/Q27 | viewport 360 px, keyboard only, 0/negative/noninteger servings, NaN/Infinity, wrong unit/form | no horizontal overflow, labels/focus work, invalid input blocked, no `NaN` values shown |
| Q31/Q32 | suggest drink, cancel then explicitly add | cancel changes nothing; confirmed Add triggers fresh allocation across entire menu, never exceeds stock |
| Review | recipe `scaling:'review'` without override, then positive compatible override | initial quantity/null blocks total and confirmation; after explicit confirmation reallocate; never treats null as 0 |
| Sync and export | edits while save pending; export with unsaved edits | old completion not labeled current saved; export clearly last saved snapshot; no fictional backup on failure |

**Test sequence:** RED failing DOM/integration tests captured; implement minimal GREEN; targeted tests + `npm ci`, `npm audit --audit-level=moderate`, `npm run typecheck`, `npm run lint`, `npm test -- --run`, `npm run build`; official exact-head CI; manually test 360 px/browser keyboard, with untested actual browsers explicitly labeled NOT VERIFIED. Use a fresh `feat/T12-synthetic-menu-ui` branch/PR after design acceptance. No self-merge, deployment or automatic public content.

## Review questions / blockers, not silent assumptions

1. Approve single-page responsive editor and acknowledgment-only confirmation, or require a durable confirmed state (which requires an ADR/session contract).
2. Approve runtime snapshot ID (stable within pantry revision but renewed on reload) and explicit date reselection. Cross-reload stable ID/date persistence would modify frozen T10 backup contract and needs ADR.
3. Confirm approved data boundary for a future public page: no real recipes while QA HOLD; T08 pack rounding remains separate Issue #38. Decide whether a dev-only preview is desirable; otherwise test in harness only.

**Rollback:** closing this design PR changes no runtime code. Later synthetic UI PR can be reverted without modifying persisted session schema or affecting AGY recipes.
