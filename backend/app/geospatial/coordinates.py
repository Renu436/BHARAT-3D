"""
BHARAT 3D — Coordinate Transformation Utilities

Canonical CRS: WGS84 / EPSG:4326
  Coordinate order: [longitude, latitude]
  Longitude: -180 to +180 degrees (east positive)
  Latitude:  -90  to +90  degrees (north positive)

Three.js sphere convention used by this project:
  Sphere of radius R centred at origin.
  X axis points toward (lng=0°, lat=0°) — Atlantic equator
  Y axis points toward (lng=any, lat=90°N) — North Pole
  Z axis points toward (lng=90°E, lat=0°) — Indian Ocean equator

  x = -R · sin(φ) · cos(θ)   [φ = colatitude, θ = adjusted longitude]
  y =  R · cos(φ)
  z =  R · sin(φ) · sin(θ)

  where:
    φ = (90 - lat_deg) · π/180   [colatitude in radians]
    θ = (lng_deg + 180) · π/180  [adjusted longitude in radians]

The negative X sign aligns the Three.js scene so that India appears on
the near side when the camera looks toward +Z.

India's approximate geographic center:
  Latitude:  22.5°N
  Longitude: 82.5°E
"""
from __future__ import annotations

import math
from typing import NamedTuple


class CartesianPoint(NamedTuple):
    x: float
    y: float
    z: float


# India approximate geographic center (used for camera targeting)
INDIA_CENTER_LNG: float = 82.5
INDIA_CENTER_LAT: float = 22.5


def lng_lat_to_sphere(
    lng_deg: float,
    lat_deg: float,
    radius: float = 1.0,
) -> CartesianPoint:
    """
    Convert WGS84 geographic coordinates to a Cartesian point on a sphere.

    Args:
        lng_deg: Longitude in decimal degrees, east positive [-180, 180].
        lat_deg: Latitude in decimal degrees, north positive [-90, 90].
        radius:  Sphere radius (default 1.0 for unit sphere).

    Returns:
        CartesianPoint(x, y, z) in the Three.js sphere coordinate system.

    Raises:
        ValueError: if coordinates are out of valid WGS84 range.
    """
    if not (-180.0 <= lng_deg <= 180.0):
        raise ValueError(f"Longitude {lng_deg} out of range [-180, 180]")
    if not (-90.0 <= lat_deg <= 90.0):
        raise ValueError(f"Latitude {lat_deg} out of range [-90, 90]")

    phi   = (90.0 - lat_deg)  * (math.pi / 180.0)  # colatitude
    theta = (lng_deg + 180.0) * (math.pi / 180.0)  # adjusted longitude

    x = -radius * math.sin(phi) * math.cos(theta)
    y =  radius * math.cos(phi)
    z =  radius * math.sin(phi) * math.sin(theta)

    return CartesianPoint(x, y, z)


def india_camera_spherical(radius: float = 2.8) -> dict[str, float]:
    """
    Return spherical coordinates (phi, theta, radius) for a camera
    pointed at India's geographic center from a given orbital distance.

    Returns a dict compatible with Three.js spherical camera positioning.
    """
    center = lng_lat_to_sphere(INDIA_CENTER_LNG, INDIA_CENTER_LAT, 1.0)

    # Convert Cartesian back to spherical angles
    # (we need phi/theta for the camera orbit controller)
    r = math.sqrt(center.x**2 + center.y**2 + center.z**2)
    phi   = math.acos(max(-1.0, min(1.0, center.y / r)))
    theta = math.atan2(center.z, center.x)

    return {
        "phi": phi,
        "theta": theta,
        "radius": radius,
        "lng": INDIA_CENTER_LNG,
        "lat": INDIA_CENTER_LAT,
        "crs": "EPSG:4326",
    }


def bearing_between(
    lng1: float, lat1: float,
    lng2: float, lat2: float,
) -> float:
    """
    Calculate the initial bearing (degrees, clockwise from north)
    from point 1 to point 2 on the WGS84 ellipsoid.
    """
    lat1_r = math.radians(lat1)
    lat2_r = math.radians(lat2)
    d_lng_r = math.radians(lng2 - lng1)

    x = math.sin(d_lng_r) * math.cos(lat2_r)
    y = (math.cos(lat1_r) * math.sin(lat2_r)
         - math.sin(lat1_r) * math.cos(lat2_r) * math.cos(d_lng_r))

    return (math.degrees(math.atan2(x, y)) + 360) % 360


def haversine_km(
    lng1: float, lat1: float,
    lng2: float, lat2: float,
) -> float:
    """Great-circle distance in kilometres between two WGS84 points."""
    R = 6371.0  # Earth mean radius km
    lat1_r, lat2_r = math.radians(lat1), math.radians(lat2)
    d_lat = math.radians(lat2 - lat1)
    d_lng = math.radians(lng2 - lng1)
    a = (math.sin(d_lat / 2) ** 2
         + math.cos(lat1_r) * math.cos(lat2_r) * math.sin(d_lng / 2) ** 2)
    return 2 * R * math.asin(math.sqrt(a))
