# LOCAL-AGENT NEXT CODE GATE — PR #84 scope repair + CODE-01 R1

Date: 2026-10-05  
Repository: `MMSsy596/Solar_Master_Chef`  
Owner directive: **MANDATORY for the next local-agent coding session.**

## Current verified state

- Current main baseline observed by Maintainer: `e41d1166ad6641c941fb8a39e59bc1c3085c77bd`.
- Open PWA PR: #84, branch `feat/CODEX-pwa-offline`.
- PR #84 current HEAD observed: `ce071721e63b4a47ab608c7f633b0db88ef18fda`.
- Authoritative PWA review packet already on main:
  `docs/governance/CODE_01_PWA_OFFLINE_R1_20260928.md`.
- Original reviewed PWA implementation HEAD: `1c15035ca3a065daf1ee5623d833e1f6d0e8dec2`.
- Comparing `1c15035c...` -> `ce071721...` shows **2 commits / unrelated feature+asset work**, while the PWA files themselves are not changed by that delta.
- Therefore the six R1 findings are still mandatory and must not be treated as fixed by the newer PR HEAD.
- GitHub CI at the current PR HEAD is green, but the Cloudflare preview bot reports a failed preview build for `ce07172`. Green CI does not override either the R1 review findings or preview/deployment failure.

Unrelated work currently contaminating PR #84 includes:
- `docs/qa/COMPLETENESS_AUDIT_REPORT.md`
- `public/ingredient-icons/manifest.json`
- `public/ingredient-icons/sprite.svg`
- `src/data/dishIllustrations.tsx`
- `src/data/dishMetadata.ts`
- `src/data/seedCatalog.ts`
- `src/features/common/IngredientIcon.tsx`
- `src/features/wiki/WikiPage.tsx`
- `src/router/RecipeRouteDetail.tsx`

## Hard rule for the next coding session

**Do not start or continue any new feature, content seeding, wiki, metadata, nutrition/health-copy, illustration, icon-integration, or unrelated refactor until this gate is resolved.**

The next coding session MUST first repair PR #84 and implement CODE-01 R1.

## Required execution order

### 0. Sync and preserve work — no destructive cleanup

1. `git fetch origin --prune`.
2. Inspect `origin/main`, PR #84 HEAD, the commits after `1c15035c...`, and the working tree.
3. Preserve all unrelated work before removing it from the PWA PR:
   - create a clearly named safety branch/tag or equivalent recoverable reference from the current contaminated HEAD; and
   - record the exact full SHA in the handoff.
4. **Do not force-push. Do not delete branches. Do not silently discard commits.**

Preferred cleanup on the existing PR branch: use ordinary revert commit(s) for the unrelated commits so PR #84 returns to CODE-01-only scope while preserving history.

Fallback only if a clean non-destructive revert is not feasible: create a clean replacement PWA branch from current main, carry forward only the legitimate CODE-01 implementation, implement R1 there, open a replacement PR, and explicitly mark PR #84 as superseded. Do not close/supersede without leaving traceable links.

### 1. Implement the authoritative R1 packet

Read and satisfy every requirement in:
`docs/governance/CODE_01_PWA_OFFLINE_R1_20260928.md`

All six findings are blocking:

- **R1-01 P0** — deterministic precache must include the actual built Vite JS/CSS app shell; no hand-written hashed filenames.
- **R1-02 P0** — registration/cache/fallback must be root + subpath aware, including `/master-chef/`.
- **R1-03 P0** — fail-closed cache policy: cache only explicit same-origin public shell/static resources; everything else network-only.
- **R1-04 P0** — all runtime cache writes must be lifecycle-bound via await / `event.waitUntil(...)`.
- **R1-05 P1** — required precache failure must fail install/offline-ready semantics; do not swallow it then `skipWaiting()`.
- **R1-06 P1** — remove absolute durability wording for browser-local session storage.

Do not infer browser acceptance from unit tests.

### 2. Tests required before handoff

At minimum prove:

1. root base;
2. non-root base `/master-chef/`;
3. deterministic built JS/CSS shell coverage;
4. non-allowlisted GET is network-only and not cached;
5. cache write is bound to fetch lifetime;
6. required precache failure does not become a valid offline-ready install;
7. no reload-loop regression;
8. no IndexedDB/session persistence regression.

Run:

- `npm ci`
- `npm audit --audit-level=moderate`
- `npm run typecheck`
- `npm run lint`
- `npm test -- --run`
- `npm run build`
- existing dist/public leakage audit

Then require official exact-head GitHub CI SUCCESS.

### 3. Cloudflare preview failure

Investigate the failed Cloudflare preview for current PR #84 HEAD.

- If caused by code/build/config under repository control: fix it in the appropriate scoped change and add regression coverage where practical.
- If caused by missing Cloudflare credentials/account/platform state unavailable to the agent: record exact evidence and leave it BLOCKED; do not fabricate a fix or claim deployment PASS.
- Do not deploy production.

### 4. Scope and safety constraints

- No content publication bypass.
- Public catalog remains fail-closed if approved manifest count is zero.
- Do not fabricate cook-test, measurement, rights, reviewer, or browser evidence.
- Do not change ADR/schema/publication policy merely to make tests pass.
- Do not merge PR #84 yourself.
- Do not force-push or delete branches.
- Keep unrelated feature work on its own branch/PR and subject it to separate review.

## Mandatory handoff format

`LOCAL-NEXT-CODE | status | safety branch/ref + SHA | PWA branch/PR + full HEAD SHA | unrelated work disposition | R1-01..R1-06 result | test counts | exact-head CI | Cloudflare preview status | blockers | next maintainer action`

## Gate result

Until the above handoff is produced and Maintainer re-review accepts it:

- PR #84 remains **CHANGES REQUESTED**.
- T14 offline browser acceptance remains blocked.
- New feature coding is lower priority and must not supersede this gate.
