"""Red Space Facts x SOLSYS: Earth's real orbit through perihelion, rendered as the background plate of the Short.

Uses the SOLSYS shared physics (https://github.com/ThomasAFink/SOLSYS, MIT, pinned commit in batch2.mjs):
  - PlanetCatalog / AstronomicalConstants for the orbital elements (Earth a = 1.00 AU, e = 0.017) and the AU in km,
  - OrbitCalculator.ellipticalOrbit2d for every orbit drawn (Mercury to Mars, the SOLSYS inner-system set),
  - the Kepler-equation solve used by SOLSYS's own animators (animate/scenes/exoplanet_system.trueAnomalyFromMean,
    reproduced below so the heavy animate package is not imported).
Style follows SOLSYS's dark 2D product (dark_background, thin grey orbits, coloured planet dots).
Writes <out>/frames/%05d.png (1080x1920) and <out>/track.json (per frame: date, distance in million km, speed km/s).

usage: python perihelion.py <solsys_dir> <out_dir> <frames> [fps] [holdEndFrame,aphelionFrame]
Time is piecewise so the picture matches the narration: Earth stays near perihelion until holdEndFrame, reaches aphelion
(early July) at aphelionFrame, and completes the year by the last frame.
"""
from __future__ import annotations

import json
import math
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path

solsysDir, outDir, nFrames = Path(sys.argv[1]), Path(sys.argv[2]), int(sys.argv[3])
fps = int(sys.argv[4]) if len(sys.argv) > 4 else 30
keys = [int(x) for x in sys.argv[5].split(",")] if len(sys.argv) > 5 else [int(nFrames * 0.5), int(nFrames * 0.7)]
sys.path.insert(0, str(solsysDir))

import matplotlib  # noqa: E402

matplotlib.use("Agg")
import matplotlib.pyplot as plt  # noqa: E402
import numpy as np  # noqa: E402
from solsys.physics import AstronomicalConstants, OrbitCalculator, PlanetCatalog  # noqa: E402

GM_SUN = 1.32712440018e11  # km^3 s^-2 (IAU nominal solar mass parameter)
# 2027 perihelion: 3 Jan 2027 about 03 UTC (EarthSky; timeanddate gives 2 Jan 9:38 pm US Eastern = 02:38 UTC).
PERIHELION = datetime(2027, 1, 3, 2, 38, tzinfo=timezone.utc)
START_DAYS_BEFORE = 2.0  # the clip opens on 1 January


def trueAnomalyFromMean(meanAnomalyRad: float, eccentricity: float) -> float:
    """Same fixed-point Kepler solve as SOLSYS animate/scenes/exoplanet_system.py (more iterations for accuracy)."""
    meanAnomalyRad = float(meanAnomalyRad % (2 * np.pi))
    eccentricAnomaly = meanAnomalyRad
    for _ in range(30):
        eccentricAnomaly = meanAnomalyRad + eccentricity * np.sin(eccentricAnomaly)
    return float(np.arctan2(np.sqrt(1 - eccentricity**2) * np.sin(eccentricAnomaly), np.cos(eccentricAnomaly) - eccentricity))


const = AstronomicalConstants()
cat = PlanetCatalog(const)
calc = OrbitCalculator()
earth = cat.planets["Earth"]
a_km = earth.semiMajorAxisAu * const.auToKm
e = earth.eccentricity
period_days = earth.orbitalPeriodDays

W, H, DPI = 1080, 1920, 100
fig = plt.figure(figsize=(W / DPI, H / DPI), dpi=DPI)
plt.style.use("dark_background")
fig.patch.set_facecolor("#04060d")
ax = fig.add_axes((0, 0, 1, 1))
ax.set_facecolor("#04060d")
ax.set_aspect("equal")
ax.axis("off")

# Perihelion on the left of the screen: rotate the orbit so periapsis points to -x.
ROT = np.pi


def rot(x, y):
    return x * np.cos(ROT) - y * np.sin(ROT), x * np.sin(ROT) + y * np.cos(ROT)


# Faint SOLSYS-style background stars (deterministic).
rng = np.random.default_rng(7)
sx, sy = rng.uniform(-2.6, 2.6, 320), rng.uniform(-4.4, 4.4, 320)
stars = ax.scatter(sx, sy, s=rng.uniform(0.6, 4.0, 320), c="#dfe6f5", linewidths=0, zorder=0)
twPhase, twSpeed = rng.uniform(0, 2 * np.pi, 320), rng.uniform(0.15, 0.45, 320)

colors = {"Mercury": "#a39a8e", "Venus": "#d9c08a", "Earth": "#5aa2e0", "Mars": "#c9673f"}
inner = {}
for name in ("Mercury", "Venus", "Earth", "Mars"):
    p = cat.planets[name]
    ox, oy = calc.ellipticalOrbit2d(p.semiMajorAxisAu, p.eccentricity, 0.0, numPoints=720)
    ox, oy = rot(ox, oy)
    lw, al = (2.4, 0.95) if name == "Earth" else (1.0, 0.45)
    ax.plot(ox, oy, color="#6f7c99" if name != "Earth" else "#9fb4d8", lw=lw, alpha=al, zorder=1)
    inner[name] = p

# Sun at the focus (origin), glow in layers.
for r, al in ((0.16, 0.10), (0.10, 0.18), (0.06, 0.45)):
    ax.add_patch(plt.Circle((0, 0), r, color="#ffb64d", alpha=al, zorder=2, lw=0))
ax.add_patch(plt.Circle((0, 0), 0.045, color="#fff0c4", zorder=3, lw=0))
corona = plt.Circle((0, 0), 0.2, color="#ffb64d", alpha=0.14, zorder=2, lw=0)  # the Sun's glow breathes slowly
ax.add_patch(corona)

# Perihelion / aphelion markers on Earth's orbit.
q, Q = earth.semiMajorAxisAu * (1 - e), earth.semiMajorAxisAu * (1 + e)
px, py = rot(np.array([q]), np.array([0.0]))
qx, qy = rot(np.array([-Q]), np.array([0.0]))
ax.plot([0, px[0]], [0, py[0]], color="#ffc24d", lw=1.6, ls=(0, (4, 4)), alpha=0.9, zorder=2)
ax.plot([0, qx[0]], [0, qy[0]], color="#6f7c99", lw=1.2, ls=(0, (4, 4)), alpha=0.8, zorder=2)
ax.text(px[0] + 0.15, py[0] - 0.06, "CLOSEST\n3 JAN", color="#ffc24d", fontsize=17, fontweight="bold", ha="center", va="top", family="DejaVu Sans Mono", zorder=4)
ax.text(qx[0] - 0.17, qy[0] - 0.06, "FARTHEST\nEARLY JULY", color="#aab1c2", fontsize=15, ha="center", va="top", family="DejaVu Sans Mono", zorder=4)

for name in ("Mercury", "Venus", "Mars"):
    p = inner[name]
    ang = {"Mercury": 0.9, "Venus": 2.4, "Mars": 4.1}[name]
    r = p.semiMajorAxisAu * (1 - p.eccentricity**2) / (1 + p.eccentricity * np.cos(ang))
    xx, yy = rot(np.array([r * np.cos(ang)]), np.array([r * np.sin(ang)]))
    inner[name] = (p, ang, ax.scatter(xx, yy, s=46, c=colors[name], zorder=5, linewidths=0))

trail, = ax.plot([], [], color="#5aa2e0", lw=5, alpha=0.55, solid_capstyle="round", zorder=5)
earthDot = ax.scatter([0], [0], s=260, c="#5aa2e0", edgecolors="#f4f1e8", linewidths=2.0, zorder=6)
pulse = plt.Circle((0, 0), 0.05, fill=False, ec="#ffc24d", lw=2.5, alpha=0.0, zorder=6)
ax.add_patch(pulse)
dateTxt = ax.text(0, 0, "", color="#f4f1e8", fontsize=19, fontweight="bold", ha="center", va="center", family="DejaVu Sans Mono", zorder=7)
ax.text(0, -2.05, "Real orbit, true shape. Computed with SOLSYS physics.", color="#aab1c2", fontsize=13, ha="center", family="DejaVu Sans Mono", zorder=4)

frames_dir = outDir / "frames"
frames_dir.mkdir(parents=True, exist_ok=True)
track = []
hist_x, hist_y = [], []
HOLD_DAYS, APH_DAYS, END_DAYS = 10.0, period_days / 2, period_days - START_DAYS_BEFORE - 1


def smooth(u):
    u = min(1.0, max(0.0, u))
    return u * u * (3 - 2 * u)


def daysAt(f):
    a, b = keys
    if f <= a:
        return -START_DAYS_BEFORE + (HOLD_DAYS + START_DAYS_BEFORE) * f / max(1, a)
    if f <= b:
        return HOLD_DAYS + (APH_DAYS - HOLD_DAYS) * smooth((f - a) / max(1, b - a))
    return APH_DAYS + (END_DAYS - APH_DAYS) * smooth((f - b) / max(1, nFrames - 1 - b))


for f in range(nFrames):
    t_days = daysAt(f)
    M = 2 * np.pi * t_days / period_days
    nu = trueAnomalyFromMean(M, e)
    r_au = earth.semiMajorAxisAu * (1 - e**2) / (1 + e * np.cos(nu))
    x, y = rot(np.array([r_au * np.cos(nu)]), np.array([r_au * np.sin(nu)]))
    r_km = r_au * const.auToKm
    v = math.sqrt(GM_SUN * (2 / r_km - 1 / a_km))
    when = PERIHELION + timedelta(days=float(t_days))
    track.append({"date": when.strftime("%d %b").upper(), "r_mkm": round(r_km / 1e6, 2), "v_kms": round(v, 2)})
    hist_x.append(x[0]); hist_y.append(y[0])
    hist_x, hist_y = hist_x[-int(fps * 1.2):], hist_y[-int(fps * 1.2):]
    trail.set_data(hist_x, hist_y)
    earthDot.set_offsets([[x[0], y[0]]])
    ux, uy = x[0] / r_au, y[0] / r_au  # outward from the Sun: the date sits outside the orbit, clear of the markers
    dateTxt.set_position((x[0] + ux * 0.2, y[0] + uy * 0.2 - 0.03))
    dateTxt.set_ha("center")
    dateTxt.set_text(when.strftime("%d %b").upper())
    for name in ("Mercury", "Venus", "Mars"):
        p, ang0, sc = inner[name]
        ang = ang0 + 2 * np.pi * t_days / p.orbitalPeriodDays
        Mp = trueAnomalyFromMean(ang, p.eccentricity)
        rr = p.semiMajorAxisAu * (1 - p.eccentricity**2) / (1 + p.eccentricity * np.cos(Mp))
        xx, yy = rot(np.array([rr * np.cos(Mp)]), np.array([rr * np.sin(Mp)]))
        sc.set_offsets([[xx[0], yy[0]]])
    # Camera: open wide on the inner system, then settle on Earth's orbit.
    k = min(1.0, f / (fps * 6.0))
    half_w = 1.95 - 0.55 * (1 - (1 - k) ** 2)  # ease-out over the first 6 s, so the opening keeps moving
    a_key, b_key = keys
    # Keep the camera moving while Earth holds near perihelion: a slow push toward the CLOSEST marker, eased back out for the sweep.
    push = smooth((f - fps * 6.0) / max(1, a_key - fps * 6.0)) * (1 - smooth((f - a_key) / max(1, b_key - a_key)))
    half_w -= 0.22 * push
    cx = -0.38 * push
    cy = -0.35
    drift = 0.0009 * f  # the star field turns very slowly, a cue that time is passing
    tw = 0.35 + 0.6 * (0.5 + 0.5 * np.sin(twPhase + twSpeed * f))  # stars twinkle at their own rates
    stars.set_facecolors(np.column_stack([np.tile([0.875, 0.902, 0.961], (len(sx), 1)), tw]))
    stars.set_offsets(np.column_stack([sx * np.cos(drift) - sy * np.sin(drift), sx * np.sin(drift) + sy * np.cos(drift)]))
    corona.set_radius(0.22 + 0.14 * math.sin(2 * math.pi * f / (fps * 1.6)))
    pulse.set_center((x[0], y[0]))
    pulse.set_radius(0.05 + 0.05 * ((f % fps) / fps))
    pulse.set_alpha(0.6 * (1 - (f % fps) / fps) * (1 - smooth((f - a_key) / max(1, b_key - a_key))))
    ax.set_xlim(cx - half_w, cx + half_w)
    ax.set_ylim(cy - half_w * H / W, cy + half_w * H / W)
    fig.savefig(frames_dir / f"{f:05d}.png", dpi=DPI, facecolor=fig.get_facecolor())

(outDir / "track.json").write_text(json.dumps({
    "source": "SOLSYS physics (ThomasAFink/SOLSYS) PlanetCatalog Earth a=1.00 AU e=0.017; vis-viva with GM_sun",
    "perihelion_mkm": round(q * const.auToKm / 1e6, 2), "aphelion_mkm": round(Q * const.auToKm / 1e6, 2),
    "v_perihelion_kms": round(math.sqrt(GM_SUN * (2 / (q * const.auToKm) - 1 / a_km)), 2),
    "v_aphelion_kms": round(math.sqrt(GM_SUN * (2 / (Q * const.auToKm) - 1 / a_km)), 2),
    "frames": track,
}))
print(f"SOLSYS perihelion plate: {nFrames} frames, perihelion {q * const.auToKm / 1e6:.2f} Mkm")
