# T01 foundation — verification snapshot (2026-09-20)

**Implementation staged, NOT done:** awaiting independent PR review and merge. PR https://github.com/MMSsy596/Solar_Master_Chef/pull/6, branch `feat/T01-foundation`. `main` is unchanged by T01; do not start T02 until T01 is approved and merged.

## Implemented and verified

- React/Vite/TypeScript placeholder homepage, one Vitest smoke test, ESLint + TypeScript, npm lockfile and CI.
- Complete handoff and planning docs checksum-verified and imported via https://github.com/MMSsy596/Solar_Master_Chef/actions/runs/35511184126; original ZIP SHA-256 `532b1df62210791ddb97407b116d371aa9de798a17c72223312c72a33c3eb508`.
- Two moderate dependency warnings originally from a single Vitest/@vitest/mocker advisory GHSA-82fw-gwwq-j7x9. Patched by pinning Vitest 4.1.11 and regenerating lockfile with npm 11.19.1 after npm 10.9.8 Arborist resolver crash. Diagnostic and temporary write-enabled workflows removed.
- CI uses read-only token, non-persisted credentials, checkout/setup-node v5, and a gate `npm audit --audit-level=moderate`. All 6 checks passed at https://github.com/MMSsy596/Solar_Master_Chef/actions/runs/35512639449 (revision `4087ae648decbdfbf8ad7d956319cbc81758793f`). npm audit reported 0 vulnerabilities at previous verified revision `69afdd9316d3e765a3289b388d0d6f62b2df1a90`; audit gate also passed on latest listed CI. All code and dependency files are unchanged since the audited build; verify fresh CI for any future PR HEAD.

## Outstanding

- Independent reviewer not appointed/approved. PR #8 planning/board and PR #11 AGENTS governance overlaps require maintainer reconciliation. Never auto-merge, self-approve, or overwrite other owners' files.
- Original RED test execution was unavailable; only 1 GREEN homepage smoke test is evidenced by CI. No deployment preview URL exists; seek owner approval before publishing and decide whether preview blocks acceptance.
- ESLint 9.39.5 end-of-support and transitive whatwg-encoding deprecation warnings remain. Distinguish from the resolved Vitest security alert.
- After review + merge, start T02 on a new branch from refreshed main; preserve contract gate before recipe JSON.
