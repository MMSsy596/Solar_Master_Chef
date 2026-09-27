import type { DishResearchRequest } from './types.ts';
import { normalizeDishQuery } from './normalizeDishQuery.ts';

export interface PlannedQuery {
  query: string;
  intent: 'recipe' | 'ingredients' | 'steps' | 'variants' | 'servings' | 'safety' | 'nutrition';
  priority: number; // 1 = highest
}

export function planResearchQueries(request: DishResearchRequest): PlannedQuery[] {
  const { normalizedQuery } = normalizeDishQuery(request.query);
  const planned: PlannedQuery[] = [];
  const seenQueries = new Set<string>();

  const addQuery = (query: string, intent: PlannedQuery['intent'], priority: number) => {
    const trimmed = query.trim();
    if (!seenQueries.has(trimmed.toLowerCase())) {
      seenQueries.add(trimmed.toLowerCase());
      planned.push({ query: trimmed, intent, priority });
    }
  };

  // Core recipe discovery
  addQuery(`${normalizedQuery} công thức`, 'recipe', 1);
  addQuery(`${normalizedQuery} nguyên liệu định lượng`, 'ingredients', 2);
  addQuery(`${normalizedQuery} cách làm từng bước`, 'steps', 2);
  addQuery(`${normalizedQuery} số suất khẩu phần`, 'servings', 3);

  // Variant queries
  if (request.include.variants) {
    addQuery(`${normalizedQuery} các biến thể cách nấu`, 'variants', 3);
    if (request.variantPolicy.names && request.variantPolicy.names.length > 0) {
      for (const varName of request.variantPolicy.names.slice(0, request.variantPolicy.maxVariants)) {
        addQuery(`${normalizedQuery} ${varName} công thức`, 'variants', 2);
      }
    }
  }

  // Safety & storage
  if (request.include.safety) {
    addQuery(`${normalizedQuery} an toàn thực phẩm bảo quản nhiệt độ`, 'safety', 4);
  }

  // Nutrition & calories
  if (request.include.nutrition) {
    addQuery(`${normalizedQuery} calo dinh dưỡng 100g`, 'nutrition', 5);
  }

  // Sort by priority ascending (1 first)
  planned.sort((a, b) => a.priority - b.priority);

  return planned;
}
