# T01 foundation — verified status (2026-09-20)

**Status: implemented and awaiting independent review / merge; NOT done.** PR: https://github.com/MMSsy596/Solar_Master_Chef/pull/6; branch: `feat/T01-foundation`. `main` is not updated with T01. T02 implementation is blocked until review and merge.

## Verified deliverables

- React/Vite/TypeScript minimal Vietnamese homepage, one smoke test, ESLint and TypeScript configs, Node 22 npm lockfile, GitHub Actions validation.
- All original handoff and ten planning files imported preserving checksum: https://github.com/MMSsy596/Solar_Master_Chef/actions/runs/35511184126. Full archive SHA-256: `532b1df62210791ddb97407b116d371aa9de798a17c72223312c72a33c3eb508`. Temporary transfer and import workflow were removed. `docs/decisions.md` is original; `docs/task-board.md` was evidence-updated previously (board is maintainer-owned going forward).
- Security finding: the initial lockfile triggered two moderate audit entries from one path-traversal advisory in `vitest` / `@vitest/mocker`, GHSA-82fw-gwwq-j7x9. npm 10.9.8 crashed inside Arborist peer-set resolution during upgrade; npm 11.19.1 successfully resolved the update. Vitest `4.1.11` and updated `package-lock.json` were committed and validated. Diagnostic and temporary write-enabled lockfile workflows are absent from the final tree.
- Standard PR CI https://github.com/MMSsy596/Solar_Master_Chef/actions/runs/35512502398 at commit `88eafec3e715fb7a2075136b1c1416be330d0dc0`: `npm ci`, `npm audit --audit-level=moderate` (0 vulnerabilities), typecheck, lint, 1 smoke test, and production build all SUCCESS.
- CI hardening: explicit `contents: read`; audit gate for moderate-or-higher vulnerabilities; checkout/setup-node v5 Node 24 runtimes; no persisted checkout credentials. Earlier hardened workflow also passed at https://github.com/MMSsy596/Solar_Master_Chef/actions/runs/35512409267. The most recent docs-only commit still requires its own check before final review.

## Open findings and acceptance gates

- Independent reviewer approval absent. PR #6 overlaps governance file `AGENTS.md` in PR #11 and planning/board paths in PR #8: maintainer must reconcile them without silently overwriting ownership. Do NOT self-approve or auto-merge.
- Exactly one homepage smoke test; historical RED run unavailable in original offline container, so do not claim observed RED→GREEN. GREEN test verified in CI.
- `eslint@9.39.5` warns ESLint 9 is unsupported; outstanding lifecycle warning, not resolved by Vitest patch. Project Node remains 22; actions v5 use Node 24 internally. Transitive `whatwg-encoding` emits deprecation warning. No moderate/higher audit vulnerabilities on verified patch revision.
- Preview/deployment not configured or tested. Do not claim public preview or publish without owner approval and hosting access; owner/maintainer decides whether preview is acceptance-blocking.
- Review diff against planning/handoff and ownership. Only after independent review and merge may T02 start from refreshed `main`.
