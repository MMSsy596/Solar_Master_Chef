// Proposed v1 contract. This module contains types only; no recipe is verified by a type assertion.
export type Unit = 'g' | 'kg' | 'ml' | 'l' | 'piece' | 'pack';
export type Quantity = { value: number; unit: Unit };
export type SchemaVersion = 1;

export interface Ingredient {
  schemaVersion: SchemaVersion;
  id: string;
  nameVi: string;
  aliases: string[];
  category: string;
  defaultUnit: Unit;
  allowedUnits: Unit[];
  form: string; // exact canonical purchased form; not an alias/conversion
  skuId?: string; // exact SKU only if product identity is confirmed
  allergenStatus: 'known' | 'unknown';
  allergenTags: string[];
  allergenEvidence?: { sourceIds: string[]; reviewedBy: string; reviewedAt: string };
  allergenClearance?: {
    assessedAllergenTags: string[]; // separately reviewed coverage per excluded allergen
    sourceIds: string[]; reviewedBy: string; reviewedAt: string;
    scope: { ingredientId: string; form: string; skuId: string };
  };
  purchaseGroupId: string;
  edibleYield: { kind: 'unknown' } | { kind: 'known'; value: number; verified: boolean; sourceIds: string[];
    basis: { fromForm: string; toForm: string; fromWeightStage: 'as-purchased';
      toWeightStage: 'edible'; method: string };
  };
  nutritionRef: string | null;
  storageHints: string[];
  sourceIds: string[];
}

export interface Source {
  schemaVersion: SchemaVersion;
  id: string;
  title: string;
  url: string;
  rightsStatus: 'unknown' | 'link-only' | 'permission-granted' | 'open-license' | 'public-domain';
  rightsEvidence: string | null;
  accessedAt?: string;
}

export type RecipeStatus = 'fixture' | 'draft' | 'researched' | 'reviewed' | 'verified' | 'published';
export interface RecipeIngredient {
  ingredientId: string;
  quantity: Quantity;
  role: 'main' | 'secondary' | 'seasoning';
  required: boolean;
  scaling: 'linear' | 'fixed' | 'review';
}
export interface CookingStep {
  id: string;
  titleVi: string;
  instructionVi?: string; // Required by semantic validator for verified/published recipes.
  dependsOn: string[];
  activeMinutes: number;
  passiveMinutes?: number;
  equipment: string[];
  foodSafetyNotes?: string[];
  ingredientsUsed?: string[];
}
export interface SafetyReview { reviewedBy: string; reviewedAt: string }
export interface Recipe {
  schemaVersion: SchemaVersion;
  id: string;
  titleVi: string;
  status: RecipeStatus;
  sourceIds: string[];
  mealTypes: Array<'breakfast' | 'lunch' | 'dinner' | 'snack' | 'drink'>;
  baseServings: number;
  minServings: number;
  maxServings: number;
  prepMinutes: number;
  cookMinutes: number;
  requiredEquipment: string[];
  ingredients: RecipeIngredient[];
  steps: CookingStep[];
  nutrition: { status: 'unknown' | 'partial' | 'complete'; sourceIds?: string[]; kcalPerServing?: number };
  reviewedBy: string | null;
  reviewedAt: string | null;
  safetyReview: SafetyReview | null;
  scalingNotes?: string;
}

export interface MenuSelection {
  schemaVersion: SchemaVersion;
  selectionId: string; // unique per menu occurrence, not per recipe
  recipeId: string;
  servings: number;
  overrides?: Record<string, Quantity>;
}

export type StockQuantity = { kind: 'known'; quantity: Quantity } | { kind: 'unknown' };
export interface InventoryLot {
  schemaVersion: SchemaVersion;
  id: string;
  ingredientId: string;
  stock: StockQuantity;
  form: string;
  safetyStatus: 'safe' | 'unknown' | 'unsafe';
  expiryDate?: string;
}

export interface QuantitySummary {
  requiredTotal: Quantity;
  assignedFromStock: Quantity;
  shortage: Quantity; // known-stock gap; if unknownStock=true final shortage remains unresolved
  unknownStock: boolean;
  purchaseQuantity: Quantity | null; // v1 exact known shortage; null if stock unknown; package rounding deferred to T08
  consumers: string[]; // selection IDs
}
export interface AllocationLine extends QuantitySummary {
  ingredientId: string;
  assignments: Array<{ lotId: string; quantity: Quantity }>;
}
export interface ShoppingLine extends QuantitySummary { ingredientId: string }
export interface ShoppingList {
  schemaVersion: SchemaVersion;
  snapshotId: string;
  lines: ShoppingLine[];
}
export interface AllocationResult {
  schemaVersion: SchemaVersion;
  snapshotId: string;
  inventorySnapshot: InventoryLot[]; // immutable original input, never decremented by a draft
  perDish: Array<{ selectionId: string; lines: AllocationLine[] }>;
  shopping: ShoppingList; // derived from the same perDish snapshot
  remaining: InventoryLot[];
  warnings: string[];
}

export interface ContractBundle {
  ingredients: Ingredient[];
  recipes: Recipe[];
  sources: Source[];
  selections: MenuSelection[];
  lots: InventoryLot[];
  allocation?: AllocationResult;
}
export type ContractEntity = Ingredient | Recipe | Source | MenuSelection | InventoryLot | AllocationResult | ShoppingList;
export type ValidationResult<T> = { ok: true; value: T; errors: [] } | { ok: false; errors: string[] };
