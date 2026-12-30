"""Tests for the /api/v1/health endpoint."""
from __future__ import annotations

import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_health_returns_200() -> None:
    response = client.get("/api/v1/health")
    assert response.status_code == 200


def test_health_response_shape() -> None:
    data = client.get("/api/v1/health").json()
    assert data["status"] == "ok"
    assert "service" in data
    assert "version" in data
    assert "environment" in data


def test_health_service_name() -> None:
    data = client.get("/api/v1/health").json()
    assert data["service"] == "BHARAT 3D"
