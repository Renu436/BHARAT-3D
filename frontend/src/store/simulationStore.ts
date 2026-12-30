// ─── BHARAT 3D — Global Simulation Store ─────────────────────────────────
import { create } from 'zustand';
import type { Season, WeatherCondition, AppScreen } from '../types';

interface SimulationStore {
  // World state
  season: Season;
  weather: WeatherCondition;
  timeOfDay: number; // 0–24
  autoRotate: boolean;

  // Navigation
  screen: AppScreen;
  isEntering: boolean;

  // Camera (target values; actual interpolation lives in the scene)
  cameraRadius: number;
  cameraPhi: number;
  cameraTheta: number;

  // UI
  selectedStateId: string | null;
  infoPanel: { visible: boolean; title: string; body: string };

  // Actions
  setSeason: (s: Season) => void;
  setWeather: (w: WeatherCondition) => void;
  setTimeOfDay: (t: number) => void;
  setAutoRotate: (v: boolean) => void;
  setScreen: (s: AppScreen) => void;
  enterWorld: () => void;
  setCamera: (radius: number, phi: number, theta: number) => void;
  setSelectedState: (id: string | null) => void;
  showInfo: (title: string, body: string) => void;
  hideInfo: () => void;
}

export const useSimulation = create<SimulationStore>((set) => ({
  season: 'summer',
  weather: 'clear',
  timeOfDay: 14,
  autoRotate: true,

  screen: 'landing',
  isEntering: false,

  cameraRadius: 2.8,
  cameraPhi: Math.PI * 0.42,
  cameraTheta: Math.PI * 0.55,

  selectedStateId: null,
  infoPanel: { visible: false, title: '', body: '' },

  setSeason: (season) => set({ season }),
  setWeather: (weather) => set({ weather }),
  setTimeOfDay: (timeOfDay) => set({ timeOfDay }),
  setAutoRotate: (autoRotate) => set({ autoRotate }),
  setScreen: (screen) => set({ screen }),

  enterWorld: () => {
    set({ isEntering: true });
    setTimeout(() => set({ screen: 'explore', isEntering: false, autoRotate: false, cameraRadius: 1.6 }), 1600);
  },

  setCamera: (cameraRadius, cameraPhi, cameraTheta) =>
    set({ cameraRadius, cameraPhi, cameraTheta }),

  setSelectedState: (selectedStateId) => set({ selectedStateId }),

  showInfo: (title, body) =>
    set({ infoPanel: { visible: true, title, body } }),

  hideInfo: () =>
    set({ infoPanel: { visible: false, title: '', body: '' } }),
}));
