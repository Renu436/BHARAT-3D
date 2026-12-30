"""Tests for GeoJSON validation utilities."""
from __future__ import annotations

import pytest
from app.geospatial.validation import (
    validate_geometry,
    validate_feature,
    validate_feature_collection,
    ValidationError,
)


# ── Valid geometries ──────────────────────────────────────────────────────

def test_valid_polygon() -> None:
    geom = {
        "type": "Polygon",
        "coordinates": [
            [[68.0, 8.0], [97.0, 8.0], [97.0, 37.0], [68.0, 37.0], [68.0, 8.0]]
        ],
    }
    validate_geometry(geom)  # must not raise


def test_valid_multipolygon() -> None:
    ring = [[68.0, 8.0], [97.0, 8.0], [97.0, 37.0], [68.0, 37.0], [68.0, 8.0]]
    geom = {"type": "MultiPolygon", "coordinates": [[ring]]}
    validate_geometry(geom)  # must not raise


def test_valid_linestring() -> None:
    geom = {"type": "LineString", "coordinates": [[80.0, 25.0], [82.0, 27.0]]}
    validate_geometry(geom)  # must not raise


def test_valid_point() -> None:
    geom = {"type": "Point", "coordinates": [77.2, 28.6]}
    validate_geometry(geom)  # must not raise


# ── Invalid coordinates ───────────────────────────────────────────────────

def test_longitude_out_of_range() -> None:
    geom = {
        "type": "Polygon",
        "coordinates": [
            [[200.0, 8.0], [97.0, 8.0], [97.0, 37.0], [200.0, 8.0]]
        ],
    }
    with pytest.raises(ValidationError, match="longitude"):
        validate_geometry(geom)


def test_latitude_out_of_range() -> None:
    geom = {
        "type": "Point",
        "coordinates": [77.2, 95.0],
    }
    with pytest.raises(ValidationError, match="latitude"):
        validate_geometry(geom)


def test_unknown_geometry_type() -> None:
    geom = {"type": "Hexagon", "coordinates": []}
    with pytest.raises(ValidationError, match="unknown geometry type"):
        validate_geometry(geom)


def test_linestring_too_short() -> None:
    geom = {"type": "LineString", "coordinates": [[80.0, 25.0]]}
    with pytest.raises(ValidationError, match="at least 2"):
        validate_geometry(geom)


def test_polygon_ring_too_short() -> None:
    geom = {
        "type": "Polygon",
        "coordinates": [[[80.0, 25.0], [82.0, 27.0], [80.0, 25.0]]],
    }
    with pytest.raises(ValidationError, match="at least 4"):
        validate_geometry(geom)


# ── Feature validation ────────────────────────────────────────────────────

def test_valid_feature() -> None:
    feature = {
        "type": "Feature",
        "geometry": {
            "type": "Point",
            "coordinates": [77.2, 28.6],
        },
        "properties": {"name": "Delhi"},
    }
    errors = validate_feature(feature)
    assert errors == []


def test_feature_null_geometry() -> None:
    feature = {"type": "Feature", "geometry": None, "properties": {}}
    errors = validate_feature(feature)
    assert len(errors) > 0


def test_feature_wrong_type() -> None:
    feature = {"type": "NotAFeature", "geometry": None, "properties": {}}
    errors = validate_feature(feature)
    assert any("type must be 'Feature'" in e for e in errors)


# ── FeatureCollection ─────────────────────────────────────────────────────

def test_valid_feature_collection() -> None:
    fc = {
        "type": "FeatureCollection",
        "features": [
            {
                "type": "Feature",
                "geometry": {"type": "Point", "coordinates": [77.2, 28.6]},
                "properties": {},
            }
        ],
    }
    result = validate_feature_collection(fc)
    assert result["valid"] is True
    assert result["feature_count"] == 1
    assert result["error_count"] == 0


def test_feature_collection_wrong_root_type() -> None:
    fc = {"type": "Feature", "features": []}
    result = validate_feature_collection(fc)
    assert result["valid"] is False


def test_feature_collection_mixed_validity() -> None:
    fc = {
        "type": "FeatureCollection",
        "features": [
            {
                "type": "Feature",
                "geometry": {"type": "Point", "coordinates": [77.2, 28.6]},
                "properties": {},
            },
            {
                "type": "Feature",
                "geometry": {"type": "Point", "coordinates": [999.0, 28.6]},
                "properties": {},
            },
        ],
    }
    result = validate_feature_collection(fc)
    assert result["valid"] is False
    assert result["error_count"] >= 1
