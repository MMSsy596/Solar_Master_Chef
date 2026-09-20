# Solar Master Chef

Static-first Vietnamese cooking wiki (in development). This foundation contains only a React/Vite/TypeScript homepage, smoke-test harness and CI configuration. No recipes, recommendation engine or contract v1 have been implemented.

## Local development

Requires Node.js 22 and npm. Run `npm ci`, then `npm run dev`. Validation: `npm run typecheck`, `npm run lint`, `npm test -- --run`, `npm run build`.

**Current blocker:** The lockfile could not be generated because npm registry is not available in the execution container. `npm ci` and CI cannot pass until `package-lock.json` is generated and committed. The full original planning and agent-handoff documents remain available in the original handoff ZIP, and must be copied into `docs/` before T01 is considered complete.
