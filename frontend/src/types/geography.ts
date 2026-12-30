// ─── BHARAT 3D — Geography Type Definitions ───────────────────────────────
// All coordinates are in WGS84 (EPSG:4326): [longitude, latitude].

/** Coordinate order guaranteed by this application: [lng, lat] */
export type LngLat = [number, number];

/** Coordinate order with optional elevation: [lng, lat, elevation?] */
export type LngLatAlt = [number, number, number?];

export type GeoJSONGeometryType =
  | 'Point'
  | 'MultiPoint'
  | 'LineString'
  | 'MultiLineString'
  | 'Polygon'
  | 'MultiPolygon'
  | 'GeometryCollection';

export interface GeoJSONGeometry {
  type: GeoJSONGeometryType;
  coordinates: unknown;
}

export interface GeoJSONFeature {
  type: 'Feature';
  geometry: GeoJSONGeometry;
  properties: Record<string, unknown> | null;
}

export interface GeoJSONFeatureCollection {
  type: 'FeatureCollection';
  features: GeoJSONFeature[];
  /** Non-standard: provenance metadata attached by the BHARAT 3D API */
  _bharat3d_metadata?: DatasetMetadata;
}

export interface DatasetMetadata {
  name: string;
  publisher: string;
  source_url: string;
  license: string;
  crs: string;
  coordinate_order: string;
  scale?: string;
  download_date?: string;
  processing_notes?: string;
}

export interface GeographyApiResponse {
  available: boolean;
  crs?: string;
  metadata?: DatasetMetadata;
  data?: GeoJSONFeatureCollection;
  unavailable_reason?: string;
}

export interface MetadataResponse {
  app_name: string;
  version: string;
  canonical_crs: string;
  coordinate_order: string;
  available_layers: string[];
  data_status: Record<string, boolean>;
}

export interface HealthResponse {
  status: 'ok' | 'degraded' | 'error';
  service: string;
  version: string;
  environment: string;
}

export interface IndiaCameraTarget {
  phi: number;
  theta: number;
  radius: number;
  lng: number;
  lat: number;
  crs: string;
}

/** Geographic region/state summary */
export interface RegionSummary {
  id: string;
  name: string;
  type: 'state' | 'union_territory' | 'region';
  available: boolean;
  source?: string;
}
