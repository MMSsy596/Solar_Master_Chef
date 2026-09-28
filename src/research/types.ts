import type { Recipe } from '../domain/types.ts';

export type RightsStatus =
  | 'unknown'
  | 'link-only'
  | 'permission-granted'
  | 'open-license'
  | 'public-domain';

export type SourceKind =
  | 'recipe'
  | 'official-safety'
  | 'nutrition'
  | 'manufacturer'
  | 'editorial'
  | 'unknown';

export interface ResearchSource {
  sourceId: string;
  canonicalUrl: string;
  originalUrl: string;
  title: string | null;
  publisher: string | null;
  author: string | null;
  sourceKind: SourceKind;
  language: string | null;
  accessedAt: string;
  rights: {
    status: RightsStatus;
    license: string | null;
    evidence: string | null;
  };
  extraction: {
    textAvailable: boolean;
    excerptCount: number;
    truncated: boolean;
  };
}

export interface DishResearchRequest {
  schemaVersion: 1;
  requestId: string;
  query: string;
  locale: 'vi-VN';
  requestedServings?: number;

  variantPolicy: {
    mode: 'discover' | 'single' | 'explicit';
    names?: string[];
    maxVariants: number;
  };

  sourcePolicy: {
    maxSources: number;
    maxSourcesPerVariant: number;
    preferredLanguages: string[];
    allowedSourceKinds: SourceKind[];
  };

  include: {
    variants: boolean;
    nutrition: boolean;
    safety: boolean;
    rights: boolean;
    outcome: boolean;
  };
}

export interface ResearchClaim<T = unknown> {
  claimId: string;
  subject:
    | 'dish'
    | 'variant'
    | 'ingredient'
    | 'step'
    | 'servings'
    | 'timing'
    | 'outcome'
    | 'safety'
    | 'nutrition'
    | 'rights';
  path: string;
  value: T;
  normalizedValue?: unknown;
  sourceRefs: Array<{
    sourceId: string;
    excerptId?: string;
  }>;
  confidence:
    | 'single-source'
    | 'multi-source'
    | 'conflicting'
    | 'inferred';
  status:
    | 'supported'
    | 'conflict'
    | 'unknown'
    | 'rejected';
  notes?: string[];
}

export interface ResearchEvidenceValue<T> {
  value: T;
  sourceRefs: string[];
  confidence?: 'single-source' | 'multi-source' | 'inferred' | 'unknown';
}

export interface ResearchIngredientLine {
  rawText: string;
  nameVi: string;
  quantity: {
    rawValue: string | null;
    normalizedValue: number | null;
    unit: string | null;
  } | null;
  role: 'main' | 'secondary' | 'seasoning' | 'garnish' | 'unknown';
  required: boolean | 'unknown';
  resolvedIngredientId?: string | null;
  sourceRefs: string[];
}

export interface ResearchStep {
  stepIndex: number;
  titleVi: string;
  instructionVi: string;
  activeMinutes?: number | null;
  passiveMinutes?: number | null;
  equipment: string[];
  foodSafetyNotes: string[];
  sourceRefs: string[];
}

export interface DishVariantResearch {
  variantId: string;
  nameVi: string;
  aliases: string[];
  status: 'supported' | 'conflicting' | 'incomplete';
  sourceRefs: string[];
  mealTypes: string[];
  servings: {
    value: number | null;
    sourceRefs: string[];
    conflicts: unknown[];
  };
  ingredients: ResearchIngredientLine[];
  equipment: ResearchEvidenceValue<string[]>;
  timing: {
    prepMinutes: ResearchEvidenceValue<number | null>;
    cookMinutes: ResearchEvidenceValue<number | null>;
  };
  steps: ResearchStep[];
  outcome: {
    appearance: ResearchEvidenceValue<string[]>;
    texture: ResearchEvidenceValue<string[]>;
    aroma: ResearchEvidenceValue<string[]>;
    donenessCues: ResearchEvidenceValue<string[]>;
    servingNotes: ResearchEvidenceValue<string[]>;
  };
  safety: ResearchEvidenceValue<string[]>;
  nutrition: {
    status: 'known' | 'unknown';
    calories?: number | null;
    notes?: string[];
    sourceRefs: string[];
  };
}

export interface ResearchConflict {
  conflictId: string;
  path: string;
  description: string;
  status: 'conflict' | 'resolved';
  candidates: Array<{
    value: unknown;
    sourceRefs: string[];
  }>;
}

export interface ResearchGap {
  gapId: string;
  field: string;
  description: string;
  impact: 'blocking' | 'warning';
}

export type IngredientResolution =
  | { kind: 'resolved'; ingredientId: string; canonicalNameVi: string }
  | { kind: 'candidate'; suggestedId: string; nameVi: string; form: string | null; reason: string }
  | { kind: 'ambiguous'; rawName: string; candidates: string[] }
  | { kind: 'unresolved'; rawName: string };

export interface IngredientResolutionRecord {
  rawName: string;
  sourceRefs: string[];
  resolution: IngredientResolution;
}

export interface ResearchSection {
  status: 'sourced' | 'partial' | 'unknown';
  summaryVi: string;
  items: string[];
  sourceRefs: string[];
}

export interface ResearchQualityReport {
  coverage: {
    identity: number;
    servings: number;
    quantities: number;
    steps: number;
    timing: number;
    ingredients: number;
    safety: number;
    nutrition: number;
    rights: number;
    outcome: number;
  };
  sourceCount: number;
  independentDomainCount: number;
  conflictCount: number;
  unresolvedCount: number;
  blockers: string[];
  warnings: string[];
}

export interface DishResearchDossier {
  schemaVersion: 1;
  dossierId: string;
  request: DishResearchRequest;
  dish: {
    canonicalNameVi: string;
    aliases: string[];
  };
  status: 'draft' | 'researched' | 'needs_review' | 'partial';
  sources: ResearchSource[];
  variants: DishVariantResearch[];
  conflicts: ResearchConflict[];
  unresolved: ResearchGap[];
  ingredientResolution: IngredientResolutionRecord[];
  safety: ResearchSection;
  nutrition: ResearchSection;
  rights: ResearchSection;
  quality: ResearchQualityReport;
  generatedAt: string;
  generator: {
    engineVersion: string;
    providerInfo: string[];
  };
}

export type RecipeCandidateResult =
  | {
      ok: true;
      recipe: Recipe;
      publicationEligible: false;
      warnings: string[];
    }
  | {
      ok: false;
      gaps: ResearchGap[];
    };

export interface ManualSourcePackItem {
  url: string;
  title?: string;
  excerpt: string;
  sourceKind?: SourceKind;
  publisher?: string;
  author?: string;
  rightsStatus?: RightsStatus;
  license?: string;
  structuredClaims?: ResearchClaim[];
}

export interface ManualSourcePack {
  schemaVersion: 1;
  query: string;
  generatedAt: string;
  sources: ManualSourcePackItem[];
}

export interface PublicationEntry {
  manifestVersion: 1;
  recipeId: string;
  recipeContentDigest: string;
  sourceVariantIds: string[];
  qa: {
    reviewer: string;
    reviewedAt: string;
    evidenceRefs: string[];
    decision: 'approved';
    safetyCheck: {
      temperatureVerified: boolean;
      allergenClearanceVerified: boolean;
      servingProtocolCompliant: boolean;
      measurementPolicyCompliant: boolean;
    };
  };
  rights: {
    recipeText: 'approved';
    images: 'approved' | 'none';
    license: string;
    attributionNotice?: string;
    evidenceRefs: string[];
  };
  ownerApproval: {
    approvedBy: string;
    approvedAt: string;
    evidenceRef: string;
  };
  revoked: boolean;
  revokedAt?: string;
  revocationReason?: string;
}

export interface TrustedPublicationManifest {
  schemaVersion: 1;
  manifestId: string;
  publishedAt: string;
  approvedCount: number;
  entries: PublicationEntry[];
}

export interface SearchRequest {
  query: string;
  maxResults?: number;
  languages?: string[];
}

export interface SearchResult {
  url: string;
  title: string;
  snippet: string;
  domain: string;
}

export interface SourceDocument {
  url: string;
  finalUrl: string;
  statusCode: number;
  contentType: string;
  title: string | null;
  textContent: string;
  excerpts: string[];
  fetchedAt: string;
  truncated: boolean;
}

export interface ResearchCheckpoint {
  requestId: string;
  query: string;
  stage: 'planned' | 'searched' | 'extracted' | 'clustered' | 'dossier_complete';
  timestamp: string;
  request: DishResearchRequest;
  sources: ResearchSource[];
  claims: ResearchClaim[];
  variants: DishVariantResearch[];
  conflicts: ResearchConflict[];
}
