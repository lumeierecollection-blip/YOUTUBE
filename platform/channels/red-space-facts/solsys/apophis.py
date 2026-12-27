"""Red Space Facts x SOLSYS x JPL Horizons: asteroid Apophis's 13 April 2029 Earth flyby, as the background plate.

Data: JPL Horizons (https://ssd.jpl.nasa.gov/horizons/, NASA/JPL, public), fetched on the runner at render time:
  - geocentric state vectors of 99942 Apophis around closest approach (UT, km, km/s),
  - heliocentric osculating elements of Apophis before (2029-02-01) and after (2029-07-01) the flyby, and of Earth,
  - heliocentric state vectors of Apophis and Earth through 2029 (days).
Drawing: SOLSYS shared physics (https://github.com/ThomasAFink/SOLSYS, MIT, commit pinned in batch2.mjs):
  AstronomicalConstants (AU in km), PlanetCatalog (Mercury/Venus/Mars reference orbits), OrbitCalculator.ellipticalOrbit2d,
  dark SOLSYS 2D style (dark background, thin grey orbits, coloured dots). Nothing is hand-placed: every position is
  Horizons data, every orbit is drawn from Horizons elements.

usage: python apophis.py <solsys_dir> <out_dir> <frames> <fps> <scenes.json>
scenes.json: [{"id": "s1", "from": 0, "dur": 90}, ...] in frames, measured from the voice.
Writes <out>/frames/%05d.png (1080x1920), <out>/track.json (per frame: view, UT label, altitude km) and <out>/horizons/*.txt.
"""
from __future__ import annotations

import json
import math
import sys
import time
import urllib.parse
import urllib.request
from datetime import datetime, timedelta
from pathlib import Path

solsysDir, outDir, nFrames, fps = Path(sys.argv[1]), Path(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4])
scenes = {s["id"]: s for s in json.loads(Path(sys.argv[5]).read_text())}
sys.path.insert(0, str(solsysDir))

import matplotlib  # noqa: E402

matplotlib.use("Agg")
import matplotlib.pyplot as plt  # noqa: E402
import numpy as np  # noqa: E402
from solsys.physics import AstronomicalConstants, OrbitCalculator, PlanetCatalog  # noqa: E402

const = AstronomicalConstants()
cat = PlanetCatalog(const)
calc = OrbitCalculator()
R_EARTH = 6371.0  # km, mean radius
R_GEO = 42164.0  # km from Earth's centre (35,786 km altitude)
R_MOON = 384400.0  # km, mean Earth-Moon distance

import os  # noqa: E402

# Layout test without network ONLY (never in CI): synthetic two-body data, clearly not real.
MOCK = os.environ.get("APOPHIS_MOCK") == "1"
if MOCK and os.environ.get("GITHUB_ACTIONS"):
    raise SystemExit("APOPHIS_MOCK is for local layout tests only")


def mockRows(name, p):
    from datetime import datetime as D
    fmt = lambda t: "A.D. " + t.strftime("%Y-%b-%d %H:%M:%S.0000")
    if "geocentric" in name:
        rows = []; t0 = D(2029, 4, 13, 21, 46)
        for k in range(-830, 600):
            t = t0 + timedelta(minutes=2 * k); s_ = k * 120.0
            x, y = 7.42 * s_, 38000 + 0.9e-9 * s_ ** 2 * 1000
            rows.append(["0", fmt(t), str(x), str(y), str(0.2 * x), "7.42", "0", "0"])
        return rows
    if "elements" in name:
        a, e = (0.922, 0.191) if "before" in name else ((1.10, 0.19) if "after" in name else (1.0, 0.0167))
        return [["0", "x", str(e), str(a * (1 - e)), "3.3", "204", "126", "0", "0", "0", "0", str(a), str(a * (1 + e)), str(365.25 * a ** 1.5)]]
    rows = []; t0 = D(2029, 1, 1)
    for k in range(366):
        t = t0 + timedelta(days=k); M = 2 * math.pi * (k - 102) / (365.25 if "earth" in name else 336.0)
        r = 1.0 if "earth" in name else 0.95
        rows.append(["0", fmt(t), str(r * math.cos(M)), str(r * math.sin(M)), "0", "0", "0", "0"])
    return rows


ONLY = {int(x) for x in os.environ.get("APOPHIS_ONLY", "").split(",") if x}  # local layout test: save only these frames
hdir = outDir / "horizons"
hdir.mkdir(parents=True, exist_ok=True)


def horizons(name: str, **params) -> list[list[str]]:
    """One Horizons API query; returns the CSV rows between $$SOE and $$EOE. Raw answer kept for provenance."""
    base = {"format": "json", "OBJ_DATA": "NO", "MAKE_EPHEM": "YES", "CSV_FORMAT": "YES", "REF_PLANE": "ECLIPTIC", "REF_SYSTEM": "ICRF"}
    base.update(params)
    q = "&".join(f"{k}=" + urllib.parse.quote(str(v) if k == "format" else f"'{v}'") for k, v in base.items())
    url = "https://ssd.jpl.nasa.gov/api/horizons.api?" + q
    if MOCK:
        return mockRows(name, base)
    last = None
    for attempt in range(5):
        try:
            with urllib.request.urlopen(url, timeout=60) as r:
                txt = json.loads(r.read().decode())["result"]
            break
        except Exception as e:  # network hiccup: retry, never invent data
            last = e
            time.sleep(5 * (attempt + 1))
    else:
        raise SystemExit(f"Horizons query {name} failed: {last}")
    (hdir / f"{name}.txt").write_text(url + "\n\n" + txt)
    if "$$SOE" not in txt:
        raise SystemExit(f"Horizons query {name}: no ephemeris in answer: {txt[:400]}")
    body = txt.split("$$SOE", 1)[1].split("$$EOE", 1)[0]
    return [[c.strip() for c in line.split(",")] for line in body.strip().splitlines() if line.strip()]


def ut(cal: str) -> datetime:
    # e.g. "A.D. 2029-Apr-13 21:46:00.0000"
    s = cal.replace("A.D.", "").strip()
    return datetime.strptime(s.split(".")[0], "%Y-%b-%d %H:%M:%S")


# ---- 1. geocentric flyby, UT, km ----
geo = horizons("apophis-geocentric", COMMAND="99942", CENTER="500@399", EPHEM_TYPE="VECTORS", START_TIME="2029-04-13 08:00",
               STOP_TIME="2029-04-15 00:00", STEP_SIZE="2 m", VEC_TABLE="2", OUT_UNITS="KM-S", TIME_TYPE="UT")
gt = [ut(r[1]) for r in geo]
gr = np.array([[float(r[2]), float(r[3]), float(r[4])] for r in geo])
gv = np.array([[float(r[5]), float(r[6]), float(r[7])] for r in geo])
dist = np.linalg.norm(gr, axis=1)
ica = int(np.argmin(dist))
# refine closest approach on a parabola through the three samples around the minimum
if 0 < ica < len(dist) - 1:
    y0, y1, y2 = dist[ica - 1], dist[ica], dist[ica + 1]
    off = 0.5 * (y0 - y2) / (y0 - 2 * y1 + y2)
else:
    off = 0.0
t_ca = gt[ica] + timedelta(minutes=2 * off)
d_ca = float(dist[ica] - 0.25 * (dist[ica - 1] - dist[ica + 1]) * off) if 0 < ica < len(dist) - 1 else float(dist[ica])
# Plane of the flyby: closest point straight up from Earth, motion left to right.
e1 = gr[ica] / np.linalg.norm(gr[ica])
nrm = np.cross(gr[ica], gv[ica]); nrm /= np.linalg.norm(nrm)
e2 = np.cross(e1, nrm)
if np.dot(gv[ica], e2) < 0:
    e2 = -e2
gx, gy = gr @ e2, gr @ e1  # km in the flyby plane (the path lies in it to within Earth's bending, which is in-plane)
hours = np.array([(t - t_ca).total_seconds() / 3600 for t in gt])


def geoAt(h: float):
    x = float(np.interp(h, hours, gx)); y = float(np.interp(h, hours, gy)); d = float(np.interp(h, hours, dist))
    return x, y, d


# ---- 2. heliocentric: elements before/after, Earth, and positions through the year (AU, days) ----
def elems(name, cmd, date):
    rows = horizons(name, COMMAND=cmd, CENTER="500@10", EPHEM_TYPE="ELEMENTS", START_TIME=date, STOP_TIME=date + " 00:01", STEP_SIZE="1 m", OUT_UNITS="AU-D")
    r = rows[0]
    return {"date": date, "e": float(r[2]), "q": float(r[3]), "i": float(r[4]), "om": float(r[5]), "w": float(r[6]), "a": float(r[11]), "Q": float(r[12]), "period_d": float(r[13])}


before = elems("apophis-elements-before", "99942", "2029-02-01")
after = elems("apophis-elements-after", "99942", "2029-07-01")
earthEl = elems("earth-elements", "399", "2029-04-13")


def helioVec(name, cmd):
    rows = horizons(name, COMMAND=cmd, CENTER="500@10", EPHEM_TYPE="VECTORS", START_TIME="2029-01-01", STOP_TIME="2030-01-01", STEP_SIZE="1 d", VEC_TABLE="2", OUT_UNITS="AU-D", TIME_TYPE="UT")
    return [ut(r[1]) for r in rows], np.array([[float(r[2]), float(r[3])] for r in rows])


ht, hA = helioVec("apophis-heliocentric", "99942")
_, hE = helioVec("earth-heliocentric", "399")
hdays = np.array([(t - t_ca).total_seconds() / 86400 for t in ht])


def orbitXY(el, n=720):
    """Ecliptic x, y of an orbit from Horizons elements; the radius follows SOLSYS's ellipticalOrbit2d."""
    ox, oy = calc.ellipticalOrbit2d(el["a"], el["e"], 0.0, numPoints=n)  # in-plane ellipse, focus at the Sun
    nu = np.arctan2(oy, ox); r = np.hypot(ox, oy)
    u = np.radians(el["w"]) + nu
    Om, inc = np.radians(el["om"]), np.radians(el["i"])
    return r * (np.cos(Om) * np.cos(u) - np.sin(Om) * np.sin(u) * np.cos(inc)), r * (np.sin(Om) * np.cos(u) + np.cos(Om) * np.sin(u) * np.cos(inc))


# Rotate the heliocentric scene so the encounter point sits straight below the Sun.
iE = int(np.argmin(np.abs(hdays)))
encAng = math.atan2(hE[iE, 1], hE[iE, 0])
ROT = -math.pi / 2 - encAng


def rot(x, y):
    return x * math.cos(ROT) - y * math.sin(ROT), x * math.sin(ROT) + y * math.cos(ROT)


# ---- figure ----
W, H, DPI = 1080, 1920, 100
plt.style.use("dark_background")
fig = plt.figure(figsize=(W / DPI, H / DPI), dpi=DPI)
fig.patch.set_facecolor("#04060d")
MONO = "DejaVu Sans Mono"
rng = np.random.default_rng(29)
NS = 380
sx, sy = rng.uniform(-1, 1, NS), rng.uniform(-1, 1, NS) * H / W
ss = rng.uniform(0.5, 4.0, NS)
twP, twS = rng.uniform(0, 2 * np.pi, NS), rng.uniform(0.12, 0.4, NS)

# Geocentric axes (km)
axG = fig.add_axes((0, 0, 1, 1)); axG.set_facecolor("#04060d"); axG.set_aspect("equal"); axG.axis("off")
starsG = axG.scatter([], [], s=[], c="#dfe6f5", linewidths=0, zorder=0)
th = np.linspace(0, 2 * np.pi, 721)
geoRing, = axG.plot(R_GEO * np.cos(th), R_GEO * np.sin(th), color="#7fd6ff", lw=2.2, ls=(0, (6, 5)), alpha=0.0, zorder=2)
geoLbl = axG.text(0, -R_GEO + 2600, "GEOSYNCHRONOUS ORBIT\n35,786 km UP · 1 LAP A DAY", color="#7fd6ff", fontsize=17, fontweight="bold", ha="center", va="bottom", family=MONO, alpha=0.0, zorder=4)
moonRing, = axG.plot(R_MOON * np.cos(th), R_MOON * np.sin(th), color="#aab1c2", lw=1.6, ls=(0, (3, 6)), alpha=0.0, zorder=2)
moonLbl = axG.text(R_MOON * 0.80, -R_MOON * 0.58, "MOON'S AVERAGE\nDISTANCE\n384,400 km", color="#aab1c2", fontsize=17, ha="right", va="center", family=MONO, alpha=0.0, zorder=4)
for rr, al in ((R_EARTH * 1.9, 0.06), (R_EARTH * 1.45, 0.12), (R_EARTH * 1.18, 0.22)):
    axG.add_patch(plt.Circle((0, 0), rr, color="#5aa2e0", alpha=al, lw=0, zorder=3))
axG.add_patch(plt.Circle((0, 0), R_EARTH, color="#2f6fb0", lw=0, zorder=4))
axG.add_patch(plt.Circle((R_EARTH * 0.18, R_EARTH * 0.22), R_EARTH * 0.78, color="#5aa2e0", alpha=0.55, lw=0, zorder=4))
earthLbl = axG.text(0, -R_EARTH - 2500, "EARTH\nTO SCALE", color="#f4f1e8", fontsize=15, ha="center", va="top", family=MONO, zorder=5)
pathAll, = axG.plot(gx, gy, color="#ff7a6b", lw=1.4, ls=(0, (2, 5)), alpha=0.55, zorder=3)
trail, = axG.plot([], [], color="#ff4d3d", lw=4.5, alpha=0.9, solid_capstyle="round", zorder=5)
glow = axG.scatter([0], [0], s=900, c="#ff4d3d", alpha=0.18, linewidths=0, zorder=5)
dotA = axG.scatter([0], [0], s=150, c="#fff0c4", edgecolors="#ff4d3d", linewidths=2.5, zorder=6)
lblA = axG.text(0, 0, "APOPHIS", color="#fff0c4", fontsize=18, fontweight="bold", ha="left", va="center", family=MONO, zorder=7)
caMark, = axG.plot([0, 0], [R_EARTH, d_ca], color="#ffc24d", lw=2.0, ls=(0, (4, 4)), alpha=0.0, zorder=3)
caLbl = axG.text(2600, (R_EARTH + d_ca) / 2, "", color="#ffc24d", fontsize=18, fontweight="bold", ha="left", va="center", family=MONO, alpha=0.0, zorder=7)

# Heliocentric axes (AU)
axH = fig.add_axes((0, 0, 1, 1)); axH.set_facecolor("#04060d"); axH.set_aspect("equal"); axH.axis("off")
starsH = axH.scatter([], [], s=[], c="#dfe6f5", linewidths=0, zorder=0)
for name in ("Mercury", "Venus", "Mars"):
    p = cat.planets[name]
    ox, oy = calc.ellipticalOrbit2d(p.semiMajorAxisAu, p.eccentricity, 0.0, numPoints=480)
    axH.plot(ox, oy, color="#6f7c99", lw=1.0, alpha=0.35, zorder=1)
ex, ey = rot(*orbitXY(earthEl)); axH.plot(ex, ey, color="#9fb4d8", lw=2.2, alpha=0.9, zorder=2)
bx, by = rot(*orbitXY(before)); oldOrb, = axH.plot(bx, by, color="#7fd6ff", lw=2.6, ls=(0, (5, 4)), alpha=0.95, zorder=3)
axx, axy = rot(*orbitXY(after))
newOrb, = axH.plot([], [], color="#ff4d3d", lw=3.4, alpha=0.95, zorder=4)
for rr, al in ((0.16, 0.10), (0.10, 0.18), (0.06, 0.45)):
    axH.add_patch(plt.Circle((0, 0), rr, color="#ffb64d", alpha=al, zorder=2, lw=0))
axH.add_patch(plt.Circle((0, 0), 0.045, color="#fff0c4", zorder=3, lw=0))
axH.text(0, 0.12, "SUN", color="#fff0c4", fontsize=15, ha="center", family=MONO, zorder=5)
oldLbl = axH.text(0, 0, f"BEFORE: {before['period_d'] / 365.25:.2f}-YEAR ORBIT", color="#7fd6ff", fontsize=18, fontweight="bold", ha="center", family=MONO, zorder=6)
newLbl = axH.text(0, 0, f"AFTER: {after['period_d'] / 365.25:.2f}-YEAR ORBIT", color="#ff7a6b", fontsize=18, fontweight="bold", ha="center", family=MONO, alpha=0.0, zorder=6)
earthOrbLbl = axH.text(0, 0, "EARTH", color="#9fb4d8", fontsize=16, ha="center", family=MONO, zorder=6)
dotE = axH.scatter([0], [0], s=170, c="#5aa2e0", edgecolors="#f4f1e8", linewidths=1.8, zorder=7)
dotH = axH.scatter([0], [0], s=110, c="#fff0c4", edgecolors="#ff4d3d", linewidths=2.2, zorder=8)
flash = plt.Circle((0, 0), 0.05, fill=False, ec="#ffc24d", lw=3, alpha=0.0, zorder=8); axH.add_patch(flash)

# place labels on the orbits: farthest point of each orbit from the encounter side
def labelAt(xs, ys, dy):
    k = int(np.argmax(ys)); return xs[k], ys[k] + dy


newLbl.set_position(labelAt(axx, axy, 0.10))
k = int(np.argmin(np.hypot(bx, by))); _u = -np.array([bx[k], by[k]]) / math.hypot(bx[k], by[k])
oldLbl.set_position((bx[k] + 0.30 * _u[0], by[k] + 0.30 * _u[1])); oldLbl.set_ha("center"); oldLbl.set_va("center"); oldLbl.set_text(f"BEFORE:\n{before['period_d'] / 365.25:.2f}-YEAR\nORBIT")
k = int(np.argmin(ex)); earthOrbLbl.set_position((ex[k] - 0.02, ey[k] + 0.05)); earthOrbLbl.set_ha("right")


def smooth(u):
    u = min(1.0, max(0.0, u)); return u * u * (3 - 2 * u)


def sc(id_):
    s = scenes[id_]; return s["from"], s["from"] + s["dur"]


def prog(f, id_):
    a, b = sc(id_); return min(1.0, max(0.0, (f - a) / max(1, b - a)))


def which(f):
    for id_, s in scenes.items():
        if s["from"] <= f < s["from"] + s["dur"]:
            return id_
    return list(scenes)[-1]


# Geocentric time (hours from closest approach) and camera half-width (km) per scene.
GEO_PLAN = {
    "s1": (-10.0, -6.0, 200000, 180000),
    "s2": (-6.0, -2.5, 180000, 80000),
    "s3": (-2.5, 0.6, 78000, 56000),
    "s5": (0.6, 13.0, 56000, 470000),
    "s6": (13.0, 14.0, 470000, 470000),
}
frames_dir = outDir / "frames"; frames_dir.mkdir(parents=True, exist_ok=True)
track = []
for f in range(nFrames):
    sid = which(f)
    p = prog(f, sid)
    tw = 0.3 + 0.6 * (0.5 + 0.5 * np.sin(twP + twS * f))
    cols = np.column_stack([np.tile([0.875, 0.902, 0.961], (NS, 1)), tw])
    if sid == "s4":
        axG.set_visible(False); axH.set_visible(True)
        # Real positions from Horizons: 75 days before the flyby to 150 days after.
        d = -75 + 225 * smooth(p)
        ax_, ay_ = rot(float(np.interp(d, hdays, hA[:, 0])), float(np.interp(d, hdays, hA[:, 1])))
        ex_, ey_ = rot(float(np.interp(d, hdays, hE[:, 0])), float(np.interp(d, hdays, hE[:, 1])))
        dotH.set_offsets([[ax_, ay_]]); dotE.set_offsets([[ex_, ey_]])
        if d >= 0:
            # draw the new orbit from the encounter point onward, as fast as the label needs
            n = int(len(axx) * smooth(min(1.0, d / 60)))
            px_, py_ = rot(hE[iE, 0], hE[iE, 1])
            k0 = int(np.argmin(np.hypot(axx - px_, axy - py_)))
            idx = [(k0 + j) % len(axx) for j in range(n)]
            newOrb.set_data(axx[idx], axy[idx])
            newLbl.set_alpha(smooth(d / 40)); oldOrb.set_alpha(0.95 - 0.5 * smooth(d / 60)); oldLbl.set_alpha(1 - 0.5 * smooth(d / 60))
        else:
            newOrb.set_data([], []); newLbl.set_alpha(0.0); oldOrb.set_alpha(0.95); oldLbl.set_alpha(1.0)
        fl = max(0.0, 1 - abs(d) / 12)
        cx_, cy_ = rot(hE[iE, 0], hE[iE, 1])
        flash.set_center((cx_, cy_)); flash.set_radius(0.05 + 0.18 * (1 - fl)); flash.set_alpha(fl)
        hw = 1.78 - 0.05 * p
        starsH.set_offsets(np.column_stack([sx * 2.6, sy * 2.6])); starsH.set_sizes(ss); starsH.set_facecolors(cols)
        axH.set_xlim(-hw, hw); cyH = 0.0; axH.set_ylim(cyH - hw * H / W, cyH + hw * H / W)
        when = ht[0] + timedelta(days=float(d - hdays[0]))
        track.append({"view": "helio", "date": when.strftime("%d %b %Y").upper(), "alt_km": None})
    else:
        axG.set_visible(True); axH.set_visible(False)
        h0, h1, w0, w1 = GEO_PLAN.get(sid, (13.0, 14.0, 470000, 470000))
        e = smooth(p) if sid in ("s5",) else p
        h = h0 + (h1 - h0) * e
        x, y, dd = geoAt(h)
        hw = w0 + (w1 - w0) * smooth(p)
        cyG = 0.055 * hw if sid in ("s1", "s2", "s3") else -0.15 * hw
        axG.set_xlim(-hw, hw); axG.set_ylim(cyG - hw * H / W, cyG + hw * H / W)
        starsG.set_offsets(np.column_stack([sx * hw, cyG + sy * hw])); starsG.set_sizes(ss); starsG.set_facecolors(cols)
        m = (hours >= h - 1.2) & (hours <= h)
        trail.set_data(gx[m], gy[m])
        dotA.set_offsets([[x, y]]); glow.set_offsets([[x, y]])
        glow.set_sizes([900 + 300 * math.sin(2 * math.pi * f / fps)])
        lblA.set_position((x + 0.035 * hw, y + 0.02 * hw))
        geoA = 0.0 if sid in ("s1", "s2") and p < 0.75 else 1.0
        if sid == "s2":
            geoA = smooth((p - 0.75) / 0.25)
        geoRing.set_alpha(0.9 * geoA); geoLbl.set_alpha(geoA)
        caA = smooth((h + 0.05) / 0.2) if sid in ("s3", "s5") else 0.0
        if sid == "s5":
            caA *= 1 - smooth(p / 0.3)
        caMark.set_alpha(caA); caLbl.set_alpha(caA); caLbl.set_text(f"{d_ca - R_EARTH:,.0f} km\nABOVE THE SURFACE")
        mA = smooth((p - 0.35) / 0.4) if sid == "s5" else (1.0 if sid == "s6" else 0.0)
        moonRing.set_alpha(0.8 * mA); moonLbl.set_alpha(mA)
        earthLbl.set_alpha(1.0 if hw < 150000 else 0.0)
        geoLbl.set_fontsize(17 if hw < 150000 else 12)
        lblA.set_fontsize(18)
        when = t_ca + timedelta(hours=h)
        track.append({"view": "geo", "date": when.strftime("%d %b %Y %H:%M UTC").upper(), "alt_km": round(dd - R_EARTH)})
    if ONLY and f not in ONLY:
        continue
    fig.savefig(frames_dir / f"{f:05d}.png", dpi=DPI, facecolor=fig.get_facecolor())

# Thumbnail plates (landscape 1280x720 with Earth right of centre, portrait 1080x1920): Apophis at closest approach.
def thumbPlate(path, w, h, cx, cy, hw, geoLabel=True):
    fig.set_size_inches(w / DPI, h / DPI)
    axG.set_visible(True); axH.set_visible(False)
    x, y, _ = geoAt(0.0)
    m = (hours >= -1.6) & (hours <= 0.0)
    trail.set_data(gx[m], gy[m]); dotA.set_offsets([[x, y]]); glow.set_offsets([[x, y]]); glow.set_sizes([1400]); dotA.set_sizes([260])
    lblA.set_position((x + 0.04 * hw, y + 0.03 * hw)); lblA.set_fontsize(26)
    geoRing.set_alpha(0.95); geoLbl.set_alpha(1.0); geoLbl.set_fontsize(22 if geoLabel else 20); geoLbl.set_text("GEOSYNCHRONOUS\nSATELLITES")
    caMark.set_alpha(0.0); caLbl.set_alpha(0.0); moonRing.set_alpha(0.0); moonLbl.set_alpha(0.0); earthLbl.set_alpha(0.0)
    asp = h / w
    axG.set_xlim(cx - hw, cx + hw); axG.set_ylim(cy - hw * asp, cy + hw * asp)
    starsG.set_offsets(np.column_stack([cx + sx * hw, cy + sy * hw * asp * W / H])); starsG.set_facecolors(np.column_stack([np.tile([0.875, 0.902, 0.961], (NS, 1)), np.full(NS, 0.7)]))
    fig.savefig(path, dpi=DPI, facecolor=fig.get_facecolor())


thumbPlate(outDir / "thumb-plate-h.png", 1280, 720, -40000, 4000, 90000, geoLabel=False)
thumbPlate(outDir / "thumb-plate-v.png", 1080, 1920, 0, 20000, 52000)

summary = {
    "source": "JPL Horizons (NASA/JPL) vectors and osculating elements fetched at render time; drawn with SOLSYS physics (MIT).",
    "closest_approach_utc": t_ca.strftime("%Y-%m-%d %H:%M UTC"), "closest_distance_center_km": round(d_ca), "closest_altitude_km": round(d_ca - R_EARTH),
    "speed_at_closest_kms": round(float(np.linalg.norm(gv[ica])), 2),
    "before": before, "after": after, "earth": earthEl,
    "geo_radius_km": R_GEO, "moon_mean_distance_km": R_MOON,
    "frames": track,
}
(outDir / "track.json").write_text(json.dumps(summary))
print(f"Apophis plate: {nFrames} frames; closest {summary['closest_approach_utc']} at {summary['closest_altitude_km']} km altitude; "
      f"period {before['period_d']:.1f} d -> {after['period_d']:.1f} d")
