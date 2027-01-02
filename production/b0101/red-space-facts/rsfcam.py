"""Shared timeline, cameras and geometry (pure numpy). Used by scene.py (Blender) and overlay.py, so labels are projected, never hand-placed.
Engine: production/e8-rsf at 904e6f7 (30 Dec film). Subject: the Moon 20x closer. Numbers and sources: REPORT.md."""
import json, math
import numpy as np
W, H, FPS = 1080, 1920, 30
D_MOON, R_MOON, R_EARTH = 384400., 1737.4, 6371.     # km
D_NEW = D_MOON / 20                                    # 19,220 km from Earth's centre
GM_EARTH, GM_MOON = 398600., 4903.                     # km3/s2
PERIOD_H = 2 * math.pi * math.sqrt(D_NEW ** 3 / (GM_EARTH + GM_MOON)) / 3600   # 7.3 h
ROCHE_FLUID, ROCHE_RIGID = 18470., 9500.               # km from Earth's centre
TIDE = (D_MOON / D_NEW) ** 3                           # 8000
v3 = lambda *a: np.array(a, float)
unit = lambda a: np.asarray(a, float) / np.linalg.norm(a)
clamp = lambda x, a=0., b=1.: max(a, min(b, x))
def ss(t, a, b): x = clamp((t - a) / (b - a)); return x * x * x * (x * (6 * x - 15) + 10)
def eo(t, a, b): x = clamp((t - a) / (b - a)); return 1 - (1 - x) ** 3
def ei(t, a, b): x = clamp((t - a) / (b - a)); return x ** 3
mix = lambda a, b, k: a + (b - a) * k

SEG = ["What if your Moon were twenty times closer", "It would look over twenty times wider", "It would circle Earth every seven hours",
       "so it would rise in the west", "And its tidal pull", "Eight thousand times stronger pulling on every ocean on your planet", "The catch That's right at the edge",
       "A little closer and Earth could tear it into a ring", "Luckily your real Moon is drifting away", "about four centimetres a year"]

class Timeline:
    def __init__(s, words_json, lead=-0.2):
        w = json.load(open(words_json)); s.words = w["words"]; s.lead = lead
        n = [len(x.split()) for x in SEG]; assert sum(n) == len(s.words), (sum(n), len(s.words))
        L = [s.words[sum(n[:k])]["start"] + lead for k in range(len(SEG))]; s.L = L; s.end_voice = s.words[-1]["end"] + lead
        s.tB = L[2] - .12; s.tW = L[3] - .06; s.tD = L[4] - .14; s.tG = L[8] - .14
        s.t_tear = s.word("tear") - .12
        s.total = round((s.end_voice + 1.25) * FPS) / FPS; s.n = int(round(s.total * FPS))
        f = lambda t: int(round(t * FPS))
        s.cuts = {"A": (0, f(s.tB)), "B": (f(s.tB), f(s.tW)), "W": (f(s.tW), f(s.tD)), "D": (f(s.tD), f(s.tG)), "G": (f(s.tG), s.n)}
    def shot(s, i): return next(k for k, (a, b) in s.cuts.items() if a <= i < b)
    def word(s, text, k=0):
        m = [w for w in s.words if w["text"].lower().strip(".,?'") == text]; return m[k]["start"] + s.lead

# ---------- boat scene: the sky from a boat, metres, camera near sea level ----------
def el(deg): return v3(0, math.cos(math.radians(deg)), math.sin(math.radians(deg)))
A_CAM0 = v3(0, 0, 4.2); SKY_D = 20000.                 # the moon is drawn at this distance with its true angular size
def ang_diam(elev):                                     # degrees, seen from the ground at that elevation
    e = math.radians(max(elev, 0)); dist = math.sqrt(D_NEW ** 2 - (R_EARTH * math.cos(e)) ** 2) - R_EARTH * math.sin(e)
    return 2 * math.degrees(math.asin(R_MOON / dist))
TODAY = 2 * math.degrees(math.asin(R_MOON / D_MOON))    # 0.518 deg
A_ELEV = 16.
A_V_ = el(A_ELEV)
N_ACROSS = int(ang_diam(A_ELEV) / TODAY)                # today's Moons side by side across the new one
def moon_elev(T, t): return A_ELEV if t < T.tB else mix(-2.5, 14.5, eo(t, T.tW - .15, T.tD + .2))
def moon_az(T, t): return 0. if t < T.tB else mix(-.045, .01, ss(t, T.tW, T.tD))
def moon_dir(T, t): return unit(el(moon_elev(T, t)) + v3(moon_az(T, t), 0, 0))
def moon_grow(T, t): return mix(.75, 1., eo(t, -.05, 1.1)) if t < T.tB else 1.
def a_moon_t(T, k): a, b = T.L[1] + 0.05, T.L[1] + 1.75; return a + (b - a) * ((k / (N_ACROSS - 1)) ** 0.85)
def camA(T, t):
    pos = A_CAM0 + v3(0.5 * math.sin(t * .8), 2.4 * t, 0.12 * math.sin(t * 2.1)); pos[2] += 1.5 * eo(t, 0, 3)
    d0 = unit(el(mix(15.0, 14.2, eo(t, 0, T.L[1])))); fov0 = mix(36, 34, eo(t, 0, T.L[1]))
    k = ss(t, T.L[1] - .35, T.L[1] + .45) * (1 - .35 * ss(t, T.tB - .6, T.tB))
    d = unit(mix(d0, el(A_ELEV + 1.6), k)); fov = math.exp(mix(math.log(fov0), math.log(28.5), k))
    return pos, pos + d * 100, 0., fov
def camW(T, t):
    u = t - T.tW; pos = A_CAM0 + v3(-1.5 + 0.3 * math.sin(t * .8), 14 + 1.8 * u, 2.6)
    d = unit(el(mix(13., 15., ss(t, T.tW, T.tD)))); return pos, pos + d * 100, math.radians(mix(2.5, -1, ss(t, T.tW, T.tD))), mix(46, 40, ss(t, T.tW, T.tD))

# ---------- space scenes: thousands of km, Earth at the origin ----------
RE = R_EARTH / 1000; RM = R_MOON / 1000; DN = D_NEW / 1000
D_SUN = unit(v3(-0.55, -0.80, 0.30))
def moon_theta(T, t):
    if t < T.tW: return mix(-2.35, -2.35 + 2 * math.pi, clamp((t - T.tB) / (T.tW - T.tB)))
    if t < T.L[6]: return 0.
    return .34 * (t - T.L[6])
def moon_r(T, t): return mix(DN, 16.6, ss(t, T.L[7] - .05, T.t_tear + .1))
def moon_pos(T, t):
    if t >= T.tG: return v3(0, 0, D_MOON / 1000)        # back to the real Moon, true distance
    a = moon_theta(T, t); return moon_r(T, t) * v3(math.cos(a), math.sin(a), 0)
def orbit_pt(r, a): return r * v3(math.cos(a), math.sin(a), 0)
def bulge(T, t):
    if t >= T.tG: return 0.
    k = 0.018 * eo(t, T.L[4] + .35, T.L[4] + .85); a = T.L[5]
    x = clamp((t - a) / 1.0); big = 0.30 * (1 - math.exp(-6 * x) * math.cos(9 * x)) if x > 0 else 0
    return (k + big) * (1 - ss(t, T.L[6] + .25, T.L[6] + 1.3))
def _keys(K, t):
    i = max(0, min(len(K) - 2, sum(t >= k[0] for k in K) - 1)); ts = [k[0] for k in K]
    def ch(vals):       # monotone cubic on every channel
        d = [(vals[j + 1] - vals[j]) / (ts[j + 1] - ts[j]) for j in range(len(ts) - 1)]
        m = [d[0]] + [0 if d[j - 1] * d[j] <= 0 else 2 * d[j - 1] * d[j] / (d[j - 1] + d[j]) for j in range(1, len(d))] + [d[-1] * .25]
        h = ts[i + 1] - ts[i]; u = clamp((t - ts[i]) / h)
        return (2 * u ** 3 - 3 * u ** 2 + 1) * vals[i] + (u ** 3 - 2 * u ** 2 + u) * h * m[i] + (-2 * u ** 3 + 3 * u ** 2) * vals[i + 1] + (u ** 3 - u ** 2) * h * m[i + 1]
    rad = [np.linalg.norm(k[1]) for k in K]; r = math.exp(ch([math.log(x) for x in rad]))
    dirv = unit(v3(*[ch([k[1][j] / rad[n] for n, k in enumerate(K)]) for j in range(3)])); tg = v3(*[ch([k[2][j] for k in K]) for j in range(3)])
    return dirv * r + tg, tg, math.radians(ch([k[3] for k in K])), ch([k[4] for k in K])
def camB(T, t):
    return _keys([(T.tB, v3(-15, -43, 54), v3(0, 0, -2.5), -5, 64), (T.tW, v3(11, -47.5, 50), v3(0, 0, -2.5), 3, 63)], t)
def camD(T, t):
    return _keys([(T.tD, v3(-16, -58, 22), v3(5.0, 0, -.6), -6, 49), (T.L[5], v3(-2, -60, 13), v3(6.8, 0, -.7), 4, 51), (T.L[6] - .15, v3(-14, -57, 15), v3(6.6, 0, -1.), 7, 51),
                  (T.L[6] + .9, v3(-4, -42, 56), v3(0, 0, -4.8), 0, 64), (T.t_tear, v3(8, -40, 54), v3(1.0, 0, -4.8), -2, 63), (T.tG, v3(20, -52, 36), v3(0, 0, -2.5), -7, 62)], t)
def camG(T, t):      # starts on the real Moon, draws back until Earth is in the same frame
    k = ss(t, T.tG + .45, T.L[9] - .1); back = ei(t, T.total - .5, T.total)
    d = math.exp(mix(math.log(10.5), math.log(560), k)) * (1 + .06 * clamp((t - T.tG) / 1.0))
    z = D_MOON / 1000 - min(192., mix(.22, .40, k) * d * .577)      # Moon stays below the title while Earth comes into frame
    z = mix(z, 192., ss(t, T.L[9] - .15, T.L[9] + .45))
    d = math.exp(mix(math.log(d), math.log(40), back)); z = mix(z, 2, back)
    tg = v3(0, 0, z); return tg + v3(0, -d, d * .04), tg, math.radians(mix(-3, 0, k)), 60.

def cam(T, i):
    t = i / FPS; return {"A": camA, "B": camB, "W": camW, "D": camD, "G": camG}[T.shot(i)](T, t)
def basis(pos, tgt, roll):
    f = unit(tgt - pos); r = unit(np.cross(f, v3(0, 0, 1))); u = np.cross(r, f)
    return math.cos(roll) * r + math.sin(roll) * u, -math.sin(roll) * r + math.cos(roll) * u, f
def project(c, p):
    pos, tgt, roll, fov = c; r, u, f = basis(pos, tgt, roll); d = np.asarray(p, float) - pos; z = d @ f
    k = (H / 2) / math.tan(math.radians(fov) / 2); z_ = z if abs(z) > 1e-9 else 1e-9
    return W / 2 + k * (d @ r) / z_, H / 2 - k * (d @ u) / z_, z
