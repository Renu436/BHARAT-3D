// ─── StatusBanner ─────────────────────────────────────────────────────────
// Shows backend/data availability status without crashing the experience.
import { motion, AnimatePresence } from 'framer-motion';
import { useHealth } from '../../hooks/useGeography';

export function StatusBanner() {
  const { error, loading } = useHealth();

  // Don't show anything while loading or when backend is healthy
  const showOffline = !loading && error !== null;

  return (
    <AnimatePresence>
      {showOffline && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          style={{
            position: 'absolute',
            top: 12,
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 20,
            pointerEvents: 'auto',
          }}
        >
          <div
            className="glass rounded-full px-4 py-2 flex items-center gap-2"
            role="status"
            aria-label="Backend service status"
          >
            <span style={{ color: '#FCA5A5', fontSize: '0.7rem', letterSpacing: '0.15em' }}>
              ⚠ Geographic data service offline — globe still available
            </span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
