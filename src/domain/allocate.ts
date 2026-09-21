import type { AllocationResult, ContractBundle, InventoryLot, MenuSelection, ValidationResult } from './types';

/** A draft is always calculated from the original, never from a prior result.remaining. */
export interface AllocateInput {
  catalog: Pick<ContractBundle, 'ingredients' | 'recipes' | 'sources'>;
  selections: MenuSelection[];
  inventorySnapshot: InventoryLot[];
  snapshotId: string;
  asOfDate: string;
}

export function allocateMenu(input: AllocateInput): ValidationResult<AllocationResult> {
  return { ok: false, errors: [`T06 allocation has not been implemented for ${input.snapshotId}`] };
}
