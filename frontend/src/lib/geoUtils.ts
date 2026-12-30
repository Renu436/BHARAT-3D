// ─── BHARAT 3D — GeoJSON → Three.js Geometry Utilities ──────────────────
import * as THREE from 'three';

/** Convert geographic [lng, lat] to a point on a unit sphere */
export function lngLatToSphere(lng: number, lat: number, radius = 1.0): THREE.Vector3 {
  const phi   = (90 - lat)  * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
     radius * Math.cos(phi),
     radius * Math.sin(phi) * Math.sin(theta),
  );
}

/**
 * Build a THREE.BufferGeometry of line segments from a GeoJSON coordinate ring.
 * Works for both Polygon and MultiPolygon geometries.
 */
export function ringToLineGeometry(
  ring: number[][],
  radius: number,
  elevationBias = 0.001,
): THREE.BufferGeometry {
  const positions: number[] = [];
  const r = radius + elevationBias;

  for (let i = 0; i < ring.length - 1; i++) {
    const a = lngLatToSphere(ring[i][0],     ring[i][1],     r);
    const b = lngLatToSphere(ring[i + 1][0], ring[i + 1][1], r);
    positions.push(a.x, a.y, a.z, b.x, b.y, b.z);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  return geo;
}

/** Flatten a Polygon or MultiPolygon into an array of rings (each ring = number[][]) */
export function extractRings(geometry: {
  type: string;
  coordinates: unknown;
}): number[][][] {
  if (geometry.type === 'Polygon') {
    return geometry.coordinates as number[][][];
  }
  if (geometry.type === 'MultiPolygon') {
    const rings: number[][][] = [];
    for (const polygon of geometry.coordinates as number[][][][]) {
      for (const ring of polygon) {
        rings.push(ring);
      }
    }
    return rings;
  }
  return [];
}

/** Build a single merged BufferGeometry for all boundary line segments */
export function buildBoundaryGeometry(
  features: Array<{ geometry: { type: string; coordinates: unknown } }>,
  radius: number,
  elevationBias = 0.001,
): THREE.BufferGeometry {
  const allPositions: number[] = [];

  for (const feature of features) {
    const rings = extractRings(feature.geometry);
    for (const ring of rings) {
      const r = radius + elevationBias;
      for (let i = 0; i < ring.length - 1; i++) {
        const a = lngLatToSphere(ring[i][0],     ring[i][1],     r);
        const b = lngLatToSphere(ring[i + 1][0], ring[i + 1][1], r);
        allPositions.push(a.x, a.y, a.z, b.x, b.y, b.z);
      }
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(allPositions, 3));
  return geo;
}

/** Compute the centroid of a ring on the sphere */
export function ringCentroid(ring: number[][], radius: number): THREE.Vector3 {
  let sumX = 0, sumY = 0, sumZ = 0;
  for (const [lng, lat] of ring) {
    const v = lngLatToSphere(lng, lat, radius);
    sumX += v.x; sumY += v.y; sumZ += v.z;
  }
  const n = ring.length;
  return new THREE.Vector3(sumX / n, sumY / n, sumZ / n);
}
