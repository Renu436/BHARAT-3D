"""Tests for coordinate transformation utilities."""
from __future__ import annotations

import math
import pytest
from app.geospatial.coordinates import (
    lng_lat_to_sphere,
    india_camera_spherical,
    haversine_km,
    bearing_between,
)


# ── lng_lat_to_sphere ─────────────────────────────────────────────────────

def test_north_pole_maps_to_positive_y() -> None:
    pt = lng_lat_to_sphere(0.0, 90.0)
    assert math.isclose(pt.y, 1.0, abs_tol=1e-9)
    assert math.isclose(pt.x, 0.0, abs_tol=1e-9)
    assert math.isclose(pt.z, 0.0, abs_tol=1e-9)


def test_south_pole_maps_to_negative_y() -> None:
    pt = lng_lat_to_sphere(0.0, -90.0)
    assert math.isclose(pt.y, -1.0, abs_tol=1e-9)


def test_unit_sphere_radius() -> None:
    """Every point on the unit sphere should be distance 1.0 from origin."""
    for lng in [-180, -90, 0, 90, 180]:
        for lat in [-90, -45, 0, 45, 90]:
            pt = lng_lat_to_sphere(float(lng), float(lat), 1.0)
            r = math.sqrt(pt.x**2 + pt.y**2 + pt.z**2)
            assert math.isclose(r, 1.0, abs_tol=1e-9), (
                f"lng={lng}, lat={lat}: r={r}"
            )


def test_custom_radius() -> None:
    pt = lng_lat_to_sphere(0.0, 0.0, radius=2.5)
    r = math.sqrt(pt.x**2 + pt.y**2 + pt.z**2)
    assert math.isclose(r, 2.5, abs_tol=1e-9)


def test_invalid_longitude_raises() -> None:
    with pytest.raises(ValueError, match="Longitude"):
        lng_lat_to_sphere(181.0, 0.0)


def test_invalid_latitude_raises() -> None:
    with pytest.raises(ValueError, match="Latitude"):
        lng_lat_to_sphere(0.0, 91.0)


def test_india_center_is_on_sphere() -> None:
    """India's center (82.5°E, 22.5°N) must land on unit sphere."""
    pt = lng_lat_to_sphere(82.5, 22.5, 1.0)
    r = math.sqrt(pt.x**2 + pt.y**2 + pt.z**2)
    assert math.isclose(r, 1.0, abs_tol=1e-9)


# ── india_camera_spherical ────────────────────────────────────────────────

def test_india_camera_has_required_keys() -> None:
    result = india_camera_spherical()
    for key in ("phi", "theta", "radius", "lng", "lat", "crs"):
        assert key in result


def test_india_camera_crs() -> None:
    result = india_camera_spherical()
    assert result["crs"] == "EPSG:4326"


def test_india_camera_phi_range() -> None:
    """Phi (colatitude) for India's latitude should be between 0 and π."""
    result = india_camera_spherical()
    assert 0.0 < result["phi"] < math.pi


def test_india_camera_radius() -> None:
    result = india_camera_spherical(radius=3.5)
    assert result["radius"] == 3.5


# ── haversine_km ──────────────────────────────────────────────────────────

def test_haversine_same_point_is_zero() -> None:
    assert haversine_km(77.0, 28.0, 77.0, 28.0) == 0.0


def test_haversine_delhi_mumbai() -> None:
    # Delhi: 77.2°E, 28.6°N  |  Mumbai: 72.8°E, 19.1°N
    dist = haversine_km(77.2, 28.6, 72.8, 19.1)
    # Actual great-circle distance ≈ 1148 km
    assert 1050 < dist < 1250


def test_haversine_equatorial_degree() -> None:
    # 1 degree of longitude at the equator ≈ 111.19 km
    dist = haversine_km(0.0, 0.0, 1.0, 0.0)
    assert math.isclose(dist, 111.19, abs_tol=1.0)


# ── bearing_between ───────────────────────────────────────────────────────

def test_bearing_north_is_zero() -> None:
    b = bearing_between(77.0, 28.0, 77.0, 29.0)
    assert math.isclose(b, 0.0, abs_tol=0.01)


def test_bearing_east_is_90() -> None:
    b = bearing_between(77.0, 0.0, 78.0, 0.0)
    assert math.isclose(b, 90.0, abs_tol=0.1)
