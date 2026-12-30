// ─── Explore HUD ──────────────────────────────────────────────────────────
// Minimal floating controls shown in explore mode.
import { motion, AnimatePresence } from 'framer-motion';
import { useSimulation } from '../../store/simulationStore';
import type { Season, WeatherCondition } from '../../types';

const SEASONS: { key: Season; label: string; icon: string }[] = [
  { key: 'winter',  label: 'Winter',  icon: '❄️' },
  { key: 'spring',  label: 'Spring',  icon: '🌸' },
  { key: 'summer',  label: 'Summer',  icon: '☀️' },
  { key: 'monsoon', label: 'Monsoon', icon: '🌧️' },
];

const WEATHERS: { key: WeatherCondition; label: string; icon: string }[] = [
  { key: 'clear',       label: 'Clear',    icon: '☀️' },
  { key: 'cloudy',      label: 'Clouds',   icon: '⛅' },
  { key: 'rain',        label: 'Rain',     icon: '🌦️' },
  { key: 'fog',         label: 'Fog',      icon: '🌫️' },
  { key: 'thunderstorm',label: 'Storm',    icon: '⛈️' },
  { key: 'snow',        label: 'Snow',     icon: '🌨️' },
];

export function ExploreHUD() {
  const {
    screen, season, weather, timeOfDay,
    setSeason, setWeather, setTimeOfDay,
    setScreen, setAutoRotate,
  } = useSimulation();

  const visible = screen === 'explore';

  const goBack = () => {
    setScreen('landing');
    setAutoRotate(true);
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="hud"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6 }}
          className="absolute inset-0 pointer-events-none"
          style={{ zIndex: 10 }}
        >
          {/* Top bar */}
          <div className="absolute top-0 left-0 right-0 flex items-center justify-between px-6 pt-5 pb-4 pointer-events-auto"
            style={{ background: 'linear-gradient(to bottom, rgba(3,7,18,0.75) 0%, transparent 100%)' }}>
            <button
              onClick={goBack}
              className="glass rounded px-3 py-1.5 text-xs tracking-widest uppercase hover:bg-white/10 transition-colors"
              style={{ color: 'rgba(255,153,51,0.85)', fontFamily: "'Cinzel', serif" }}
            >
              ← BHARAT 3D
            </button>

            <span className="font-cinzel text-sm tracking-[0.3em] uppercase"
              style={{ color: 'rgba(255,255,255,0.5)' }}>
              Explore Mode
            </span>

            <div className="glass rounded px-3 py-1.5 text-xs"
              style={{ color: 'rgba(255,255,255,0.5)' }}>
              {Math.floor(timeOfDay).toString().padStart(2,'0')}:
              {Math.round((timeOfDay % 1) * 60).toString().padStart(2,'0')}
            </div>
          </div>

          {/* Left panel — Season */}
          <div className="absolute left-5 top-1/2 -translate-y-1/2 flex flex-col gap-2 pointer-events-auto">
            {SEASONS.map(s => (
              <button
                key={s.key}
                onClick={() => setSeason(s.key)}
                className="glass rounded flex items-center gap-2 px-3 py-2 text-xs transition-all"
                style={{
                  color: season === s.key ? '#FF9933' : 'rgba(255,255,255,0.55)',
                  borderColor: season === s.key ? 'rgba(255,153,51,0.6)' : 'rgba(255,255,255,0.08)',
                  background: season === s.key ? 'rgba(255,153,51,0.1)' : undefined,
                  minWidth: 110,
                }}
              >
                <span>{s.icon}</span>
                <span className="tracking-widest uppercase" style={{ fontFamily: "'Cinzel', serif", fontSize: '0.65rem' }}>{s.label}</span>
              </button>
            ))}
          </div>

          {/* Right panel — Weather */}
          <div className="absolute right-5 top-1/2 -translate-y-1/2 flex flex-col gap-2 pointer-events-auto">
            {WEATHERS.map(w => (
              <button
                key={w.key}
                onClick={() => setWeather(w.key)}
                className="glass rounded flex items-center gap-2 px-3 py-2 text-xs transition-all"
                style={{
                  color: weather === w.key ? '#7DD3FC' : 'rgba(255,255,255,0.55)',
                  borderColor: weather === w.key ? 'rgba(125,211,252,0.6)' : 'rgba(255,255,255,0.08)',
                  background: weather === w.key ? 'rgba(125,211,252,0.08)' : undefined,
                  minWidth: 100,
                }}
              >
                <span>{w.icon}</span>
                <span className="tracking-widest uppercase" style={{ fontFamily: "'Cinzel', serif", fontSize: '0.65rem' }}>{w.label}</span>
              </button>
            ))}
          </div>

          {/* Bottom bar — Time of day slider */}
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-4 pointer-events-auto">
            <div className="glass rounded-full px-6 py-3 flex items-center gap-4">
              <span className="text-xs" style={{ color: 'rgba(255,255,255,0.4)', letterSpacing: '0.2em' }}>TIME</span>
              <input
                type="range"
                min={0}
                max={24}
                step={0.25}
                value={timeOfDay}
                onChange={e => setTimeOfDay(parseFloat(e.target.value))}
                className="w-40"
                style={{ accentColor: '#FF9933' }}
              />
              <span className="text-xs font-mono" style={{ color: 'rgba(255,153,51,0.8)', minWidth: 40 }}>
                {Math.floor(timeOfDay).toString().padStart(2,'0')}:
                {Math.round((timeOfDay % 1) * 60).toString().padStart(2,'0')}
              </span>
            </div>
          </div>

          {/* Help hint */}
          <div className="absolute bottom-6 right-6 pointer-events-none">
            <p className="text-right" style={{ fontSize: '0.62rem', color: 'rgba(255,255,255,0.3)', letterSpacing: '0.15em', lineHeight: 1.8 }}>
              Drag to orbit<br />
              Scroll to zoom<br />
              Arrow keys to pan
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
