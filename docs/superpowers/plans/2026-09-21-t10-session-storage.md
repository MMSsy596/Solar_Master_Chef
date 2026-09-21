# T10 Local Session Persistence Implementation Plan

> **For agentic workers:** use superpowers:executing-plans; write failing tests before production code and verify exact-head CI.

**Goal:** Persist one personal menu and original inventory snapshot in IndexedDB with checked backups, atomic import, version/revision gates and explicit failures.

**Architecture:** `src/repositories/session.ts` is an independent adapter consuming frozen T02 MenuSelection/InventoryLot and validators. One versioned IndexedDB object store contains the entire envelope under one key; readwrite transaction reads current revision then writes one replacement, committing only on transaction completion. Derived allocations are NEVER persisted/deducted; they must be recomputed by future T06. No new dependencies; an injected IndexedDB factory allows a minimal transactional simulation in tests. Browser quota/incognito acceptance requires later real-device QA.

**Tech Stack:** TypeScript, browser IndexedDB, Vitest/JSdom, Node 22, no backend.

**Spec:** Owner-approved Issue #22, main `docs/governance/NEXT_AGENT_WORK_PACKAGES_20260920.md`, planning/02, /04, /06 and frozen `src/domain/types.ts`.

## Constraints
- Branch starts from main `ac4b99760ddc511005d4ca5a3adf989f83c86e46`, independent of T05; only repository module, own tests and this plan.
- Envelope `format`, schemaVersion=1, catalogRevision, revision, savedAt ISO timestamp, selections, inventorySnapshot; omit derived allocation.
- Invalid JSON, malformed entities, noncanonical/dangerous keys, oversize and future versions reject before readwrite transactions. Import of occupied session requires explicit confirmation + exact expected revision.
- Quota/open/blocked/abort must return typed errors and never report saved on failed transaction. Catalog mismatch blocks import and marks loaded state as needing reevaluation.
- Do not claim device sync, durable incognito storage, file download or confirmed food/safety facts.

## Review Focus
1. Async IDB quota/abort after put should not resolve save success — transaction completion is authoritative.
2. Two simultaneous imports should not both overwrite unconfirmed — revision checked within the same readwrite transaction.
3. Malicious object keys/oversized JSON before write transaction — reject without changing old state.
4. Stale catalog revision on load/import — explicit reevaluation/block rather than silent old allocation reuse.
5. Malformed stored session and unavailable/blocked DB — typed outcome; no false success.

---

### Task 1: Define API and RED tests
**Files:** create `tests/repositories/session.test.ts` with a local asynchronous IndexedDB test double.
**Interfaces:** `createSessionRepository({indexedDb,now,maxImportBytes})` produces async `load(expectedCatalogRevision)`, `save(draft,{expectedRevision?})`, `exportJson()`, `importJson(json,{catalogRevision,confirmReplace?,expectedRevision?})`, each returns discriminated result. `draft` stores catalogRevision + original selections and lots only; output includes revision metadata and warnings.
- [ ] Test Q19–21/Q29: round-trip, export/import, no derived allocation, rollback/quota, no silent overwrite, malformed/oversized/future-version/danger keys, catalog mismatch, revision conflict and unusable IndexedDB.
- [ ] Commit tests first and open draft PR to capture expected missing-module RED in official CI.

### Task 2: Minimal production repository
**Files:** create `src/repositories/session.ts` only.
- [ ] Implement exact envelope validation using frozen validators, bounded JSON, safe deep key scan and controlled cloning.
- [ ] Implement open, readonly load and atomic readwrite save/import, close connection, reject quota/blocked/transaction abort and stale revision; do not overwrite existing data without confirmation.
- [ ] Verify targeted tests, add only focused regression corrections if needed; no schema, content, board or T05 changes.

### Task 3: Full CI and review
- [ ] Run `npm ci`, `npm audit --audit-level=moderate`, `npm run typecheck`, `npm run lint`, `npm test -- --run`, `npm run build` (GitHub PR CI when local network unavailable).
- [ ] Verify exact changed filenames, full logs, last PR head SHA, note real-browser quota/incognito not tested and Q25/Q30 UI checklist still T13; mark PR ready for Maintainer. No self-merge/deploy.
