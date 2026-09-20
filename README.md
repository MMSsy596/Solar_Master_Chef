# Solar Master Chef

Static-first Vietnamese cooking wiki (in development). This T01 foundation contains only a React/Vite/TypeScript homepage, smoke-test harness, and CI configuration. No recipes, recommendation engine, or T02 contract v1 have been implemented.

## Local development

Requires Node.js 22 and npm. Run `npm ci`, then `npm run dev`. Validation: `npm run typecheck`, `npm run lint`, `npm test -- --run`, `npm run build`.

`package-lock.json` is committed. The standard PR CI passed `npm ci`, typecheck, lint, test and build after full documentation import at commit `144365919d5b4796fd9a94de30c630461d95b445`: https://github.com/MMSsy596/Solar_Master_Chef/actions/runs/35511260338. Check the most recent HEAD run when reviewing additional commits.

## Project documents and historical status

The full original handoff is preserved in `docs/handoff/` and all ten planning files are in `docs/planning/`. `docs/decisions.md` retains the original baseline, whereas `docs/task-board.md` is updated from actual evidence. Historical 404/empty-repository statements in the original handoff describe its drafting date only and are superseded by `docs/T01_STATUS.md` and PR #6.

## Review gate

PR #6 is awaiting independent review. Do not merge without reviewer approval. Do not start T02 until T01 is merged; T02 must use a new branch from the updated `main`.
