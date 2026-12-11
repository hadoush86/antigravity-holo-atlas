# Holo Atlas

Interactive 3D hologram diorama map of **Seychelles**, **Cape Town & Winelands**, and **Dubai** — running 100% in the browser from real geographic datasets with **no build step and no server code**.

## File Structure

```text
holo-atlas/
├── index.html          # Responsive PWA shell, HUD, cards, modals & foldable CSS
├── engine.js           # Three.js r147 single-canvas WebGL engine, shaders, camera, hologram
├── fantasy.js          # 12 original 3D fantasy creatures, 9 elements, foil trading cards & hunt
├── info.js             # Regions, views, time zones, vivid paper palettes & landmark descriptions
├── manifest.json       # Web App Manifest for home screen installation
├── vendor/
│   └── three.min.js    # Three.js r147 static bundle
├── icons/              # apple-touch-icon.png (180), icon-192.png, icon-512.png, favicon.svg
├── data/<view_id>/     # Per-view baked real geographic data:
│   ├── img.jpg         # Sentinel-2 Cloudless true-colour satellite imagery (EPSG:4326)
│   ├── dem.b64.txt     # Base64 int16 elevation in decimetres (Copernicus 30 m DEM)
│   ├── bld.b64.txt     # Base64 packed Overture Maps extruded building footprints + heights
│   └── meta.json       # Bounds, vertical exaggeration, sea level & verified landmark pins
├── photos/             # Cached Wikimedia Commons landmark photos + credits.json attributions
└── scripts/
    └── bake.py         # Offline Python data pipeline (Sentinel-2 + Copernicus DEM + Overture + Commons)
```

## Running Locally

Serve the folder with any static file server (e.g., `python3 -m http.server 8080`) and open `http://localhost:8080`.

## Re-running the Offline Bake Pipeline

```bash
pip install numpy Pillow rasterio overturemaps pyarrow requests shapely scipy
python3 scripts/bake.py
```

## Data Credits & Privacy

- **Satellite Imagery:** Sentinel-2 Cloudless (ESA / EOX IT Services)
- **Elevation:** Copernicus 30 m Global DEM (GLO-30)
- **Buildings & Places:** Overture Maps Foundation
- **Photography:** Wikimedia Commons (individual authors & licences credited on each card)
- **Privacy:** Zero analytics or tracking. Front-camera Hologram head tracking runs 100% on-device.
