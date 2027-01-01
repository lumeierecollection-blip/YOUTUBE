"""Timed direction: every camera move, eye movement and highlight, tied to the narration's word cues. state(t) sets the whole world."""
import json, math, os
from mathutils import Vector
import world as W
from world import smooth, lerp, EYE, MIRROR_Y, CLOCK, V1

HERE = os.path.dirname(os.path.abspath(__file__)); TL = json.load(open(os.path.join(HERE, "timing.json")))
FPS = 30; TOTAL = TL["total"]; C = TL["cues"]; NF = round(TOTAL * FPS)
B0, B20, C0, D0, E0, F0, G0, H0 = [C[k] for k in ("B", "B2", "C", "D", "E", "F", "G", "H")]
SHOT = [("A", 0.0, B0), ("B", B0, B20), ("B2", B20, C0), ("C", C0, D0), ("D", D0, E0), ("E", E0, F0), ("F", F0, G0), ("G", G0, H0), ("H", H0, 1e9)]
def shot(t): return next(s for s in SHOT if s[1] <= t < s[2])
def layers(t): return ["full"]
eio = lambda a, b, x: smooth(a, b, x)
def eout(a, b, x): q = min(1, max(0, (x - a) / (b - a))); return 1 - (1 - q) ** 3
def ein(a, b, x): q = min(1, max(0, (x - a) / (b - a))); return q ** 3

def drift(t, a=1.0): return Vector((math.sin(t * 1.3) * .10 + math.sin(t * 2.9) * .04, 0, math.sin(t * 1.7 + 1) * .08)) * a
FACE = ["skin", "hair", "brows", "eye", "cornea", "lashes", "shirt"]; BR = ["b_", "mus_", "sig", "vis"]
MAIN_LIGHTS = ["front", "key", "fill", "rim", "top", "ckl"]
def reset():
    W.show(FACE, True, True); W.show(BR, False); W.show(["patch", "cut_", "r_"], False); W.show(MAIN_LIGHTS, True)
    for m in ("skin", "hair"): W.setv(m, "edge", 60)
    W.setv("skin", "scan", 0); W.setv("skin", "rim", .9); W.setv("eye", "lift", 0); W.setv("shirt", "fade", 0)
    for m in ("cortexL", "cortexR", "cereb", "stem", "nerve", "coll"): W.setv(m, "glass", 0)
    for m in ("cortexL", "cortexR"): W.setv(m, "fef", 0); W.setv(m, "v1", 0); W.setv(m, "w", 0)
    for m in ("sig", "sig6", "ray"): W.setv(m, "on", 0); W.setv(m, "head", -1)
    W.setv("flow", "amount", 0); W.setv("fibre", "amount", 0); W.setv("fibre", "phase", 0)
    for m in W.MUS: W.setv(m, "hot", 0)
def glass(t, k=1.0):
    W.show(BR, True); W.show(["lashes", "brows"], k < .85)
    for m in ("skin", "hair"): W.setv(m, "edge", lerp(15.5, -13, k))
    W.setv("eye", "lift", .22 * k); W.setv("skin", "scan", 1 if 0 < k < 1 else 0); W.setv("shirt", "fade", smooth(.0, .45, k)); W.show(["shirt"], k < .5)
def pov(): W.show(FACE, None, False)
def patch(side, seen=True): W.show(["patch" + side], True, seen)

VE = lambda k: Vector((EYE[k].x, 2 * MIRROR_Y, 0))   # an eye's mirror image
POVP = Vector((0, -1.8, -.2)); CKT = CLOCK
def orbit(tg, an, el, R): return tg + Vector((math.sin(an) * math.cos(el), -math.cos(an) * math.cos(el), math.sin(el))) * R

def state(t, layer="full"):
    """returns dict(motion_blur=shutter)"""
    n, a, b = shot(t); u = (t - a); b = min(b, TOTAL); reset(); out = {"shutter": .5, "spp": 1.0}
    if n in ("A", "B", "B2", "H"): pov()
    W.gaze(0, 0, 1.5)
    if n == "A":
        m0 = C["disappear"] - .06
        if t >= m0:   # punch in to the eye that will do the test
            W.look(POVP + drift(t), VE("R") + Vector((0, 0, -.1)) + drift(t, .3), lerp(270, 325, eio(m0, b, t)), 4, VE("R"), roll=1.5); return out
        W.look(POVP + drift(t), Vector((0, 2 * MIRROR_Y, lerp(.1, -.9, eio(0, m0, t)))) + drift(t, .5), lerp(150, 114, eio(0, m0, t)), 3.2, VE("L"), roll=.5 * math.sin(t))
    elif n == "B":
        patch("L", False); k = eio(a, b, t); k2 = eio(C["closer"] - .1, b, t)
        W.look(POVP + Vector((lerp(2.6, -2.2, k), 0, lerp(.6, -.2, k))) + drift(t), Vector((lerp(0, -1.4, k2), 2 * MIRROR_Y, lerp(-1.0, -.2, k2))) + drift(t, .5), lerp(lerp(104, 128, k), 176, k2), 3.2, VE("R"))
    elif n == "B2":
        patch("L", False); v = C["vanish"]
        W.look(POVP + drift(t), VE("R") + Vector((0, 0, -.1)) + drift(t, .3), lerp(250, 345, eio(a, b, t)), 4, VE("R"), roll=lerp(-2, 1.5, eio(a, v, t)))
    elif n == "C":
        # the right eye cut open from above: lens, retina, the optic disc on the nose side, the optic nerve leaving it
        glass(t, eio(a, a + .7, t)); patch("L"); cutting = t >= a + .35
        W.setv("skin", "rim", lerp(.9, .22, eio(a, a + .6, t)))
        if cutting:
            W.show(["b_", "mus_", "vis", "sig"], False); W.show(["b_chiasm", "b_opticL", "b_opticR", "b_tract", "b_pons", "b_medulla", "b_midbrain"], True); W.show(["eyeR", "corneaR", "lashes", "brows", "hair"], False); W.show(["cut_"], True)
        W.setv("ray", "on", 1); W.setv("ray", "head", lerp(0, 1.25, eio(C["light"] - .2, C["light"] + .75, t)) + (0 if t < C["light"] + .75 else ((t - C["light"] - .75) * .7) % 1.0 - .25))
        k = eio(a, a + 1.3, t); k2 = eio(C["nerve"] - .3, b, t); tg = Vector((0, 4, 0)).lerp(W.Vector((-2.7, -.6, -.3)), k).lerp(Vector((-2.2, 1.2, -.3)), k2)
        W.look(orbit(tg, math.radians(lerp(lerp(60, -6, k), 22, k2)), lerp(lerp(.45, 1.36, k), 1.18, k2), lerp(lerp(44, 17.5, k), 14.5, k2)), tg, lerp(44, 52, k), 0)
    elif n == "D":
        W.show(FACE, False); W.show(MAIN_LIGHTS, False); W.show(["r_"], True); W.setv("fibre", "amount", .85); W.setv("fibre", "phase", t * 1.4)
        k = eio(a - .2, C["nosens"] + .5, t); k2 = eio(C["nosens"], b + .3, t); RO = Vector(W.RO)
        pos = RO + Vector((-13, -14, 13)).lerp(Vector((-5, -15, 13)), k).lerp(Vector((-1.5, -9.5, 13.5)), k2); tg = RO + Vector((-6, -5, .8)).lerp(Vector((0, -.6, .4)), k)
        W.look(pos, tg, lerp(30, 38, k), .55, tg)
    elif n == "E":
        glass(t, 1.0)
        for m in ("cortexL", "cortexR"): W.setv(m, "glass", .72); W.setv(m, "w", t)
        W.setv("stem", "glass", .6); W.setv("cereb", "glass", .6); W.setv("flow", "amount", .9); W.setv("flow", "phase", -t * 4.0); W.setv("skin", "rim", .45)
        k = eio(a, b, t); tg = Vector((0, 6.0, 1.0)); W.look(orbit(tg, math.radians(lerp(205, 165, k)), lerp(1.22, .95, k), lerp(52, 44, eio(a, a + 1.5, t))), tg, 44, 0)
    elif n == "F":
        pov(); k = eio(a, b, t); c = Vector((24, -9, 6)).lerp(Vector((36, -11, 8)), k)
        W.look(c + drift(t, 3), CKT + Vector((0, 0, lerp(15, 13, k))), lerp(25, 29, k), 0); W.set_clock(int(t - a))
    elif n == "G":
        glass(t, 1.0); hot = eio(C["neurons"] - .25, C["neurons"] + .25, t)
        for m in ("cortexL", "cortexR"): W.setv(m, "v1", lerp(.25, 1.0, hot)); W.setv(m, "w", t * 2.2); W.setv(m, "glass", .62)
        W.setv("stem", "glass", .5); W.setv("cereb", "glass", .5); W.setv("flow", "amount", .8); W.setv("flow", "phase", t * 5.0)
        k = eio(a, b, t); tg = Vector((0, 6.5, 2.0)); W.look(orbit(tg, math.radians(lerp(150, 112, k)), lerp(.52, .34, k), lerp(44, 36, eio(a, a + 1.6, t))), tg, 40, 0)
    else:
        patch("R", False); k = eio(a, TOTAL - 1 / FPS, t)
        W.look(POVP + Vector((lerp(-2.4, 0, k), 0, lerp(.5, 0, k))) + drift(t) * (1 - k) + drift(0) * k, Vector((0, 2 * MIRROR_Y, .1)) + drift(0, .5) * k, lerp(108, 150, k), 3.2, VE("L"))
    return out

_E = W.Vector(EYE["R"]); _d = Vector((math.sin(W.DISC_ANG), math.cos(W.DISC_ANG), 0)); _RO = Vector(W.RO)
ANCH = {"disc": _E + _d * W.ER * .915, "nerve": Vector((-1.6, 3.6, -.25)), "lens": _E + Vector((0, -W.ER * .66, 0)), "rec": _RO + Vector((-4.9, -1.2, 2.3)), "rdisc": _RO + Vector((0, 0, .1)),
        "v1": V1 + Vector((1.0, .6, .8)), "eyeL": Vector((2.8, -1.5, 0)), "eyeR": Vector((-2.8, -1.5, 0)), "veL": VE("L") + Vector((0, 1.5, 0)), "veR": VE("R") + Vector((0, 1.5, 0))}
