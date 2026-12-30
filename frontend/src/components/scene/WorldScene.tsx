// ─── World Scene ──────────────────────────────────────────────────────────
// Root Three.js scene component. Composes all 3D elements.
import { Suspense } from 'react';
import { useSimulation } from '../../store/simulationStore';
import { useGeoJSON } from '../../hooks/useGeoJSON';
import { Globe } from './Globe';
import { Atmosphere } from './Atmosphere';
import { Starfield } from './Starfield';
import { IndiaBoundary } from './IndiaBoundary';
import { IndiaLandmass } from './IndiaLandmass';
import { CameraController } from './CameraController';
import { SceneLighting } from './SceneLighting';

// Public GeoJSON endpoints — backend serves these; fallback to public CDN
const INDIA_OUTLINE_URL   = '/api/v1/geography/outline';
const INDIA_STATES_URL    = '/api/v1/geography/states';

// CDN fallback (unused in Phase 1 — backend serves the data)
// const FALLBACK_OUTLINE = '...';

export function WorldScene() {
  const { season, timeOfDay, screen } = useSimulation();

  // Try backend first; components handle null gracefully
  const { data: outlineData } = useGeoJSON(INDIA_OUTLINE_URL);
  const { data: statesData  } = useGeoJSON(INDIA_STATES_URL);

  const isLanding = screen === 'landing';

  return (
    <>
      <CameraController />
      <SceneLighting timeOfDay={timeOfDay} season={season} />

      {/* Deep space background */}
      <color attach="background" args={['#030712']} />
      <fog attach="fog" args={['#060b18', 8, 20]} />

      <Starfield />

      <Suspense fallback={null}>
        <Globe timeOfDay={timeOfDay} />
        <Atmosphere season={season} />

        {/* India landmass fill */}
        <IndiaLandmass geoData={outlineData} season={season} />

        {/* National outline — saffron glow, pulsing on landing */}
        <IndiaBoundary
          geoData={outlineData}
          color="#FF9933"
          opacity={0.95}
          pulse={isLanding}
          elevationBias={0.003}
        />

        {/* State boundaries — subtler white */}
        {!isLanding && statesData && (
          <IndiaBoundary
            geoData={statesData}
            color="#ffffff"
            opacity={0.35}
            elevationBias={0.002}
            pulse={false}
          />
        )}
      </Suspense>
    </>
  );
}
