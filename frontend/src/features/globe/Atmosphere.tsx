// ─── Atmosphere ───────────────────────────────────────────────────────────
import { useMemo } from 'react';
import * as THREE from 'three';
import { EARTH_RADIUS } from './Earth';
import {
  ATMOSPHERE_VERTEX_SHADER,
  ATMOSPHERE_FRAGMENT_SHADER,
} from './materials/globeMaterial';

type Season = 'winter' | 'spring' | 'summer' | 'monsoon';

const SEASON_TINT: Record<Season, THREE.Color> = {
  winter:  new THREE.Color(0.4, 0.6, 1.0),
  spring:  new THREE.Color(0.4, 0.8, 0.6),
  summer:  new THREE.Color(0.3, 0.6, 1.0),
  monsoon: new THREE.Color(0.2, 0.5, 0.9),
};

interface AtmosphereProps {
  season?: Season;
}

export function Atmosphere({ season = 'summer' }: AtmosphereProps) {
  const color = SEASON_TINT[season];
  const uniforms = useMemo(() => ({
    uAtmosphereColor: { value: color.clone() },
    uIntensity:       { value: 1.4 },
  }), [color]);

  return (
    <mesh renderOrder={1} scale={[1.14, 1.14, 1.14]}>
      <sphereGeometry args={[EARTH_RADIUS, 64, 64]} />
      <shaderMaterial
        vertexShader={ATMOSPHERE_VERTEX_SHADER}
        fragmentShader={ATMOSPHERE_FRAGMENT_SHADER}
        uniforms={uniforms}
        side={THREE.BackSide}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  );
}
