"""2D layer (skia): labels with leader lines, status chips, panels, charts. Drawn straight into the 3D frame."""
import math
import pathlib

import skia

W, H = 1920, 1080
INK = (244, 240, 230)
MUTED = (156, 170, 184)
TEAL = (52, 200, 212)
AMBER = (255, 172, 50)
RED = (236, 92, 72)
GREEN = (92, 196, 130)
BLUE = (110, 160, 255)
VIOLET = (178, 142, 240)
PANEL = (9, 14, 24)

STATUS = {"ESTABLISHED": GREEN, "EVIDENCE": AMBER, "DEBATED": RED, "LEADING MODEL": VIOLET, "HISTORICAL": BLUE, "SAFETY": RED, "MECHANISM": TEAL}
FACES = {}


def load_fonts(d):
    d = pathlib.Path(d)
    for k, n in (("b", "DMSans-700"), ("r", "DMSans-400"), ("m", "JetBrainsMono-700"), ("fb", "DejaVuSans-Bold"), ("fr", "DejaVuSans")):
        FACES[k] = skia.Typeface.MakeFromFile(str(d / f"{n}.ttf"))
        if FACES[k] is None:
            raise SystemExit(f"font {n} did not load")


def col(c, a=1.0):
    return skia.Color(int(c[0]), int(c[1]), int(c[2]), int(max(0, min(1, a)) * 255))


def font(k, size):
    f = skia.Font(FACES[k], size)
    f.setSubpixel(True)
    f.setEdging(skia.Font.Edging.kAntiAlias)
    return f


def paint(c, a=1.0, stroke=0.0):
    p = skia.Paint(AntiAlias=True, Color=col(c, a))
    if stroke:
        p.setStyle(skia.Paint.kStroke_Style)
        p.setStrokeWidth(stroke)
        p.setStrokeCap(skia.Paint.kRound_Cap)
    return p


def runs(s, k):
    """split into (font key, text) so glyphs missing from the brand face come from the fallback."""
    out = []
    fb = "fr" if k == "r" else "fb"
    for ch in s:
        key = k if FACES[k].unicharToGlyph(ord(ch)) else fb
        if out and out[-1][0] == key:
            out[-1][1] += ch
        else:
            out.append([key, ch])
    return out


def width(s, size, k="b"):
    return sum(font(key, size).measureText(part) for key, part in runs(s, k))


def text(cv, s, x, y, size, c=INK, a=1.0, k="b", align="l", shadow=True, track=0.0):
    if a <= 0.003:
        return 0
    f = font(k, size)
    w = width(s, size, k) + track * max(0, len(s) - 1)
    x = x - w if align == "r" else x - w / 2 if align == "c" else x

    def put(p, dx=0, dy=0):
        if track:
            cx = x + dx
            for ch in s:
                g = font(runs(ch, k)[0][0], size)
                cv.drawString(ch, cx, y + dy, g, p)
                cx += g.measureText(ch) + track
        else:
            cx = x + dx
            for key, part in runs(s, k):
                g = font(key, size)
                cv.drawString(part, cx, y + dy, g, p)
                cx += g.measureText(part)

    if shadow:
        sp = paint((0, 0, 0), a * 0.8)
        sp.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle, 5.0))
        put(sp, 0, 2)
    put(paint(c, a))
    return w


def wrap(s, size, maxw, k="r"):
    out, line = [], ""
    for wd in s.split():
        t = (line + " " + wd).strip()
        if width(t, size, k) > maxw and line:
            out.append(line)
            line = wd
        else:
            line = t
    return out + [line]


def panel(cv, x, y, w, h, a=1.0, border=None, r=16):
    if a <= 0.003:
        return
    rr = skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(x, y, w, h), r, r)
    cv.drawRRect(rr, paint(PANEL, 0.82 * a))
    cv.drawRRect(rr, paint(border or (90, 110, 130), 0.55 * a, 1.5))


def line(cv, pts, c, a=1.0, sw=3.0, progress=1.0):
    if a <= 0.003 or progress <= 0 or len(pts) < 2:
        return
    seg = [math.dist(pts[i], pts[i + 1]) for i in range(len(pts) - 1)]
    left = sum(seg) * min(1, progress)
    path = skia.Path()
    path.moveTo(*pts[0])
    for i, L in enumerate(seg):
        if left <= 0:
            break
        u = min(1, left / L) if L else 1
        path.lineTo(pts[i][0] + (pts[i + 1][0] - pts[i][0]) * u, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * u)
        left -= L
    cv.drawPath(path, paint(c, a, sw))


def arrow(cv, x0, y0, x1, y1, c, a=1.0, sw=5.0, progress=1.0):
    if a <= 0.003 or progress <= 0:
        return
    xe, ye = x0 + (x1 - x0) * progress, y0 + (y1 - y0) * progress
    line(cv, [(x0, y0), (xe, ye)], c, a, sw)
    ang = math.atan2(y1 - y0, x1 - x0)
    for s in (2.6, -2.6):
        line(cv, [(xe, ye), (xe + 18 * math.cos(ang + s), ye + 18 * math.sin(ang + s))], c, a, sw)


def label(cv, anchor, tx, ty, title, sub="", a=1.0, c=TEAL, progress=1.0):
    """anchored label: dot on the structure, leader to the text block. Text sits left of the leader if tx < anchor."""
    if a <= 0.003:
        return
    ax, ay = anchor
    right = tx >= ax
    ex = tx - 14 if right else tx + 14
    line(cv, [(ax, ay), (ex - (30 if right else -30), ty - 9), (ex, ty - 9)], c, a * 0.95, 2.2, progress)
    cv.drawCircle(ax, ay, 6.0, paint(c, a))
    cv.drawCircle(ax, ay, 11.0, paint(c, a * 0.45, 2.0))
    al = "l" if right else "r"
    ta = a * max(0, min(1, progress * 2 - 1))
    subs = sub.split("\n") if sub else []
    bw = max([width(title, 30, "b")] + [width(s, 21, "r") for s in subs]) + 28
    panel(cv, tx - 14 if right else tx - bw + 14, ty - 38, bw, 52 + 27 * len(subs), ta * 0.8, (40, 56, 72), 10)
    text(cv, title, tx, ty, 30, INK, ta, "b", al)
    for i, s in enumerate(subs):
        text(cv, s, tx, ty + 30 + i * 27, 21, MUTED, ta, "r", al)


def chip(cv, status, a=1.0, x=1844, y=70):
    if a <= 0.003:
        return
    c = STATUS[status]
    w = width(status, 22, "m") + 62
    panel(cv, x - w, y - 30, w, 46, a, c, 23)
    cv.drawCircle(x - w + 26, y - 7, 7, paint(c, a))
    text(cv, status, x - w + 44, y + 1, 22, INK, a, "m", shadow=False)


def kicker(cv, num, title, a=1.0):
    if a <= 0.003:
        return
    cv.drawRect(skia.Rect.MakeXYWH(72, 46, 5, 40), paint(TEAL, a))
    text(cv, num, 92, 75, 24, TEAL, a, "m")
    text(cv, title.upper(), 92 + width(num, 24, "m") + 20, 76, 27, INK, a, "b", track=2.0)


def source(cv, s, a=1.0, x=72, y=1040):
    text(cv, s, x, y, 19, MUTED, a * 0.92, "r")


def big(cv, lines, x, y, size=56, a=1.0, c=INK, k="b", align="l", lh=1.22):
    for i, s in enumerate(lines):
        text(cv, s, x, y + i * size * lh, size, c, a, k, align)
