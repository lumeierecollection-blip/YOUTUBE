#!/usr/bin/env python3
"""Cut a small map dataset out of Natural Earth (public domain) for the HP-S1 map page.
Usage: prep_geo.py NE_DIR OUT.js
NE_DIR holds ne_10m_admin_0_countries, ne_10m_admin_1_states_provinces, ne_10m_lakes, ne_10m_rivers_lake_centerlines (.geojson).
Writes OUT.js: `window.GEO = {...}` with rings as [lon,lat] and the derived constants the video states (printed too).
"""
import json, pathlib, sys

BBOX = (-101.0, 44.0, -86.0, 53.0)


def load(d, n):
    return json.load(open(pathlib.Path(d) / f"{n}.geojson", encoding="utf-8"))


def rings(geom):
    polys = geom["coordinates"] if geom["type"] == "MultiPolygon" else [geom["coordinates"]]
    for p in polys:
        for r in p[:1]:
            yield r


def touches(r):
    xs = [p[0] for p in r]; ys = [p[1] for p in r]
    return not (max(xs) < BBOX[0] or min(xs) > BBOX[2] or max(ys) < BBOX[1] or min(ys) > BBOX[3])


def rnd(r):
    return [[round(x, 3), round(y, 3)] for x, y in r]


def main():
    ne, out = sys.argv[1], sys.argv[2]
    geo = {"countries": {}, "states": {}, "lakes": [], "mississippi": []}
    for f in load(ne, "ne_10m_admin_0_countries")["features"]:
        a = f["properties"]["ADM0_A3"]
        if a in ("USA", "CAN"):
            geo["countries"][a] = [rnd(r) for r in rings(f["geometry"]) if touches(r)]
    keep = {"Minnesota", "North Dakota", "Wisconsin", "Michigan", "Manitoba", "Ontario", "Saskatchewan"}
    for f in load(ne, "ne_10m_admin_1_states_provinces")["features"]:
        n = f["properties"]["name"]
        if n in keep and f["properties"].get("admin") in ("United States of America", "Canada"):
            geo["states"][n] = [rnd(r) for r in rings(f["geometry"]) if touches(r)]
    for f in load(ne, "ne_10m_lakes")["features"]:
        n = f["properties"].get("name") or ""
        for r in rings(f["geometry"]):
            if touches(r) and (n or len(r) > 40):
                geo["lakes"].append({"name": n, "ring": rnd(r)})
    miss_top = None
    for f in load(ne, "ne_10m_rivers_lake_centerlines")["features"]:
        if "Mississippi" in (f["properties"].get("name") or ""):
            g = f["geometry"]
            ls = g["coordinates"] if g["type"] == "MultiLineString" else [g["coordinates"]]
            for l in ls:
                geo["mississippi"].append(rnd([p for p in l if BBOX[0] < p[0] < BBOX[2] and BBOX[1] < p[1] < BBOX[3]]))
                for p in l:
                    if miss_top is None or p[1] > miss_top[1]:
                        miss_top = p
    us = load(ne, "ne_10m_admin_0_countries")
    ring = next(r for f in us["features"] if f["properties"]["ADM0_A3"] == "USA" for r in rings(f["geometry"]) if touches(r))
    near = [i for i, p in enumerate(ring) if -96 < p[0] < -94 and 48.9 < p[1] < 49.5]
    i_nw = max(near, key=lambda i: ring[i][1])
    nw = ring[i_nw]
    line1818 = []
    i = i_nw
    while i >= 0 and ring[i][0] > -101.0:
        line1818.append(ring[i])
        i -= 1
        if len(line1818) > 3 and ring[i][1] < 48.98:
            break
    line1818 = [p for p in line1818 if p[1] <= nw[1] + 1e-9]
    k = {"nw": [round(nw[0], 4), round(nw[1], 4)], "miss_top": [round(miss_top[0], 4), round(miss_top[1], 4)],
         "line1818": rnd(line1818), "parallel_lat_in_data": round(min(p[1] for p in line1818), 4),
         "gap_deg_lat": round(nw[1] - miss_top[1], 2)}
    geo["k"] = k
    pathlib.Path(out).write_text("window.GEO=" + json.dumps(geo, separators=(",", ":")) + ";\n", encoding="utf-8")
    print(json.dumps({"k": {kk: v for kk, v in k.items() if kk != "line1818"}, "line1818_pts": len(line1818),
                      "lakes": len(geo["lakes"]), "bytes": pathlib.Path(out).stat().st_size}))


if __name__ == "__main__":
    main()
