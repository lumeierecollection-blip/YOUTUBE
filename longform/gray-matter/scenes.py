"""The film: one connected body, a list of shots timed from the narration's word timings.
Claims and sources: production/LF-GM-20261231/docs/evidence-register.json."""
import math
import pathlib
import re

import numpy as np

import draw2d as D
import fake_timing
from gl import Camera, W, H

TAU = 2 * math.pi
NARRATION = pathlib.Path(__file__).resolve().parents[2] / "production/LF-GM-20261231/narration.txt"


def smooth(x):
    x = min(1.0, max(0.0, x))
    return x * x * x * (x * (6 * x - 15) + 10)


def ramp(t, a, b):
    return smooth((t - a) / (b - a)) if b > a else float(t >= a)


def win(t, a, b, fi=0.5, fo=0.45):
    return ramp(t, a, a + fi) * (1 - ramp(t, b - fo, b))


def norm(w):
    return re.sub(r"[^\w]", "", w.lower())


# ------------------------------------------------------------------ own geometry
def catmull(pts, n=16):
    p = [np.asarray(x, float) for x in pts]
    p = [2 * p[0] - p[1]] + p + [2 * p[-1] - p[-2]]
    out = []
    for i in range(1, len(p) - 2):
        a, b, c, d = p[i - 1:i + 3]
        for k in range(n):
            s = k / n
            out.append(0.5 * (2 * b + (c - a) * s + (2 * a - 5 * b + 4 * c - d) * s * s + (3 * b - a - 3 * c + d) * s ** 3))
    out.append(p[-2])
    return np.array(out)


def tube(pts, r, sides=10, u0=0.0):
    path = catmull(pts)
    n = len(path)
    V, N, F, U = [], [], [], []
    dist = np.r_[0, np.cumsum(np.linalg.norm(np.diff(path, axis=0), axis=1))]
    prev = None
    for i in range(n):
        t = path[min(n - 1, i + 1)] - path[max(0, i - 1)]
        t /= np.linalg.norm(t) + 1e-9
        a = np.cross(t, [0, 1, 0] if prev is None else prev)
        if np.linalg.norm(a) < 1e-6:
            a = np.cross(t, [1, 0, 0])
        a /= np.linalg.norm(a)
        b = np.cross(t, a)
        prev = b
        for k in range(sides):
            th = TAU * k / sides
            d = a * math.cos(th) + b * math.sin(th)
            V.append(path[i] + d * r); N.append(d); U.append(u0 + dist[i] / 14.0)
    for i in range(n - 1):
        for k in range(sides):
            p, q = i * sides + k, i * sides + (k + 1) % sides
            F += [[p, q, p + sides], [q, q + sides, p + sides]]
    return np.array(V), np.array(N), np.array(F), np.array(U)


def sphere(c, r, n=18, s=(1, 1, 1)):
    V, N, F = [], [], []
    for i in range(n + 1):
        th = math.pi * i / n
        for k in range(2 * n):
            ph = math.pi * k / n
            d = np.array([math.sin(th) * math.cos(ph), math.sin(th) * math.sin(ph), math.cos(th)])
            V.append(np.asarray(c, float) + d * r * np.asarray(s)); N.append(d)
    m = 2 * n
    for i in range(n):
        for k in range(m):
            p, q = i * m + k, i * m + (k + 1) % m
            F += [[p, p + m, q], [q, p + m, q + m]]
    return np.array(V), np.array(N), np.array(F), np.zeros(len(V))


def merge(*meshes):
    V, N, F, U, k = [], [], [], [], 0
    for v, n, f, u in meshes:
        V.append(v); N.append(n); F.append(f + k); U.append(u); k += len(v)
    return np.vstack(V), np.vstack(N), np.vstack(F), np.concatenate(U)


# ------------------------------------------------------------------ anatomy + landmarks
class Body:
    def __init__(self, npz):
        self.d = np.load(npz)
        self.names = sorted(k[:-2] for k in self.d.files if k.endswith("_v"))
        v = lambda g: self.d[g + "_v"].astype("f8")
        self.v = v
        L = self.L = {}
        mid = lambda a: (a.min(0) + a.max(0)) / 2
        dia = v("diaphragm")
        L["dia"] = mid(dia); L["dia_z0"], L["dia_z1"] = dia[:, 2].min(), dia[:, 2].max()
        for s, sel in (("r", dia[:, 0] < -3), ("l", dia[:, 0] > 3)):
            q = dia[sel]; L["dome_" + s] = q[q[:, 2].argmax()]
        q = dia[dia[:, 1] < dia[:, 1].min() + 3]; L["dia_front"] = q[q[:, 2].argmax()]
        for g in ("lung_r", "lung_l", "heart", "spleen", "medulla", "pons", "midbrain", "cerebellum", "cortex", "skin", "airway", "larynx"):
            a = v(g); L[g] = mid(a); L[g + "_lo"] = a.min(0); L[g + "_hi"] = a.max(0)
        ins = v("insula"); L["insula_l"] = mid(ins[ins[:, 0] > 0]); L["insula_r"] = mid(ins[ins[:, 0] < 0])
        for s in "rl":
            c = v("carotid_" + s); L["bif_" + s] = c[c[:, 2] > c[:, 2].max() - 0.8].mean(0)
        med = v("medulla")
        q = med[med[:, 1] < med[:, 1].min() + 0.5]; L["med_front"] = q.mean(0)
        r = v("ribs"); L["spine_y"] = r[:, 1].max() - 2.0; L["rib_top"] = r[:, 2].max()
        q = r[r[:, 0] < r[:, 0].min() + 2]; L["rib_lat"] = q.mean(0)
        sp, part = v("spine"), self.d["spine_p"]
        self.vert = [sp[part == i].mean(0) for i in range(int(part.max()) + 1)]
        self.cord_pts = [np.array([0, c[1] + 0.9, c[2]]) for c in sorted(self.vert, key=lambda c: -c[2])]
        self.own()

    def own(self):
        L = self.L
        med = L["medulla"]
        cord = [med + [0, 0.3, 0.2]] + [p for p in self.cord_pts if p[2] < L["medulla_lo"][2] - 0.5]
        self.extra = {"cord": tube(cord, 0.45)}
        c4 = sorted(self.vert, key=lambda c: -c[2])[3]
        nerves, vagi = [], []
        for s, sx in (("r", -1), ("l", 1)):
            dome = L["dome_" + s]
            hx = L["heart_lo"][0] - 0.5 if sx < 0 else L["heart_hi"][0] + 0.5
            neck = np.array([sx * 2.4, c4[1] - 1.2, c4[2] - 2])
            nerves.append(tube([[sx * 0.5, c4[1] + 0.9, c4[2]], [sx * 1.6, c4[1] - 0.2, c4[2] - 0.8], neck,
                                [sx * 3.6, L["lung_r_hi"][1] * 0.1 - 1.0, L["rib_top"] - 3], [hx, L["heart"][1] - 1.0, L["heart_hi"][2]],
                                [hx, L["heart"][1], L["heart"][2]], [dome[0] * 0.8, dome[1], dome[2] + 0.3]], 0.22, 8))
            b = L["bif_" + s]
            vagi.append(tube([med + [sx * 0.8, 0, 0], [b[0] * 0.8, b[1] + 1.2, b[2] + 3], [b[0] * 0.9, b[1] + 1.0, b[2]],
                              [sx * 2.0, L["airway"][1] + 0.6, L["airway_hi"][2] - 7], [sx * 3.2, L["airway"][1] + 1.6, L["airway_lo"][2] + 2],
                              [sx * 1.4, L["spine_y"] - 4, L["dia"][2] + 3]], 0.2, 8))
        self.extra["phrenic"] = merge(*nerves)
        self.extra["vagus"] = merge(*vagi)
        self.extra["cbody"] = merge(*[sphere(L["bif_" + s] + [0, 0.5, 0.2], 0.42) for s in "rl"])
        f = L["med_front"]
        self.extra["chemo"] = merge(*[sphere(f + [sx * dx, 0.15, dz], 0.16, 10) for sx in (-1, 1) for dx, dz in ((0.45, 0.6), (0.75, 0.1), (0.55, -0.4))])
        mouth = np.array([0.0, L["skin_lo"][1] + 3.5, L["larynx_hi"][2] + 5.2])
        ff = self.v("skin")
        q = ff[(np.abs(ff[:, 0]) < 0.6) & (np.abs(ff[:, 2] - mouth[2]) < 0.8)]
        if len(q):
            mouth[1] = q[:, 1].min()
        L["mouth"] = mouth
        self.extra["tube"] = tube([mouth + [0, 4, -0.5], mouth, mouth + [0, -4, -0.5], mouth + [0, -8, -5], mouth + [0, -9.5, -10]], 0.75, 14)
        L["bag"] = mouth + [0, -10, -16]
        self.extra["bag"] = sphere(L["bag"], 5.0, 30, (0.95, 0.7, 1.35))
        self.extra["airpath"] = tube([mouth + [0, 1, 0], mouth + [0, 5, -1], [0, L["larynx"][1], L["larynx"][2]],
                                      [0, L["airway"][1], L["airway"][2]], [0, L["airway"][1], L["airway_lo"][2] + 3]], 0.3, 8)

    def upload(self, R):
        for g in self.names:
            R.add(g, self.d[g + "_v"].astype("f8"), self.d[g + "_n"].astype("f8"), self.d[g + "_f"])
        for g, (v, n, f, u) in self.extra.items():
            R.add(g, v, n, f, u)


# ------------------------------------------------------------------ materials
COL = {
    "skin": (0.55, 0.80, 0.92), "ribs": (0.86, 0.80, 0.66), "cartilage": (0.62, 0.72, 0.76), "sternum": (0.86, 0.80, 0.66), "clavicle": (0.86, 0.80, 0.66),
    "spine": (0.80, 0.74, 0.62), "skull": (0.86, 0.80, 0.68), "intercostal": (0.66, 0.22, 0.20), "diaphragm": (0.78, 0.26, 0.22),
    "lung_r": (0.80, 0.45, 0.47), "lung_l": (0.80, 0.45, 0.47), "airway": (0.80, 0.82, 0.86), "larynx": (0.80, 0.82, 0.86),
    "heart": (0.66, 0.13, 0.13), "aorta": (0.80, 0.14, 0.14), "pulm": (0.26, 0.35, 0.78), "carotid_r": (0.82, 0.14, 0.14), "carotid_l": (0.82, 0.14, 0.14),
    "spleen": (0.46, 0.13, 0.27), "medulla": (0.86, 0.68, 0.54), "pons": (0.82, 0.68, 0.57), "midbrain": (0.80, 0.68, 0.58),
    "cerebellum": (0.72, 0.55, 0.52), "thalamus": (0.72, 0.62, 0.60), "insula": (0.90, 0.55, 0.40), "cortex": (0.82, 0.66, 0.62),
    "cord": (0.90, 0.78, 0.42), "phrenic": (1.0, 0.78, 0.20), "vagus": (0.45, 0.85, 0.95), "cbody": (1.0, 0.66, 0.1), "chemo": (1.0, 0.66, 0.1),
    "tube": (0.55, 0.75, 0.85), "bag": (0.45, 0.80, 0.90), "airpath": (0.4, 0.8, 1.0),
}
TEX = {"intercostal": 2, "diaphragm": 2, "ribs": 3, "spine": 3, "sternum": 3, "skull": 3, "clavicle": 3, "lung_r": 1, "lung_l": 1,
       "heart": 1, "spleen": 1, "medulla": 1, "pons": 1, "cerebellum": 1, "cortex": 1, "insula": 1}
GLASSC = {"skin": (0.25, 0.62, 0.78), "lung_r": (0.55, 0.50, 0.62), "lung_l": (0.55, 0.50, 0.62), "ribs": (0.45, 0.55, 0.60),
          "cortex": (0.45, 0.55, 0.75), "skull": (0.35, 0.50, 0.62)}
GROUPS = {
    "chest": ["ribs", "cartilage", "sternum", "clavicle"], "lungs": ["lung_r", "lung_l"], "tracheo": ["airway", "larynx"],
    "vessels": ["aorta", "pulm"], "carotids": ["carotid_r", "carotid_l"], "stem": ["medulla", "pons", "midbrain"], "brain": ["cortex", "cerebellum", "thalamus"],
}


def look(**kw):
    """look(lungs=(solid, glass), diaphragm=1, ...): a number is solid opacity; ('g', x) is x-ray."""
    out = {}
    for k, v in kw.items():
        solid, glass, glow = 0.0, 0.0, 0.0
        if isinstance(v, (int, float)):
            solid = float(v)
        elif v[0] == "g":
            glass = v[1]
        elif v[0] == "h":          # solid and highlighted
            solid, glow = v[1], v[2]
        for n in GROUPS.get(k, [k]):
            out[n] = (solid, glass, glow)
    return out


TORSO = dict(skin=("g", 0.75), chest=("g", 0.55), spine=("g", 0.5), lungs=("g", 0.9), diaphragm=1.0, tracheo=("g", 0.8), heart=("g", 0.8))


class Film:
    def __init__(self, body, timing):
        self.B, self.T = body, timing
        self.P = list(timing["paragraphs"])
        words = list(timing["words"])
        if len(self.P) < 19:        # short test render: estimated times after the end, so later shots exist but are never shown
            est = fake_timing.build(NARRATION)
            n = len(self.P)
            self.P += [dict(p, start=p["start"] + timing["duration"], end=p["end"] + timing["duration"]) for p in est["paragraphs"][n:]]
            words += [dict(w, start=w["start"] + timing["duration"], end=w["end"] + timing["duration"]) for w in est["words"] if w["paragraph"] >= n]
        self.words = [[] for _ in self.P]
        for w in words:
            self.words[w["paragraph"]].append(w)
        if len(self.P) != 19:
            raise SystemExit(f"the shot list was written for 19 paragraphs, timing has {len(self.P)}")
        self.end = timing["duration"]
        self.shots = []
        self.hold = []      # (t0, t1): breath held
        self.twitch = []    # involuntary contractions
        self.build()
        self.shots.sort(key=lambda s: s["t"])
        for i, s in enumerate(self.shots):
            s["end"] = self.shots[i + 1]["t"] if i + 1 < len(self.shots) else self.end

    # ---- timing
    def at(self, p, phrase=None, off=0.0):
        """time of the first word of `phrase` in paragraph p (paragraph start without a phrase)."""
        if phrase is None:
            return self.P[p]["start"] + off
        ws, q = self.words[p], [norm(x) for x in phrase.split()]
        ns = [norm(w["text"]) for w in ws]
        for i in range(len(ns) - len(q) + 1):
            if ns[i:i + len(q)] == q:
                return ws[i]["start"] + off
        raise SystemExit(f"phrase not in paragraph {p}: {phrase!r}")

    def fin(self, p, off=0.0):
        return self.P[p]["end"] + off

    def shot(self, t, cam, lk, over=None, dyn=None):
        self.shots.append(dict(t=t, cam=cam, look=lk, over=over, dyn=dyn))

    # ---- body state
    def breath(self, t):
        b = 0.5 - 0.5 * math.cos(TAU * t / 4.2)
        for a, z in self.hold:
            k = ramp(t, a - 1.2, a) * (1 - ramp(t, z, z + 1.0))
            b = b * (1 - k) + (0.86 + 0.012 * math.sin(t * 2.3)) * k
        return b

    def jerk(self, t):
        return sum(math.exp(-((t - x - 0.12) / 0.11) ** 2) for x in self.twitch if abs(t - x) < 0.8)

    def deforms(self, t, beat_hz=1.15, spleen=0.0):
        L, b, j = self.B.L, self.breath(t), self.jerk(t)
        bb = min(1.25, b + 0.3 * j)
        d = {"diaphragm": dict(dz=-2.0 * bb, z0=L["dia_z0"], z1=L["dia_z1"])}
        for g in ("lung_r", "lung_l"):
            apex = (L[g][0], L[g][1], L[g + "_hi"][2])
            d[g] = dict(pivot=apex, scale=(1 + 0.035 * bb, 1 + 0.05 * bb, 1 + 0.085 * bb))
        for g in ("ribs", "cartilage", "sternum", "intercostal"):
            d[g] = dict(pivot=(0, L["spine_y"], L["rib_top"]), rot=-0.035 * bb)
        ph = (t * beat_hz) % 1.0
        s = 1 - 0.045 * math.exp(-((ph - 0.18) / 0.09) ** 2)
        d["heart"] = dict(pivot=tuple(L["heart"]), scale=(s, s, s))
        k = 1 - 0.125 * spleen
        d["spleen"] = dict(pivot=tuple(L["spleen"]), scale=(k, k, k))
        sb = 1 + 0.045 * math.sin(t * 2.1)
        d["bag"] = dict(pivot=tuple(L["bag"]), scale=(sb, sb, 1))
        return d

    # ---- one frame
    def state(self, t):
        i = 0
        for k, s in enumerate(self.shots):
            if s["t"] <= t:
                i = k
        s = self.shots[i]
        prev = self.shots[i - 1] if i else s
        tr = ramp(t, s["t"], s["t"] + 1.6) if i else 1.0

        def camvals(sh):
            c = sh["cam"]
            u = (t - sh["t"])
            tgt = np.asarray(c["at"], float)
            dist = c["d"] * (1 - c.get("push", 0.05) * min(1.6, u / 14.0))
            az = c.get("az", 0) + c.get("turn", 7.0) * (u / 14.0) + 1.6 * math.sin(t * 0.37)
            el = c.get("el", 4) + 0.8 * math.sin(t * 0.29)
            shift = np.asarray(c.get("shift", (0, 0)), float)
            for when, m in c.get("moves", []):        # camera moves inside a shot, tied to words
                k = ramp(t, when, when + 2.4)
                tgt = tgt * (1 - k) + np.asarray(m.get("at", tgt), float) * k
                dist = dist * (1 - k) + m.get("d", dist) * k
                az = az * (1 - k) + m.get("az", az) * k
                el = el * (1 - k) + m.get("el", el) * k
                shift = shift * (1 - k) + np.asarray(m.get("shift", shift), float) * k
            return tgt, dist, az, el, shift

        a, b = camvals(prev), camvals(s)
        mix = [a[k] * (1 - tr) + b[k] * tr for k in range(5)]
        cam = Camera(mix[0], float(mix[1]), float(mix[2]), float(mix[3]), shift=mix[4])
        names = set(prev["look"]) | set(s["look"])
        items = {}
        for n in names:
            pa, pb = prev["look"].get(n, (0, 0, 0)), s["look"].get(n, (0, 0, 0))
            solid, glass, glow = (pa[k] * (1 - tr) + pb[k] * tr for k in range(3))
            items[n] = dict(solid=solid, glass=glass, glow=glow, color=GLASSC.get(n, COL[n]) if solid < 0.5 else COL[n], tex=TEX.get(n, 0),
                            glowc=(1.0, 0.55, 0.12) if n not in ("vagus", "tube", "bag") else (0.3, 0.85, 1.0))
        fx = dict(points=[], beat=1.15, spleen=0.0)
        if s["dyn"]:
            s["dyn"](t, items, fx)
        dfm = self.deforms(t, fx["beat"], fx["spleen"])
        for n, d in dfm.items():
            if n in items:
                items[n]["deform"] = d
        return cam, items, fx["points"], (prev, s, tr)

    def overlay(self, cv, t, cam, info):
        prev, s, tr = info
        if s["over"]:
            s["over"](cv, t, cam, win(t, s["t"] + 0.35, s["end"] + 0.05, 0.5, 0.45))
        self.furniture(cv, t)

    CH = ["THE ORDER YOU CANNOT KEEP", "THE PUMP AND ITS RHYTHM", "TWO GASES", "WHERE THE BREATH BREAKS", "THE BAG", "SUSPECT ONE: THE DIAPHRAGM",
          "THE COUNTER-EXPERIMENT", "THE COPY SENT UPSTAIRS", "THE BODY FIGHTS BACK", "WHEN THE WARNING IS OFF", "WHAT WE KNOW"]

    def furniture(self, cv, t):
        chs = self.T["chapters"]
        for i, c in enumerate(chs):
            end = chs[i + 1]["start"] if i + 1 < len(chs) else self.end
            a = win(t, c["start"] - 0.2 if i else 0.8, end - 0.3, 0.7, 0.5)
            D.kicker(cv, f"{i + 1:02d}", self.CH[i] if i < len(self.CH) else c["title"], a)
        # progress through the single held breath
        D.line(cv, [(72, 1066), (1848, 1066)], (70, 86, 102), 0.7, 3)
        D.line(cv, [(72, 1066), (72 + 1776 * t / self.end, 1066)], D.TEAL, 0.9, 3)
        for c in chs[1:]:
            x = 72 + 1776 * c["start"] / self.end
            D.line(cv, [(x, 1060), (x, 1072)], D.MUTED, 0.7, 2)

    # ------------------------------------------------------------------ overlay helpers
    def lab(self, cv, cam, p, tx, ty, title, sub="", a=1.0, t=0.0, t0=0.0, c=D.TEAL):
        k = ramp(t, t0, t0 + 0.8)
        D.label(cv, cam.project(p), tx, ty, title, sub, a * min(1, k * 3), c, k)

    def build(self):
        from shots import build
        build(self)
