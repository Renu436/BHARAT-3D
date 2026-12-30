// ─── BHARAT 3D — Root Application ────────────────────────────────────────
import { Suspense, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { AnimatePresence } from 'framer-motion';
import { AppShell } from './components/layout/AppShell';
import { GlobeScene } from './features/globe/GlobeScene';
import { LandingOverlay } from './components/ui/LandingOverlay';
import { ExploreHUD } from './components/ui/ExploreHUD';
import { LoadingScreen } from './components/ui/LoadingScreen';
import { StatusBanner } from './components/ui/StatusBanner';
import './App.css';

export default function App() {
  const [canvasReady, setCanvasReady] = useState(false);

  const canvas = (
    <Canvas
      camera={{ fov: 45, near: 0.01, far: 200, position: [0, 0, 2.8] }}
      gl={{
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
        logarithmicDepthBuffer: true,
      }}
      dpr={[1, 2]}
      style={{ width: '100%', height: '100%' }}
      onCreated={() => setCanvasReady(true)}
    >
      <Suspense fallback={null}>
        <GlobeScene />
      </Suspense>
    </Canvas>
  );

  const overlay = (
    <>
      <StatusBanner />
      <LandingOverlay />
      <ExploreHUD />
    </>
  );

  return (
    <>
      <AppShell canvas={canvas} overlay={overlay} />
      <AnimatePresence>
        {!canvasReady && <LoadingScreen key="loader" />}
      </AnimatePresence>
    </>
  );
}
