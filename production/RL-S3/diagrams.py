#!/usr/bin/env python3
"""RL-S3 original diagrams and cards, drawn on the runner with Pillow (no third-party images, no event data, no StatsBomb).
Usage: diagrams.py FIGURE OUT.png        FIGURE in FIGS below.
Every number and name drawn here comes from production/RL-S3/evidence.md:
  offside law 1925 (Star, Christchurch, 15 Jun 1925, IFAB meeting in Paris); First Division goals summed from the 1924-25 and
  1925-26 final tables (1,192 and 1,703); Newcastle 7-0 Arsenal on 3 Oct 1925 and West Ham 0-4 Arsenal on 5 Oct 1925;
  Jack Butler as the first deep centre-half (arsenal.com); Chapman's Arsenal honours (league 1930-31, 1932-33; FA Cup 1929-30).
Formations are schematic shapes (2-3-5 and the third-back shape), not positions from any match.
Frames are 1080x1920; the band y 1380-1580 is left calm for the burned-in captions, the top 200 px for the channel mark."""
import math, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter

W, H = 1080, 1920
BG = (11, 14, 20)
PITCH = (22, 58, 44)
PITCH2 = (25, 64, 48)
LINE = (232, 238, 233)
RED = (219, 40, 48)       # Arsenal
WHITE = (245, 245, 245)
GREY = (150, 158, 170)
YEL = (255, 212, 0)
GREEN = (80, 220, 120)
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
FONT_R = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"


def f(size, bold=True):
    return ImageFont.truetype(FONT if bold else FONT_R, size)


def canvas():
    im = Image.new("RGB", (W, H), BG)
    return im, ImageDraw.Draw(im)


def ctext(d, y, s, size, fill=WHITE, bold=True, x=W // 2, anchor="mm"):
    d.text((x, y), s, font=f(size, bold), fill=fill, anchor=anchor)


def fit(d, s, size, maxw, bold=True):
    while d.textlength(s, font=f(size, bold)) > maxw and size > 18:
        size -= 2
    return size


def dashed(d, p0, p1, fill, width=6, dash=26, gap=16):
    x0, y0 = p0; x1, y1 = p1
    L = math.hypot(x1 - x0, y1 - y0); n = int(L // (dash + gap)) + 1
    for i in range(n):
        a = i * (dash + gap) / L; b = min(1, (i * (dash + gap) + dash) / L)
        d.line([(x0 + (x1 - x0) * a, y0 + (y1 - y0) * a), (x0 + (x1 - x0) * b, y0 + (y1 - y0) * b)], fill=fill, width=width)


def arrow(d, p0, p1, fill, width=10, head=34, dash=False):
    if dash:
        dashed(d, p0, p1, fill, width)
    else:
        d.line([p0, p1], fill=fill, width=width)
    ang = math.atan2(p1[1] - p0[1], p1[0] - p0[0])
    a1 = (p1[0] - head * math.cos(ang - 0.45), p1[1] - head * math.sin(ang - 0.45))
    a2 = (p1[0] - head * math.cos(ang + 0.45), p1[1] - head * math.sin(ang + 0.45))
    d.polygon([p1, a1, a2], fill=fill)


def dot(d, x, y, col, r=30, ring=None, label=None, lsize=30, ldy=56, lcol=WHITE):
    if ring:
        d.ellipse([x - r - 16, y - r - 16, x + r + 16, y + r + 16], outline=ring, width=7)
    d.ellipse([x - r, y - r, x + r, y + r], fill=col, outline=(0, 0, 0), width=4)
    if label:
        d.text((x, y + ldy), label, font=f(lsize), fill=lcol, anchor="mm", stroke_width=4, stroke_fill=(0, 0, 0))


def pitch(im, d, box, half=False):
    """Vertical pitch in box (x0,y0,x1,y1), attacking upwards. half=True draws the top half only (goal at top)."""
    x0, y0, x1, y1 = box
    stripes = 10
    for i in range(stripes):
        ya = y0 + (y1 - y0) * i / stripes; yb = y0 + (y1 - y0) * (i + 1) / stripes
        d.rectangle([x0, ya, x1, yb], fill=PITCH if i % 2 == 0 else PITCH2)
    lw = 5
    d.rectangle([x0, y0, x1, y1], outline=LINE, width=lw)
    w = x1 - x0
    # pitch 68 x 105 m (half: 68 x 52.5)
    L = 52.5 if half else 105.0
    k = (y1 - y0) / L
    def box_top(depth, width_m):
        bw = width_m / 68 * w
        d.rectangle([x0 + (w - bw) / 2, y0, x0 + (w + bw) / 2, y0 + depth * k], outline=LINE, width=lw)
    box_top(16.5, 40.3); box_top(5.5, 18.3)
    gw = 7.32 / 68 * w
    d.rectangle([x0 + (w - gw) / 2, y0 - 22, x0 + (w + gw) / 2, y0], outline=LINE, width=lw)
    d.ellipse([x0 + w / 2 - 6, y0 + 11 * k - 6, x0 + w / 2 + 6, y0 + 11 * k + 6], fill=LINE)
    if half:
        d.arc([x0 + w / 2 - 9.15 / 68 * w, y1 - 9.15 * k, x0 + w / 2 + 9.15 / 68 * w, y1 + 9.15 * k], 180, 360, fill=LINE, width=lw)
    else:
        ym = (y0 + y1) / 2
        d.line([(x0, ym), (x1, ym)], fill=LINE, width=lw)
        r = 9.15 / 68 * w
        d.ellipse([x0 + w / 2 - r, ym - r, x0 + w / 2 + r, ym + r], outline=LINE, width=lw)
        bw = 40.3 / 68 * w
        d.rectangle([x0 + (w - bw) / 2, y1 - 16.5 * k, x0 + (w + bw) / 2, y1], outline=LINE, width=lw)
        bw = 18.3 / 68 * w
        d.rectangle([x0 + (w - bw) / 2, y1 - 5.5 * k, x0 + (w + bw) / 2, y1], outline=LINE, width=lw)
        d.rectangle([x0 + (w - gw) / 2, y1, x0 + (w + gw) / 2, y1 + 22], outline=LINE, width=lw)
    return k


def header(d, kicker, title, y=250):
    ctext(d, y, kicker, 40, fill=YEL)
    s = fit(d, title, 66, W - 140)
    ctext(d, y + 70, title, s)


def offside(state):
    im, d = canvas()
    old = state == "old"
    header(d, "OFFSIDE LAW" + (" · UNTIL 1925" if old else " · FROM 1925-26"),
           "ONSIDE NEEDED 3 OPPONENTS" if old else "NOW ONLY 2 OPPONENTS")
    box = (110, 470, 970, 1330)
    k = pitch(im, d, box, half=True)
    x0, y0, x1, _ = box; w = x1 - x0
    X = lambda m: x0 + m / 68 * w
    Y = lambda m: y0 + m * k
    gk, deep, high, att = (X(34), Y(3)), (X(22), Y(13)), (X(50), Y(30)), (X(32), Y(21))
    dot(d, *gk, GREY, label="GOALKEEPER", lsize=26, ldy=-52)
    dot(d, *deep, GREY, label="FULL-BACK", lsize=26, ldy=-52)
    dot(d, *high, GREY, label="FULL-BACK STEPS UP", lsize=26, ldy=54)
    # attacker in red; the line he must stay behind
    line_y = high[1] if old else deep[1]
    dashed(d, (x0 + 8, line_y), (x1 - 8, line_y), YEL, width=6)
    d.text((x0 + 16, line_y - 26), "OFFSIDE LINE", font=f(24), fill=YEL, anchor="lm")
    dot(d, *att, RED, ring=(RED if old else GREEN), label="ATTACKER", lsize=28, ldy=56)
    verdict, col = ("OFFSIDE", RED) if old else ("ONSIDE", GREEN)
    d.rounded_rectangle([W / 2 - 230, 1190, W / 2 + 230, 1290], 22, fill=col)
    ctext(d, 1241, verdict, 60, fill=(10, 10, 10))
    note = "2 OPPONENTS AHEAD OF HIM: NOT ENOUGH" if old else "2 OPPONENTS AHEAD OF HIM: ENOUGH"
    ctext(d, 1650, note, fit(d, note, 38, W - 140), fill=WHITE)
    ctext(d, 1710, "THE GOALKEEPER COUNTS AS ONE OPPONENT", 28, fill=GREY, bold=False)
    return im


def goals():
    im, d = canvas()
    header(d, "ENGLISH FIRST DIVISION", "GOALS IN A SEASON")
    base, top = 1150, 480
    vals = [("1924-25", 1192, GREY), ("1925-26", 1703, RED)]
    vmax = 1800
    bw = 250
    for i, (lab, v, col) in enumerate(vals):
        cx = W / 2 + (i - 0.5) * 420
        hgt = (base - top) * v / vmax
        d.rounded_rectangle([cx - bw / 2, base - hgt, cx + bw / 2, base], 18, fill=col)
        ctext(d, base - hgt - 60, f"{v:,}", 84, x=cx)
        ctext(d, base + 56, lab, 48, fill=WHITE, x=cx)
    d.line([(120, base), (W - 120, base)], fill=LINE, width=4)
    ctext(d, base + 116, "OLD LAW", 30, fill=GREY, x=W / 2 - 210)
    ctext(d, base + 116, "NEW LAW", 30, fill=RED, x=W / 2 + 210)
    ctext(d, 1690, "TOTALS OF THE FINAL LEAGUE TABLES, 462 MATCHES EACH", 28, fill=GREY, bold=False)
    return im


def scorecard(kind):
    im, d = canvas()
    if kind == "newcastle":
        date, home, hs, away, as_, venue, kick = "3 OCTOBER 1925", "NEWCASTLE UNITED", 7, "ARSENAL", 0, "ST JAMES' PARK", "FIRST DIVISION"
        hcol, acol = (235, 235, 235), RED
    else:
        date, home, hs, away, as_, venue, kick = "5 OCTOBER 1925 · TWO DAYS LATER", "WEST HAM UNITED", 0, "ARSENAL", 4, "AWAY FROM HOME", "FIRST DIVISION"
        hcol, acol = (122, 38, 58), RED
    y = 560
    ctext(d, y, kick, 40, fill=YEL)
    ctext(d, y + 66, date, fit(d, date, 46, W - 160), fill=WHITE)
    # panel
    d.rounded_rectangle([90, y + 150, W - 90, y + 690], 36, fill=(24, 29, 40), outline=(60, 68, 84), width=4)
    for i, (team, sc, col) in enumerate([(home, hs, hcol), (away, as_, acol)]):
        yy = y + 285 + i * 270
        d.rounded_rectangle([140, yy - 70, 172, yy + 70], 10, fill=col)
        s = fit(d, team, 56, 600)
        d.text((205, yy), team, font=f(s), fill=WHITE, anchor="lm")
        d.text((W - 150, yy), str(sc), font=f(150), fill=WHITE if sc else GREY, anchor="rm")
    ctext(d, y + 760, venue, 34, fill=GREY, bold=False)
    return im


def formation(kind):
    im, d = canvas()
    if kind == "235":
        header(d, "ARSENAL BEFORE · 2-3-5", "THE CENTRE-HALF PLAYS IN MIDFIELD")
    else:
        header(d, "ARSENAL'S THIRD BACK · LATER THE W-M", "CENTRE-HALF DROPS BETWEEN FULL-BACKS")
    box = (150, 450, 930, 1330)
    k = pitch(im, d, box, half=False)
    x0, y0, x1, y1 = box; w = x1 - x0
    X = lambda m: x0 + m / 68 * w
    Y = lambda m: y1 - m * k          # m = metres from Arsenal's own goal line (bottom)
    if kind == "235":
        pts = {"GK": (34, 3), "FB1": (22, 22), "FB2": (46, 22), "WH1": (12, 42), "CH": (34, 44), "WH2": (56, 42),
               "OL": (6, 72), "IL": (21, 68), "CF": (34, 75), "IR": (47, 68), "OR": (62, 72)}
    else:
        pts = {"GK": (34, 3), "FB1": (14, 22), "FB2": (54, 22), "CH": (34, 18), "WH1": (22, 40), "WH2": (46, 40),
               "IL": (22, 58), "IR": (46, 58), "OL": (8, 78), "CF": (34, 80), "OR": (60, 78)}
        # faint W and M guide lines
        M = [pts[k_] for k_ in ("FB1", "WH1", "CH", "WH2", "FB2")]
        Wl = [pts[k_] for k_ in ("OL", "IL", "CF", "IR", "OR")]
        for seq in (M, Wl):
            d.line([(X(a), Y(b)) for a, b in seq], fill=(255, 255, 255, 90), width=4)
    for key, (a, b) in pts.items():
        hot = key == "CH"
        lab = None
        if key == "CH":
            lab = "CENTRE-HALF" if kind == "235" else "JACK BUTLER"
        dot(d, X(a), Y(b), RED if key != "GK" else (240, 190, 40), r=28, ring=(YEL if hot else None), label=lab, lsize=28, ldy=58)
    if kind == "235":
        arrow(d, (X(34), Y(44) + 50), (X(34), Y(24)), YEL, width=9, dash=True)
    ctext(d, 1690, "SCHEMATIC SHAPE, NOT POSITIONS FROM A MATCH", 28, fill=GREY, bold=False)
    return im


def trophies():
    im, d = canvas()
    header(d, "HERBERT CHAPMAN'S ARSENAL", "WHAT THE NEW SHAPE WON")
    rows = [("1925", "ARSENAL ADOPT A THIRD BACK", GREY), ("1930", "FA CUP", YEL), ("1931", "LEAGUE CHAMPIONS", YEL), ("1933", "LEAGUE CHAMPIONS", YEL)]
    x = 330; ytop = 560; step = 190
    d.line([(x, ytop), (x, ytop + step * (len(rows) - 1))], fill=(70, 78, 92), width=8)
    for i, (yr, lab, col) in enumerate(rows):
        y = ytop + i * step
        d.ellipse([x - 26, y - 26, x + 26, y + 26], fill=col, outline=(0, 0, 0), width=4)
        d.text((x - 60, y), yr, font=f(56), fill=WHITE, anchor="rm")
        s = fit(d, lab, 46, W - x - 120)
        d.text((x + 60, y), lab, font=f(s), fill=WHITE if col == YEL else GREY, anchor="lm")
    ctext(d, 1690, "SEASONS 1929-30, 1930-31 AND 1932-33", 28, fill=GREY, bold=False)
    return im


def wrap(d, s, size, maxw, bold=True):
    words, lines, cur = s.split(), [], ""
    for w_ in words:
        t = (cur + " " + w_).strip()
        if d.textlength(t, font=f(size, bold)) > maxw and cur:
            lines.append(cur); cur = w_
        else:
            cur = t
    return lines + ([cur] if cur else [])


def buchan(kind):
    im, d = canvas()
    if kind == "card":
        ctext(d, 520, "ARSENAL CAPTAIN", 40, fill=YEL)
        d.rounded_rectangle([110, 600, W - 110, 1180], 40, fill=(24, 29, 40), outline=RED, width=6)
        ctext(d, 760, "CHARLIE", 120)
        ctext(d, 900, "BUCHAN", 150, fill=RED)
        ctext(d, 1060, "SIGNED FROM SUNDERLAND, 1925", 38, fill=GREY)
    elif kind == "quote":
        ctext(d, 470, "BUCHAN, IN HIS 1955 AUTOBIOGRAPHY", 36, fill=YEL)
        d.text((120, 600), "“", font=f(220), fill=RED, anchor="lm")
        y = 720
        for ln in wrap(d, "I NOT ONLY WANTED A DEFENSIVE CENTRE-HALF BUT ALSO A ROVING INSIDE-FORWARD", 62, W - 240):
            d.text((130, y), ln, font=f(62), fill=WHITE, anchor="lm"); y += 86
        ctext(d, y + 70, "A LIFETIME IN FOOTBALL (1955), AS QUOTED BY SPARTACUS EDUCATIONAL", 24, fill=GREY, bold=False)
    else:
        header(d, "BEFORE ARSENAL'S 1925 SWITCH", "DEEP CENTRE-HALVES ALREADY EXISTED")
        rows = [("1922", "BURY", "TOM BRADSHAW: A CENTRE-HALF WHO PLAYED AS A CENTRE-BACK"),
                ("1922", "HUDDERSFIELD", "TOM WILSON STEPS BACK TO BREAK UP ATTACKS, UNDER CHAPMAN")]
        y = 560
        for yr, club, txt in rows:
            d.rounded_rectangle([100, y, W - 100, y + 300], 30, fill=(24, 29, 40), outline=(60, 68, 84), width=4)
            d.text((150, y + 70), yr, font=f(64), fill=YEL, anchor="lm")
            d.text((370, y + 70), club, font=f(fit(d, club, 56, W - 520)), fill=WHITE, anchor="lm")
            yy = y + 160
            for ln in wrap(d, txt, 34, W - 300, bold=False):
                d.text((150, yy), ln, font=f(34, False), fill=(215, 220, 228), anchor="lm"); yy += 48
            y += 350
        ctext(d, 1650, "CLAIMS MADE BY THE SCOTS FOOTBALL HISTORIANS GROUP;", 26, fill=GREY, bold=False)
        ctext(d, 1690, "ARSENAL HISTORIAN TONY ATTWOOD ALSO NOTES EARLIER USE", 26, fill=GREY, bold=False)
    return im


FIGS = {
    "buchan_card": lambda: buchan("card"), "buchan_quote": lambda: buchan("quote"), "stoppers": lambda: buchan("stoppers"),
    "offside_old": lambda: offside("old"), "offside_new": lambda: offside("new"), "goals": goals,
    "newcastle": lambda: scorecard("newcastle"), "westham": lambda: scorecard("westham"),
    "formation_235": lambda: formation("235"), "formation_3back": lambda: formation("3back"), "trophies": trophies,
}

if __name__ == "__main__":
    fig, out = sys.argv[1], sys.argv[2]
    FIGS[fig]().save(out)
    print("drew", fig, out)
