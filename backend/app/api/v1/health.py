"""BHARAT 3D — Health endpoint."""
from __future__ import annotations

from fastapi import APIRouter
from app.schemas.geography import HealthResponse
from app.core.config import settings

router = APIRouter()


@router.get(
    "/health",
    response_model=HealthResponse,
    summary="Service health probe",
    tags=["System"],
)
async def health_check() -> HealthResponse:
    """Returns service status, name and version."""
    return HealthResponse(
        status="ok",
        service=settings.app_name,
        version=settings.app_version,
        environment=settings.env,
    )
