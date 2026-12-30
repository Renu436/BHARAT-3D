"""
BHARAT 3D — FastAPI Backend
Phase 1: Health check + GeoJSON geography endpoints.
"""
from __future__ import annotations

import json
import logging
from pathlib import Path
from typing import Any

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

# ─── Logging ─────────────────────────────────────────────────────────────
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s  %(levelname)-8s  %(name)s  %(message)s",
)
logger = logging.getLogger("bharat3d")

# ─── App ─────────────────────────────────────────────────────────────────
app = FastAPI(
    title="BHARAT 3D API",
    description="Backend for the BHARAT 3D — Living Digital India platform.",
    version="1.0.0",
    docs_url="/api/docs",
    redoc_url="/api/redoc",
    openapi_url="/api/openapi.json",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── Data paths ───────────────────────────────────────────────────────────
DATA_DIR = Path(__file__).parent.parent / "data" / "geo"


def _load_geojson(filename: str) -> dict[str, Any]:
    """Load a GeoJSON file from the data directory. Raises 404 if missing."""
    path = DATA_DIR / filename
    if not path.exists():
        logger.warning("GeoJSON file not found: %s", path)
        raise HTTPException(
            status_code=404,
            detail=f"Geographic dataset '{filename}' not yet available. "
                   "Run scripts/download_geo_data.py to populate.",
        )
    with path.open("r", encoding="utf-8") as fh:
        return json.load(fh)


# ─── Routes ───────────────────────────────────────────────────────────────

@app.get("/health", tags=["System"])
async def health_check() -> dict[str, str]:
    """Service health probe."""
    return {"status": "ok", "service": "bharat3d-api", "version": "1.0.0"}


@app.get("/api/v1/geography/outline", tags=["Geography"])
async def india_outline() -> JSONResponse:
    """
    National boundary of India as a GeoJSON FeatureCollection.
    Source: Natural Earth 1:10m admin-0 countries (public domain).
    """
    data = _load_geojson("india_outline.geojson")
    return JSONResponse(content=data)


@app.get("/api/v1/geography/states", tags=["Geography"])
async def india_states() -> JSONResponse:
    """
    State and union territory boundaries of India as a GeoJSON FeatureCollection.
    Source: Natural Earth / Datameet India Maps (ODbL).
    """
    data = _load_geojson("india_states.geojson")
    return JSONResponse(content=data)


@app.get("/api/v1/geography/districts", tags=["Geography"])
async def india_districts() -> JSONResponse:
    """
    District boundaries (where available).
    Source: Datameet India Maps (ODbL).
    """
    data = _load_geojson("india_districts.geojson")
    return JSONResponse(content=data)


@app.get("/api/v1/geography/rivers", tags=["Geography"])
async def india_rivers() -> JSONResponse:
    """
    Major river linestrings.
    Source: Natural Earth 1:10m rivers (public domain).
    """
    data = _load_geojson("india_rivers.geojson")
    return JSONResponse(content=data)
