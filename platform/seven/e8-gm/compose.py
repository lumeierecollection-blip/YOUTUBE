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
SHOT = [("A", 0, C["B"]), ("B", C["B"], C["C"]), ("C", C["C"], C["D"]), ("D", C["D"], C["E"]), ("E", C["E"], C["F"]), ("F", C["F"], C["G"]), ("G", C["G"], C["H"]), ("H", C["H"], 1e9)]
shot = lambda t: next(s for s in SHOT if s[1] <= t < s[2])
def sm(a, b, x): q = min(1, max(0, (x - a) / (b - a))); return q * q * (3 - 2 * q)
def back(a, b, x): q = min(1, max(0, (x - a) / (b - a))); return 1 + 2.2 * (q - 1) ** 3 + 1.2 * (q - 1) ** 2
def vis(a, b, t, i=.16, o=.12): return sm(a, a + i, t) * (1 - sm(b - o, b, t))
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

def rounded(im, r): m = Image.new("L", im.size, 0); ImageDraw.Draw(m).rounded_rectangle([0, 0, im.size[0] - 1, im.size[1] - 1], r, fill=255); im.putalpha(m); return im
def src(f, ly="full"):
    k = f"{f:05d}_{ly}"
    if k in FILES: return Image.open(FILES[k]).convert("RGB")
    if not DRAFT: raise SystemExit("missing frame " + k)
    return None
def bar(l, y, name, k, col, a):
    l.box(150, y, 930, y + 92, 30, al(INK, .84 * a)); l.text(188, y + 46, name, M, 30, al(PAPER, a), "lm"); l.box(520, y + 33, 890, y + 59, 13, al((70, 92, 94), a))
    l.box(520, y + 33, 520 + max(26, 370 * k), y + 59, 13, al(col, a)); TEXTBOX.append((name, 150, y, 930, y + 92))

def frame(f):
    TEXTBOX.clear(); t = f / FPS; n, a, b = shot(t); l = L()
    im = src(f)
    if im is None: return None
    if im.size != (1080, 1920): im = im.resize((1080, 1920), Image.LANCZOS)
    an = AN.get(f"{f}_full")
    held = C["throat"]; stop = C["give"]
    if n == "A":
        o = 1 - sm(b - .25, b - .05, t); z = 96 * (1 + .06 * (1 - sm(0, .25, t)))
        l.text(540, 330, "YOU CAN'T", B, z, al(PAPER, o)); l.text(540, 436, "KEEP THIS UP", B, z, al(ORANGE, o)); TEXTBOX.append(("hook", 210, 276, 870, 492))
    if n in "BCDE" or (n == "F" and t < stop):
        v = sm(held - .1, held + .15, t); s = max(0, t - held); pill(l, 540, 180, f"HOLDING  0:{int(s):02d}", v, 46, dark=True, f=M)
    if n == "F" and t >= stop: pill(l, 540, 180, "BREATH TAKEN", sm(stop, stop + .12, t), 46, f=M, col=INK)
    if n == "B": label(l, an, "airway", 790, 700, "THROAT CLOSED", vis(C["throat"], b, t), ORANGE, 38)
    elif n == "C":
        label(l, an, "stem", 300, 420, "BRAINSTEM", vis(C["stem"], C["stem"] + 1.3, t), ORANGE, 38)
        pill(l, 540, 320, "rhythm still running", vis(C["stem"] + 1.35, b, t), 40)
        label(l, an, "dia", 780, 1180, "DIAPHRAGM", vis(b - .9, b, t), ORANGE, 36)
    elif n == "D":
        v = vis(C["co2"] - .25, b, t); bar(l, 300, "CARBON DIOXIDE", .28 + .66 * sm(C["co2"], b, t), ORANGE, v)
        bar(l, 410, "OXYGEN", .9 - .5 * sm(C["o2"], b + .4, t), TEAL, vis(C["o2"] - .2, b, t)); pill(l, 540, 545, "schematic, not to scale", v, 26, dark=True, f=R)
    elif n == "E":
        label(l, an, "dia", 760, 1200, "DIAPHRAGM", vis(a + .2, b, t), ORANGE, 40); pill(l, 540, 320, "involuntary", vis(C["jerk"], b, t), 46)
    elif n == "F":
        label(l, an, "lung", 290, 420, "LUNGS", vis(C["give"] - .1, b, t), TEAL, 40)
    elif n == "G":
        for i, (txt, x, y) in enumerate((("blood chemistry?", 330, 330), ("tired muscle?", 740, 440), ("nerve signals?", 360, 1240))):
            pill(l, x, y, txt, vis(a + .25 + i * .38, b, t), 40)
        pill(l, 540, 560, "no single proven answer", vis(C["nobody"], b, t), 40, dark=True)
    elif n == "H":
        v = vis(a + .1, TOTAL + .2, t); l.text(540, 340, "YOUR BODY", B, 80, al(PAPER, v)); l.text(540, 432, "OR YOU?", B, 80, al(ORANGE, v)); TEXTBOX.append(("end", 260, 290, 820, 482))
    if n in "BCDEFG": l.text(540, 1600, "Anatomy: BodyParts3D, DBCLS, CC BY 4.0. Nerve course schematic.", R, 22, al(PAPER, .75))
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
