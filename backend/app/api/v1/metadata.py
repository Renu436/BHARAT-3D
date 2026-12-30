"""BHARAT 3D — Metadata endpoint."""
from __future__ import annotations

from fastapi import APIRouter
from app.schemas.geography import MetadataResponse
from app.core.config import settings
from app.geospatial.loaders import dataset_availability

router = APIRouter()


@router.get(
    "/metadata",
    response_model=MetadataResponse,
    summary="Application and geographic layer metadata",
    tags=["System"],
)
async def get_metadata() -> MetadataResponse:
    """
    Returns application metadata, canonical CRS, and availability
    status for all registered geographic layers.
    """
    availability = dataset_availability()
    return MetadataResponse(
        app_name=settings.app_name,
        version=settings.app_version,
        canonical_crs=settings.canonical_crs,
        coordinate_order="[longitude, latitude]",
        available_layers=list(availability.keys()),
        data_status=availability,
    )
