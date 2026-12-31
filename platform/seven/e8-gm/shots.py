"""Timed direction for "The breath you can't hold": the same bathroom, mirror and person; this time we look into the chest.
state(t) sets the whole world."""
import json, math, os
from mathutils import Vector
import world as W
import chest as CH
from world import smooth, lerp, MIRROR_Y

HERE = os.path.dirname(os.path.abspath(__file__)); TL = json.load(open(os.path.join(HERE, "timing.json")))
FPS = 30; TOTAL = TL["total"]; C = TL["cues"]; NF = round(TOTAL * FPS)
B0, C0, D0, E0, F0, G0, H0 = [C[k] for k in "BCDEFGH"]
SHOT = [("A", 0.0, B0), ("B", B0, C0), ("C", C0, D0), ("D", D0, E0), ("E", E0, F0), ("F", F0, G0), ("G", G0, H0), ("H", H0, 1e9)]
def shot(t): return next(s for s in SHOT if s[1] <= t < s[2])
def layers(t): return ["full"]
eio = lambda a, b, x: smooth(a, b, x)
def drift(t, a=1.0): return Vector((math.sin(t * 1.3) * .10 + math.sin(t * 2.9) * .04, 0, math.sin(t * 1.7 + 1) * .08)) * a
FACE = ["skin", "hair", "brows", "eye", "cornea", "lashes", "shirt"]; BR = ["b_", "mus_", "sig", "vis"]
POVP = Vector((0, -1.8, -.2)); VE = Vector((W.EYE["L"].x, 2 * MIRROR_Y, 0))
ANCH = {}

def reset():
    W.show(FACE, True, True); W.show(BR, False); W.show(["c_"], False); W.show(["brush", "cup", "shelf"], True)
    for m in ("skin", "hair"): W.setv(m, "edge", 60)
    W.setv("skin", "scan", 0); W.setv("skin", "rim", .9); W.setv("eye", "lift", 0); W.setv("shirt", "fade", 0); W.setv("stem", "beat", 0)
    for m in ("cortexL", "cortexR", "cereb", "stem", "nerve", "coll"): W.setv(m, "glass", 0)
    for m in ("cortexL", "cortexR"): W.setv(m, "fef", 0); W.setv(m, "v1", 0); W.setv(m, "w", 0)
    for m in ("sig", "sig6"): W.setv(m, "on", 0); W.setv(m, "head", -1)
    W.setv("flow", "amount", 0)
    for m in W.MUS: W.setv(m, "hot", 0)
    for m in ("lung", "diaphragm", "airway"): W.setv(m, "hot", 0); W.setv(m, "glass", 0)
    for m in ("phrR", "phrL"): W.setv(m, "on", 0); W.setv(m, "head", -1)
    organs(0, 0)

def organs(breath, jerk):
    """breath 0..1 fills the lungs and lowers the diaphragm; jerk 0..1 is the involuntary tug"""
    k = 1 + .13 * breath + .035 * jerk
    for n in ("c_lungR", "c_lungL"): W.PS[(n, "scale")] = (k, k, 1 + .11 * breath + .03 * jerk); W.PS[(n, "location")] = tuple(CH.CEN[n])
    W.PS[("c_dia", "location")] = tuple(CH.CEN["c_dia"] + Vector((0, 0, -2.0 * breath - 2.6 * jerk)))
    W.PS[("c_ribs", "scale")] = (1 + .035 * breath + .012 * jerk,) * 2 + (1.0,)

def glass(t, k=1.0, neck=False):
    """the front of the body turns to glass and the organs show"""
    W.show(["c_"], True); W.show(["brush", "cup", "shelf"], False); W.show(["b_"], True); W.show(["mus_", "sig", "vis"], False); W.show(["lashes", "brows"], k < .85); W.show(["shirt"], k < .5)
    for m in ("skin", "hair"): W.setv(m, "edge", lerp(18, -40, k))
    W.setv("eye", "lift", .2 * k); W.setv("skin", "scan", 1 if 0 < k < 1 else 0); W.setv("shirt", "fade", smooth(0, .45, k)); W.setv("skin", "rim", lerp(.9, .42, k))
    for m in ("cortexL", "cortexR"): W.setv(m, "glass", .8)
    W.setv("cereb", "glass", .85)

def beat(t):
    """the brainstem's breathing rhythm: one pulse every 1.3 s, with a signal running down both phrenic nerves"""
    ph = (t % 1.3) / 1.3
    W.setv("stem", "beat", 1.6 * math.exp(-((ph - .08) / .09) ** 2))
    for m in ("phrR", "phrL"): W.setv(m, "on", 1); W.setv(m, "head", ph * 1.3)
    return ph

def mirror(t, lens, look_z):
    W.show(FACE, None, False); W.show(BR, False); W.show(["c_"], False); W.gaze(0, 0, 1.5)
    W.look(POVP + drift(t), Vector((0, 2 * MIRROR_Y, look_z)) + drift(t, .5), lens, 3.2, VE)

def orbit(tg, ang, dist, el, lens):
    a = math.radians(ang); d = Vector((math.sin(a) * math.cos(el), -math.cos(a) * math.cos(el), math.sin(el)))
    if tg.y + d.y * dist < -43:      # the mirror wall is at y = -46: stay in front of it and widen the lens to keep the framing
        near = (-43 - tg.y) / d.y; lens, dist = lens * near / dist, near
    W.look(tg + d * dist, tg, lens, 0)

def state(t, layer="full"):
    if not ANCH: ANCH.update(CH.ANC)
    n, a, b = shot(t); reset(); out = {"shutter": .5, "spp": 1.0}
    ch = CH.ANC["chest"]
    if n == "A":
        mirror(t, lerp(66, 84, eio(0, b, t)), lerp(-9, -6, eio(0, b, t)))
    elif n == "B":
        th = C["throat"]; k = eio(th - .35, th + .45, t); glass(t, k); W.setv("airway", "hot", eio(th - .1, th + .3, t))
        tg = Vector((0, 1.0, -8.0)); orbit(tg + drift(t), lerp(8, 34, eio(a, b, t)), lerp(44, 39, eio(a, b, t)), .04, lerp(38, 46, eio(a, b, t)))
    elif n == "C":
        glass(t, 1.0); beat(t - a)
        st = C["stem"]; k = eio(st + .35, b - .1, t)      # start beside the brainstem, then ride the nerve down to the chest
        tg = Vector((0, 5.5, -3.0)).lerp(Vector((0, ch.y, ch.z + 3.0)), k)
        orbit(tg + drift(t, .4), lerp(78, 26, k), lerp(36, 58, k), lerp(.16, .06, k), lerp(46, 34, k))
    elif n == "D":
        glass(t, 1.0); beat(t - C0); o2 = eio(C["o2"] - .2, C["o2"] + .3, t)
        W.setv("lung", "hot", .45 * (1 - .8 * o2) + .05 * math.sin(t * 6)); W.setv("rib", "glass", .9)
        k = eio(a, b, t); orbit(Vector((0, ch.y, ch.z + 3.0)) + drift(t), lerp(12, -18, k), lerp(56, 50, k), .08, lerp(33, 37, k))
    elif n == "E":
        glass(t, 1.0); beat(t - C0); j = 0.0
        for i in range(8):
            s = C["jerk"] + i * .52 - (.01 * i * i)
            if t >= s: j = max(j, math.exp(-((t - s - .09) / .085) ** 2) * min(1, .6 + .1 * i))
        organs(0, j); W.setv("diaphragm", "hot", .25 + .9 * j)
        k = eio(a, b, t); tg = Vector((0, ch.y, CH.CEN["c_dia"].z + 2.0)); orbit(tg + Vector((0, 0, -.6 * j)), lerp(-30, 6, k), lerp(46, 40, k), .10, 38)
        out["shutter"] = .7
    elif n == "F":
        glass(t, 1.0); g = C["give"]; br = eio(g, g + .75, t); organs(br * (1 - .55 * eio(g + 1.1, g + 1.9, t)), 0); W.setv("lung", "hot", .35 * br)
        k = eio(a, b, t); orbit(Vector((0, ch.y, ch.z + 2.0)) + drift(t), lerp(-16, 10, eio(a, b, t)), lerp(52, 56, br), .07, 34)
    elif n == "G":
        glass(t, 1.0); beat(t - a); W.setv("lung", "hot", .12); W.setv("diaphragm", "hot", .2)
        k = eio(a, b, t); tg = Vector((0, 4.0, -15.0)); orbit(tg + drift(t), lerp(46, -30, k), lerp(66, 62, k), .08, 29)
    else:
        breathe = .5 - .5 * math.cos((t - a) * 2.4); W.gaze(0, 0, 1.5)
        k = eio(a, TOTAL - .05, t); mirror(t, lerp(96, 66, k), lerp(-6, -9, k))
    return out
