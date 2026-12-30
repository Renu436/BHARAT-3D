// ─── AppShell ─────────────────────────────────────────────────────────────
// Full-viewport container that holds the 3D canvas and UI layers.
// Keeps the canvas and overlay hierarchy consistent across screens.
import type { ReactNode } from 'react';

interface AppShellProps {
  canvas: ReactNode;
  overlay: ReactNode;
}

export function AppShell({ canvas, overlay }: AppShellProps) {
  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: '#030712',
        overflow: 'hidden',
      }}
      role="main"
    >
      {/* 3D canvas layer — fills viewport */}
      <div style={{ position: 'absolute', inset: 0 }}>
        {canvas}
      </div>

      {/* UI overlay layer — above canvas, pointer-events managed per child */}
      <div
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
        aria-live="polite"
      >
        {overlay}
      </div>
    </div>
  );
}
