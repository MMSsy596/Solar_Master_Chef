# ADR-011 — Multi-Runtime Hono Backend & Trusted Editorial Publication Pipeline

- **Date:** 2026-11-18
- **Status:** Accepted by Project Owner (Stage 6 Full-Stack Operational Readiness)
- **Extends / Updates:** ADR-001, ADR-002, ADR-006 (Editorial Catalog scope only; multi-user consumer login & community ratings remain out of scope), ADR-007, ADR-008, ADR-009, ADR-010.

## 1. Context

With the Web MVP technical & data-safety closure gates completed (`CODE-01 R1` PWA, `WIKI-SAFETY-R1` sanitized candidate seed bank, `CODE-02` trusted SEO projection, `CODE-03` Playwright browser E2E harness, and `CODE-04` centralized ingredient icons), the Project Owner requested full end-to-end Backend ↔ Frontend operational readiness centered on **Catalog API & Safe Editorial Publication**.

Two deployment targets must work from the same TypeScript codebase without code duplication:
1. **Node.js >= 22 Server** (`@hono/node-server` + native `node:sqlite`, serving both `/api/v1/*` and built static `dist/` SPA assets).
2. **Cloudflare Workers + D1** (`wrangler.jsonc` + `D1Database` binding `DB` + static `ASSETS` SPA binding).

## 2. Decision

1. **Framework & Layering (`server/`):**
   - Use **Hono** (`hono`) with strict `Controller → Service → Repository → DatabaseDriver` separation and explicit DTO validation (`server/dto/catalogDto.ts`).
   - Controllers never execute SQL directly; multi-statement writes execute atomically inside database transactions (`BEGIN IMMEDIATE ... COMMIT/ROLLBACK` on `node:sqlite`, `db.batch(...)` on Cloudflare D1).

2. **Fail-Closed Public vs Editorial Boundary:**
   - **Public Read API (`/api/v1/health`, `/api/v1/catalog`, `/api/v1/recipes`, `/api/v1/recipes/:id`, `/api/v1/ingredients`, `/api/v1/sources`):**
     - Exposes ONLY canonical public ingredients and recipes that hold an active, non-revoked `PublicationEntry` whose `sha256RecipeDigest` matches the stored `Recipe` (`status: 'published'`) and passes `validateRecipe` + `validateSource`.
     - When `approvedCount === 0`, `/api/v1/catalog` returns the 10 canonical baseline ingredients and `recipes: []`, `sources: []` (100% consistent with static safe-empty mode).
   - **Protected Editorial & Publication API (`/api/v1/admin/*`):**
     - Protected by `SMC_ADMIN_TOKEN` verified via constant-time digest comparison.
     - **Fail-closed when unconfigured:** if `SMC_ADMIN_TOKEN` is unset or shorter than 16 characters, all `/api/v1/admin/*` routes return `503 ADMIN_NOT_CONFIGURED`.
     - **Publication Gate Enforcement:** `POST /api/v1/admin/publications/publish` rejects any candidate unless:
       1. At least one valid `Source` exists and is referenced in `recipe.sourceIds`;
       2. All recipe ingredients exist in the repository and pass `validateIngredient`;
       3. All 4 QA food-safety checks (`temperatureVerified`, `allergenClearanceVerified`, `servingProtocolCompliant`, `measurementPolicyCompliant`) are explicitly `true`;
       4. `rights.recipeText === 'approved'` with non-empty `license` and `evidenceRefs`;
       5. `ownerApproval` (`approvedBy`, `evidenceRef`) and `qa.reviewer` are explicitly provided;
       6. Upgraded `Recipe` (`status: 'published'`) passes full `validateRecipe` contract validation and receives a deterministic `sha256RecipeDigest`.

3. **Frontend ↔ Backend Integration & Offline Resilience:**
   - Frontend `useLiveCatalog` fetches `/api/v1/catalog`, validates every entity through `validateIngredient` / `validateRecipe` / `validateSource`, and falls back deterministically to `defaultCatalogBundle` when offline or hosted statically.
   - Service Worker (`public/sw.js`) keeps `/api/*` strictly network-only so live publication/revocation updates are never stale-cached, while user pantry/menu sessions in IndexedDB reevaluate cleanly via `catalogRevision` whenever published recipes change.
   - Route `/quan-tri` hosts the **Editorial Publication Studio** (`noindex, nofollow` + `Disallow: /quan-tri` in `robots.txt`), keeping candidate seed data strictly server-side so `dist/` passes `assert-public-dist.mjs` with zero sentinel or token leakage.

## 3. Consequences

- A single `npm run build && npm start` (with `SMC_ADMIN_TOKEN` set) runs the complete production server locally or in Docker/VPS; `wrangler deploy` targets Cloudflare Workers + D1 with matching schema and SPA routing.
- Public safety invariants (`unknown != 0`, zero fabricated nutrition/medical claims, fail-closed `approvedCount=0` until Owner approval) hold identically across DB, API, UI, SEO, and export/import boundaries.
