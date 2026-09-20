# T01 foundation — verified status (2026-09-20)

**Status: implemented and awaiting independent review / merge; NOT done.** PR: https://github.com/MMSsy596/Solar_Master_Chef/pull/6; branch: `feat/T01-foundation`. `main` is not updated with T01. T02 implementation is blocked until review and merge.

## Verified deliverables

- React/Vite/TypeScript minimal Vietnamese homepage, one smoke test, ESLint and TypeScript configs, Node 22 npm lockfile, GitHub Actions validation.
- All original handoff and ten planning files imported preserving checksum: https://github.com/MMSsy596/Solar_Master_Chef/actions/runs/35511184126. Full archive SHA-256: `532b1df62210791ddb97407b116d371aa9de798a17c72223312c72a33c3eb508`. Temporary transfer and import workflow were removed. `docs/decisions.md` is original; `docs/task-board.md` was evidence-updated previously (board is maintainer-owned going forward).
- Security finding: initial lockfile triggered two moderate audit entries from one path-traversal advisory in `vitest` / `@vitest/mocker`, GHSA-82fw-gwwq-j7x9. npm 10.9.8 crashed inside Arborist peer-set resolution during upgrade; npm 11.19.1 successfully resolved the update. Vitest `4.1.11` and updated `package-lock.json` were committed and validated. Diagnostic and temporary write-enabled lockfile workflows are absent from final tree.
- Standard PR CI https://github.com/MMSsy596/Solar_Master_Chef/actions/runs/35512579718 at `69afdd9316d3e765a3289b388d0d6f62b2df1a90`: `npm ci`, `npm audit --audit-level=moderate` (0 vulnerabilities), typecheck, lint, one smoke test and production build SUCCESS.
- CI hardened: explicit `contents: read`, audit gate for moderate-or-higher vulnerabilities, checkout/setup-node v5 on Node 24 runtimes, no persisted checkout credentials. After the latest documentation-only update, re-check the current PR HEAD run before merging.

## Open findings and acceptance gates

- Independent reviewer approval absent. PR #6 overlaps `AGENTS.md` with PR #11 and planning/board paths with PR #8: maintainer must reconcile without silently overwriting ownership. Do NOT self-approve or auto-merge.
- Exactly one homepage smoke test; historical RED run unavailable in original offline container, so do not claim observed RED→GREEN. GREEN test verified in CI.
- `eslint@9.39.5` warns that ESLint 9 is unsupported; outstanding lifecycle warning not resolved by Vitest patch. Project Node remains 22; actions v5 use Node 24 internally. Transitive `whatwg-encoding` emits deprecation warning. No moderate/higher audit vulnerabilities at verified patch revision.
- Preview/deployment not configured or tested. Do not claim public preview or publish without owner approval/hosting access; owner/maintainer decides whether preview blocks acceptance.
- Review diff against planning/handoff and ownership. Only after independent review and merge may T02 start from refreshed `main`.
