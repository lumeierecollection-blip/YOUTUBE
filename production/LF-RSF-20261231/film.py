"""Storyboard and renderer of "The Galaxy Crash That May Never Happen".

  python film.py board  TIMELINE OUTDIR                 storyboard.md + camera-plan.json
  python film.py stills TIMELINE ASSETS OUTDIR          one frame per shot (mid point)
  python film.py frames TIMELINE ASSETS OUT.mp4 --range A:B [--jobs N]
  python film.py thumb  ASSETS OUT.png
"""
import argparse
import json
import math
import multiprocessing as mp
import os
import re
import subprocess
import sys

import cv2
import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import engine as E
import sim as S
from engine import AMBER, CORAL, CYAN, DIM, H, TEXT, VIOLET, W, ss, lerp, vec

TL = None          # timeline
AS = {}            # pictures
SIM = {}           # simulation runs
SHOTS = []         # storyboard, filled below

# ------------------------------------------------------------------------------------------------ models
_CACHE = {}


def galaxy(kind, n=170000):
    """A detailed, static spiral used for present-day shots (artistic model, not the simulation)."""
    k = (kind, n)
    if k in _CACHE:
        return _CACHE[k]
    cfg = {"mw": (11, 4.2, 4, 3.6, 1.0), "m31": (12, 5.6, 2, 3.0, 1.25), "m33": (13, 2.2, 2, 2.2, 0.45), "lmc": (14, 1.6, 1, 1.5, 0.35)}[kind]
    seed, scale, arms, wind, size = cfg
    rng = np.random.default_rng(seed)

    def arm_disk(m, spread, zs):
        r = np.clip(rng.gamma(2.0, scale * 0.75, m), 0.2, scale * 4.6)
        a = rng.integers(0, arms, m) * 2 * math.pi / arms + wind * np.log(r + 0.6)
        th = a + rng.normal(0, spread, m) * (1 + 1.2 * np.exp(-r / 3))
        return np.stack([r * np.cos(th), rng.normal(0, zs, m) * (1 + np.exp(-r / 4) * 2), r * np.sin(th)], 1), r

    warm, pale, blue, pink = np.array([1.0, 0.80, 0.55]), np.array([0.92, 0.90, 0.95]), np.array([0.48, 0.66, 1.0]), np.array([1.0, 0.45, 0.55])
    nb = int(n * 0.16)
    bulge = rng.normal(0, 1, (nb, 3)) * (scale * 0.22) * rng.gamma(1.5, 0.7, nb)[:, None]
    bulge[:, 1] *= 0.6
    P, C = [bulge], [np.tile(warm * 0.17, (nb, 1))]
    p, r = arm_disk(int(n * 0.38), 0.55, 0.22)
    mix = ss_arr(r / (scale * 2.6))[:, None]
    P.append(p)
    C.append((warm * (1 - mix) + pale * mix) * 0.09)
    p, r = arm_disk(int(n * 0.28), 0.17, 0.14)
    P.append(p)
    C.append(np.tile(blue * 0.16, (len(p), 1)) * rng.uniform(0.6, 1.5, (len(p), 1)))
    # star-forming knots along the arms
    kp, _ = arm_disk(260, 0.10, 0.08)
    idx = rng.integers(0, len(kp), int(n * 0.05))
    P.append(kp[idx] + rng.normal(0, 0.18, (len(idx), 3)))
    C.append(np.where(rng.random((len(idx), 1)) < 0.45, pink * 0.22, blue * 0.3))
    # outer halo of faint stars
    nh = int(n * 0.04)
    d = rng.normal(0, 1, (nh, 3))
    d /= np.linalg.norm(d, axis=1)[:, None]
    P.append(d * (rng.gamma(2.0, scale * 2.0, nh))[:, None])
    C.append(np.tile(pale * 0.07, (nh, 1)))
    P = (np.concatenate(P) * size).astype(np.float32)
    C = np.concatenate(C).astype(np.float32)
    perm = rng.permutation(len(P))
    _CACHE[k] = (P[perm], C[perm])
    return _CACHE[k]


def ss_arr(x):
    x = np.clip(x, 0, 1)
    return x * x * (3 - 2 * x)


def rot(incl, node, spin):
    ci, si, cn, sn, c, s = math.cos(incl), math.sin(incl), math.cos(node), math.sin(node), math.cos(spin), math.sin(spin)
    Rs = np.array([[c, 0, -s], [0, 1, 0], [s, 0, c]])
    Rx = np.array([[1, 0, 0], [0, ci, -si], [0, si, ci]])
    Ry = np.array([[cn, 0, sn], [0, 1, 0], [-sn, 0, cn]])
    return (Ry @ Rx @ Rs).astype(np.float32)


ORIENT = {"mw": (0.15, 0.0), "m31": (1.05, 0.7), "m33": (0.6, 2.2), "lmc": (0.8, 4.0)}


def put_galaxy(F, kind, center, ref, T=0.0, scale=1.0, gain=1.0, n=170000, incl=None, node=None):
    P, C = galaxy(kind, n)
    i, nd = ORIENT[kind]
    M = rot(i if incl is None else incl, nd if node is None else node, T * 0.012)
    pos = (P * scale) @ M.T + np.asarray(center, np.float32)
    F.particles(pos, C, ref, gain=gain, soft_every=4, soft_gain=0.55)
    core = {"mw": (1.0, 0.78, 0.5), "m31": (1.0, 0.76, 0.48), "m33": (0.6, 0.7, 1.0), "lmc": (0.7, 0.75, 1.0)}[kind]
    size = {"mw": 1.0, "m31": 1.25, "m33": 0.45, "lmc": 0.35}[kind] * scale
    F.glow(center, 2.2 * size, core, 0.55 * gain)
    F.glow(center, 9.0 * size, core, 0.07 * gain, core=False)


def sim_state(name, t):
    s = SIM[name]
    x = min(max(t / S.SNAP, 0), len(s["snaps"]) - 1.001)
    i = int(x)
    a = x - i
    return s["snaps"][i] * (1 - a) + s["snaps"][i + 1] * a, s["c1"][i] * (1 - a) + s["c1"][i + 1] * a, s["c2"][i] * (1 - a) + s["c2"][i + 1] * a


def sim_colors(name):
    k = ("col", name)
    if k not in _CACHE:
        s = SIM[name]
        n1, n = s["n1"], len(s["r"])
        rng = np.random.default_rng(5)
        mix = ss_arr(s["r"] / 14.0)[:, None]
        warm = np.array([1.0, 0.84, 0.62])
        c = np.empty((n, 3))
        c[:n1] = warm * (1 - mix[:n1]) + np.array([0.42, 0.68, 1.0]) * mix[:n1]
        c[n1:] = warm * (1 - mix[n1:]) + np.array([1.0, 0.62, 0.36]) * mix[n1:]
        _CACHE[k] = (c * 0.17 * rng.uniform(0.4, 1.6, (n, 1))).astype(np.float32)
    return _CACHE[k]


def put_sim(F, name, t, ref, gain=1.0, enlarge=1.0):
    p, c1, c2 = sim_state(name, t)
    if enlarge != 1.0:
        n1 = SIM[name]["n1"]
        p = np.concatenate([c1 + (p[:n1] - c1) * enlarge, c2 + (p[n1:] - c2) * enlarge]).astype(np.float32)
    F.particles(p, sim_colors(name), ref, gain=gain, soft_every=3, soft_gain=0.6, fall=0.7)
    for c in (c1, c2):
        F.glow(c, 2.4 * enlarge, (1.0, 0.78, 0.52), 0.55 * gain)
        F.glow(c, 9.0 * enlarge, (0.9, 0.7, 0.55), 0.06 * gain, core=False)
    return p, c1, c2


# ------------------------------------------------------------------------------------------------ helpers
STARS = None


def base(cam, stars=1.0):
    global STARS
    if STARS is None:
        STARS = E.stars_shell()
    F = E.Frame(cam)
    F.sky(STARS, stars)
    F.band(min(1.0, 0.55 + 0.45 * stars))
    return F


def orbit_cam(target, dist, az, el, fov=46, roll=0.0):
    t = np.asarray(target, np.float32)
    eye = t + dist * vec(math.cos(el) * math.sin(az), math.sin(el), math.cos(el) * math.cos(az))
    return E.Cam(eye, t, fov, roll)


def big(D, s, sub, t, y=820, color=TEXT, size=88, x=W / 2, anchor="ma", out=None):
    """A headline number or phrase that rises in."""
    a = ss(t, 0.0, 0.45) * (1 - ss(t, out - 0.3, out) if out else 1)
    D.text((x, y + 24 * (1 - a)), s, size, color, a, "SG7", anchor)
    if sub:
        D.text((x, y + size * 1.14 + 24 * (1 - a)), sub, max(30, int(size * 0.34)), DIM, a, "SG5", anchor)


def label(D, cam, p, s, t, color=TEXT, dx=60, dy=-70, size=34, sub=None):
    x, y, z = cam.project(p)
    if z[0] <= 0.1:
        return
    a = ss(t, 0, 0.5)
    x, y = float(x[0]), float(y[0])
    ex, ey = x + dx * a, y + dy * a
    D.line([(x, y), (ex, ey), (ex + (26 if dx > 0 else -26), ey)], color, 2, a, False)
    D.dot((x, y), 5, color, a)
    an = "ls" if dx > 0 else "rs"
    D.text((ex + (34 if dx > 0 else -34), ey + 8), s, size, color, a, "SG7", an)
    if sub:
        D.text((ex + (34 if dx > 0 else -34), ey + 20), sub, 24, DIM, a, "JB7", "la" if dx > 0 else "ra")


def counter(D, gyr, t):
    a = ss(t, 0, 0.6)
    D.text((W - 70, 58), f"+{gyr:4.1f}", 74, AMBER, a, "JB7", "ra")
    D.text((W - 70, 144), "BILLION YEARS FROM NOW", 22, DIM, a, "JB7", "ra", 2)


def chip(D, status, t, source):
    name, col = E.STATUS[status]
    a = ss(t, 0.05, 0.4)
    f = E.fnt("JB7", 24)
    w = sum(f.getlength(c) + 3 for c in name)
    D.rect([56, 52, 56 + w + 52, 100], "#04060d", 0.72 * a, 8)
    D.rect([56, 52, 56 + w + 52, 100], col, 0.9 * a, 8, outline=2)
    D.dot((78, 76), 6, col, a)
    D.text((96, 63), name, 24, col, a, "JB7", "la", 3, False)
    if source:
        D.text((58, H - 52), source, 21, DIM, 0.9 * a, "JB7", "ls")


def pic(name):
    return AS[name]


def photo(F_img, cam, name, center, width, yaw=0.0, pitch=0.0, alpha=1.0):
    return E.card(F_img, cam, pic(name), center, width, yaw, pitch, alpha)


def cap(D, quad, title, credit, t):
    """Caption under a picture card."""
    if quad is None:
        return
    a = ss(t, 0.2, 0.8)
    x = float(min(quad[0][0], quad[3][0]))
    y = float(max(quad[2][1], quad[3][1]))
    x, y = max(60, x), min(H - 120, y + 18)
    D.text((x, y), title, 30, TEXT, a, "SG7")
    D.text((x, y + 40), credit, 19, DIM, a, "JB7")


# ------------------------------------------------------------------------------------------------ shots
def shot(pid, cue, status, source="", camera="", visual=""):
    def deco(fn):
        SHOTS.append(dict(p=pid, cue=cue, status=status, source=source, camera=camera, visual=visual, fn=fn))
        return fn
    return deco


def sim_shot(t, u, name, t0, t1, az0, az1, el0, el1, d0, d1, follow="mid", fov=46, gain=1.0, enlarge=1.0, frame_k=1.45, side=False):
    gyr = lerp(t0, t1, u)
    _, c1, c2 = sim_state(name, gyr)
    tg = {"mid": (c1 + c2) / 2, "mw": c1, "m31": c2, "bary": np.zeros(3)}[follow]
    d = lerp(d0, d1, ss(u))
    if follow == "mid":
        d = max(d, float(np.linalg.norm(c2 - c1)) * frame_k)
    if side:
        v = c2 - c1
        turn = math.atan2(float(v[0]), float(v[2])) + math.pi / 2
        az0, az1 = az0 + turn, az1 + turn
    cam = orbit_cam(tg, d, lerp(az0, az1, u), lerp(el0, el1, ss(u)), fov)
    F = base(cam, 0.8)
    p, c1, c2 = put_sim(F, name, gyr, d, gain, enlarge)
    return cam, F, p, c1, c2, gyr


MW0, M31 = vec(0, 0, 0), vec(205, 12, -60)      # present-day shots: separation compressed for framing (labelled)


# ---- p01 cold open ---------------------------------------------------------------------------------
@shot("p01", 0, "model", "Simplified model for this film. Scenario after van der Marel et al. 2012", "slow push and 40 deg orbit around the first pass", "two simulated galaxies collide, first close pass")
def s01(t, u, d, D):
    cam, F, p, c1, c2, g = sim_shot(t, u, "head", 3.55, 4.15, 0.3, 0.75, 1.0, 0.75, 190, 120)
    img = F.hdr(1.25)
    counter(D, g, t)
    return img


@shot("p01", "vast", "model", "Simplified model for this film", "low grazing fly-by along a tidal tail", "tidal tails thrown out of both disks")
def s02(t, u, d, D):
    cam, F, p, c1, c2, g = sim_shot(t, u, "head", 4.15, 4.75, 1.6, 2.3, 0.35, 0.18, 110, 150)
    img = F.hdr(1.25)
    counter(D, g, t)
    return img


@shot("p01", "sun", "hypo", "One test particle tagged as a stand-in for the Sun", "camera rides with the tagged star", "the Sun's stand-in is flung outward")
def s03(t, u, d, D):
    s = SIM["head"]
    i = _sun_index()
    gyr = lerp(3.7, 5.3, u)
    x = gyr / S.SNAP
    k = int(x)
    q = s["snaps"][k][i] * (1 - (x - k)) + s["snaps"][k + 1][i] * (x - k)
    _, c1, c2 = sim_state("head", gyr)
    cam = orbit_cam((c1 + c2) / 2 * 0.5 + q * 0.5, lerp(100, 190, u), 2.4 + 0.3 * u, 0.6, 46)
    F = base(cam, 0.8)
    put_sim(F, "head", gyr, 130)
    img = F.hdr(1.1)
    trail = s["snaps"][max(0, k - 45):k + 1, i]
    D.line3(cam, trail, CORAL, 3, 0.9)
    label(D, cam, q, "a Sun-like star", t, CORAL, 80, -90)
    counter(D, gyr, 9)
    return img


@shot("p01", "for", "art", "", "dolly past three layered illustration plates", "NASA's 2012 artist's illustrations of the merger sky")
def s04(t, u, d, D):
    cam = E.Cam((lerp(-7, 6, ss(u)), 0.6, -21 + 3 * u), (lerp(-2, 2, u), 0, 0), 46)
    img = base(cam).hdr(1.0)
    photo(img, cam, "opo_2", (-13, 1.0, 7), 13, 0.35, alpha=ss(t, 0, .5))
    photo(img, cam, "opo_375", (12, -0.5, 5), 13, -0.35, alpha=ss(t, .3, .9))
    q = photo(img, cam, "opo_39", (0, 0.2, 0), 15, -0.08 + 0.16 * u, alpha=ss(t, .1, .6))
    cap(D, q, "For more than a decade: the expected future", "Illustration: NASA, ESA, Levay & van der Marel, Hallas, Mellinger (CC BY 4.0)", t)
    return img


@shot("p01", "but", "model", "Simplified model for this film: fast sideways motion", "wide crane up as the two galaxies slide past each other", "the galaxies miss")
def s05(t, u, d, D):
    cam, F, p, c1, c2, g = sim_shot(t, u, "miss", 2.0, 4.2, -0.15, 0.15, 0.6, 0.85, 500, 600, "mid", 50, 1.5, 5.0, 1.35, True)
    img = F.hdr(1.5)
    big(D, "IT MAY NEVER HAPPEN", None, t - 0.15, 860, TEXT, 92)
    counter(D, g, t)
    return img


# ---- p02 the question -------------------------------------------------------------------------------
def present(t, u, cam, ref, detail=True):
    F = base(cam)
    put_galaxy(F, "mw", MW0, ref, t, gain=1.0)
    put_galaxy(F, "m31", M31, ref, t, gain=1.0)
    return F


@shot("p02", 0, "obs", "Distance: NASA. Separation compressed for framing", "pull back from the Milky Way until Andromeda enters frame", "both galaxies in space, the question")
def s06(t, u, d, D):
    mid = (MW0 + M31) / 2
    cam = orbit_cam(MW0 * (1 - ss(u)) + mid * ss(u), lerp(55, 390, ss(u)), lerp(-0.5, 0.1, u), lerp(0.75, 0.3, u))
    img = present(t, u, cam, lerp(55, 290, ss(u))).hdr(1.15)
    label(D, cam, MW0, "MILKY WAY", t - 0.6, CYAN, -60, 110, sub="we are here")
    label(D, cam, M31, "ANDROMEDA", t - 2.0, AMBER, -50, -110, sub="about 2.5 million light-years")
    big(D, "Collision, or not?", None, t - 3.2, 880)
    return img


@shot("p02", "answering", "diag", "", "push toward Andromeda", "a sideways drift too small to see")
def s07(t, u, d, D):
    cam = orbit_cam(M31, lerp(120, 62, ss(u)), 0.15 + 0.2 * u, 0.35)
    F = base(cam)
    put_galaxy(F, "m31", M31, 90, t)
    img = F.hdr(1.15)
    x, y, _ = cam.project(M31)
    for r in (70, 130):
        D.d.ellipse([x[0] - r, y[0] - r, x[0] + r, y[0] + r], outline=(244, 241, 232, 90), width=1)
    D.line([(x[0] - 190, y[0]), (x[0] - 80, y[0])], TEXT, 2, .8, False)
    D.line([(x[0] + 80, y[0]), (x[0] + 190, y[0])], TEXT, 2, .8, False)
    big(D, "A motion almost too small to measure", None, t - 0.4, 920, TEXT, 56)
    return img


@shot("p02", "and", "obs", "ESA: Gaia Data Release 4, 2 December 2026", "fly through a field of catalogued stars", "a new set of measurements arrives")
def s08(t, u, d, D):
    cam = E.Cam((0, 0, -60 + 45 * u), (60 * u - 20, 0, 100), 62, 0.12 * u)
    F = base(cam)
    if "field" not in _CACHE:
        rng = np.random.default_rng(21)
        p = rng.uniform((-90, -55, -30), (90, 55, 150), (9000, 3)).astype(np.float32)
        _CACHE["field"] = (p, (np.array([0.55, 0.75, 1.0]) * rng.uniform(0.4, 2.2, (9000, 1))).astype(np.float32))
    p, c = _CACHE["field"]
    F.particles(p, c, 40, soft_every=6)
    img = F.hdr(1.2)
    rng = np.random.default_rng(4)
    pts = p[rng.choice(len(p), 40)]
    x, y, z = cam.project(pts)
    for i in range(40):
        a = ss(t, 0.3 + i * 0.09, 0.8 + i * 0.09)
        if z[i] > 5 and a > 0:
            D.d.rectangle([x[i] - 11, y[i] - 11, x[i] + 11, y[i] + 11], outline=(127, 214, 255, int(220 * a)), width=2)
    big(D, "DECEMBER 2026", "a new measurement of Andromeda", t - 0.8, 450, TEXT, 104)
    return img


# ---- p03 Slipher ------------------------------------------------------------------------------------
@shot("p03", 0, "obs", "Isaac Roberts, photograph of the Andromeda Nebula, 1899 (public domain)", "camera slides past the archival plate in a star field", "archival photograph of the nebula")
def s09(t, u, d, D):
    cam = E.Cam((lerp(-6, 4, ss(u)), lerp(1.2, 0, u), -22 + 4 * u), (lerp(-1, 1, u), 0, 0), 44)
    img = base(cam).hdr(1.0)
    q = photo(img, cam, "roberts", (-3.4, 0.9, 0), 10.5, -0.18 + 0.1 * u, alpha=ss(t, 0, .6))
    cap(D, q, "The Andromeda \"Nebula\", 1899", "Photograph: Isaac Roberts. Public domain", t)
    D.text((120, 330), "1912", 130, AMBER, ss(t, .6, 1.2), "SG7")
    D.text((126, 490), "Lowell Observatory, Arizona", 34, TEXT, ss(t, 1.0, 1.6), "SG5")
    D.text((126, 540), "Vesto Slipher, 24-inch refractor", 34, DIM, ss(t, 1.4, 2.0), "SG5")
    return img


def spectrum(D, shift, a, x0=360, y0=470, w=1200, h=150):
    if a <= 0.01:
        return
    for i in range(0, w, 3):
        lam = 380 + 370 * i / w
        r, g, b = wave_rgb(lam)
        D.d.rectangle([x0 + i, y0, x0 + i + 2, y0 + h], fill=(r, g, b, int(215 * a)))
    for lam in (393.4, 396.8, 430.8, 486.1, 517.3, 589.0, 656.3):
        ref = x0 + (lam - 380) / 370 * w
        D.d.line([ref, y0 - 34, ref, y0 - 8], fill=(244, 241, 232, int(200 * a)), width=2)
        x = ref - shift
        D.d.rectangle([x - 3, y0, x + 3, y0 + h], fill=(4, 6, 13, int(245 * a)))


def wave_rgb(l):
    if l < 440:
        c = ((440 - l) / 60 * 0.6, 0, 1)
    elif l < 490:
        c = (0, (l - 440) / 50, 1)
    elif l < 510:
        c = (0, 1, (510 - l) / 20)
    elif l < 580:
        c = ((l - 510) / 70, 1, 0)
    elif l < 645:
        c = (1, (645 - l) / 65, 0)
    else:
        c = (1, 0, 0)
    f = 0.55 if l < 400 or l > 700 else 1.0
    return tuple(int(255 * (v ** 0.8) * f) for v in c)


@shot("p03", "split", "diag", "Schematic spectrum. Line shift exaggerated", "slow push toward Andromeda behind the spectrum", "absorption lines slide toward blue")
def s10(t, u, d, D):
    cam = orbit_cam(M31, lerp(150, 120, u), 0.3, 0.25)
    F = base(cam)
    put_galaxy(F, "m31", M31 + vec(0, 24, 0), 130, t, gain=0.5)
    img = F.hdr(0.9)
    sh = 62 * ss(t, 2.4, 4.6)
    spectrum(D, sh, ss(t, 0.2, 0.9))
    D.text((360, 390), "laboratory positions", 24, TEXT, ss(t, 0.8, 1.4), "JB7")
    D.text((360, 650), "Andromeda's lines", 24, AMBER, ss(t, 2.2, 2.8), "JB7")
    D.arrow((1000, 700), (760, 700), CYAN, 6, ss(t, 3.0, 3.6), ss(t, 3.0, 4.2))
    D.text((880, 728), "SHIFTED TOWARD BLUE", 34, CYAN, ss(t, 3.6, 4.2), "SG7", "ma")
    return img


@shot("p03", "rushing", "obs", "Slipher 1913 (speed relative to the Sun)", "camera looks back along the approach line", "Andromeda closes on us at about 300 km/s")
def s11(t, u, d, D):
    cam = orbit_cam((MW0 + M31) / 2, lerp(370, 330, u), lerp(-0.45, -0.2, u), 0.22)
    img = present(t, u, cam, 300).hdr(1.15)
    a0, a1 = cam.project(M31 * 0.86), cam.project(M31 * 0.45)
    D.arrow((a0[0][0], a0[1][0]), (a1[0][0], a1[1][0]), CYAN, 7, ss(t, .2, .7), ss(t, .2, 1.6))
    big(D, "about 300 km every second", "toward us, as measured from the Sun", t - 0.9, 850, CYAN, 80)
    return img


# ---- p04 Hubble -------------------------------------------------------------------------------------
@shot("p04", "then", "diag", "Cepheid method (Leavitt's period-luminosity relation). Schematic light curve", "close on one pulsing star, slow arc", "a Cepheid variable pulses and draws its light curve")
def s12(t, u, d, D):
    cam = orbit_cam(M31, lerp(75, 58, u), 0.5 + 0.25 * u, 0.45)
    F = base(cam)
    put_galaxy(F, "m31", M31, 75, t, gain=0.75)
    star = M31 + vec(-16, 3, 10)
    ph = (t / 2.6) % 1.0
    bright = 0.35 + 0.65 * (math.exp(-ph * 3.2) if ph < 0.85 else (ph - 0.85) / 0.15)
    F.glow(star, 1.1 * (0.7 + bright), (1.0, 0.92, 0.6), 1.6 * bright)
    img = F.hdr(1.1)
    label(D, cam, star, "Cepheid variable", t - 0.5, AMBER, 70, -120)
    a = ss(t, 1.2, 2.0)
    D.panel([1180, 660, 1840, 940], "#04060d", 0.78 * a, 14)
    D.text((1210, 682), "brightness over time", 24, DIM, a, "JB7")
    xs = np.linspace(0, 1, 240)
    k = ss(t, 1.4, d - 0.5)
    pts = []
    for x in xs[: max(2, int(240 * k))]:
        q = (x * 3.2) % 1.0
        b = math.exp(-q * 3.2) if q < 0.85 else (q - 0.85) / 0.15
        pts.append((1210 + 600 * x, 900 - 170 * b))
    D.line(pts, AMBER, 4, a)
    big(D, "1923", "Edwin Hubble finds it", t - 0.2, 180, TEXT, 100, 140, "la")
    return img


@shot("p04", "andromeda", "obs", "Portrait: Johan Hagemeyer, 1931 (public domain). V1: NASA, ESA, Hubble Heritage (STScI/AURA)", "two portraits planes at different depths, lateral dolly", "Hubble and the star that moved Andromeda out of our galaxy")
def s13(t, u, d, D):
    cam = E.Cam((lerp(5, -5, ss(u)), 0, -23), (lerp(1, -1, u), 0, 0), 46)
    img = base(cam).hdr(1.0)
    q = photo(img, cam, "hubble", (-5.8, 0.5, 0), 6.2, 0.16, alpha=ss(t, 0, .5))
    cap(D, q, "Edwin Hubble", "Johan Hagemeyer, 1931. Public domain", t)
    q = photo(img, cam, "v1", (4.6, 0.5, 2), 11.0, -0.18, alpha=ss(t, .4, 1.0))
    cap(D, q, "His variable star V1, seen again by the Hubble telescope", "NASA, ESA, Hubble Heritage Team (CC BY 4.0)", t - 0.5)
    return img


@shot("p04", "today", "obs", "NASA: about 2.5 million light-years", "wide lateral move across the gap", "the distance between the galaxies")
def s14(t, u, d, D):
    mid = (MW0 + M31) / 2
    cam = orbit_cam(mid, lerp(370, 340, u), lerp(-0.12, 0.15, u), 0.33)
    img = present(t, u, cam, 300).hdr(1.15)
    D.line3(cam, np.stack([lerp(MW0, M31, k) for k in np.linspace(0.12, 0.12 + 0.76 * ss(t, .2, 2.0), 40)]), TEXT, 2, 0.8)
    big(D, "2.5 million light-years", "another galaxy entirely", t - 0.6, 860)
    return img


@shot("p04", "most", "diag", "Speeds: Slipher 1913; van der Marel et al. 2012 (109 km/s)", "crane above the Milky Way, then tilt toward Andromeda", "subtract the Sun's own orbit: 110 km/s")
def s15(t, u, d, D):
    cam = orbit_cam(MW0 + M31 * 0.12 * ss(u), lerp(62, 100, u), -0.25 + 0.2 * u, lerp(1.15, 0.6, ss(u)))
    F = base(cam)
    put_galaxy(F, "mw", MW0, 75, t)
    put_galaxy(F, "m31", M31, 150, t, gain=0.8)
    img = F.hdr(1.1)
    ang = 0.9 + t * 0.28
    ring = np.array([[8.2 * math.cos(a), 0.2, 8.2 * math.sin(a)] for a in np.linspace(0, 2 * math.pi, 90)], np.float32)
    D.line3(cam, ring, TEXT, 2, 0.6 * ss(t, 0, .6))
    sun = vec(8.2 * math.cos(ang), 0.2, 8.2 * math.sin(ang))
    label(D, cam, sun, "Sun", t, AMBER, 70, -80, sub="orbiting the Milky Way")
    big(D, "about 110 km/s", "how fast the two galaxies are really closing", t - d * 0.55, 850, CYAN, 92)
    return img


# ---- p05 sideways -----------------------------------------------------------------------------------
def velocity_scene(t, cam):
    F = base(cam)
    put_galaxy(F, "mw", MW0, 300, t)
    put_galaxy(F, "m31", M31, 300, t)
    return F.hdr(1.1)


def varrow(D, cam, a, b, color, alpha, grow):
    x, y, _ = cam.project(np.stack([a, b]))
    D.arrow((x[0], y[0]), (x[1], y[1]), color, 7, alpha, grow)


@shot("p05", 0, "diag", "", "top-down, slow rotation", "velocity split into line-of-sight and sideways parts")
def s16(t, u, d, D):
    cam = orbit_cam((MW0 + M31) / 2, 370, 0.05 - 0.15 * u, lerp(0.9, 1.15, u))
    img = velocity_scene(t, cam)
    toward = -M31 / np.linalg.norm(M31)
    side = vec(-toward[2], 0, toward[0])
    varrow(D, cam, M31, M31 + toward * 75, CYAN, ss(t, .6, 1.2), ss(t, .6, 2.0))
    a2 = ss(t, 4.2, 5.0)
    varrow(D, cam, M31, M31 + side * 55, CORAL, a2, ss(t, 4.2, 5.6))
    label(D, cam, M31 + toward * 65, "toward us: measured", t - 1.6, CYAN, -40, 110)
    label(D, cam, M31 + side * 48, "sideways: ?", t - 5.0, CORAL, 40, -90, 40)
    return img


@shot("p05", "baseball", "diag", "Analogy", "camera sits where the batter's eye would be", "two balls with the same approach speed, one hits, one passes")
def s17(t, u, d, D):
    cam = E.Cam((0, 1.2, -14), (0, 0.2, 10), 52)
    img = base(cam).hdr(1.0)
    k = ss(t, 0.3, d - 0.6) * 0.95
    for x1, col, tex, name, when in ((0.35, CORAL, "ball", "HIT", 1.0), (5.4, CYAN, "ball", "MISS", 1.6)):
        p0, p1 = vec(x1 * 0.0 + (-3 if name == "HIT" else 3), 1.0, 34), vec(-0.3 if name == "HIT" else x1, 0.8, -8)
        path = np.stack([lerp(p0, p1, s) for s in np.linspace(0, 1, 30)])
        D.line3(cam, path, col, 3, 0.55 * ss(t, .2, .8))
        E.sphere(img, cam, lerp(p0, p1, k), 0.75, AS["ball"], light=(0.5, 0.8, -0.6), spin=t * 4)
        label(D, cam, lerp(p0, p1, k), name, t - when, col, 60 if name == "MISS" else -60, -90, 40)
    big(D, "Same approach speed. Different outcome.", None, t - 2.4, 920, TEXT, 54)
    return img


@shot("p05", "galaxys", "diag", "Scale: a galaxy's drift over a human lifetime", "extreme push into a single star field", "the drift is far too small to see")
def s18(t, u, d, D):
    cam = orbit_cam(M31, lerp(70, 24, ss(u)), 0.9, 0.7)
    F = base(cam)
    put_galaxy(F, "m31", M31, lerp(70, 30, u), t, gain=0.85)
    img = F.hdr(1.1)
    big(D, "one human lifetime", "the picture you see would not visibly change", t - 1.0, 850, TEXT, 76)
    return img


# ---- p06 timing argument ----------------------------------------------------------------------------
@shot("p06", 0, "model", "Kahn & Woltjer 1959. Schematic of the timing argument", "rising camera as the galaxies part and fall back", "separation grows with expansion, then gravity turns it around")
def s19(t, u, d, D):
    k = min(1.0, t / (d - 0.5))
    sep = 205 * math.sin(math.pi * (0.06 + 0.72 * k))
    a, b = vec(-sep / 2, 0, 0), vec(sep / 2, 0, 0)
    cam = orbit_cam((0, -18, 0), lerp(250, 290, u), lerp(-0.2, 0.2, u), lerp(0.25, 0.55, u))
    F = base(cam)
    put_galaxy(F, "mw", a, 250, t, scale=0.9)
    put_galaxy(F, "m31", b, 250, t, scale=0.9)
    img = F.hdr(1.15)
    for gx in range(-240, 241, 40):
        sc = 0.55 + 0.65 * math.sin(math.pi * 0.5 * min(1, k * 1.9))
        D.line3(cam, np.float32([[gx * sc, -45, -160 * sc], [gx * sc, -45, 160 * sc]]), "#33415f", 1, 0.8, False)
        D.line3(cam, np.float32([[-240 * sc, -45, gx * sc * 0.66], [240 * sc, -45, gx * sc * 0.66]]), "#33415f", 1, 0.8, False)
    phase = "expansion carries them apart" if 0.06 + 0.72 * k < 0.5 else "gravity turns them around"
    big(D, phase, None, 1.0, 900, TEXT, 56)
    big(D, "1959", "Franz Kahn and Lodewijk Woltjer", t - 0.2, 170, AMBER, 90, 140, "la")
    return img


@shot("p06", "for", "model", "Kahn & Woltjer 1959: at least ten times the visible matter", "orbit around one galaxy and its halo", "an invisible halo far larger than the visible disk")
def s20(t, u, d, D):
    cam = orbit_cam(MW0, lerp(120, 210, ss(u)), -0.4 + 0.5 * u, 0.35)
    F = base(cam)
    put_galaxy(F, "mw", MW0, 130, t)
    F.glow(MW0, 46 * ss(t, .3, 2.2), (0.32, 0.22, 0.62), 0.2, core=False)
    img = F.hdr(1.15)
    for tilt in (0.0, 0.9, -0.9):
        r = 75 * ss(t, .3, 2.4)
        M = rot(tilt, tilt * 1.7, 0)
        ring = np.array([[r * math.cos(a), 0, r * math.sin(a)] for a in np.linspace(0, 2 * math.pi, 120)], np.float32) @ M.T
        D.line3(cam, ring, VIOLET, 1, 0.45)
    big(D, "at least 10\u00d7 more mass than anyone could see", "one of the earliest clues to dark matter", t - 1.4, 860, TEXT, 56)
    return img


# ---- p07 Toomre ------------------------------------------------------------------------------------
@shot("p07", 0, "model", "Toomre & Toomre 1972 method. Simplified model made for this film", "top view, slow descent into the encounter", "test particles respond to two passing masses")
def s21(t, u, d, D):
    cam, F, p, c1, c2, g = sim_shot(t, u, "wide", 3.9, 5.1, 0.0, 0.5, 1.45, 1.05, 330, 230)
    img = F.hdr(1.25)
    big(D, "1972", "Alar and Juri Toomre", t - 0.3, 170, AMBER, 90, 140, "la")
    label(D, cam, c1, "model galaxy A", t - 2.0, CYAN, -60, -90, 30)
    label(D, cam, c2, "model galaxy B", t - 2.4, AMBER, 60, -90, 30)
    return img


@shot("p07", "long", "obs", "Antennae: NASA, ESA, Hubble Heritage. Arp 273: NASA, ESA, Hubble Heritage", "lateral dolly between two real interacting pairs", "real galaxy pairs with tails and bridges")
def s22(t, u, d, D):
    cam = E.Cam((lerp(-6, 6, ss(u)), 0.4, -24), (lerp(-1.5, 1.5, u), 0, 0), 48)
    img = base(cam).hdr(1.0)
    q = photo(img, cam, "antennae", (-5.8, 0.6, 1), 9.5, 0.22, alpha=ss(t, 0, .5))
    cap(D, q, "The Antennae galaxies", "NASA, ESA, Hubble Heritage (STScI/AURA). CC BY 4.0", t)
    q = photo(img, cam, "arp273", (5.8, 0.6, 2), 8.5, -0.22, alpha=ss(t, .3, .9))
    cap(D, q, "Arp 273", "NASA, ESA, Hubble Heritage (STScI/AURA). CC BY 4.0", t - .3)
    return img


@shot("p07", "simulation", "model", "Simplified model made for this film. Not a forecast", "three-quarter orbit around the tidal streams", "our test-particle model during and after a pass")
def s23(t, u, d, D):
    cam, F, p, c1, c2, g = sim_shot(t, u, "head", 3.7, 4.55, -0.8, 0.5, 0.95, 0.55, 150, 135)
    img = F.hdr(1.25)
    counter(D, g, t)
    return img


@shot("p07", "near", "model", "Simplified model made for this film", "close on the Milky Way disk while the other galaxy passes", "near side pulled harder than the far side")
def s24(t, u, d, D):
    cam, F, p, c1, c2, g = sim_shot(t, u, "wide", 4.15, 4.8, 0.9, 1.2, 1.2, 0.9, 105, 125, "mw")
    img = F.hdr(1.3)
    v = c2 - c1
    v = v / np.linalg.norm(v)
    label(D, cam, c1 + v * 12, "near side: stronger pull", t - 0.5, CORAL, 70, -100, 32)
    label(D, cam, c1 - v * 12, "far side: weaker pull", t - 1.2, CYAN, -70, 110, 32)
    return img


# ---- p08 2012 ----------------------------------------------------------------------------------------
@shot("p08", 0, "obs", "Andromeda: NASA, ESA, J. Dalcanton, B.F. Williams, L.C. Johnson, PHAT team, R. Gendler", "glide across a Hubble mosaic with field markers", "Hubble photographs the same star fields years apart")
def s25(t, u, d, D):
    cam = E.Cam((lerp(-6, 5, ss(u)), lerp(1.5, -0.5, u), lerp(-20, -15, u)), (lerp(-4, 4, ss(u)), 0, 0), 46)
    img = base(cam).hdr(1.0)
    q = photo(img, cam, "m31", (0, 0, 0), 26, -0.12 + 0.2 * u)
    for i, (x, y) in enumerate(((-6, 0.5), (1, -1.2), (6.5, 1.0))):
        a = ss(t, 1.5 + i * 0.9, 2.1 + i * 0.9)
        box = np.float32([[x - 1, y - 1, -.2], [x + 1, y - 1, -.2], [x + 1, y + 1, -.2], [x - 1, y + 1, -.2], [x - 1, y - 1, -.2]])
        D.line3(cam, box, AMBER, 3, a)
    D.text((W - 90, 60), "2012", 100, AMBER, ss(t, .3, 1), "SG7", "ra")
    D.text((W - 90, 180), "Roeland van der Marel and colleagues", 28, TEXT, ss(t, .8, 1.5), "SG5", "ra")
    D.text((140, 880), "field positions illustrative", 22, DIM, ss(t, 2, 3), "JB7")
    return img


@shot("p08", "and", "diag", "Schematic of the proper-motion method. Shift hugely exaggerated", "locked camera with a two-epoch blink", "foreground stars shift against distant galaxies")
def s26(t, u, d, D):
    cam = E.Cam((0, 0, -40 + 3 * u), (0, 0, 0), 50)
    img = base(cam, 0.35).hdr(1.0)
    rng = np.random.default_rng(31)
    bg = rng.uniform((-26, -13, 8), (26, 13, 10), (16, 3)).astype(np.float32)
    fg = rng.uniform((-22, -11, -1), (22, 11, 1), (70, 3)).astype(np.float32)
    x, y, _ = cam.project(bg)
    for i in range(len(x)):
        D.d.ellipse([x[i] - 14, y[i] - 6, x[i] + 14, y[i] + 6], fill=(201, 166, 255, 120))
        D.dot((x[i], y[i]), 4, VIOLET)
    ep = int(t / 1.1) % 2 if t > 1.0 else 0
    x, y, _ = cam.project(fg + vec(1.1 * ep, 0.45 * ep, 0))
    for i in range(len(x)):
        D.dot((x[i], y[i]), 5, TEXT)
    if ep:
        x0, y0, _ = cam.project(fg)
        for i in range(len(x)):
            D.line([(x0[i], y0[i]), (x[i], y[i])], AMBER, 2, 0.8, False)
    D.text((W / 2, 90), "later epoch" if ep else "first epoch", 44, AMBER, 1, "SG7", "ma")
    D.dot((650, 935), 8, TEXT)
    D.text((672, 920), "Andromeda stars", 28, TEXT, 1, "SG5")
    D.dot((1050, 935), 8, VIOLET)
    D.text((1072, 920), "far more distant galaxies", 28, VIOLET, 1, "SG5")
    return img


@shot("p08", "sideways", "obs", "van der Marel et al. 2012: 17 km/s (1-sigma upper limit 34 km/s)", "slow push on the vector diagram", "17 km/s sideways against 110 toward us")
def s27(t, u, d, D):
    cam = orbit_cam((MW0 + M31) / 2, lerp(380, 330, u), -0.1 + 0.12 * u, 0.85)
    img = velocity_scene(t, cam)
    toward = -M31 / np.linalg.norm(M31)
    side = vec(-toward[2], 0, toward[0])
    varrow(D, cam, M31, M31 + toward * 80, CYAN, 1, ss(t, 0, 1))
    varrow(D, cam, M31, M31 + side * 80 * 17 / 110, CORAL, ss(t, .8, 1.3), ss(t, .8, 1.6))
    label(D, cam, M31 + toward * 60, "110 km/s toward", t - .4, CYAN, -40, 120)
    big(D, "17 km/s sideways", "almost nothing", t - 1.0, 840, CORAL, 104)
    return img


# ---- p09 forecast ------------------------------------------------------------------------------------
@shot("p09", 0, "model", "Forecast: van der Marel et al. 2012. Picture: simplified model", "descend from wide to close through the first pass", "approach and first pass near 4 billion years")
def s28(t, u, d, D):
    cam, F, p, c1, c2, g = sim_shot(t, u, "head", 1.2, 4.0, -0.3, 0.3, 1.0, 0.7, 640, 170, "mid", 48, 1.15, 1.8, 1.35, True)
    img = F.hdr(1.3)
    counter(D, g, t)
    big(D, "first close pass: about 4 billion years", None, t - 2.0, 900, TEXT, 54)
    return img


@shot("p09", "final", "model", "Forecast: merger about 6 billion years from now", "slow orbit around the merger remnant", "one large rounded galaxy remains")
def s29(t, u, d, D):
    cam, F, p, c1, c2, g = sim_shot(t, u, "head", 4.3, 7.0, 0.8, 1.8, 0.55, 0.4, 170, 130)
    img = F.hdr(1.2)
    counter(D, g, 9)
    big(D, "final merger: about 6 billion years", None, t - 1.0, 900, TEXT, 54)
    return img


@shot("p09", "even", "model", "NASA: stars are too far apart to collide in the encounter", "fly straight through two interpenetrating star swarms", "two sparse swarms pass through each other")
def s30(t, u, d, D):
    cam = E.Cam((lerp(-10, 14, u), 5, -62 + 34 * u), (0, 0, 0), 55, 0.05)
    F = base(cam, 0.6)
    if "swarm" not in _CACHE:
        rng = np.random.default_rng(41)
        _CACHE["swarm"] = rng.normal(0, 1, (2, 420, 3)).astype(np.float32) * np.float32([15, 9, 15])
    sw = _CACHE["swarm"]
    off = lerp(-34, 34, u)
    for j, col in enumerate(((0.45, 0.72, 1.0), (1.0, 0.66, 0.38))):
        pts = sw[j] + vec(off if j == 0 else -off, 0, 2 * j - 1)
        F.particles(pts, np.tile(np.float32(col) * 0.9, (len(pts), 1)), 45, soft_every=1, soft_gain=0.6)
        for p_ in pts[::6]:
            F.glow(p_, 0.28, col, 0.5)
    img = F.hdr(1.3)
    big(D, "Galaxies cross. Stars almost never hit.", None, t - 0.8, 900, TEXT, 56)
    return img


@shot("p09", "what", "hypo", "Cox & Loeb 2008: Sun likely scattered beyond 30 kpc. Picture: tagged test particle", "pull out as the tagged star is carried to the outskirts", "the Sun-like particle ends far from the centre")
def s31(t, u, d, D):
    s = SIM["head"]
    i = _sun_index()
    gyr = lerp(4.0, 7.6, u)
    x = gyr / S.SNAP
    k = int(x)
    q = s["snaps"][k][i] * (1 - (x - k)) + s["snaps"][k + 1][i] * (x - k)
    _, c1, c2 = sim_state("head", gyr)
    mid = (c1 + c2) / 2
    cam = orbit_cam(mid, lerp(150, 260, ss(u)), 0.4 + 0.5 * u, 0.85)
    F = base(cam, 0.7)
    put_sim(F, "head", gyr, lerp(150, 240, u), 0.95)
    img = F.hdr(1.2)
    D.line3(cam, s["snaps"][max(0, k - 60):k + 1, i], CORAL, 3, 0.85)
    label(D, cam, q, "a Sun-like star", t, CORAL, 80, -90)
    D.line3(cam, np.stack([mid, q]), TEXT, 1, 0.5, False)
    big(D, "about 100,000 light-years or more from the new centre", "one earlier simulation's most likely outcome", t - 2.0, 910, TEXT, 44)
    counter(D, gyr, 9)
    return img


def _sun_index():
    if "sun" not in _CACHE:
        s = SIM["head"]
        cand = np.where(np.abs(s["r"][: s["n1"]] - 8.2) < 0.4)[0]
        end = int(7.6 / S.SNAP)
        far = np.linalg.norm(s["snaps"][end][cand] - (s["c1"][end] + s["c2"][end]) / 2, axis=1)
        order = cand[np.argsort(far)]
        _CACHE["sun"] = int(order[int(len(order) * 0.82)])
    return _CACHE["sun"]


# ---- p10 us ------------------------------------------------------------------------------------------
def earth_scene(t, u, cam, sun_r, sun_col, D, earth=True):
    img = base(cam).hdr(1.0)
    F = E.Frame(cam)
    F.glow(vec(-46, 8, 60), sun_r * 1.5, sun_col, 0.5, core=False)
    img = 1 - (1 - img) * (1 - F.hdr(1.0))
    E.sphere(img, cam, (-46, 8, 60), sun_r, AS["sun"], spin=t * 0.05, emissive=True, atmo=sun_col)
    if earth:
        E.sphere(img, cam, (0, 0, 0), 5.0, AS["earth"], light=(-1.0, 0.25, -0.3), spin=2.0 + t * 0.06, atmo=(0.25, 0.5, 1.0))
    return img


@shot("p10", 0, "model", "NASA: habitability ends in about 1 billion years. Textures: Solar System Scope (CC BY 4.0)", "orbit past Earth with the Sun behind", "Earth and a slowly brightening Sun")
def s32(t, u, d, D):
    cam = orbit_cam((-3, 0, 0), lerp(24, 18, u), lerp(2.75, 2.25, u), 0.16, 48)
    img = earth_scene(t, u, cam, 7.5 + 1.5 * u, (1.0, 0.72, 0.35), D)
    big(D, "about 1 billion years", "NASA's estimate for Earth as a habitable planet", t - d * 0.4, 860, AMBER, 84)
    return img


@shot("p10", "much", "model", "Schroder & Smith 2008: red giant phase begins about 7.6 billion years from now", "slow push as the Sun swells", "the Sun becomes a red giant")
def s33(t, u, d, D):
    cam = orbit_cam((-24, 4, 30), lerp(88, 96, u), 2.55, 0.14, 50)
    k = ss(t, 0.4, d * 0.8)
    img = earth_scene(t, u, cam, lerp(9, 34, k), (1.0, lerp(0.7, 0.3, k), lerp(0.35, 0.12, k)), D)
    big(D, "the Sun becomes a red giant", "a galaxy collision was never the threat", t - 1.6, 890, TEXT, 58)
    return img


@shot("p10", "night", "art", "Illustrations: NASA, ESA, Z. Levay, R. van der Marel, T. Hallas, A. Mellinger", "forward dolly through four sky plates in time order", "how Andromeda would grow in the night sky")
def s34(t, u, d, D):
    z = lerp(-16, 44, ss(u) * 0.55 + u * 0.45)
    cam = E.Cam((0, 0, z), (0, 0, z + 10), 58)
    img = base(cam).hdr(1.0)
    plates = [("opo_today", "today"), ("opo_2", "about 2 billion years"), ("opo_375", "about 3.75 billion years"), ("opo_39", "about 3.9 billion years")]
    nearest = None
    for i in range(3, -1, -1):
        zz = i * 17
        dist = zz - z
        if dist <= 1.5:
            continue
        a = ss(dist, 2, 8) * (1.0 if i == 0 else 1 - ss(dist, 24, 34) * 0.85)
        q = photo(img, cam, plates[i][0], (0, 0.4, zz), 14, alpha=a)
        if q is not None and dist < 24 and a > 0.3:
            nearest = (plates[i][1], a)
    if nearest:
        D.text((W / 2, 60), nearest[0], 40, TEXT, nearest[1], "SG7", "ma")
    return img


# ---- p11 doubt ---------------------------------------------------------------------------------------
def speed_chart(D, t, rows, x0=260, y0=330, title="Andromeda's sideways speed, central values"):
    D.text((x0, y0 - 90), title, 38, TEXT, ss(t, 0, .5), "SG7")
    for i, (name, v, lo, hi, col, delay, txt) in enumerate(rows):
        a = ss(t, delay, delay + .4)
        g = ss(t, delay, delay + 1.2)
        y = y0 + i * 125
        D.text((x0, y), name, 30, DIM, a, "SG5")
        sc = 1000 / 250
        D.rect([x0, y + 46, x0 + max(8, v * sc * g), y + 86], col, a, 6)
        if lo is not None and g > 0.95:
            D.line([(x0 + lo * sc, y + 66), (x0 + hi * sc, y + 66)], TEXT, 3, 0.85, False)
            for e in (lo, hi):
                D.line([(x0 + e * sc, y + 54), (x0 + e * sc, y + 78)], TEXT, 3, 0.85, False)
        D.text((x0 + max(v, hi or 0) * sc * g + 30, y + 44), txt, 38, col, a, "JB7")


def dim_galaxy(t, u, gain=0.45):
    cam = orbit_cam(M31, lerp(135, 95, u), 0.6 + 0.9 * u, 0.4)
    F = base(cam)
    put_galaxy(F, "m31", M31 + vec(-20, 12, 0), 130, t * 9, gain=gain * 1.25)
    return F.hdr(0.85)


@shot("p11", 0, "obs", "van der Marel et al. 2012; van der Marel et al. 2019 (Gaia DR2 + Hubble): 57 +35/-31 km/s", "slow orbit behind the chart", "2012 and 2019 values with error bars")
def s35(t, u, d, D):
    img = dim_galaxy(t, u)
    speed_chart(D, t, [("2012, Hubble", 17, 0, 34, CORAL, 0.6, "17"), ("2019, Gaia + Hubble", 57, 26, 92, AMBER, 2.6, "57 km/s")])
    big(D, "still likely, but less direct", None, t - d * 0.6, 820, TEXT, 56)
    return img


@shot("p11", "and", "obs", "Companions: M33 (Triangulum) and the Large Magellanic Cloud. Not to scale", "wide arc revealing both companions", "each giant has a heavyweight companion")
def s36(t, u, d, D):
    mid = (MW0 + M31) / 2
    cam = orbit_cam(mid, lerp(440, 480, u), lerp(-0.3, 0.25, u), 0.55)
    m33, lmc = M31 + vec(20, -18, 55), MW0 + vec(-18, -30, 32)
    F = base(cam)
    put_galaxy(F, "mw", MW0, 220, t)
    put_galaxy(F, "m31", M31, 220, t)
    put_galaxy(F, "m33", m33, 220, t, scale=1.3, n=60000, gain=1.4)
    put_galaxy(F, "lmc", lmc, 220, t, scale=1.4, n=50000, gain=1.4)
    img = F.hdr(1.15)
    label(D, cam, m33, "Triangulum (M33)", t - 2.0, VIOLET, -60, 70, 34)
    label(D, cam, lmc, "Large Magellanic Cloud", t - 3.4, VIOLET, 50, 80, 34)
    label(D, cam, M31, "Andromeda", t, AMBER, 50, -100)
    label(D, cam, MW0, "Milky Way", t, CYAN, -50, -100)
    return img


# ---- p12 100,000 futures ------------------------------------------------------------------------------
def fan():
    if "fan" not in _CACHE:
        rng = np.random.default_rng(51)
        out = []
        for i in range(150):
            vt = abs(rng.normal(70, 55))
            t_, c1, c2 = S.orbit(vt, 2.0, 10.0, vr=rng.normal(110, 8), d0=rng.normal(761, 11))
            rel = (c2 - c1)[::25].astype(np.float32)
            ang = rng.uniform(-0.9, 0.9)
            ca, sa = math.cos(ang), math.sin(ang)
            rel = np.stack([rel[:, 0], rel[:, 1] * ca - rel[:, 2] * sa, rel[:, 1] * sa + rel[:, 2] * ca], 1)
            merged = np.linalg.norm(rel[-60:], axis=1).max() < 120
            out.append((rel, bool(merged)))
        _CACHE["fan"] = out
    return _CACHE["fan"]


@shot("p12", 0, "model", "Sawala et al., Nature Astronomy, June 2025. Paths: illustration from this film's simplified model", "camera circles a growing bundle of possible orbits", "many possible futures fan out from today's position")
def s37(t, u, d, D):
    cam = orbit_cam((250, 0, 0), lerp(1250, 1050, u), lerp(-0.35, 0.45, u), lerp(0.5, 0.3, u), 48)
    F = base(cam)
    put_galaxy(F, "mw", MW0, 1100, t, scale=2.2, gain=1.6, n=60000)
    img = F.hdr(1.2)
    paths = fan()
    k = ss(t, 1.0, d - 1.0)
    shown = int(4 + ss(t, 1.0, d * 0.7) * (len(paths) - 4))
    for rel, merged in paths[:shown]:
        D.line3(cam, rel[: max(2, int(len(rel) * min(1, k * 1.3)))], CORAL if merged else CYAN, 1, 0.42, False)
    D.dot((cam.project((761, 0, 0))[0][0], cam.project((761, 0, 0))[1][0]), 9, AMBER)
    label(D, cam, vec(761, 0, 0), "Andromeda today", t, AMBER, 40, -90, 30)
    n = int(100000 * ss(t, 2.0, d - 1.5) ** 2)
    D.text((W - 90, 70), f"{n:,}", 96, TEXT, ss(t, 1.5, 2.2), "JB7", "ra")
    D.text((W - 90, 185), "POSSIBLE FUTURES, 22 VARIABLES", 24, DIM, ss(t, 1.5, 2.2), "JB7", "ra", 2)
    return img


def future_dots(D, x, y, frac, t0, t, title, val, col):
    a = ss(t, t0, t0 + .35)
    if a <= 0.01:
        return
    D.rect([x - 24, y - 90, x + 396, y + 500], "#04060d", 0.74 * a, 16)
    D.text((x + 186, y - 68), title, 28, TEXT, a, "SG7", "ma")
    rng = np.random.default_rng(int(frac * 1000))
    order = rng.permutation(100)
    n = int(round(frac * 100 * ss(t, t0 + .2, t0 + 1.4)))
    lit = set(order[:n].tolist())
    for i in range(100):
        D.dot((x + 21 + (i % 10) * 36, y + 8 + (i // 10) * 36), 11, col if i in lit else "#2a3350", a)
    D.text((x + 186, y + 390), val, 54, col, ss(t, t0 + .8, t0 + 1.4), "SG7", "ma")
    D.text((x + 186, y + 458), "end in a merger", 22, DIM, a, "JB7", "ma")


@shot("p12", "only", "model", "Sawala et al. 2025: probability of a merger within 10 billion years", "slow push; four panels arrive as each case is named", "merger odds for four sets of galaxies")
def s38(t, u, d, D):
    img = dim_galaxy(t, u, 0.35)
    c = lambda word, k=0: max(0.0, cue_time("p12", word, k) - cue_time("p12", "only", 0))
    future_dots(D, 150, 340, 0.47, 0.0, t, "Two big galaxies", "just under 1 in 2", TEXT)
    future_dots(D, 580, 340, 0.66, c("add"), t, "+ Triangulum", "about 2 in 3", CORAL)
    future_dots(D, 1010, 340, 0.36, c("add", 1), t, "+ Magellanic Cloud", "about 1 in 3", CYAN)
    future_dots(D, 1400, 340, 0.53, c("all", 1), t, "All four", "just over half", AMBER)
    return img


# ---- p13 coin toss -------------------------------------------------------------------------------------
@shot("p13", 0, "model", "Sawala et al. 2025. Pictures: simplified model made for this film", "split screen: the two outcomes play side by side", "merge on the left, miss on the right")
def s39(t, u, d, D):
    camA, FA, *_ = sim_shot(t, u, "wide", 3.0, 9.0, -0.2, 0.2, 1.0, 0.9, 420, 380, "mid", 46, 1.0, 2.5, 2.7, True)
    camB, FB, *_ = sim_shot(t, u, "miss", 3.0, 9.0, -0.1, 0.2, 1.0, 0.9, 900, 1000, "mid", 46, 1.6, 8.0, 2.7, True)
    a, b = FA.hdr(1.35), FB.hdr(1.55)
    img = np.concatenate([a[:, W // 4:W // 4 + W // 2], b[:, W // 4:W // 4 + W // 2]], 1)
    D.line([(W / 2, 0), (W / 2, H)], TEXT, 2, 0.6, False)
    D.text((W / 4, 880), "SWING PAST, FALL BACK, MERGE", 34, CORAL, ss(t, .6, 1.2), "SG7", "ma")
    D.text((3 * W / 4, 880), "NEVER CLOSE ENOUGH", 34, CYAN, ss(t, 1.4, 2.0), "SG7", "ma")
    D.text((W / 2, 70), "a coin toss", 72, TEXT, ss(t, .2, .9), "SG7", "ma")
    return img


@shot("p13", "in", "model", "Dynamical friction: the drag of dark matter halos. Simplified model", "close orbit with halos drawn around both galaxies", "overlapping halos drain orbital energy")
def s40(t, u, d, D):
    cam, F, p, c1, c2, g = sim_shot(t, u, "wide", 4.0, 7.4, -0.5, 0.2, 1.1, 0.8, 420, 330)
    for c in (c1, c2):
        F.glow(c, 70, (0.3, 0.2, 0.6), 0.14, core=False)
    img = F.hdr(1.3)
    for c in (c1, c2):
        ring = np.array([[90 * math.cos(a), 0, 90 * math.sin(a)] for a in np.linspace(0, 2 * math.pi, 120)], np.float32) + c
        D.line3(cam, ring, VIOLET, 2, 0.5)
    label(D, cam, c1 + vec(-90, 0, 0), "dark matter halo", t - .6, VIOLET, -40, -90, 32)
    counter(D, g, t)
    return img


@shot("p13", "direct", "model", "Sawala et al. 2025: about 2% head-on within 4 to 5 billion years", "locked close shot on the direct hit", "the famous head-on case is rare")
def s41(t, u, d, D):
    cam, F, p, c1, c2, g = sim_shot(t, u, "head", 3.75, 4.2, 1.0, 1.25, 1.1, 0.9, 150, 115)
    img = F.hdr(1.1)
    big(D, "about 2%", "direct head-on collision", t - 0.6, 760, CORAL, 150)
    return img


# ---- p14 LMC -------------------------------------------------------------------------------------------
def lmc_pos(k):
    """Schematic decaying orbit of the LMC into the Milky Way."""
    r = 50 + 55 * math.sin(math.pi * min(1, k * 1.7)) if k < 0.55 else lerp(50 + 55 * math.sin(math.pi * 0.935), 0, ss(k, 0.55, 1.0))
    a = 0.6 + 6.0 * k
    return vec(r * math.cos(a), -18 * (1 - k) * math.sin(a * 0.7), r * math.sin(a))


@shot("p14", 0, "model", "Cautun et al. 2019. Orbit drawn schematically", "crane around the Milky Way following the cloud's path", "the Large Magellanic Cloud falls back and merges")
def s42(t, u, d, D):
    k = ss(t, d * 0.3, d - 0.3) * 0.98
    cam = orbit_cam(MW0, lerp(200, 150, u), lerp(-0.4, 0.7, u), lerp(0.55, 0.8, u))
    F = base(cam)
    put_galaxy(F, "mw", MW0, 160, t)
    put_galaxy(F, "lmc", lmc_pos(k), 160, t, scale=1.7, n=50000, gain=1.5)
    img = F.hdr(1.15)
    D.line3(cam, np.stack([lmc_pos(x) for x in np.linspace(0, max(0.02, k), 90)]), VIOLET, 2, 0.7)
    label(D, cam, lmc_pos(k), "Large Magellanic Cloud", t - .6, VIOLET, 60, -80, 32)
    big(D, "about 2.4 billion years", "a model estimate, with wide uncertainty (+1.2 / -0.8)", t - d * 0.55, 860, AMBER, 78)
    return img


@shot("p14", "feed", "art", "Cautun et al. 2019: central black hole could grow up to 8 times", "slow push into the galactic centre", "the central black hole grows")
def s43(t, u, d, D):
    cam = orbit_cam(MW0, lerp(26, 17, u), 0.3 + 0.5 * u, 0.42)
    F = base(cam)
    put_galaxy(F, "mw", MW0, 26, t, gain=0.75)
    img = F.hdr(0.95)
    x, y, _ = cam.project(MW0)
    r = lerp(34, 68, ss(t, .6, d - .8))
    yy, xx = np.mgrid[0:H, 0:W]
    q = np.sqrt((xx - x[0]) ** 2 + (yy - y[0]) ** 2)
    ring = np.exp(-((q - r * 1.35) / (r * 0.22)) ** 2)[..., None]
    img = img * np.clip((q - r) / 3, 0, 1)[..., None].astype(np.float32) + (ring * np.float32([1.0, 0.62, 0.25])).astype(np.float32) * 0.9
    big(D, "up to 8\u00d7 heavier", "our galaxy's central black hole, in that model", t - .8, 850, TEXT, 84)
    return img


# ---- p15 DR4 -------------------------------------------------------------------------------------------
@shot("p15", 0, "obs", "ESA / Gaia Data Release 4, 2 December 2026. Scanning pattern schematic", "inside the survey: camera turns as scan circles accumulate", "Gaia sweeps the sky for five and a half years")
def s44(t, u, d, D):
    cam = E.Cam((0, 0, 0), (math.sin(0.5 * u), 0.15, math.cos(0.5 * u)), 70, 0.08 * u)
    F = base(cam, 1.6)
    img = F.hdr(1.2)
    n = int(2 + ss(t, .5, d - 1) * 34)
    for i in range(n):
        M = rot(1.0 + 0.55 * math.sin(i * 0.9), i * 0.55, 0)
        ring = np.array([[100 * math.cos(a), 0, 100 * math.sin(a)] for a in np.linspace(0, 2 * math.pi, 180)], np.float32) @ M.T
        D.line3(cam, ring, CYAN, 1, 0.22 if i < n - 1 else 0.9, False)
    big(D, "2 December 2026", "Gaia Data Release 4", t - .6, 370, TEXT, 110)
    D.text((W / 2, 640), "about 2 billion stars and other objects", 40, AMBER, ss(t, 3.0, 3.8), "SG5", "ma")
    D.text((W / 2, 700), "5.5 years of observations", 40, AMBER, ss(t, 4.0, 4.8), "SG5", "ma")
    return img


@shot("p15", "central", "obs", "Gaia DR4 central values: 181 km/s (Milky Way disc frame). Preprint arXiv:2612.07969", "slow push as the newest bar overtakes the others", "17, 57, then 181 km/s")
def s45(t, u, d, D):
    img = dim_galaxy(t, u)
    speed_chart(D, t, [("2012, Hubble", 17, 0, 34, CORAL, 0.0, "17"), ("2019, Gaia DR2 + Hubble", 57, 26, 92, AMBER, 0.3, "57"),
                       ("2026, Gaia DR4 (central value)", 181, None, None, CYAN, 1.4, "181 km/s")])
    big(D, "more than 10\u00d7 the 2012 value", None, t - d * 0.6, 820, CYAN, 62)
    return img


# ---- p16 ------------------------------------------------------------------------------------------------
@shot("p16", 0, "hypo", "If the DR4 central value is right. Simplified model made for this film", "very wide, slow rotation as they glide apart", "a fast sideways motion: no collision")
def s46(t, u, d, D):
    cam, F, p, c1, c2, g = sim_shot(t, u, "miss", 0.4, 8.5, -0.3, 0.3, 0.8, 1.0, 1000, 1500, "mid", 50, 2.0, 7.0, 1.35, True)
    s = SIM["miss"]
    k = max(2, int(g / S.SNAP))
    img = F.hdr(1.6)
    D.line3(cam, s["c1"][:k], CYAN, 3, 0.8)
    D.line3(cam, s["c2"][:k], AMBER, 3, 0.8)
    D.text((W / 2, 60), "galaxies drawn enlarged so they can be seen", 22, DIM, ss(t, .5, 1.2), "JB7", "ma")
    label(D, cam, c1, "Milky Way", t - .5, CYAN, -60, -80, 30)
    label(D, cam, c2, "Andromeda", t - .5, AMBER, 60, -80, 30)
    big(D, "a merger almost ruled out", "if the measurement holds", t - 3.0, 880, TEXT, 60)
    counter(D, g, t)
    return img


@shot("p16", "but", "model", "Sawala, Hakkinen & Kivekas 2026 (preprint): minimum bound mass 5.4e12 vs halo estimates 2.33e12 solar masses", "push in on two mass columns rising", "the mass needed is more than twice the estimate")
def s47(t, u, d, D):
    img = dim_galaxy(t, u, 0.4)
    base_y = 830
    D.line([(520, base_y), (1420, base_y)], DIM, 2, 1, False)
    for x, v, col, name, val, t0 in ((640, 2.33, CYAN, "both halos, separate estimates", "2.3 trillion", 1.0), (1080, 5.4, CORAL, "needed to stay bound", "5.4 trillion", 3.0)):
        g = ss(t, t0, t0 + 1.4)
        top = base_y - v * 100 * g
        D.rect([x, top, x + 220, base_y], col, ss(t, t0, t0 + .3), 8)
        D.text((x + 110, top - 70), val, 46, col, g, "SG7", "ma")
        D.text((x + 110, base_y + 24), name, 28, TEXT, g, "SG5", "ma")
    D.text((W / 2, 120), "Mass, in Suns", 40, TEXT, ss(t, .2, .8), "SG7", "ma")
    big(D, "more than 2\u00d7", None, t - 5.0, 300, CORAL, 90, 430)
    return img


# ---- p17 caution ------------------------------------------------------------------------------------------
@shot("p17", 0, "diag", "About 70 microarcseconds per year. Hair analogy: our arithmetic (0.08 mm seen from about 230 km)", "long pull along a schematic 200 km sight line", "a hair's width seen from more than 200 km")
def s48(t, u, d, D):
    cam = orbit_cam((0, 0, 0), lerp(16, 30, ss(u)), lerp(0.5, 1.0, u), 0.25, 46)
    img = base(cam).hdr(1.0)
    a_, b_ = vec(-9, 0.5, 0), vec(9, 0.5, 0)
    k = ss(t, 1.0, 4.0)
    D.line3(cam, np.stack([a_, lerp(a_, b_, k)]), TEXT, 2, 0.8)
    x, y, _ = cam.project(np.stack([a_, b_]))
    D.dot((x[0], y[0]), 10, CYAN)
    D.line([(x[1], y[1] - 46), (x[1] + 5, y[1] + 46)], AMBER, 2, ss(t, 3.0, 3.6))
    label(D, cam, b_, "one human hair", t - 3.4, AMBER, -40, -110, 36)
    label(D, cam, a_, "you", t - 1.0, CYAN, -40, -110, 36)
    D.text((W / 2, 250), "more than 200 km", 80, TEXT, ss(t, 2.0, 2.8), "SG7", "ma")
    big(D, "70 millionths of an arcsecond per year", "shift of one hair-width per year", t - d * 0.55, 880, TEXT, 52)
    return img


@shot("p17", "and", "obs", "Gaia DR4 (arXiv:2612.04025): blue stars (34, -25), red (34, -56), all (19, -68) microarcsec/yr", "tilted proper-motion plane, slow turn", "blue and red stars give different answers")
def s49(t, u, d, D):
    img = dim_galaxy(t, u, 0.3)
    ox, oy, sc = 900, 300, 8.0
    D.panel([430, 130, 1490, 960], "#04060d", 0.8 * ss(t, 0, .5), 18)
    D.text((W / 2, 160), "Andromeda's drift on the sky, by star sample", 36, TEXT, ss(t, 0, .5), "SG7", "ma")
    D.line([(ox - 260, oy), (ox + 460, oy)], DIM, 2, .8, False)
    D.line([(ox, oy - 60), (ox, oy + 600)], DIM, 2, .8, False)
    D.text((ox + 340, oy - 38), "east", 24, DIM, 1, "JB7")
    D.text((ox - 80, oy + 570), "south", 24, DIM, 1, "JB7")
    for (mx, my), col, name, t0 in (((34, -25), CYAN, "blue stars", 1.2), ((34, -56), CORAL, "red stars", 2.4), ((19, -68), TEXT, "all stars", 4.0)):
        p = (ox + mx * sc, oy - my * sc)
        D.arrow((ox, oy), p, col, 7, ss(t, t0, t0 + .3), ss(t, t0, t0 + 1.0))
        D.text((p[0] + 24, p[1] - 18), name, 34, col, ss(t, t0 + .8, t0 + 1.3), "SG7")
    D.text((W / 2, 915), "central values; uncertainties omitted here", 22, DIM, ss(t, 4, 5), "JB7", "ma")
    return img


@shot("p17", "preprint", "obs", "arXiv:2612.07969v2, submitted to Astronomy & Astrophysics", "title card floating in the star field, slow drift", "the new analysis is not yet peer reviewed")
def s50(t, u, d, D):
    cam = orbit_cam(MW0, lerp(120, 135, u), 0.9 + 0.2 * u, 0.5)
    F = base(cam)
    put_galaxy(F, "mw", MW0 + vec(0, -30, 0), 130, t, gain=0.6)
    img = F.hdr(0.9)
    a = ss(t, 0, .4)
    D.rect([360, 300, 1560, 700], "#f4f1e8", 0.95 * a, 6)
    D.text((410, 345), "arXiv:2612.07969  [astro-ph.GA]  4 December 2026", 26, "#4b5568", a, "JB7", shadow=False)
    D.text((410, 410), "Implications of Gaia DR4 proper motions", 48, "#10131c", a, "SG7", shadow=False)
    D.text((410, 470), "for the dynamics of the Local Group", 48, "#10131c", a, "SG7", shadow=False)
    D.text((410, 555), "T. Sawala, J. H\u00e4kkinen, K. Kivek\u00e4s", 32, "#4b5568", a, "SG5", shadow=False)
    D.rect([410, 615, 920, 668], "#ff4d3d", ss(t, .5, .9), 8)
    D.text((665, 626), "PREPRINT: NOT PEER REVIEWED", 28, "#ffffff", ss(t, .5, .9), "JB7", "ma", shadow=False)
    return img


# ---- p18 ----------------------------------------------------------------------------------------------
@shot("p18", 0, "diag", "Schematic: uncertainty shrinks as the observing baseline grows. ESA: DR5 not before end of 2030", "slow push as the error circle tightens", "longer baselines shrink the error")
def s51(t, u, d, D):
    img = dim_galaxy(t, u, 0.35)
    k = ss(t, 1.0, d - 2.0)
    rx, ry = lerp(330, 80, k), lerp(230, 55, k)
    cx, cy = 960, 450
    D.d.ellipse([cx - rx, cy - ry, cx + rx, cy + ry], fill=(127, 214, 255, 55), outline=(127, 214, 255, 230), width=3)
    D.dot((cx, cy), 7, TEXT)
    D.text((cx, 120), "what the data allow", 36, TEXT, ss(t, .2, .8), "SG7", "ma")
    x0, x1, y = 460, 1460, 830
    D.line([(x0, y), (x1, y)], DIM, 3, 1, False)
    for yr in (2014, 2019, 2026, 2030):
        x = x0 + (yr - 2014) / 17 * (x1 - x0)
        D.line([(x, y - 14), (x, y + 14)], TEXT, 3, 1, False)
        D.text((x, y + 30), str(yr), 28, TEXT, 1, "JB7", "ma")
    D.dot((x0 + k * (x1 - x0), y), 11, AMBER)
    D.text((x0 + 16.6 / 17 * (x1 - x0), y - 70), "DR5: not before the end of 2030", 28, AMBER, ss(t, 3.0, 3.8), "SG7", "ra")
    return img


# ---- p19 ----------------------------------------------------------------------------------------------
@shot("p19", 0, "diag", "Separation compressed for framing", "long pull back from inside the Milky Way to the whole pair", "from Slipher to today")
def s52(t, u, d, D):
    mid = (MW0 + M31) / 2
    k = ss(u)
    cam = orbit_cam(MW0 * (1 - k) + mid * k, lerp(26, 400, k), lerp(1.3, 0.05, u), lerp(0.3, 0.4, u))
    img = present(t, u, cam, lerp(30, 320, k)).hdr(1.15)
    big(D, "We do not know.", None, t - d * 0.35, 870, TEXT, 84)
    return img


@shot("p19", "galaxy", "hypo", "Two possible futures from this film's simplified model", "both possible paths drawn at once, slow rise", "one possible future among several")
def s53(t, u, d, D):
    cam = orbit_cam(np.zeros(3), lerp(900, 1100, u), lerp(-0.2, 0.2, u), lerp(0.75, 1.0, u), 50)
    F = base(cam)
    put_sim(F, "head", 0.05, 1000, 1.8)
    img = F.hdr(1.4)
    g = ss(t, .2, d * 0.8)
    for name, col in (("head", CORAL), ("miss", CYAN)):
        s = SIM[name]
        k = max(2, int(g * 8.0 / S.SNAP))
        D.line3(cam, s["c2"][:k], col, 3, 0.8)
        D.line3(cam, s["c1"][:k], col, 1, 0.5)
    return img


@shot("p19", "out", "obs", "", "settle on the two galaxies and hold a slow orbit; end card", "the real collision or miss is under way now")
def s54(t, u, d, D):
    mid = (MW0 + M31) / 2
    cam = orbit_cam(mid, lerp(370, 430, ss(u)), lerp(0.05, 1.5, u), lerp(0.35, 0.22, u))
    img = present(t, u, cam, 320).hdr(1.15)
    end = d - 8.0
    big(D, "one hair's width at a time", None, t - 2.0, 870, TEXT, 64, out=end if end > 3 else None)
    a = ss(t, end, end + 0.8)
    if a > 0:
        D.rect([330, 150, 1590, 930], "#04060d", 0.72 * a, 20)
        D.text((W / 2, 185), "SOURCES", 36, AMBER, a, "SG7", "ma", 6)
        lines = ["Slipher 1913 \u2022 Hubble 1923 \u2022 Kahn & Woltjer 1959 \u2022 Toomre & Toomre 1972",
                 "Cox & Loeb 2008 \u2022 Schroder & Smith 2008 \u2022 van der Marel et al. 2012, 2019",
                 "Cautun et al. 2019 \u2022 Sawala et al. 2025, Nature Astronomy",
                 "Gaia Collaboration 2026 \u2022 Sawala et al. 2026 (preprint) \u2022 NASA \u2022 ESA",
                 "", "Images: NASA, ESA, STScI, Hubble Heritage, PHAT, R. Gendler (CC BY 4.0)",
                 "Z. Levay, R. van der Marel, T. Hallas, A. Mellinger \u2022 I. Roberts, J. Hagemeyer (public domain)",
                 "Textures: Solar System Scope (CC BY 4.0)",
                 "Music: Kevin MacLeod: Heart of Nowhere, Echoes of Time, Long Note Two (CC BY)",
                 "Narration: AI voice. 3D scenes: simplified models made for this film, not photographs.",
                 "Not reviewed or endorsed by NASA or ESA."]
        for i, s in enumerate(lines):
            D.text((W / 2, 270 + i * 54), s, 27, TEXT if i < 4 else DIM, a, "SG5", "ma")
    return img


# ------------------------------------------------------------------------------------------------ timeline
def norm(w):
    return re.sub(r"[^\w]", "", w.lower())


def cue_time(pid, cue, occurrence=0):
    para = next(p for p in TL["paragraphs"] if p["id"] == pid)
    if cue == 0:
        return para["start"]
    hits = [w for w in para["words"] if norm(w["text"]) == cue] or [w for w in para["words"] if norm(w["text"]).startswith(cue)]
    if not hits:
        raise SystemExit(f"storyboard: cue '{cue}' not found in {pid}")
    return hits[min(occurrence, len(hits) - 1)]["start"]


def schedule():
    out = []
    for i, s in enumerate(SHOTS):
        t0 = 0.0 if i == 0 else max(0.0, cue_time(s["p"], s["cue"]) - 0.2)
        out.append(dict(s, t0=t0, id=f"S{i + 1:02d}"))
    for i, s in enumerate(out):
        s["t1"] = out[i + 1]["t0"] if i + 1 < len(out) else TL["total"]
        if s["t1"] - s["t0"] < 1.0:
            raise SystemExit(f"storyboard: shot {s['id']} lasts {s['t1'] - s['t0']:.2f}s (cue order?)")
    return out


XF = 0.45   # cross-dissolve seconds
PUSH = {"S08", "S26", "S35", "S38", "S44", "S45", "S47", "S49", "S50", "S51", "S54"}
SCHED = []


def render_shot(s, T):
    d = s["t1"] - s["t0"]
    t = T - s["t0"]
    D = E.Draw()
    u = min(1.0, max(0.0, t / d))
    img = s["fn"](t, u, d, D)
    if s["id"] in PUSH:
        img = D.composite(img.astype(np.float32))
        z = 1.0 + (min(0.17, 0.012 * d) if s["id"] == "S49" else min(0.07, 0.009 * d)) * u
        img = cv2.warpAffine(img, np.float32([[z, 0, (1 - z) * W / 2], [0, z, (1 - z) * H / 2]]), (W, H), flags=cv2.INTER_LINEAR)
        D = E.Draw()
    chip(D, s["status"], t, s["source"])
    return D.composite(img)


def frame(n):
    T = n / E.FPS
    i = max(k for k, s in enumerate(SCHED) if s["t0"] <= T + 1e-9)
    s = SCHED[i]
    img = render_shot(s, T)
    if i and T - s["t0"] < XF:
        a = ss((T - s["t0"]) / XF)
        img = render_shot(SCHED[i - 1], T) * (1 - a) + img * a
    fade = min(1.0, 0.25 + T / 0.5) * min(1.0, max(0.0, (TL["total"] - T) / 1.2))
    return E.finish(np.clip(img * fade, 0, 1).astype(np.float32), n)


# ------------------------------------------------------------------------------------------------ loading
def load_assets(folder):
    for f in os.listdir(folder):
        if f.lower().endswith((".jpg", ".png")):
            im = cv2.imread(os.path.join(folder, f), cv2.IMREAD_COLOR)
            if im is None:
                raise SystemExit(f"unreadable asset {f}")
            if max(im.shape[:2]) > 3000:
                k = 3000 / max(im.shape[:2])
                im = cv2.resize(im, None, fx=k, fy=k, interpolation=cv2.INTER_AREA)
            AS[os.path.splitext(f)[0]] = cv2.cvtColor(im, cv2.COLOR_BGR2RGB)
    # a plain white ball with two seams for the analogy
    ball = np.full((256, 512, 3), 232, np.uint8)
    for off in (0, 256):
        pts = np.array([[(x + off) % 512, int(128 + 62 * math.sin(x / 512 * 4 * math.pi))] for x in range(0, 256, 4)], np.int32)
        cv2.polylines(ball, [pts], False, (190, 40, 30), 7, cv2.LINE_AA)
    AS["ball"] = ball


def load_sims(names):
    with mp.get_context("fork").Pool(len(names)) as pool:
        for r in pool.map(S.run, names):
            SIM[r["name"]] = r


def init(timeline, assets):
    global TL, SCHED
    TL = json.load(open(timeline))
    load_assets(assets)
    load_sims(["head", "wide", "miss"])
    SCHED = schedule()
    for k in ("mw", "m31"):
        galaxy(k)
    fan()
    _sun_index()


def board(timeline, out):
    global TL
    TL = json.load(open(timeline))
    sch = schedule()
    os.makedirs(out, exist_ok=True)
    fmt = lambda x: f"{int(x // 60)}:{x % 60:04.1f}"
    with open(f"{out}/storyboard.md", "w", encoding="utf-8") as f:
        f.write(f"# Storyboard: The Galaxy Crash That May Never Happen\n\nRuntime {fmt(TL['total'])}, {len(sch)} shots. Generated from film.py and the narration timeline.\n\n")
        f.write("| Shot | Time | Narration cue | Visual | Camera | Label | Source on screen |\n|---|---|---|---|---|---|---|\n")
        for s in sch:
            f.write(f"| {s['id']} | {fmt(s['t0'])}-{fmt(s['t1'])} | {s['p']}: {s['cue'] or 'paragraph start'} | {s['visual']} | {s['camera']} | {E.STATUS[s['status']][0]} | {s['source']} |\n")
    json.dump([dict(shot=s["id"], start=round(s["t0"], 2), end=round(s["t1"], 2), camera=s["camera"]) for s in sch], open(f"{out}/camera-plan.json", "w"), indent=1)


def thumb(assets, out):
    """1280x720: two galaxies about to pass each other, four words."""
    load_assets(assets)
    cam = E.Cam((0, 62, -150), (0, 0, 0), 50)
    F = base(cam, 1.3)
    put_galaxy(F, "mw", vec(-46, -14, -26), 120, scale=1.55, gain=1.9, n=420000, incl=-0.55, node=0.5)
    put_galaxy(F, "m31", vec(52, 8, 28), 120, scale=1.45, gain=2.0, n=420000, incl=-0.95, node=-0.6)
    D = E.Draw()
    pa = cam.project(np.float32([[60, 34, 28], [28, 42, 0], [-8, 38, -22], [-38, 26, -36]]))
    pts = np.stack([pa[0], pa[1]], 1)
    curve = []
    for s in np.linspace(0, 1, 60):
        a, b, c, d = pts
        curve.append((1 - s) ** 3 * a + 3 * (1 - s) ** 2 * s * b + 3 * (1 - s) * s * s * c + s ** 3 * d)
    D.line(curve[:-4], "#ff4d3d", 14, 1.0)
    D.arrow(curve[-6], curve[-1], "#ff4d3d", 14, 1.0)
    img = D.composite(F.hdr(1.45))
    D = E.Draw()
    D.text((W / 2, 720), "IT MIGHT MISS", 250, "#ffffff", 1, "SG7", "ma")
    D.text((W / 2, 996), "ANDROMEDA  vs  MILKY WAY", 58, AMBER, 1, "SG7", "ma", 4)
    y = np.clip((np.arange(H, dtype=np.float32) - 640) / 300, 0, 1)[:, None, None]
    img = img * (1 - 0.72 * y)
    img = D.composite(img.astype(np.float32))
    im = E.finish(np.clip(img, 0, 1).astype(np.float32), 0)
    cv2.imwrite(out, cv2.cvtColor(cv2.resize(im, (1280, 720), interpolation=cv2.INTER_AREA), cv2.COLOR_RGB2BGR))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("cmd")
    ap.add_argument("args", nargs="*")
    ap.add_argument("--range", default=None)
    ap.add_argument("--jobs", type=int, default=4)
    a = ap.parse_args()
    if a.cmd == "board":
        board(*a.args)
        return
    if a.cmd == "thumb":
        thumb(*a.args)
        return
    timeline, assets, out = a.args
    init(timeline, assets)
    total = int(round(TL["total"] * E.FPS))
    if a.cmd == "stills":
        os.makedirs(out, exist_ok=True)
        picks = [(s["id"], int((s["t0"] + (s["t1"] - s["t0"]) * 0.72) * E.FPS)) for s in SCHED]
        ns = [m for _, n in picks for m in (n - 15, n)]      # each pair measures half a second of motion
        report = []
        with mp.get_context("fork").Pool(a.jobs) as pool:
            it = pool.imap(frame, ns)
            for sid, n in picks:
                before, im = next(it), next(it)
                g = [cv2.resize(cv2.cvtColor(x, cv2.COLOR_RGB2GRAY), (160, 90), interpolation=cv2.INTER_AREA).astype(np.float32) for x in (before, im)]
                d = np.abs(g[1] - g[0])
                mean, moved = float(d.mean()), float((d > 6).mean())
                report.append(dict(shot=sid, mean=round(mean, 2), moved=round(moved, 4), near_static=bool(mean < 0.6 and moved < 0.01)))
                cv2.imwrite(f"{out}/{sid}.jpg", cv2.cvtColor(im, cv2.COLOR_RGB2BGR), [cv2.IMWRITE_JPEG_QUALITY, 90])
                print("still", report[-1], flush=True)
        json.dump(report, open(f"{out}/motion.json", "w"), indent=1)
        return
    lo, hi = (int(x) for x in a.range.split(":")) if a.range else (0, total)
    enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(E.FPS), "-i", "-",
                            "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-maxrate", "9M", "-bufsize", "18M", "-pix_fmt", "yuv420p", "-g", "60", out], stdin=subprocess.PIPE)
    with mp.get_context("fork").Pool(a.jobs) as pool:
        for k, im in enumerate(pool.imap(frame, range(lo, hi), chunksize=2)):
            enc.stdin.write(im.tobytes())
            if k % 150 == 0:
                print("frame", lo + k, "of", lo, hi, flush=True)
    enc.stdin.close()
    if enc.wait():
        raise SystemExit("ffmpeg failed")


if __name__ == "__main__":
    main()
