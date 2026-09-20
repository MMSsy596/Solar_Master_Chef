# Solar Master Chef

Static-first Vietnamese cooking wiki (in development). The T01 foundation contains a React/Vite/TypeScript homepage, one smoke test, and CI; no recipes, recommendation engine, or T02 contract have been implemented.

## Local development

Requires Node.js 22 and npm. Run `npm ci`, then `npm run dev`. Validate with `npm audit --audit-level=moderate`, `npm run typecheck`, `npm run lint`, `npm test -- --run`, and `npm run build`.

`package-lock.json` is committed with patched Vitest 4.1.11. The audit-enforced PR CI passed all six validation commands at commit `4fa3160243bc95490a9b5d4364ec25456eb98eb6`: https://github.com/MMSsy596/Solar_Master_Chef/actions/runs/35512463732. Always verify the most recent PR HEAD check when reviewing newer commits.

## Project documents and historical status

The original handoff and ten planning documents are preserved in `docs/handoff/` and `docs/planning/`. `docs/decisions.md` retains the original baseline; `docs/task-board.md` was evidence-updated in T01 but is maintainer-owned for future changes. Historical 404 or empty-repository statements in the original handoff refer to drafting time only; refer to `docs/T01_STATUS.md` and PR #6 for the verified state.

## Review gate

PR #6 is awaiting independent review and has known documentation/governance overlaps with PRs #8 and #11. Do not self-approve or merge before review. Do not start T02 until T01 is approved and merged; create the T02 branch from refreshed `main`.
