import { describe, expect, it } from 'vitest';
import { normalizeDishQuery } from '../../src/research/normalizeDishQuery.ts';
import { planResearchQueries } from '../../src/research/queryPlanner.ts';
import {
  canonicalizeUrl,
  dedupeSources,
  extractDomain,
  generateDeterministicSourceId,
} from '../../src/research/sourceDedupe.ts';
import { SourceRegistry } from '../../src/research/sourceRegistry.ts';
import type { DishResearchRequest } from '../../src/research/types.ts';

describe('C02: Query & Source Pipeline', () => {
  describe('R01 & R02: normalizeDishQuery', () => {
    it('normalizes Vietnamese dish queries and generates slugs', () => {
      const res1 = normalizeDishQuery('  Trứng   Chiên  ');
      expect(res1.displayQuery).toBe('Trứng Chiên');
      expect(res1.normalizedQuery).toBe('trứng chiên');
      expect(res1.slug).toBe('trung-chien');

      const res2 = normalizeDishQuery('Bò Kho Gừng');
      expect(res2.displayQuery).toBe('Bò Kho Gừng');
      expect(res2.normalizedQuery).toBe('bò kho gừng');
      expect(res2.slug).toBe('bo-kho-gung');
    });

    it('rejects empty, whitespace-only, or symbol-only queries', () => {
      expect(() => normalizeDishQuery('')).toThrowError(/Tên món ăn không được để trống/);
      expect(() => normalizeDishQuery('    ')).toThrowError(/Tên món ăn không được để trống/);
      expect(() => normalizeDishQuery('!@#$%^&*()')).toThrowError(/không hợp lệ/);
    });
  });

  describe('R03: canonicalizeUrl', () => {
    it('normalizes http/https URLs, removes tracking params and trailing slash', () => {
      const input = 'https://EXAMPLE.com:443/mon-ngon/trung-chien/?utm_source=facebook&fbclid=xyz&b=2&a=1#step-2';
      const output = canonicalizeUrl(input);
      expect(output).toBe('https://example.com/mon-ngon/trung-chien?a=1&b=2');
    });

    it('rejects non-http/https protocols such as javascript: or file:', () => {
      expect(() => canonicalizeUrl('javascript:alert(1)')).toThrowError(/Chỉ hỗ trợ giao thức HTTP\/HTTPS/);
      expect(() => canonicalizeUrl('file:///etc/passwd')).toThrowError(/Chỉ hỗ trợ giao thức HTTP\/HTTPS/);
      expect(() => canonicalizeUrl('invalid-url')).toThrowError(/URL không hợp lệ/);
    });
  });

  describe('R04 & R05: Source deduplication & domain cap', () => {
    it('deduplicates identical canonical URLs and generates deterministic IDs', () => {
      expect(extractDomain('https://bep.vn/trung-chien')).toBe('bep.vn');
      const items = [
        { url: 'https://bep.vn/trung-chien?utm_source=fb' },
        { url: 'https://bep.vn/trung-chien/' }, // Duplicate canonical URL!
        { url: 'https://monngon.com/trung-chien' },
      ];

      const deduped = dedupeSources(items);
      expect(deduped).toHaveLength(2);
      expect(deduped[0].canonicalUrl).toBe('https://bep.vn/trung-chien');
      expect(deduped[1].canonicalUrl).toBe('https://monngon.com/trung-chien');

      // Deterministic IDs are stable
      const id1 = generateDeterministicSourceId('https://bep.vn/trung-chien');
      const id2 = generateDeterministicSourceId('https://bep.vn/trung-chien');
      expect(id1).toBe(id2);
      expect(deduped[0].sourceId).toBe(id1);
    });

    it('caps sources per domain to prevent domination by single site (R05)', () => {
      const items = [
        { url: 'https://bep.vn/recipe-1' },
        { url: 'https://bep.vn/recipe-2' },
        { url: 'https://bep.vn/recipe-3' },
        { url: 'https://bep.vn/recipe-4' }, // 4th
        { url: 'https://bep.vn/recipe-5' }, // 5th should be skipped if maxPerDomain = 3
        { url: 'https://monngon.com/recipe-1' },
      ];

      const deduped = dedupeSources(items, { maxPerDomain: 3 });
      const bepVnSources = deduped.filter((s) => s.domain === 'bep.vn');
      expect(bepVnSources).toHaveLength(3);
      expect(deduped).toHaveLength(4);
    });
  });

  describe('queryPlanner', () => {
    it('generates prioritized search intents based on request flags', () => {
      const req: DishResearchRequest = {
        schemaVersion: 1,
        requestId: 'req-01',
        query: 'trứng chiên',
        locale: 'vi-VN',
        variantPolicy: {
          mode: 'discover',
          names: ['hành', 'cà chua'],
          maxVariants: 2,
        },
        sourcePolicy: {
          maxSources: 10,
          maxSourcesPerVariant: 3,
          preferredLanguages: ['vi'],
          allowedSourceKinds: ['recipe'],
        },
        include: {
          variants: true,
          nutrition: true,
          safety: true,
          rights: true,
          outcome: true,
        },
      };

      const planned = planResearchQueries(req);
      expect(planned.length).toBeGreaterThan(4);

      const queryStrings = planned.map((p) => p.query);
      expect(queryStrings).toContain('trứng chiên công thức');
      expect(queryStrings).toContain('trứng chiên nguyên liệu định lượng');
      expect(queryStrings).toContain('trứng chiên hành công thức');
      expect(queryStrings).toContain('trứng chiên cà chua công thức');
      expect(queryStrings.some((q) => q.includes('an toàn'))).toBe(true);
      expect(queryStrings.some((q) => q.includes('dinh dưỡng') || q.includes('calo'))).toBe(true);
    });
  });

  describe('SourceRegistry', () => {
    it('registers sources and computes domain counts', () => {
      const registry = new SourceRegistry();
      const s1 = SourceRegistry.fromManualItem({
        url: 'https://bep.vn/trung-chien',
        title: 'Trứng chiên',
        excerpt: 'Trứng chiên hành',
      });
      const s2 = SourceRegistry.fromManualItem({
        url: 'https://monngon.com/trung-chien',
        title: 'Trứng rán',
        excerpt: 'Trứng rán nước mắm',
      });

      registry.register(s1);
      registry.register(s2);

      expect(registry.count()).toBe(2);
      expect(registry.independentDomainCount()).toBe(2);
      expect(registry.getById(s1.sourceId)).toEqual(s1);
      expect(registry.getByUrl('https://bep.vn/trung-chien?utm_source=test')).toEqual(s1);
    });
  });
});
