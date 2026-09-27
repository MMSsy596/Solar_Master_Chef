import type { ResearchClaim } from './types.ts';

export class ClaimGraph {
  private readonly claims = new Map<string, ResearchClaim>();
  private readonly claimsBySubjectAndPath = new Map<string, ResearchClaim[]>();

  addClaim<T>(claim: ResearchClaim<T>): void {
    // Invariant R11: A supported claim MUST have at least 1 valid sourceRef
    if (!claim.sourceRefs || claim.sourceRefs.length === 0) {
      claim.status = 'unknown';
      claim.confidence = 'inferred';
    } else if (claim.sourceRefs.length === 1) {
      if (claim.status !== 'conflict' && claim.status !== 'rejected') {
        claim.status = 'supported';
      }
      claim.confidence = 'single-source';
    } else if (claim.sourceRefs.length > 1) {
      if (claim.status !== 'conflict' && claim.status !== 'rejected') {
        claim.status = 'supported';
      }
      claim.confidence = 'multi-source';
    }

    this.claims.set(claim.claimId, claim as ResearchClaim);

    const key = `${claim.subject}:${claim.path}`;
    const existing = this.claimsBySubjectAndPath.get(key) ?? [];
    existing.push(claim as ResearchClaim);
    this.claimsBySubjectAndPath.set(key, existing);
  }

  getClaim(claimId: string): ResearchClaim | undefined {
    return this.claims.get(claimId);
  }

  getClaimsByPath(subject: ResearchClaim['subject'], path: string): ResearchClaim[] {
    const key = `${subject}:${path}`;
    return this.claimsBySubjectAndPath.get(key) ?? [];
  }

  getAllClaims(): ResearchClaim[] {
    return Array.from(this.claims.values());
  }

  count(): number {
    return this.claims.size;
  }
}
