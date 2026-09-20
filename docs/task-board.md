# Solar Master Chef — evidence-based task board

**Snapshot:** 2026-09-20, Asia/Bangkok. **Authority:** GitHub `main`, Issue/PR state, exact commit SHA and associated CI. Recheck GitHub before treating this snapshot as current. Chat messages and draft documents are not merge evidence.

## Integration checkpoints

- T01 foundation [PR #6](https://github.com/MMSsy596/Solar_Master_Chef/pull/6) **merged** to `main` as [`f75d81d4`](https://github.com/MMSsy596/Solar_Master_Chef/commit/f75d81d4ea250a58021e1008523030eec9619d97). PR-head [CI 35512719206](https://github.com/MMSsy596/Solar_Master_Chef/actions/runs/35512719206) and post-merge [main CI 35513160360](https://github.com/MMSsy596/Solar_Master_Chef/actions/runs/35513160360): success. Scope: React/Vite/TS skeleton, lockfile, single homepage smoke test, six CI gates and original handoff documents. No T02, verified recipes or deployment. Reviewer feedback recorded on #6; review came from this maintainer context, NOT a separately authenticated GitHub reviewer account. Historical RED run not observed; deployment preview requires separate hosting decision.
- Governance and local-agent rules [PR #11](https://github.com/MMSsy596/Solar_Master_Chef/pull/11) **merged** as [`5e9cb6d7`](https://github.com/MMSsy596/Solar_Master_Chef/commit/5e9cb6d768eba30a42218522fb100c86a956480b). Explicit conflict resolution preserves T01 tree and applies expanded `AGENTS.md` plus eight governance/local-agent docs. [PR-head CI 35513231202](https://github.com/MMSsy596/Solar_Master_Chef/actions/runs/35513231202) and [post-merge main CI 35513319291](https://github.com/MMSsy596/Solar_Master_Chef/actions/runs/35513319291): success. Project Instructions must still be pasted by the owner; Git merge does not change ChatGPT settings.
- [PR #8 T00 handoff](https://github.com/MMSsy596/Solar_Master_Chef/pull/8) remains draft with conflicts, overlapping `docs/planning/*`, decisions and the board imported by #6. Its snapshot is outdated; selectively reconcile useful prose in a separate maintainer change, NEVER merge wholesale/overwrite current board.

| Task | Owner | Status | Evidence / next action |
|---|---|---|---|
| T00 Scope/decisions | Owner + Maintainer | `review` | Baseline `docs/decisions.md` exists on main through #6; owner's final scope/hosting decision and conflicting draft #8 editorial reconciliation remain. Contract is not frozen. |
| T01 Scaffold + CI | Codex; Maintainer reviewed | `done` (foundation scope) | #1 / merged #6 `f75d81d4`; six checks and main CI links above; one smoke test only; no preview/deploy, deferred to T14 subject to hosting approval. RED test run not recorded. |
| Governance | Maintainer | `done` (Git documents only) | Merged #11 `5e9cb6d7`, CI passed on PR and main. User-facing ChatGPT Project Settings remain manual. |
| T02 Data contract v1 | Codex; AGY consultation; Maintainer reviewer | `not_started` — assigned | [Issue #2](https://github.com/MMSsy596/Solar_Master_Chef/issues/2) contains new task instructions. Start `feat/T02-contract` from latest main, schema/types/validators/tests; freeze only after PR review and merge. |
| T03 Canonical ingredients | AGY | `in_progress` (research only) | [Issue #3](https://github.com/MMSsy596/Solar_Master_Chef/issues/3), draft [PR #5](https://github.com/MMSsy596/Solar_Master_Chef/pull/5): 41 candidate IDs, 30 source crosswalk, 24 full pages accessible and six snippet-only according to AGY report. Canonical `content/` awaits T02 merge, reviewed rights and provenance. |
| T04 Recipe research/QA | Research A/B/C + AGY, independent QA | `in_progress` (research only) | [Issue #4](https://github.com/MMSsy596/Solar_Master_Chef/issues/4), drafts [A #7](https://github.com/MMSsy596/Solar_Master_Chef/pull/7), [B #10](https://github.com/MMSsy596/Solar_Master_Chef/pull/10), [C #9](https://github.com/MMSsy596/Solar_Master_Chef/pull/9), AGY #5. Total 30 draft dossiers, seven blocked, 23 needs_review, ZERO verified/published per AGY; independent QA [Issue #12](https://github.com/MMSsy596/Solar_Master_Chef/issues/12) newly assigned but not started. No recipe JSON before T02/T03 gates. |
| T05 Scaling / T06 stock allocation | Codex | `not_started` | Await reviewed T02 contract, implement tested pure logic, no stock double-deduct. |
| T07–T09 recommend/shopping/cooking DAG | Codex | `not_started` | Await contract and vetted ingredient/recipe fixtures and engine dependency tasks. |
| T10 session persistence | Codex | `not_started` | Can start after T02 contract, on separate PR. |
| T11–T13 web UI | Codex | `not_started` | Await engine and safe sample content; avoid unverified published recipes. |
| T14 QA/deployment | Codex + Maintainer + Owner | `not_started` | Full QA/preview/permission and hosting choices pending. No live website claimed. |
| T15–T18 group/auth/reviews/Android | Owner to prioritize later | `not_started` / deferred | Out of MVP. |

## Gates and blocked decisions

1. `done` requires merged PR, scope acceptance and genuine validation; a researched Markdown dossier is never a verified recipe. Distinguish CI schema correctness from factual safety/licensing acceptance.
2. Current `main` is **not protected** in last inspected branch metadata. Owner should configure PR-only protection/ruleset, required CI, no force-push/deletion and reviewer policy as allowed by plan; do not claim setting was changed.
3. `docs/planning/` and `docs/T01_STATUS.md` include historical pre-merge text. `AGENTS.md`, this board and live GitHub refs/CI supersede those snapshots for progress. Preserve original handoff without silent historical rewrite.
4. Separate GitHub issue/PR comments assign work; they **do not automatically invoke or send messages to other ChatGPT conversations**. Owner must send the issue link to each agent/chat; maintainer cannot monitor or ping across chat threads continuously without a configured workflow.
