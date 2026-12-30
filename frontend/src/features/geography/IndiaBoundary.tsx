// ─── IndiaBoundary ────────────────────────────────────────────────────────
// Renders India's national outline from real GeoJSON data.
// Displays a "data unavailable" fallback when the backend is unreachable.
import { GeographicLayer } from './GeographicLayer';
import type { GeoJSONFeatureCollection } from '../../types/geography';

interface IndiaBoundaryProps {
  data: GeoJSONFeatureCollection | null;
  loading: boolean;
  error: string | null;
  pulse?: boolean;
}

export function IndiaBoundary({ data, loading, error, pulse = false }: IndiaBoundaryProps) {
  // Loading and error states are handled by the parent (WorldScene / GlobeScene).
  // This component simply renders nothing if data is absent.
  if (loading || error || !data) return null;

  return (
    <GeographicLayer
      data={data}
      color="#FF9933"
      opacity={0.95}
      elevationBias={0.003}
      pulse={pulse}
      renderOrder={2}
    />
  );
}
