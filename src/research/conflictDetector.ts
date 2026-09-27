import type { ResearchClaim, ResearchConflict } from './types.ts';
import { ClaimGraph } from './claimGraph.ts';

function valuesEqual(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (a === null || b === null || a === undefined || b === undefined) return false;
  if (typeof a !== typeof b) return false;

  if (typeof a === 'object') {
    return JSON.stringify(a) === JSON.stringify(b);
  }
  return false;
}

export function detectConflicts(claimGraph: ClaimGraph): ResearchConflict[] {
  const allClaims = claimGraph.getAllClaims();
  const groupedByPath = new Map<string, ResearchClaim[]>();

  for (const claim of allClaims) {
    const key = `${claim.subject}:${claim.path}`;
    const group = groupedByPath.get(key) ?? [];
    group.push(claim);
    groupedByPath.set(key, group);
  }

  const conflicts: ResearchConflict[] = [];
  let conflictCounter = 1;

  for (const [key, claims] of groupedByPath.entries()) {
    if (claims.length <= 1) continue;

    // Group claims by distinct values
    const distinctCandidates: Array<{
      value: unknown;
      sourceRefs: string[];
    }> = [];

    for (const claim of claims) {
      const existing = distinctCandidates.find((c) => valuesEqual(c.value, claim.value));
      const sourceIds = claim.sourceRefs.map((s) => s.sourceId);

      if (existing) {
        for (const sId of sourceIds) {
          if (!existing.sourceRefs.includes(sId)) {
            existing.sourceRefs.push(sId);
          }
        }
      } else {
        distinctCandidates.push({
          value: claim.value,
          sourceRefs: [...sourceIds],
        });
      }
    }

    // If there is more than 1 distinct candidate, we have a conflict!
    if (distinctCandidates.length > 1) {
      // Mark claims as conflicting
      for (const claim of claims) {
        claim.status = 'conflict';
        claim.confidence = 'conflicting';
      }

      const [, path] = key.split(':');
      conflicts.push({
        conflictId: `conflict-${conflictCounter++}`,
        path,
        description: `Bất đồng dữ liệu tại '${path}': có ${distinctCandidates.length} giá trị khác nhau giữa các nguồn. Không tự ý lấy trung bình hoặc suy đoán.`,
        status: 'conflict',
        candidates: distinctCandidates,
      });
    }
  }

  return conflicts;
}
