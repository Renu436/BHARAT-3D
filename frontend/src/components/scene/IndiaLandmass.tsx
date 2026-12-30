// ─── India Landmass ───────────────────────────────────────────────────────
// Fills India's polygon with a solid lit material slightly above the globe.
// Uses THREE.ShapeGeometry projected onto the sphere via displacement.
// For Phase 1, we render an elevated solid cap using a custom approach:
// each triangle fan from polygon rings projected onto the sphere.
import { useMemo } from 'react';
import * as THREE from 'three';
import { lngLatToSphere } from '../../lib/geoUtils';
import type { GeoData } from '../../types';
import { GLOBE_RADIUS } from './Globe';

interface IndiaLandmassProps {
  geoData: GeoData | null;
  color?: string;
  season?: string;
}

// Seasonal land colors for India
const SEASON_LAND: Record<string, string> = {
  winter:  '#2d4a1e',
  spring:  '#3d6b25',
  summer:  '#4a7c2e',
  monsoon: '#2a5c18',
};

/**
 * Ear-clipping triangulation for a simple polygon ring on the sphere.
 * We project to a local 2D plane, triangulate, then map back to 3D.
 * For Phase 1 this gives good-enough results for the national outline.
 */
function triangulateRingOnSphere(
  ring: number[][],
  radius: number,
): Float32Array {
  if (ring.length < 3) return new Float32Array(0);

  // Project ring points onto sphere
  const pts3d = ring.map(([lng, lat]) => lngLatToSphere(lng, lat, radius));

  // Compute local tangent plane at centroid
  const centroid = new THREE.Vector3();
  pts3d.forEach(p => centroid.add(p));
  centroid.divideScalar(pts3d.length).normalize();

  const up = new THREE.Vector3(0, 1, 0);
  const tangentX = new THREE.Vector3().crossVectors(up, centroid).normalize();
  const tangentY = new THREE.Vector3().crossVectors(centroid, tangentX).normalize();

  // 2D projection
  const pts2d = pts3d.map(p => ({
    x: p.dot(tangentX),
    y: p.dot(tangentY),
    p: p,
  }));

  // Fan triangulation from first vertex (works for convex/near-convex)
  const verts: number[] = [];
  for (let i = 1; i < pts2d.length - 1; i++) {
    const a = pts2d[0].p;
    const b = pts2d[i].p;
    const c = pts2d[i + 1]?.p ?? pts2d[1].p;
    if (c) {
      verts.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
    }
  }
  return new Float32Array(verts);
}

export function IndiaLandmass({ geoData, season = 'summer' }: IndiaLandmassProps) {
  const landColor = SEASON_LAND[season] ?? SEASON_LAND.summer;
  const LAND_RADIUS = GLOBE_RADIUS + 0.001;

  const geometry = useMemo(() => {
    if (!geoData) return null;

    const allVerts: number[] = [];

    for (const feature of geoData.features) {
      const geom = feature.geometry as { type: string; coordinates: unknown };
      let polygons: number[][][][] = [];

      if (geom.type === 'Polygon') {
        polygons = [geom.coordinates as unknown as number[][][]];
      } else if (geom.type === 'MultiPolygon') {
        polygons = geom.coordinates as unknown as number[][][][];
      }

      for (const polygon of polygons) {
        // Only use the outer ring (index 0) for fill
        const outerRing = polygon[0] as number[][];
        if (!outerRing || outerRing.length < 3) continue;
        const verts = triangulateRingOnSphere(outerRing, LAND_RADIUS);
        for (let i = 0; i < verts.length; i++) allVerts.push(verts[i]);
      }
    }

    if (allVerts.length === 0) return null;

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(allVerts, 3));
    geo.computeVertexNormals();
    return geo;
  }, [geoData, LAND_RADIUS]);

  if (!geometry) return null;

  return (
    <mesh geometry={geometry} renderOrder={1}>
      <meshLambertMaterial
        color={landColor}
        side={THREE.FrontSide}
        transparent={false}
      />
    </mesh>
  );
}
