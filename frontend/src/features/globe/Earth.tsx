// ─── Earth ────────────────────────────────────────────────────────────────
// Procedurally shaded globe sphere. No texture assets required.
// Visual quality is cinematic without depending on external files.
import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  GLOBE_VERTEX_SHADER,
  GLOBE_FRAGMENT_SHADER,
} from './materials/globeMaterial';

export const EARTH_RADIUS = 1.0;

interface EarthProps {
  timeOfDay?: number; // 0–24
}

export function Earth({ timeOfDay = 14 }: EarthProps) {
  const meshRef = useRef<THREE.Mesh>(null);

  const uniforms = useMemo(() => {
    const angle = ((timeOfDay - 6) / 24) * Math.PI * 2;
    return {
      uTime:        { value: 0 },
      uSunDirection:{ value: new THREE.Vector3(Math.cos(angle), 0.3, Math.sin(angle)).normalize() },
      uDeepOcean:   { value: new THREE.Color('#0a1628') },
      uShallowOcean:{ value: new THREE.Color('#0d2a4a') },
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    const mat = meshRef.current.material as THREE.ShaderMaterial;
    mat.uniforms.uTime.value = clock.getElapsedTime();
    const angle = ((timeOfDay - 6) / 24) * Math.PI * 2;
    mat.uniforms.uSunDirection.value.set(
      Math.cos(angle), 0.3, Math.sin(angle),
    ).normalize();
  });

  return (
    <mesh ref={meshRef} renderOrder={0}>
      <sphereGeometry args={[EARTH_RADIUS, 128, 128]} />
      <shaderMaterial
        vertexShader={GLOBE_VERTEX_SHADER}
        fragmentShader={GLOBE_FRAGMENT_SHADER}
        uniforms={uniforms}
      />
    </mesh>
  );
}
