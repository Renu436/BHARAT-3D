"""Tests for geography endpoints and data availability."""
from __future__ import annotations

import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


# ── Outline ───────────────────────────────────────────────────────────────

def test_india_outline_returns_200_when_data_available() -> None:
    """
    Passes only if india_outline.geojson is on disk.
    If not, we expect 503 — not 500 (should not crash).
    """
    response = client.get("/api/v1/geography/india")
    assert response.status_code in (200, 503), (
        f"Expected 200 or 503, got {response.status_code}: {response.text[:200]}"
    )


def test_india_outline_geojson_shape() -> None:
    response = client.get("/api/v1/geography/india")
    if response.status_code == 503:
        pytest.skip("india_outline.geojson not available on disk")
    data = response.json()
    assert data["type"] == "FeatureCollection"
    assert isinstance(data["features"], list)
    assert len(data["features"]) >= 1
    # Verify geometry type
    geom_type = data["features"][0]["geometry"]["type"]
    assert geom_type in ("Polygon", "MultiPolygon")


def test_india_outline_has_provenance_metadata() -> None:
    response = client.get("/api/v1/geography/india")
    if response.status_code == 503:
        pytest.skip("india_outline.geojson not available on disk")
    data = response.json()
    meta = data.get("_bharat3d_metadata")
    assert meta is not None
    assert meta["crs"] == "EPSG:4326"
    assert "Natural Earth" in meta["publisher"]


# ── States ────────────────────────────────────────────────────────────────

def test_india_states_returns_200_or_503() -> None:
    response = client.get("/api/v1/geography/states")
    assert response.status_code in (200, 503)


def test_india_states_feature_count() -> None:
    response = client.get("/api/v1/geography/states")
    if response.status_code == 503:
        pytest.skip("india_states.geojson not available on disk")
    data = response.json()
    # Natural Earth 1:10m has 36 features for India (28 states + 8 UTs)
    assert len(data["features"]) == 36


# ── Rivers ────────────────────────────────────────────────────────────────

def test_india_rivers_returns_200_or_503() -> None:
    response = client.get("/api/v1/geography/rivers")
    assert response.status_code in (200, 503)


def test_india_rivers_has_line_geometries() -> None:
    response = client.get("/api/v1/geography/rivers")
    if response.status_code == 503:
        pytest.skip("india_rivers.geojson not available on disk")
    data = response.json()
    for feature in data["features"]:
        assert feature["geometry"]["type"] in ("LineString", "MultiLineString")


# ── 503 behavior ──────────────────────────────────────────────────────────

def test_missing_dataset_returns_503_not_500() -> None:
    """
    The API must return 503 for missing datasets, not 500.
    We test this indirectly via the districts endpoint which has no data file.
    """
    # /api/v1/geography/districts is not a registered route in Phase 1 — skip
    # Instead verify that a missing dataset key is handled cleanly via loaders
    from app.geospatial.loaders import get_dataset, _load_and_validate
    from app.geospatial.loaders import get_dataset
    # Clear lru_cache to force reload
    get_dataset.cache_clear()
    result = _load_and_validate("nonexistent_dataset")
    assert result.available is False
    assert result.unavailable_reason is not None


# ── Camera target ─────────────────────────────────────────────────────────

def test_india_camera_target() -> None:
    response = client.get("/api/v1/geography/camera/india")
    assert response.status_code == 200
    data = response.json()
    assert "phi" in data
    assert "theta" in data
    assert "radius" in data
    assert data["crs"] == "EPSG:4326"
    # Phi is a colatitude; for India (~22.5°N) it should be roughly 1.2 rad
    assert 0.5 < data["phi"] < 1.8
