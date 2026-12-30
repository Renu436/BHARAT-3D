// ─── India Boundary ───────────────────────────────────────────────────────
// Renders India's national outline (and optionally state boundaries) as
// glowing line segments draped on the globe surface.
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { buildBoundaryGeometry } from '../../lib/geoUtils';
import type { GeoData } from '../../types';
import { GLOBE_RADIUS } from './Globe';

interface IndiaBoundaryProps {
  geoData: GeoData | null;
  color?: string;
  opacity?: number;
  linewidth?: number;
  elevationBias?: number;
  pulse?: boolean;
}

export function IndiaBoundary({
  geoData,
  color = '#FF9933',
  opacity = 0.9,
  elevationBias = 0.0025,
  pulse = false,
}: IndiaBoundaryProps) {
  const linesRef = useRef<THREE.LineSegments>(null);

  const geometry = useMemo(() => {
    if (!geoData) return null;
    return buildBoundaryGeometry(geoData.features, GLOBE_RADIUS, elevationBias);
  }, [geoData, elevationBias]);

  // Pulse animation for landing highlight
  useFrame(({ clock }) => {
    if (pulse && linesRef.current) {
      const mat = linesRef.current.material as THREE.LineBasicMaterial;
      mat.opacity = 0.6 + 0.35 * Math.sin(clock.getElapsedTime() * 1.8);
    }
  });

  if (!geometry) return null;

  return (
    <lineSegments ref={linesRef} geometry={geometry} renderOrder={2}>
      <lineBasicMaterial
        color={color}
        transparent
        opacity={opacity}
        depthWrite={false}
        vertexColors={false}
      />
    </lineSegments>
  );
}
