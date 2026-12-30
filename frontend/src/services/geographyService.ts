// ─── BHARAT 3D — Geography Service ────────────────────────────────────────
// All geographic API calls go through this module.
// Keeps API logic separated from 3D rendering components.

import { apiClient } from './apiClient';
import type {
  HealthResponse,
  MetadataResponse,
  GeoJSONFeatureCollection,
  IndiaCameraTarget,
} from '../types/geography';

export const geographyService = {
  /** Service health check */
  health: () =>
    apiClient.get<HealthResponse>('/api/v1/health'),

  /** Application and geographic layer metadata */
  metadata: () =>
    apiClient.get<MetadataResponse>('/api/v1/metadata'),

  /** India national boundary */
  indiaOutline: () =>
    apiClient.get<GeoJSONFeatureCollection>('/api/v1/geography/india'),

  /** State and union territory boundaries */
  indiaStates: () =>
    apiClient.get<GeoJSONFeatureCollection>('/api/v1/geography/states'),

  /** River centerlines */
  indiaRivers: () =>
    apiClient.get<GeoJSONFeatureCollection>('/api/v1/geography/rivers'),

  /** Camera coordinates for India focus */
  indiaCameraTarget: () =>
    apiClient.get<IndiaCameraTarget>('/api/v1/geography/camera/india'),
};
