# Solar Master Chef — task board

Updated: 2026-09-20. Only record verified commits, workflow logs, review and merge evidence. Research agents have not been dispatched through this session.

| Task | Owner | Status | Evidence / blocker / next |
|---|---|---|---|
| T00 Scope & decisions | ChatGPT / Owner | in_review | Original `docs/decisions.md` imported in T01; baseline has not been merged |
| T01 Repo scaffold + CI | ChatGPT | review_pending | Draft PR https://github.com/MMSsy596/Solar_Master_Chef/pull/6; initial code CI SUCCESS https://github.com/MMSsy596/Solar_Master_Chef/actions/runs/35510680464; complete original docs imported and checksum verified https://github.com/MMSsy596/Solar_Master_Chef/actions/runs/35511184126; check latest HEAD CI, then independent review and merge |
| T02 Data contract v1 | ChatGPT | not_started | Must await reviewed and merged T01; use `docs/planning/02_ARCHITECTURE_CONTRACTS.md` and `06_TEST_CASES.md` |
| T03 Ingredients catalog | AGY | not_started | Research permitted, JSON after frozen T02 |
| T04 Recipe batches | AGY | not_started | Research prompts A/B/C exist; no verified recipes yet |
| T05–T06 Scaling/allocation | Codex | not_started | Await T02 contract and fixtures |
| T07–T10 Recommendation/shopping/scheduling/storage | Codex | not_started | Await T02 and engine |
| T11–T13 UI | Codex | not_started | Await engine and verified sample data |
| T14 QA/release | ChatGPT/Codex/Owner | not_started | Await review, content QA and preview |
| T15–T18 Later features | Unassigned | not_started | Not in MVP |

Do not mark `done` before merge and acceptance. Never infer reviewer approval or freeze from a green test alone.
