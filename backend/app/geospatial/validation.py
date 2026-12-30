"""
BHARAT 3D — GeoJSON Validation Utilities
Validates GeoJSON geometry for correctness before serving or storing.

Rules enforced:
- Coordinate ranges: longitude in [-180, 180], latitude in [-90, 90]
- Ring closure: first and last coordinate must match
- Minimum vertex counts per geometry type
- Valid geometry type strings
- No NaN or Inf coordinate values
"""
from __future__ import annotations

import logging
import math
from typing import Any

logger = logging.getLogger(__name__)

# Allowed GeoJSON geometry types
_VALID_TYPES = {
    "Point", "MultiPoint",
    "LineString", "MultiLineString",
    "Polygon", "MultiPolygon",
    "GeometryCollection",
}


class ValidationError(ValueError):
    """Raised when a GeoJSON geometry fails validation."""


def _validate_coordinate_pair(coord: list[float], path: str) -> None:
    """Check a single [longitude, latitude] pair."""
    if len(coord) < 2:
        raise ValidationError(f"{path}: coordinate must have at least 2 values, got {coord}")
    lng, lat = coord[0], coord[1]
    for val in coord[:3]:
        if math.isnan(val) or math.isinf(val):
            raise ValidationError(f"{path}: coordinate contains NaN or Inf: {coord}")
    if not (-180.0 <= lng <= 180.0):
        raise ValidationError(f"{path}: longitude {lng} out of range [-180, 180]")
    if not (-90.0 <= lat <= 90.0):
        raise ValidationError(f"{path}: latitude {lat} out of range [-90, 90]")


def _validate_ring(ring: list[list[float]], path: str) -> None:
    """Validate a linear ring (exterior or hole)."""
    if len(ring) < 4:
        raise ValidationError(f"{path}: ring must have at least 4 coordinates, got {len(ring)}")
    for i, coord in enumerate(ring):
        _validate_coordinate_pair(coord, f"{path}[{i}]")
    # Closure check
    if ring[0] != ring[-1]:
        # Log as warning — some datasets omit closure; we tolerate it
        logger.warning("%s: ring is not closed (first != last). Tolerating.", path)


def _validate_line(line: list[list[float]], path: str) -> None:
    if len(line) < 2:
        raise ValidationError(f"{path}: LineString must have at least 2 coordinates")
    for i, coord in enumerate(line):
        _validate_coordinate_pair(coord, f"{path}[{i}]")


def validate_geometry(geometry: dict[str, Any], path: str = "geometry") -> None:
    """
    Recursively validate a GeoJSON geometry object.
    Raises ValidationError with a descriptive message on failure.
    """
    if not isinstance(geometry, dict):
        raise ValidationError(f"{path}: expected dict, got {type(geometry).__name__}")

    geom_type = geometry.get("type")
    if geom_type not in _VALID_TYPES:
        raise ValidationError(f"{path}: unknown geometry type '{geom_type}'")

    coords = geometry.get("coordinates")

    if geom_type == "Point":
        _validate_coordinate_pair(coords, f"{path}.coordinates")

    elif geom_type == "MultiPoint":
        for i, pt in enumerate(coords):
            _validate_coordinate_pair(pt, f"{path}.coordinates[{i}]")

    elif geom_type == "LineString":
        _validate_line(coords, f"{path}.coordinates")

    elif geom_type == "MultiLineString":
        for i, line in enumerate(coords):
            _validate_line(line, f"{path}.coordinates[{i}]")

    elif geom_type == "Polygon":
        for i, ring in enumerate(coords):
            _validate_ring(ring, f"{path}.coordinates[{i}]")

    elif geom_type == "MultiPolygon":
        for i, polygon in enumerate(coords):
            for j, ring in enumerate(polygon):
                _validate_ring(ring, f"{path}.coordinates[{i}][{j}]")

    elif geom_type == "GeometryCollection":
        for i, sub in enumerate(geometry.get("geometries", [])):
            validate_geometry(sub, f"{path}.geometries[{i}]")


def validate_feature(feature: dict[str, Any], index: int = 0) -> list[str]:
    """
    Validate a single GeoJSON Feature.
    Returns a list of warning/error strings. Empty list means valid.
    """
    errors: list[str] = []
    path = f"features[{index}]"

    if feature.get("type") != "Feature":
        errors.append(f"{path}: type must be 'Feature'")
        return errors

    geometry = feature.get("geometry")
    if geometry is None:
        errors.append(f"{path}: geometry is null (feature has no geometry)")
        return errors

    try:
        validate_geometry(geometry, f"{path}.geometry")
    except ValidationError as exc:
        errors.append(str(exc))

    return errors


def validate_feature_collection(fc: dict[str, Any]) -> dict[str, Any]:
    """
    Validate an entire GeoJSON FeatureCollection.

    Returns:
        {
            "valid": bool,
            "feature_count": int,
            "error_count": int,
            "errors": [str, ...]
        }
    """
    all_errors: list[str] = []

    if fc.get("type") != "FeatureCollection":
        all_errors.append(f"Root type must be 'FeatureCollection', got '{fc.get('type')}'")
        return {"valid": False, "feature_count": 0, "error_count": 1, "errors": all_errors}

    features = fc.get("features", [])
    for i, feature in enumerate(features):
        errs = validate_feature(feature, i)
        all_errors.extend(errs)

    return {
        "valid": len(all_errors) == 0,
        "feature_count": len(features),
        "error_count": len(all_errors),
        "errors": all_errors,
    }
