# ASSET-01 — Ingredient icon library (draft, asset-only)

**Refresh base:** `main` at `b677b8b6dea21f89a59f8da97b794847c3f093fc`. **Scope:** presentation assets only. This branch does not edit `content/`, `schemas/`, `src/`, `tests/`, AGY's research, or maintainer's task board. It does not add verified recipes or food claims.

## Deliverables and inventory

- `public/ingredient-icons/sprite.svg`: original transparent-background, 64×64-viewBox, pastel vector symbols. It includes 21 category fallbacks and 10 distinct illustrations for the 10 currently present canonical ingredient IDs.
- `public/ingredient-icons/manifest.json`: UI-only registry mapping exact existing ingredient IDs to symbol IDs; fallback from `ingredient.category`, then `other`. This is **not** a new ingredient catalog, schema or source of identity/aliases.
- Sizes (logical CSS pixels): `micro 16`, `small 20`, `list 24`, `default 32`, `card 48`, `detail 64`, `hero 96`, `large 128`. SVG remains vector at higher device pixel ratios; **no separate PNG/WebP renditions are claimed**. Request separately if a consumer requires physical raster files.

**Available grouping for future AGY-validated ingredients:** vegetable/rau, herb/rau thơm, root/củ, tuber/khoai, fruit/trái cây, meat/thịt, poultry/gia cầm, fish/cá, seafood/hải sản, egg/trứng, legume/đậu, grain/ngũ cốc, noodle/mì-bún, tofu/đậu phụ, mushroom/nấm, dairy/sữa, spice/gia vị, oil/dầu, bakery/bánh mì, beverage/đồ uống, other/khác. Labels are navigation aids, NOT interchangeable food identities or purchasing groups. This grouping does not create entries in `content/ingredients`.

## Render contract (for the assigned Codex UI owner, not integrated in this branch)

```tsx
// The caller supplies the canonical ingredient record, chosen size, and imported manifest.
const symbol = manifest.ingredientIcons[ingredient.id]
  ?? manifest.categoryIcons[ingredient.category]?.symbol
  ?? manifest.fallbackSymbol;
const base = import.meta.env.BASE_URL;
const href = `${base}ingredient-icons/sprite.svg#${symbol}`;

// Use the existing canonical name for the accessible label, not the icon's shape.
<svg width={sizePx} height={sizePx} viewBox="0 0 64 64"
  role="img" aria-label={ingredient.nameVi} focusable="false">
  <use href={href} />
</svg>
```

`manifest` is JSON in `public/` and may be loaded via `fetch(`${base}ingredient-icons/manifest.json`)` by the UI integrator; the fragment example above is illustrative, not a compiled or tested React component. Escape/validate any untrusted symbol input: use only IDs from the static manifest. On a failed sprite request, keep the ingredient text visible, use a simple local placeholder and do not infer ingredient identity from appearance. Do not hardcode root `/` if deployed under a repository subpath. External `<use>` support and accessible announcements must be verified in the actual browser/assistive technology matrix.

**Display guidance:** compact search/filter: 16–24 px; pantry and shopping rows: 24–32 px; recipe/menu cards: 48–64 px; detail/empty-state: 96–128 px. Preserve original 64×64 aspect ratio. Decorative repeats use `aria-hidden="true"`; when the icon is the only identifier, supply a visible ingredient label as well. Icon colour must never be the sole means of indicating stock, freshness, allergen or QA state.

## Data authority and rights

The actual ingredient records and names remain in AGY-owned `content/ingredients/*.json` under frozen schema v1. AGY's 41-item candidate dictionary contains unresolved form/species/cut/derived items; **do not auto-promote these candidates**. Do not treat the icon for an egg, fish or milk as SKU verification, allergen clearance, ingredient substitution, edible yield, nutrition, recipe QA or permission to publish a recipe. The illustrations are drawn from simple original SVG shapes; no third-party recipe photos/art are included. Owner/editor should review the icon set and rights statement before public release.

## Maintainer structural review — 2026-09-28

Verified against current canonical inventory: 31 unique sprite symbols; 21 category symbols; 10 exact ingredient symbols; zero missing/duplicate symbol references; all 10 current canonical ingredient IDs have exactly one mapping and there are no extra mapped canonical IDs. Rights provenance remains a repository declaration of original geometric art and is not third-party-certified. Real Chromium/Firefox external `<use>`, 16–128px visual clipping, 360px light/dark and assistive-technology behavior remain NOT VERIFIED and belong to T14/code integration acceptance.

## Acceptance and deferred work

1. Confirm registry keys against the exact `main` canonical IDs and verify all referenced symbol IDs exist in sprite; reject unresolved aliases and ambiguous ID mappings.
2. Check SVG parses and renders without clipping at 16, 24, 32, 48, 64, 96 and 128 px on 360-px mobile and desktop, light and dark backgrounds; test external SVG `<use>` and graceful fallback for missing asset.
3. Check keyboard/screen-reader name and no colour-only communication; verify no scraped/unlicensed media or nutritional/safety claims.
4. Run exact-HEAD CI and browser QA after a Codex-owned UI integration PR. This asset-only branch is **not** integrated, published, independently reviewed, or a replacement for the AGY T03 acceptance gate.

**Non-goals:** new ingredient JSON records, per-ingredient photo sourcing, raster export, library dependencies, updates to App/router or any recipe/stock logic. These require scoped ownership and separate acceptance.
