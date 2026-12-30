"""Grade + projected labels + captions. python overlay.py WORDS FRAMES_DIR OUT.mp4 [--only i,j,k --png DIR] [--src-scale]"""
import argparse, json, math, os, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import cv2, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import rsfcam as R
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
    sm = f.size < 60 and col not in ((12, 14, 20), ACC); d.text(xy, s, font=f, fill=al(INK if sm else col, k), anchor=anchor, stroke_width=4 if sm else 0, stroke_fill=(8, 10, 16, int(200 * R.clamp(k))))
def bez_pop(t, t0, d=.32):
    x = R.clamp((t - t0) / d); c = 1.9; return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2 if x > 0 else 0
def status(d, t, items):      # what kind of picture this is: observed / model / hypothetical / artist's impression
    for a0, b0, tag, note in items:
        k = fade(t, a0, b0, .15, .15)
        if k <= 0: continue
        f1, f2 = font("JB7", 25), font("SG5", 27); w1 = d.textlength(tag, font=f1); x, y = 96, 236
        d.rounded_rectangle((x, y, x + w1 + 28, y + 42), 6, fill=al(ACC, k)); text(d, (x + 14, y + 21), tag, f1, (12, 14, 20), k, "lm"); text(d, (x + w1 + 44, y + 21), note, f2, DIM, k, "lm")
DISP = {"seventy-five": "75", "thirty-four": "34", "ten": "10"}
def chunks():
    brk = [["What", "if", "Saturn"], ["replaced", "your", "Moon?"], ["Its", "rings", "would", "span"], ["75", "full", "Moons."], ["But", "every", "34", "hours,"], ["you'd", "lose", "them."], ["Edge-on,", "the", "main", "rings"], ["are", "only", "about"], ["10", "metres", "thick."],
           ["And", "Saturn's", "pull"], ["on", "your", "tides?"], ["More", "than"], ["seven", "thousand", "times"], ["the", "Moon's."], ["Except,", "Saturn"], ["wouldn't", "be"], ["your", "moon."], ["You'd", "be", "living"], ["on", "one", "of", "Saturn's,"], ["almost", "exactly"], ["where", "Dione"], ["orbits", "now."]]
    out, i = [], 0
    for b in brk:
        ws = T.words[i:i + len(b)]; i += len(b); out.append([[x, w["start"] + T.lead, w["end"] + T.lead] for x, w in zip(b, ws)])
    assert i == len(T.words); return out
CH = chunks()
for n, c in enumerate(CH): c.append(min(CH[n + 1][0][1] if n + 1 < len(CH) else 99, c[-1][2] + .45))
def captions(im, d, t):
    for c in CH:
        ws, end = c[:-1], c[-1]
        if not (ws[0][1] - .03 <= t < end): continue
        f = font("SG7", 74); sp = 20; wd = [d.textlength(w[0], font=f) for w in ws]; tot = sum(wd) + sp * (len(ws) - 1); s = min(1, 800 / tot)
        if s < 1: f = font("SG7", 74 * s); wd = [d.textlength(w[0], font=f) for w in ws]; tot = sum(wd) + sp * (len(ws) - 1)
        x, y = W / 2 - tot / 2, 1352 + 10 * (1 - R.eo(t, ws[0][1] - .03, ws[0][1] + .12))
        for w, l in zip(ws, wd):
            on = t >= w[1] - .02; d.text((x, y), w[0], font=f, fill=al(INK, 1 if on else .42), anchor="lm", stroke_width=5, stroke_fill=(6, 8, 14, 235 if on else 90)); x += l + sp
def P(i, p): return R.project(R.cam(T, i), p)
def hidden(cp, p, c=R.D_SAT, r=R.R_SAT / 1000 * .97):
    dv = np.asarray(p) - cp; n = np.linalg.norm(dv); u = dv / n; oc = c - cp; b = oc @ u; return b > 0 and (oc @ oc - b * b) < r * r and b < n
def path(d, i, pts, col, k, w, dash=0):
    cp = R.cam(T, i)[0]; run = []
    for j, p in enumerate(pts):
        x, y, z = P(i, p)
        if z <= 1 or hidden(cp, p) or (dash and (j // dash) % 2): 
            if len(run) > 1: d.line(run, fill=al(col, k), width=w, joint="curve")
            run = []; continue
        run.append((x, y))
    if len(run) > 1: d.line(run, fill=al(col, k), width=w, joint="curve")
def marker(d, x, y, r, col, k, w=4): d.ellipse((x - r, y - r, x + r, y + r), outline=al(col, k), width=w)

def draw(i):
    t = i / R.FPS; im = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im); shot = T.shot(i)
    # hook title, on screen from frame 0
    k = R.clamp((L[1] - .25 - t) / .2)
    if k > 0: text(d, (W / 2, 372), "WHAT IF THIS", font("SG7", 104), INK, k); text(d, (W / 2, 478), "WAS YOUR MOON?", font("SG7", 104), INK, k)
    if t > T.total - .24: k = R.clamp((t - (T.total - .24)) / .2); text(d, (W / 2, 372), "WHAT IF THIS", font("SG7", 104), INK, k); text(d, (W / 2, 478), "WAS YOUR MOON?", font("SG7", 104), INK, k)
    if shot == "A":
        c = R.cam(T, i)
        if t < 1.25:
            q = c[0] + R.unit(R.A_V + R.v3(-.27, 0, .15)) * 11500; x, y, _ = R.project(c, q); k = fade(t, -1, 1.2, .1, .3); marker(d, x, y, 24, ACC, k, 4); text(d, (x + 4, y + 50), "our Moon", font("SG5", 32), INK, k)
        n = sum(1 for j in range(R.N_MOONS) if t >= R.a_moon_t(T, j)); k = fade(t, L[1] + .05, L[2] - .05)
        if k > 0 and n: 
            s = 1 + .10 * math.exp(-max(0, t - R.a_moon_t(T, 74)) * 9) * (n == 75); text(d, (W / 2, 412), str(n), font("SG7", 210 * s), INK, k); text(d, (W / 2, 548), "FULL MOONS, TIP TO TIP", font("JB7", 36), DIM, k)
        k = fade(t, L[2] + .02, T.tC - .3)
        if k > 0:
            th = math.degrees(R.a_theta(T, t)) / 360 * R.PERIOD_H; text(d, (W / 2, 412), f"{th:04.1f} h", font("JB7", 130), INK, k); text(d, (W / 2, 512), "EDGE-ON EVERY 34 HOURS", font("JB7", 34), DIM, k)
        k = R.clamp((t - (L[2] + 1.62)) / .25)     # the plane the rings are still in
        if k > 0:
            m = R.a_major(T, t); m = m * (1 if m[0] > 0 else -1); rr = math.radians(19.6)
            for sg in (-1, 1):
                p0 = R.project(c, c[0] + R.unit(R.A_V + sg * m * math.tan(math.radians(9.6))) * 100); p1 = R.project(c, c[0] + R.unit(R.A_V + sg * m * math.tan(rr) * (.49 + .51 * k)) * 100)
                N = 14
                for j in range(N): u0, u1 = j / N, (j + .55) / N; d.line([(p0[0] + (p1[0] - p0[0]) * u0, p0[1] + (p1[1] - p0[1]) * u0), (p0[0] + (p1[0] - p0[0]) * u1, p0[1] + (p1[1] - p0[1]) * u1)], fill=al(ACC, k), width=4)
    if shot == "C":
        s0 = L[3] + 1.35; k = R.clamp((t - s0) / .3)
        if k > 0:
            hx, hy = R.HOUSE[0] - 4.9, R.HOUSE[1] - 3.4; g = R.eo(t, s0, s0 + .45); mid = P(i, (hx, hy, 0)); top, bot = P(i, (hx, hy, 5 * g)), P(i, (hx, hy, -5 * g))
            d.line([top[:2], bot[:2]], fill=al(ACC, k), width=7)
            for q in (top, bot): d.line([(q[0] - 24, q[1]), (q[0] + 24, q[1])], fill=al(ACC, k), width=7)
            s = R.clamp(bez_pop(t, T.word("ten") - .05), .001, 1.3)
            if t > T.word("ten") - .05: d.text((W / 2, 430), "10 m", font=font("SG7", 190 * s), fill=al(INK, 1), anchor="mm"); text(d, (W / 2, 560), "THE HEIGHT OF THIS HOUSE", font("JB7", 36), DIM, R.clamp((t - T.word("metres")) / .2))
    if shot == "D":
        cp = R.cam(T, i)[0]; k = fade(t, L[4] + .35, L[6] + .15)
        if k > 0:
            b = R.bulge(T, t); x0, x1 = R.RE * (1.10 + b), R.RE * (1.10 + b) + 2.3; p0, p1 = P(i, (x0, 0, 0)), P(i, (x1, 0, 0)); v = np.array(p1[:2]) - np.array(p0[:2]); n = v / np.linalg.norm(v); q = np.array([-n[1], n[0]]); e = np.array(p1[:2]); s_ = np.array(p0[:2])
            d.line([tuple(s_), tuple(e)], fill=al(ACC, k), width=8); d.polygon([tuple(e + n * 24), tuple(e + q * 17), tuple(e - q * 17)], fill=al(ACC, k)); text(d, tuple(e + n * 6 + np.array([-40, 58])), "TO SATURN", font("JB7", 28), INK, k)
        k = fade(t, L[4] + .35, L[5] + .02, .2, .05)
        if k > 0: text(d, (W / 2, 412), "×1", font("SG7", 150), INK, k); text(d, (W / 2, 528), "THE MOON'S TIDAL PULL TODAY", font("JB7", 36), DIM, k)
        k = fade(t, L[5], L[6] + .1, .04, .2)
        if k > 0: s = max(.02, bez_pop(t, L[5], .3)); text(d, (W / 2, 412), "×7,700", font("SG7", 200 * s), INK, k); text(d, (W / 2, 548), "SATURN AT THE SAME DISTANCE", font("JB7", 36), DIM, k)
        # the pull-back: real moon orbits, and Earth among them
        t0 = L[7] - .15; k = R.clamp((t - t0) / .3) * R.clamp((T.end_voice + .12 - t) / .22)
        if k > 0:
            hot = R.clamp((t - T.word("dione") + .1) / .25)
            for j, nm in enumerate(R.MOONS):
                g = R.eo(t, t0 + .12 * j, t0 + .8 + .12 * j); N = int(300 * g)
                col = DIM; w = 3; kk = .55 * k
                if nm == "DIONE": kk = mix_(.7, 1, hot) * k; w = 3 + int(3 * hot)
                path(d, i, [R.moon_orbit(nm, R.MOON_PH[nm] + 2 * math.pi * u / 300) for u in range(N + 1)], col, kk, w)
                x, y, z = P(i, R.moon_orbit(nm, R.MOON_PH[nm]))
                if z > 0 and 60 < x < W - 60 and not hidden(cp, R.moon_orbit(nm, R.MOON_PH[nm])): d.ellipse((x - 7, y - 7, x + 7, y + 7), fill=al(INK, k)); text(d, (x + (20 if x < 800 else -20), y - 24), nm, font("JB7", 26), INK, k * R.clamp((g - .3) / .3), "lm" if x < 800 else "rm")
            g = R.ss(t, L[7] + .05, T.word("dione") + .1); path(d, i, [R.earth_orbit(2 * math.pi * u / 400) for u in range(int(400 * g) + 1)], ACC, k, 6)
            x, y, z = P(i, (0, 0, 0)); rr = max(30, 1.5 * abs(P(i, R.v3(0, 0, R.RE))[1] - y) + 8); marker(d, x, y, rr, ACC, k, 5)
            text(d, (x - rr - 16, y - 4), "EARTH", font("SG7", 50), INK, k, "rm") 
            kd = k * hot
            if kd > 0:
                d.rounded_rectangle((150, 300, 930, 442), 14, fill=(10, 13, 22, int(225 * kd))); ff = font("SG7", 48)
                text(d, (182, 342), "DIONE", ff, INK, kd, "lm"); text(d, (898, 342), "377,400 km", ff, INK, kd, "rm"); text(d, (182, 402), "EARTH", ff, ACC, kd, "lm"); text(d, (898, 402), "384,400 km", ff, ACC, kd, "rm")
    status(d, t, [(-1, L[2], "HYPOTHETICAL", "true sizes, true distance"), (L[2], T.tC - .05, "MODEL", "Saturn keeps its 26.7° tilt"), (T.tC, T.tD - .02, "OBSERVED", "thickness. View: artist's impression"),
                  (T.tD + .05, L[6] + .1, "MODEL", "water bulge exaggerated"), (L[6] + .15, T.total - .5, "HYPOTHETICAL", "orbits to scale, distance from Saturn")])
    captions(im, d, t)
    return im
def mix_(a, b, k): return a + (b - a) * k
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); vig = (1 - .30 * np.clip((((xx - W / 2) / (W * .75)) ** 2 + ((yy - H / 2) / (H * .62)) ** 2), 0, 1.3) ** 1.4)[..., None]
def load(i):
    im = cv2.imread(f"{a.frames}/{i:05d}.png"); im = cv2.resize(im, (W, H), interpolation=cv2.INTER_CUBIC) if im.shape[0] != H else im; f = im.astype(np.float32) / 255
    s = cv2.resize(f, (W // 4, H // 4), interpolation=cv2.INTER_AREA); hi = np.clip(s - .62, 0, 1); bl = cv2.GaussianBlur(hi, (0, 0), 7) * .5 + cv2.GaussianBlur(hi, (0, 0), 26) * .45; f = f + cv2.resize(bl, (W, H), interpolation=cv2.INTER_LINEAR)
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
