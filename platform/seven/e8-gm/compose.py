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
SHOT = [("A", 0, C["B"]), ("B", C["B"], C["C"]), ("C", C["C"], C["D"]), ("D", C["D"], C["E"]), ("E", C["E"], C["F"]), ("F", C["F"], C["G"]), ("G", C["G"], C["H"]), ("H", C["H"], C["I"]), ("I", C["I"], C["J"]), ("J", C["J"], 1e9)]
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
            x = 500 - tot / 2; y = (1560 if shot(t)[0] == "C" else 1430) + (1 - sm(a, a + .10, t)) * 12
            l.box(x - 30, y - 56, x + tot + 30, y + 56, 26, al(INK, .72)); TEXTBOX.append(("caption", x - 30, y - 56, x + tot + 30, y + 56))
            for w, ww in zip(c, W): on = w["s"] - .03 <= t; l.text(x, y, w["w"], B, z2, al(TEAL if w["s"] - .03 <= t < w["e"] + .05 else PAPER, 1 if on else .55), "lm"); x += ww + sp

def rounded(im, r): m = Image.new("L", im.size, 0); ImageDraw.Draw(m).rounded_rectangle([0, 0, im.size[0] - 1, im.size[1] - 1], r, fill=255); im.putalpha(m); return im
def src(f, ly="full"):
    k = f"{f:05d}_{ly}"
    if k in FILES: return Image.open(FILES[k]).convert("RGB")
    if not DRAFT: raise SystemExit("missing frame " + k)
    return None
THUMB = {}
def thumb(n):
    if n not in THUMB:
        t = {"face": C["C"] - .1, "smear": C["F"] + (C["G"] - C["F"]) * .7, "clock": C["I"] - .15}[n]; f = round(t * FPS); im = src(f) if f"{f:05d}_full" in FILES else None
        if im is None: im = Image.new("RGB", (1080, 1920), {"face": (120, 80, 60), "smear": (90, 120, 120), "clock": (220, 210, 190)}[n])
        s = im.width / 1080; cy = {"face": 960, "smear": 900, "clock": 1160}[n]; hw = {"face": 540, "smear": 540, "clock": 460}[n]; hh = hw * .86
        THUMB[n] = im.crop((int((540 - hw) * s), int((cy - hh) * s), int((540 + hw) * s), int((cy + hh) * s))).resize((290, 250), Image.LANCZOS)
    return THUMB[n]

def frame(f):
    TEXTBOX.clear(); t = f / FPS; n, a, b = shot(t); l = L()
    if n == "C":
        top, bot = src(f, "top"), src(f, "bot")
        if top is None: return None
        top, bot = [x.resize((1080, 960), Image.LANCZOS) if x.size != (1080, 960) else x for x in (top, bot)]
        k = back(a, a + .34, t); im = Image.new("RGB", (1080, 1920)); prev = src(round(a * FPS) - 1) if f"{round(a * FPS) - 1:05d}_full" in FILES else None
        dn = sm(C["dont"] - .05, C["dont"] + .15, t)
        if dn: top = Image.blend(top, Image.new("RGB", top.size, (8, 20, 22)), .55 * dn)
        im.paste(bot, (0, 960)); im.paste(top, (0, int(-960 + 960 * k))); y = int(960 * k); d = ImageDraw.Draw(im); d.rectangle([0, y - 5, 1080, y + 5], fill=PAPER)
        pill(l, 64, 150, "FRIEND'S VIEW", vis(a + .15, b, t) * (1 - .5 * dn), 38, anc="l"); pill(l, 64, 1062, "YOUR VIEW", vis(a + .15, b, t), 38, anc="l")
        jm = vis(C["jumpA"], C["dont"], t); an = AN.get(f"{f}_top")
        if an and jm > 0:
            ax = an["eyeL"][0] * 1080; ay = (1 - an["eyeL"][1]) * 960; k2 = sm(C["jumpA"], C["jumpB"], t); x0 = ax - 120; x1 = x0 + 250 * k2 + 12; yy = ay - 175
            l.line([(x0, yy), (x1, yy)], al(ORANGE, jm), 9); l.line([(x1 - 26, yy - 22), (x1, yy), (x1 - 26, yy + 22)], al(ORANGE, jm), 9)
        pill(l, 500, 1445, "no movement", vis(C["dont"] - .05, b, t), 40, dark=True)
    else:
        im = src(f)
        if im is None: return None
        if im.size != (1080, 1920): im = im.resize((1080, 1920), Image.LANCZOS)
        an = AN.get(f"{f}_full")
        if n == "A":
            o = 1 - sm(b - .5, b - .3, t); z = 96 * (1 + .05 * (1 - sm(0, .25, t))); l.text(540, 430, "YOU NEVER", B, z, al(PAPER, o)); l.text(540, 530, "SEE THIS", B, z, al(ORANGE, o)); TEXTBOX.append(("hook", 220, 375, 860, 585))
            l.line([(540, 600), (540, 690)], al(ORANGE, o), 8); l.line([(512, 664), (540, 692), (568, 664)], al(ORANGE, o), 8)
            js = [j for j in C["jumps"]]; cnt = sum(1 for j in js if j <= t)
            for i in range(3):
                on = cnt > i; p = 1 + .5 * (1 - sm(js[i], js[i] + .2, t)) if on else 1; l.dot(440 + i * 100, 1240, 30 * p, al(TEAL if on else INK, o * (.95 if on else .55)), al(PAPER, o), 3); l.text(440 + i * 100, 1240, str(i + 1), B, 34, al(INK if on else PAPER, o))
            if cnt >= 3: pill(l, 540, 1318, "about 3 jumps a second", o * sm(js[2], js[2] + .15, t), 34)
        elif n == "B" and an:
            k = sm(C["other"] - .02, C["other"] + .28, t); q = [(1 - k) * an["veL"][i] + k * an["veR"][i] for i in (0, 1)]; x, y = q[0] * 1080, (1 - q[1]) * 1920; r = 150 + 12 * math.sin(t * 7); v = vis(a + .15, b, t)
            for j in range(4): st = j * 90 + 20 + t * 40; l.d.arc([(x - r) * 2, (y - r) * 2, (x + r) * 2, (y + r) * 2], st, st + 50, fill=al(TEAL, v), width=14)
        elif n == "D":
            label(l, an, "fef", 330, 330, "FRONTAL EYE FIELD", vis(C["fef"] - .1, b, t), ORANGE, 38); label(l, an, "sc", 760, 1160, "SUPERIOR COLLICULUS", vis(C["stem"] - .38, b, t), ORANGE, 32); label(l, an, "pons", 330, 1290, "BRAINSTEM", vis(C["stem"], b, t), ORANGE, 36)
        elif n == "E":
            v = vis(C["snap1"] - .35, b, t); label(l, an, "lat", 760, 1230, "EYE MUSCLE", v, ORANGE, 34)
            k = sm(C["snap1"], C["snap1"] + .42, t); vv = vis(C["snap1"] - .2, b, t); l.box(300, 268, 780, 420, 34, al(INK, .82 * vv)); l.text(540, 330, f"{.03 * k:.3f} s", M, 72, al(PAPER, vv)); l.text(540, 393, "SLOWED ABOUT 14x", M, 24, al(TEAL, vv)); TEXTBOX.append(("timer", 300, 268, 780, 420))
        elif n == "F": pill(l, 540, 330, "what reaches your eyes", vis(a + .1, b + .1, t), 40)
        elif n == "G":
            label(l, an, "v1", 800, 560, "VISUAL CORTEX", vis(a + .15, b, t), TEAL, 36); v = vis(a + .2, b, t); k = 1 - .86 * sm(C["down"] - .12, C["down"] + .16, t); l.box(150, 262, 930, 420, 34, al(INK, .82 * v)); l.text(190, 306, "VISUAL SENSITIVITY", M, 30, al(PAPER, v), "lm"); l.box(190, 340, 890, 382, 21, al((70, 92, 94), v)); l.box(190, 340, 190 + 700 * k, 382, 21, al(TEAL if k > .5 else ORANGE, v)); TEXTBOX.append(("gauge", 150, 262, 930, 420))
    im = im.convert("RGBA")
    if n in "HI":
        v = vis(C["H"] + .12, C["I"] + .45, t); 
        if v > 0:
            x0, y0, w, h, g = 85, 300, 290, 250, 20; dy = int((1 - v) * -40); card = Image.new("RGBA", (1080, 1920), (0, 0, 0, 0)); k = sm(C["stretch"], C["gap"] + .1, t)
            l.box(x0 - 25, y0 - 80 + dy, x0 + 3 * w + 2 * g + 25, y0 + h + 28 + dy, 34, al(INK, .86 * v)); TEXTBOX.append(("strip", x0 - 25, y0 - 80, x0 + 3 * w + 2 * g + 25, y0 + h + 28))
            for i, (nm, lab) in enumerate((("face", "BEFORE"), ("smear", "JUMP"), ("clock", "AFTER"))):
                xx = x0 + i * (w + g)
                if nm == "clock": x1 = xx + w; xx = int(xx - (w + g) * k); th = thumb(nm).resize((int(x1 - xx), h), Image.LANCZOS) if False else thumb(nm); W_ = int(x1 - xx); tl = Image.new("RGB", (W_, h)); [tl.paste(th, (W_ - w - j * w, 0)) for j in range(0, 3)]
                else: tl = thumb(nm).copy(); tl = Image.blend(tl, Image.new("RGB", tl.size, (60, 70, 72)), .35 if nm == "smear" else 0)
                tl = rounded(tl.convert("RGBA"), 20)
                if v < 1: tl.putalpha(tl.getchannel("A").point(lambda q: int(q * v)))
                card.alpha_composite(tl, (int(xx), y0 + dy))
                if nm == "clock" and k > 0: l.box(xx + 2, y0 + 2 + dy, x1 - 2, y0 + h - 2 + dy, 20, None, al(TEAL, v), 6)
                l.text(x0 + i * (w + g) + w / 2, y0 - 42 + dy, lab, M, 28, al(TEAL if nm == "clock" else PAPER, v * (1 if nm != "smear" else 1 - k)))
            if k > .05: l.line([(x0 + w + g + 60 + (w - 40) * (1 - k), y0 + h / 2 + dy), (x0 + 2 * w + g + 60, y0 + h / 2 + dy)], al(PAPER, v), 8); hx = x0 + w + g + 60 + (w - 40) * (1 - k); l.line([(hx + 26, y0 + h / 2 - 24 + dy), (hx, y0 + h / 2 + dy), (hx + 26, y0 + h / 2 + 24 + dy)], al(PAPER, v), 8)
            pill(l, 540, y0 + h + 80, "leading explanation", v * sm(C["stretch"], C["stretch"] + .2, t), 30, dark=True)
            base = l.im.resize((1080, 1920), Image.LANCZOS); l0 = l; # strip pictures sit between the card and its outline
            under = Image.new("RGBA", (1080, 1920), (0, 0, 0, 0)); im.alpha_composite(base); im.alpha_composite(card); l = L()
            if k > .05:
                l.box(x0 + 2 * (w + g) - (w + g) * k + 2, y0 + 2 + dy, x0 + 3 * w + 2 * g - 2, y0 + h - 2 + dy, 20, None, al(TEAL, v), 6); hx = x0 + 2 * (w + g) - (w + g) * k + 26; yy = y0 + h / 2 + dy; l.line([(hx, yy), (hx + 130, yy)], al(ORANGE, v), 9); l.line([(hx + 26, yy - 24), (hx, yy), (hx + 26, yy + 24)], al(ORANGE, v), 9)
        if n == "I": pill(l, 540, 400, "first tick feels longer", vis(C["I"] + .55, C["J"], t), 46)
    captions(l, t); im.alpha_composite(l.im.resize((1080, 1920), Image.LANCZOS)); im = im.convert("RGB")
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
