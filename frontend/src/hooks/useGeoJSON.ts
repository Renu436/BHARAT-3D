// ─── BHARAT 3D — GeoJSON Data Hook ───────────────────────────────────────
import { useState, useEffect } from 'react';
import type { GeoData } from '../types';

interface UseGeoJSONResult {
  data: GeoData | null;
  loading: boolean;
  error: string | null;
}

/**
 * Fetches GeoJSON from the given URL.
 * Falls back gracefully if the backend is unavailable — the component
 * rendering boundaries simply won't show until data loads.
 */
export function useGeoJSON(url: string): UseGeoJSONResult {
  const [data, setData]       = useState<GeoData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState<string | null>(null);

  useEffect(() => {
    if (!url) return;
    let cancelled = false;

    setLoading(true);
    setError(null);

    fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<GeoData>;
      })
      .then((json) => {
        if (!cancelled) {
          setData(json);
          setLoading(false);
        }
      })
      .catch((err: Error) => {
        if (!cancelled) {
          setError(err.message);
          setLoading(false);
        }
      });

    return () => { cancelled = true; };
  }, [url]);

  return { data, loading, error };
}
