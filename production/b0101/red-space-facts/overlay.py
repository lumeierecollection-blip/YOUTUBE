"""Grade + projected labels + captions. python overlay.py WORDS FRAMES_DIR OUT.mp4 [--only i,j,k --png DIR] [--src-scale]"""
import argparse, json, math, os, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import cv2, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import rsfcam as R
HERE = os.path.dirname(os.path.abspath(__file__)); W, H = R.W, R.H
ap = argparse.ArgumentParser(); ap.add_argument("words"); ap.add_argument("frames"); ap.add_argument("out"); ap.add_argument("--only"); ap.add_argument("--png"); ap.add_argument("--hook"); ap.add_argument("--hframes"); a = ap.parse_args()
HK = json.load(open(a.hook)); HN = HK["h"]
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
DISP = {"twenty": "20"}
def chunks():
    brk = [["What", "if", "your", "Moon"], ["were", "20", "times", "closer?"], ["It", "would", "look"], ["over", "20", "times", "wider."], ["It", "would", "circle", "Earth"], ["every", "seven", "hours,"],
           ["so", "it", "would", "rise"], ["in", "the", "west."], ["And", "its", "tidal", "pull?"], ["Eight", "thousand"], ["times", "stronger,"], ["pulling", "on", "every", "ocean"], ["on", "your", "planet."], ["The", "catch?"], ["That's", "right", "at", "the", "edge."],
           ["A", "little", "closer,"], ["and", "Earth", "could"], ["tear", "it", "into", "a", "ring."], ["Luckily,", "your", "real", "Moon"], ["is", "drifting", "away,"], ["about", "four"], ["centimetres", "a", "year."]]
    out, i = [], 0
    for b in brk:
        ws = T.words[i:i + len(b)]; i += len(b); out.append([[x, w["start"] + T.lead, w["end"] + T.lead] for x, w in zip(b, ws)])
    assert i == len(T.words), (i, len(T.words)); return out
CH = chunks()
for n, c in enumerate(CH): c.append(min(CH[n + 1][0][1] - .031 if n + 1 < len(CH) else 99, c[-1][2] + .45))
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
def P(i, p): return R.project(R.cam(T, i), p)
def hidden(cp, p, c=(0, 0, 0), r=R.RE * .98):
    c = np.asarray(c, float); dv = np.asarray(p) - cp; n = np.linalg.norm(dv); u = dv / n; oc = c - cp; b = oc @ u; return b > 0 and (oc @ oc - b * b) < r * r and b < n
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
def circle(r, g=1.): return [R.orbit_pt(r, 2 * math.pi * u / 360) for u in range(int(360 * g) + 1)]
def title(d, k):
    text(d, (W / 2, 362), "WHAT IF THE MOON", font("SG7", 98), INK, k); text(d, (W / 2, 466), "CAME THIS CLOSE?", font("SG7", 98), INK, k)
def tag(d, x, y, s, k, anchor="mm", col=INK): text(d, (x, y), s, font("JB7", 30), col, k, anchor)
def km(v): return f"{int(round(v / 100) * 100):,} km"

def draw(i):
    t = i / R.FPS; im = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im); shot = T.shot(i); c = R.cam(T, i); cp = c[0]
    k = R.clamp((L[1] - .25 - t) / .2)
    if k > 0: title(d, k)
    if t > T.total - .24: hook_title(d, R.clamp((t - (T.total - .24)) / .2))
    if shot == "A":
        if t < 1.45:
            q = c[0] + R.unit(R.el(R.A_ELEV + 2.6) + R.v3(-.142, 0, 0)) * 18000; x, y, _ = R.project(c, q); k = fade(t, -1, 1.45, .1, .2); marker(d, x, y, 26, ACC, k, 4); text(d, (x + 8, y + 52), "today", font("SG5", 34), INK, k)
        n = sum(1 for j in range(R.N_ACROSS) if t >= R.a_moon_t(T, j)); k = fade(t, L[1] + .02, T.tB, .15, .05)
        if k > 0 and n:
            md = R.moon_dir(T, t); side = R.unit(np.cross(md, R.v3(0, 0, 1)))
            for j in range(n):
                ang = math.radians((j - (R.N_ACROSS - 1) / 2) * R.TODAY); q = c[0] + (math.cos(ang) * md + math.sin(ang) * side) * 18000
                x, y, _ = R.project(c, q); x2, y2, _ = R.project(c, c[0] + (math.cos(ang) * md + math.sin(ang) * side + side * math.tan(math.radians(R.TODAY / 2))) * 18000)
                r = math.hypot(x2 - x, y2 - y) * R.clamp(bez_pop(t, R.a_moon_t(T, j), .18), .01, 1.3)
                d.ellipse((x - r, y - r, x + r, y + r), outline=al(ACC, k), width=4, fill=al(INK, .55 * k))
            s = 1 + .10 * math.exp(-max(0, t - R.a_moon_t(T, R.N_ACROSS - 1)) * 9) * (n == R.N_ACROSS)
            text(d, (W / 2, 386), str(n), font("SG7", 190 * s), INK, k); text(d, (W / 2, 510), "OF TODAY'S MOONS ACROSS", font("JB7", 36), DIM, k)
    if shot == "B":
        k = fade(t, T.tB, T.tW, .12, .08)
        g = R.eo(t, T.tB, T.tB + .8); path(d, i, circle(R.DN, g), ACC, .9 * k, 5)
        h = R.PERIOD_H * R.clamp((t - T.tB) / (T.tW - T.tB)); text(d, (W / 2, 386), f"{h:04.1f} h", font("JB7", 130), INK, k); text(d, (W / 2, 486), "ONE LAP AROUND EARTH", font("JB7", 34), DIM, k)
        x, y, z = P(i, R.moon_pos(T, t)); marker(d, x, y, 66, ACC, k, 4); tag(d, x, y - 98, "MOON", k)
        x0, y0, _ = P(i, (0, 0, 0)); tag(d, x0, y0 + 222, "19,200 km from centre", k)
    if shot == "W":
        k = fade(t, T.tW, T.tD, .12, .08)
        x, y, _ = R.project(c, c[0] + R.el(0) * 18000); yh = min(max(y, 1440), 1640)
        text(d, (230, yh + 70), "WEST", font("SG7", 60), INK, k); d.line([(160, yh + 112), (300, yh + 112)], fill=al(ACC, k), width=6)
        a = R.clamp((t - T.tW - .15) / .4); ax = 130; y1 = 1230; y2 = y1 - 330 * R.eo(t, T.tW + .15, T.tW + 1.1)
        d.line([(ax, y1), (ax, y2)], fill=al(ACC, k * a), width=8); d.polygon([(ax, y2 - 30), (ax - 20, y2 + 6), (ax + 20, y2 + 6)], fill=al(ACC, k * a))
        text(d, (W / 2, 386), "RISING WEST", font("SG7", 110), INK, k); text(d, (W / 2, 478), "THE OPPOSITE OF TODAY", font("JB7", 34), DIM, k)
    if shot == "D":
        mp = R.moon_pos(T, t)
        k = fade(t, L[4] + .3, L[6] + .1)
        if k > 0:
            b = R.bulge(T, t); x0, x1 = R.RE * (1.10 + b), R.RE * (1.10 + b) + 2.6; p0, p1 = P(i, (x0, 0, 0)), P(i, (x1, 0, 0)); v = np.array(p1[:2]) - np.array(p0[:2]); n = v / np.linalg.norm(v); q = np.array([-n[1], n[0]]); e = np.array(p1[:2])
            d.line([tuple(p0[:2]), tuple(e)], fill=al(ACC, k), width=8); d.polygon([tuple(e + n * 24), tuple(e + q * 17), tuple(e - q * 17)], fill=al(ACC, k))
            x, y, z = P(i, mp); x = min(x, W - 90); tag(d, x, y + 74, "MOON", k)
        k = fade(t, L[4] + .25, L[5] + .02, .2, .05)
        if k > 0: text(d, (W / 2, 386), "×1", font("SG7", 150), INK, k); text(d, (W / 2, 502), "THE MOON'S TIDAL PULL TODAY", font("JB7", 36), DIM, k)
        k = fade(t, L[5], L[6] + .05, .04, .2)
        if k > 0: s = max(.02, bez_pop(t, L[5], .3)); text(d, (W / 2, 386), "×8,000", font("SG7", 200 * s), INK, k); text(d, (W / 2, 516), "THE SAME MOON, 20× CLOSER", font("JB7", 36), DIM, k)
        k = R.clamp((t - (L[6] + .45)) / .3) * R.clamp((T.t_tear + .5 - t) / .3)
        if k > 0:
            g = R.eo(t, L[6] + .45, L[6] + 1.3); path(d, i, circle(R.ROCHE_FLUID / 1000, g), INK, .95 * k, 5); path(d, i, circle(R.ROCHE_RIGID / 1000, g), DIM, .6 * k, 3, 4)
            if t < T.t_tear: path(d, i, circle(R.moon_r(T, t), g), ACC, k, 5)
            if t < T.t_tear: x, y, z = P(i, mp); marker(d, x, y, 66, ACC, k, 5)
            kd = k * R.clamp((t - (L[6] + .8)) / .25)
            d.rounded_rectangle((120, 300, 960, 506), 14, fill=(10, 13, 22, int(225 * kd))); ff = font("SG7", 48)
            inside = R.moon_r(T, t) * 1000 < R.ROCHE_FLUID
            text(d, (150, 346), "ROCHE LIMIT*", ff, INK, kd, "lm"); text(d, (930, 346), "18,500 km", ff, INK, kd, "rm")
            text(d, (150, 410), "YOUR MOON", ff, ACC, kd, "lm"); text(d, (930, 410), km(R.moon_r(T, t) * 1000), ff, ACC, kd, "rm")
            text(d, (150, 472), "*where a loose moon gets pulled apart", font("SG5", 34), ACC if inside else DIM, kd, "lm")
        k = R.clamp((t - (T.t_tear + .9)) / .3) * R.clamp((T.tG - t) / .15)
        if k > 0: text(d, (W / 2, 386), "EARTH'S RING", font("SG7", 110), INK, k); text(d, (W / 2, 478), "MADE FROM YOUR MOON", font("JB7", 36), DIM, k)
    if shot == "G":
        k = R.clamp((t - T.tG - .1) / .25) * R.clamp((T.total - .25 - t) / .3)
        if k > 0:
            mz = R.D_MOON / 1000; e = P(i, (0, 0, 0)); m = P(i, (0, 0, mz))
            rm = max(30, abs(P(i, (0, 0, mz + R.RM))[1] - m[1]) + 16); marker(d, m[0], m[1], rm, ACC, k, 4)
            if rm < 120: text(d, (m[0] - rm - 18, m[1]), "MOON", font("SG7", 44), ACC, k, "rm")
            a = (t * 1.4) % 1.0; ay = m[1] - rm - 14 - 46 * a; d.polygon([(m[0], ay - 24), (m[0] - 18, ay + 6), (m[0] + 18, ay + 6)], fill=al(ACC, k * (1 - a)))
            if 0 < e[1] < H:
                rr = max(38, abs(P(i, (0, 0, R.RE))[1] - e[1]) + 14); marker(d, e[0], e[1], rr, INK, k, 4); text(d, (e[0] - rr - 18, e[1]), "EARTH", font("SG7", 44), INK, k, "rm")
                y1, y2 = e[1] - rr - 14, m[1] + rm + 14; y = y2
                while y < y1:
                    if not 1290 < y < 1410: d.line([(W / 2, y), (W / 2, min(y + 22, y1))], fill=al(DIM, .8 * k), width=4)
                    y += 40
                if y1 - y2 > 500: text(d, (W / 2 + 30, (y1 + y2) / 2), "384,400 km", font("SG7", 52), INK, k, "lm")
            elif t > L[8] + .5:       # Earth not in frame yet: the line already points back to it
                ke = k * R.clamp((t - L[8] - .5) / .3); y = m[1] + rm + 14
                while y < 1270: d.line([(W / 2, y), (W / 2, min(y + 22, 1270))], fill=al(DIM, .8 * ke), width=4); y += 40
                text(d, (W / 2 + 30, 990), "384,400 km", font("SG7", 52), INK, ke, "lm"); text(d, (W / 2 + 30, 1050), "TO EARTH", font("JB7", 32), DIM, ke, "lm")
            k1 = k * R.clamp((L[9] - t) / .15)
            if k1 > 0: text(d, (W / 2, 386), "THE REAL MOON", font("SG7", 104), INK, k1); text(d, (W / 2, 476), "DRIFTING AWAY FROM EARTH", font("JB7", 36), DIM, k1)
            k2 = k * R.clamp((t - L[9]) / .2)
            if k2 > 0: s = max(.02, bez_pop(t, L[9], .3)); text(d, (W * .3, 900), "+3.8 cm", font("SG7", 112 * s), INK, k2); text(d, (W * .3, 986), "EVERY YEAR", font("JB7", 36), DIM, k2)
    status(d, t, [(-1, T.tB, "HYPOTHETICAL", "19,200 km from Earth's centre"), (T.tB, T.tW, "MODEL", "orbit to scale, time-lapse"), (T.tW, T.tD, "MODEL", "same orbit direction as today"),
                  (T.tD + .02, L[6] + .1, "MODEL", "water bulge exaggerated"), (L[6] + .15, T.t_tear, "MODEL", "solid rock could survive closer"), (T.t_tear, T.tG, "ARTIST'S IMPRESSION", "simplified break-up"),
                  (T.tG, T.total - .25, "OBSERVED", "laser ranging. Sizes and distance to scale")])
    captions(im, d, t)
    return im
def mix_(a, b, k): return a + (b - a) * k
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); vig = (1 - .30 * np.clip((((xx - W / 2) / (W * .75)) ** 2 + ((yy - H / 2) / (H * .62)) ** 2), 0, 1.3) ** 1.4)[..., None]
def load(i, src=None):
    im = cv2.imread(f"{src or a.frames}/{i:05d}.png"); im = cv2.resize(im, (W, H), interpolation=cv2.INTER_CUBIC) if im.shape[0] != H else im; f = im.astype(np.float32) / 255
    s = cv2.resize(f, (W // 4, H // 4), interpolation=cv2.INTER_AREA); hi = np.clip(s - .62, 0, 1); bl = cv2.GaussianBlur(hi, (0, 0), 7) * .5 + cv2.GaussianBlur(hi, (0, 0), 26) * .45; f = f + cv2.resize(bl, (W, H), interpolation=cv2.INTER_LINEAR)
    g = np.random.default_rng(i).normal(0, .009, (H, W, 1)).astype(np.float32); return np.clip(f * vig + g, 0, 1)
def hook_title(d, k):
    text(d, (W / 2, 370), "THIS WAS", font("SG7", 128), INK, k); text(d, (W / 2, 506), "YOUR MOON", font("SG7", 150), ACC, k)
def hook_draw(i):
    t = i / R.FPS; im = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im); hook_title(d, 1.)
    status(d, t, [(-1, HK["D"] + 1, "ARTIST'S IMPRESSION", "what if: your Moon comes too close")])
    ws = HK["words"]; groups, g = [], []
    for w in ws:
        g.append(w)
        if w["text"][-1] in ".?!" or len(g) == 4: groups.append(g); g = []
    if g: groups.append(g)
    for n, c in enumerate(groups):
        end = groups[n + 1][0]["start"] - .031 if n + 1 < len(groups) else c[-1]["end"] + .45
        if not (c[0]["start"] - .03 <= t < end): continue
        f = font("SG7", 74); sp = 20; wd = [d.textlength(w["text"], font=f) for w in c]; tot = sum(wd) + sp * (len(c) - 1); s = min(1, 800 / tot)
        if s < 1: f = font("SG7", 74 * s); wd = [d.textlength(w["text"], font=f) for w in c]; tot = sum(wd) + sp * (len(c) - 1)
        x = W / 2 - tot / 2
        for w, l in zip(c, wd):
            on = t >= w["start"] - .02; d.text((x, 1352), w["text"], font=f, fill=al(INK, 1 if on else .42), anchor="lm", stroke_width=5, stroke_fill=(6, 8, 14, 235 if on else 90)); x += l + sp
    return im
def load_hook(i): return load(i, a.hframes)
def comp(j):
    XF = 24; i = j - HN
    if j < HN: f = load_hook(j); o = np.asarray(hook_draw(j))
    else:
        f = load(i)
        if i >= T.n - XF: k = (i - (T.n - XF) + 1) / (XF + 1); f = f * (1 - k) + load_hook(0) * k
        o = np.asarray(draw(i))
    al_ = o[..., 3:].astype(np.float32) / 255; rgb = o[..., 2::-1].astype(np.float32) / 255
    sh = cv2.GaussianBlur(al_[..., 0], (0, 0), 9)[..., None] * .55; f = f * (1 - sh); return ((f * (1 - al_) + rgb * al_) * 255 + .5).astype(np.uint8)
if a.only:
    os.makedirs(a.png, exist_ok=True)
    for i in [int(x) for x in a.only.split(",")]: cv2.imwrite(f"{a.png}/{i:05d}.png", comp(i))
else:
    from multiprocessing import Pool
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}", "-r", str(R.FPS), "-i", "-", "-c:v", "libx264", "-crf", "15", "-preset", "slow", "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-movflags", "+faststart", a.out], stdin=subprocess.PIPE)
    with Pool() as pool:
        for fr in pool.imap(comp, range(HN + T.n), 4): p.stdin.write(fr.tobytes())
    p.stdin.close(); assert p.wait() == 0
