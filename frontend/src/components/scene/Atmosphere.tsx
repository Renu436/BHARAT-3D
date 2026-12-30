// ─── Atmosphere ───────────────────────────────────────────────────────────
// Rim-glow halo around the globe using a custom shader.
import { useMemo } from 'react';
import * as THREE from 'three';
import { GLOBE_RADIUS } from './Globe';
import {
  atmosphereVertexShader,
  atmosphereFragmentShader,
} from '../../shaders/atmosphere.glsl';

interface AtmosphereProps {
  season?: string;
}

// Season slightly shifts the atmosphere tint
const SEASON_COLORS: Record<string, THREE.Color> = {
  winter:  new THREE.Color(0.4, 0.6, 1.0),
  spring:  new THREE.Color(0.4, 0.8, 0.6),
  summer:  new THREE.Color(0.3, 0.6, 1.0),
  monsoon: new THREE.Color(0.2, 0.5, 0.9),
};

export function Atmosphere({ season = 'summer' }: AtmosphereProps) {
  const color = SEASON_COLORS[season] ?? SEASON_COLORS.summer;

  const uniforms = useMemo(() => ({
    uAtmosphereColor: { value: color },
    uIntensity:       { value: 1.4 },
  }), [color]);

  return (
    <mesh renderOrder={1} scale={[1.14, 1.14, 1.14]}>
      <sphereGeometry args={[GLOBE_RADIUS, 64, 64]} />
      <shaderMaterial
        vertexShader={atmosphereVertexShader}
        fragmentShader={atmosphereFragmentShader}
        uniforms={uniforms}
        side={THREE.BackSide}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  );
}
