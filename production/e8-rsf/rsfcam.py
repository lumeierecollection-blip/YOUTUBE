"""Shared timeline, cameras and geometry (pure numpy). Used by scene.py (Blender) and overlay.py, so labels are projected, never hand-placed.
Film: Andromeda. Numbers: M31 apparent size about 3.2 x 1 degrees; approach about 110 km/s; distance 2.5 million light-years;
Sawala et al. 2025 (Nature Astronomy): about a 50% chance of a merger within 10 billion years."""
import json, math
import numpy as np
W, H, FPS = 1080, 1920, 30
D_MOON, R_MOON = 384400., 1737.4
M31_DEG, N_MOONS = 3.2, 6
v3 = lambda *a: np.array(a, float)
unit = lambda a: np.asarray(a, float) / np.linalg.norm(a)
clamp = lambda x, a=0., b=1.: max(a, min(b, x))
def ss(t, a, b): x = clamp((t - a) / (b - a)); return x * x * x * (x * (6 * x - 15) + 10)
def eo(t, a, b): x = clamp((t - a) / (b - a)); return 1 - (1 - x) ** 3
def ei(t, a, b): x = clamp((t - a) / (b - a)); return x ** 3
mix = lambda a, b, k: a + (b - a) * k

class Timeline:
    def __init__(s, words_json, lead=-0.2):
        w = json.load(open(words_json)); s.words = w["words"]; s.lead = lead
        L = [c["start"] + lead for c in w["sentences"]]; s.L = L; s.end_voice = s.words[-1]["end"] + lead
        # sentences: 0 what if, 1 six moons, 2 every second, 3 five billion, 4 stars never touch, 5 ping pong, 6 the crash itself, 7 coin flip, 8 collide or miss
        s.tA = 0.; s.tG = L[3] - 0.10; s.tC = L[5] - 0.12; s.tH = L[6] - 0.12; s.total = round((s.end_voice + 1.15) * FPS) / FPS
        s.n = int(round(s.total * FPS))
        f = lambda t: int(round(t * FPS))
        s.cuts = {"A": (0, f(s.tG)), "G": (f(s.tG), f(s.tC)), "C": (f(s.tC), f(s.tH)), "H": (f(s.tH), s.n)}
    def shot(s, i): return next(k for k, (a, b) in s.cuts.items() if a <= i < b)
    def word(s, text, k=0):
        m = [w for w in s.words if w["text"].lower().strip(".,?'") == text]
        return m[k]["start"] + s.lead if m else s.L[1] + .8

# ---------- shot A: the night sky from a boat, metres ----------
ELEV = math.radians(25)
A_V = v3(0, math.cos(ELEV), math.sin(ELEV)); A_R = v3(1, 0, 0); A_U = v3(0, -math.sin(ELEV), math.cos(ELEV))
PA = math.radians(52)                                        # tilt of the galaxy's long axis on the sky
M_AXIS = math.cos(PA) * A_R + math.sin(PA) * A_U
A_CAM0 = v3(0, 0, 4.2)
def a_moon_t(T, k): return T.word("six") - .05 + k * .13
def a_moon_dir(k):
    ang = math.radians((k - (N_MOONS - 1) / 2) * 2 * math.degrees(math.asin(R_MOON / D_MOON)) * 1.01)
    return math.cos(ang) * A_V + math.sin(ang) * M_AXIS
def camA(T, t):
    pos = A_CAM0 + v3(0.5 * math.sin(t * .8), 3.2 * t, 0.12 * math.sin(t * 2.1)); pos[2] += 1.5 * eo(t, 0, 3)
    base = v3(0, math.cos(math.radians(16.5)), math.sin(math.radians(16.5))); wide = v3(0, math.cos(math.radians(19)), math.sin(math.radians(19)))
    d = unit(mix(base, wide, eo(t, 0, T.L[1]))); fov = mix(64, 56, eo(t, 0, T.L[1]))
    k1 = ss(t, T.L[1] - .35, T.L[1] + .75); d = unit(mix(d, A_V, k1)); fov = math.exp(mix(math.log(fov), math.log(8.6), k1))
    k2 = ss(t, T.L[2] - .1, T.L[2] + .9); fov *= mix(1, 1.45, k2)
    k3 = ei(t, T.tG - .7, T.tG); fov = math.exp(mix(math.log(fov), math.log(1.6), k3))
    return pos, pos + d * 100, 0., fov

# ---------- shot C: the ping pong ball, on the real Earth, thousands of km ----------
RE = 6.371
D_SUN = unit(v3(-0.55, -0.80, 0.30))
N0 = unit(v3(-.25, -.45, .86))
TAN = unit(v3(1, 0, 0) - N0 * N0[0])
ARC = 1.0 / RE                                                # exactly 1,000 km along the surface
def surf(u, lift=0.0): a = ARC * u; return (math.cos(a) * N0 + math.sin(a) * TAN) * (RE + lift)
def camC(T, t):
    x = clamp((t - T.tC) / (T.tH - T.tC)); a = T.word("next") if T.L else 0
    k = ss(t, a - .25, a + 1.35)
    p0 = surf(0) + N0 * .34 - TAN * .52; t0 = surf(0, .03)
    p1 = surf(.5) + unit(surf(.5)) * 2.5 - TAN * 1.1; t1 = surf(.5)          # behind the Sun ball, so the 1,000 km runs up the screen
    pos = mix(p0, p1, k) - TAN * .05 * (1 - x); tgt = mix(t0, t1, k)
    return pos, tgt, 0.0, mix(46, 42, k)

def cam(T, i):
    t = i / FPS; return {"A": camA, "C": camC}[T.shot(i)](T, t)
def basis(pos, tgt, roll):
    f = unit(tgt - pos); r = unit(np.cross(f, v3(0, 0, 1))); u = np.cross(r, f)
    return math.cos(roll) * r + math.sin(roll) * u, -math.sin(roll) * r + math.cos(roll) * u, f
def project(c, p):
    pos, tgt, roll, fov = c; r, u, f = basis(pos, tgt, roll); d = np.asarray(p, float) - pos; z = d @ f
    k = (H / 2) / math.tan(math.radians(fov) / 2); z_ = z if abs(z) > 1e-9 else 1e-9
    return W / 2 + k * (d @ r) / z_, H / 2 - k * (d @ u) / z_, z
