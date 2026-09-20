# T01 foundation — verified status (2026-09-20)

**Status: implementation submitted; NOT done until independent review and merge.** PR: https://github.com/MMSsy596/Solar_Master_Chef/pull/6; branch `feat/T01-foundation`. T02 implementation remains blocked until T01 is reviewed and merged.

## Verified deliverables

- React/Vite/TypeScript Vietnamese placeholder homepage, one smoke test, ESLint and TypeScript configs, Node 22, npm lockfile, GitHub Actions.
- Original handoff and ten planning files checksum-verified and imported: https://github.com/MMSsy596/Solar_Master_Chef/actions/runs/35511184126. Full archive SHA-256 `532b1df62210791ddb97407b116d371aa9de798a17c72223312c72a33c3eb508`. Original `docs/decisions.md` preserved. Board was evidence-updated previously; future board changes owned by maintainer.
- Initial `npm audit` reported two moderate findings from one Vitest / @vitest/mocker advisory GHSA-82fw-gwwq-j7x9. npm 10.9.8 crashed inside Arborist peer set during patch; npm 11.19.1 generated a valid updated lockfile for exact Vitest 4.1.11. All temporary write-enabled and diagnosis workflows were removed from branch.
- Final code/CI hardening at `87d0478ab177246b574956ecfc64bfac462bb734`: read-only token, non-persisted checkout credentials, actions checkout/setup-node v5, `npm audit --audit-level=moderate` security gate, all five code checks.
- Verified audit-enforced CI on `69afdd9316d3e765a3289b388d0d6f62b2df1a90`: https://github.com/MMSsy596/Solar_Master_Chef/actions/runs/35512579718. `npm ci`, audit (zero vulnerabilities), typecheck, lint, one smoke test, build SUCCESS. For the current PR HEAD, review its newest CI run, which may be a docs-only revision.

## Outstanding review and acceptance

- No independent reviewer approval. PR #6 overlaps `AGENTS.md` with PR #11 and planning/board with PR #8. Maintainer must reconcile duplicate file ownership. No self-approval or merge without review.
- Historical RED test execution was unavailable in offline container; do not claim observed RED→GREEN. The single GREEN homepage smoke test passed CI.
- ESLint 9.39.5 prints an end-of-support warning. Transitive `whatwg-encoding` prints a deprecation warning. These are lifecycle findings, distinct from the patched advisory.
- Deployment preview has not been configured or verified. Do not publish without the owner's hosting approval; maintainer/owner decides if a preview blocks T01 acceptance.
- After independent acceptance, merge PR #6 without overwriting other owners' files; only then branch T02 from updated main. See issue #1 and PR body for up-to-date status and CI evidence.
