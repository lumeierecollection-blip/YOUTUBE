#!/usr/bin/env python3
"""
Rival Lines render: an animated tactical pitch drawn by mplsoccer (VerticalPitch, scatter, lines) from StatsBomb open event data.
Every position, time and recipient comes from reports/data-verify.json (recomputed from the pinned event file in the same run).
Between logged events the ball and the carrier are interpolated in straight lines; players are drawn only from the first moment the
data places them (a pulse ring marks that moment), and a player the data stops tracking stays at the last logged position, dimmed.
Japan's defenders appear once, at the instant of the shot, from StatsBomb's freeze frame.

  render.py --facts F --timing T --palette P --duration D --out silent.mp4 --events events.json --evidence evidence.json
"""
import argparse, json, math, re, subprocess, textwrap
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import matplotlib.patheffects as pe
from matplotlib.patches import Circle, Polygon, FancyBboxPatch, Rectangle
import mplsoccer
from mplsoccer import VerticalPitch

W, H, FPS = 1080, 1920, 30
AX_L, AX_T, AX_W, AX_H = 40, 300, 1000, 1330
SANS, MONO = "DejaVu Sans", "DejaVu Sans Mono"

ap = argparse.ArgumentParser()
for k in ("facts", "timing", "palette", "out", "events", "evidence"): ap.add_argument("--" + k, required=True)
ap.add_argument("--duration", type=float, required=True)
a = ap.parse_args()
F = json.load(open(a.facts, encoding="utf-8")); T = json.load(open(a.timing, encoding="utf-8")); C = json.load(open(a.palette, encoding="utf-8"))
D = a.duration; N = int(round(D * FPS)); K = F["keys"]
SC = {s["scene"]: (s["start"], s["end"]) for s in T["sentences"]}
SC["hook"] = (0.0, SC["hook"][1])
cl = lambda v, lo=0.0, hi=1.0: max(lo, min(hi, v))
ease = lambda p: 1 - (1 - cl(p)) ** 3
lerp = lambda p, q, u: (p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u)


def word_at(scene, rx, default=None):
    s, e = SC[scene]
    for w in T["words"]:
        if s - 0.05 <= w["start"] <= e and re.search(rx, w["text"].lower()): return w["start"]
    return s if default is None else default


# ---- time warp: video time -> data time (seconds after Courtois collects the corner) ------------------------------------------
hk, lv, kp, cr, fn, ct = (SC[n] for n in ("hook", "level", "keeper", "carry", "finish", "cta"))
shot_t, shot_end = K["shot"]["t"], K["shot"]["t"] + K["shot"]["dur"]
fin_mid = fn[0] + 0.58 * (fn[1] - fn[0])
fly0 = 0.3; fly1 = max(fly0 + 1.4, min(2.4, hk[1] - 0.6))
anchors = [(0.0, K["corner"]["t"]), (fly0, K["corner"]["t"]), (fly1, 0.0), (kp[0], 0.0), (kp[1], K["kdb_receipt"]["t"]), (cr[1], K["meunier_receipt"]["t"]), (fin_mid, shot_t), (fn[1] - 0.05, shot_end), (D + 1, shot_end)]
anchors = [(t, d) for t, d in anchors]
for i in range(1, len(anchors)):
    if anchors[i][0] <= anchors[i - 1][0]: anchors[i] = (anchors[i - 1][0] + 0.01, anchors[i][1])
VT = [p[0] for p in anchors]; DT = [p[1] for p in anchors]
data_t = lambda vt: float(np.interp(vt, VT, DT))


def video_t(dt):
    for i in range(1, len(anchors)):
        if DT[i - 1] <= dt <= DT[i] and DT[i] > DT[i - 1]: return VT[i - 1] + (dt - DT[i - 1]) / (DT[i] - DT[i - 1]) * (VT[i] - VT[i - 1])
    return VT[-1]


# ---- ball path in Belgium's frame -----------------------------------------------------------------------------------------------
segs = [
    dict(t0=K["corner"]["t"], t1=0.0, p0=K["corner"]["from"], p1=K["corner"]["to"], kind="corner"),
    dict(t0=0.0, t1=0.001, p0=K["corner"]["to"], p1=K["collect"]["at"], kind="collect"),
    dict(t0=K["gk_carry"]["t"], t1=K["gk_carry"]["t"] + K["gk_carry"]["dur"], p0=K["gk_carry"]["from"], p1=K["gk_carry"]["to"], kind="carry", who="courtois"),
    dict(t0=K["gk_pass"]["t"], t1=K["gk_pass"]["t"] + K["gk_pass"]["dur"], p0=K["gk_pass"]["from"], p1=K["gk_pass"]["to"], kind="pass", who="courtois"),
    dict(t0=K["kdb_carry"]["t"], t1=K["kdb_carry"]["t"] + K["kdb_carry"]["dur"], p0=K["kdb_carry"]["from"], p1=K["kdb_carry"]["to"], kind="carry", who="kdb"),
    dict(t0=K["kdb_pass"]["t"], t1=K["kdb_pass"]["t"] + K["kdb_pass"]["dur"], p0=K["kdb_pass"]["from"], p1=K["kdb_pass"]["to"], kind="pass", who="kdb"),
    dict(t0=K["meunier_carry"]["t"], t1=K["meunier_carry"]["t"] + K["meunier_carry"]["dur"], p0=K["meunier_carry"]["from"], p1=K["meunier_carry"]["to"], kind="carry", who="meunier"),
    dict(t0=K["meunier_pass"]["t"], t1=K["meunier_pass"]["t"] + K["meunier_pass"]["dur"], p0=K["meunier_pass"]["from"], p1=K["meunier_pass"]["to"], kind="pass", who="meunier"),
    dict(t0=shot_t, t1=shot_end, p0=K["shot"]["from"], p1=K["shot"]["to"], kind="shot", who="chadli"),
]
segs.sort(key=lambda s: s["t0"])


def ball(dt):
    pos = segs[0]["p0"]
    for s in segs:
        if dt < s["t0"]: break
        u = cl((dt - s["t0"]) / max(1e-6, s["t1"] - s["t0"])); pos = lerp(s["p0"], s["p1"], u)
    return pos


def ball_lift(dt):
    c = segs[0]
    if c["t0"] <= dt <= c["t1"]: return math.sin(math.pi * cl((dt - c["t0"]) / (c["t1"] - c["t0"])))
    return 0.0


# players the data places: (first logged time, position function, label, role)
def carrier_pos(who, dt, start, end, p0, p1, t0, t1):
    return lerp(p0, p1, cl((dt - t0) / max(1e-6, t1 - t0)))


PLAY = {
    "courtois": dict(label="COURTOIS", t_on=-0.25, pos=lambda dt: lerp(K["gk_carry"]["from"], K["gk_carry"]["to"], cl(dt / K["gk_carry"]["dur"]))),
    "kdb": dict(label="DE BRUYNE", t_on=K["kdb_receipt"]["t"], pos=lambda dt: lerp(K["kdb_carry"]["from"], K["kdb_carry"]["to"], cl((dt - K["kdb_carry"]["t"]) / K["kdb_carry"]["dur"]))),
    "meunier": dict(label="MEUNIER", t_on=K["meunier_receipt"]["t"], pos=lambda dt: lerp(K["meunier_carry"]["from"], K["meunier_carry"]["to"], cl((dt - K["meunier_carry"]["t"]) / K["meunier_carry"]["dur"]))),
    "chadli": dict(label="CHADLI", t_on=K["chadli_receipt"]["t"], pos=lambda dt: K["shot"]["from"]),
}
ACTIVE_UNTIL = {"courtois": K["gk_pass"]["t"], "kdb": K["kdb_pass"]["t"], "meunier": K["meunier_pass"]["t"] + K["meunier_pass"]["dur"], "chadli": 1e9}

# ---- figure, pitch (the engine) -----------------------------------------------------------------------------------------------------
fig = plt.figure(figsize=(W / 100, H / 100), dpi=100, facecolor=C["bg"])
ax = fig.add_axes([AX_L / W, 1 - (AX_T + AX_H) / H, AX_W / W, AX_H / H])
pitch = VerticalPitch(pitch_type="statsbomb", pitch_color=C["pitch"], line_color=C["line"], linewidth=2.4, line_alpha=0.95, stripe=True, stripe_color=C["pitch_stripe"], corner_arcs=True, goal_type="box")
pitch.draw(ax=ax)
ax.set_aspect("auto")
XL0, YL0 = ax.get_xlim(), ax.get_ylim()
OH, OV = (1 if XL0[1] > XL0[0] else -1), (1 if YL0[1] > YL0[0] else -1)
probe = pitch.scatter([0, 120, 0], [0, 0, 80], ax=ax, s=1, alpha=0)
off = np.asarray(probe.get_offsets()); probe.remove()
AH, BH = (off[2][0] - off[0][0]) / 80.0, (off[1][0] - off[0][0]) / 120.0   # horizontal data per pitch y, per pitch x
AV, BV = (off[2][1] - off[0][1]) / 80.0, (off[1][1] - off[0][1]) / 120.0
H0, V0 = off[0]
M = lambda x, y: (H0 + AH * y + BH * x, V0 + AV * y + BV * x)
HORIZ_IS_Y = abs(AH) > abs(BH)
UNIT_H = abs(AH) if HORIZ_IS_Y else abs(BH)    # data units per pitch unit along the screen's horizontal / vertical
UNIT_V = abs(BV) if HORIZ_IS_Y else abs(AV)
ov = fig.add_axes([0, 0, 1, 1]); ov.set_xlim(0, W); ov.set_ylim(H, 0); ov.axis("off"); ov.patch.set_alpha(0); ov.set_zorder(10)
yy, xx = np.mgrid[0:H, 0:W]
r = np.sqrt(((xx - W / 2) / (W * 0.62)) ** 2 + ((yy - H * 0.52) / (H * 0.62)) ** 2)
vig = np.zeros((H, W, 4), dtype=np.float32); vig[..., :3] = np.array(matplotlib.colors.to_rgb(C["bg"])); vig[..., 3] = np.clip((r - 0.55) * 1.5, 0, 0.82)
ov.imshow(vig, extent=(0, W, H, 0), zorder=1, interpolation="bilinear", aspect="auto")
ov.set_xlim(0, W); ov.set_ylim(H, 0)
OUTLINE = [pe.withStroke(linewidth=4, foreground=C["bg"])]

dyn = []                      # artists removed and rebuilt every frame
used = dict(scatter=0, comet=0, comet_fallback=0)


def keep(art):
    if isinstance(art, (list, tuple)): dyn.extend(art)
    elif art is not None: dyn.append(art)
    return art


def px(x, y):
    h, v = M(x, y); X, Yb = ax.transData.transform((h, v)); return X, H - Yb


def txt(x, y, s, size, color=None, weight="bold", family=SANS, ha="center", va="center", alpha=1.0, z=5, stroke=False, rot=0):
    t = ov.text(x, y, s, fontsize=size * 0.72, color=color or C["text"], fontweight=weight, family=family, ha=ha, va=va, alpha=alpha, zorder=z, rotation=rot)
    if stroke: t.set_path_effects(OUTLINE)
    return keep(t)


def plate(x0, y0, x1, y1, fc, alpha=0.88, ec=None, z=3, r=14):
    p = FancyBboxPatch((x0, y0), x1 - x0, y1 - y0, boxstyle=f"round,pad=0,rounding_size={r}", fc=fc, ec=ec or "none", lw=2, alpha=alpha, zorder=z)
    ov.add_patch(p); return keep(p)


def comet(x0, y0, x1, y1, color, lw, alpha=1.0):
    if abs(x1 - x0) + abs(y1 - y0) < 0.05: return
    try:
        art = pitch.lines(x0, y0, x1, y1, ax=ax, comet=True, transparent=True, alpha_start=0.08, alpha_end=alpha, lw=lw, color=color, zorder=4)
        used["comet"] += 1; keep(art)
    except Exception:
        h0, v0 = M(x0, y0); h1, v1 = M(x1, y1)
        keep(ax.plot([h0, h1], [v0, v1], color=color, lw=lw / 2, alpha=alpha, solid_capstyle="round", zorder=4))
        used["comet_fallback"] += 1


def dot(x, y, s, fc, ec, lw=2.5, alpha=1.0, z=6):
    used["scatter"] += 1
    return keep(pitch.scatter([x], [y], ax=ax, s=s, c=fc, edgecolors=ec, linewidths=lw, alpha=alpha, zorder=z))


def cam_view(ppu, cx, cy):
    wu, hu = AX_W / ppu, AX_H / ppu              # pitch units visible, horizontally and vertically on screen
    hc, vc = M(cx, cy)
    ax.set_xlim(hc - OH * wu * UNIT_H / 2, hc + OH * wu * UNIT_H / 2)
    ax.set_ylim(vc - OV * hu * UNIT_V / 2, vc + OV * hu * UNIT_V / 2)


def fit_caption(s):
    for size in (46, 42, 38, 34, 30):
        lines = textwrap.wrap(s, max(12, int(960 / (0.60 * size))))
        if len(lines) * size * 1.22 <= 178: return lines, size
    return textwrap.wrap(s, 40), 28


events = []
ev = lambda t, kind, what, **k: events.append(dict(t=round(float(t), 3), kind=kind, what=what, **k))

# sound events tied to what the picture does
ev(fly0, "kick", "Honda's corner leaves the flag"); ev(fly0 + 0.05, "crowd", "stadium murmur under the corner", dur=3.2)
ev(fly1, "kick", "Courtois collects the corner")
for nm, s in (("Courtois to De Bruyne", K["gk_pass"]), ("De Bruyne to Meunier", K["kdb_pass"]), ("Meunier to Chadli", K["meunier_pass"])):
    ev(video_t(s["t"]), "kick", "pass: " + nm)
ev(video_t(shot_t) - 1.6, "riser", "run-up to the shot", dur=1.6); ev(video_t(shot_t) - 1.5, "crowd", "crowd swell into the shot", dur=3.4)
ev(video_t(shot_t), "kick", "Chadli strikes"); ev(video_t(shot_end), "net", "ball reaches the net"); ev(video_t(shot_end) + 0.02, "impact", "goal")
for i in range(1, int(shot_t) + 1): ev(video_t(i), "tick", f"stopwatch {i} s", n=i)
for nm in ("keeper", "carry", "finish", "cta"): ev(SC[nm][0] - 0.05, "whoosh", f"camera move into {nm}")
t_pan = word_at("level", r"ninety|level")
for i, t in enumerate((word_at("level", r"japan"), word_at("level", r"japan") + 0.25, word_at("level", r"level|two") + 0.1, word_at("level", r"level|two") + 0.35)): ev(t, "tick", f"goal marker {i + 1} appears", n=i * 4)

goals = F["second_half_goals"]
clock0 = F["clock_at_collection_s"]
sb = dict(prev=None, cx=60.0, cy=40.0, lppu=math.log(11.0))
slopes = []
frame_note = {}

enc = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgba", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "16", "-pix_fmt", "yuv420p", "-r", str(FPS), a.out], stdin=subprocess.PIPE)

cap_lines = [(s["start"] if i else 0.15, (T["sentences"][i + 1]["start"] - 0.05) if i + 1 < len(T["sentences"]) else D, s["text"]) for i, s in enumerate(T["sentences"])]
t_twelve = word_at("hook", r"twelve", 0.1); t_caught = word_at("hook", r"caught", 2.0)
t_dummy = word_at("finish", r"lukaku")
GOAL_FLASH = video_t(shot_end)

for f in range(N):
    vt = f / FPS
    for art in dyn:
        try: art.remove()
        except Exception: pass
    dyn.clear()
    dt = data_t(vt)
    slopes.append(data_t(vt + 0.1) - data_t(max(0, vt - 0.1)))
    bx, by = ball(dt)

    # ---- camera: zoom and follow, per scene ---------------------------------------------------------------------------------
    scene = next((n for n, (s, e) in SC.items() if s <= vt < e), "cta")
    zoom = dict(hook=11.0 + 3.0 * ease((vt - fly0) / 3.0), level=14.0 + 1.5 * cl((vt - lv[0]) / (lv[1] - lv[0])), keeper=17.0, carry=14.5, finish=21.0, cta=11.0)[scene]
    if scene == "finish" and vt > fin_mid: zoom = 21.0 + 7.0 * ease((vt - fin_mid) / 0.8)
    tx, ty = (bx, by) if scene not in ("cta",) else (60.0, 40.0)
    if scene == "hook": tx, ty = lerp((60.0, 40.0), (bx + 18, by), ease((vt - fly0) / 2.0))
    k = 1 - math.exp(-1 / FPS / (0.45 if scene != "cta" else 0.7))
    sb["lppu"] += (math.log(zoom) - sb["lppu"]) * k; ppu = math.exp(sb["lppu"])
    wu, hu = AX_W / ppu, AX_H / ppu
    tx = cl(tx, hu / 2 - 6, 126 - hu / 2) if hu < 132 else 60.0
    ty = cl(ty, wu / 2 - 6, 86 - wu / 2) if wu < 92 else 40.0
    sb["cx"] += (tx - sb["cx"]) * k; sb["cy"] += (ty - sb["cy"]) * k
    cam_view(ppu, sb["cx"], sb["cy"])

    # ---- the possession, drawn as it happens --------------------------------------------------------------------------------
    for s in segs:
        if s["kind"] in ("collect",) or dt < s["t0"]: continue
        u = cl((dt - s["t0"]) / max(1e-6, s["t1"] - s["t0"])); e = lerp(s["p0"], s["p1"], u)
        col = C["trail"] if s["kind"] in ("pass", "shot", "corner") else C["belgium_glow"]
        if s["kind"] == "corner": col = C["japan"]
        comet(s["p0"][0], s["p0"][1], e[0], e[1], col, 7 if s["kind"] != "carry" else 5, 1.0 if u < 1 else 0.55)
    # shot cone: the goalmouth as seen from the shooter, with the model's number
    if dt >= shot_t - 0.0:
        a0 = cl((dt - shot_t) / 0.3)
        sx, sy = K["shot"]["from"]
        h = [M(sx, sy), M(120, 36.0), M(120, 44.0)]
        keep([ax.add_patch(Polygon(h, closed=True, fc=C["model"], ec=C["model"], alpha=0.22 * a0, lw=2, zorder=3))])

    # ---- people the data places --------------------------------------------------------------------------------------------
    tags = []
    for key, p in PLAY.items():
        if dt < p["t_on"]: continue
        x, y = p["pos"](min(dt, ACTIVE_UNTIL[key])); live = dt <= ACTIVE_UNTIL[key]
        al = 1.0 if live else 0.5
        pulse = cl(1 - (dt - p["t_on"]) / 0.9)
        if pulse > 0:
            ring = pitch.scatter([x], [y], ax=ax, s=3200 * (1 - pulse) + 300, facecolors="none", edgecolors=C["belgium_glow"], linewidths=3 * pulse + 0.5, alpha=pulse, zorder=5); keep(ring)
        dot(x, y, 520, C["belgium"], C["text"], 3, al)
        tags.append((px(x, y), p["label"], al, live))
    # the dummy the event data does not hold, shown as a labelled note and nothing else
    if vt >= t_dummy:
        mx, my = lerp(K["meunier_pass"]["from"], K["meunier_pass"]["to"], 0.5)
        X, Y = px(mx, my)
        if 40 < X < 1040 and 300 < Y < 1630:
            a1 = ease((vt - t_dummy) / 0.3)
            keep(ov.add_patch(Circle((X, Y), 42, fc="none", ec=C["warn"], lw=3, ls=(0, (3, 3)), alpha=a1, zorder=6)))
            txt(X, Y, "?", 40, C["warn"], alpha=a1)
            plate(X - 250, Y - 128, X + 250, Y - 62, C["panel"], 0.9 * a1, C["warn"])
            txt(X, Y - 104, "LUKAKU DUMMY: WIKIPEDIA, NOT IN EVENT DATA", 22, C["warn"], alpha=a1)
    # Japan's defenders exist in the data only at the instant of the shot
    if dt >= shot_t:
        fa = ease((dt - shot_t) / 0.25)
        for q in F["freeze_frame"]:
            x, y = q["location"]
            if q["teammate"]: dot(x, y, 360, "none", C["belgium_glow"], 2.5, 0.8 * fa, 5)
            else:
                dot(x, y, 520, C["japan"], C["text"], 2.5, 0.95 * fa, 5)
                if q["position"]["name"] == "Goalkeeper": tags.append((px(x, y), "KAWASHIMA", fa, True))
    # the ball
    lift = ball_lift(dt)
    dot(bx, by, 150 + 420 * lift, C["ball"], C["bg"], 2, 0.18 if lift else 0.0, 6)
    dot(bx, by, 170 + 160 * lift, C["ball"], C["bg"], 3, 1.0, 8)

    for (X, Y), label, al, live in tags:
        if 40 < X < 1040 and 300 < Y < 1630:
            plate(X - 7 * len(label) - 14, Y + 28, X + 7 * len(label) + 14, Y + 62, C["panel"], 0.85 * al, C["belgium"] if label != "KAWASHIMA" else C["japan"], 7, 8)
            txt(X, Y + 45, label, 21, C["text"], alpha=al)

    # ---- the goal flash ----------------------------------------------------------------------------------------------------
    gf = cl(1 - (vt - GOAL_FLASH) / 0.6) if vt >= GOAL_FLASH else 0.0
    if gf > 0: keep(ov.add_patch(Rectangle((0, 0), W, H, fc="#FFFFFF", alpha=0.35 * gf, zorder=9)))
    scored = vt >= GOAL_FLASH
    if scored:
        pa = ease((vt - GOAL_FLASH) / 0.35)
        plate(120, 700 - 10, 960, 860, C["panel"], 0.86 * pa, C["belgium"], 8, 20)
        txt(540, 760, "GOAL  93:44", 78, C["text"], alpha=pa); txt(540, 828, "CHADLI  ·  xG 0.26  ·  STATSBOMB MODEL", 29, C["model"], alpha=pa)

    # ---- the broadcast HUD ---------------------------------------------------------------------------------------------------
    plate(150, 36, 930, 118, C["panel"], 0.92, None, 3, 18)
    ov.add_patch(Rectangle((150, 36), 14, 82, fc=C["belgium"], zorder=4)); dyn.append(ov.patches[-1])
    ov.add_patch(Rectangle((916, 36), 14, 82, fc=C["japan"], zorder=4)); dyn.append(ov.patches[-1])
    txt(300, 77, "BELGIUM", 36, C["text"]); txt(780, 77, "JAPAN", 36, C["text"])
    sc_b, sc_j = (3, 2) if scored else (2, 2)
    txt(540, 77, f"{sc_b} – {sc_j}", 54, C["text"], family=MONO)
    clock = clock0 + dt
    txt(540, 152, f"2018 WORLD CUP  ·  KNOCKOUT STAGE  ·  {int(clock // 60):02d}:{int(clock % 60):02d}", 25, C["muted"])
    run = cl(dt, 0, shot_t)
    plate(300, 186, 780, 282, C["panel"], 0.9, C["trail"] if 0 < dt < shot_t else None, 3, 16)
    txt(540, 236, f"{run:05.2f}", 74, C["text"], family=MONO)
    txt(318, 205, "SINCE THE CATCH", 17, C["muted"], ha="left"); txt(762, 205, "SECONDS", 17, C["muted"], ha="right")
    spd = np.mean(slopes[-4:]) if slopes else 1.0
    txt(762, 266, (f"PLAYBACK {abs(spd):.2f}x" if abs(spd) > 0.02 else "PAUSED ON THE DATA"), 17, C["trail"], ha="right")

    # hook number
    if scene == "hook" and vt >= t_twelve:
        p = ease((vt - t_twelve) / 0.3); q = ease((vt - t_caught) / 0.6)
        size = 190 * (1 - q) + 74 * q; X = 540; Y = 900 * (1 - q) + 236 * q
        if q < 1: txt(X, Y, "12", size, C["text"], alpha=p * (1 - q * 0.8), stroke=True, family=MONO)

    # level scene: the match so far, from the logged goal events
    if scene == "level":
        pin = ease((vt - lv[0]) / 0.4) * ease((lv[1] - 0.15 - vt) / 0.35)
        if pin > 0:
            plate(70, 520, 1010, 1140, C["panel"], 0.9 * pin, C["muted"], 8, 22)
            txt(540, 576, "GOALS BEFORE THE LAST ATTACK  (STATSBOMB CLOCK)", 27, C["muted"], alpha=pin)
            x0, x1, yb = 130, 950, 840
            ov.plot([x0, x1], [yb, yb], color=C["line"], lw=5, alpha=pin, zorder=8); dyn.append(ov.lines[-1])
            for m in (0, 45, 90):
                X = x0 + (x1 - x0) * m / 95; txt(X, yb + 36, f"{m}'", 24, C["muted"], alpha=pin)
            pops = [word_at("level", r"japan"), word_at("level", r"japan") + 0.25, word_at("level", r"level|two") + 0.1, word_at("level", r"level|two") + 0.35]
            for i, g in enumerate([g for g in goals if g["minute"] < 93]):
                p = ease((vt - pops[i]) / 0.3) if i < len(pops) else 1.0
                if p <= 0: continue
                X = x0 + (x1 - x0) * (g["minute"] + g["second"] / 60.0) / 95; col = C["belgium"] if g["team"] == "Belgium" else C["japan"]
                up = (i % 2 == 0); Yp = yb - 150 if up else yb + 150
                ov.plot([X, X], [yb, Yp], color=col, lw=4, alpha=p * pin, zorder=8); dyn.append(ov.lines[-1])
                keep(ov.add_patch(Circle((X, yb), 15 * (0.4 + 0.6 * p), fc=col, ec=C["text"], lw=3, alpha=pin, zorder=9)))
                nm = g["player"].split(" ")[-1].replace("-Bakkioui", "").upper()
                plate(X - 90, Yp - (66 if up else 0), X + 90, Yp - (0 if up else -66), C["panel"], 0.95 * p * pin, col, 9, 10)
                txt(X, Yp - (33 if up else -33), nm, 23, C["text"], alpha=p * pin)
                txt(X, Yp - (50 if up else -50) + (0), "", 10)
                txt(X, Yp + (18 if up else 18) * (1 if up else 1) - (0), f"{g['minute']:02d}:{g['second']:02d}", 18, C["muted"], alpha=p * pin) if False else None
            pm = ease((vt - t_pan) / 0.4)
            if pm > 0:
                X = x0 + (x1 - x0) * clock0 / 60.0 / 95
                beat = 0.5 + 0.5 * math.sin(vt * 7)
                keep(ov.add_patch(Circle((X, yb), 22 + 8 * beat, fc="none", ec=C["trail"], lw=4, alpha=pm * pin, zorder=9)))
                ov.plot([X, X], [yb, yb - 270], color=C["trail"], lw=3, alpha=pm * pin, zorder=8); dyn.append(ov.lines[-1])
                txt(X - 20, yb - 300, "93:32  COURTOIS HOLDS A JAPAN CORNER", 25, C["trail"], alpha=pm * pin, ha="right")

    # final scene: what the chain looked like, and the claim from the source
    if scene == "cta":
        pc = ease((vt - ct[0] - 0.25) / 0.4)
        if pc > 0:
            plate(50, 330, 1030, 650, C["panel"], 0.92 * pc, C["trail"], 8, 22)
            txt(540, 392, "11.76 SECONDS  ·  3 PASSES  ·  2 CARRIES  ·  1 SHOT", 31, C["text"], alpha=pc, family=MONO)
            txt(540, 470, "FIRST SINCE 1966", 62, C["trail"], alpha=pc)
            txt(540, 540, "World Cup knockout match won from two goals down", 27, C["text"], alpha=pc)
            txt(540, 580, "inside 90 minutes (Portugal v North Korea, 1966)", 27, C["text"], alpha=pc)
            txt(540, 622, "SOURCE: WIKIPEDIA, 2018 FIFA WORLD CUP KNOCKOUT STAGE", 17, C["muted"], alpha=pc)

    # the sequence strip: the whole 11.76 s as a line with every logged event on it
    sx0, sx1, sy = 70, 1010, 1664
    ov.plot([sx0, sx1], [sy, sy], color=C["line"], lw=3, zorder=6, alpha=0.8); dyn.append(ov.lines[-1])
    for lbl, t in (("CATCH", 0.0), ("DE BRUYNE", K["kdb_receipt"]["t"]), ("MEUNIER", K["meunier_receipt"]["t"]), ("SHOT", shot_t)):
        X = sx0 + (sx1 - sx0) * t / shot_t
        ov.plot([X, X], [sy - 9, sy + 9], color=C["muted"], lw=3, zorder=6); dyn.append(ov.lines[-1])
        txt(X, sy + 26, lbl, 15, C["muted"], ha="center" if 0 < t < shot_t else ("left" if t == 0 else "right"))
    Xp = sx0 + (sx1 - sx0) * cl(dt, 0, shot_t) / shot_t
    keep(ov.add_patch(Circle((Xp, sy), 11, fc=C["trail"], ec=C["bg"], lw=2, zorder=8)))

    # caption and provenance
    for s0, s1, s in cap_lines:
        if s0 <= vt < s1:
            ca = ease((vt - s0) / 0.2)
            lines, size = fit_caption(s)
            plate(40, 1716, 1040, 1894, C["panel"], 0.9 * ca, None, 5, 18)
            y0 = 1805 - (len(lines) - 1) * size * 1.22 / 2
            for i, ln in enumerate(lines): txt(540, y0 + i * size * 1.22, ln, size, C["text"], alpha=ca, stroke=False)
    txt(540, 1906, "DATA: STATSBOMB OPEN DATA, MATCH 7584  ·  CONTEXT: WIKIPEDIA  ·  POSITIONS BETWEEN LOGGED EVENTS ARE INTERPOLATED", 14, C["muted"], weight="normal")

    fig.canvas.draw()
    enc.stdin.write(np.asarray(fig.canvas.buffer_rgba()).tobytes())
    if f % 90 == 0: print(f"frame {f}/{N} vt={vt:.2f} dt={dt:.2f} scene={scene} ppu={ppu:.1f}", flush=True)

enc.stdin.close(); rc = enc.wait()
if rc != 0: raise SystemExit("ffmpeg encode failed")
json.dump(events, open(a.events, "w"), indent=1)
json.dump(dict(mplsoccer=getattr(mplsoccer, "__version__", "?"), pitch_class="VerticalPitch(pitch_type='statsbomb')", frames=N, fps=FPS,
               axis_orientation=dict(horizontal=OH, vertical=OV, probe_offsets=off.tolist(), horizontal_is_pitch_y=bool(HORIZ_IS_Y)),
               mplsoccer_calls=used, speed_range=[round(float(min(slopes)), 3), round(float(max(slopes)), 3)],
               anchors=[dict(video_s=round(v, 2), data_s=round(d, 2)) for v, d in anchors]), open(a.evidence, "w"), indent=1)
print("render ok", N, "frames")
