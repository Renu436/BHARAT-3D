// ─── GeographicLayer ──────────────────────────────────────────────────────
// Generic layer that renders GeoJSON line geometries on the globe sphere.
// Used for national boundaries, state boundaries, rivers, etc.
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { buildBoundaryGeometry } from './coordinateUtils';
import type { GeoJSONFeatureCollection } from '../../types/geography';
import { EARTH_RADIUS } from '../globe/Earth';

interface GeographicLayerProps {
  data: GeoJSONFeatureCollection | null;
  color?: string;
  opacity?: number;
  elevationBias?: number;
  pulse?: boolean;
  renderOrder?: number;
}

export function GeographicLayer({
  data,
  color = '#ffffff',
  opacity = 0.8,
  elevationBias = 0.002,
  pulse = false,
  renderOrder = 2,
}: GeographicLayerProps) {
  const ref = useRef<THREE.LineSegments>(null);

  const geometry = useMemo(() => {
    if (!data) return null;
    return buildBoundaryGeometry(data, EARTH_RADIUS, elevationBias);
  }, [data, elevationBias]);

  useFrame(({ clock }) => {
    if (pulse && ref.current) {
      (ref.current.material as THREE.LineBasicMaterial).opacity =
        0.6 + 0.35 * Math.sin(clock.getElapsedTime() * 1.8);
    }
  });

  if (!geometry) return null;

  return (
    <lineSegments ref={ref} geometry={geometry} renderOrder={renderOrder}>
      <lineBasicMaterial color={color} transparent opacity={opacity} depthWrite={false} />
    </lineSegments>
  );
}
