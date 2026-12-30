"""
BHARAT 3D — Pydantic schemas for geography API responses.
All coordinates are in WGS84 (EPSG:4326): [longitude, latitude].
"""
from __future__ import annotations

from typing import Any, Literal
from pydantic import BaseModel, Field


class DatasetMetadata(BaseModel):
    """Provenance record attached to every geographic dataset response."""
    name: str
    publisher: str
    source_url: str
    license: str
    crs: str = "EPSG:4326"
    coordinate_order: str = "[longitude, latitude]"
    scale: str | None = None
    download_date: str | None = None
    processing_notes: str | None = None


class GeoJSONResponse(BaseModel):
    """
    Wraps a raw GeoJSON FeatureCollection with provenance metadata
    and an explicit data-availability flag.
    """
    available: bool
    crs: str = "EPSG:4326"
    metadata: DatasetMetadata | None = None
    data: dict[str, Any] | None = None
    unavailable_reason: str | None = None


class HealthResponse(BaseModel):
    status: Literal["ok", "degraded", "error"]
    service: str
    version: str
    environment: str


class MetadataResponse(BaseModel):
    app_name: str
    version: str
    canonical_crs: str
    coordinate_order: str
    available_layers: list[str]
    data_status: dict[str, bool]


class RegionSummary(BaseModel):
    id: str
    name: str
    type: str = Field(description="state | union_territory | region")
    available: bool
    source: str | None = None
