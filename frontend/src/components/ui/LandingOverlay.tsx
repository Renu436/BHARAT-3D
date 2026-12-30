// ─── Landing Overlay ──────────────────────────────────────────────────────
// Cinematic full-screen title that fades in over the 3D globe.
import { motion, AnimatePresence } from 'framer-motion';
import { useSimulation } from '../../store/simulationStore';

export function LandingOverlay() {
  const { screen, isEntering, enterWorld } = useSimulation();
  const visible = screen === 'landing' && !isEntering;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="landing"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.04 }}
          transition={{ duration: 1.0, ease: 'easeInOut' }}
          className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none"
          style={{ zIndex: 10 }}
        >
          {/* Top badge */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.8 }}
            className="glass rounded-full px-4 py-1.5 mb-8 pointer-events-auto"
          >
            <span className="text-xs font-medium tracking-[0.2em] uppercase"
              style={{ color: 'rgba(255,153,51,0.9)' }}>
              Phase 1 — Interactive Preview
            </span>
          </motion.div>

          {/* Main title */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 1.0 }}
            className="font-cinzel text-center leading-none select-none"
            style={{
              fontSize: 'clamp(3rem, 8vw, 7rem)',
              fontWeight: 700,
              letterSpacing: '0.08em',
              background: 'linear-gradient(135deg, #FF9933 0%, #FFFFFF 50%, #138808 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
              textShadow: 'none',
            }}
          >
            BHARAT 3D
          </motion.h1>

          {/* Tagline */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9, duration: 0.8 }}
            className="mt-4 text-center tracking-[0.25em] uppercase"
            style={{
              fontSize: 'clamp(0.7rem, 1.5vw, 1rem)',
              color: 'rgba(255,255,255,0.6)',
              letterSpacing: '0.3em',
            }}
          >
            Discover India. Experience Every Dimension.
          </motion.p>

          {/* Divider */}
          <motion.div
            initial={{ scaleX: 0, opacity: 0 }}
            animate={{ scaleX: 1, opacity: 1 }}
            transition={{ delay: 1.1, duration: 0.8 }}
            className="mt-8 mb-8"
            style={{
              width: 'clamp(120px, 20vw, 200px)',
              height: 1,
              background: 'linear-gradient(90deg, transparent, rgba(255,153,51,0.6), transparent)',
            }}
          />

          {/* Enter button */}
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.3, duration: 0.8 }}
            onClick={enterWorld}
            className="pointer-events-auto group relative overflow-hidden"
            style={{
              padding: '14px 48px',
              borderRadius: 2,
              border: '1px solid rgba(255,153,51,0.5)',
              background: 'rgba(255,153,51,0.08)',
              backdropFilter: 'blur(12px)',
              cursor: 'pointer',
              fontSize: '0.8rem',
              letterSpacing: '0.3em',
              textTransform: 'uppercase',
              color: 'rgba(255,255,255,0.9)',
              fontFamily: "'Cinzel', serif",
              fontWeight: 600,
              transition: 'all 0.3s ease',
            }}
            whileHover={{
              background: 'rgba(255,153,51,0.18)',
              borderColor: 'rgba(255,153,51,0.9)',
              scale: 1.03,
            }}
            whileTap={{ scale: 0.97 }}
          >
            Begin Exploration
          </motion.button>

          {/* Scroll hint */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.4 }}
            transition={{ delay: 2.0, duration: 1.0 }}
            className="mt-10 pointer-events-none"
            style={{ fontSize: '0.68rem', letterSpacing: '0.2em', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase' }}
          >
            Drag to orbit · Scroll to zoom · Arrow keys to pan
          </motion.p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
