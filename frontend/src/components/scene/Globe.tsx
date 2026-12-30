// ─── Globe ────────────────────────────────────────────────────────────────
// Procedurally shaded sphere representing Earth's ocean surface.
// India's landmass sits above it as a separate lit mesh.
import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { globeVertexShader, globeFragmentShader } from '../../shaders/atmosphere.glsl';

export const GLOBE_RADIUS = 1.0;

interface GlobeProps {
  timeOfDay: number; // 0–24
}

export function Globe({ timeOfDay }: GlobeProps) {
  const meshRef = useRef<THREE.Mesh>(null);

  // Sun direction derived from time of day
  const sunDir = useMemo(() => {
    const angle = ((timeOfDay - 6) / 24) * Math.PI * 2;
    return new THREE.Vector3(Math.cos(angle), 0.3, Math.sin(angle)).normalize();
  }, [timeOfDay]);

  const uniforms = useMemo(() => ({
    uTime:        { value: 0 },
    uSunDirection:{ value: sunDir },
    uDeepOcean:   { value: new THREE.Color('#0a1628') },
    uShallowOcean:{ value: new THREE.Color('#0d2a4a') },
    uTimeOfDay:   { value: timeOfDay },
  }), [sunDir, timeOfDay]);

  useFrame(({ clock }) => {
    if (meshRef.current) {
      const mat = meshRef.current.material as THREE.ShaderMaterial;
      mat.uniforms.uTime.value = clock.getElapsedTime();
      // Keep sun direction in sync
      const angle = ((timeOfDay - 6) / 24) * Math.PI * 2;
      mat.uniforms.uSunDirection.value.set(
        Math.cos(angle), 0.3, Math.sin(angle)
      ).normalize();
    }
  });

  return (
    <mesh ref={meshRef} renderOrder={0}>
      <sphereGeometry args={[GLOBE_RADIUS, 128, 128]} />
      <shaderMaterial
        vertexShader={globeVertexShader}
        fragmentShader={globeFragmentShader}
        uniforms={uniforms}
      />
    </mesh>
  );
}
