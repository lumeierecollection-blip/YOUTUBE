"""Shared timeline, cameras and geometry (pure numpy). Used by scene.py (Blender) and overlay.py, so labels are projected, never hand-placed.
Numbers: NSSDCA Saturn/Moon/Saturnian satellite fact sheets, PDS Rings Node (A ring outer edge); agrees with the SOLSYS moon catalog."""
import json, math
import numpy as np
W, H, FPS = 1080, 1920, 30
R_SAT, R_SATP, R_RING_IN, R_RING_OUT = 60268., 54364., 74491., 136770.   # km (C ring inner edge .. A ring outer edge)
D_MOON, R_MOON, TILT = 384400., 1737.4, 26.73
GM_SAT, GM_EARTH = 37.931e6, 0.3986e6
PERIOD_H = 2 * math.pi * math.sqrt(D_MOON ** 3 / (GM_SAT + GM_EARTH)) / 3600   # 67.2 h
HALF_H = PERIOD_H / 2                                                      # 33.6 h between edge-on views
N_MOONS = int(2 * math.degrees(math.atan(R_RING_OUT / D_MOON)) / (2 * math.degrees(math.asin(R_MOON / D_MOON))))  # 75
TIDE = 568.32 / 0.07346                                                    # 7,736x at equal distance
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
        # sentences: 0 what if, 1 rings span, 2 every 34 h, 3 edge-on, 4 pull?, 5 seven thousand, 6 except, 7 living
        s.tA = 0.; s.tC = L[3] - 0.10; s.tD = L[4] - 0.12; s.total = round((s.end_voice + 1.25) * FPS) / FPS
        s.n = int(round(s.total * FPS))
        f = lambda t: int(round(t * FPS))
        s.cuts = {"A": (0, f(s.tC)), "C": (f(s.tC), f(s.tD)), "D": (f(s.tD), s.n)}
    def shot(s, i): return next(k for k, (a, b) in s.cuts.items() if a <= i < b)
    def word(s, text, k=0):
        m = [w for w in s.words if w["text"].lower().strip(".,?'") == text]; return m[k]["start"] + s.lead

# ---------- shot A: the sky from a boat, metres, camera near sea level ----------
KA = 20000. / D_MOON
ELEV, RHO = math.radians(25), math.radians(-24)
A_V = v3(0, math.cos(ELEV), math.sin(ELEV)); A_R = v3(1, 0, 0); A_U = v3(0, -math.sin(ELEV), math.cos(ELEV))
A_N = math.cos(RHO) * A_U + math.sin(RHO) * A_R; A_E = math.cos(RHO) * A_R - math.sin(RHO) * A_U
A_CAM0 = v3(0, 0, 4.2)
A_SAT = A_CAM0 + A_V * 20000.
def a_theta(T, t): return math.radians(90) * ss(t, T.L[2] + 0.15, T.L[2] + 2.05)
def a_pole(T, t):
    th, q = a_theta(T, t), math.radians(TILT)
    return math.cos(q) * A_N + math.sin(q) * (math.cos(th) * -A_V + math.sin(th) * A_E)
def a_sun(T, t):
    ph = a_theta(T, t) - math.radians(38); return math.cos(ph) * -A_V + math.sin(ph) * A_E + 0.10 * A_N
def a_major(T, t): return unit(np.cross(a_pole(T, t), A_V))      # ring major axis on the sky (points right)
def a_moon_dir(T, k, t):                                          # centre direction of moon k (0..74) along the ring span
    ang = math.radians((k - (N_MOONS - 1) / 2) * 2 * math.degrees(math.asin(R_MOON / D_MOON)) * 1.004)
    m = a_major(T, 0) * (1 if a_major(T, 0)[0] > 0 else -1); return math.cos(ang) * A_V + math.sin(ang) * m
def a_moon_t(T, k): a, b = T.L[1] + 0.10, T.L[1] + 1.95; x = k / (N_MOONS - 1); return a + (b - a) * (x ** 0.8)
def camA(T, t):
    pos = A_CAM0 + v3(0.5 * math.sin(t * .8), 3.2 * t, 0.12 * math.sin(t * 2.1))
    pos[2] += 1.5 * eo(t, 0, 3) + 70 * ss(t, T.L[2] - 0.35, T.L[2] + 1.1)
    base = unit(v3(0, math.cos(math.radians(16.5)), math.sin(math.radians(16.5))))
    wide = unit(v3(0, math.cos(math.radians(19)), math.sin(math.radians(19))))
    d0 = unit(mix(base, wide, eo(t, 0, T.L[1])))
    fov0 = mix(72, 66, eo(t, 0, T.L[1]))
    # track along the row of Moons, then pull out to the whole span
    k1 = ss(t, T.L[1] - 0.45, T.L[1] + 0.25); k2 = ss(t, T.L[1] + 0.35, T.L[1] + 2.2)
    lead = (k2 ** 0.9) * (N_MOONS - 1) * 0.5
    d = unit(mix(d0, a_moon_dir(T, 4 + lead * .93, t), k1)); fov = mix(fov0, 15, k1)
    d = unit(mix(d, A_V, ss(t, T.L[1] + 1.0, T.L[1] + 2.2))); fov = math.exp(mix(math.log(fov), math.log(67), k2)) if k2 > 0 else fov
    # time-lapse: closer on Saturn, sea leaves the frame
    k3 = ss(t, T.L[2] - 0.25, T.L[2] + 1.3); d = unit(mix(d, A_V, k3)); fov = mix(fov, 47, k3)
    # dive toward the edge-on line, right of the globe
    k4 = ei(t, T.tC - 0.75, T.tC); m = a_major(T, t); m = m * (1 if m[0] > 0 else -1)
    d = unit(mix(d, unit(A_V + m * math.tan(math.radians(13.5))), ss(t, T.tC - 0.75, T.tC - .1))); fov = math.exp(mix(math.log(fov), math.log(3.0), k4))
    return pos, pos + d * 100, 0., fov

# ---------- shot C: inside the ring, metres, ring plane z = 0, 10 m thick ----------
HOUSE = v3(1.5, 34, 0)
C_SATDIR = unit(v3(0.45, 1, 0.0))
C_SUN = unit(v3(-0.85, -0.45, 0.42))
def camC(T, t):
    x = clamp((t - T.tC) / (T.tD - T.tC)); k = 1 - (1 - x) ** 2.2
    P = [v3(-14, -170, 30), v3(-9, -60, 13), v3(-6, -6, 3.2), v3(-7.5, 8.5, -2.2)]
    a = [mix(P[i], P[i + 1], k) for i in range(3)]; b = [mix(a[i], a[i + 1], k) for i in range(2)]; pos = mix(b[0], b[1], k)
    tgt = mix(v3(8, 60, -6), HOUSE + v3(-.8, 0, .4), ss(x, 0, .75))
    return pos, tgt, math.radians(mix(-9, 3, k)), mix(62, 51, k)

# ---------- shot D: Earth, Saturn and the real moons, thousands of km, Earth at the origin ----------
D_SAT = v3(D_MOON / 1000, 0, 0); RE = 6.371
q_ = math.radians(TILT); D_POLE = unit(v3(-.20, -math.sqrt(math.sin(q_) ** 2 - .04), math.cos(q_)))
D_SUN = unit(v3(-0.55, -0.80, 0.30))
MOONS = {"ENCELADUS": 238.02, "TETHYS": 294.66, "DIONE": 377.40, "RHEA": 527.04}
_e1 = unit(np.cross(D_POLE, v3(1, 0, 0))); _e2 = np.cross(D_POLE, _e1)
def moon_orbit(name, a): r = MOONS[name]; return D_SAT + r * (math.cos(a) * _e1 + math.sin(a) * _e2)
MOON_PH = {"ENCELADUS": 0.9, "TETHYS": 2.3, "DIONE": 1.62, "RHEA": 3.7}
MOON_P = {"ENCELADUS": 1.370218, "TETHYS": 1.887802, "DIONE": 2.736915, "RHEA": 4.5175}
def earth_orbit(a): return D_SAT + D_SAT[0] * v3(-math.cos(a), -math.sin(a), 0)
def bulge(T, t):
    k = 0.018 * eo(t, T.L[4] + .5, T.L[4] + 1.0); a = T.L[5]
    x = clamp((t - a) / 1.0); big = 0.30 * (1 - math.exp(-6 * x) * math.cos(9 * x)) if x > 0 else 0
    return (k + big) * (1 - ss(t, T.L[6] + .3, T.L[6] + 1.6))
def camD(T, t):
    a, b, c, e = T.tD, T.L[6], T.L[7], T.end_voice
    K = [(a, v3(-11, -60, 21), v3(0, 0, -.6), 10, 40), (T.L[5], v3(6, -57, 12), v3(1.0, 0, -.7), 22, 41), (b - .15, v3(-15, -54, 14), v3(1.2, 0, -1.), 20, 42),
         (b + .5, v3(-36, -40, 16), v3(7, 1, -3), 9, 48), (b + 1.35, v3(-52, -11, 17), v3(60, 6, -8), 0, 56), (c + .75, v3(-300, -95, 370), v3(200, 10, -75), 0, 62), (e - .15, v3(-320, -150, 430), v3(205, 10, -85), 0, 64),
         (T.total, v3(-9.4, -1.5, 4.3), v3(120, 0, 27), 0, 66)]
    i = max(0, min(len(K) - 2, sum(t >= k[0] for k in K) - 1)); A, B = K[i], K[i + 1]
    # Catmull-Rom in log-distance would overshoot; use monotone cubic on every channel
    ts = [k[0] for k in K]
    def ch(vals):
        d = [(vals[j + 1] - vals[j]) / (ts[j + 1] - ts[j]) for j in range(len(ts) - 1)]
        m = [d[0]] + [0 if d[j - 1] * d[j] <= 0 else 2 * d[j - 1] * d[j] / (d[j - 1] + d[j]) for j in range(1, len(d))] + [d[-1] * .25]
        h = ts[i + 1] - ts[i]; u = clamp((t - ts[i]) / h)
        return (2 * u ** 3 - 3 * u ** 2 + 1) * vals[i] + (u ** 3 - 2 * u ** 2 + u) * h * m[i] + (-2 * u ** 3 + 3 * u ** 2) * vals[i + 1] + (u ** 3 - u ** 2) * h * m[i + 1]
    R = [np.linalg.norm(k[1]) for k in K]; r = math.exp(ch([math.log(x) for x in R]))
    dirv = unit(v3(*[ch([k[1][j] / R[n] for n, k in enumerate(K)]) for j in range(3)])); tg = v3(*[ch([k[2][j] for k in K]) for j in range(3)])
    return dirv * r, tg, math.radians(ch([k[3] for k in K])), ch([k[4] for k in K])

def cam(T, i):
    t = i / FPS; return {"A": camA, "C": camC, "D": camD}[T.shot(i)](T, t)
def basis(pos, tgt, roll):
    f = unit(tgt - pos); r = unit(np.cross(f, v3(0, 0, 1))); u = np.cross(r, f)
    return math.cos(roll) * r + math.sin(roll) * u, -math.sin(roll) * r + math.cos(roll) * u, f
def project(c, p):
    pos, tgt, roll, fov = c; r, u, f = basis(pos, tgt, roll); d = np.asarray(p, float) - pos; z = d @ f
    k = (H / 2) / math.tan(math.radians(fov) / 2); z_ = z if abs(z) > 1e-9 else 1e-9
    return W / 2 + k * (d @ r) / z_, H / 2 - k * (d @ u) / z_, z
