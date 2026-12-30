"""Tests for the /api/v1/metadata endpoint."""
from __future__ import annotations

from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_metadata_returns_200() -> None:
    response = client.get("/api/v1/metadata")
    assert response.status_code == 200


def test_metadata_crs() -> None:
    data = client.get("/api/v1/metadata").json()
    assert data["canonical_crs"] == "EPSG:4326"
    assert data["coordinate_order"] == "[longitude, latitude]"


def test_metadata_layers_present() -> None:
    data = client.get("/api/v1/metadata").json()
    layers = data["available_layers"]
    assert "india_outline" in layers
    assert "india_states" in layers
    assert "india_rivers" in layers


def test_metadata_data_status_is_dict() -> None:
    data = client.get("/api/v1/metadata").json()
    assert isinstance(data["data_status"], dict)
    # All values should be booleans
    for key, value in data["data_status"].items():
        assert isinstance(value, bool), f"data_status[{key!r}] is not bool"
