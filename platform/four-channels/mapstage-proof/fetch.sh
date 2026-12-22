#!/usr/bin/env bash
# Fetches the pinned third-party files into $1. They are not committed here.
set -euo pipefail
o=$1; mkdir -p "$o"
ms=https://raw.githubusercontent.com/hopechen067/MapStage/de55c81d1aa3f2ada429a1c3d5eb920a74e4c36a/mapstage/tuner/assets
curl -sfL "$ms/mapstage-story.js" -o "$o/mapstage-story.js"
curl -sfL "$ms/map-fx.js" -o "$o/map-fx.js"
ne=https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson
curl -sfL "$ne/ne_10m_admin_0_countries.geojson" -o "$o/ne_countries.geojson"
curl -sfL "$ne/ne_10m_ocean.geojson" -o "$o/ne_ocean.geojson"
# OpenHistoricalMap (CC0): Poland 22 June 1924 to 1 November 1938, and Poland from August 1945.
for i in 1 2 3 4 5; do
  curl -sf -m 200 https://overpass-api.openhistoricalmap.org/api/interpreter --data-urlencode 'data=[out:json][timeout:180];relation(id:2692205,2692206);out geom;' -o "$o/ohm.json" && break || sleep 30
done
curl -sfL https://cdn.jsdelivr.net/npm/maplibre-gl@5.24.1/dist/maplibre-gl.js -o "$o/maplibre-gl.js"
curl -sfL https://cdn.jsdelivr.net/npm/maplibre-gl@5.24.1/dist/maplibre-gl.css -o "$o/maplibre-gl.css"
ls -l "$o"
