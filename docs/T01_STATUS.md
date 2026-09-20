# T01 foundation — verification status (2026-09-20)

Status: **source and handoff assembled; awaiting review and merge.** This is not yet a completed T01. PR: https://github.com/MMSsy596/Solar_Master_Chef/pull/6; branch `feat/T01-foundation`.

## Verified evidence

- Original handoff and planning documents: verified and imported by https://github.com/MMSsy596/Solar_Master_Chef/actions/runs/35511184126. Six transfer chunks passed individual SHA-256 checks, reconstructed archive matched SHA-256 `532b1df62210791ddb97407b116d371aa9de798a17c72223312c72a33c3eb508`, extracted and committed as `f523de1917c9abfe563e38dd62db390aa445c68b`. Transfer directory and write-enabled import workflow were removed automatically in that commit. `docs/decisions.md` retains its original content; `docs/task-board.md` is intentionally evidence-updated.
- `package-lock.json` is committed (npm lockfile version 3); temporary write-enabled lockfile workflow was removed.
- Standard PR CI SUCCESS for commit `fb816656906682420cb3b1a160b1c8dffda103e5`: https://github.com/MMSsy596/Solar_Master_Chef/actions/runs/35510680464. Actual `npm ci`, `npm run typecheck`, `npm run lint`, `npm test -- --run`, `npm run build` all passed. The latest branch commit requires a fresh CI check before approval; GitHub bot-generated commits may show `action_required` without jobs.
- The homepage smoke test was authored before the implementation, but its original RED execution was not observed; do not claim a historical RED run.

## Acceptance gate

Check CI for latest PR HEAD and have an independent reviewer examine diff and handoff scope. Preview is not configured for this scaffold; do not claim a deployed preview. Do not merge without reviewer acceptance. T02 must start on a new branch from updated `main` only after T01 has merged.
