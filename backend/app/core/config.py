"""
BHARAT 3D — Application Configuration
Reads settings from environment variables or .env file.
All geographic CRS defaults are documented here.
"""
from __future__ import annotations

from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict


# Project root is two levels above this file: backend/app/core/ → project root
_PROJECT_ROOT = Path(__file__).parent.parent.parent.parent


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=str(_PROJECT_ROOT / ".env"),
        env_file_encoding="utf-8",
        env_prefix="BHARAT3D_",
        case_sensitive=False,
        extra="ignore",
    )

    # ── Application ────────────────────────────────────────────────────
    app_name: str = "BHARAT 3D"
    app_version: str = "1.0.0"
    env: str = "development"
    log_level: str = "INFO"

    # ── API ────────────────────────────────────────────────────────────
    api_host: str = "127.0.0.1"
    api_port: int = 8000
    cors_origins: list[str] = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ]

    # ── Geographic data ────────────────────────────────────────────────
    # Canonical CRS for all geographic data served by this API.
    # WGS84 geographic coordinate system: longitude in [-180, 180],
    # latitude in [-90, 90]. Coordinate order: [longitude, latitude].
    canonical_crs: str = "EPSG:4326"

    # Data directories
    data_dir: Path = _PROJECT_ROOT / "data"
    geo_data_dir: Path = _PROJECT_ROOT / "data" / "geo"
    raw_data_dir: Path = _PROJECT_ROOT / "data" / "raw"
    processed_data_dir: Path = _PROJECT_ROOT / "data" / "processed"

    # ── Future infrastructure (Phase 2+) ──────────────────────────────
    # Uncomment when introducing PostgreSQL/PostGIS.
    # database_url: str = "postgresql+psycopg://user:pass@localhost:5432/bharat3d"
    # redis_url: str = "redis://localhost:6379/0"


# Singleton — import this throughout the app
settings = Settings()
