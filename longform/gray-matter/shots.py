"""Shot list. One function per passage of the narration; every event is tied to a spoken word."""
import math

import numpy as np

import draw2d as D
from scenes import TAU, TORSO, look, ramp, win

P13 = "Parkes, Experimental Physiology 2006 (abstract)"
BZ = "Banzett, Lansing & Binks, Comprehensive Physiology 2021"
OS = "OpenStax Anatomy & Physiology 2e, sec. 22.3"


def col(c, a):
    return [c[0] / 255, c[1] / 255, c[2] / 255, a]


def flow(F, path, t, n=70, c=(0.55, 0.85, 1.0), size=0.9, speed=0.25, alpha=0.9, reverse=False):
    d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(path, axis=0), axis=1))]
    out = []
    for i in range(n):
        u = (i / n + (-t if reverse else t) * speed) % 1.0
        s = u * d[-1]
        p = np.array([np.interp(s, d, path[:, k]) for k in range(3)])
        j = np.array([math.sin(i * 12.9), math.sin(i * 78.2), math.sin(i * 37.7)]) * 0.45
        out.append([*(p + j), c[0], c[1], c[2], alpha * math.sin(math.pi * u), size])
    return out


def cloud(center, radii, n, t, c, size=0.7, alpha=0.7, seed=1):
    rng = np.random.default_rng(seed)
    a = rng.uniform(-1, 1, (n * 2, 3))
    a = a[(a ** 2).sum(1) < 1][:n]
    ph = rng.uniform(0, TAU, len(a))
    out = []
    for k, q in enumerate(a):
        p = center + q * radii + 0.45 * np.array([math.sin(t + ph[k]), math.cos(t * .8 + ph[k]), math.sin(t * .6 + 2 * ph[k])])
        out.append([*p, c[0], c[1], c[2], alpha * (0.6 + 0.4 * math.sin(t * 1.7 + ph[k])), size])
    return out


def curve(cv, x, y, w, h, fn, c, a, prog, sw=4.0):
    pts = [(x + w * i / 120, y + h - h * fn(i / 120)) for i in range(121)]
    D.line(cv, pts, c, a, sw, prog)


def axes(cv, x, y, w, h, title, a, note="SCHEMATIC: direction only, not measured values"):
    D.panel(cv, x - 40, y - 80, w + 80, h + 150, a)
    D.text(cv, title, x, y - 38, 28, D.INK, a)
    D.line(cv, [(x, y), (x, y + h), (x + w, y + h)], D.MUTED, a * 0.8, 2)
    D.text(cv, "time held  →", x + w, y + h + 32, 19, D.MUTED, a, "r", "r")
    D.text(cv, note, x, y + h + 56, 17, D.MUTED, a * 0.85, "r")


def build(F):
    B, L = F.B, F.B.L
    at, fin, shot, lab = F.at, F.fin, F.shot, F.lab
    mid = lambda g: L[g]
    TOR = np.array([0.0, 0.0, L["dia"][2] + 6])
    HEAD = L["medulla"] + np.array([0, 0, -1])
    UPPER = np.array([0.0, 0.0, (L["medulla"][2] + L["dia"][2]) / 2 + 1])
    dia = L["dia"]

    # ================= p0: the order you cannot keep
    stop = at(0, "stop breathing")
    back = at(0, "takes the decision back", 0.25)
    rev = at(0, "One review")
    nob = at(0, "nobody can say")
    F.hold.append((stop + 0.6, fin(0, 0.6)))
    F.twitch += [back, back + 1.5, back + 2.7, at(0, "So something overrules you", 0.6)]

    thr = at(0, "close your throat")
    chs = at(0, "hold your chest")
    over = at(0, "So something overrules")
    strange = at(0, "The strange part")
    lar = L["larynx"]

    def o0(cv, t, cam, a):
        D.big(cv, ["The Breath", "You Can't Hold"], 96, 250, 86, a * win(t, 0.3, thr, 0.6, 0.5))
        lab(cv, cam, lar, 420, 420, "Airway closed", "", a * win(t, thr, chs + 1, 0.1, 0.5), t, thr, D.AMBER)
        k = a * win(t, chs, back)
        D.big(cv, ["BREATH: HELD"], 96, 470, 40, k, D.TEAL, "m")
        k = a * win(t, back, over + 0.3, 0.15, 0.4)
        D.big(cv, ["Overruled."], 96, 470, 72, k, D.AMBER)

    shot(0.0, dict(at=TOR + [0, 0, 5], d=124, az=-20, shift=(0.32, 0), turn=16, push=0.1, moves=[
        (thr - 0.4, dict(at=lar + np.array([0, 0, -2]), d=52, az=-34)), (chs - 0.2, dict(at=TOR + [0, 0, 2], d=84, az=-6)),
        (back - 0.7, dict(at=dia + np.array([0, 0, 1]), d=64, az=14, el=10))]), look(**TORSO), o0)

    def o0s(cv, t, cam, a):
        D.big(cv, ["Something", "overrules you."], 96, 380, 72, a)
        lab(cv, cam, L["medulla"], 480, 720, "Brainstem", "", a, t, over + 0.8, D.AMBER)

    def d0s(t, I, fx):
        I["medulla"]["glow"] = 0.5 + 0.5 * math.sin(t * 4) ** 2
        I["cord"]["pulse"] = I["phrenic"]["pulse"] = 1.0

    shot(over - 0.3, dict(at=HEAD, d=62, az=-42, shift=(0.3, 0), turn=30, moves=[(over + 2.0, dict(at=UPPER, d=130, az=-16))]),
         look(skin=("g", 0.7), spine=("g", 0.4), lungs=("g", 0.6), diaphragm=1, stem=1, brain=("g", 0.5), cord=1, phrenic=1), o0s, d0s)

    def o0b(cv, t, cam, a):
        D.panel(cv, 80, 300, 780, 390, a)
        D.text(cv, "A REVIEW OF THE RESEARCH", 124, 362, 22, D.TEAL, a, "m")
        D.big(cv, ["“normal subjects appear", "unable to breath-hold", "to unconsciousness.”"], 124, 440, 52, a)
        D.text(cv, "M. J. Parkes, “Breath-holding and its breakpoint”", 124, 640, 22, D.MUTED, a, "r")
        D.source(cv, P13, a)

    shot(rev - 0.3, dict(at=TOR + [0, 0, 1], d=92, az=18, shift=(0.45, 0), turn=12, moves=[(rev + 3.2, dict(d=70, az=-4, el=10))]),
         look(skin=("g", 0.75), chest=("g", 0.55), spine=("g", 0.5), lungs=("g", 0.9), diaphragm=1.0, tracheo=("g", 0.8), heart=("g", 0.8)), o0b)

    def o0q(cv, t, cam, a):
        D.big(cv, ["More than a century", "of experiments."], 96, 330, 60, a)
        D.text(cv, "Still no complete answer.", 96, 500, 34, D.MUTED, a * ramp(t, nob, nob + .5), "r")
        D.big(cv, ["What overrules you?"], 96, 700, 56, a * ramp(t, nob + 1.0, nob + 1.5), D.AMBER)
        D.source(cv, P13, a)

    shot(strange - 0.2, dict(at=TOR + [0, 0, 9], d=150, az=30, shift=(0.42, 0), turn=-22, moves=[(nob, dict(d=110, az=8))]),
         look(skin=("g", 0.8), chest=("g", 0.4), spine=("g", 0.4), lungs=("g", 0.7), diaphragm=1, stem=1, brain=("g", 0.5), phrenic=1, carotids=1, cbody=1), o0q)

    # ================= p1: oxygen is not the whole answer
    ox = at(1, "obvious answer")
    simple = at(1, "far too simple")
    fol = at(1, "To see why")

    def o1(cv, t, cam, a):
        x, y = 140, 330
        D.panel(cv, 90, 250, 650, 520, a)
        D.text(cv, "THE OBVIOUS STORY", x, y, 24, D.TEAL, a, "m")
        for i, (s, when) in enumerate((("Breathing stops", ox + 0.8), ("Oxygen runs out", ox + 2.4), ("Alarm goes off", ox + 3.8))):
            k = a * ramp(t, when, when + 0.5)
            D.text(cv, s, x, y + 100 + i * 110, 46, D.INK, k)
            if i < 2:
                D.arrow(cv, x + 20, y + 122 + i * 110, x + 20, y + 162 + i * 110, D.MUTED, k, 4)
        k = a * ramp(t, simple, simple + 0.4)
        D.text(cv, "Not wrong. Far too simple.", x, y + 400, 34, D.AMBER, k)

    shot(at(1) - 0.3, dict(at=TOR + [0, 0, 2], d=96, az=-8, shift=(0.34, 0)), look(**TORSO), o1)
    w = [at(1, "the muscles"), at(1, "the gases"), at(1, "the sensors"), at(1, "the part of the brain")]

    def o1b(cv, t, cam, a):
        lab(cv, cam, L["dia_front"], 330, 800, "Muscles", "diaphragm", a, t, w[0])
        lab(cv, cam, mid("heart"), 420, 620, "Gases in the blood", "heart and great vessels", a, t, w[1], D.RED)
        lab(cv, cam, L["bif_r"], 380, 380, "Sensors", "in the neck and brainstem", a, t, w[2], D.AMBER)
        lab(cv, cam, L["medulla"], 1500, 250, "A part of the brain", "that never agreed to stop", a, t, w[3], D.AMBER)

    def d1b(t, I, fx):
        for names, when in (((["diaphragm"]), w[0]), ((["heart", "aorta", "pulm"]), w[1]), ((["cbody"]), w[2]), ((["medulla"]), w[3])):
            k = ramp(t, when, when + 0.5)
            for n in names:
                I[n]["glow"] = 0.55 * k * (1 - 0.6 * ramp(t, when + 3, when + 4.5))
        I["medulla"]["glow"] = ramp(t, w[3], w[3] + 0.6)

    shot(fol - 0.2, dict(at=UPPER, d=132, az=-14, shift=(0.05, 0), turn=12),
         look(skin=("g", 0.7), chest=("g", 0.35), spine=("g", 0.35), lungs=("g", 0.7), diaphragm=1, tracheo=("g", 0.6), heart=1,
              vessels=1, carotids=1, cbody=1, stem=1, brain=("g", 0.4)), o1b, d1b)

    # ================= p2: the pump, then the rhythm
    dia_w = at(2, "dome of muscle")
    ribs_w = at(2, "Muscles between your ribs")
    press = at(2, "The space in your chest")
    notpull = at(2, "The lungs do not pull")
    orders = at(2, "The orders come")
    travel = at(2, "That rhythm travels")
    phren = at(2, "including the phrenic")

    def o2a(cv, t, cam, a):
        lab(cv, cam, L["dia_front"], 420, 830, "Diaphragm", "contracts: moves DOWN", a, t, dia_w)
        x, y = cam.project(L["dome_l"])
        D.arrow(cv, x + 120, y - 30, x + 120, y + 110, D.AMBER, a * ramp(t, at(2, "moves down"), at(2, "moves down") + .3) * (0.4 + 0.6 * F.breath(t)), 7)
        lab(cv, cam, L["rib_lat"], 330, 430, "External intercostals", "lift the ribs up and out", a, t, ribs_w)
        k = a * ramp(t, press, press + .5)
        D.text(cv, "chest volume  ↑", 1440, 420, 36, D.INK, k)
        D.text(cv, "pressure inside  ↓", 1440, 476, 36, D.INK, k * ramp(t, at(2, "pressure inside"), at(2, "pressure inside") + .4))
        D.text(cv, "air flows in", 1440, 532, 36, D.TEAL, k * ramp(t, at(2, "air flows in"), at(2, "air flows in") + .4))
        D.text(cv, "The walls move the lungs.", 1440, 640, 30, D.AMBER, a * ramp(t, notpull, notpull + .5))
        D.source(cv, OS, a)
        D.chip(cv, "ESTABLISHED", a)

    def d2a(t, I, fx):
        I["diaphragm"]["glow"] = 0.25 * F.breath(t) * ramp(t, dia_w, dia_w + 1)
        I["intercostal"]["glow"] = 0.35 * ramp(t, ribs_w, ribs_w + .6)
        fx["points"] += flow(F, B_air, t, 60, speed=0.28, alpha=0.9 * ramp(t, press, press + 1) * max(0, math.sin(TAU * t / 4.2)))

    B_air = B.extra["airpath"][0][4::8]
    shot(at(2) - 0.4, dict(at=TOR, d=90, az=-4, el=2, turn=16, push=0.08, moves=[(ribs_w - 0.3, dict(at=L["rib_lat"] * [0.5, 0.5, 1], d=68, az=-34)), (press - 0.3, dict(at=TOR, d=94, az=6)), (notpull - 0.2, dict(d=76, az=22, el=12))]),
         look(skin=("g", 0.45), ribs=("g", 0.55), sternum=("g", 0.4), cartilage=("g", 0.4), spine=("g", 0.5), intercostal=0.42,
              lungs=("g", 1.0), diaphragm=1, tracheo=1), o2a, d2a)

    def o2b(cv, t, cam, a):
        lab(cv, cam, L["medulla"], 1330, 250, "Medulla", "keeps a steady breathing rhythm", a, t, at(2, "In the medulla"), D.AMBER)
        lab(cv, cam, B.cord_pts[5], 1360, 430, "Spinal cord", "", a, t, travel, D.AMBER)
        lab(cv, cam, B.extra["phrenic"][0][len(B.extra["phrenic"][0]) // 4], 420, 520, "Phrenic nerve", "leaves the spine in the neck\n(path drawn schematically)", a, t, phren, D.AMBER)
        lab(cv, cam, L["dome_r"], 430, 860, "Diaphragm", "", a, t, at(2, "all the way down"))
        D.source(cv, OS + "; sec. 13.4", a)

    def d2b(t, I, fx):
        I["medulla"]["glow"] = 0.5 + 0.5 * math.sin(TAU * t / 4.2)
        for n, when in (("cord", travel), ("phrenic", phren)):
            I[n]["pulse"] = ramp(t, when, when + .8)
            I[n]["glow"] = 0.18

    shot(orders - 0.4, dict(at=UPPER + [0, 0, 2], d=118, az=-22, turn=18, moves=[(travel - 0.3, dict(d=98, az=4)), (phren + 2.2, dict(at=TOR + [0, 0, 6], d=108, az=30))]),
         look(skin=("g", 0.55), chest=("g", 0.3), spine=("g", 0.45), lungs=("g", 0.45), diaphragm=1, stem=1, brain=("g", 0.5),
              cord=1, phrenic=1), o2b, d2b)

    # ================= p3: the rhythm continues under the hold
    hold3 = at(3, "when you hold")
    carry = at(3, "carry on")
    door = at(3, "holding a door")
    supp = at(3, "suppressing")
    F.hold.append((hold3 + 1.0, fin(3, 0.3)))

    def o3(cv, t, cam, a):
        x, y, w_ = 110, 560, 760
        D.panel(cv, 70, 420, 840, 460, a)
        D.text(cv, "RHYTHM IN THE BRAINSTEM", x, y - 80, 22, D.AMBER, a, "m")
        curve(cv, x, y - 60, w_, 90, lambda u: 0.5 + 0.45 * math.sin(TAU * (u * 5 - t * 0.25)), D.AMBER, a, 1)
        D.text(cv, "AIR MOVING", x, y + 120, 22, D.TEAL, a, "m")
        stopx = ramp(t, hold3, hold3 + 2.5)
        curve(cv, x, y + 150, w_, 90, lambda u: 0.5 + 0.45 * math.sin(TAU * (u * 5 - t * 0.25)) * (1 - stopx), D.TEAL, a, 1)
        D.text(cv, "Schematic", x, y + 290, 18, D.MUTED, a, "r")
        D.big(cv, ["Not switched off.", "Held back."], 110, 250, 54, a * ramp(t, carry, carry + .6))
        D.chip(cv, "EVIDENCE", a * ramp(t, carry - 2, carry - 1))
        D.source(cv, P13 + ": “the central respiratory rhythm appears to continue”", a)

    def d3(t, I, fx):
        I["medulla"]["glow"] = 0.5 + 0.5 * math.sin(TAU * t / 4.2)
        I["phrenic"]["pulse"] = 1.0
        I["phrenic"]["glow"] = 0.15
        I["diaphragm"]["glow"] = 0.18 * ramp(t, supp, supp + 1)

    shot(at(3) - 0.4, dict(at=TOR + [0, 0, 4], d=104, az=26, shift=(0.46, 0), turn=-18, moves=[(door - 0.4, dict(d=82, az=6, el=10)), (supp, dict(d=96, az=-20))]),
         look(skin=("g", 0.6), chest=("g", 0.35), spine=("g", 0.4), lungs=("g", 0.8), diaphragm=1, stem=1, phrenic=1, cord=1), o3, d3)

    # ================= p4: two gases, carotid bodies
    cells = at(4, "Your cells")
    o2f = at(4, "oxygen falls")
    hion = at(4, "hydrogen ions")
    two = at(4, "Two sets of sensors")
    carot = at(4, "carotid bodies")
    lowox = at(4, "When oxygen gets")
    F.hold.append((cells, fin(5, 0)))
    lc = np.array([L["lung_r"], L["lung_l"]])

    def o4a(cv, t, cam, a):
        x, y, w_, h = 130, 330, 660, 340
        axes(cv, x, y, w_, h, "While the breath is held", a)
        p = ramp(t, at(4, "keep taking oxygen"), hion)
        curve(cv, x, y, w_, h, lambda u: 0.88 - 0.62 * u ** 1.15, D.RED, a, p)
        curve(cv, x, y, w_, h, lambda u: 0.22 + 0.5 * u ** 0.75, D.AMBER, a, p)
        D.text(cv, "oxygen", x + 12, y + 28, 26, D.RED, a * p)
        D.text(cv, "carbon dioxide", x + 12, y + h - 24, 26, D.AMBER, a * p)
        k = a * ramp(t, hion, hion + .5)
        D.big(cv, ["CO₂ + H₂O  ⇌  H⁺ + HCO₃⁻"], 130, 850, 40, k, D.INK, "m")
        D.text(cv, "more CO₂  →  more H⁺  →  slightly more acidic", 130, 902, 28, D.AMBER, k, "r")
        D.source(cv, OS, a)
        D.chip(cv, "ESTABLISHED", a)

    def d4a(t, I, fx):
        k = ramp(t, o2f - 2, o2f + 8)
        for i, c in enumerate(lc):
            fx["points"] += cloud(c, np.array([4.5, 4, 8]), int(70 * (1 - 0.7 * k)) + 1, t, (1.0, 0.3, 0.25), 0.8, 0.8, 3 + i)
            fx["points"] += cloud(c, np.array([4.5, 4, 8]), int(10 + 70 * k), t, (1.0, 0.7, 0.2), 0.8, 0.8, 9 + i)

    shot(at(4) - 0.4, dict(at=TOR + [0, 0, 5], d=88, az=-10, shift=(0.44, 0), moves=[(o2f - 0.3, dict(d=70, az=12)), (hion, dict(d=84, az=-26))]),
         look(skin=("g", 0.35), chest=("g", 0.25), lungs=("g", 1.1), diaphragm=("g", 1.0), tracheo=("g", 0.8), heart=1, vessels=1), o4a, d4a)

    bif = L["bif_r"]
    cm = B.v("carotid_r")
    car = cm[np.abs(cm[:, 2] - (bif[2] - 4)) < 0.7].mean(0)

    def o4b(cv, t, cam, a):
        lab(cv, cam, bif + [0, 0.5, 0.2], 520, 300, "Carotid body", "where the common carotid splits\n(marker, enlarged)", a, t, carot, D.AMBER)
        lab(cv, cam, car, 520, 640, "Common carotid artery", "", a, t, at(4, "common carotid"), D.RED)
        lab(cv, cam, L["bif_l"] + [0, 0.5, 0.2], 1400, 300, "One on each side", "", a, t, at(4, "tiny clusters"), D.AMBER)
        D.big(cv, ["Senses in arterial blood:", "oxygen  ·  carbon dioxide  ·  acidity"], 110, 880, 36, a * ramp(t, at(4, "main sensors"), at(4, "main sensors") + .6))
        D.source(cv, "Iturriaga, Alcayaga & Chapleau, Physiological Reviews 2021", a)

    def d4b(t, I, fx):
        k = ramp(t, lowox, lowox + .8)
        I["cbody"]["glow"] = 0.5 + 0.5 * k * (0.6 + 0.4 * math.sin(t * 6))
        for s in "rl":
            b = L["bif_" + s]
            path = np.array([b + [0, 0.5, 0.2], b * [0.6, 1, 1] + [0, 1.4, 2.5], L["medulla"]])
            fine = np.array([path[0] + (path[1] - path[0]) * u for u in np.linspace(0, 1, 12)] + [path[1] + (path[2] - path[1]) * u for u in np.linspace(0, 1, 12)])
            fx["points"] += flow(F, fine, t, 14 + int(30 * k), (1.0, 0.72, 0.2), 0.45, 0.4 + 0.5 * k, 0.95 * ramp(t, carot + 1, carot + 2))

    shot(two - 0.5, dict(at=(bif + L["bif_l"]) / 2 + [0, 0, 1], d=44, az=-16, el=2, turn=20, moves=[(carot - 0.3, dict(d=34, az=-4)), (lowox - 0.3, dict(at=(bif + L["medulla"]) / 2, d=54, az=28))]),
         look(skin=("g", 0.5), spine=("g", 0.5), carotids=1, cbody=1, stem=1, tracheo=("g", 0.8), skull=("g", 0.35)), o4b, d4b)

    # ================= p5: central chemoreceptors
    rtn = at(5, "retrotrapezoid")
    rats = at(5, "rats and mice")
    drive = at(5, "powerful drive")

    def o5(cv, t, cam, a):
        lab(cv, cam, L["medulla"] + [2, 0, -1], 1420, 700, "Medulla", "", a, t, at(5, "medulla"))
        lab(cv, cam, L["pons"], 1420, 320, "Pons", "", a, t, at(5) + 1.5)
        lab(cv, cam, L["cerebellum"] + [2, 3, 0], 1500, 500, "Cerebellum", "", a, t, at(5) + 2.0)
        lab(cv, cam, L["med_front"] + [-0.6, 0.1, 0.4], 420, 560, "CO₂ / acid sensing cells", "near the lower surface\n(positions schematic)", a, t, at(5, "sit nerve cells"), D.AMBER)
        D.big(cv, ["Retrotrapezoid nucleus"], 110, 260, 48, a * ramp(t, rtn, rtn + .5), D.AMBER)
        D.text(cv, "much of the detail comes from rats and mice", 110, 310, 28, D.MUTED, a * ramp(t, rats, rats + .5), "r")
        D.big(cv, ["Rising CO₂ → a powerful drive to breathe"], 110, 930, 38, a * ramp(t, drive - 1, drive - .4))
        D.source(cv, "Guyenet, Stornetta & Souza, Trends in Neurosciences 2019", a)
        D.chip(cv, "ESTABLISHED", a * ramp(t, drive - 1, drive))

    def d5(t, I, fx):
        I["chemo"]["glow"] = 0.45 + 0.55 * math.sin(t * (2.5 + 3 * ramp(t, drive - 2, drive))) ** 2
        fx["points"] += cloud(L["med_front"] + [0, -1.2, 0], np.array([2.2, 1.2, 2.2]), int(20 + 60 * ramp(t, at(5), drive)), t, (1.0, 0.7, 0.2), 0.16, 0.8, 5)

    shot(at(5) - 0.5, dict(at=L["pons"] * [0, 1, 1] + [0, 0, -1], d=27, az=-34, el=-4, turn=30, moves=[(rtn - 0.3, dict(d=21, az=-10)), (drive - 1.5, dict(d=33, az=24))]),
         look(stem=("h", 1, 0.0), cerebellum=1, chemo=1, spine=("g", 0.25), skull=("g", 0.25)), o5, d5)

    # ================= p6: easy phase, struggle phase, breakpoint
    easy = at(6, "First comes")
    jerks = at(6, "begin to contract")
    ibm = at(6, "involuntary breathing movements")
    phys = at(6, "physiological breakpoint")
    strug = at(6, "What follows")
    again = at(6, "again and again")
    give = at(6, "you give in")
    F.hold.append((at(6), give + 0.3))
    F.twitch += [jerks + 0.8, jerks + 2.6, phys - 0.3]
    x = again
    gap = 1.9
    while x < give - 0.4:
        F.twitch.append(x)
        x += gap
        gap = max(0.65, gap * 0.88)

    def o6(cv, t, cam, a):
        x0, x1, y = 130, 1790, 930
        D.panel(cv, 80, 790, 1760, 230, a)
        D.text(cv, "ONE MAXIMAL BREATH HOLD  (schematic, not to scale)", x0, 835, 20, D.MUTED, a, "m")
        cur = np.interp(t, [easy, jerks, strug, give, give + 1], [0.0, 0.42, 0.52, 0.97, 1.0])
        D.line(cv, [(x0, y), (x1, y)], (60, 76, 92), a, 10)
        D.line(cv, [(x0, y), (x0 + (x1 - x0) * min(cur, 0.42), y)], D.TEAL, a, 10)
        if cur > 0.42:
            D.line(cv, [(x0 + (x1 - x0) * 0.42, y), (x0 + (x1 - x0) * cur, y)], D.AMBER, a, 10)
        for i, s in enumerate(F.twitch):
            if jerks <= s <= min(t, give):
                px = x0 + (x1 - x0) * float(np.interp(s, [easy, jerks, strug, give], [0.0, 0.42, 0.52, 0.97]))
                D.line(cv, [(px, y - 30), (px, y + 8)], D.INK, a, 3)
        D.text(cv, "easy phase", x0, y + 58, 30, D.TEAL, a * ramp(t, easy, easy + .5))
        px = x0 + (x1 - x0) * 0.42
        D.text(cv, "first involuntary movement", px, y - 48, 26, D.AMBER, a * ramp(t, ibm, ibm + .5), "b", "c")
        D.text(cv, "“physiological breakpoint”", px, y + 58, 26, D.INK, a * ramp(t, phys, phys + .5), "b", "c")
        D.text(cv, "struggle phase", x0 + (x1 - x0) * 0.72, y + 58, 30, D.AMBER, a * ramp(t, strug, strug + .5), "b", "c")
        D.text(cv, "breakpoint", x1, y - 48, 34, D.INK, a * ramp(t, give, give + .3), "b", "r")
        lab(cv, cam, L["dome_l"], 1420, 450, "Diaphragm", "jerks against a closed airway", a, t, jerks, D.AMBER)
        D.source(cv, "Misic et al., Sensors 2023; McCulloch et al., Frontiers in Physiology 2021", a, 72, 775)
        D.chip(cv, "ESTABLISHED", a)

    def d6(t, I, fx):
        I["diaphragm"]["glow"] = 0.8 * F.jerk(t)
        I["intercostal"]["glow"] = 0.5 * F.jerk(t)

    shot(at(6) - 0.4, dict(at=TOR + [0, 0, -7], d=96, az=6, el=3, turn=-14, moves=[(jerks - 0.4, dict(d=74, az=-18)), (strug - 0.3, dict(d=92, az=24)), (again, dict(d=66, az=4, el=8))]),
         look(skin=("g", 0.55), chest=("g", 0.45), spine=("g", 0.4), intercostal=0.3, lungs=("g", 0.9), diaphragm=1, tracheo=("g", 0.7), heart=("g", .6)), o6, d6)

    # ================= p7: what moves the breakpoint
    big_b = at(7, "A bigger breath")
    ox_b = at(7, "extra oxygen")
    co_b = at(7, "less carbon dioxide")
    met = at(7, "faster metabolism")
    story = at(7, "simple story")
    exc = at(7, "Except that")
    F.hold.append((at(7), fin(7)))

    def o7(cv, t, cam, a):
        D.text(cv, "WHAT CHANGES HOW LONG YOU LAST", 100, 215, 24, D.TEAL, a, "m")
        rows = (("Bigger breath in first", "longer", D.GREEN, big_b), ("Extra oxygen beforehand", "longer", D.GREEN, ox_b),
                ("Less carbon dioxide to start", "longer", D.GREEN, co_b), ("Faster metabolism", "shorter", D.RED, met))
        for i, (s, r, c, when) in enumerate(rows):
            k = a * ramp(t, when, when + .45)
            y = 260 + i * 120
            D.panel(cv, 90, y, 900, 96, k)
            D.text(cv, s, 126, y + 61, 36, D.INK, k)
            D.text(cv, r, 950, y + 61, 36, c, k, "b", "r")
        D.big(cv, ["Gases drift. Sensors notice.", "A threshold breaks you?"], 110, 830, 40, a * ramp(t, story, story + .6))
        D.big(cv, ["One experiment does not fit."], 110, 970, 40, a * ramp(t, exc, exc + .4), D.AMBER)
        D.source(cv, P13, a)
        D.chip(cv, "ESTABLISHED", a)

    shot(at(7) - 0.4, dict(at=TOR + [0, 0, 2], d=92, az=-24, shift=(0.5, 0), turn=16, moves=[(ox_b - 0.3, dict(d=76, az=-6)), (met - 0.3, dict(d=98, az=14)), (exc - 0.3, dict(d=80, az=34))]),
         look(skin=("g", 0.65), chest=("g", 0.5), lungs=("g", 1.2), diaphragm=1, tracheo=1, heart=1, vessels=1, carotids=1, cbody=1), o7)

    # ================= p8: the bag
    y1908 = at(8, "nineteen oh eight")
    bag = at(8, "in and out")
    used = at(8, "used air")
    fow = at(8, "Fowler")
    relief = at(8, "Just moving the chest")
    think = at(8, "Think about")
    report = at(8, "Something is reporting")
    F.hold.append((at(8), bag + 0.2))
    F.hold.append((think + 4.0, report))
    bagc = L["bag"]
    HEADC = (L["mouth"] + bagc) / 2 + [0, 4, -1]
    air8 = np.vstack([B.extra["tube"][0][::14][::-1], B.extra["airpath"][0][4::8]])

    def o8(cv, t, cam, a):
        D.text(cv, "1908", 1600, 230, 96, D.INK, a * win(t, y1908, fow, .4, .4), "b", "c")
        D.text(cv, "repeated by Fowler, about half a century later", 110, 190, 28, D.INK, a * ramp(t, fow, fow + .6), "r")
        lab(cv, cam, bagc + [0, -3, -3], 420, 800, "Small closed bag", "used air only", a, t, bag, D.TEAL)
        lab(cv, cam, L["lung_r"] + [0, 0, 3], 1520, 760, "Lungs move", "again", a, t, relief)
        k = a * ramp(t, used + 1, used + 1.6)
        D.text(cv, "no fresh O₂", 110, 260, 44, D.RED, k)
        D.text(cv, "nowhere to put CO₂", 110, 320, 44, D.AMBER, k)
        D.text(cv, "…yet relief.", 110, 400, 56, D.INK, a * ramp(t, relief, relief + .5))
        D.source(cv, BZ, a)
        D.chip(cv, "HISTORICAL", a)

    def d8(t, I, fx):
        k = ramp(t, bag - .3, bag + .8)
        fx["points"] += flow(F, air8, t, 90, (0.55, 0.85, 1.0), 0.7, 0.22, 0.85 * k, reverse=math.sin(TAU * t / 4.2) < 0)

    shot(at(8) - 0.5, dict(at=HEADC, d=100, az=58, el=2, turn=14, moves=[(bag - 0.3, dict(at=(bagc + L["mouth"]) / 2, d=66, az=72)), (used, dict(at=HEADC, d=96, az=56)), (relief - 0.4, dict(at=mid("lung_r") + [0, -6, 4], d=80, az=44))]),
         look(skin=("g", 0.85), chest=("g", 0.2), spine=("g", 0.45), skull=("g", 0.4), lungs=("g", 1.2), diaphragm=1, tracheo=1, tube=("g", 1.6), bag=("g", 1.5)), o8, d8)

    def o8b(cv, t, cam, a):
        x, y, w_, h = 130, 300, 700, 380
        axes(cv, x, y, w_, h, "Rebreathing at the limit", a)
        p = ramp(t, think, report + 2)
        curve(cv, x, y, w_, h, lambda u: 0.85 - 0.6 * u, D.RED, a, p)
        curve(cv, x, y, w_, h, lambda u: 0.2 + 0.55 * u, D.AMBER, a, p)
        curve(cv, x, y, w_, h, lambda u: (0.1 + 0.75 * u / 0.55) if u < 0.55 else (0.25 + 0.6 * (u - 0.55) / 0.45), D.INK, a, p, 6)
        D.text(cv, "urge to breathe", x + 16, y + 30, 26, D.INK, a * p)
        D.text(cv, "O₂ keeps falling", x + w_ - 6, y + h - 30, 24, D.RED, a * p, "b", "r")
        D.text(cv, "CO₂ keeps rising", x + w_ - 6, y + 185, 24, D.AMBER, a * p, "b", "r")
        D.line(cv, [(x + w_ * 0.55, y + 20), (x + w_ * 0.55, y + h)], D.TEAL, a * p, 2)
        D.text(cv, "bag", x + w_ * 0.55 + 10, y + h - 8, 24, D.TEAL, a * p)
        D.big(cv, ["Lungs stretched?", "Chest moved?", "Order obeyed?"], 130, 850, 36, a * ramp(t, report, report + .6), D.TEAL)
        D.chip(cv, "HISTORICAL", a)

    shot(think - 0.4, dict(at=HEADC + [0, 3, -4], d=112, az=40, shift=(0.46, 0)),
         look(skin=("g", 0.75), spine=("g", 0.4), lungs=("g", 1.2), diaphragm=1, tracheo=1, tube=("g", 1.4), bag=("g", 1.3)), o8b, d8)

    # ================= p9: not one switch
    w9 = [at(9, "lung shrinkage"), at(9, "blood gases"), at(9, "carotid sensors")]
    suspect = at(9, "first suspect")

    def o9(cv, t, cam, a):
        D.text(cv, "NOT THE WHOLE ANSWER ON ITS OWN", 100, 240, 26, D.TEAL, a, "m")
        for i, (s, when) in enumerate(zip(("Lungs shrinking", "Blood gas levels", "Carotid sensors"), w9)):
            k = a * ramp(t, when, when + .4)
            y = 290 + i * 135
            D.panel(cv, 90, y, 760, 110, k)
            D.text(cv, s, 126, y + 68, 40, D.INK, k)
            D.text(cv, "matters, not enough", 815, y + 66, 26, D.AMBER, k, "r", "r")
        D.big(cv, ["First suspect:", "the diaphragm"], 110, 800, 52, a * ramp(t, suspect, suspect + .5), D.AMBER)
        D.source(cv, P13, a)
        D.chip(cv, "EVIDENCE", a)

    def d9(t, I, fx):
        I["diaphragm"]["glow"] = 0.7 * ramp(t, suspect, suspect + .8)
        I["cbody"]["glow"] = 0.6 * ramp(t, w9[2], w9[2] + .5)

    shot(at(9) - 0.4, dict(at=TOR + [0, 0, 3], d=100, az=20, shift=(0.44, 0), turn=-16),
         look(skin=("g", 0.7), chest=("g", 0.4), lungs=("g", 1.0), diaphragm=1, carotids=1, cbody=1, tracheo=("g", .7)), o9, d9)

    # ================= p10: the diaphragm hypothesis, curare
    camp = at(10, "A researcher named")
    cur = at(10, "with curare")
    mach = at(10, "A machine then")
    noh = at(10, "no air hunger")
    closed = at(10, "case was closed")
    F.hold.append((at(10), camp))
    F.twitch += [at(10, "keeps ordering") + 0.4, at(10, "keeps ordering") + 2.0]

    def o10(cv, t, cam, a):
        for i, (s, when) in enumerate((("Medulla: “contract”", at(10, "keeps ordering")), ("Muscle strains, no air moves", at(10, "keep it from")),
                                       ("Muscle sensors report upward", at(10, "Sensors in")), ("Urge to breathe", at(10, "becomes the")))):
            k = a * ramp(t, when, when + .4)
            y = 250 + i * 118
            D.panel(cv, 90, y, 660, 84, k)
            D.text(cv, s, 122, y + 54, 32, D.INK, k)
            if i < 3:
                D.arrow(cv, 420, y + 86, 420, y + 114, D.AMBER, k, 4)
        D.text(cv, "HYPOTHESIS: silence the muscle, silence the urge", 100, 760, 26, D.AMBER, a * ramp(t, at(10, "If that"), at(10, "If that") + .5), "m")
        D.source(cv, BZ, a)
        D.chip(cv, "DEBATED", a * ramp(t, at(10, "If that"), at(10, "If that") + 1))

    def d10(t, I, fx):
        I["phrenic"]["pulse"] = 1.0
        I["diaphragm"]["glow"] = 0.6 * F.jerk(t) + 0.2

    shot(at(10) - 0.4, dict(at=TOR + [0, 0, 2], d=94, az=-20, shift=(0.44, 0), moves=[(at(10, "Sensors in") - 0.3, dict(d=74, az=4, el=8))]),
         look(skin=("g", 0.55), chest=("g", 0.3), spine=("g", 0.35), lungs=("g", 0.6), diaphragm=1, stem=1, phrenic=1, cord=1), o10, d10)

    def o10b(cv, t, cam, a):
        D.big(cv, ["Curare"], 110, 260, 76, a * ramp(t, cur, cur + .4))
        D.text(cv, "blocks the signal from nerve to muscle", 110, 310, 30, D.MUTED, a * ramp(t, cur + .6, cur + 1.1), "r")
        D.text(cv, "Campbell and colleague: two volunteers,", 110, 420, 30, D.INK, a * ramp(t, camp + .8, camp + 1.4), "r")
        D.text(cv, "fully conscious, paralysed", 110, 462, 30, D.INK, a * ramp(t, camp + .8, camp + 1.4), "r")
        lab(cv, cam, L["mouth"], 1560, 250, "Ventilator", "breathes for him,\ncan be switched off", a, t, mach)
        lab(cv, cam, L["dome_l"], 1500, 800, "Muscle silenced", "", a, t, cur + 1.2, D.MUTED)
        k = a * ramp(t, noh, noh + .4)
        D.panel(cv, 90, 640, 720, 200, k)
        D.text(cv, "REPORTED", 124, 692, 22, D.TEAL, k, "m")
        D.text(cv, "no air hunger", 124, 760, 56, D.INK, k)
        D.text(cv, "but, on a repeat: impending loss of consciousness", 124, 810, 24, D.MUTED, a * ramp(t, at(10, "lose consciousness"), at(10, "lose consciousness") + .5), "r")
        D.big(cv, ["Case closed?"], 110, 960, 46, a * ramp(t, closed, closed + .4), D.AMBER)
        D.source(cv, BZ, a)
        D.chip(cv, "HISTORICAL", a)

    def d10b(t, I, fx):
        k = ramp(t, cur, cur + 2.0)
        for n in ("diaphragm", "intercostal"):
            c = np.array(I[n]["color"])
            I[n]["color"] = tuple(c * (1 - k) + np.array([0.34, 0.37, 0.42]) * k)
        I["phrenic"]["pulse"] = 1 - k
        fx["points"] += flow(F, air8, t, 60, (0.55, 0.85, 1.0), 0.6, 0.2, 0.7 * ramp(t, mach, mach + 1), reverse=math.sin(TAU * t / 4.2) < 0)

    shot(camp - 0.4, dict(at=UPPER + [0, 0, -2], d=122, az=34, shift=(0.22, 0), turn=-14, moves=[(mach - 0.3, dict(at=HEADC, d=92, az=50)), (noh - 0.6, dict(at=TOR, d=96, az=10))]),
         look(skin=("g", 0.7), chest=("g", 0.3), spine=("g", 0.35), intercostal=0.45, lungs=("g", 0.7), diaphragm=1, tracheo=("g", .8), tube=1, phrenic=1, stem=1), o10b, d10b)

    # ================= p11: nerve blocks
    phb = at(11, "both phrenic nerves")
    long_ = at(11, "for longer")
    vag = at(11, "Blocking both vagus")
    rev11 = at(11, "A review published")
    F.hold.append((phb, fin(11)))

    def cross(cv, cam, p, a):
        x, y = cam.project(p)
        D.line(cv, [(x - 22, y - 22), (x + 22, y + 22)], D.RED, a, 8)
        D.line(cv, [(x - 22, y + 22), (x + 22, y - 22)], D.RED, a, 8)

    ph, va = B.extra["phrenic"][0], B.extra["vagus"][0]
    ph_pts = [ph[int(len(ph) / 2 * (i + 0.62))] for i in (0, 1)]
    va_pts = [va[int(len(va) / 2 * (i + 0.2))] for i in (0, 1)]

    def o11(cv, t, cam, a):
        for p in ph_pts:
            cross(cv, cam, p, a * ramp(t, phb + 1, phb + 1.3))
        for p in va_pts:
            cross(cv, cam, p, a * ramp(t, vag + .6, vag + .9))
        lab(cv, cam, ph_pts[1], 1540, 640, "Phrenic nerves", "blocked: longer holds", a, t, phb, D.AMBER)
        lab(cv, cam, va_pts[1], 1540, 300, "Vagus nerves", "lungs ↔ brainstem\nblocked: similar effect", a, t, vag, D.TEAL)
        D.big(cv, ["Block the nerve,", "hold longer."], 100, 300, 60, a * ramp(t, long_, long_ + .5))
        D.text(cv, "2006 review: diaphragm signals may matter", 100, 500, 28, D.INK, a * ramp(t, rev11, rev11 + .5), "r")
        D.text(cv, "more than had been thought", 100, 540, 28, D.INK, a * ramp(t, rev11, rev11 + .5), "r")
        D.text(cv, "nerve paths drawn schematically", 100, 1010, 18, D.MUTED, a, "r")
        D.source(cv, P13, a)
        D.chip(cv, "EVIDENCE", a)

    def d11(t, I, fx):
        I["phrenic"]["pulse"] = 1 - ramp(t, phb + 1, phb + 1.6)
        I["vagus"]["pulse"] = 1 - ramp(t, vag + .6, vag + 1.2)
        I["phrenic"]["glow"] = I["vagus"]["glow"] = 0.15

    shot(at(11) - 0.4, dict(at=UPPER + [0, 0, -3], d=108, az=8, shift=(0.14, 0), turn=18, moves=[(vag - 0.3, dict(at=HEAD + [0, 0, -9], d=74, az=-14)), (rev11 - 0.3, dict(at=UPPER + [0, 0, -3], d=104, az=24))]),
         look(skin=("g", 0.45), spine=("g", 0.35), lungs=("g", 0.8), diaphragm=1, tracheo=("g", .8), stem=1, phrenic=1, vagus=1, cord=("g", .8)), o11, d11)

    # ================= p12: the counter experiment
    nine = at(12, "nineteen ninety three")
    still = at(12, "still felt severe")
    stopv = at(12, "ventilation was stopped")
    nochg = at(12, "did not change")
    sep = at(12, "A separate group")
    spin = at(12, "People whose spinal")
    F.hold.append((at(12), fin(12)))

    def o12(cv, t, cam, a):
        k = a * win(t, at(12), sep, .5, .5)
        D.text(cv, "1993  ·  Gandevia, Killian & McKenzie", 100, 230, 30, D.TEAL, k, "m")
        D.text(cv, "3 volunteers, conscious, totally paralysed", 100, 285, 34, D.INK, k, "r")
        D.text(cv, "Breathlessness: still severe", 100, 360, 50, D.AMBER, k * ramp(t, still, still + .4))
        kk = k * ramp(t, stopv, stopv + .5)
        D.panel(cv, 90, 420, 900, 330, kk)
        D.text(cv, "CO₂ in exhaled gas when breathlessness became “severe”", 124, 476, 25, D.INK, kk, "r")
        for i, (s, v) in enumerate((("ventilator stopped (“breath hold”)", 42), ("rebreathing", 46), ("rebreathing, CO₂ added", 52))):
            y = 535 + i * 62
            D.text(cv, s, 124, y, 24, D.MUTED, kk, "r")
            g = ramp(t, stopv + .5 + i * .5, stopv + 1.3 + i * .5)
            D.line(cv, [(560, y - 8), (560 + v * 6.2 * g, y - 8)], D.AMBER, kk, 20)
            D.text(cv, f"{v} mmHg", 580 + v * 6.2, y, 26, D.INK, kk * g, "m")
        D.text(cv, "Paralysis: hold not prolonged, limit not changed", 124, 718, 28, D.TEAL, kk * ramp(t, nochg - 1, nochg), "b")
        D.source(cv, "Gandevia et al., Journal of Physiology 1993 (abstract)", k)
        k2 = a * win(t, sep, spin, .5, .5)
        D.text(cv, "Banzett and colleagues", 100, 260, 34, D.TEAL, k2, "m")
        D.big(cv, ["4 physiologists,", "curare-like drug", "Air hunger: still there"], 100, 360, 52, k2)
        D.source(cv, BZ, max(k2, a * ramp(t, spin, spin + .4)))
        k3 = a * ramp(t, spin, spin + .5)
        D.big(cv, ["Spinal cord severed", "high in the neck:"], 100, 300, 52, k3)
        D.text(cv, "ventilated, yet CO₂ still brought air hunger", 100, 470, 32, D.AMBER, k3, "r")
        lab(cv, cam, B.cord_pts[2], 1560, 420, "High spinal injury", "no signals from the muscles below", a, t, spin, D.RED)
        D.chip(cv, "EVIDENCE", a)

    def d12(t, I, fx):
        for n in ("diaphragm", "intercostal"):
            I[n]["color"] = (0.34, 0.37, 0.42)
        I["medulla"]["glow"] = 0.6 + 0.4 * math.sin(t * 3)
        I["insula"]["glow"] = 0.8 * ramp(t, still, still + 1)
        fx["points"] += cloud(L["lung_r"], np.array([4, 4, 7]), 50, t, (1.0, 0.7, 0.2), 0.7, 0.8, 21)
        fx["points"] += cloud(L["lung_l"], np.array([4, 4, 7]), 40, t, (1.0, 0.7, 0.2), 0.7, 0.8, 22)

    shot(at(12) - 0.4, dict(at=UPPER + [0, 0, 1], d=124, az=-28, shift=(0.5, 0), turn=20, moves=[(still - 0.3, dict(at=HEAD, d=84, az=-40)), (stopv - 0.3, dict(at=TOR, d=100, az=-10)), (sep - 0.3, dict(at=UPPER, d=100, az=28)), (sep + 2.6, dict(at=TOR, d=78, az=52)), (sep + 5.4, dict(at=UPPER, d=108, az=6)), (spin - 0.3, dict(at=B.cord_pts[3], d=72, az=44))]),
         look(skin=("g", 0.7), chest=("g", 0.3), spine=("g", 0.5), lungs=("g", 0.8), diaphragm=1, intercostal=0.4, stem=1, cord=1, insula=1, brain=("g", 0.35)), o12, d12)

    # ================= p13: the collision
    a13 = at(13, "Some experiments")
    b13 = at(13, "Others say")
    small = at(13, "small studies")
    fair = at(13, "The fair reading")
    argued = at(13, "still argued")

    def o13(cv, t, cam, a):
        for x0, title, items_, c, when in ((90, "QUIETING THE DIAPHRAGM HELPS", ("curare: no air hunger reported", "phrenic block: longer holds"), D.AMBER, a13),
                                           (1150, "THE HUNGER REMAINS", ("total paralysis, 1993", "curare-like block, ventilated"), D.TEAL, b13)):
            k = a * ramp(t, when, when + .5)
            D.panel(cv, x0, 280, 680, 260, k, c)
            D.text(cv, title, x0 + 34, 340, 26, c, k, "m")
            for i, s in enumerate(items_):
                D.text(cv, s, x0 + 34, 420 + i * 60, 32, D.INK, k, "r")
        D.panel(cv, 560, 572, 800, 58, a * ramp(t, small, small + .5))
        D.text(cv, "small studies · a handful of volunteers · different methods", 960, 610, 28, D.MUTED, a * ramp(t, small, small + .5), "r", "c")
        D.text(cv, "Muscle signals are not required to feel air hunger.", 960, 870, 42, D.INK, a * ramp(t, fair + 1, fair + 1.6), "b", "c")
        D.text(cv, "Whether they help set the moment you break: still argued.", 960, 940, 34, D.AMBER, a * ramp(t, argued - 2, argued - 1.4), "b", "c")
        D.source(cv, P13 + "; " + BZ, a)
        D.chip(cv, "DEBATED", a)

    def d13(t, I, fx):
        I["diaphragm"]["glow"] = 0.3 + 0.3 * math.sin(t * 2.2)

    shot(at(13) - 0.4, dict(at=TOR + [0, 0, 1], d=100, az=0, el=8, turn=34, moves=[(b13 - 0.3, dict(d=82, az=40)), (fair - 0.3, dict(at=TOR + [0, 0, -3], d=108, az=-20, el=2))]),
         look(skin=("g", 0.4), chest=("g", 0.35), lungs=("g", 0.5), diaphragm=1, phrenic=1), o13, d13)

    # ================= p14: corollary discharge
    copy_ = at(14, "send a copy")
    cd = at(14, "corollary discharge")
    shout = at(14, "overhearing")
    down = at(14, "turned down")
    stretch = at(14, "actually stretch")
    vagus_ = at(14, "vagus nerve")
    bagx = at(14, "explain the bag")
    model = at(14, "still a model")
    F.hold.append((at(14), stretch - 0.2))
    F.hold.append((bagx + 3, fin(14)))
    med, ins = L["medulla"], L["insula_r"]
    thal = L["medulla"] + (ins - L["medulla"]) * 0.55 + np.array([2.0, 1.0, 1.0])
    up_path = np.array([med + (thal - med) * u for u in np.linspace(0, 1, 16)] + [thal + (ins - thal) * u for u in np.linspace(0, 1, 16)])

    def o14(cv, t, cam, a):
        lab(cv, cam, med, 1440, 800, "Medulla", "sends the order to breathe", a, t, at(14, "medulla sends"), D.AMBER)
        lab(cv, cam, ins, 1500, 330, "Cortex", "receives a copy", a, t, copy_, D.AMBER)
        D.big(cv, ["Corollary", "discharge"], 100, 260, 68, a * ramp(t, cd, cd + .4), D.AMBER)
        D.text(cv, "cortex overhearing the brainstem", 100, 420, 30, D.INK, a * ramp(t, shout, shout + .5), "r")
        D.source(cv, BZ, a)
        D.chip(cv, "LEADING MODEL", a)

    def d14(t, I, fx):
        loud = 1.0 - 0.75 * ramp(t, down + 2, stretch + 3)
        g = ramp(t, at(14, "medulla sends"), at(14, "medulla sends") + .5)
        I["medulla"]["glow"] = g * (0.5 + 0.5 * math.sin(t * 4) ** 2)
        I["cord"]["pulse"] = g
        I["insula"]["glow"] = ramp(t, copy_, copy_ + 1.5) * loud
        fx["points"] += flow(F, up_path, t, int(20 + 40 * loud), (1.0, 0.72, 0.2), 0.55, 0.45, loud * ramp(t, copy_, copy_ + .8))

    shot(at(14) - 0.4, dict(at=L["medulla"] + [0, 0, 1], d=52, az=-38, el=4, turn=24, moves=[(copy_ - 0.3, dict(d=66, az=-12)), (shout - 0.3, dict(d=56, az=26))]),
         look(skin=("g", 0.45), skull=("g", 0.25), brain=("g", 0.55), stem=1, insula=1, cord=1), o14, d14)

    def o14b(cv, t, cam, a):
        lab(cv, cam, L["lung_r"] + [-1, 0, 2], 360, 620, "Lungs stretch", "receptors inside respond", a, t, stretch)
        lab(cv, cam, va[len(va) // 4], 1500, 430, "Vagus nerve", "carries the signal up", a, t, vagus_)
        lab(cv, cam, ins, 1500, 250, "The copy is turned down", "appears to quiet the hunger", a, t, vagus_ + 2, D.AMBER)
        D.big(cv, ["Stale air,", "but real stretch."], 100, 280, 54, a * ramp(t, bagx, bagx + .5))
        D.text(cv, "A MODEL: paralysis studies, patients, animal work", 100, 960, 28, D.AMBER, a * ramp(t, model, model + .5), "m")
        D.source(cv, BZ, a)
        D.chip(cv, "LEADING MODEL", a)

    def d14b(t, I, fx):
        k = ramp(t, vagus_, vagus_ + .6)
        I["vagus"]["pulse"] = k
        I["vagus"]["glow"] = 0.3 * k
        I["insula"]["glow"] = 1.0 - 0.8 * ramp(t, vagus_ + 2, vagus_ + 4)
        I["lung_r"]["glow"] = I["lung_l"]["glow"] = 0.35 * F.breath(t) * ramp(t, stretch, stretch + .5)

    shot(down - 0.3, dict(at=UPPER + [0, 0, 1], d=122, az=-14, turn=18, moves=[(stretch - 0.3, dict(at=TOR + [0, 0, 4], d=92, az=4)), (bagx - 0.3, dict(at=UPPER, d=118, az=20))]),
         look(skin=("g", 0.55), spine=("g", 0.3), lungs=("g", 1.2), diaphragm=1, tracheo=("g", .7), stem=1, vagus=1, insula=1, brain=("g", 0.45)), o14b, d14b)

    # ================= p15: insula
    act = at(15, "insular cortex")
    fear = at(15, "fear and anxiety")
    fam = at(15, "same family")
    ignore = at(15, "hard to ignore")

    def o15(cv, t, cam, a):
        lab(cv, cam, L["insula_r"], 420, 560, "Insular cortex", "senses the state of your own body", a, t, act, D.AMBER)
        D.big(cv, ["Where it registers"], 100, 260, 56, a * ramp(t, at(15), at(15) + .6))
        D.text(cv, "plus regions linked to fear and anxiety", 100, 320, 30, D.MUTED, a * ramp(t, fear, fear + .5), "r")
        D.big(cv, ["pain  ·  thirst  ·  hunger  ·  air hunger"], 100, 940, 40, a * ramp(t, fam, fam + .5))
        D.big(cv, ["Built to be hard to ignore."], 100, 1000, 34, a * ramp(t, ignore - .6, ignore), D.AMBER)
        D.text(cv, "brain imaging", 1844, 1040, 18, D.MUTED, a, "r", "r")
        D.source(cv, BZ, a)
        D.chip(cv, "EVIDENCE", a)

    def d15(t, I, fx):
        I["insula"]["glow"] = ramp(t, act, act + .7) * (0.7 + 0.3 * math.sin(t * 3))

    shot(at(15) - 0.4, dict(at=(L["insula_r"] + L["insula_l"]) / 2 + [0, 0, 1], d=50, az=-64, el=8, turn=42, moves=[(fear - 0.3, dict(d=40, az=-30)), (fam, dict(d=62, az=-4))]),
         look(skin=("g", 0.3), brain=("g", 0.7), stem=("g", 0.8), insula=1), o15, d15)

    # ================= p16: diving response and spleen
    face = at(16, "cold water")
    slow = at(16, "slows the heart")
    narrow = at(16, "Blood vessels")
    hr = at(16, "heart rates as low")
    spl = at(16, "The spleen joins")
    third = at(16, "shrank by about")
    rec = at(16, "had recovered")
    F.hold.append((at(16) + 1.0, fin(16)))

    def rate(t):
        return 1.15 - 0.6 * ramp(t, slow, slow + 3)

    def o16(cv, t, cam, a):
        lab(cv, cam, L["heart"], 1600, 330, "Heart", "slowed by the vagus nerve", a, t, slow, D.RED)
        x, y, w_ = 100, 620, 720
        k = a * ramp(t, slow - 1, slow)
        D.panel(cv, 70, 470, 790, 300, k)
        D.text(cv, "HEART BEAT  (schematic)", x, 525, 22, D.RED, k, "m")

        def trace(u):
            s = t - (1 - u) * 6.0
            f = rate(s)
            ph = (s * f) % 1.0
            return 0.3 + 0.65 * math.exp(-((ph - 0.18) / 0.035) ** 2) - 0.18 * math.exp(-((ph - 0.25) / 0.03) ** 2)

        curve(cv, x, 560, w_, 140, trace, D.RED, k, 1, 3)
        D.text(cv, "trained divers: 20 to 30 beats a minute reported", x, 745, 26, D.INK, a * ramp(t, hr, hr + .5), "r")
        D.big(cv, ["The diving response"], 100, 260, 58, a * ramp(t, face - 1, face - .4))
        D.text(cv, "breath held, face in cold water", 100, 320, 30, D.TEAL, a * ramp(t, face, face + .4), "r")
        D.text(cv, "vessels narrow: oxygen-rich blood kept for vital organs", 100, 380, 28, D.INK, a * ramp(t, narrow, narrow + .5), "r")
        D.source(cv, "Patrician et al., Frontiers in Physiology 2021", a)
        D.chip(cv, "ESTABLISHED", a)

    def d16(t, I, fx):
        fx["beat"] = 1.15 if t < slow else 0.62
        I["heart"]["glow"] = 0.25 * math.exp(-((((t * fx["beat"]) % 1) - 0.18) / 0.1) ** 2)

    shot(at(16) - 0.4, dict(at=TOR + [0, 0, 7], d=80, az=12, shift=(0.3, 0), turn=-14, moves=[(slow - 0.3, dict(at=mid("heart") + [0, 0, 2], d=62, az=-6)), (narrow - 0.3, dict(at=TOR + [0, 0, 10], d=104, az=26))]),
         look(skin=("g", 0.6), chest=("g", 0.25), lungs=("g", 0.5), diaphragm=("g", 1.2), heart=1, vessels=1, carotids=1, tracheo=("g", .5)), o16, d16)

    def o16b(cv, t, cam, a):
        lab(cv, cam, L["spleen"], 1500, 420, "Spleen", "stores red blood cells", a, t, spl, D.VIOLET)
        D.big(cv, ["The spleen joins in"], 100, 260, 58, a)
        k = a * ramp(t, third - 2, third - 1.4)
        D.panel(cv, 80, 360, 820, 380, k)
        D.text(cv, "MEAN SPLEEN VOLUME (18 volunteers, normal breathing first)", 116, 414, 21, D.TEAL, k, "m")
        for i, (s, v, when) in enumerate((("before", 197, third - 1.4), ("during holds", 131, third), ("5 min after", 197, rec))):
            y = 490 + i * 80
            g = ramp(t, when, when + .7)
            D.text(cv, s, 116, y, 28, D.INK, k, "r")
            D.line(cv, [(340, y - 9), (340 + v * 1.8 * g, y - 9)], D.VIOLET, k * g, 30)
            if i < 2:
                D.text(cv, f"{v} mL", 360 + v * 1.8, y, 28, D.INK, k * g, "m")
            else:
                D.text(cv, "back to normal", 362 + v * 1.8, y, 24, D.MUTED, k * g, "r")
        D.text(cv, "about one third smaller during the holds", 116, 712, 28, D.AMBER, k * ramp(t, third, third + .5), "b")
        D.source(cv, "Pernett et al., European Journal of Applied Physiology 2023", a)
        D.chip(cv, "EVIDENCE", a)

    def d16b(t, I, fx):
        k = ramp(t, at(16, "squeezes"), at(16, "squeezes") + 3) * (1 - ramp(t, rec, rec + 2.5))
        fx["spleen"] = k * 2.4
        I["spleen"]["glow"] = 0.25 + 0.4 * k
        fx["points"] += cloud(L["spleen"] + [-1.5, -1, 2], np.array([4, 3, 5]), int(70 * k) + 1, t, (1.0, 0.3, 0.3), 0.55, 0.8, 31)

    shot(spl - 0.4, dict(at=L["spleen"] + [-3, 0, 1], d=52, az=52, el=4, shift=(0.3, 0), turn=20),
         look(skin=("g", 0.4), chest=("g", 0.5), spine=("g", 0.4), lungs=("g", 0.4), diaphragm=("g", 1.0), spleen=1, heart=("g", .6)), o16b, d16b)

    # ================= p17: danger
    hyp = at(17, "breathe hard and fast")
    late = at(17, "rings late")
    fall = at(17, "Oxygen can fall")
    ny = at(17, "Health officials")
    sixteen = at(17, "Among sixteen")
    four = at(17, "four people died")
    age = at(17, "All four")
    never = at(17, "So never")
    F.hold.append((hyp + 3, ny))

    def o17(cv, t, cam, a):
        x, y, w_, h = 130, 300, 760, 420
        axes(cv, x, y, w_, h, "Hyperventilation delays the alarm", a)
        ty, by = y + h * 0.30, y + h * 0.80
        D.line(cv, [(x, ty), (x + w_, ty)], D.AMBER, a * 0.7, 2)
        D.text(cv, "CO₂ alarm level", x + w_ * 0.5, ty - 12, 22, D.AMBER, a, "r", "c")
        D.line(cv, [(x, by), (x + w_, by)], D.RED, a * 0.7, 2)
        D.text(cv, "blackout: too little O₂", x + w_ * 0.45, by - 10, 22, D.RED, a, "r", "c")
        p = ramp(t, at(17, "what makes you"), hyp)
        curve(cv, x, y, w_, h, lambda u: 0.45 + 0.6 * u, D.MUTED, a * (1 - 0.5 * ramp(t, hyp, hyp + 1)), p, 3)
        p2 = ramp(t, hyp, late + 1.5)
        curve(cv, x, y, w_, h, lambda u: 0.14 + 0.62 * u, D.AMBER, a, p2, 6)
        curve(cv, x, y, w_, h, lambda u: 0.86 - 0.80 * u, D.RED, a, ramp(t, late, fall + 2.5), 6)
        D.text(cv, "CO₂ after hyperventilating", x + 14, y + h * 0.93 - 8, 22, D.AMBER, a * p2, "r")
        D.text(cv, "O₂", x + 14, y + 52, 28, D.RED, a * ramp(t, late, late + .5))
        k = a * ramp(t, fall, fall + .5)
        D.panel(cv, 1140, 320, 620, 240, k)
        D.text(cv, "CO₂, normal start", x + w_ * 0.74, y + h * 0.04, 22, D.MUTED, a * p, "r", "r")
        D.big(cv, ["No warning."], 1180, 420, 76, k, D.RED)
        D.text(cv, "Oxygen can run too low before", 1180, 480, 30, D.INK, k, "r")
        D.text(cv, "you feel you must come up.", 1180, 520, 30, D.INK, k, "r")
        D.source(cv, "Boyd et al., MMWR 2015; Pernett et al. 2023", a)
        D.chip(cv, "SAFETY", a)

    def d17(t, I, fx):
        I["medulla"]["glow"] = 0.25

    shot(at(17) - 0.4, dict(at=UPPER + [0, 0, 2], d=118, az=-32, shift=(0.62, 0), turn=20, moves=[(late - 0.3, dict(at=HEAD, d=70, az=-12)), (fall + 0.5, dict(at=UPPER, d=130, az=8))]),
         look(skin=("g", 0.8), lungs=("g", 0.8), diaphragm=("g", 1.0), stem=1, brain=("g", 0.6)), o17, d17)

    def person(cv, x, y, c, a):
        cv.drawCircle(x, y, 17, D.paint(c, a))
        D.line(cv, [(x, y + 32), (x, y + 74)], c, a, 30)

    def o17b(cv, t, cam, a):
        k = a * win(t, ny, never, .5, .5)
        D.text(cv, "NEW YORK STATE, 1988 to 2011", 960, 230, 30, D.TEAL, k, "m", "c")
        D.text(cv, "drownings and near drownings linked to dangerous breath holding", 960, 280, 28, D.INK, k, "r", "c")
        for i in range(16):
            x, y = 610 + (i % 8) * 100, 390 + (i // 8) * 150
            red = i < 4 and t > four
            person(cv, x, y, D.RED if red else D.MUTED, k * ramp(t, sixteen + i * 0.08, sixteen + i * 0.08 + .3))
        D.text(cv, "16 cases  ·  4 deaths", 960, 730, 48, D.INK, k * ramp(t, four, four + .4), "b", "c")
        D.text(cv, "all four: aged 17 to 22  ·  advanced or expert swimmers  ·  deliberately hyperventilated", 960, 800, 30, D.AMBER,
               k * ramp(t, age, age + .6), "r", "c")
        D.source(cv, "Boyd, Levy, McProud et al., MMWR 64(19), 2015 (CDC)", k)
        k2 = a * ramp(t, never, never + .4)
        for i, (s, when) in enumerate((("Never hyperventilate before going under.", never), ("Never hold your breath alone in water.", at(17, "never hold")),
                                       ("Never make it a competition.", at(17, "never make")))):
            kk = a * ramp(t, when, when + .35)
            D.panel(cv, 440, 320 + i * 150, 1040, 110, kk, D.RED)
            D.text(cv, s, 960, 390 + i * 150, 42, D.INK, kk, "b", "c")
        D.chip(cv, "SAFETY", a)

    shot(ny - 0.4, dict(at=TOR + [0, 0, 10], d=190, az=0, turn=26, moves=[(four - 0.3, dict(d=150, az=28)), (never - 0.3, dict(d=115, az=-20))]),
         look(skin=("g", 0.3), lungs=("g", 0.35), diaphragm=("g", 0.4)), o17b)

    # ================= p18: what we know
    est = at(18, "Some things")
    facts = [at(18, "Your brainstem"), at(18, "Carbon dioxide and"), at(18, "Stretching the lungs"), at(18, "The feeling can")]
    opn = at(18, "Other things")
    opens = [at(18, "How much"), at(18, "How the signals"), at(18, "And why")]
    nosim = at(18, "There is")
    last = at(18, "The next time")
    jolt = at(18, "first jolt")
    F.hold.append((last + 1.0, at(18, "asking to be")))
    F.twitch += [jolt, jolt + 1.7, jolt + 3.0]

    def o18(cv, t, cam, a):
        k0 = a * (1 - ramp(t, last - .6, last))
        D.text(cv, "ESTABLISHED", 100, 230, 28, D.GREEN, k0 * ramp(t, est, est + .4), "m")
        for i, (s, when) in enumerate(zip(("The brainstem keeps generating the urge", "CO₂ and O₂ are sensed and change how long you last",
                                           "Stretching the lungs relieves, even without fresh air", "The feeling survives total paralysis"), facts)):
            D.text(cv, s, 100, 295 + i * 58, 32, D.INK, k0 * ramp(t, when, when + .4), "r")
        D.text(cv, "OPEN", 100, 610, 28, D.AMBER, k0 * ramp(t, opn, opn + .4), "m")
        for i, (s, when) in enumerate(zip(("How much the straining diaphragm contributes", "How the signals are added together",
                                           "Why the break comes at that particular second"), opens)):
            D.text(cv, s, 100, 675 + i * 58, 32, D.INK, k0 * ramp(t, when, when + .4), "r")
        D.text(cv, "“At present there is no simple explanation for the breakpoint…”", 100, 930, 30, D.MUTED, k0 * ramp(t, nosim, nosim + .5), "r")
        D.source(cv, P13, k0 * ramp(t, nosim, nosim + .5))

    def d18(t, I, fx):
        I["diaphragm"]["glow"] = 0.9 * F.jerk(t)
        I["phrenic"]["pulse"] = 1.0
        I["medulla"]["glow"] = 0.4 + 0.4 * math.sin(TAU * t / 4.2)

    shot(at(18) - 0.4, dict(at=TOR + [0, 0, 6], d=108, az=30, shift=(0.55, 0), turn=-22, moves=[(opn - 0.3, dict(d=90, az=2, el=8)), (nosim - 0.3, dict(d=120, az=-24))]),
         look(**TORSO, stem=1, phrenic=1), o18, d18)

    def o18b(cv, t, cam, a):
        lab(cv, cam, L["dome_r"], 360, 780, "The first jolt", "", a, t, jolt, D.AMBER)
        D.big(cv, ["A rhythm you never started."], 960, 940, 54, a * ramp(t, at(18, "a rhythm you"), at(18, "a rhythm you") + .6), D.INK, "b", "c")
        D.panel(cv, 830, 985, 260, 52, a * ramp(t, F.end - 4.5, F.end - 3.5))
        D.big(cv, ["Gray Matter"], 960, 1020, 34, a * ramp(t, F.end - 4.5, F.end - 3.5), D.TEAL, "m", "c")

    shot(last - 0.5, dict(at=TOR + [0, 0, -1], d=84, az=-12, turn=18, push=0.14),
         look(**TORSO, stem=1, phrenic=1), o18b, d18)
