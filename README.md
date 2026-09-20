# Solar Master Chef

Static-first Vietnamese cooking wiki (in development). This T01 foundation contains only a React/Vite/TypeScript homepage, smoke-test harness, and CI configuration. No recipes, recommendation engine, or T02 contract v1 have been implemented.

## Local development

Requires Node.js 22 and npm. Run `npm ci`, then `npm run dev`. Validation: `npm run typecheck`, `npm run lint`, `npm test -- --run`, `npm run build`.

`package-lock.json` is committed. The normal PR CI successfully ran all five required commands on commit `fb816656906682420cb3b1a160b1c8dffda103e5`: https://github.com/MMSsy596/Solar_Master_Chef/actions/runs/35510680464.

## Review gate

PR #6 is still a draft. Complete planning and handoff documents are preserved in the source handoff ZIP and local project ZIP but have not all been uploaded to the remote branch. See `docs/T01_STATUS.md`. Do not merge before missing documents and independent review are complete. Do not start T02 on an unmerged foundation.
