# BHARAT 3D — The Living Digital India

> *Discover India. Experience Every Dimension.*

An ambitious, cinematic, geographically accurate interactive 3D world representing India — built as a premium open-world exploration experience.

---

## Phase 1 — What's running

| Feature | Status |
|---------|--------|
| Full-screen 3D globe (procedural ocean shader) | ✅ |
| Atmospheric rim-glow halo | ✅ |
| 4000-star parallax starfield | ✅ |
| India national boundary (saffron glow, pulsing) | ✅ |
| India landmass fill (season-tinted) | ✅ |
| State boundaries (36 states/UTs, explore mode) | ✅ |
| Smooth orbital camera (drag, scroll, arrow keys) | ✅ |
| Auto-rotate on landing | ✅ |
| Season selector (Winter/Spring/Summer/Monsoon) | ✅ |
| Weather selector (6 conditions) | ✅ |
| Time-of-day slider with dynamic lighting | ✅ |
| Cinematic landing overlay + enter animation | ✅ |
| FastAPI backend with GeoJSON endpoints | ✅ |
| Geographic data (Natural Earth, public domain) | ✅ |

---

## Quick Start

**1. Download geographic data** (one-time, ~2 MB total):
```bash
source .venv/bin/activate
python scripts/download_geo_data.py
```

**2. Start the backend** (terminal 1):
```bash
./scripts/start_backend.sh
# API docs: http://127.0.0.1:8000/api/docs
```

**3. Start the frontend** (terminal 2):
```bash
./scripts/start_frontend.sh
# App: http://localhost:5173
```

---

## Project Structure

```
BHARAT-3D/
├── backend/
│   └── main.py              FastAPI app + GeoJSON endpoints
├── frontend/
│   └── src/
│       ├── App.tsx           Root — Canvas + UI layers
│       ├── store/            Zustand global state
│       ├── components/
│       │   ├── scene/        Three.js / R3F 3D components
│       │   └── ui/           Overlay, HUD, loading
│       ├── hooks/            useGeoJSON
│       ├── shaders/          GLSL shaders (atmosphere, globe)
│       ├── lib/              geoUtils (GeoJSON → Three.js)
│       └── types/            Shared TypeScript interfaces
├── data/
│   └── geo/                 Downloaded GeoJSON datasets
├── scripts/
│   ├── download_geo_data.py  Dataset downloader
│   ├── start_backend.sh
│   └── start_frontend.sh
└── .venv/                   Python virtual environment
```

---

## Technology Stack

| Layer | Technology |
|-------|-----------|
| Frontend framework | React 19 + TypeScript + Vite 8 |
| 3D rendering | Three.js 0.188 + React Three Fiber 9 + Drei |
| Global state | Zustand 5 |
| Styling | Tailwind CSS 4 |
| Animation | Framer Motion 15 |
| Backend | FastAPI + Python 3.12 |
| Geospatial data | Natural Earth (public domain) |

---

## Development Roadmap

| Phase | Focus |
|-------|-------|
| ✅ 1 | Architecture, globe, India boundary, camera, landing UI |
| 2 | Terrain elevation, regional geography, map navigation |
| 3 | Rivers, lakes, animated water shaders |
| 4 | Seasonal simulation, regional weather engine |
| 5 | Famous places, landmarks, 3D monuments |
| 6 | Cultural diversity, festivals, languages |
| 7 | Wildlife, forests, biodiversity |
| 8 | Cities, villages, urban environments |
| 9 | Knowledge engine, educational panels, search |
| 10 | Advanced exploration, optimization, deployment |

---

## Data Attribution

- **National boundary & State boundaries**: Natural Earth 1:50m/1:10m admin — Public Domain. <https://naturalearthdata.com>
- **River centerlines**: Natural Earth 1:10m rivers — Public Domain.

No geographic data is fabricated. Coverage is limited to what the above sources provide.
