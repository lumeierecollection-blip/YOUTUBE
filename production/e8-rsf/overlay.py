"""Grade + galaxy model shots + projected labels + captions. python overlay.py WORDS FRAMES_DIR OUT.mp4 [--only i,j,k --png DIR]"""
import argparse, math, os, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import cv2, numpy as np
from PIL import Image, ImageDraw, ImageFont
import rsfcam as R
import galaxy as G
HERE = os.path.dirname(os.path.abspath(__file__)); W, H = R.W, R.H
ap = argparse.ArgumentParser(); ap.add_argument("words"); ap.add_argument("frames"); ap.add_argument("out"); ap.add_argument("--only"); ap.add_argument("--png"); a = ap.parse_args()
T = R.Timeline(a.words); L = T.L
F = lambda n, s: ImageFont.truetype(f"{HERE}/fonts/{n}.ttf", s)
fonts = {}
def font(n, s):
    s = int(round(s)); return fonts.setdefault((n, s), F(n, s))
ACC, INK, DIM = (255, 92, 56), (255, 255, 255), (206, 212, 226)
def al(c, k): return (*c, int(255 * R.clamp(k)))
def fade(t, a0, b0, fi=.18, fo=.2): return R.clamp((t - a0) / fi) * R.clamp((b0 - t) / fo)
def text(d, xy, s, f, col, k=1., anchor="mm"):
    sm = f.size < 60 and col not in ((12, 14, 20), ACC); d.text(xy, s, font=f, fill=al(INK if sm else col, k), anchor=anchor, stroke_width=4 if sm else 2, stroke_fill=(8, 10, 16, int(200 * R.clamp(k))))
def bez_pop(t, t0, d=.32):
    x = R.clamp((t - t0) / d); c = 1.9; return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2 if x > 0 else 0

# captions: up to four words, broken at punctuation
CH, cur = [], []
for w in T.words:
    cur.append([w["text"], w["start"] + T.lead, w["end"] + T.lead])
    if len(cur) >= 4 or w["text"][-1] in ".,?" or sum(len(x[0]) + 1 for x in cur) > 18: CH.append(cur); cur = []
if cur: CH.append(cur)
for n, c in enumerate(CH): c.append(min(CH[n + 1][0][1] - .031 if n + 1 < len(CH) else 99, c[-1][2] + .45))
def captions(d, t):
    for c in CH:
        ws, end = c[:-1], c[-1]
        if not (ws[0][1] - .03 <= t < end): continue
        f = font("SG7", 74); sp = 20; wd = [d.textlength(w[0], font=f) for w in ws]; tot = sum(wd) + sp * (len(ws) - 1); s = min(1, 800 / tot)
        if s < 1: f = font("SG7", 74 * s); wd = [d.textlength(w[0], font=f) for w in ws]; tot = sum(wd) + sp * (len(ws) - 1)
        x, y = W / 2 - tot / 2, 1352 + 10 * (1 - R.eo(t, ws[0][1] - .03, ws[0][1] + .12))
        for w, l in zip(ws, wd):
            on = t >= w[1] - .02; d.text((x, y), w[0], font=f, fill=al(INK, 1 if on else .42), anchor="lm", stroke_width=5, stroke_fill=(6, 8, 14, 235 if on else 90)); x += l + sp

# ---------- the model galaxies ----------
merge = G.simulate(side=.075, friction=.16)
miss = G.simulate(side=.27, friction=0.0, steps=700)
def first_pass(sim):
    d = np.linalg.norm(sim[1][:, 0] - sim[1][:, 1], axis=1)
    for i in range(1, len(d) - 1):
        if d[i] < d[i - 1] and d[i] <= d[i + 1]: return i
    return int(np.argmin(d))
S1, S2 = first_pass(merge), first_pass(miss)
STARS = np.zeros((H, W, 3), np.float32)
_r = np.random.default_rng(12)
for _ in range(2600):
    x, y, b = int(_r.integers(1, W - 1)), int(_r.integers(1, H - 1)), float(_r.power(.35) * .0 + _r.random() ** 4)
    STARS[y, x] = (.9 * b, .9 * b, .85 * b)
STARS = cv2.GaussianBlur(STARS, (0, 0), .7) * 1.8 + np.array([.045, .022, .016], np.float32)

def campos(yaw, el, dist, tgt):
    y, e = math.radians(yaw), math.radians(el); return tgt + dist * np.array([math.sin(y) * math.cos(e), -math.cos(y) * math.cos(e), math.sin(e)])
def g_state(t):
    u = R.clamp((t - T.tG) / (T.tC - T.tG))
    hit = T.word("five") - T.tG; x = t - T.tG
    s = S1 * R.clamp(x / max(hit + .5, .5)) ** 1.15 if x < hit + .5 else S1 + (x - hit - .5) * 95
    C = merge[1][int(min(len(merge[1]) - 1, s))]; mid = (C[0] * G.M[0] + C[1] * G.M[1]) / sum(G.M)
    proj = G.look(campos(-14 + 30 * u, 14 + 10 * u, R.mix(38, 25, R.ss(u, 0, .75)), mid), mid, 46, (W, H))
    return s, proj, C
def h_state(t, sim, sp, half):
    end = T.total - .5; u = R.clamp((t - T.tH) / (end - T.tH))
    s = R.mix(sp * .45, min(len(sim[0]) - 2, sp * 2.3), u)
    C = sim[1][int(s)]; mid = (C[0] * G.M[0] + C[1] * G.M[1]) / sum(G.M)
    return s, G.look(campos(8 - 16 * u, 10, 27, mid), mid, 30, (W, half))

yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); vig = (1 - .30 * np.clip((((xx - W / 2) / (W * .75)) ** 2 + ((yy - H / 2) / (H * .62)) ** 2), 0, 1.3) ** 1.4)[..., None]
def base(i):
    t = i / R.FPS; shot = T.shot(i)
    if shot in "AC":
        im = cv2.imread(f"{a.frames}/{i:05d}.png"); im = cv2.resize(im, (W, H), interpolation=cv2.INTER_CUBIC) if im.shape[0] != H else im; return im.astype(np.float32) / 255
    if shot == "G":
        s, proj, _ = g_state(t); return np.clip(STARS + G.splat(cv2, merge, s, proj, (W, H)), 0, 1)
    out = STARS.copy(); half = H // 2
    for k, (sim, sp) in enumerate(((merge, S1), (miss, S2))):
        s, proj = h_state(t, sim, sp, half); out[k * half:(k + 1) * half] += G.splat(cv2, sim, s, proj, (W, half))
    return np.clip(out, 0, 1)

def draw(i):
    t = i / R.FPS; im = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im); shot = T.shot(i)
    hook = lambda k: (text(d, (W / 2, 372), "THIS IS COMING", font("SG7", 104), INK, k), text(d, (W / 2, 478), "FOR YOU", font("SG7", 104), ACC, k))
    k = R.clamp((L[1] - .25 - t) / .2)
    if k > 0: hook(k)
    if t > T.total - .24: hook(R.clamp((t - (T.total - .24)) / .2))
    if shot == "A":
        c = R.cam(T, i)
        if t < L[1] - .2:
            x, y, _ = R.project(c, c[0] + R.A_V * 100); k = fade(t, .1, L[1] - .2, .1, .2); d.ellipse((x - 70, y - 70, x + 70, y + 70), outline=al(ACC, k), width=4); text(d, (x, y + 108), "Andromeda", font("SG5", 34), INK, k)
        n = sum(1 for j in range(R.N_MOONS) if t >= R.a_moon_t(T, j)); k = fade(t, T.word("six") - .1, L[2] - .05)
        if k > 0 and n:
            s = 1 + .12 * math.exp(-max(0, t - R.a_moon_t(T, 5)) * 9) * (n == 6); text(d, (W / 2, 404), str(n), font("SG7", 220 * s), INK, k); text(d, (W / 2, 548), "FULL MOONS WIDE", font("JB7", 40), DIM, k)
        k = fade(t, L[2] + .05, T.tG - .35)
        if k > 0:
            km = int(110 * max(0, t - L[2])); text(d, (W / 2, 412), f"{km:,} km", font("JB7", 118), INK, k); text(d, (W / 2, 516), "CLOSER SINCE THIS SENTENCE BEGAN", font("JB7", 32), DIM, k)
    if shot == "G":
        s, proj, C = g_state(t)
        k = fade(t, T.tG + .15, T.word("five") + .3)
        for c, name, dy in ((C[0], "MILKY WAY  (you)", 150), (C[1], "ANDROMEDA", -190)):
            if k > 0:
                x, y, _ = proj(c); x = min(W - 260, max(260, x)); y = min(1060, y); text(d, (x, y + dy), name, font("JB7", 36), INK, k); d.line([(x, y + dy - 34 if dy > 0 else y + dy + 34), (x, y + dy * .45)], fill=al(ACC, k), width=4)
        hit = T.word("five"); yrs = 5.0 * R.clamp((t - T.tG) / max(hit - T.tG + .5, .5))
        k = fade(t, T.tG + .1, L[4] - .1)
        if k > 0: text(d, (W / 2, 392), f"+{yrs:.1f}", font("SG7", 180), INK, k); text(d, (W / 2, 516), "BILLION YEARS, IF IT HITS", font("JB7", 36), DIM, k)
        k = fade(t, L[4], T.tC, .2, .1)
        if k > 0: text(d, (W / 2, 420), "STARS PASS BY", font("SG7", 92), INK, k); text(d, (W / 2, 510), "ALMOST NONE COLLIDE", font("JB7", 40), DIM, k)
    if shot == "C":
        c = R.cam(T, i); nx = T.word("next"); pts = [R.surf(0, .03), R.surf(1, .03)]
        x0, y0, _ = R.project(c, pts[0]); k = fade(t, T.tC + .15, nx - .2)
        if k > 0: text(d, (x0, y0 - 190), "THE SUN", font("SG7", 70), INK, k); text(d, (x0, y0 - 122), "as a ping pong ball", font("SG5", 34), INK, k); d.line([(x0, y0 - 92), (x0, y0 - 52)], fill=al(ACC, k), width=5)
        g = R.ss(t, nx - .1, nx + 1.2)
        if g > 0:
            run = [R.project(c, R.surf(u, .02))[:2] for u in np.linspace(0, g, 80)]
            d.line(run, fill=al(ACC, 1), width=8, joint="curve")
            for q, lab, dy, kk in ((0, "the Sun", -66, g), (1, "the next star", -66, R.clamp((t - nx - 1.0) / .25))):
                x, y, _ = R.project(c, pts[q]); d.ellipse((x - 20, y - 20, x + 20, y + 20), outline=al(INK, kk), width=4); text(d, (min(W - 170, max(170, x)), y + dy), lab, font("JB7", 32), INK, kk)
        k = R.clamp((t - T.word("thousand") + .1) / .15)
        if k > 0: s = max(.02, bez_pop(t, T.word("thousand") - .1)); text(d, (W / 2, 404), "1,000 km", font("SG7", 170 * s), INK, k); text(d, (W / 2, 530), "TO THE NEAREST NEIGHBOUR", font("JB7", 36), DIM, k)
    if shot == "H":
        half = H // 2; d.line([(0, half), (W, half)], fill=al(INK, .5), width=3)
        k = R.clamp((t - T.tH - .15) / .25) * R.clamp((T.total - .28 - t) / .2)
        text(d, (96, 330), "COLLIDE", font("SG7", 96), ACC, k, "lm"); text(d, (96, half + 84), "MISS", font("SG7", 96), (150, 200, 255), k, "lm")
        kk = R.clamp((t - T.word("coin") + .1) / .2) * k
        if kk > 0: d.rounded_rectangle((250, half - 66, 830, half + 6), 36, fill=(10, 13, 22, int(235 * kk))); text(d, (W / 2, half - 30), "ABOUT 50 : 50", font("JB7", 46), INK, kk)
    tag, note = {"A": ("ARTIST'S IMPRESSION", "true size, far brighter"), "G": ("MODEL", "simplified, not a prediction"), "C": ("TO SCALE", "distance; ball enlarged"), "H": ("MODEL", "two possible paths")}[shot]
    k = 1.0 if t < T.total - .5 else R.clamp((T.total - .3 - t) / .2)
    if k > 0:
        f1, f2 = font("JB7", 25), font("SG5", 27); w1 = d.textlength(tag, font=f1); x, y = 96, 200
        d.rounded_rectangle((x, y, x + w1 + 28, y + 42), 6, fill=al(ACC, k)); text(d, (x + 14, y + 21), tag, f1, (12, 14, 20), k, "lm"); text(d, (x + w1 + 44, y + 21), note, f2, DIM, k, "lm")
    captions(d, t)
    return im
def load(i):
    f = base(i); s = cv2.resize(f, (W // 4, H // 4), interpolation=cv2.INTER_AREA); hi = np.clip(s - .62, 0, 1); bl = cv2.GaussianBlur(hi, (0, 0), 7) * .5 + cv2.GaussianBlur(hi, (0, 0), 26) * .45; f = f + cv2.resize(bl, (W, H), interpolation=cv2.INTER_LINEAR)
    g = np.random.default_rng(i).normal(0, .009, (H, W, 1)).astype(np.float32); return np.clip(f * vig + g, 0, 1)
def comp(i):
    f = load(i); XF = 8
    if i >= T.n - XF: k = (i - (T.n - XF) + 1) / (XF + 1); f = f * (1 - k) + load(0) * k
    o = np.asarray(draw(i)); al_ = o[..., 3:].astype(np.float32) / 255; rgb = o[..., 2::-1].astype(np.float32) / 255
    sh = cv2.GaussianBlur(al_[..., 0], (0, 0), 9)[..., None] * .55; f = f * (1 - sh); return ((f * (1 - al_) + rgb * al_) * 255 + .5).astype(np.uint8)
if a.only:
    os.makedirs(a.png, exist_ok=True)
    for i in [int(x) for x in a.only.split(",")]: cv2.imwrite(f"{a.png}/{i:05d}.png", comp(i))
else:
    from multiprocessing import Pool
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}", "-r", str(R.FPS), "-i", "-", "-c:v", "libx264", "-crf", "15", "-preset", "slow", "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-movflags", "+faststart", a.out], stdin=subprocess.PIPE)
    with Pool() as pool:
        for fr in pool.imap(comp, range(T.n), 4): p.stdin.write(fr.tobytes())
    p.stdin.close(); assert p.wait() == 0
