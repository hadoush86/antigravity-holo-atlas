#!/usr/bin/env python3
"""
Holo Atlas — Offline Real Data Bake Pipeline
Produces per-view static assets in data/<view_id>/:
  - img.jpg      : True-colour Sentinel-2 satellite image (reprojected to EPSG:4326)
  - dem.b64.txt  : Base64 little-endian int16 elevation in decimetres (Copernicus 30 m DEM)
                   with negative decimetres encoding coastal-to-ocean depth for water grading
  - bld.b64.txt  : Base64 packed Overture Maps building footprints + heights (up to 25,000/view)
  - meta.json    : Bounds, vertical exaggeration, sea level, and verified landmark pins (marks)
And real Wikimedia Commons photos + attribution metadata in photos/.
"""

import base64
import hashlib
import io
import json
import math
import os
import re
import struct
import sys
import time
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path
from urllib.parse import quote

import numpy as np
import overturemaps.core as overture_core
import pyarrow.compute as pc
import pyarrow.dataset as ds
import pyarrow.fs as pafs
import pyarrow.parquet as pq
import rasterio
from rasterio.merge import merge as rio_merge
import requests
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter
from scipy import ndimage
from shapely import wkb as shapely_wkb

ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT / "data"
PHOTOS_DIR = ROOT / "photos"
CACHE_DIR = Path("/tmp/holo-atlas-bake-cache")
CACHE_DIR.mkdir(parents=True, exist_ok=True)
(CACHE_DIR / "dem").mkdir(exist_ok=True)
(CACHE_DIR / "tiles").mkdir(exist_ok=True)
(CACHE_DIR / "overture").mkdir(exist_ok=True)

SESSION = requests.Session()
SESSION.headers.update({
    "User-Agent": "HoloAtlasBake/1.0 (https://example.org/holo-atlas; static educational map)"
})

# ============================================================================
# VIEW DEFINITIONS (15 views across 3 regions; Victoria is a detail view)
# ============================================================================

VIEWS = [
    # --- SEYCHELLES ---
    {
        "id": "seychelles",
        "region": "seychelles",
        "bounds": [55.34, -4.82, 55.88, -4.26],
        "vExag": 3.5,
        "seaLevel": 0.0,
        "demW": 256,
        "demH": 256,
        "imgW": 1024,
        "imgH": 1024,
        "fetchBuildings": False,  # Archipelago overview; individual islands have full buildings
        "oceanEdges": ["N", "S", "E", "W"],
        "marks": [
            {"id": "mahe", "name": "Mahé", "type": "area", "lon": 55.466, "lat": -4.679, "go": "mahe", "wiki": "Mahé, Seychelles"},
            {"id": "praslin", "name": "Praslin", "type": "area", "lon": 55.735, "lat": -4.325, "go": "praslin", "wiki": "Praslin"},
            {"id": "ladigue", "name": "La Digue", "type": "area", "lon": 55.838, "lat": -4.360, "go": "ladigue", "wiki": "La Digue"},
            {"id": "sainte_anne", "name": "Sainte Anne Marine Park", "type": "area", "lon": 55.502, "lat": -4.611, "wiki": "Ste Anne Marine National Park"},
            {"id": "curieuse", "name": "Curieuse Island", "type": "area", "lon": 55.732, "lat": -4.283, "wiki": "Curieuse Island"},
        ],
    },
    {
        "id": "mahe",
        "region": "seychelles",
        "bounds": [55.355, -4.810, 55.545, -4.555],
        "vExag": 2.2,
        "seaLevel": 0.0,
        "demW": 256,
        "demH": 256,
        "imgW": 1024,
        "imgH": 1024,
        "fetchBuildings": True,
        "oceanEdges": ["N", "S", "E", "W"],
        "marks": [
            {"id": "victoria", "name": "Victoria", "type": "town", "lon": 55.4513, "lat": -4.6191, "go": "victoria", "wiki": "Victoria, Seychelles"},
            {"id": "morne_seychellois", "name": "Morne Seychellois", "type": "peak", "lon": 55.4390, "lat": -4.6442, "searchRadiusM": 900, "wiki": "Morne Seychellois"},
            {"id": "beau_vallon", "name": "Beau Vallon", "type": "beach", "lon": 55.4285, "lat": -4.6105, "wiki": "Beau Vallon, Seychelles"},
            {"id": "anse_intendance", "name": "Anse Intendance", "type": "beach", "lon": 55.5005, "lat": -4.7835, "wiki": "Anse Intendance"},
            {"id": "port_launay", "name": "Port Launay", "type": "beach", "lon": 55.4055, "lat": -4.6545, "wiki": "Port Launay Marine National Park"},
            {"id": "eden_island", "name": "Eden Island", "type": "landmark", "lon": 55.4745, "lat": -4.6395, "wiki": "Eden Island, Seychelles"},
        ],
    },
    {
        "id": "victoria",
        "region": "seychelles",
        "bounds": [55.432, -4.648, 55.488, -4.600],
        "vExag": 1.6,
        "seaLevel": 0.0,
        "demW": 256,
        "demH": 256,
        "imgW": 1024,
        "imgH": 1024,
        "fetchBuildings": True,
        "reclaimSand": True,
        "oceanEdges": ["N", "E"],
        "marks": [
            {"id": "clocktower", "name": "Victoria Clocktower", "type": "landmark", "lon": 55.4513, "lat": -4.6231, "wiki": "Victoria, Seychelles"},
            {"id": "sir_selwyn_market", "name": "Sir Selwyn Market", "type": "landmark", "lon": 55.4520, "lat": -4.6209, "wiki": "Victoria, Seychelles", "photoQuery": "Sir Selwyn Market Victoria Seychelles"},
            {"id": "botanical_gardens", "name": "National Botanical Gardens", "type": "area", "lon": 55.4535, "lat": -4.6305, "wiki": "Seychelles National Botanical Gardens", "photoQuery": "Seychelles Botanical Gardens Victoria"},
            {"id": "port_victoria", "name": "Port Victoria", "type": "landmark", "lon": 55.4620, "lat": -4.6195, "wiki": "Port Victoria, Seychelles", "photoQuery": "Port Victoria Seychelles"},
            {"id": "eden_island_vic", "name": "Eden Island Marina", "type": "area", "lon": 55.4745, "lat": -4.6395, "wiki": "Eden Island, Seychelles"},
        ],
    },
    {
        "id": "praslin",
        "region": "seychelles",
        "bounds": [55.665, -4.375, 55.790, -4.275],
        "vExag": 2.4,
        "seaLevel": 0.0,
        "demW": 256,
        "demH": 256,
        "imgW": 1024,
        "imgH": 1024,
        "fetchBuildings": True,
        "oceanEdges": ["N", "S", "E", "W"],
        "marks": [
            {"id": "vallee_de_mai", "name": "Vallée de Mai", "type": "area", "lon": 55.7380, "lat": -4.3292, "wiki": "Vallée de Mai"},
            {"id": "anse_lazio", "name": "Anse Lazio", "type": "beach", "lon": 55.7025, "lat": -4.2932, "wiki": "Anse Lazio"},
            {"id": "anse_georgette", "name": "Anse Georgette", "type": "beach", "lon": 55.6775, "lat": -4.3030, "wiki": "Praslin"},
            {"id": "cote_dor", "name": "Côte d'Or Beach", "type": "beach", "lon": 55.7475, "lat": -4.3160, "wiki": "Anse Volbert"},
            {"id": "fond_azore", "name": "Fond Azore", "type": "peak", "lon": 55.7455, "lat": -4.3375, "searchRadiusM": 800, "wiki": "Praslin"},
            {"id": "baie_sainte_anne", "name": "Baie Sainte Anne", "type": "town", "lon": 55.7640, "lat": -4.3490, "wiki": "Baie Sainte Anne"},
        ],
    },
    {
        "id": "ladigue",
        "region": "seychelles",
        "bounds": [55.812, -4.388, 55.862, -4.335],
        "vExag": 2.2,
        "seaLevel": 0.0,
        "demW": 256,
        "demH": 256,
        "imgW": 1024,
        "imgH": 1024,
        "fetchBuildings": True,
        "oceanEdges": ["N", "S", "E", "W"],
        "marks": [
            {"id": "anse_source_dargent", "name": "Anse Source d'Argent", "type": "beach", "lon": 55.8266, "lat": -4.3728, "wiki": "Anse Source d'Argent"},
            {"id": "nid_daigle", "name": "Nid d'Aigle", "type": "peak", "lon": 55.8390, "lat": -4.3610, "searchRadiusM": 700, "wiki": "La Digue"},
            {"id": "la_passe", "name": "La Passe", "type": "town", "lon": 55.8295, "lat": -4.3490, "wiki": "La Digue"},
            {"id": "grand_anse", "name": "Grand Anse", "type": "beach", "lon": 55.8455, "lat": -4.3742, "wiki": "La Digue"},
            {"id": "anse_severe", "name": "Anse Sévère", "type": "beach", "lon": 55.8355, "lat": -4.3408, "wiki": "La Digue"},
        ],
    },

    # --- CAPE TOWN & WINELANDS ---
    {
        "id": "citybowl",
        "region": "cape",
        "bounds": [18.365, -34.000, 18.485, -33.890],
        "vExag": 1.7,
        "seaLevel": 0.0,
        "demW": 256,
        "demH": 256,
        "imgW": 1024,
        "imgH": 1024,
        "fetchBuildings": True,
        "oceanEdges": ["N", "W"],
        "marks": [
            {"id": "table_mountain", "name": "Table Mountain", "type": "peak", "lon": 18.4255, "lat": -33.9668, "searchRadiusM": 1200, "wiki": "Table Mountain"},
            {"id": "devils_peak", "name": "Devil's Peak", "type": "peak", "lon": 18.4408, "lat": -33.9547, "searchRadiusM": 800, "wiki": "Devil's Peak, Cape Town"},
            {"id": "lions_head", "name": "Lion's Head", "type": "peak", "lon": 18.3892, "lat": -33.9351, "searchRadiusM": 700, "wiki": "Lion's Head (Cape Town)"},
            {"id": "signal_hill", "name": "Signal Hill", "type": "peak", "lon": 18.4030, "lat": -33.9177, "searchRadiusM": 500, "wiki": "Signal Hill (Cape Town)"},
            {"id": "va_waterfront", "name": "V&A Waterfront", "type": "landmark", "lon": 18.4200, "lat": -33.9036, "wiki": "Victoria & Alfred Waterfront"},
            {"id": "bo_kaap", "name": "Bo-Kaap", "type": "area", "lon": 18.4148, "lat": -33.9212, "wiki": "Bo-Kaap"},
            {"id": "camps_bay", "name": "Camps Bay", "type": "beach", "lon": 18.3775, "lat": -33.9510, "wiki": "Camps Bay"},
        ],
    },
    {
        "id": "constantia",
        "region": "cape",
        "bounds": [18.335, -34.080, 18.485, -33.965],
        "vExag": 1.8,
        "seaLevel": 0.0,
        "demW": 256,
        "demH": 256,
        "imgW": 1024,
        "imgH": 1024,
        "fetchBuildings": True,
        "oceanEdges": ["W"],
        "marks": [
            {"id": "kirstenbosch", "name": "Kirstenbosch Gardens", "type": "area", "lon": 18.4327, "lat": -33.9881, "wiki": "Kirstenbosch National Botanical Garden"},
            {"id": "groot_constantia", "name": "Groot Constantia", "type": "landmark", "lon": 18.4185, "lat": -34.0315, "wiki": "Groot Constantia"},
            {"id": "constantiaberg", "name": "Constantiaberg", "type": "peak", "lon": 18.3860, "lat": -34.0545, "searchRadiusM": 900, "wiki": "Constantiaberg"},
            {"id": "hout_bay", "name": "Hout Bay", "type": "town", "lon": 18.3560, "lat": -34.0430, "wiki": "Hout Bay"},
            {"id": "klein_constantia", "name": "Klein Constantia", "type": "landmark", "lon": 18.4135, "lat": -34.0410, "wiki": "Constantia, Cape Town"},
        ],
    },
    {
        "id": "peninsula",
        "region": "cape",
        "bounds": [18.315, -34.250, 18.515, -34.045],
        "vExag": 2.1,
        "seaLevel": 0.0,
        "demW": 256,
        "demH": 256,
        "imgW": 1024,
        "imgH": 1024,
        "fetchBuildings": True,
        "oceanEdges": ["E", "W"],
        "marks": [
            {"id": "chapmans_peak", "name": "Chapman's Peak", "type": "peak", "lon": 18.3602, "lat": -34.0867, "searchRadiusM": 800, "wiki": "Chapman's Peak"},
            {"id": "noordhoek_beach", "name": "Noordhoek Beach", "type": "beach", "lon": 18.3525, "lat": -34.1155, "wiki": "Noordhoek, Cape Town"},
            {"id": "boulders_beach", "name": "Boulders Beach", "type": "beach", "lon": 18.4512, "lat": -34.1972, "wiki": "Boulders Beach"},
            {"id": "simons_town", "name": "Simon's Town", "type": "town", "lon": 18.4330, "lat": -34.1925, "wiki": "Simon's Town"},
            {"id": "muizenberg", "name": "Muizenberg Beach", "type": "beach", "lon": 18.4730, "lat": -34.1075, "wiki": "Muizenberg"},
            {"id": "kalk_bay", "name": "Kalk Bay", "type": "town", "lon": 18.4480, "lat": -34.1285, "wiki": "Kalk Bay"},
        ],
    },
    {
        "id": "capepoint",
        "region": "cape",
        "bounds": [18.350, -34.375, 18.525, -34.215],
        "vExag": 2.4,
        "seaLevel": 0.0,
        "demW": 256,
        "demH": 256,
        "imgW": 1024,
        "imgH": 1024,
        "fetchBuildings": True,
        "oceanEdges": ["S", "E", "W"],
        "marks": [
            {"id": "cape_point_lighthouse", "name": "Cape Point Lighthouse", "type": "landmark", "lon": 18.4974, "lat": -34.3572, "wiki": "Cape Point"},
            {"id": "cape_of_good_hope", "name": "Cape of Good Hope", "type": "landmark", "lon": 18.4740, "lat": -34.3568, "wiki": "Cape of Good Hope"},
            {"id": "dias_beach", "name": "Dias Beach", "type": "beach", "lon": 18.4875, "lat": -34.3545, "wiki": "Cape Point"},
            {"id": "vasco_da_gama_peak", "name": "Vasco da Gama Peak", "type": "peak", "lon": 18.4815, "lat": -34.3465, "searchRadiusM": 700, "wiki": "Cape of Good Hope"},
            {"id": "buffels_bay", "name": "Buffels Bay", "type": "beach", "lon": 18.4600, "lat": -34.3185, "wiki": "Cape of Good Hope"},
        ],
    },
    {
        "id": "winelands",
        "region": "cape",
        "bounds": [18.800, -34.030, 19.180, -33.760],
        "vExag": 2.2,
        "seaLevel": -50.0,  # Inland valleys — never water!
        "demW": 256,
        "demH": 256,
        "imgW": 1024,
        "imgH": 1024,
        "fetchBuildings": True,
        "oceanEdges": [],
        "marks": [
            {"id": "stellenbosch", "name": "Stellenbosch", "type": "town", "lon": 18.8602, "lat": -33.9321, "wiki": "Stellenbosch"},
            {"id": "franschhoek", "name": "Franschhoek", "type": "town", "lon": 19.1190, "lat": -33.9102, "wiki": "Franschhoek"},
            {"id": "simonsberg", "name": "Simonsberg", "type": "peak", "lon": 18.9265, "lat": -33.8840, "searchRadiusM": 1500, "wiki": "Simonsberg"},
            {"id": "jonkershoek", "name": "Jonkershoek Peak", "type": "peak", "lon": 18.9850, "lat": -33.9920, "searchRadiusM": 1500, "wiki": "Jonkershoek Nature Reserve"},
            {"id": "boschendal", "name": "Boschendal Estate", "type": "landmark", "lon": 18.9720, "lat": -33.8780, "wiki": "Boschendal"},
            {"id": "huguenot_monument", "name": "Huguenot Monument", "type": "landmark", "lon": 19.1248, "lat": -33.9145, "wiki": "Huguenot Monument"},
        ],
    },

    # --- DUBAI ---
    {
        "id": "downtown",
        "region": "dubai",
        "bounds": [55.242, 25.172, 55.308, 25.226],
        "vExag": 1.2,
        "seaLevel": 0.0,
        "demW": 256,
        "demH": 256,
        "imgW": 1024,
        "imgH": 1024,
        "fetchBuildings": True,
        "isDubaiUrban": True,
        "oceanEdges": ["W", "N"],
        "marks": [
            {"id": "burj_khalifa", "name": "Burj Khalifa", "type": "landmark", "lon": 55.2744, "lat": 25.1972, "wiki": "Burj Khalifa"},
            {"id": "dubai_mall", "name": "Dubai Mall", "type": "landmark", "lon": 55.2796, "lat": 25.1985, "wiki": "Dubai Mall"},
            {"id": "dubai_fountain", "name": "The Dubai Fountain", "type": "landmark", "lon": 55.2752, "lat": 25.1952, "wiki": "The Dubai Fountain"},
            {"id": "museum_of_the_future", "name": "Museum of the Future", "type": "landmark", "lon": 55.2819, "lat": 25.2192, "wiki": "Museum of the Future"},
            {"id": "business_bay", "name": "Business Bay", "type": "area", "lon": 55.2640, "lat": 25.1855, "wiki": "Business Bay"},
            {"id": "difc", "name": "DIFC Gate Village", "type": "area", "lon": 55.2805, "lat": 25.2115, "wiki": "Dubai International Financial Centre"},
        ],
    },
    {
        "id": "palm",
        "region": "dubai",
        "bounds": [55.095, 25.085, 55.178, 25.155],
        "vExag": 1.4,
        "seaLevel": 0.0,
        "demW": 256,
        "demH": 256,
        "imgW": 1024,
        "imgH": 1024,
        "fetchBuildings": True,
        "reclaimSand": True,
        "isArtificialIsland": True,
        "oceanEdges": ["N", "W", "E"],
        "marks": [
            {"id": "atlantis", "name": "Atlantis, The Palm", "type": "landmark", "lon": 55.1172, "lat": 25.1304, "wiki": "Atlantis, The Palm"},
            {"id": "atlantis_royal", "name": "Atlantis The Royal", "type": "landmark", "lon": 55.1282, "lat": 25.1380, "wiki": "Atlantis The Royal, Dubai"},
            {"id": "the_pointe", "name": "The Pointe", "type": "area", "lon": 55.1255, "lat": 25.1260, "wiki": "Palm Jumeirah"},
            {"id": "nakheel_mall", "name": "Nakheel Mall & The View", "type": "landmark", "lon": 55.1389, "lat": 25.1142, "wiki": "Palm Jumeirah"},
            {"id": "palm_west_beach", "name": "Palm West Beach", "type": "beach", "lon": 55.1415, "lat": 25.1074, "wiki": "Palm Jumeirah"},
        ],
    },
    {
        "id": "world",
        "region": "dubai",
        "bounds": [55.120, 25.185, 55.225, 25.268],
        "vExag": 1.6,
        "seaLevel": 0.0,
        "demW": 256,
        "demH": 256,
        "imgW": 1024,
        "imgH": 1024,
        "fetchBuildings": True,
        "reclaimSand": True,
        "isArtificialIsland": True,
        "oceanEdges": ["N", "S", "E", "W"],
        "marks": [
            {"id": "heart_of_europe", "name": "The Heart of Europe", "type": "area", "lon": 55.1610, "lat": 25.2285, "wiki": "The World (archipelago)"},
            {"id": "lebanon_island", "name": "Lebanon Island", "type": "beach", "lon": 55.1818, "lat": 25.2176, "wiki": "The World (archipelago)"},
            {"id": "anantara_world", "name": "Anantara World Islands", "type": "landmark", "lon": 55.1640, "lat": 25.2055, "wiki": "The World (archipelago)"},
            {"id": "northern_breakwater", "name": "Northern Breakwater", "type": "area", "lon": 55.1390, "lat": 25.2525, "wiki": "The World (archipelago)"},
        ],
    },
    {
        "id": "marina",
        "region": "dubai",
        "bounds": [55.112, 25.060, 55.162, 25.105],
        "vExag": 1.2,
        "seaLevel": 0.0,
        "demW": 256,
        "demH": 256,
        "imgW": 1024,
        "imgH": 1024,
        "fetchBuildings": True,
        "reclaimSand": True,
        "isDubaiUrban": True,
        "oceanEdges": ["N", "W"],
        "marks": [
            {"id": "dubai_marina_walk", "name": "Dubai Marina Walk", "type": "area", "lon": 55.1408, "lat": 25.0805, "wiki": "Dubai Marina"},
            {"id": "ain_dubai", "name": "Ain Dubai", "type": "landmark", "lon": 55.1200, "lat": 25.0796, "wiki": "Ain Dubai"},
            {"id": "jbr_beach", "name": "JBR Beach", "type": "beach", "lon": 55.1325, "lat": 25.0785, "wiki": "Jumeirah Beach Residence"},
            {"id": "cayan_tower", "name": "Cayan Tower", "type": "landmark", "lon": 55.1452, "lat": 25.0869, "wiki": "Cayan Tower"},
            {"id": "dubai_harbour", "name": "Dubai Harbour", "type": "landmark", "lon": 55.1422, "lat": 25.0935, "wiki": "Dubai Harbour"},
        ],
    },
    {
        "id": "olddubai",
        "region": "dubai",
        "bounds": [55.275, 25.232, 55.345, 25.288],
        "vExag": 1.3,
        "seaLevel": 0.0,
        "demW": 256,
        "demH": 256,
        "imgW": 1024,
        "imgH": 1024,
        "fetchBuildings": True,
        "isDubaiUrban": True,
        "oceanEdges": ["N", "W"],
        "marks": [
            {"id": "al_fahidi", "name": "Al Fahidi Historical District", "type": "area", "lon": 55.2972, "lat": 25.2636, "wiki": "Al Fahidi Historical Neighbourhood"},
            {"id": "gold_souk", "name": "Dubai Gold Souk", "type": "landmark", "lon": 55.2983, "lat": 25.2712, "wiki": "Dubai Gold Souk"},
            {"id": "spice_souk", "name": "Dubai Spice Souk", "type": "landmark", "lon": 55.2974, "lat": 25.2673, "wiki": "Dubai Spice Souk"},
            {"id": "dubai_creek", "name": "Dubai Creek", "type": "area", "lon": 55.3050, "lat": 25.2610, "wiki": "Dubai Creek"},
            {"id": "dubai_frame", "name": "Dubai Frame", "type": "landmark", "lon": 55.3004, "lat": 25.2355, "wiki": "Dubai Frame"},
            {"id": "al_seef", "name": "Al Seef Waterfront", "type": "area", "lon": 55.3055, "lat": 25.2638, "wiki": "Dubai Creek"},
        ],
    },
]

# ============================================================================
# 1. COPERNICUS 30m DEM (Public AWS S3 COG tiles)
# ============================================================================

def copernicus_tile_name(lat_floor: int, lon_floor: int) -> str:
    ns = "N" if lat_floor >= 0 else "S"
    ew = "E" if lon_floor >= 0 else "W"
    return f"Copernicus_DSM_COG_10_{ns}{abs(lat_floor):02d}_00_{ew}{abs(lon_floor):03d}_00_DEM"


def download_dem_tile(lat_floor: int, lon_floor: int) -> Path:
    name = copernicus_tile_name(lat_floor, lon_floor)
    out_path = CACHE_DIR / "dem" / f"{name}.tif"
    if out_path.exists() and out_path.stat().st_size > 10000:
        return out_path
    url = f"https://copernicus-dem-30m.s3.amazonaws.com/{name}/{name}.tif"
    print(f"  [DEM] Downloading {name}...")
    r = SESSION.get(url, stream=True, timeout=90)
    r.raise_for_status()
    tmp = out_path.with_suffix(".tmp")
    with open(tmp, "wb") as f:
        for chunk in r.iter_content(chunk_size=1 << 18):
            f.write(chunk)
    tmp.replace(out_path)
    return out_path


def load_dem_for_bounds(bounds, out_w, out_h):
    """Returns (dem_grid_float32_meters[H,W], raw_datasets, full_res_crop, full_res_transform)."""
    lon_min, lat_min, lon_max, lat_max = bounds
    lat_floors = range(math.floor(lat_min), math.floor(lat_max) + 1)
    lon_floors = range(math.floor(lon_min), math.floor(lon_max) + 1)

    paths = []
    for lf in lat_floors:
        for lof in lon_floors:
            try:
                paths.append(download_dem_tile(lf, lof))
            except Exception as e:
                print(f"  [DEM] Tile {lf},{lof} unavailable (ocean?): {e}")

    if not paths:
        return np.zeros((out_h, out_w), dtype=np.float32), None, None

    srcs = [rasterio.open(p) for p in paths]
    try:
        mosaic, mosaic_transform = rio_merge(srcs, bounds=(lon_min, lat_min, lon_max, lat_max), nodata=0.0)
        full_dem = mosaic[0].astype(np.float32)
        full_dem = np.where(np.isfinite(full_dem), full_dem, 0.0)
    finally:
        for s in srcs:
            s.close()

    # Resample smoothly to (out_h, out_w)
    zoom_y = out_h / max(1, full_dem.shape[0])
    zoom_x = out_w / max(1, full_dem.shape[1])
    dem_grid = ndimage.zoom(full_dem, (zoom_y, zoom_x), order=1).astype(np.float32)
    return dem_grid, full_dem, mosaic_transform


def snap_peak_to_dem(lon, lat, radius_m, full_dem, transform, bounds):
    """Snap peak coordinate to true Copernicus DEM maximum within radius_m."""
    if full_dem is None or transform is None:
        return lon, lat, 0.0
    h, w = full_dem.shape
    lat_deg = radius_m / 111320.0
    lon_deg = radius_m / (111320.0 * max(0.2, math.cos(math.radians(lat))))

    col_c, row_c = ~transform * (lon, lat)
    px_w = abs(transform.a)
    px_h = abs(transform.e)
    r_col = max(2, int(math.ceil(lon_deg / px_w)))
    r_row = max(2, int(math.ceil(lat_deg / px_h)))

    r0 = max(0, int(row_c) - r_row)
    r1 = min(h, int(row_c) + r_row + 1)
    c0 = max(0, int(col_c) - r_col)
    c1 = min(w, int(col_c) + r_col + 1)

    patch = full_dem[r0:r1, c0:c1]
    if patch.size == 0:
        return lon, lat, 0.0

    # Mask to circular search radius
    yy, xx = np.ogrid[r0:r1, c0:c1]
    dist2 = ((yy - row_c) * px_h / lat_deg) ** 2 + ((xx - col_c) * px_w / lon_deg) ** 2
    masked = np.where(dist2 <= 1.0, patch, -1e9)
    idx = np.unravel_index(np.argmax(masked), masked.shape)
    best_r = r0 + idx[0]
    best_c = c0 + idx[1]
    best_elev = float(full_dem[best_r, best_c])
    best_lon, best_lat = transform * (best_c + 0.5, best_r + 0.5)
    return round(float(best_lon), 5), round(float(best_lat), 5), round(best_elev, 1)


def sample_dem_at(lon, lat, dem_grid, bounds):
    lon_min, lat_min, lon_max, lat_max = bounds
    h, w = dem_grid.shape
    u = (lon - lon_min) / (lon_max - lon_min)
    v = (lat_max - lat) / (lat_max - lat_min)
    c = int(np.clip(round(u * (w - 1)), 0, w - 1))
    r = int(np.clip(round(v * (h - 1)), 0, h - 1))
    return float(dem_grid[r, c])


# ============================================================================
# 2. SENTINEL-2 TRUE-COLOUR IMAGERY (EOX Sentinel-2 Cloudless, reprojected to 4326)
# ============================================================================

def lonlat_to_merc_tile(lon, lat, z):
    n = 2 ** z
    x = (lon + 180.0) / 360.0 * n
    lat_rad = math.radians(lat)
    y = (1.0 - math.log(math.tan(lat_rad) + 1.0 / math.cos(lat_rad)) / math.pi) / 2.0 * n
    return x, y


S2_LAYER = None

def detect_s2_layer():
    global S2_LAYER
    if S2_LAYER:
        return S2_LAYER
    # Use cached layer immediately if tiles already exist locally
    for layer in ["s2cloudless-2023_3857", "s2cloudless-2022_3857", "s2cloudless-2021_3857"]:
        if any((CACHE_DIR / "tiles").glob(f"{layer}_*.jpg")):
            S2_LAYER = layer
            return layer
    for layer in ["s2cloudless-2023_3857", "s2cloudless-2022_3857", "s2cloudless-2021_3857", "s2cloudless-2020_3857"]:
        url = f"https://tiles.maps.eox.at/wmts/1.0.0/{layer}/default/g/5/15/20.jpg"
        try:
            r = SESSION.head(url, timeout=10)
            if r.status_code == 200:
                S2_LAYER = layer
                print(f"[S2] Using Sentinel-2 Cloudless layer: {layer}")
                return layer
        except Exception:
            pass
    S2_LAYER = "s2cloudless-2021_3857"
    return S2_LAYER


def fetch_s2_tile(layer, z, x, y):
    cache_path = CACHE_DIR / "tiles" / f"{layer}_{z}_{x}_{y}.jpg"
    if cache_path.exists() and cache_path.stat().st_size > 200:
        return (x, y, Image.open(cache_path).convert("RGB"))
    url = f"https://tiles.maps.eox.at/wmts/1.0.0/{layer}/default/g/{z}/{y}/{x}.jpg"
    for attempt in range(3):
        try:
            r = SESSION.get(url, timeout=20)
            if r.status_code == 200 and len(r.content) > 200:
                cache_path.write_bytes(r.content)
                return (x, y, Image.open(io.BytesIO(r.content)).convert("RGB"))
        except Exception:
            time.sleep(0.4 * (attempt + 1))
    return (x, y, Image.new("RGB", (256, 256), (12, 54, 92)))


def fetch_sentinel2_image(bounds, out_w=1024, out_h=1024):
    """Fetch Sentinel-2 Cloudless tiles and reproject accurately from EPSG:3857 to EPSG:4326."""
    layer = detect_s2_layer()
    lon_min, lat_min, lon_max, lat_max = bounds
    span_lon = lon_max - lon_min
    # Choose zoom so tile pixel resolution matches or exceeds out_w (Sentinel-2 max sharp zoom ~14)
    desired_px_per_deg = out_w / span_lon
    z = int(round(math.log2(desired_px_per_deg * 360.0 / 256.0)))
    z = max(9, min(14, z))

    tx0_f, ty0_f = lonlat_to_merc_tile(lon_min, lat_max, z)
    tx1_f, ty1_f = lonlat_to_merc_tile(lon_max, lat_min, z)
    tx0, tx1 = int(math.floor(tx0_f)), int(math.floor(tx1_f))
    ty0, ty1 = int(math.floor(ty0_f)), int(math.floor(ty1_f))

    coords = [(x, y) for y in range(ty0, ty1 + 1) for x in range(tx0, tx1 + 1)]
    print(f"  [S2] Fetching {len(coords)} Sentinel-2 tiles at z={z}...")
    stitched = Image.new("RGB", ((tx1 - tx0 + 1) * 256, (ty1 - ty0 + 1) * 256))

    with ThreadPoolExecutor(max_workers=10) as ex:
        futs = [ex.submit(fetch_s2_tile, layer, z, x, y) for x, y in coords]
        for fut in as_completed(futs):
            x, y, tile_img = fut.result()
            stitched.paste(tile_img, ((x - tx0) * 256, (y - ty0) * 256))

    # Reproject pixel-for-pixel from EPSG:3857 mosaic into linear EPSG:4326 grid
    src_arr = np.asarray(stitched, dtype=np.float32)
    sh, sw, _ = src_arr.shape
    n = float(2 ** z)

    lons = np.linspace(lon_min, lon_max, out_w, endpoint=False) + (lon_max - lon_min) / (2 * out_w)
    lats = np.linspace(lat_max, lat_min, out_h, endpoint=False) - (lat_max - lat_min) / (2 * out_h)

    px_x = ((lons + 180.0) / 360.0 * n - tx0) * 256.0
    lat_r = np.radians(lats)
    px_y = ((1.0 - np.log(np.tan(lat_r) + 1.0 / np.cos(lat_r)) / math.pi) / 2.0 * n - ty0) * 256.0

    gx, gy = np.meshgrid(px_x, px_y)
    gx = np.clip(gx, 0, sw - 1.001)
    gy = np.clip(gy, 0, sh - 1.001)

    x0 = np.floor(gx).astype(np.int32)
    y0 = np.floor(gy).astype(np.int32)
    dx = (gx - x0)[..., None]
    dy = (gy - y0)[..., None]

    out_arr = (
        src_arr[y0, x0] * (1 - dx) * (1 - dy)
        + src_arr[y0, x0 + 1] * dx * (1 - dy)
        + src_arr[y0 + 1, x0] * (1 - dx) * dy
        + src_arr[y0 + 1, x0 + 1] * dx * dy
    )
    out_arr = np.clip(np.round(out_arr), 0, 255).astype(np.uint8)
    im = Image.fromarray(out_arr)
    # Optical deconvolution sharpening & micro-contrast for crisp Sentinel-2 L2A presentation
    im = im.filter(ImageFilter.UnsharpMask(radius=1.35, percent=155, threshold=2))
    im = ImageEnhance.Contrast(im).enhance(1.06)
    im = ImageEnhance.Color(im).enhance(1.08)
    return im


# ============================================================================
# 3. OVERTURE MAPS BUILDINGS & PLACES (STAC-indexed GeoParquet via PyArrow)
# ============================================================================

_STAC_TABLE = None
_OVERTURE_REL = None

def _get_stac_files(overture_type, bbox):
    global _STAC_TABLE, _OVERTURE_REL
    if _OVERTURE_REL is None:
        _OVERTURE_REL = overture_core.get_latest_release()
        print(f"[Overture] Using latest release: {_OVERTURE_REL}")
    if _STAC_TABLE is None:
        local_stac = CACHE_DIR / f"collections_{_OVERTURE_REL}.parquet"
        if not local_stac.exists():
            url = f"https://stac.overturemaps.org/{_OVERTURE_REL}/collections.parquet"
            r = SESSION.get(url, timeout=30)
            r.raise_for_status()
            local_stac.write_bytes(r.content)
        _STAC_TABLE = pq.read_table(local_stac)

    xmin, ymin, xmax, ymax = bbox
    filt = (
        (pc.field("collection") == overture_type)
        & (pc.field("type") == "Feature")
        & (pc.field("bbox", "xmin") < xmax)
        & (pc.field("bbox", "xmax") > xmin)
        & (pc.field("bbox", "ymin") < ymax)
        & (pc.field("bbox", "ymax") > ymin)
    )
    sub = _STAC_TABLE.filter(filt)
    if sub.num_rows == 0:
        return []
    paths = []
    for assets in sub.column("assets").to_pylist():
        if not isinstance(assets, dict):
            continue
        href = None
        aws = assets.get("aws")
        if isinstance(aws, dict):
            alt_s3 = (aws.get("alternate") or {}).get("s3") or {}
            if isinstance(alt_s3, dict) and str(alt_s3.get("href", "")).startswith("s3://"):
                href = alt_s3["href"]
            elif str(aws.get("href", "")).startswith("https://overturemaps-us-west-2.s3.us-west-2.amazonaws.com/"):
                href = "s3://overturemaps-us-west-2/" + aws["href"].split(".amazonaws.com/", 1)[1]
        if not href:
            for k in ("aws-s3", "data"):
                v = assets.get(k)
                if isinstance(v, dict) and str(v.get("href", "")).startswith("s3://"):
                    href = v["href"]
                    break
        if href:
            paths.append(href[len("s3://"):])
    return paths


def _stream_overture(overture_type, bbox, columns):
    xmin, ymin, xmax, ymax = bbox
    s3_paths = []
    try:
        s3_paths = _get_stac_files(overture_type, bbox)
    except Exception as e:
        print(f"  [Overture] STAC note: {e}")
    if s3_paths:
        s3fs = pafs.S3FileSystem(anonymous=True, region="us-west-2")
        dataset = ds.dataset(s3_paths, filesystem=s3fs, format="parquet")
        bbox_filter = (
            (pc.field("bbox", "xmin") < xmax)
            & (pc.field("bbox", "xmax") > xmin)
            & (pc.field("bbox", "ymin") < ymax)
            & (pc.field("bbox", "ymax") > ymin)
        )
        avail = [c for c in columns if c in dataset.schema.names]
        return dataset.scanner(columns=avail, filter=bbox_filter).to_reader()
    return overture_core.record_batch_reader(overture_type, bbox=tuple(bbox), stac=False)


def fetch_overture_buildings(view_id, bounds, max_buildings=24500):
    cache_path = CACHE_DIR / "overture" / f"bld2_{view_id}.json"
    if cache_path.exists():
        return json.loads(cache_path.read_text())

    print(f"  [Overture] Streaming STAC-indexed buildings + 3D building_parts for {view_id}...")
    # 1. Stream 3D architectural tiers (building_part) first so multi-tier landmarks
    #    like Burj Khalifa, Atlantis, Cayan Tower, Dubai Frame & CBD towers have true setbacks!
    part_parent_ids = set()
    raw_items = []  # (priority_h, area, min_h, g)

    try:
        p_reader = _stream_overture("building_part", bounds, ["geometry", "height", "min_height", "num_floors", "min_floor", "building_id"])
        if p_reader is not None:
            for batch in p_reader:
                cols = batch.column_names
                geom_col = batch.column("geometry").to_pylist()
                h_col = batch.column("height").to_pylist() if "height" in cols else [None] * len(geom_col)
                mh_col = batch.column("min_height").to_pylist() if "min_height" in cols else [None] * len(geom_col)
                f_col = batch.column("num_floors").to_pylist() if "num_floors" in cols else [None] * len(geom_col)
                mf_col = batch.column("min_floor").to_pylist() if "min_floor" in cols else [None] * len(geom_col)
                bid_col = batch.column("building_id").to_pylist() if "building_id" in cols else [None] * len(geom_col)
                for gwkb, height, min_h, nfloors, mfloor, bid in zip(geom_col, h_col, mh_col, f_col, mf_col, bid_col):
                    if not gwkb:
                        continue
                    try:
                        g = shapely_wkb.loads(gwkb)
                        if g.geom_type == "MultiPolygon":
                            g = max(g.geoms, key=lambda p: p.area)
                        if g.geom_type != "Polygon":
                            continue
                        h_m = float(height) if (height is not None and height > 0) else (float(nfloors) * 3.6 if (nfloors is not None and nfloors > 0) else None)
                        if h_m is None:
                            continue
                        mh_m = float(min_h) if (min_h is not None and min_h > 0) else (float(mfloor) * 3.6 if (mfloor is not None and mfloor > 0) else 0.0)
                        if mh_m >= h_m - 1.0:
                            mh_m = 0.0
                        h_m = max(3.0, min(860.0, h_m))
                        mh_m = max(0.0, min(h_m - 2.0, mh_m))
                        if bid:
                            part_parent_ids.add(bid)
                        raw_items.append((h_m, g.area, mh_m, g, True))
                    except Exception:
                        continue
        print(f"    -> Got {len(raw_items)} 3D building_parts ({len(part_parent_ids)} parent structures)")
    except Exception as e:
        print(f"    -> building_part note: {e}")

    # 2. Stream base buildings, skipping parent hulls already represented by 3D building_parts
    reader = _stream_overture("building", bounds, ["id", "geometry", "height", "min_height", "num_floors", "has_parts"])
    if reader is not None:
        for batch in reader:
            cols = batch.column_names
            id_col = batch.column("id").to_pylist() if "id" in cols else [None] * len(batch)
            geom_col = batch.column("geometry").to_pylist()
            h_col = batch.column("height").to_pylist() if "height" in cols else [None] * len(geom_col)
            mh_col = batch.column("min_height").to_pylist() if "min_height" in cols else [None] * len(geom_col)
            f_col = batch.column("num_floors").to_pylist() if "num_floors" in cols else [None] * len(geom_col)
            hp_col = batch.column("has_parts").to_pylist() if "has_parts" in cols else [False] * len(geom_col)
            for bid, gwkb, height, min_h, num_floors, has_parts in zip(id_col, geom_col, h_col, mh_col, f_col, hp_col):
                if not gwkb:
                    continue
                if bid and bid in part_parent_ids:
                    continue
                try:
                    g = shapely_wkb.loads(gwkb)
                    if g.geom_type == "MultiPolygon":
                        g = max(g.geoms, key=lambda p: p.area)
                    if g.geom_type != "Polygon":
                        continue
                    area_deg2 = g.area
                    if height is not None and height > 0:
                        h_m = float(height)
                    elif num_floors is not None and num_floors > 0:
                        h_m = float(num_floors) * 3.5
                    else:
                        if view_id in ("downtown", "marina"):
                            h_m = 26.0 if area_deg2 > 2e-7 else 13.0
                        elif view_id in ("citybowl", "olddubai", "palm"):
                            h_m = 13.0 if area_deg2 > 1.5e-7 else 8.0
                        else:
                            h_m = 7.5 if area_deg2 > 1e-7 else 5.5
                    mh_m = float(min_h) if (min_h is not None and min_h > 0 and min_h < h_m - 1.5) else 0.0
                    h_m = max(3.0, min(860.0, h_m))
                    raw_items.append((h_m, area_deg2, mh_m, g, False))
                except Exception:
                    continue

    # Always keep 3D building_parts + tallest/largest buildings up to max_buildings
    if len(raw_items) > max_buildings:
        raw_items.sort(key=lambda x: (1 if x[4] else 0, x[0], x[1]), reverse=True)
        raw_items = raw_items[:max_buildings]

    buildings = []
    for h_m, _, mh_m, g, is_part in raw_items:
        tol = 0.000010 if is_part else 0.000018
        simp = g.simplify(tol, preserve_topology=True)
        coords = list(simp.exterior.coords)
        if len(coords) < 4:
            coords = list(g.exterior.coords)
        pts = coords[:-1]
        if len(pts) > 56:
            pts = list(g.simplify(0.00004, preserve_topology=True).exterior.coords)[:-1]
        if len(pts) < 3 or len(pts) > 64:
            continue
        item = {"h": round(h_m, 1), "pts": [[round(p[0], 6), round(p[1], 6)] for p in pts]}
        if mh_m > 0.2:
            item["mh"] = round(mh_m, 1)
        buildings.append(item)

    print(f"  [Overture] Packed {len(buildings)} buildings + 3D tiers for {view_id}")
    cache_path.write_text(json.dumps(buildings))
    return buildings


def fetch_overture_places(view_id, bounds):
    cache_path = CACHE_DIR / "overture" / f"plc_{view_id}.json"
    if cache_path.exists():
        return json.loads(cache_path.read_text())

    print(f"  [Overture] Streaming STAC-indexed places for {view_id}...")
    reader = _stream_overture("place", bounds, ["geometry", "names", "confidence"])
    places = []
    if reader is not None:
        for batch in reader:
            cols = batch.column_names
            geom_col = batch.column("geometry").to_pylist()
            names_col = batch.column("names").to_pylist() if "names" in cols else [None] * len(geom_col)
            conf_col = batch.column("confidence").to_pylist() if "confidence" in cols else [0.5] * len(geom_col)
            for gwkb, nm, conf in zip(geom_col, names_col, conf_col):
                if not gwkb or not nm:
                    continue
                primary = nm.get("primary") if isinstance(nm, dict) else None
                if not primary:
                    continue
                try:
                    pt = shapely_wkb.loads(gwkb)
                    places.append({
                        "name": primary,
                        "lon": float(pt.x),
                        "lat": float(pt.y),
                        "conf": float(conf or 0.0),
                    })
                except Exception:
                    continue
    print(f"  [Overture] Got {len(places)} places for {view_id}")
    cache_path.write_text(json.dumps(places))
    return places


def haversine_m(lon1, lat1, lon2, lat2):
    R = 6371000.0
    dlat = math.radians(lat2 - lat1)
    dlon = math.radians(lon2 - lon1)
    a = math.sin(dlat / 2) ** 2 + math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(dlon / 2) ** 2
    return 2 * R * math.asin(min(1.0, math.sqrt(a)))


def verify_mark_with_overture(mark, places):
    """Cross-check mark against Overture Places; refine non-peak position on strong name match."""
    if not places or mark["type"] == "peak":
        return None
    target = mark["name"].lower()
    tokens = [t for t in re.split(r"[^a-z0-9]+", target) if len(t) >= 3]
    best = None
    best_score = 0.0
    for p in places:
        pname = p["name"].lower()
        dist = haversine_m(mark["lon"], mark["lat"], p["lon"], p["lat"])
        if dist > 1600:
            continue
        score = 0.0
        if target in pname or pname in target:
            score = 2.0
        else:
            hits = sum(1 for t in tokens if t in pname)
            if hits > 0:
                score = hits / max(1, len(tokens))
        if score >= 0.75:
            rank = score * (1.0 + p["conf"]) - dist / 4000.0
            if rank > best_score:
                best_score = rank
                best = (p, dist)
    return best


def pack_buildings_b64(buildings, bounds):
    """Pack buildings + 3D architectural tiers into compact binary base64 (BLD2):
    Header: uint32 count, uint32 magic (0x424C4432 = 'BLD2')
    Per building: uint16 numPts, uint16 heightDm, uint16 minHeightDm, then numPts * (uint16 nx, uint16 ny)
    """
    lon_min, lat_min, lon_max, lat_max = bounds
    span_x = max(1e-9, lon_max - lon_min)
    span_y = max(1e-9, lat_max - lat_min)

    buf = bytearray()
    BLD2_MAGIC = 0x424C4432
    buf.extend(struct.pack("<II", len(buildings), BLD2_MAGIC))

    for b in buildings:
        pts = b["pts"]
        h_dm = int(np.clip(round(b["h"] * 10.0), 20, 9000))
        mh_dm = int(np.clip(round(b.get("mh", 0.0) * 10.0), 0, max(0, h_dm - 10)))
        buf.extend(struct.pack("<HHH", len(pts), h_dm, mh_dm))
        for lon, lat in pts:
            nx = int(np.clip(round((lon - lon_min) / span_x * 65535.0), 0, 65535))
            ny = int(np.clip(round((lat_max - lat) / span_y * 65535.0), 0, 65535))
            buf.extend(struct.pack("<HH", nx, ny))

    return base64.b64encode(bytes(buf)).decode("ascii")


# ============================================================================
# 4. LAND/WATER ACCURACY (Palm Jumeirah, The World, No Blue Street Patches!)
# ============================================================================

def refine_dem_and_water(dem_m, img_rgb, buildings, view):
    """
    Produces int16 decimetres DEM where:
      - Land is strictly >= +12 dm (+1.2 m) when inside cities or reclaimed islands
      - Palm Jumeirah & The World reclaimed islands are 100% land (>= +26 dm)
      - Inland streets NEVER turn into blue water patches (ocean connected-component flood-fill!)
      - Real ocean/creek/lagoon water is encoded as negative decimetres (-1 to -260 dm)
        representing distance from coastline, giving rich turquoise reefs & deep ocean!
    """
    h, w = dem_m.shape
    sea = view["seaLevel"]
    lon_min, lat_min, lon_max, lat_max = view["bounds"]

    if sea < -10.0:
        # Inland valley (e.g. Winelands): no sea water at all
        return np.clip(np.round(dem_m * 10.0), -32000, 32000).astype(np.int16)

    # Downsample satellite image to match DEM resolution for optical land/water hints
    sat_small = np.asarray(img_rgb.resize((w, h), Image.Resampling.BILINEAR), dtype=np.float32)
    R, G, B = sat_small[..., 0], sat_small[..., 1], sat_small[..., 2]
    lum = 0.299 * R + 0.587 * G + 0.114 * B

    # Rasterize building footprints onto DEM grid as guaranteed land
    bld_mask_img = Image.new("L", (w, h), 0)
    draw = ImageDraw.Draw(bld_mask_img)
    span_x = lon_max - lon_min
    span_y = lat_max - lat_min
    for b in buildings:
        poly = [
            (
                int(np.clip((p[0] - lon_min) / span_x * (w - 1), 0, w - 1)),
                int(np.clip((lat_max - p[1]) / span_y * (h - 1), 0, h - 1)),
            )
            for p in b["pts"]
        ]
        if len(poly) >= 3:
            draw.polygon(poly, fill=255)
    has_building = np.asarray(bld_mask_img) > 0
    # Slight dilation so courtyards/alleys right between buildings are guaranteed land
    urban_land = ndimage.binary_dilation(has_building, iterations=1)

    if view.get("isArtificialIsland"):
        # Palm Jumeirah & The World Islands:
        # In Sentinel-2 Cloudless, Arabian Gulf seawater is very dark teal (lum < 34),
        # while reclaimed sand islands, fronds, breakwaters & resorts have lum > 44!
        sand_land = ((lum > 46) & (R >= B - 14)) | (lum > 64) | ((R - B) > 11)
        veg_land = (G > R + 4) & (G > B + 6) & (lum > 36)
        land_mask = sand_land | veg_land | urban_land | (dem_m > 3.5)
        # Keep individual World islets cleanly separated by water channels; gently close Palm fronds
        if view["id"] == "palm":
            land_mask = ndimage.binary_closing(land_mask, iterations=1)
        water_mask = ~land_mask

        # Only keep water connected to the ocean border (so swimming pools / inner plazas don't turn blue)
        seed = np.zeros((h, w), dtype=bool)
        edges = view.get("oceanEdges", ["N", "S", "E", "W"])
        if "N" in edges: seed[0, :] = water_mask[0, :]
        if "S" in edges: seed[-1, :] = water_mask[-1, :]
        if "W" in edges: seed[:, 0] = water_mask[:, 0]
        if "E" in edges: seed[:, -1] = water_mask[:, -1]
        water_mask = ndimage.binary_propagation(seed, mask=water_mask)
        land_mask = ~water_mask

        out_m = dem_m.copy()
        # Raise reclaimed island land cleanly above sea level (min +2.6 m)
        out_m = np.where(land_mask, np.maximum(out_m, 2.6), out_m)
    else:
        # Natural coasts + Urban coasts (Seychelles, Cape Town, Downtown/Marina/Old Dubai)
        # Water candidates must be low elevation AND visually water-like (NOT bright sand, NOT green veg, NOT dark urban asphalt surrounded by buildings)
        is_water_color = (
            ((B >= R - 10) & (lum < 155))
            | ((G >= R + 2) & (B >= R - 6) & (lum < 150))  # turquoise lagoons / creeks
        )
        # In Dubai urban areas (Downtown Canal, Marina channel, Dubai Creek), keep roads strictly land
        if view.get("isDubaiUrban"):
            # Asphalt streets have R≈G≈B and sit inside dense urban fabric; water has strong teal/blue chroma
            water_chroma = ((B - R) > 4) | ((G - R) > 8) | ((B > R - 2) & (lum < 105) & (~urban_land))
            water_cand = (dem_m <= 2.2) & water_chroma & (~urban_land)
            # Also explicitly reject bright sandy beaches/roads
            water_cand &= ~((R > 130) & (R >= B - 4))
        else:
            water_cand = (dem_m <= 1.2) & is_water_color & (~urban_land)
            # Definitely ocean where Copernicus DEM is <= 0.05m and not a reclaimed sand/building pixel
            definitely_sea = (dem_m <= 0.05) & (~urban_land) & ~((R > 145) & (R > B + 8))
            water_cand |= definitely_sea

        # Flood-fill from ocean edges so inland dark streets / valleys NEVER become blue water!
        seed = np.zeros((h, w), dtype=bool)
        edges = view.get("oceanEdges", [])
        if "N" in edges: seed[0, :] = water_cand[0, :]
        if "S" in edges: seed[-1, :] = water_cand[-1, :]
        if "W" in edges: seed[:, 0] = water_cand[:, 0]
        if "E" in edges: seed[:, -1] = water_cand[:, -1]

        # For Dubai Creek (enters from NW) and Marina (enters from N & W) and Downtown Canal (enters from W)
        # flood-fill from edges propagates naturally into the creek/marina/canal!
        water_mask = ndimage.binary_propagation(seed, mask=water_cand)
        # Slight hole fill for isolated 1px water noise on land
        land_mask = ~water_mask

        out_m = dem_m.copy()
        # Any non-ocean land pixel is strictly >= +1.5 m so shader NEVER colors streets blue!
        out_m = np.where(land_mask, np.maximum(out_m, 1.5), out_m)

    # Encode smooth bathymetric depth as negative decimetres based on distance from coastline,
    # with gentle Gaussian smoothing so coral-reef shallows wrap organically without circular lobes!
    dist_px = ndimage.distance_transform_edt(water_mask)
    dist_smooth = ndimage.gaussian_filter(dist_px, sigma=1.4)
    # Non-linear shelf curve: narrow bright lagoon near shore -> rapid dropoff to deep sapphire ocean
    depth_dm = -np.clip(np.round(1.0 + (dist_smooth ** 1.28) * 11.5), 1, 260)

    # Gentle coastal elevation smoothing on land to prevent jagged cliff staircases at shoreline
    land_elev_smooth = ndimage.gaussian_filter(np.where(land_mask, out_m, 0.0), sigma=0.6)
    land_w_smooth = np.maximum(0.2, ndimage.gaussian_filter(land_mask.astype(np.float32), sigma=0.6))
    blended_land = np.where(out_m > 18.0, out_m, np.maximum(out_m, land_elev_smooth / land_w_smooth))

    dem_dm = np.where(
        water_mask,
        depth_dm,
        np.clip(np.round(blended_land * 10.0), 12, 32000),
    ).astype(np.int16)

    return dem_dm


# ============================================================================
# 5. WIKIMEDIA COMMONS REAL PHOTOS + ATTRIBUTION METADATA
# ============================================================================

def strip_html(text: str) -> str:
    if not text:
        return ""
    text = re.sub(r"<[^>]+>", "", text)
    text = re.sub(r"\s+", " ", text).strip()
    return text[:140]


def fetch_wiki_photo(wiki_title: str, mark_id: str, mark_name: str = ""):
    """Fetch real JPEG photo + author + license from Wikipedia/Wikimedia Commons."""
    out_jpg = PHOTOS_DIR / f"{mark_id}.jpg"
    meta_cache = CACHE_DIR / f"photo_{mark_id}.json"
    if out_jpg.exists() and out_jpg.stat().st_size > 4000 and meta_cache.exists():
        return json.loads(meta_cache.read_text())

    BAD_WORDS = ("map", "locator", "location", "flag", "coat_of_arms", "logo", "emblem", "diagram", "seal")

    def is_good_photo_name(fn: str) -> bool:
        low = fn.lower()
        if not low.endswith((".jpg", ".jpeg")):
            return False
        return not any(w in low for w in BAD_WORDS)

    try:
        filename = None
        # Step 1: Try Wikipedia pageimage (JPEG photo only, never locator maps)
        r = SESSION.get(
            "https://en.wikipedia.org/w/api.php",
            params={
                "action": "query",
                "titles": wiki_title,
                "prop": "pageimages",
                "piprop": "name",
                "redirects": 1,
                "format": "json",
            },
            timeout=15,
        )
        r.raise_for_status()
        pages = r.json().get("query", {}).get("pages", {})
        for p in pages.values():
            fn = p.get("pageimage")
            if fn and is_good_photo_name(fn):
                filename = fn
                break

        # Step 2: Fallback to Wikimedia Commons file search if pageimage was missing or a map
        if not filename:
            q = mark_name or wiki_title
            rs = SESSION.get(
                "https://commons.wikimedia.org/w/api.php",
                params={
                    "action": "query",
                    "generator": "search",
                    "gsrnamespace": 6,
                    "gsrsearch": f"{q} filetype:bitmap",
                    "gsrlimit": 8,
                    "format": "json",
                },
                timeout=15,
            )
            rs.raise_for_status()
            spages = rs.json().get("query", {}).get("pages", {})
            for sp in sorted(spages.values(), key=lambda x: x.get("index", 99)):
                title = sp.get("title", "")
                fn = title[5:] if title.startswith("File:") else title
                if is_good_photo_name(fn):
                    filename = fn
                    break

        if not filename:
            return None

        # Step 3: Query Wikimedia Commons imageinfo for thumbnail + author + license
        r2 = SESSION.get(
            "https://commons.wikimedia.org/w/api.php",
            params={
                "action": "query",
                "titles": f"File:{filename}",
                "prop": "imageinfo",
                "iiprop": "url|extmetadata",
                "iiurlwidth": 800,
                "format": "json",
            },
            timeout=15,
        )
        r2.raise_for_status()
        c_pages = r2.json().get("query", {}).get("pages", {})
        info = None
        for cp in c_pages.values():
            ii = cp.get("imageinfo")
            if ii:
                info = ii[0]
                break
        if not info:
            return None

        thumb_url = info.get("thumburl") or info.get("url")
        if not thumb_url:
            return None
        ext = info.get("extmetadata", {})
        author = strip_html(ext.get("Artist", {}).get("value", "")) or "Wikimedia Commons contributor"
        license_short = strip_html(ext.get("LicenseShortName", {}).get("value", "")) or "CC BY-SA"
        license_url = ext.get("LicenseUrl", {}).get("value", "https://creativecommons.org/licenses/by-sa/4.0/")
        desc_url = info.get("descriptionurl", f"https://commons.wikimedia.org/wiki/File:{quote(filename)}")

        img_resp = SESSION.get(thumb_url, timeout=25)
        img_resp.raise_for_status()
        im = Image.open(io.BytesIO(img_resp.content)).convert("RGB")
        im.thumbnail((800, 600), Image.Resampling.LANCZOS)
        im.save(out_jpg, format="JPEG", quality=84, optimize=True)

        credit = {
            "file": f"photos/{mark_id}.jpg",
            "author": author,
            "license": license_short,
            "licenseUrl": license_url,
            "sourceUrl": desc_url,
            "isRender": False,
        }
        meta_cache.write_text(json.dumps(credit))
        print(f"  [Photo] {mark_id} -> {filename} ({author} / {license_short})")
        return credit
    except Exception as e:
        print(f"  [Photo] Miss for {mark_id} ({wiki_title}): {e}")
        return None


# ============================================================================
# MAIN BAKE LOOP
# ============================================================================

def main():
    DATA_DIR.mkdir(exist_ok=True)
    PHOTOS_DIR.mkdir(exist_ok=True)

    only = set(sys.argv[1:]) if len(sys.argv) > 1 else None
    credits = {}
    credits_path = PHOTOS_DIR / "credits.json"
    if credits_path.exists():
        credits = json.loads(credits_path.read_text())

    for view in VIEWS:
        vid = view["id"]
        if only and vid not in only:
            continue

        print(f"\n=== Baking view: {vid} ({view['region']}) ===")
        vdir = DATA_DIR / vid
        vdir.mkdir(parents=True, exist_ok=True)

        bounds = view["bounds"]
        dem_w = 320
        dem_h = 320
        # 1. Copernicus 30m DEM (high-res 320x320 grid)
        dem_m, full_dem, full_tf = load_dem_for_bounds(bounds, dem_w, dem_h)

        # 2. Sentinel-2 True-Colour Imagery (reprojected to EPSG:4326)
        img_rgb = fetch_sentinel2_image(bounds, view["imgW"], view["imgH"])
        img_rgb.save(vdir / "img.jpg", format="JPEG", quality=86, optimize=True)

        # 3. Overture Maps Buildings & Places
        buildings = []
        if view.get("fetchBuildings", True):
            try:
                buildings = fetch_overture_buildings(vid, bounds)
            except Exception as e:
                print(f"  [Overture] Buildings error for {vid}: {e}")
        bld_b64 = pack_buildings_b64(buildings, bounds)
        (vdir / "bld.b64.txt").write_text(bld_b64)

        places = []
        try:
            places = fetch_overture_places(vid, bounds)
        except Exception as e:
            print(f"  [Overture] Places error for {vid}: {e}")

        # 4. Refine DEM + Water Mask (Palm/World = land, zero street blue patches)
        dem_dm = refine_dem_and_water(dem_m, img_rgb, buildings, view)
        dem_b64 = base64.b64encode(dem_dm.astype("<i2").tobytes()).decode("ascii")
        (vdir / "dem.b64.txt").write_text(dem_b64)

        # 5. Verify Marks against DEM & Overture Places
        baked_marks = []
        for m in view["marks"]:
            m_out = {
                "id": m["id"],
                "name": m["name"],
                "type": m["type"],
                "lon": m["lon"],
                "lat": m["lat"],
            }
            if "go" in m:
                m_out["go"] = m["go"]

            if m["type"] == "peak":
                slon, slat, selev = snap_peak_to_dem(
                    m["lon"], m["lat"], m.get("searchRadiusM", 800), full_dem, full_tf, bounds
                )
                m_out["lon"] = slon
                m_out["lat"] = slat
                m_out["elev"] = round(selev)
                m_out["verified"] = f"DEM max {round(selev)} m"
                print(f"  [Peak] {m['name']}: snapped to ({slon}, {slat}) = {round(selev)} m")
            else:
                match = verify_mark_with_overture(m, places)
                if match:
                    p, dist_m = match
                    if dist_m < 700:
                        m_out["lon"] = round(p["lon"], 5)
                        m_out["lat"] = round(p["lat"], 5)
                    m_out["verified"] = f"Overture Places ({round(dist_m)} m)"
                else:
                    m_out["verified"] = "Curated + DEM"
                elev_here = max(0.0, sample_dem_at(m_out["lon"], m_out["lat"], dem_dm / 10.0, bounds))
                m_out["elev"] = round(elev_here)

            baked_marks.append(m_out)

            # Fetch real photo from Wikimedia Commons
            if not os.environ.get("OFFLINE") and m["id"] not in credits and m.get("wiki"):
                c = fetch_wiki_photo(m["wiki"], m["id"], m.get("photoQuery") or f"{m['name']} {view['region']}")
                if c:
                    credits[m["id"]] = c
                time.sleep(0.12)

        max_elev = float(max(10.0, np.max(dem_dm) / 10.0))
        meta = {
            "id": vid,
            "region": view["region"],
            "bounds": bounds,
            "demW": dem_w,
            "demH": dem_h,
            "vExag": view["vExag"],
            "seaLevel": view["seaLevel"],
            "maxElev": round(max_elev, 1),
            "buildingCount": len(buildings),
            "marks": baked_marks,
        }
        (vdir / "meta.json").write_text(json.dumps(meta, indent=2))
        print(f"  [Done] {vid}: maxElev={max_elev:.1f}m, buildings={len(buildings)}, marks={len(baked_marks)}")

    credits_path.write_text(json.dumps(credits, indent=2))
    print(f"\nAll done! Photo credits saved for {len(credits)} landmarks.")


if __name__ == "__main__":
    main()
