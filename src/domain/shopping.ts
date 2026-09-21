import type { AllocationResult, Ingredient, Quantity, Source, ValidationResult } from './types';

// Proposal-only pack records are synthetic. Metadata supplied by a caller is NOT real SKU proof.
export interface ReviewedPackOffer {
  ingredientId: string;
  form: string;
  skuId: string;
  packContent: Quantity;
  retailUnit: 'pack';
  sourceId: string;
  labelEvidenceRef: string;
  reviewedBy: string;
  reviewedAt: string;
}

export interface PurchasePlanLine {
  ingredientId: string;
  form: string;
  skuId: string | null;
  requiredTotal: Quantity;
  assignedFromStock: Quantity;
  knownShortage: Quantity;
  unknownStock: boolean;
  exactNeeded: Quantity | null;
  consumers: string[];
  buyQuantity: Quantity | null;
  packCount: number | null;
  expectedSurplus: Quantity | null;
  status: 'none-needed' | 'unresolved-stock' | 'unresolved-pack' | 'unresolved-precision' | 'pack-rounded';
  reason?: string;
}
export interface PurchasePlan { snapshotId: string; lines: PurchasePlanLine[]; warnings: string[] }
export interface ShoppingInput {
  allocation: AllocationResult;
  ingredients: readonly Ingredient[];
  sources: readonly Source[];
  reviewedPacks: readonly ReviewedPackOffer[];
  eligibleSelectionIds: readonly string[];
}
export function aggregateShopping(input: ShoppingInput): ValidationResult<PurchasePlan> {
  void input;
  return { ok: false, errors: ['Shopping projection not implemented'] };
}
