"""
BHARAT 3D — Geographic Data Loaders

Loads GeoJSON datasets from disk, validates them, and attaches
provenance metadata before they are served via the API.

Data lifecycle:
  raw source file (data/geo/) → load → validate → enrich metadata → serve

All datasets are sourced from public-domain or open-license providers.
No geographic data is fabricated or invented.
"""
from __future__ import annotations

import json
import logging
from functools import lru_cache
from pathlib import Path
from typing import Any

from app.geospatial.validation import validate_feature_collection
from app.schemas.geography import DatasetMetadata, GeoJSONResponse
from app.core.config import settings

logger = logging.getLogger(__name__)


# ── Dataset registry ──────────────────────────────────────────────────────
# Every geographic layer served by the API must have an entry here with
# a documented source, publisher and license.

DATASET_REGISTRY: dict[str, DatasetMetadata] = {
    "india_outline": DatasetMetadata(
        name="India National Boundary",
        publisher="Natural Earth",
        source_url="https://www.naturalearthdata.com/downloads/50m-cultural-vectors/",
        license="Public Domain — https://www.naturalearthdata.com/about/terms-of-use/",
        crs="EPSG:4326",
        coordinate_order="[longitude, latitude]",
        scale="1:50,000,000",
        processing_notes=(
            "Filtered from ne_50m_admin_0_countries.geojson by ADMIN == 'India'. "
            "No geometry simplification applied."
        ),
    ),
    "india_states": DatasetMetadata(
        name="India States and Union Territories",
        publisher="Natural Earth",
        source_url="https://www.naturalearthdata.com/downloads/10m-cultural-vectors/",
        license="Public Domain — https://www.naturalearthdata.com/about/terms-of-use/",
        crs="EPSG:4326",
        coordinate_order="[longitude, latitude]",
        scale="1:10,000,000",
        processing_notes=(
            "Filtered from ne_10m_admin_1_states_provinces.geojson by "
            "admin == 'India' or sovereignt == 'India'. "
            "36 features (28 states + 8 union territories). "
            "No geometry simplification applied."
        ),
    ),
    "india_rivers": DatasetMetadata(
        name="India River Centerlines",
        publisher="Natural Earth",
        source_url="https://www.naturalearthdata.com/downloads/10m-physical-vectors/",
        license="Public Domain — https://www.naturalearthdata.com/about/terms-of-use/",
        crs="EPSG:4326",
        coordinate_order="[longitude, latitude]",
        scale="1:10,000,000",
        processing_notes=(
            "Filtered from ne_10m_rivers_lake_centerlines.geojson by bounding box "
            "[65°E–98°E, 6°N–38°N] covering India and immediate surroundings. "
            "102 river centerline features."
        ),
    ),
}


def _geo_path(filename: str) -> Path:
    return settings.geo_data_dir / filename


def _load_and_validate(key: str) -> GeoJSONResponse:
    """
    Load, validate and wrap a dataset identified by its registry key.
    Returns a GeoJSONResponse indicating availability and provenance.
    """
    metadata = DATASET_REGISTRY.get(key)
    filename = f"{key}.geojson"
    path = _geo_path(filename)

    if not path.exists():
        logger.warning("Dataset not found on disk: %s", path)
        return GeoJSONResponse(
            available=False,
            metadata=metadata,
            unavailable_reason=(
                f"Dataset file '{filename}' not found. "
                "Run scripts/download_geo_data.py to populate."
            ),
        )

    try:
        with path.open("r", encoding="utf-8") as fh:
            raw: dict[str, Any] = json.load(fh)
    except (json.JSONDecodeError, OSError) as exc:
        logger.error("Failed to load %s: %s", path, exc)
        return GeoJSONResponse(
            available=False,
            metadata=metadata,
            unavailable_reason=f"Dataset file could not be parsed: {exc}",
        )

    result = validate_feature_collection(raw)
    if not result["valid"]:
        logger.warning(
            "Dataset %s has %d validation error(s): %s",
            key, result["error_count"], result["errors"][:3],
        )
        # We still serve it but log the issues; validation errors are non-fatal
        # for established public-domain datasets with minor topology issues.

    logger.info(
        "Loaded dataset '%s': %d features, %d validation error(s)",
        key, result["feature_count"], result["error_count"],
    )

    return GeoJSONResponse(
        available=True,
        crs="EPSG:4326",
        metadata=metadata,
        data=raw,
    )


# Cache loaded datasets in memory to avoid re-reading disk on every request.
# In Phase 2+, this can be replaced by a Redis cache or PostGIS query.
@lru_cache(maxsize=16)
def get_dataset(key: str) -> GeoJSONResponse:
    return _load_and_validate(key)


def dataset_availability() -> dict[str, bool]:
    """Return a dict of {dataset_key: file_exists} for all registered datasets."""
    return {
        key: _geo_path(f"{key}.geojson").exists()
        for key in DATASET_REGISTRY
    }
