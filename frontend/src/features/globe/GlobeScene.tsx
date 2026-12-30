// ─── GlobeScene ───────────────────────────────────────────────────────────
// Root 3D scene. Composes Earth, Atmosphere, StarField, geographic layers
// and camera. This is the canonical scene entrypoint.
import { Suspense } from 'react';
import { useSimulation } from '../../store/simulationStore';
import { useIndiaOutline, useIndiaStates } from '../../hooks/useGeography';
import { Earth } from './Earth';
import { Atmosphere } from './Atmosphere';
import { StarField } from './StarField';
import { GlobeLighting } from './GlobeLighting';
import { CameraController } from './CameraController';
import { IndiaBoundary } from '../geography/IndiaBoundary';
import { GeographicLayer } from '../geography/GeographicLayer';

export function GlobeScene() {
  const { season, timeOfDay, screen } = useSimulation();
  const isLanding = screen === 'landing';

  const outline = useIndiaOutline(true);
  const states  = useIndiaStates(!isLanding);

  return (
    <>
      <CameraController />
      <GlobeLighting timeOfDay={timeOfDay} season={season} />

      <color attach="background" args={['#030712']} />
      <fog attach="fog" args={['#060b18', 8, 20]} />

      <StarField />

      <Suspense fallback={null}>
        <Earth timeOfDay={timeOfDay} />
        <Atmosphere season={season} />

        {/* National boundary — saffron, pulsing on landing */}
        <IndiaBoundary
          data={outline.data}
          loading={outline.loading}
          error={outline.error}
          pulse={isLanding}
        />

        {/* State boundaries — visible in explore mode */}
        {!isLanding && (
          <GeographicLayer
            data={states.data}
            color="#ffffff"
            opacity={0.3}
            elevationBias={0.002}
            pulse={false}
          />
        )}
      </Suspense>
    </>
  );
}
