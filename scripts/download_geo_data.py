#!/usr/bin/env python3
"""
BHARAT 3D — Geographic Data Downloader
Downloads and processes public-domain / open-license GeoJSON datasets
into data/geo/ for the backend API.

Sources:
  • Natural Earth 1:50m admin-0 (public domain) — national boundary
  • Datameet India Maps via GitHub (ODbL) — state boundaries
  • Natural Earth 1:10m rivers (public domain) — rivers

Run from the project root with the venv active:
    python scripts/download_geo_data.py
"""
from __future__ import annotations

import json
import logging
import sys
import urllib.request
from pathlib import Path

logging.basicConfig(level=logging.INFO, format="%(levelname)s  %(message)s")
log = logging.getLogger("download_geo")

DATA_DIR = Path(__file__).parent.parent / "data" / "geo"
DATA_DIR.mkdir(parents=True, exist_ok=True)

DATASETS = [
    # (output filename, URL, filter_fn)
    # Natural Earth countries — we filter to India
    (
        "india_outline.geojson",
        "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_admin_0_countries.geojson",
        lambda f: f.get("properties", {}).get("ADMIN") == "India"
            or f.get("properties", {}).get("NAME") == "India",
    ),
    # Natural Earth 1:10m admin-1 states/provinces — filtered to India
    (
        "india_states.geojson",
        "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_admin_1_states_provinces.geojson",
        lambda f: (
            f.get("properties", {}).get("admin") == "India"
            or f.get("properties", {}).get("sovereignt") == "India"
        ),
    ),
    # Natural Earth rivers — filter to South Asia bbox (roughly)
    (
        "india_rivers.geojson",
        "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_rivers_lake_centerlines.geojson",
        None,  # will bbox-filter below
    ),
]


def download(url: str) -> dict:
    log.info("  Fetching %s", url)
    req = urllib.request.Request(url, headers={"User-Agent": "bharat3d-geodownloader/1.0"})
    with urllib.request.urlopen(req, timeout=60) as resp:
        return json.loads(resp.read().decode("utf-8"))


def bbox_filter(feature: dict, min_lng: float, min_lat: float, max_lng: float, max_lat: float) -> bool:
    """Return True if the feature's first coordinate falls within the bounding box."""
    geom = feature.get("geometry", {})
    coords = geom.get("coordinates", [])
    # Flatten one level to get a sample coordinate
    try:
        if geom.get("type") == "LineString":
            pt = coords[0]
        elif geom.get("type") == "MultiLineString":
            pt = coords[0][0]
        elif geom.get("type") in ("Polygon", "MultiPolygon"):
            pt = coords[0][0] if geom["type"] == "Polygon" else coords[0][0][0]
        else:
            return True  # unknown — keep it
        return min_lng <= pt[0] <= max_lng and min_lat <= pt[1] <= max_lat
    except (IndexError, TypeError):
        return True


def main() -> None:
    for filename, url, filter_fn in DATASETS:
        out_path = DATA_DIR / filename
        log.info("Processing → %s", filename)
        try:
            fc = download(url)
        except Exception as exc:
            log.error("  Failed to download %s: %s", filename, exc)
            continue

        features = fc.get("features", [])
        log.info("  Raw feature count: %d", len(features))

        # Apply row filter
        if filter_fn is not None:
            features = [f for f in features if filter_fn(f)]
        elif "rivers" in filename:
            # Bbox: India + surroundings (lng 65–98, lat 6–38)
            features = [
                f for f in features
                if bbox_filter(f, 65.0, 6.0, 98.0, 38.0)
            ]

        log.info("  Filtered feature count: %d", len(features))

        result = {
            "type": "FeatureCollection",
            "features": features,
            "metadata": {
                "source": url,
                "license": "Public Domain / ODbL — see source",
                "processed_by": "bharat3d/scripts/download_geo_data.py",
            },
        }

        with out_path.open("w", encoding="utf-8") as fh:
            json.dump(result, fh, separators=(",", ":"))

        log.info("  Saved %d features → %s (%.1f KB)",
                 len(features), out_path, out_path.stat().st_size / 1024)

    log.info("Done. Files are in %s", DATA_DIR)


if __name__ == "__main__":
    main()
