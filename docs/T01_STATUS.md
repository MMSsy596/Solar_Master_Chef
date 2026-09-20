# T01 foundation — verified status (2026-09-20)

**Status: implemented and awaiting independent review / merge; NOT done.** PR: https://github.com/MMSsy596/Solar_Master_Chef/pull/6; branch: `feat/T01-foundation`. `main` is not updated with T01. T02 implementation is blocked until review and merge.

## Verified deliverables

- React/Vite/TypeScript minimal Vietnamese homepage, smoke test, ESLint and TypeScript configs, Node 22 npm lockfile, GitHub Actions validation.
- All original handoff and ten planning files imported preserving checksum: https://github.com/MMSsy596/Solar_Master_Chef/actions/runs/35511184126. Full archive SHA-256: `532b1df62210791ddb97407b116d371aa9de798a17c72223312c72a33c3eb508`. Temporary transfer and import workflow were removed. `docs/decisions.md` is original; `docs/task-board.md` was evidence-updated previously (board is maintainer-owned going forward).
- Security finding: the initial lockfile triggered two moderate audit entries arising from the same path-traversal advisory in `vitest` / `@vitest/mocker`, GHSA-82fw-gwwq-j7x9. npm 10.9.8 crashed inside Arborist peer-set resolution during the upgrade; npm 11.19.1 successfully resolved the update. Vitest `4.1.11` and a new `package-lock.json` were committed and validated. Diagnostic and temporary write-enabled lockfile workflows have been deleted.
- Verification after patch and removal of temporary workflows: https://github.com/MMSsy596/Solar_Master_Chef/actions/runs/35512329154 (`ec8bc7fc95ebe34b6b57a2f832aa94a6a647b440`): `npm ci`, `npm audit --audit-level=moderate` (0 vulnerabilities), typecheck, lint, 1 smoke test, and production build all SUCCESS.
- CI hardening: explicit `contents: read`; failing security gate at moderate-or-higher audit findings; GitHub Actions checkout/setup-node upgraded to v5 (Node 24 runtime) and checkout credentials are not persisted. Validation after this change: https://github.com/MMSsy596/Solar_Master_Chef/actions/runs/35512409267 (`87d0478ab177246b574956ecfc64bfac462bb734`), all six commands SUCCESS.

## Open findings and acceptance gates

- Independent reviewer approval is absent. PR #6 overlaps governance file `AGENTS.md` from PR #11 and planning/board paths in PR #8: maintainer must reconcile them without silently overwriting file ownership. Do NOT self-approve or auto-merge.
- Smoke-test coverage is exactly one homepage test; historical RED run was unavailable in the original offline container, so do not claim observed RED→GREEN. The implemented GREEN test is verified in actual CI.
- `eslint@9.39.5` warns that ESLint 9 is unsupported; this is an outstanding dependency-lifecycle warning, not resolved by the Vitest security patch. CI uses supported Node 24 action runtimes, project Node remains 22. `whatwg-encoding` emits a transitive deprecation warning. No observed high/critical or moderate audit vulnerabilities on the verified patch revision.
- Preview/deployment is not configured or tested. Do not claim a public preview or publish without owner approval/hosting access; if a preview is an acceptance gate, owner/maintainer must decide on hosting first.
- Review the diff against `docs/planning/`, `docs/handoff/`, ownership and scope. Only after independent review and merge may T02 branch off refreshed `main` and implement schema v1.
