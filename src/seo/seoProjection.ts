import { APP_PATHS, type AppRoute } from '../router/routeContract.ts';
import type { Ingredient, Recipe } from '../domain/types.ts';

export const DEFAULT_SITE_NAME = 'Solar Master Chef';
export const DEFAULT_SITE_TITLE = 'Solar Master Chef — Wiki Công Thức & Trợ Lý Bếp Việt';
export const DEFAULT_SITE_DESCRIPTION =
  'Wiki công thức nấu ăn tiếng Việt, quản lý kho nguyên liệu, gợi ý món từ tồn kho, phân bổ định lượng và lập danh sách mua sắm thông minh.';

export const PUBLIC_INDEXABLE_SHELL_PATHS = [
  APP_PATHS.home,
  APP_PATHS.menu,
  APP_PATHS.recommend,
  APP_PATHS.checklist,
  APP_PATHS.wiki,
] as const;

export interface RouteSeoMetadata {
  title: string;
  description: string;
  canonicalUrl: string;
  robots: 'index, follow' | 'noindex, nofollow';
  ogType: 'website' | 'article';
  jsonLd: Record<string, unknown> | null;
}

export function normalizeSiteOrigin(rawOrigin?: string): string {
  const candidate = (rawOrigin ?? '').trim();
  if (!candidate) {
    return 'https://solar-master-chef.local';
  }
  try {
    const parsed = new URL(candidate);
    const cleanPath = parsed.pathname.replace(/\/+$/, '');
    return `${parsed.origin}${cleanPath}`;
  } catch {
    return 'https://solar-master-chef.local';
  }
}

export function buildCanonicalUrl(origin: string, canonicalPath: string): string {
  const base = normalizeSiteOrigin(origin);
  const path = canonicalPath.startsWith('/') ? canonicalPath : `/${canonicalPath}`;
  return path === '/' ? `${base}/` : `${base}${path}`;
}

export function isPublicApprovedRecipe(recipe: Recipe): boolean {
  return (recipe.status === 'verified' || recipe.status === 'published') && !recipe.id.startsWith('fixture-');
}

export function getCanonicalRecipePath(recipeId: string): string {
  return `${APP_PATHS.wiki}/${encodeURIComponent(recipeId)}`;
}

/**
 * Builds Schema.org Recipe JSON-LD strictly from a public-approved recipe.
 * Returns `null` if the recipe is not public-approved (`verified`/`published`).
 * Never fabricates `aggregateRating`, `image`, or `nutrition` when unverified.
 */
export function buildApprovedRecipeJsonLd(
  recipe: Recipe,
  ingredients: readonly Ingredient[],
  siteOrigin: string,
): Record<string, unknown> | null {
  if (!isPublicApprovedRecipe(recipe)) {
    return null;
  }

  const ingredientMap = new Map(ingredients.map((item) => [item.id, item]));
  const canonicalPath = getCanonicalRecipePath(recipe.id);
  const canonicalUrl = buildCanonicalUrl(siteOrigin, canonicalPath);
  const totalMinutes = recipe.prepMinutes + recipe.cookMinutes;

  const jsonLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Recipe',
    name: recipe.titleVi,
    url: canonicalUrl,
    inLanguage: 'vi',
    recipeYield: `${recipe.baseServings} suất`,
    prepTime: `PT${recipe.prepMinutes}M`,
    cookTime: `PT${recipe.cookMinutes}M`,
    totalTime: `PT${totalMinutes}M`,
    recipeCategory: recipe.mealTypes.join(', '),
    recipeIngredient: recipe.ingredients.map((item) => {
      const nameVi = ingredientMap.get(item.ingredientId)?.nameVi ?? item.ingredientId;
      return `${item.quantity.value} ${item.quantity.unit} ${nameVi}`;
    }),
    recipeInstructions: recipe.steps.map((step, index) => ({
      '@type': 'HowToStep',
      position: index + 1,
      name: step.titleVi,
      text: step.instructionVi ?? step.titleVi,
    })),
  };

  if (
    recipe.nutrition.status === 'complete' &&
    typeof recipe.nutrition.kcalPerServing === 'number' &&
    Number.isFinite(recipe.nutrition.kcalPerServing)
  ) {
    jsonLd.nutrition = {
      '@type': 'NutritionInformation',
      calories: `${recipe.nutrition.kcalPerServing} calories`,
    };
  }

  return jsonLd;
}

export function resolveRouteSeoMetadata(options: {
  route: AppRoute;
  approvedRecipes: readonly Recipe[];
  ingredients: readonly Ingredient[];
  siteOrigin: string;
}): RouteSeoMetadata {
  const { route, approvedRecipes, ingredients, siteOrigin } = options;
  const publicApproved = approvedRecipes.filter(isPublicApprovedRecipe);

  if (route.id === 'not-found') {
    return {
      title: `Không tìm thấy trang — ${DEFAULT_SITE_NAME}`,
      description: DEFAULT_SITE_DESCRIPTION,
      canonicalUrl: buildCanonicalUrl(siteOrigin, APP_PATHS.home),
      robots: 'noindex, nofollow',
      ogType: 'website',
      jsonLd: null,
    };
  }

  if (route.id === 'research' || route.id === 'editorial') {
    return {
      title:
        route.id === 'editorial'
          ? `Quản trị xuất bản — ${DEFAULT_SITE_NAME}`
          : `Phòng nghiên cứu nội bộ — ${DEFAULT_SITE_NAME}`,
      description: 'Công cụ quản trị và biên tập nội bộ, không lập chỉ mục công khai.',
      canonicalUrl: buildCanonicalUrl(
        siteOrigin,
        route.id === 'editorial' ? APP_PATHS.editorial : APP_PATHS.research,
      ),
      robots: 'noindex, nofollow',
      ogType: 'website',
      jsonLd: null,
    };
  }

  if (route.id === 'wiki-detail') {
    const targetId = route.params.id;
    const matched = targetId ? publicApproved.find((r) => r.id === targetId) ?? null : null;
    if (!matched) {
      return {
        title: `Công thức chưa sẵn sàng — ${DEFAULT_SITE_NAME}`,
        description: 'Công thức này chưa được xuất bản trong danh mục công khai.',
        canonicalUrl: buildCanonicalUrl(siteOrigin, APP_PATHS.wiki),
        robots: 'noindex, nofollow',
        ogType: 'website',
        jsonLd: null,
      };
    }

    const canonicalPath = getCanonicalRecipePath(matched.id);
    return {
      title: `${matched.titleVi} — Công thức nấu ăn | ${DEFAULT_SITE_NAME}`,
      description: `Hướng dẫn nấu ${matched.titleVi} cho ${matched.baseServings} suất (chuẩn bị ${matched.prepMinutes} phút, nấu ${matched.cookMinutes} phút).`,
      canonicalUrl: buildCanonicalUrl(siteOrigin, canonicalPath),
      robots: 'index, follow',
      ogType: 'article',
      jsonLd: buildApprovedRecipeJsonLd(matched, ingredients, siteOrigin),
    };
  }

  const routeDescriptions: Record<string, { title: string; description: string }> = {
    home: {
      title: DEFAULT_SITE_TITLE,
      description: DEFAULT_SITE_DESCRIPTION,
    },
    menu: {
      title: `Thực đơn & Kho nguyên liệu — ${DEFAULT_SITE_NAME}`,
      description: 'Quản lý lô tồn kho nguyên liệu, chọn thực đơn nhiều món và phân bổ định lượng tự động.',
    },
    recommend: {
      title: `Gợi ý món ăn từ tồn kho — ${DEFAULT_SITE_NAME}`,
      description: 'Tìm kiếm và lọc gợi ý món ăn theo nguyên liệu sẵn có, bữa ăn và điều kiện an toàn dị ứng.',
    },
    checklist: {
      title: `Danh sách mua sắm & Lịch trình nấu — ${DEFAULT_SITE_NAME}`,
      description: 'Tổng hợp lượng cần mua theo quy cách đóng gói và lịch trình các bước nấu ăn.',
    },
    wiki: {
      title: `Từ điển món ăn & Nguyên liệu — ${DEFAULT_SITE_NAME}`,
      description: 'Tra cứu danh mục công thức đã kiểm duyệt và từ điển nguyên liệu chuẩn hóa.',
    },
  };

  const meta = routeDescriptions[route.id] ?? {
    title: DEFAULT_SITE_TITLE,
    description: DEFAULT_SITE_DESCRIPTION,
  };

  // Strip query parameters (such as ?share=...) from canonical URLs
  const hasSharePayload = Boolean(route.shareCode);

  return {
    title: meta.title,
    description: meta.description,
    canonicalUrl: buildCanonicalUrl(siteOrigin, route.canonicalPath),
    robots: hasSharePayload ? 'noindex, nofollow' : 'index, follow',
    ogType: 'website',
    jsonLd: null,
  };
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function buildSitemapXml(options: {
  siteOrigin: string;
  approvedCount: number;
  approvedRecipes: readonly Recipe[];
  publishedAt?: string;
}): string {
  const { siteOrigin, approvedCount, approvedRecipes, publishedAt } = options;
  const lastmodDate =
    publishedAt && /^\d{4}-\d{2}-\d{2}/.test(publishedAt)
      ? publishedAt.slice(0, 10)
      : null;

  const urls: string[] = PUBLIC_INDEXABLE_SHELL_PATHS.map((shellPath) =>
    buildCanonicalUrl(siteOrigin, shellPath),
  );

  // CODE-02 rule 3: when approvedCount === 0, emit ZERO recipe URLs
  if (approvedCount > 0) {
    for (const recipe of approvedRecipes) {
      if (isPublicApprovedRecipe(recipe)) {
        urls.push(buildCanonicalUrl(siteOrigin, getCanonicalRecipePath(recipe.id)));
      }
    }
  }

  const uniqueUrls = Array.from(new Set(urls));
  const entriesXml = uniqueUrls
    .map((loc) => {
      const lastmodTag = lastmodDate ? `\n    <lastmod>${escapeXml(lastmodDate)}</lastmod>` : '';
      return `  <url>\n    <loc>${escapeXml(loc)}</loc>${lastmodTag}\n  </url>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entriesXml}\n</urlset>\n`;
}

export function buildRobotsTxt(siteOrigin?: string): string {
  const lines = [
    'User-agent: *',
    'Allow: /',
    `Disallow: ${APP_PATHS.research}`,
    `Disallow: ${APP_PATHS.editorial}`,
    'Disallow: /api/',
  ];
  const trimmedOrigin = (siteOrigin ?? '').trim();
  if (trimmedOrigin) {
    lines.push(`Sitemap: ${buildCanonicalUrl(trimmedOrigin, '/sitemap.xml')}`);
  }
  return `${lines.join('\n')}\n`;
}

