// ─── Camera Controller ────────────────────────────────────────────────────
// Smooth spherical camera with:
//   • Auto-rotation (landing mode)
//   • Mouse drag orbit
//   • Scroll wheel zoom
//   • Keyboard pan (arrow keys)
//   • Smooth lerp interpolation toward target values
import { useRef, useEffect, useCallback } from 'react';
import { useThree, useFrame } from '@react-three/fiber';
import { useSimulation } from '../../store/simulationStore';

const LERP_SPEED    = 0.08;
const AUTO_ROT_SPD  = 0.0012;
const MIN_RADIUS    = 1.1;
const MAX_RADIUS    = 5.0;
const MIN_PHI       = 0.15;
const MAX_PHI       = Math.PI - 0.15;

export function CameraController() {
  const { camera, gl } = useThree();
  const { autoRotate, cameraRadius, cameraPhi, cameraTheta, screen } =
    useSimulation();

  // Live target refs (avoid re-renders on every drag frame)
  const target = useRef({
    phi:    cameraPhi,
    theta:  cameraTheta,
    radius: cameraRadius,
  });
  // Current smooth values
  const current = useRef({ ...target.current });

  // Drag state
  const drag = useRef({ active: false, lastX: 0, lastY: 0 });

  // Sync store → target when store changes externally (e.g. on enterWorld)
  useEffect(() => {
    target.current.phi    = cameraPhi;
    target.current.theta  = cameraTheta;
    target.current.radius = cameraRadius;
  }, [cameraPhi, cameraTheta, cameraRadius]);

  // ── Pointer events ────────────────────────────────────────────────────
  const onPointerDown = useCallback((e: PointerEvent) => {
    drag.current.active = true;
    drag.current.lastX  = e.clientX;
    drag.current.lastY  = e.clientY;
    gl.domElement.setPointerCapture(e.pointerId);
  }, [gl]);

  const onPointerMove = useCallback((e: PointerEvent) => {
    if (!drag.current.active) return;
    const dx = e.clientX - drag.current.lastX;
    const dy = e.clientY - drag.current.lastY;
    drag.current.lastX = e.clientX;
    drag.current.lastY = e.clientY;

    const sensitivity = 0.004;
    target.current.theta -= dx * sensitivity;
    target.current.phi   += dy * sensitivity;
    target.current.phi    = Math.max(MIN_PHI, Math.min(MAX_PHI, target.current.phi));
  }, []);

  const onPointerUp = useCallback((e: PointerEvent) => {
    drag.current.active = false;
    gl.domElement.releasePointerCapture(e.pointerId);
  }, [gl]);

  const onWheel = useCallback((e: WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY * 0.001;
    target.current.radius = Math.max(MIN_RADIUS, Math.min(MAX_RADIUS, target.current.radius + delta));
  }, []);

  const onKeyDown = useCallback((e: KeyboardEvent) => {
    const step = 0.04;
    switch (e.key) {
      case 'ArrowLeft':  target.current.theta -= step; break;
      case 'ArrowRight': target.current.theta += step; break;
      case 'ArrowUp':
        target.current.phi = Math.max(MIN_PHI, target.current.phi - step);
        break;
      case 'ArrowDown':
        target.current.phi = Math.min(MAX_PHI, target.current.phi + step);
        break;
      case '+': case '=':
        target.current.radius = Math.max(MIN_RADIUS, target.current.radius - 0.1);
        break;
      case '-':
        target.current.radius = Math.min(MAX_RADIUS, target.current.radius + 0.1);
        break;
    }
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

  // ── Render loop ───────────────────────────────────────────────────────
  useFrame(() => {
    // Auto-rotate on landing screen (or when flag is set)
    if (autoRotate && screen === 'landing') {
      target.current.theta += AUTO_ROT_SPD;
    }

    // Lerp current → target
    const c = current.current;
    const t = target.current;
    c.phi    += (t.phi    - c.phi)    * LERP_SPEED;
    c.theta  += (t.theta  - c.theta)  * LERP_SPEED;
    c.radius += (t.radius - c.radius) * LERP_SPEED;

    // Spherical to Cartesian
    const x = c.radius * Math.sin(c.phi) * Math.cos(c.theta);
    const y = c.radius * Math.cos(c.phi);
    const z = c.radius * Math.sin(c.phi) * Math.sin(c.theta);

    camera.position.set(x, y, z);
    camera.lookAt(0, 0, 0);
  });

  return null;
}
