"""
BHARAT 3D — Geography endpoints.

All endpoints return GeoJSON in WGS84 (EPSG:4326).
Coordinate order: [longitude, latitude].

When a dataset is unavailable, the endpoint returns HTTP 503 with a
machine-readable `unavailable_reason` field — not fabricated data.
"""
from __future__ import annotations

from fastapi import APIRouter, HTTPException
from fastapi.responses import JSONResponse

from app.geospatial.loaders import get_dataset
from app.geospatial.coordinates import india_camera_spherical

router = APIRouter(prefix="/geography")


def _require_dataset(key: str) -> JSONResponse:
    """
    Load a dataset and return a JSONResponse.
    Raises HTTP 503 if the dataset is not yet available.
    """
    result = get_dataset(key)
    if not result.available:
        raise HTTPException(
            status_code=503,
            detail={
                "available": False,
                "reason": result.unavailable_reason,
                "hint": "Run scripts/download_geo_data.py to download geographic data.",
            },
        )
    # Return the raw GeoJSON data with provenance metadata attached
    payload = result.data or {}
    # Attach metadata as a top-level key (non-standard extension, documented)
    payload["_bharat3d_metadata"] = (
        result.metadata.model_dump() if result.metadata else None
    )
    return JSONResponse(content=payload)


@router.get(
    "/india",
    summary="India national boundary",
    tags=["Geography"],
    responses={503: {"description": "Dataset not yet available on disk"}},
)
async def india_outline() -> JSONResponse:
    """
    National boundary of India as a GeoJSON FeatureCollection.
    Source: Natural Earth 1:50m admin-0 (public domain).
    CRS: EPSG:4326, coordinate order [longitude, latitude].
    """
    return _require_dataset("india_outline")


@router.get(
    "/states",
    summary="India states and union territories",
    tags=["Geography"],
)
async def india_states() -> JSONResponse:
    """
    State and union territory boundaries (36 features).
    Source: Natural Earth 1:10m admin-1 (public domain).
    """
    return _require_dataset("india_states")


@router.get(
    "/rivers",
    summary="India river centerlines",
    tags=["Geography"],
)
async def india_rivers() -> JSONResponse:
    """
    Major river centerlines for the Indian subcontinent region.
    Source: Natural Earth 1:10m rivers (public domain).
    """
    return _require_dataset("india_rivers")


@router.get(
    "/camera/india",
    summary="Camera target for India",
    tags=["Geography"],
)
async def india_camera_target() -> dict:
    """
    Returns the spherical camera coordinates (phi, theta, radius)
    needed to focus the Three.js globe camera on India's geographic center.
    Coordinates are derived analytically from EPSG:4326, not hardcoded.
    """
    return india_camera_spherical(radius=2.8)
