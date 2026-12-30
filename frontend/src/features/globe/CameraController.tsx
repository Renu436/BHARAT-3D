// ─── CameraController ─────────────────────────────────────────────────────
// Smooth spherical orbital camera with drag, scroll and keyboard controls.
// Reads/writes camera state from the Zustand simulation store.
//
// Coordinate convention:
//   phi   = polar angle from Y axis (0 = north pole, π = south pole)
//   theta = azimuthal angle in XZ plane
//   radius = distance from origin
import { useRef, useEffect, useCallback } from 'react';
import { useThree, useFrame } from '@react-three/fiber';
import { useSimulation } from '../../store/simulationStore';

const LERP    = 0.08;
const AUTO_W  = 0.0012;
const R_MIN   = 1.1;
const R_MAX   = 5.5;
const PHI_MIN = 0.15;
const PHI_MAX = Math.PI - 0.15;

export function CameraController() {
  const { camera, gl } = useThree();
  const { autoRotate, cameraRadius, cameraPhi, cameraTheta, screen } = useSimulation();

  // Target values written by event handlers
  const target  = useRef({ phi: cameraPhi,   theta: cameraTheta,   radius: cameraRadius });
  // Current smoothed values
  const current = useRef({ phi: cameraPhi,   theta: cameraTheta,   radius: cameraRadius });

  const drag = useRef({ active: false, lastX: 0, lastY: 0 });

  // Sync store → target when store changes externally
  useEffect(() => {
    target.current.phi    = cameraPhi;
    target.current.theta  = cameraTheta;
    target.current.radius = cameraRadius;
  }, [cameraPhi, cameraTheta, cameraRadius]);

  const onPointerDown = useCallback((e: PointerEvent) => {
    drag.current = { active: true, lastX: e.clientX, lastY: e.clientY };
    gl.domElement.setPointerCapture(e.pointerId);
  }, [gl]);

  const onPointerMove = useCallback((e: PointerEvent) => {
    if (!drag.current.active) return;
    const dx = e.clientX - drag.current.lastX;
    const dy = e.clientY - drag.current.lastY;
    drag.current.lastX = e.clientX;
    drag.current.lastY = e.clientY;
    target.current.theta -= dx * 0.004;
    target.current.phi    = Math.max(PHI_MIN, Math.min(PHI_MAX, target.current.phi + dy * 0.004));
  }, []);

  const onPointerUp = useCallback((e: PointerEvent) => {
    drag.current.active = false;
    gl.domElement.releasePointerCapture(e.pointerId);
  }, [gl]);

  const onWheel = useCallback((e: WheelEvent) => {
    e.preventDefault();
    target.current.radius = Math.max(R_MIN, Math.min(R_MAX, target.current.radius + e.deltaY * 0.001));
  }, []);

  const onKeyDown = useCallback((e: KeyboardEvent) => {
    const s = 0.04;
    if      (e.key === 'ArrowLeft')  target.current.theta -= s;
    else if (e.key === 'ArrowRight') target.current.theta += s;
    else if (e.key === 'ArrowUp')    target.current.phi = Math.max(PHI_MIN, target.current.phi - s);
    else if (e.key === 'ArrowDown')  target.current.phi = Math.min(PHI_MAX, target.current.phi + s);
    else if (e.key === '+' || e.key === '=') target.current.radius = Math.max(R_MIN, target.current.radius - 0.15);
    else if (e.key === '-')          target.current.radius = Math.min(R_MAX, target.current.radius + 0.15);
  }, []);

  useEffect(() => {
    const el = gl.domElement;
    el.addEventListener('pointerdown', onPointerDown);
    el.addEventListener('pointermove', onPointerMove);
    el.addEventListener('pointerup',   onPointerUp);
    el.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('keydown', onKeyDown);
    return () => {
      el.removeEventListener('pointerdown', onPointerDown);
      el.removeEventListener('pointermove', onPointerMove);
      el.removeEventListener('pointerup',   onPointerUp);
      el.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [gl, onPointerDown, onPointerMove, onPointerUp, onWheel, onKeyDown]);

  useFrame(() => {
    if (autoRotate && screen === 'landing') target.current.theta += AUTO_W;

    const c = current.current;
    const t = target.current;
    c.phi    += (t.phi    - c.phi)    * LERP;
    c.theta  += (t.theta  - c.theta)  * LERP;
    c.radius += (t.radius - c.radius) * LERP;

    camera.position.set(
      c.radius * Math.sin(c.phi) * Math.cos(c.theta),
      c.radius * Math.cos(c.phi),
      c.radius * Math.sin(c.phi) * Math.sin(c.theta),
    );
    camera.lookAt(0, 0, 0);
  });

  return null;
}
