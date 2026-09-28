import { describe, expect, it } from 'vitest';
import { ClaimGraph } from '../../src/research/claimGraph.ts';
import { detectConflicts } from '../../src/research/conflictDetector.ts';
import { clusterVariants } from '../../src/research/variantCluster.ts';
import type { ResearchClaim } from '../../src/research/types.ts';

describe('C03: Claims, Conflicts, and Variant Clustering', () => {
  describe('R11: ClaimGraph & Provenance Invariants', () => {
    it('sets status to unknown and confidence to inferred when claim has no sourceRefs', () => {
      const graph = new ClaimGraph();
      const claim: ResearchClaim<string> = {
        claimId: 'claim-01',
        subject: 'dish',
        path: 'canonicalNameVi',
        value: 'Trứng chiên',
        sourceRefs: [], // NO SOURCE!
        confidence: 'single-source',
        status: 'supported',
      };

      graph.addClaim(claim);
      const retrieved = graph.getClaim('claim-01');
      expect(retrieved).toBeDefined();
      expect(retrieved?.status).toBe('unknown');
      expect(retrieved?.confidence).toBe('inferred');
    });

    it('marks single-source and multi-source confidence correctly', () => {
      const graph = new ClaimGraph();
      graph.addClaim({
        claimId: 'claim-single',
        subject: 'servings',
        path: 'baseServings',
        value: 2,
        sourceRefs: [{ sourceId: 'src-01' }],
        confidence: 'single-source',
        status: 'supported',
      });
      expect(graph.getClaim('claim-single')?.confidence).toBe('single-source');

      graph.addClaim({
        claimId: 'claim-multi',
        subject: 'servings',
        path: 'baseServings',
        value: 2,
        sourceRefs: [{ sourceId: 'src-01' }, { sourceId: 'src-02' }],
        confidence: 'single-source',
        status: 'supported',
      });
      expect(graph.getClaim('claim-multi')?.confidence).toBe('multi-source');
    });
  });

  describe('R12 & R13: Conflict Detection & No Averaging', () => {
    it('detects conflicting quantities without averaging (R13)', () => {
      const graph = new ClaimGraph();

      // Source 1 claims 2 eggs
      graph.addClaim({
        claimId: 'claim-qty-1',
        subject: 'ingredient',
        path: 'egg.quantity',
        value: { value: 2, unit: 'piece' },
        sourceRefs: [{ sourceId: 'src-01' }],
        confidence: 'single-source',
        status: 'supported',
      });

      // Source 2 claims 3 eggs
      graph.addClaim({
        claimId: 'claim-qty-2',
        subject: 'ingredient',
        path: 'egg.quantity',
        value: { value: 3, unit: 'piece' },
        sourceRefs: [{ sourceId: 'src-02' }],
        confidence: 'single-source',
        status: 'supported',
      });

      const conflicts = detectConflicts(graph);
      expect(conflicts).toHaveLength(1);
      expect(conflicts[0].path).toBe('egg.quantity');
      expect(conflicts[0].candidates).toHaveLength(2);

      // Verify candidates contain exact values (2 and 3), absolutely NOT averaged (2.5)
      const values = conflicts[0].candidates.map((c) => (c.value as { value: number }).value);
      expect(values).toContain(2);
      expect(values).toContain(3);
      expect(values).not.toContain(2.5);

      // Verify claims are marked conflicting
      expect(graph.getClaim('claim-qty-1')?.status).toBe('conflict');
      expect(graph.getClaim('claim-qty-2')?.status).toBe('conflict');
    });

    it('returns empty conflicts when claims for the same path agree', () => {
      const graph = new ClaimGraph();
      graph.addClaim({
        claimId: 'c1',
        subject: 'dish',
        path: 'title',
        value: 'Trứng Chiên',
        sourceRefs: [{ sourceId: 's1' }],
        confidence: 'single-source',
        status: 'supported',
      });
      graph.addClaim({
        claimId: 'c2',
        subject: 'dish',
        path: 'title',
        value: 'Trứng Chiên', // Same value!
        sourceRefs: [{ sourceId: 's2' }],
        confidence: 'single-source',
        status: 'supported',
      });

      const conflicts = detectConflicts(graph);
      expect(conflicts).toHaveLength(0);
    });
  });

  describe('R24 & R25: Variant Clustering & Source Requirements', () => {
    it('flags source-less variant candidates as incomplete (R25)', () => {
      const variants = clusterVariants('trung-chien', [
        {
          nameVi: 'Trứng chiên phô mai truffle',
          sourceRefs: [], // NO SOURCES! Pure AI hypothesis
        },
      ]);

      expect(variants).toHaveLength(1);
      expect(variants[0].status).toBe('incomplete');
      expect(variants[0].sourceRefs).toHaveLength(0);
    });

    it('clusters variants deterministically by support level then alphabetical name (R24)', () => {
      const candidates = [
        {
          nameVi: 'Trứng chiên cà chua',
          sourceRefs: ['s1'],
        },
        {
          nameVi: 'Trứng chiên truyền thống',
          sourceRefs: ['s1', 's2', 's3'], // 3 sources => should be first
        },
        {
          nameVi: 'Trứng chiên thịt băm',
          sourceRefs: ['s1', 's2'], // 2 sources => should be second
        },
      ];

      const res1 = clusterVariants('trung-chien', candidates);
      const res2 = clusterVariants('trung-chien', candidates);

      expect(res1).toEqual(res2);
      expect(res1[0].nameVi).toBe('Trứng chiên truyền thống');
      expect(res1[1].nameVi).toBe('Trứng chiên thịt băm');
      expect(res1[2].nameVi).toBe('Trứng chiên cà chua');
    });

    it('marks variant as conflicting when sources report different servings', () => {
      const variants = clusterVariants('trung-chien', [
        {
          nameVi: 'Trứng chiên hành',
          sourceRefs: ['s1'],
          servings: 2,
        },
        {
          nameVi: 'Trứng chiên hành',
          sourceRefs: ['s2'],
          servings: 4, // CONFLICT!
        },
      ]);

      expect(variants).toHaveLength(1);
      const v = variants[0];
      expect(v.status).toBe('conflicting');
      expect(v.servings.value).toBeNull(); // Value cannot be guessed or averaged
      expect(v.servings.conflicts).toHaveLength(2);
    });
  });
});
