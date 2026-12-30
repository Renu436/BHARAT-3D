// ─── BHARAT 3D — useGeography Hook ────────────────────────────────────────
// Fetches geographic data from the backend with loading/error state.
// Avoids duplicate requests via AbortController and a simple in-flight guard.

import { useState, useEffect, useRef } from 'react';
import { geographyService } from '../services/geographyService';
import type {
  GeoJSONFeatureCollection,
  MetadataResponse,
  HealthResponse,
} from '../types/geography';

interface AsyncState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
}

function useServiceCall<T>(
  fetcher: () => Promise<T>,
  enabled = true,
): AsyncState<T> {
  const [state, setState] = useState<AsyncState<T>>({
    data: null,
    loading: enabled,
    error: null,
  });
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!enabled) return;

    abortRef.current?.abort();
    abortRef.current = new AbortController();

    setState(s => ({ ...s, loading: true, error: null }));

    fetcher()
      .then(data => {
        if (!abortRef.current?.signal.aborted) {
          setState({ data, loading: false, error: null });
        }
      })
      .catch((err: Error) => {
        if (!abortRef.current?.signal.aborted) {
          setState({ data: null, loading: false, error: err.message });
        }
      });

    return () => { abortRef.current?.abort(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled]);

  return state;
}

/** Backend health status */
export function useHealth() {
  return useServiceCall<HealthResponse>(() => geographyService.health());
}

/** Application and layer metadata */
export function useMetadata() {
  return useServiceCall<MetadataResponse>(() => geographyService.metadata());
}

/** India national boundary GeoJSON */
export function useIndiaOutline(enabled = true) {
  return useServiceCall<GeoJSONFeatureCollection>(
    () => geographyService.indiaOutline(),
    enabled,
  );
}

/** State and union territory boundary GeoJSON */
export function useIndiaStates(enabled = true) {
  return useServiceCall<GeoJSONFeatureCollection>(
    () => geographyService.indiaStates(),
    enabled,
  );
}

/** River centerline GeoJSON */
export function useIndiaRivers(enabled = true) {
  return useServiceCall<GeoJSONFeatureCollection>(
    () => geographyService.indiaRivers(),
    enabled,
  );
}
