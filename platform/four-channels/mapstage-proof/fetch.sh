#!/usr/bin/env bash
# Fetches the pinned third-party files into $1. They are not committed here.
set -euo pipefail
o=$1; mkdir -p "$o"
ms=https://raw.githubusercontent.com/hopechen067/MapStage/de55c81d1aa3f2ada429a1c3d5eb920a74e4c36a/mapstage/tuner/assets
hb=https://raw.githubusercontent.com/aourednik/historical-basemaps/2bc211ee968eef5706857a171e68c199ae47c80f/geojson
curl -sfL "$ms/mapstage-story.js" -o "$o/mapstage-story.js"
curl -sfL "$ms/map-fx.js" -o "$o/map-fx.js"
curl -sfL "$hb/world_1938.geojson" -o "$o/world_1938.geojson"
curl -sfL https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_10m_admin_0_countries.geojson -o "$o/ne_countries.geojson"
curl -sfL https://cdn.jsdelivr.net/npm/maplibre-gl@5.24.1/dist/maplibre-gl.js -o "$o/maplibre-gl.js"
curl -sfL https://cdn.jsdelivr.net/npm/maplibre-gl@5.24.1/dist/maplibre-gl.css -o "$o/maplibre-gl.css"
ls -l "$o"
