// ─── Loading Screen ───────────────────────────────────────────────────────
import { motion } from 'framer-motion';

export function LoadingScreen() {
  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.8 }}
      className="absolute inset-0 flex flex-col items-center justify-center"
      style={{ background: '#030712', zIndex: 50 }}
    >
      {/* Animated Ashoka Chakra-inspired spinner */}
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
        style={{
          width: 56,
          height: 56,
          borderRadius: '50%',
          border: '2px solid rgba(255,153,51,0.2)',
          borderTopColor: '#FF9933',
          borderRightColor: '#FFFFFF',
          borderBottomColor: '#138808',
        }}
      />
      <p className="mt-6 font-cinzel tracking-[0.4em] uppercase"
        style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)' }}>
        Loading World…
      </p>
    </motion.div>
  );
}
