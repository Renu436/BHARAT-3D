// ─── Scene Lighting ───────────────────────────────────────────────────────
// Cinematic three-point lighting: sun, fill, and ambient.
import * as THREE from 'three';
import { useMemo } from 'react';

interface SceneLightingProps {
  timeOfDay: number; // 0–24
  season?: string;
}

export function SceneLighting({ timeOfDay, season = 'summer' }: SceneLightingProps) {
  const { sunPos, sunColor, sunIntensity } = useMemo(() => {
    // Sun elevation arc: rises at 6, peaks at 12, sets at 18
    const hour     = ((timeOfDay % 24) + 24) % 24;
    const angle    = ((hour - 6) / 24) * Math.PI * 2;
    const elevation = Math.sin(((hour - 6) / 12) * Math.PI) * 0.8;

    const sunPos = new THREE.Vector3(
      5 * Math.cos(angle),
      5 * Math.max(elevation, -0.3),
      5 * Math.sin(angle),
    );

    // Sunrise/sunset golden tone
    const isGoldenHour = hour < 8 || hour > 17;
    const sunColor = isGoldenHour ? '#FFB347' : '#FFF8E7';

    // Monsoon dims the sun
    const seasonMult = season === 'monsoon' ? 0.65 : 1.0;
    const nightMult  = elevation < 0 ? 0.05 : 1.0;
    const sunIntensity = 2.5 * seasonMult * nightMult;

    return { sunPos, sunColor, sunIntensity };
  }, [timeOfDay, season]);

  return (
    <>
      {/* Sun */}
      <directionalLight
        position={[sunPos.x, sunPos.y, sunPos.z]}
        color={sunColor}
        intensity={sunIntensity}
        castShadow={false}
      />
      {/* Soft fill from opposite side */}
      <directionalLight
        position={[-sunPos.x * 0.5, sunPos.y * 0.3, -sunPos.z * 0.5]}
        color="#2244aa"
        intensity={0.3}
      />
      {/* Ambient */}
      <ambientLight color="#0a1020" intensity={0.6} />
    </>
  );
}
