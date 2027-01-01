#!/usr/bin/env python3
"""Frames + interface layer (labels with wire and dot, captions, gauge, film strip) -> silent.mp4.
usage: compose.py <frames-dir> <out-dir> <fonts-dir> [--draft: compose whatever frames exist as stills]"""
import glob, json, math, os, sys, subprocess
from concurrent.futures import ProcessPoolExecutor
from PIL import Image, ImageDraw, ImageFont, ImageFilter
H = os.path.dirname(os.path.abspath(__file__)); FR, OUT, FT = sys.argv[1:4]; DRAFT = "--draft" in sys.argv
TL = json.load(open(H + "/timing.json")); C = TL["cues"]; FPS = 30; TOTAL = TL["total"]; NF = round(TOTAL * FPS)
AN = {}
for p in glob.glob(FR + "/**/anchors_*.json", recursive=True): AN.update(json.load(open(p)))
FILES = {os.path.basename(p)[:-4]: p for p in glob.glob(FR + "/**/*.jpg", recursive=True)}
INK, PAPER, TEAL, ORANGE, MUTE = (16, 28, 32), (251, 251, 250), (42, 214, 200), (255, 138, 44), (178, 196, 196)
_f = {}
def font(n, s):
    if (n, s) not in _f: _f[(n, s)] = ImageFont.truetype(f"{FT}/{n}.ttf", s)
    return _f[(n, s)]
B, R, M = "DMSans-700", "DMSans-400", "JetBrainsMono-700"
SHOT = [("A", 0, C["B"]), ("B", C["B"], C["B2"]), ("B2", C["B2"], C["C"]), ("C", C["C"], C["D"]), ("D", C["D"], C["E"]), ("E", C["E"], C["F"]), ("F", C["F"], C["G"]), ("G", C["G"], C["H"]), ("H", C["H"], 1e9)]
shot = lambda t: next(s for s in SHOT if s[1] <= t < s[2])
def sm(a, b, x): q = min(1, max(0, (x - a) / (b - a))); return q * q * (3 - 2 * q)
def back(a, b, x): q = min(1, max(0, (x - a) / (b - a))); return 1 + 2.2 * (q - 1) ** 3 + 1.2 * (q - 1) ** 2
def vis(a, b, t, i=.16, o=.12): return sm(a, a + i, t) * (1 - sm(b - o, b, t))
def lerp_(a, b, k): return a + (b - a) * k
def al(c, a): return (*c, int(255 * max(0, min(1, a))))

class L:
    """drawing layer at 2x, so thin wires stay smooth"""
    def __init__(s): s.im = Image.new("RGBA", (2160, 3840), (0, 0, 0, 0)); s.d = ImageDraw.Draw(s.im)
    def line(s, p, c, w): s.d.line([(x * 2, y * 2) for x, y in p], fill=c, width=int(w * 2), joint="curve")
    def dot(s, x, y, r, c, o=None, w=2): s.d.ellipse([(x - r) * 2, (y - r) * 2, (x + r) * 2, (y + r) * 2], fill=c, outline=o, width=int(w * 2))
    def box(s, x0, y0, x1, y1, r, c, o=None, w=2): s.d.rounded_rectangle([x0 * 2, y0 * 2, x1 * 2, y1 * 2], r * 2, fill=c, outline=o, width=int(w * 2))
    def text(s, x, y, t, f, z, c, anc="mm"): s.d.text((x * 2, y * 2), t, font=font(f, int(z * 2)), fill=c, anchor=anc)
    def tw(s, t, f, z): return font(f, int(z * 2)).getlength(t) / 2
TEXTBOX = []
def pill(l, x, y, t, a, z=34, dark=False, f=B, col=None, anc="c", dy=0):
    w = l.tw(t, f, z) + z * 1.1; h = z * 1.75; x0 = x - w / 2 if anc == "c" else x if anc == "l" else x - w; y += (1 - a) * 14 + dy
    l.box(x0, y - h / 2, x0 + w, y + h / 2, h / 2, al(INK if dark else PAPER, a * (.86 if dark else .97))); l.text(x0 + w / 2, y, t, f, z, al(col or (PAPER if dark else INK), a)); TEXTBOX.append((t, x0, y - h / 2, x0 + w, y + h / 2)); return x0, x0 + w
def label(l, an, name, tx, ty, t, a, col=ORANGE, z=34):
    """Anima label: pill, wire that draws itself, dot on the structure"""
    if not an or a <= 0: return
    x, y = an[name][0] * 1080, (1 - an[name][1]) * 1920; side = "l" if tx < x else "r"
    w = l.tw(t, B, z) + z * 1.1; ex = tx + (w / 2 if tx < x else -w / 2); k = min(1, a * 1.3); mx = ex + (x - ex) * .45
    P = [(ex, ty), (mx, ty), (x, y)]; Q = [P[0]]; tot = math.dist(P[0], P[1]) + math.dist(P[1], P[2]); left = tot * k
    for p, q in zip(P, P[1:]):
        d = math.dist(p, q)
        if left >= d: Q.append(q); left -= d
        else: Q.append((p[0] + (q[0] - p[0]) * left / d, p[1] + (q[1] - p[1]) * left / d)); break
    l.line(Q, al(PAPER, a), 3); l.dot(x, y, 17 * k, al(col, a * .30)); l.dot(x, y, 8 * k, al(col, a), al(PAPER, a), 2.5); pill(l, tx, ty, t, a, z)

# caption chunks: up to four words, broken at punctuation
CH = []
for s in TL["sentences"]:
    cur = []
    for w in [w for w in TL["words"] if w["id"] == s["id"]]:
        cur.append(w)
        if len(cur) >= 4 or w["w"][-1] in ".,?" or sum(len(x["w"]) + 1 for x in cur) > 19: CH.append(cur); cur = []
    if cur: (CH[-1].extend(cur) if len(cur) == 1 and CH and CH[-1][0]["id"] == s["id"] and CH[-1][-1]["w"][-1] not in ".,?" else CH.append(cur))
def captions(l, t):
    for i, c in enumerate(CH):
        a, b = c[0]["s"] - .04, min(c[-1]["e"] + .22, CH[i + 1][0]["s"] - .04 if i + 1 < len(CH) else TOTAL)
        if a <= t < b:
            z = 66; W = [l.tw(w["w"], B, z) for w in c]; sp = 17; tot = sum(W) + sp * (len(W) - 1); z2 = z * min(1, 840 / tot); W = [l.tw(w["w"], B, z2) for w in c]; tot = sum(W) + sp * (len(W) - 1)
            x = 500 - tot / 2; y = 1430 + (1 - sm(a, a + .10, t)) * 12
            l.box(x - 30, y - 56, x + tot + 30, y + 56, 26, al(INK, .72)); TEXTBOX.append(("caption", x - 30, y - 56, x + tot + 30, y + 56))
            for w, ww in zip(c, W): on = w["s"] - .03 <= t; l.text(x, y, w["w"], B, z2, al(TEAL if w["s"] - .03 <= t < w["e"] + .05 else PAPER, 1 if on else .55), "lm"); x += ww + sp

def src(f):
    k = f"{f:05d}_full"
    if k in FILES: return Image.open(FILES[k]).convert("RGB")
    if not DRAFT: raise SystemExit("missing frame " + k)
    return None

def card(l, v, eye, cross_x, dot_x):
    """the one-eye test itself, on a plain white card so a filled-in dot looks like empty card"""
    if v <= 0: return
    y0 = 240 + (1 - v) * -30; l.box(70, y0, 1010, y0 + 230, 36, al(PAPER, v)); TEXTBOX.append(("card", 70, y0, 1010, y0 + 230))
    l.text(540, y0 + 44, f"{eye} EYE ONLY  \u00b7  STARE AT THE CROSS", M, 26, al((70, 92, 94), v)); y = y0 + 138
    l.line([(cross_x - 30, y), (cross_x + 30, y)], al(INK, v), 10); l.line([(cross_x, y - 30), (cross_x, y + 30)], al(INK, v), 10); l.dot(dot_x, y, 23, al(INK, v))
def note(l, t, y, a): l.text(540, y, t, R, 24, al(PAPER, .8 * a))

def frame(f):
    TEXTBOX.clear(); t = f / FPS; n, a, b = shot(t); b = min(b, TOTAL + 1); l = L()
    im = src(f)
    if im is None: return None
    if im.size != (1080, 1920): im = im.resize((1080, 1920), Image.LANCZOS)
    an = AN.get(f"{f}_full")
    if n == "F":   # a gap on the wall tiles that closes up from its surroundings (illustration)
        k = sm(C["fills"] - .1, C["fills"] + .9, t); v = vis(a + .15, b + 1, t) * (1 - sm(C["fills"] + .55, C["fills"] + .95, t))
        if v > 0:
            r = 150 * (1 - .8 * k); m = Image.new("L", im.size, 0); ImageDraw.Draw(m).ellipse([540 - r, 720 - r, 540 + r, 720 + r], fill=int(240 * v)); m = m.filter(ImageFilter.GaussianBlur(10 + 30 * k))
            im.paste(Image.new("RGB", im.size, (6, 14, 16)), (0, 0), m)
    if n == "A":
        o = 1 - sm(b - .25, b - .05, t); z = 96 * (1 + .05 * (1 - sm(0, .25, t))); l.text(540, 430, "WATCH A DOT", B, z, al(PAPER, o)); l.text(540, 530, "DISAPPEAR", B, z, al(ORANGE, o)); TEXTBOX.append(("hook", 190, 375, 890, 585))
        l.line([(540, 600), (540, 690)], al(ORANGE, o), 8); l.line([(512, 664), (540, 692), (568, 664)], al(ORANGE, o), 8)
        g = 1 - sm(C["disappear"], C["disappear"] + .45, t); p = 1 + .12 * math.sin(t * 9); l.dot(540, 1270, 58, al(PAPER, o * .95)); l.dot(540, 1270, 26 * p * g, al(INK, o * g))
    elif n == "B":
        card(l, vis(a + .05, b + 1, t), "RIGHT", 150, 930)
        pill(l, 540, 1270, "left eye closed", vis(a + .2, C["closer"] - .1, t), 40, dark=True)
        pill(l, 540, 1270, "bring the phone closer, slowly", vis(C["closer"], b + 1, t), 40)
    elif n == "B2":
        card(l, 1, "RIGHT", 150, 930); pill(l, 540, 1270, "dot gone? hold it right there", vis(C["vanish"] - .15, b + 1, t), 40)
    elif n == "C":
        card(l, 1 - sm(b - .25, b, t), "RIGHT", 150, 930)
        if an:
            label(l, an, "disc", 800, 1060, "BLIND SPOT", vis(max(C["light"] + .45, a + .9), b, t), ORANGE, 40); label(l, an, "nerve", 760, 600, "OPTIC NERVE", vis(C["nerve"], b, t), ORANGE, 38)
            label(l, an, "lens", 260, 1240, "LENS", vis(a + 1.1, b, t), TEAL, 32)
        note(l, "right eye, cut open, seen from above (schematic)", 530, vis(a + .7, b, t))
    elif n == "D":
        label(l, an, "rec", 300, 420, "RODS AND CONES", vis(a + .25, b, t), TEAL, 38); label(l, an, "rdisc", 740, 1230, "OPTIC DISC", vis(a + .8, b, t), ORANGE, 40)
        pill(l, 540, 300, "no light sensors here", vis(C["nosens"], C["mariotte"] - .25, t), 46); pill(l, 540, 300, "Edme Mariotte, 1660s", vis(C["mariotte"], C["best"] - .45, t), 46); pill(l, 540, 300, "they expected it to see best", vis(C["best"] - .3, b, t), 44); note(l, "retina close-up, schematic, not to scale", 1600, 1)
    elif n == "E":
        v = vis(a + .1, b + 1, t); k = sm(C["covers"] - .25, C["covers"] + .45, t); l.box(60, 190, 1020, 640, 40, al(INK, .86 * v)); TEXTBOX.append(("fields", 60, 190, 1020, 640))
        for s, lab, x in ((-1, "LEFT EYE SEES", 300), (1, "RIGHT EYE SEES", 780)):
            cx = lerp_(x, 540, k); l.dot(cx, 440, 165, al((30, 92, 90), v), al(TEAL, v), 5)
            if v * (1 - k) > .03: l.text(x, 232, lab, M, 27, al(PAPER, v * (1 - k)))
        for s, x in ((-1, 300), (1, 780)):
            cx = lerp_(x, 540, k); q = v * (1 - sm(.55, 1, k))
            if q > .03: l.dot(cx + s * 62, 440, 34, al((6, 14, 16), q), al(ORANGE, q), 4)
        if v * k > .03: l.text(540, 232, "BOTH EYES", M, 30, al(TEAL, v * k))
        pill(l, 540, 705, "no hole: the gaps don't overlap", vis(C["covers"] + .3, b, t), 40)
    elif n == "F":
        pill(l, 540, 330, "one eye open", vis(a + .1, b + 1, t), 40, dark=True); pill(l, 540, 440, "filled from what surrounds it", vis(C["fills"], b + 1, t), 40); note(l, "illustration", 520, vis(a + .2, b + 1, t))
    elif n == "G":
        label(l, an, "v1", 790, 560, "VISUAL CORTEX", vis(a + .15, b, t), TEAL, 36); pill(l, 540, 320, "recorded in macaque monkeys", vis(C["neurons"] - .2, b, t), 40); note(l, "human anatomy shown; highlight is schematic", 400, vis(a + .4, b, t))
    elif n == "H":
        card(l, vis(a + .05, TOTAL + 1, t), "LEFT", 930, 150)
        v = vis(a + .15, TOTAL + 1, t); l.text(540, 590, "NOW YOUR", B, 80, al(PAPER, v)); l.text(540, 682, "OTHER EYE", B, 80, al(ORANGE, v)); TEXTBOX.append(("end", 270, 545, 810, 730))
    if n in ("C", "E", "G"): l.text(540, 1600, "Anatomy: BodyParts3D, DBCLS, CC BY 4.0", R, 22, al(PAPER, .75))
    im = im.convert("RGBA"); captions(l, t); im.alpha_composite(l.im.resize((1080, 1920), Image.LANCZOS)); im = im.convert("RGB")
    p = f"{OUT}/c/{f:05d}.jpg"; im.save(p, quality=97, subsampling=0); bad = []
    for (nm, x0, y0, x1, y1) in TEXTBOX:
        if x0 < 48 or x1 > 1032 or y0 < 100 or y1 > 1620 or (y1 > 900 and x1 > 990): bad.append([round(t, 2), nm, round(x0), round(y0), round(x1), round(y1)])
    return bad

if __name__ == "__main__":
    os.makedirs(OUT + "/c", exist_ok=True)
    fs = sorted({int(k[:5]) for k in FILES}) if DRAFT else range(NF); bad = []
    with ProcessPoolExecutor(int(os.environ.get("JOBS", 4))) as ex:
        for r in ex.map(frame, fs, chunksize=8): bad += r or []
    json.dump({"rule": "x 48-1032, y 100-1620, right edge <= 990 below y 900", "issues": bad[:60], "count": len(bad)}, open(OUT + "/safe-area.json", "w"), indent=1); print("safe-area issues", len(bad), bad[:6])
    if not DRAFT: subprocess.run(["ffmpeg", "-y", "-v", "error", "-framerate", "30", "-i", OUT + "/c/%05d.jpg", "-c:v", "libx264", "-preset", "slow", "-crf", "15", "-pix_fmt", "yuv420p", "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709", OUT + "/silent.mp4"], check=True)
