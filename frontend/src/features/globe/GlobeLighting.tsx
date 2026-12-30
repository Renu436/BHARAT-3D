// ─── GlobeLighting ────────────────────────────────────────────────────────
// Three-point lighting: sun directional, blue fill, ambient.
import { useMemo } from 'react';
import * as THREE from 'three';

interface GlobeLightingProps {
  timeOfDay?: number;
  season?: string;
}

export function GlobeLighting({ timeOfDay = 14, season = 'summer' }: GlobeLightingProps) {
  const { sunPos, sunColor, sunIntensity } = useMemo(() => {
    const hour      = ((timeOfDay % 24) + 24) % 24;
    const angle     = ((hour - 6) / 24) * Math.PI * 2;
    const elevation = Math.sin(((hour - 6) / 12) * Math.PI) * 0.8;

    const sunPos = new THREE.Vector3(
      5 * Math.cos(angle),
      5 * Math.max(elevation, -0.3),
      5 * Math.sin(angle),
    );
    const isGolden     = hour < 8 || hour > 17;
    const sunColor     = isGolden ? '#FFB347' : '#FFF8E7';
    const seasonMult   = season === 'monsoon' ? 0.65 : 1.0;
    const nightMult    = elevation < 0 ? 0.05 : 1.0;
    const sunIntensity = 2.5 * seasonMult * nightMult;

    return { sunPos, sunColor, sunIntensity };
  }, [timeOfDay, season]);

  return (
    <>
      <directionalLight position={[sunPos.x, sunPos.y, sunPos.z]} color={sunColor} intensity={sunIntensity} />
      <directionalLight position={[-sunPos.x * 0.5, sunPos.y * 0.3, -sunPos.z * 0.5]} color="#2244aa" intensity={0.3} />
      <ambientLight color="#0a1020" intensity={0.6} />
    </>
  );
}
