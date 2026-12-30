// ─── BHARAT 3D — Coordinate Transformation Utilities ─────────────────────
// Frontend mirror of backend/app/geospatial/coordinates.py
//
// Canonical CRS: WGS84 / EPSG:4326
//   Coordinate order in GeoJSON: [longitude, latitude]
//   Longitude: -180 to +180 (east positive)
//   Latitude:  -90  to +90  (north positive)
//
// Three.js sphere convention:
//   Sphere centred at origin, radius R.
//   φ (phi)   = colatitude = (90 - lat) · π/180
//   θ (theta) = adjusted longitude = (lng + 180) · π/180
//
//   x = -R · sin(φ) · cos(θ)
//   y =  R · cos(φ)
//   z =  R · sin(φ) · sin(θ)
//
// The negative X sign places India on the camera-facing hemisphere
// when the camera is at positive Z.
//
// IMPORTANT: GeoJSON coordinate order is [longitude, latitude].
// Never pass (lat, lng) — always (lng, lat).

import * as THREE from 'three';
import type { GeoJSONFeatureCollection, GeoJSONGeometry } from '../../types/geography';

// India's approximate geographic center in WGS84
export const INDIA_CENTER_LNG = 82.5;
export const INDIA_CENTER_LAT = 22.5;

/**
 * Convert WGS84 geographic coordinates to a point on a sphere.
 * @param lng Longitude in decimal degrees [-180, 180], east positive
 * @param lat Latitude in decimal degrees [-90, 90], north positive
 * @param radius Sphere radius (default 1.0)
 */
export function lngLatToSphere(lng: number, lat: number, radius = 1.0): THREE.Vector3 {
  const phi   = (90 - lat)  * (Math.PI / 180);  // colatitude
  const theta = (lng + 180) * (Math.PI / 180);  // adjusted longitude

  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
     radius * Math.cos(phi),
     radius * Math.sin(phi) * Math.sin(theta),
  );
}

/**
 * Returns the spherical camera angles (phi, theta) that aim the camera
 * at India's geographic center, computed from the coordinate transform.
 */
export function indiaCameraAngles(): { phi: number; theta: number } {
  const pt = lngLatToSphere(INDIA_CENTER_LNG, INDIA_CENTER_LAT, 1.0);
  const r  = pt.length();
  const phi   = Math.acos(Math.max(-1, Math.min(1, pt.y / r)));
  const theta = Math.atan2(pt.z, pt.x);
  return { phi, theta };
}

/**
 * Extract all linear rings from a GeoJSON geometry.
 * Returns an array of coordinate rings (each ring = number[][]).
 * GeoJSON coordinate order is [longitude, latitude].
 */
export function extractRings(geometry: GeoJSONGeometry): number[][][] {
  if (geometry.type === 'Polygon') {
    return geometry.coordinates as number[][][];
  }
  if (geometry.type === 'MultiPolygon') {
    const result: number[][][] = [];
    for (const polygon of geometry.coordinates as number[][][][]) {
      for (const ring of polygon) result.push(ring);
    }
    return result;
  }
  if (geometry.type === 'LineString') {
    return [geometry.coordinates as number[][]];
  }
  if (geometry.type === 'MultiLineString') {
    return geometry.coordinates as number[][][];
  }
  return [];
}

/**
 * Build a merged BufferGeometry of line segments for all features
 * in a FeatureCollection, draped on a sphere of the given radius.
 * @param featureCollection GeoJSON FeatureCollection
 * @param radius Sphere radius
 * @param elevationBias Small offset above sphere surface to avoid z-fighting
 */
export function buildBoundaryGeometry(
  featureCollection: GeoJSONFeatureCollection,
  radius: number,
  elevationBias = 0.001,
): THREE.BufferGeometry {
  const positions: number[] = [];
  const r = radius + elevationBias;

  for (const feature of featureCollection.features) {
    const rings = extractRings(feature.geometry);
    for (const ring of rings) {
      for (let i = 0; i < ring.length - 1; i++) {
        // GeoJSON: [lng, lat]
        const a = lngLatToSphere(ring[i][0],     ring[i][1],     r);
        const b = lngLatToSphere(ring[i + 1][0], ring[i + 1][1], r);
        positions.push(a.x, a.y, a.z, b.x, b.y, b.z);
      }
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  return geo;
}

/**
 * Triangulate one polygon ring onto a sphere using a fan from the centroid.
 * Suitable for convex or near-convex polygons; acceptable for Indian states.
 */
export function triangulateRingOnSphere(ring: number[][], radius: number): Float32Array {
  if (ring.length < 3) return new Float32Array(0);

  const pts = ring.map(([lng, lat]) => lngLatToSphere(lng, lat, radius));

  // Build local tangent frame at centroid
  const centroid = new THREE.Vector3();
  pts.forEach(p => centroid.add(p));
  centroid.divideScalar(pts.length).normalize();

  const up      = new THREE.Vector3(0, 1, 0);
  const tX      = new THREE.Vector3().crossVectors(up, centroid).normalize();
  const tY      = new THREE.Vector3().crossVectors(centroid, tX).normalize();

  // 2D projection
  const pts2d = pts.map(p => ({ u: p.dot(tX), v: p.dot(tY), p }));

  // Fan triangulation from first vertex
  const verts: number[] = [];
  for (let i = 1; i < pts2d.length - 1; i++) {
    const a = pts2d[0].p;
    const b = pts2d[i].p;
    const c = pts2d[i + 1]?.p;
    if (c) verts.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
  }
  return new Float32Array(verts);
}
