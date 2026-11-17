import { useCallback, useEffect, useRef, useState } from 'react';
import {
  defaultCatalogBundle,
  defaultCatalogRevision,
} from '../data/defaultCatalog.ts';
import type { ContractBundle } from '../domain/types.ts';
import type { StepSidecarAnnotation } from '../domain/schedule.ts';
import { fetchPublicCatalogFromApi } from '../services/catalogApiClient.ts';

export type CatalogBundleSlice = Pick<ContractBundle, 'ingredients' | 'recipes' | 'sources'>;

export interface LiveCatalogState {
  catalog: CatalogBundleSlice;
  catalogRevision: string;
  stepAnnotations: Record<string, Record<string, StepSidecarAnnotation>>;
  sourceMode: 'static-fallback' | 'live-api';
  approvedCount: number;
  refreshCatalog: () => Promise<void>;
}

/**
 * Synchronizes public-approved catalog from `/api/v1/catalog` when the Backend API is reachable,
 * and falls back deterministically to `defaultCatalogBundle` when offline or on static-only hosting.
 *
 * Designed with zero feedback loops (`catalog` is never in an effect dependency list).
 */
export function useLiveCatalog(options?: { enableInTest?: boolean }): LiveCatalogState {
  const [catalog, setCatalog] = useState<CatalogBundleSlice>(defaultCatalogBundle);
  const [catalogRevision, setCatalogRevision] = useState<string>(defaultCatalogRevision);
  const [stepAnnotations, setStepAnnotations] = useState<
    Record<string, Record<string, StepSidecarAnnotation>>
  >({});
  const [sourceMode, setSourceMode] = useState<'static-fallback' | 'live-api'>('static-fallback');
  const [approvedCount, setApprovedCount] = useState<number>(defaultCatalogBundle.recipes.length);

  const requestSeqRef = useRef(0);
  const enableInTest = Boolean(options?.enableInTest);

  const refreshCatalog = useCallback(async (signal?: AbortSignal) => {
    const seq = ++requestSeqRef.current;
    const res = await fetchPublicCatalogFromApi(signal);
    if (seq !== requestSeqRef.current) {
      // Stale response superseded by a newer refresh call
      return;
    }
    if (res.ok) {
      setCatalog({
        ingredients: res.data.ingredients,
        recipes: res.data.recipes,
        sources: res.data.sources,
      });
      setCatalogRevision(res.data.catalogRevision);
      setStepAnnotations(res.data.stepAnnotations);
      setApprovedCount(res.data.manifest.approvedCount);
      setSourceMode('live-api');
    }
  }, []);

  useEffect(() => {
    const isUnitTestEnv =
      typeof import.meta !== 'undefined' && import.meta.env?.MODE === 'test';
    if (isUnitTestEnv && !enableInTest) {
      return;
    }

    const controller = new AbortController();
    void refreshCatalog(controller.signal);
    return () => {
      controller.abort();
    };
  }, [enableInTest, refreshCatalog]);

  return {
    catalog,
    catalogRevision,
    stepAnnotations,
    sourceMode,
    approvedCount,
    refreshCatalog: () => refreshCatalog(),
  };
}
