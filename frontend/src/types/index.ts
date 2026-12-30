// ─── BHARAT 3D — Shared Types ─────────────────────────────────────────────

export type Season = 'winter' | 'spring' | 'summer' | 'monsoon';
export type WeatherCondition =
  | 'clear'
  | 'cloudy'
  | 'rain'
  | 'heavy_rain'
  | 'snow'
  | 'fog'
  | 'thunderstorm'
  | 'mist';

export type AppScreen = 'landing' | 'explore' | 'destination';

export interface CameraState {
  phi: number;    // polar angle (radians)
  theta: number;  // azimuthal angle (radians)
  radius: number; // distance from origin
  targetPhi: number;
  targetTheta: number;
  targetRadius: number;
}

export interface SimulationState {
  season: Season;
  weather: WeatherCondition;
  timeOfDay: number; // 0–24 hours
  autoRotate: boolean;
  screen: AppScreen;
  isEntering: boolean;
}

export interface GeoFeature {
  type: 'Feature';
  geometry: {
    type: 'MultiPolygon' | 'Polygon';
    coordinates: number[][][][];
  };
  properties: Record<string, unknown>;
}

export interface GeoData {
  type: 'FeatureCollection';
  features: GeoFeature[];
}

export interface Landmark {
  id: string;
  name: string;
  state: string;
  lat: number;
  lng: number;
  category: string;
  description: string;
}
