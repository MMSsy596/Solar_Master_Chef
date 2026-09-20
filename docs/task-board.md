# Solar Master Chef — task board

Updated: 2026-09-20. Evidence: GitHub PR #6, lockfile commit, Actions run 35510680464. Do not infer other agents have started.

| Task | Owner | Status | Evidence / blocker / next |
|---|---|---|---|
| T00 Scope & decisions | ChatGPT / Owner | in_progress | Baseline committed on T01 branch for review, not yet merged |
| T01 Repo scaffold + CI | ChatGPT | blocked | Draft PR https://github.com/MMSsy596/Solar_Master_Chef/pull/6; CI SUCCESS https://github.com/MMSsy596/Solar_Master_Chef/actions/runs/35510680464; original handoff docs still need full Git upload, then reviewer approval and merge |
| T02 Data contract v1 | ChatGPT | not_started | Do not begin before T01 review + merge; proposed architecture is in the original handoff ZIP |
| T03 Ingredients catalog | AGY | not_started | Research allowed; JSON after frozen T02 |
| T04 Recipe batches | AGY | not_started | Three independent research prompts; draft is not verified |
| T05–T06 Scaling/allocation | Codex | not_started | Await contract and fixtures |
| T07–T10 Recommendation/shopping/scheduling/storage | Codex | not_started | Await contract/engine dependencies |
| T11–T13 UI | Codex | not_started | Await engine and verified sample data |
| T14 QA/release | ChatGPT/Codex/Owner | not_started | Await review, content validation and preview |
| T15–T18 Later features | Unassigned | not_started | Not in MVP |

Only mark `done` after verified merge and acceptance. Never invent commit IDs, CI results, research or reviewer decisions.
