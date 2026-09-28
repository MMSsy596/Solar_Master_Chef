import Ajv from 'ajv';
import type { ValidateFunction } from 'ajv';
import requestSchema from '../../schemas/research-request.schema.json' with { type: 'json' };
import sourcePackSchema from '../../schemas/research-source-pack.schema.json' with { type: 'json' };
import dossierSchema from '../../schemas/research-dossier.schema.json' with { type: 'json' };
import manifestSchema from '../../schemas/publication-manifest.schema.json' with { type: 'json' };
import type { ValidationResult } from '../domain/types.ts';
import type {
  DishResearchDossier,
  DishResearchRequest,
  ManualSourcePack,
  TrustedPublicationManifest,
} from './types.ts';

const ajv = new Ajv({ allErrors: true, strict: false, validateFormats: false });
ajv.addSchema(requestSchema);
ajv.addSchema(sourcePackSchema);
ajv.addSchema(dossierSchema);
ajv.addSchema(manifestSchema);

const requestValidator: ValidateFunction = ajv.getSchema(
  'https://solar-master-chef.invalid/schemas/research-request.schema.json',
)!;
const sourcePackValidator: ValidateFunction = ajv.getSchema(
  'https://solar-master-chef.invalid/schemas/research-source-pack.schema.json',
)!;
const dossierValidator: ValidateFunction = ajv.getSchema(
  'https://solar-master-chef.invalid/schemas/research-dossier.schema.json',
)!;
const manifestValidator: ValidateFunction = ajv.getSchema(
  'https://solar-master-chef.invalid/schemas/publication-manifest.schema.json',
)!;

const failed = <T>(errors: string[]): ValidationResult<T> => ({ ok: false, errors });

export function validateResearchRequest(input: unknown): ValidationResult<DishResearchRequest> {
  if (requestValidator(input)) {
    return { ok: true, value: input as DishResearchRequest, errors: [] };
  }
  return failed(
    (requestValidator.errors ?? []).map((e) => `researchRequest${e.instancePath}: ${e.message ?? 'invalid'}`),
  );
}

export function validateResearchSourcePack(input: unknown): ValidationResult<ManualSourcePack> {
  if (sourcePackValidator(input)) {
    return { ok: true, value: input as ManualSourcePack, errors: [] };
  }
  return failed(
    (sourcePackValidator.errors ?? []).map((e) => `sourcePack${e.instancePath}: ${e.message ?? 'invalid'}`),
  );
}

export function validateDishResearchDossier(input: unknown): ValidationResult<DishResearchDossier> {
  if (dossierValidator(input)) {
    return { ok: true, value: input as DishResearchDossier, errors: [] };
  }
  return failed(
    (dossierValidator.errors ?? []).map((e) => `researchDossier${e.instancePath}: ${e.message ?? 'invalid'}`),
  );
}

const ISO_DATETIME_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z$/;

function isIsoUtcDate(dateStr: string): boolean {
  if (!ISO_DATETIME_RE.test(dateStr)) return false;
  const time = Date.parse(dateStr);
  return !Number.isNaN(time);
}

export function validatePublicationManifest(input: unknown): ValidationResult<TrustedPublicationManifest> {
  if (!manifestValidator(input)) {
    return failed(
      (manifestValidator.errors ?? []).map((e) => `publicationManifest${e.instancePath}: ${e.message ?? 'invalid'}`),
    );
  }

  const manifest = input as TrustedPublicationManifest;
  const errors: string[] = [];

  if (!isIsoUtcDate(manifest.publishedAt)) {
    errors.push(`publicationManifest.publishedAt: must be valid ISO 8601 UTC timestamp`);
  }

  const seenRecipeIds = new Set<string>();
  let activeApprovedCount = 0;

  for (let i = 0; i < manifest.entries.length; i++) {
    const entry = manifest.entries[i];
    const path = `publicationManifest.entries[${i}]`;

    if (seenRecipeIds.has(entry.recipeId)) {
      errors.push(`${path}: duplicate recipeId '${entry.recipeId}' in publication manifest`);
    }
    seenRecipeIds.add(entry.recipeId);

    if (!isIsoUtcDate(entry.qa.reviewedAt)) {
      errors.push(`${path}.qa.reviewedAt: must be valid ISO 8601 UTC timestamp`);
    }

    if (!isIsoUtcDate(entry.ownerApproval.approvedAt)) {
      errors.push(`${path}.ownerApproval.approvedAt: must be valid ISO 8601 UTC timestamp`);
    }

    if (entry.revoked && entry.revokedAt && !isIsoUtcDate(entry.revokedAt)) {
      errors.push(`${path}.revokedAt: must be valid ISO 8601 UTC timestamp`);
    }

    if (!entry.revoked) {
      activeApprovedCount++;
    }
  }

  if (manifest.approvedCount !== activeApprovedCount) {
    errors.push(
      `publicationManifest.approvedCount (${manifest.approvedCount}) does not match non-revoked entries count (${activeApprovedCount})`,
    );
  }

  return errors.length ? failed(errors) : { ok: true, value: manifest, errors: [] };
}
