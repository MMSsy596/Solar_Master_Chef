import { describe, expect, it } from 'vitest';
import {
  validateDishResearchDossier,
  validatePublicationManifest,
  validateResearchRequest,
  validateResearchSourcePack,
} from '../../src/research/validators.ts';
import type {
  DishResearchDossier,
  DishResearchRequest,
  ManualSourcePack,
  TrustedPublicationManifest,
} from '../../src/research/types.ts';

describe('C01: Research schemas and validation contracts', () => {
  describe('DishResearchRequest validation', () => {
    it('validates a complete, well-formed request', () => {
      const validReq: DishResearchRequest = {
        schemaVersion: 1,
        requestId: 'req-trung-chien-01',
        query: 'trứng chiên',
        locale: 'vi-VN',
        requestedServings: 2,
        variantPolicy: {
          mode: 'discover',
          maxVariants: 5,
        },
        sourcePolicy: {
          maxSources: 10,
          maxSourcesPerVariant: 3,
          preferredLanguages: ['vi'],
          allowedSourceKinds: ['recipe', 'official-safety'],
        },
        include: {
          variants: true,
          nutrition: true,
          safety: true,
          rights: true,
          outcome: true,
        },
      };

      const result = validateResearchRequest(validReq);
      expect(result.ok).toBe(true);
    });

    it('rejects an empty query or invalid locale', () => {
      const invalidReq = {
        schemaVersion: 1,
        requestId: 'req-01',
        query: '',
        locale: 'en-US',
      };
      const result = validateResearchRequest(invalidReq);
      expect(result.ok).toBe(false);
    });
  });

  describe('ManualSourcePack validation', () => {
    it('validates a correct source pack', () => {
      const pack: ManualSourcePack = {
        schemaVersion: 1,
        query: 'trứng chiên',
        generatedAt: '2026-09-27T00:00:00Z',
        sources: [
          {
            url: 'https://example.com/trung-chien',
            title: 'Cách làm trứng chiên ngon',
            excerpt: 'Đập 2 quả trứng gà vào bát, thêm 5ml nước mắm.',
            sourceKind: 'recipe',
          },
        ],
      };
      const result = validateResearchSourcePack(pack);
      expect(result.ok).toBe(true);
    });

    it('rejects invalid URL or missing excerpt', () => {
      const invalidPack = {
        schemaVersion: 1,
        query: 'trứng chiên',
        generatedAt: '2026-09-27T00:00:00Z',
        sources: [
          {
            url: 'not-a-valid-url',
            excerpt: '',
          },
        ],
      };
      const result = validateResearchSourcePack(invalidPack);
      expect(result.ok).toBe(false);
    });
  });

  describe('DishResearchDossier validation', () => {
    it('validates a complete research dossier', () => {
      const dossier: DishResearchDossier = {
        schemaVersion: 1,
        dossierId: 'dossier-trung-chien-test',
        request: {
          schemaVersion: 1,
          requestId: 'req-01',
          query: 'trứng chiên',
          locale: 'vi-VN',
          variantPolicy: { mode: 'discover', maxVariants: 3 },
          sourcePolicy: {
            maxSources: 5,
            maxSourcesPerVariant: 2,
            preferredLanguages: ['vi'],
            allowedSourceKinds: ['recipe'],
          },
          include: {
            variants: true,
            nutrition: false,
            safety: true,
            rights: true,
            outcome: true,
          },
        },
        dish: {
          canonicalNameVi: 'Trứng chiên',
          aliases: ['Trứng rán'],
        },
        status: 'researched',
        sources: [
          {
            sourceId: 'src-01',
            canonicalUrl: 'https://example.com/tc',
            originalUrl: 'https://example.com/tc?utm=1',
            title: 'Trứng chiên',
            publisher: 'Bếp Nhà',
            author: null,
            sourceKind: 'recipe',
            language: 'vi',
            accessedAt: '2026-09-27T00:00:00Z',
            rights: { status: 'open-license', license: 'CC-BY-4.0', evidence: 'github:commit:abc' },
            extraction: { textAvailable: true, excerptCount: 1, truncated: false },
          },
        ],
        variants: [
          {
            variantId: 'var-tc-basic',
            nameVi: 'Trứng chiên hành',
            aliases: [],
            status: 'supported',
            sourceRefs: ['src-01'],
            mealTypes: ['breakfast', 'lunch'],
            servings: { value: 2, sourceRefs: ['src-01'], conflicts: [] },
            ingredients: [
              {
                rawText: '2 quả trứng gà',
                nameVi: 'Trứng gà',
                quantity: { rawValue: '2 quả', normalizedValue: 2, unit: 'piece' },
                role: 'main',
                required: true,
                sourceRefs: ['src-01'],
              },
            ],
            equipment: { value: ['chảo'], sourceRefs: ['src-01'] },
            timing: {
              prepMinutes: { value: 5, sourceRefs: ['src-01'] },
              cookMinutes: { value: 5, sourceRefs: ['src-01'] },
            },
            steps: [
              {
                stepIndex: 0,
                titleVi: 'Đánh trứng',
                instructionVi: 'Đánh tan 2 quả trứng với gia vị.',
                equipment: ['bát', 'đũa'],
                foodSafetyNotes: [],
                sourceRefs: ['src-01'],
              },
            ],
            outcome: {
              appearance: { value: ['Vàng đều'], sourceRefs: ['src-01'] },
              texture: { value: ['Xốp mềm'], sourceRefs: ['src-01'] },
              aroma: { value: ['Thơm mùi trứng hành'], sourceRefs: ['src-01'] },
              donenessCues: { value: ['Mặt dưới vàng, không còn nước'], sourceRefs: ['src-01'] },
              servingNotes: { value: ['Dùng nóng với cơm'], sourceRefs: ['src-01'] },
            },
            safety: { value: ['Nấu chín kỹ'], sourceRefs: ['src-01'] },
            nutrition: { status: 'unknown', sourceRefs: [] },
          },
        ],
        conflicts: [],
        unresolved: [],
        ingredientResolution: [
          {
            rawName: 'trứng gà',
            sourceRefs: ['src-01'],
            resolution: { kind: 'resolved', ingredientId: 'egg', canonicalNameVi: 'Trứng gà' },
          },
        ],
        safety: { status: 'sourced', summaryVi: 'An toàn cơ bản', items: ['Ăn chín'], sourceRefs: ['src-01'] },
        nutrition: { status: 'unknown', summaryVi: 'Chưa có dữ liệu kiểm chứng', items: [], sourceRefs: [] },
        rights: { status: 'sourced', summaryVi: 'CC-BY', items: ['CC-BY-4.0'], sourceRefs: ['src-01'] },
        quality: {
          coverage: {
            identity: 1,
            servings: 1,
            quantities: 1,
            steps: 1,
            timing: 1,
            ingredients: 1,
            safety: 1,
            nutrition: 0,
            rights: 1,
            outcome: 1,
          },
          sourceCount: 1,
          independentDomainCount: 1,
          conflictCount: 0,
          unresolvedCount: 0,
          blockers: [],
          warnings: [],
        },
        generatedAt: '2026-09-27T00:00:00Z',
        generator: {
          engineVersion: '0.1.0',
          providerInfo: ['mock'],
        },
      };

      const result = validateDishResearchDossier(dossier);
      expect(result.ok).toBe(true);
    });
  });

  describe('PublicationManifest validation', () => {
    it('validates a valid manifest with 0 approved entries (safe-empty)', () => {
      const manifest: TrustedPublicationManifest = {
        schemaVersion: 1,
        manifestId: 'pub-manifest-v1',
        publishedAt: '2026-09-27T00:00:00Z',
        approvedCount: 0,
        entries: [],
      };
      const result = validatePublicationManifest(manifest);
      expect(result.ok).toBe(true);
    });

    it('validates an approved publication entry', () => {
      const manifest: TrustedPublicationManifest = {
        schemaVersion: 1,
        manifestId: 'pub-manifest-v1',
        publishedAt: '2026-09-27T00:00:00Z',
        approvedCount: 1,
        entries: [
          {
            manifestVersion: 1,
            recipeId: 'dish-trung-chien',
            recipeContentDigest: 'sha256-canonical-json-v1:a1b2c3d4e5f60718293a4b5c6d7e8f90a1b2c3d4e5f60718293a4b5c6d7e8f90',
            sourceVariantIds: ['src-var-01'],
            qa: {
              reviewer: 'qa-tester-01',
              reviewedAt: '2026-09-27T00:00:00Z',
              evidenceRefs: ['github:pr-review:MMSsy596/Solar_Master_Chef#75:123'],
              decision: 'approved',
              safetyCheck: {
                temperatureVerified: true,
                allergenClearanceVerified: true,
                servingProtocolCompliant: true,
                measurementPolicyCompliant: true,
              },
            },
            rights: {
              recipeText: 'approved',
              images: 'none',
              license: 'CC-BY-4.0',
              evidenceRefs: ['github:commit:3189f0a4de05bab6f0181ae6f6c373ef15d14cb2'],
            },
            ownerApproval: {
              approvedBy: 'owner',
              approvedAt: '2026-09-27T00:00:00Z',
              evidenceRef: 'github:issue-comment:MMSsy596/Solar_Master_Chef#12:5842710641',
            },
            revoked: false,
          },
        ],
      };
      const result = validatePublicationManifest(manifest);
      expect(result.ok).toBe(true);
    });

    it('rejects duplicate recipeId in entries', () => {
      const manifest: TrustedPublicationManifest = {
        schemaVersion: 1,
        manifestId: 'pub-manifest-v1',
        publishedAt: '2026-09-27T00:00:00Z',
        approvedCount: 2,
        entries: [
          {
            manifestVersion: 1,
            recipeId: 'dish-trung-chien',
            recipeContentDigest: 'sha256-canonical-json-v1:a1b2c3d4e5f60718293a4b5c6d7e8f90a1b2c3d4e5f60718293a4b5c6d7e8f90',
            sourceVariantIds: ['src-var-01'],
            qa: {
              reviewer: 'qa-tester-01',
              reviewedAt: '2026-09-27T00:00:00Z',
              evidenceRefs: ['github:pr-review:MMSsy596/Solar_Master_Chef#75:123'],
              decision: 'approved',
              safetyCheck: {
                temperatureVerified: true,
                allergenClearanceVerified: true,
                servingProtocolCompliant: true,
                measurementPolicyCompliant: true,
              },
            },
            rights: {
              recipeText: 'approved',
              images: 'none',
              license: 'CC-BY-4.0',
              evidenceRefs: ['github:commit:3189f0a4de05bab6f0181ae6f6c373ef15d14cb2'],
            },
            ownerApproval: {
              approvedBy: 'owner',
              approvedAt: '2026-09-27T00:00:00Z',
              evidenceRef: 'github:issue-comment:MMSsy596/Solar_Master_Chef#12:5842710641',
            },
            revoked: false,
          },
          {
            manifestVersion: 1,
            recipeId: 'dish-trung-chien', // DUPLICATE!
            recipeContentDigest: 'sha256-canonical-json-v1:a1b2c3d4e5f60718293a4b5c6d7e8f90a1b2c3d4e5f60718293a4b5c6d7e8f90',
            sourceVariantIds: ['src-var-02'],
            qa: {
              reviewer: 'qa-tester-02',
              reviewedAt: '2026-09-27T00:00:00Z',
              evidenceRefs: ['github:pr-review:MMSsy596/Solar_Master_Chef#75:124'],
              decision: 'approved',
              safetyCheck: {
                temperatureVerified: true,
                allergenClearanceVerified: true,
                servingProtocolCompliant: true,
                measurementPolicyCompliant: true,
              },
            },
            rights: {
              recipeText: 'approved',
              images: 'none',
              license: 'CC-BY-4.0',
              evidenceRefs: ['github:commit:3189f0a4de05bab6f0181ae6f6c373ef15d14cb2'],
            },
            ownerApproval: {
              approvedBy: 'owner',
              approvedAt: '2026-09-27T00:00:00Z',
              evidenceRef: 'github:issue-comment:MMSsy596/Solar_Master_Chef#12:5842710641',
            },
            revoked: false,
          },
        ],
      };
      const result = validatePublicationManifest(manifest);
      expect(result.ok).toBe(false);
      expect(result.errors.some((e) => e.includes('duplicate recipeId'))).toBe(true);
    });

    it('rejects approvedCount mismatch with active non-revoked entries', () => {
      const manifest: TrustedPublicationManifest = {
        schemaVersion: 1,
        manifestId: 'pub-manifest-v1',
        publishedAt: '2026-09-27T00:00:00Z',
        approvedCount: 5, // MISMATCH! Actual is 0
        entries: [],
      };
      const result = validatePublicationManifest(manifest);
      expect(result.ok).toBe(false);
      expect(result.errors.some((e) => e.includes('approvedCount'))).toBe(true);
    });

    it('rejects invalid evidence-ref syntax (not starting with github:)', () => {
      const manifest = {
        schemaVersion: 1,
        manifestId: 'pub-manifest-v1',
        publishedAt: '2026-09-27T00:00:00Z',
        approvedCount: 1,
        entries: [
          {
            manifestVersion: 1,
            recipeId: 'dish-trung-chien',
            recipeContentDigest: 'sha256-canonical-json-v1:a1b2c3d4e5f60718293a4b5c6d7e8f90a1b2c3d4e5f60718293a4b5c6d7e8f90',
            sourceVariantIds: ['src-var-01'],
            qa: {
              reviewer: 'qa-tester-01',
              reviewedAt: '2026-09-27T00:00:00Z',
              evidenceRefs: ['invalid-evidence-ref-without-prefix'],
              decision: 'approved',
              safetyCheck: {
                temperatureVerified: true,
                allergenClearanceVerified: true,
                servingProtocolCompliant: true,
                measurementPolicyCompliant: true,
              },
            },
            rights: {
              recipeText: 'approved',
              images: 'none',
              license: 'CC-BY-4.0',
              evidenceRefs: ['github:commit:abc'],
            },
            ownerApproval: {
              approvedBy: 'owner',
              approvedAt: '2026-09-27T00:00:00Z',
              evidenceRef: 'github:issue-comment:123',
            },
            revoked: false,
          },
        ],
      };
      const result = validatePublicationManifest(manifest);
      expect(result.ok).toBe(false);
    });

    it('PUB-R01: schema rejects manifest if any safety boolean is false', () => {
      const manifest = {
        schemaVersion: 1,
        manifestId: 'pub-test-safety-false',
        publishedAt: '2026-09-27T00:00:00Z',
        approvedCount: 1,
        entries: [
          {
            manifestVersion: 1,
            recipeId: 'dish-trung-chien',
            recipeContentDigest: 'sha256-canonical-json-v1:a1b2c3d4e5f60718293a4b5c6d7e8f90a1b2c3d4e5f60718293a4b5c6d7e8f90',
            sourceVariantIds: ['src-var-01'],
            qa: {
              reviewer: 'qa-tester-01',
              reviewedAt: '2026-09-27T00:00:00Z',
              evidenceRefs: ['github:pr-review:MMSsy596/Solar_Master_Chef#75:123'],
              decision: 'approved',
              safetyCheck: {
                temperatureVerified: false, // FALSE!
                allergenClearanceVerified: true,
                servingProtocolCompliant: true,
                measurementPolicyCompliant: true,
              },
            },
            rights: {
              recipeText: 'approved',
              images: 'none',
              license: 'CC-BY-4.0',
              evidenceRefs: ['github:commit:3189f0a4de05bab6f0181ae6f6c373ef15d14cb2'],
            },
            ownerApproval: {
              approvedBy: 'owner',
              approvedAt: '2026-09-27T00:00:00Z',
              evidenceRef: 'github:issue-comment:MMSsy596/Solar_Master_Chef#12:5842710641',
            },
            revoked: false,
          },
        ],
      };
      const result = validatePublicationManifest(manifest);
      expect(result.ok).toBe(false);
    });

    it('PUB-R02: schema rejects manifest if sourceVariantIds is empty', () => {
      const manifest = {
        schemaVersion: 1,
        manifestId: 'pub-test-empty-variants',
        publishedAt: '2026-09-27T00:00:00Z',
        approvedCount: 1,
        entries: [
          {
            manifestVersion: 1,
            recipeId: 'dish-trung-chien',
            recipeContentDigest: 'sha256-canonical-json-v1:a1b2c3d4e5f60718293a4b5c6d7e8f90a1b2c3d4e5f60718293a4b5c6d7e8f90',
            sourceVariantIds: [], // EMPTY!
            qa: {
              reviewer: 'qa-tester-01',
              reviewedAt: '2026-09-27T00:00:00Z',
              evidenceRefs: ['github:pr-review:MMSsy596/Solar_Master_Chef#75:123'],
              decision: 'approved',
              safetyCheck: {
                temperatureVerified: true,
                allergenClearanceVerified: true,
                servingProtocolCompliant: true,
                measurementPolicyCompliant: true,
              },
            },
            rights: {
              recipeText: 'approved',
              images: 'none',
              license: 'CC-BY-4.0',
              evidenceRefs: ['github:commit:3189f0a4de05bab6f0181ae6f6c373ef15d14cb2'],
            },
            ownerApproval: {
              approvedBy: 'owner',
              approvedAt: '2026-09-27T00:00:00Z',
              evidenceRef: 'github:issue-comment:MMSsy596/Solar_Master_Chef#12:5842710641',
            },
            revoked: false,
          },
        ],
      };
      const result = validatePublicationManifest(manifest);
      expect(result.ok).toBe(false);
    });

    it('PUB-R03: schema rejects manifest if sourceVariantIds contains duplicates', () => {
      const manifest = {
        schemaVersion: 1,
        manifestId: 'pub-test-dup-variants',
        publishedAt: '2026-09-27T00:00:00Z',
        approvedCount: 1,
        entries: [
          {
            manifestVersion: 1,
            recipeId: 'dish-trung-chien',
            recipeContentDigest: 'sha256-canonical-json-v1:a1b2c3d4e5f60718293a4b5c6d7e8f90a1b2c3d4e5f60718293a4b5c6d7e8f90',
            sourceVariantIds: ['var-01', 'var-01'], // DUPLICATE!
            qa: {
              reviewer: 'qa-tester-01',
              reviewedAt: '2026-09-27T00:00:00Z',
              evidenceRefs: ['github:pr-review:MMSsy596/Solar_Master_Chef#75:123'],
              decision: 'approved',
              safetyCheck: {
                temperatureVerified: true,
                allergenClearanceVerified: true,
                servingProtocolCompliant: true,
                measurementPolicyCompliant: true,
              },
            },
            rights: {
              recipeText: 'approved',
              images: 'none',
              license: 'CC-BY-4.0',
              evidenceRefs: ['github:commit:3189f0a4de05bab6f0181ae6f6c373ef15d14cb2'],
            },
            ownerApproval: {
              approvedBy: 'owner',
              approvedAt: '2026-09-27T00:00:00Z',
              evidenceRef: 'github:issue-comment:MMSsy596/Solar_Master_Chef#12:5842710641',
            },
            revoked: false,
          },
        ],
      };
      const result = validatePublicationManifest(manifest);
      expect(result.ok).toBe(false);
    });

    it('PUB-R06: schema rejects malformed evidence-ref sha syntax (e.g. non-40 hex chars)', () => {
      const manifest = {
        schemaVersion: 1,
        manifestId: 'pub-test-malformed-evidence',
        publishedAt: '2026-09-27T00:00:00Z',
        approvedCount: 1,
        entries: [
          {
            manifestVersion: 1,
            recipeId: 'dish-trung-chien',
            recipeContentDigest: 'sha256-canonical-json-v1:a1b2c3d4e5f60718293a4b5c6d7e8f90a1b2c3d4e5f60718293a4b5c6d7e8f90',
            sourceVariantIds: ['src-var-01'],
            qa: {
              reviewer: 'qa-tester-01',
              reviewedAt: '2026-09-27T00:00:00Z',
              evidenceRefs: ['github:pr-review:MMSsy596/Solar_Master_Chef#75:123'],
              decision: 'approved',
              safetyCheck: {
                temperatureVerified: true,
                allergenClearanceVerified: true,
                servingProtocolCompliant: true,
                measurementPolicyCompliant: true,
              },
            },
            rights: {
              recipeText: 'approved',
              images: 'none',
              license: 'CC-BY-4.0',
              evidenceRefs: ['github:commit:abc'], // MALFORMED (not 40 hex chars)
            },
            ownerApproval: {
              approvedBy: 'owner',
              approvedAt: '2026-09-27T00:00:00Z',
              evidenceRef: 'github:issue-comment:MMSsy596/Solar_Master_Chef#12:5842710641',
            },
            revoked: false,
          },
        ],
      };
      const result = validatePublicationManifest(manifest);
      expect(result.ok).toBe(false);
    });
  });
});
