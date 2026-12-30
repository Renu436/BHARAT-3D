"""
BHARAT 3D — FastAPI Application Entry Point

Run with:
    cd backend
    ../.venv/bin/uvicorn app.main:app --reload --port 8000

API documentation:
    http://localhost:8000/docs
"""
from __future__ import annotations

import logging

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.api.v1 import health, metadata, geography

# ── Logging ───────────────────────────────────────────────────────────────
logging.basicConfig(
    level=getattr(logging, settings.log_level.upper(), logging.INFO),
    format="%(asctime)s  %(levelname)-8s  %(name)s  %(message)s",
)
logger = logging.getLogger("bharat3d")

# ── Application ───────────────────────────────────────────────────────────
app = FastAPI(
    title=settings.app_name,
    description=(
        "BHARAT 3D — The Living Digital India\n\n"
        "Geography-first interactive 3D exploration platform for India.\n\n"
        "All geographic data is sourced from public-domain datasets with "
        "documented provenance. No geographic information is fabricated."
    ),
    version=settings.app_version,
    docs_url="/docs",
    redoc_url="/redoc",
    openapi_url="/openapi.json",
)

# ── CORS ──────────────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["GET", "OPTIONS"],
    allow_headers=["*"],
)

# ── Routers ───────────────────────────────────────────────────────────────
app.include_router(health.router,     prefix="/api/v1")
app.include_router(metadata.router,   prefix="/api/v1")
app.include_router(geography.router,  prefix="/api/v1")

logger.info("BHARAT 3D API started — version %s, env=%s", settings.app_version, settings.env)
