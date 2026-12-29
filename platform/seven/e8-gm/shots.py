"""Timed direction: every camera move, eye movement and highlight, tied to the narration's word cues. state(t) sets the whole world."""
import json, math, os
from mathutils import Vector
import world as W
from world import smooth, lerp, EYE, MIRROR_Y, CLOCK, FEF, V1

HERE = os.path.dirname(os.path.abspath(__file__)); TL = json.load(open(os.path.join(HERE, "timing.json")))
FPS = 30; TOTAL = TL["total"]; C = TL["cues"]; NF = round(TOTAL * FPS)
B0, S3, D0, E0, F0, G0, H0, I0, J0 = [C[k] for k in ("B", "C", "D", "E", "F", "G", "H", "I", "J")]
SHOT = [("A", 0.0, B0), ("B", B0, S3), ("C", S3, D0), ("D", D0, E0), ("E", E0, F0), ("F", F0, G0), ("G", G0, H0), ("H", H0, I0), ("I", I0, J0), ("J", J0, 1e9)]
def shot(t): return next(s for s in SHOT if s[1] <= t < s[2])
def layers(t): return ["top", "bot"] if shot(t)[0] == "C" else ["full"]
eio = lambda a, b, x: smooth(a, b, x)
def eout(a, b, x): q = min(1, max(0, (x - a) / (b - a))); return 1 - (1 - q) ** 3
def ein(a, b, x): q = min(1, max(0, (x - a) / (b - a))); return q ** 3

# saccades in the opening: (time, yaw, pitch); a jump lasts 3 frames on screen (about 0.1 s, slowed so it can be seen)
JA = [(0.0, -15, 0)] + [(c, y, p) for c, (y, p) in zip(C["jumps"], [(15, 1), (-9, -4), (17, 3), (-16, 1), (6, -3), (-14, 2), (13, 0), (-6, 2), (-12, 0)])]
def steps(seq, t, dur):
    y, p = seq[0][1:]
    for (a, y1, p1) in seq[1:]:
        k = eio(a, a + dur, t); y, p = lerp(y, y1, k), lerp(p, p1, k)
    return y, p
def drift(t, a=1.0): return Vector((math.sin(t * 1.3) * .10 + math.sin(t * 2.9) * .04, 0, math.sin(t * 1.7 + 1) * .08)) * a
FACE = ["skin", "hair", "brows", "eye", "cornea", "lashes", "shirt"]; BR = ["b_", "mus_", "sig", "vis"]

def reset():
    W.show(FACE, True, True); W.show(BR, False)
    for m in ("skin", "hair"): W.setv(m, "edge", 60)
    W.setv("skin", "scan", 0); W.setv("skin", "rim", .9); W.setv("eye", "lift", 0); W.setv("shirt", "fade", 0)
    for m in ("cortexL", "cortexR", "cereb", "stem", "nerve", "coll"): W.setv(m, "glass", 0)
    for m in ("cortexL", "cortexR"): W.setv(m, "fef", 0); W.setv(m, "v1", 0); W.setv(m, "w", 0)
    for m in ("sig", "sig6"): W.setv(m, "on", 0); W.setv(m, "head", -1)
    W.setv("flow", "amount", 0)
    for m in W.MUS: W.setv(m, "hot", 0)
def glass(t, k=1.0):
    W.show(BR, True); W.show(["lashes", "brows"], k < .85)
    for m in ("skin", "hair"): W.setv(m, "edge", lerp(15.5, -13, k))
    W.setv("eye", "lift", .22 * k); W.setv("skin", "scan", 1 if 0 < k < 1 else 0); W.setv("shirt", "fade", smooth(.0, .45, k)); W.show(["shirt"], k < .5)
def pov(): W.show(FACE, None, False)

VE = lambda k: Vector((EYE[k].x, 2 * MIRROR_Y, 0))   # an eye's mirror image
POVP = Vector((0, -1.8, -.2)); MT = Vector((0, 2 * MIRROR_Y, -1.6)); CKT = CLOCK

def whip_dir(k):
    a, b = (MT - POVP).normalized(), (CKT - POVP).normalized(); q = a.rotation_difference(b); from mathutils import Quaternion
    return Quaternion((1, 0, 0, 0)).slerp(q, k) @ a

def state(t, layer="full"):
    """returns dict(motion_blur=shutter)"""
    n, a, b = shot(t); u = (t - a); reset(); out = {"shutter": .5, "spp": 1.0}
    if n in "ABJ" or (n == "C" and layer == "bot"): pov()
    if n == "A":
        y, p = steps(JA, t, .10); W.gaze(y, p, 1.5); m0 = C["macro"]
        if t >= m0:   # punch in to one eye for "and you never see it"
            W.look(POVP + drift(t), VE("R") + Vector((0, 0, -.1)) + drift(t, .3), lerp(300, 330, eio(m0, b, t)), 4, VE("R"), roll=1.5); return out
        z = lerp(150, 112, eio(0, C["macro"], t)); W.look(POVP + drift(t), Vector((0, 2 * MIRROR_Y, lerp(.1, -.9, eio(0, C["macro"], t)))) + drift(t, .5), z, 3.2, VE("L"), roll=.5 * math.sin(t))
    elif n == "B":
        # look from one eye (its image) to the other: the jump itself is left out, exactly as the looker experiences it
        sw = C["other"]; y = -12 if t < sw else 12; W.gaze(y, 0, 1.5); c0 = -EYE["L"].x * .35; k = eio(sw - .02, sw + .55, t)
        W.look(POVP + drift(t), Vector((lerp(lerp(0, c0, eio(a, a + .8, t)), -c0, k), 2 * MIRROR_Y, -.1)) + drift(t, .5), lerp(112, 178, eio(a, a + 1.0, t)), 3.2, VE("L"))
    elif n == "C":
        j0, j1 = C["jumpA"], C["jumpB"]; k = eio(j0, j1, t)
        if layer == "top": W.gaze(lerp(-15, 17, k), 0, 0); W.look((lerp(20, 13, eio(a, b, t)), -31, 1.6), (lerp(-.2, .4, k), 0, -.1), 88, 2.4, (1.6, -1.6, 0))
        else: W.gaze(-12 if t < j1 else 12, 0, 1.5); W.look(POVP + drift(t), Vector((0, 2 * MIRROR_Y, -1.5)) + drift(t, .5), lerp(150, 162, eio(a, b, t)), 3.2, VE("L"))
    elif n == "D":
        sc = eio(a + .10, a + 1.05, t); glass(t, sc); W.gaze(lerp(17, 0, eio(a, a + .3, t)))
        f, br = C["fef"], C["stem"]; hot = eio(f - .15, f + .25, t); pulse = .82 + .18 * math.sin((t - f) * 9)
        for m in ("cortexL", "cortexR"): W.setv(m, "fef", hot * pulse)
        go = eio(br - .75, br - .15, t); W.setv("cortexL", "glass", go); W.setv("cereb", "glass", go * .85); W.setv("sig", "on", eio(f + .1, f + .4, t)); W.setv("sig", "head", lerp(-.05, 1.0, eio(f + .25, br + .25, t)))
        p1, p2, p3 = Vector((13, -31, 1.6)), Vector((40, -9, 10)), Vector((25, -3, 6)); q1, q2, q3 = Vector((.4, 0, -.1)), Vector((0, 5.5, 3.2)), Vector((0, 6.6, 2.6))
        k = eio(a, a + 1.25, t); h = eio(br - 1.0, b + .3, t); ang = lerp(math.atan2(13, 31), math.radians(100), k); R = lerp(33.6, 41, k); P = Vector((math.sin(ang) * R, -math.cos(ang) * R + 5 * k, lerp(1.6, 10, k)))
        W.look(P.lerp(p3, h), q1.lerp(q2, k).lerp(q3, h), lerp(lerp(88, 48, k), 46, h), 0)
    elif n == "E":
        glass(t, 1.0); s1, s2 = C["snap1"], C["snap2"]
        for m in ("cortexL", "cortexR"): W.setv(m, "glass", 1); W.setv(m, "fef", .35)
        W.setv("cereb", "glass", .85); W.setv("sig", "on", 1 - eio(a, a + .5, t)); W.setv("sig", "head", 1); W.setv("sig6", "on", 1); W.setv("sig6", "head", lerp(0, 1.1, eio(a + .05, s1 - .02, t)))
        k = eio(s1, s1 + .42, t); y = lerp(-16, 20, k); k2 = eio(s2, s2 + .16, t); y = lerp(y, -18, k2); W.gaze(y, 0, 0)
        h = eio(s1 - .15, s1 + .05, t) * (1 - eio(s1 + .45, s1 + .7, t)); h2 = eio(s2 - .1, s2, t) * (1 - eio(s2 + .25, s2 + .6, t))
        W.setv("mus_latL", "hot", h); W.setv("mus_medR", "hot", h); W.setv("mus_medL", "hot", h2); W.setv("mus_latR", "hot", h2)
        for nm, sq in (("mus_latL", h), ("mus_medR", h), ("mus_medL", h2), ("mus_latR", h2)): pass
        W.setv("skin", "rim", lerp(.9, .30, eio(a, a + .6, t)))
        # swing round to the front quarter and dive between the eyes: globes, muscles and optic nerves together
        k = eio(a - .1, a + .85, t); an = lerp(math.radians(97), math.radians(lerp(38, 14, eio(a + .6, b, t))), k); el = lerp(.22, .62, k); R = lerp(26.5, 17.5, k) - 1.2 * eio(a + .8, b, t)
        tg = Vector((0, 6.6, 2.6)).lerp(Vector((0, 1.0, -.2)), k); W.look(tg + Vector((math.sin(an) * math.cos(el), -math.cos(an) * math.cos(el), math.sin(el))) * R, tg, lerp(46, 40, k), 0)
    elif n in "FHIJ":
        pov(); W.show(BR, False); W.gaze(-15)
        if n == "F": k = lerp(0.0, .86, ((t - a) / (b - a)) ** 1.25); lens = lerp(70, 40, eio(a, a + .3, t)); W.look(POVP, POVP + whip_dir(k) * 50, lens, 0); out["shutter"] = 3.2 if u > .06 else .5; out["spp"] = 1.3
        elif n == "H":
            k = lerp(.80, 1.0, eout(a, a + .34, t)); c = POVP.lerp(Vector((24, -9, 6)), eio(a + .2, b, t)); d = whip_dir(k); d = d.lerp((CKT + Vector((0, 0, 10.5)) - c).normalized(), eio(a + .1, a + .8, t)).normalized()
            W.look(c + drift(t), c + d * 50, lerp(40, 47, eio(a, b, t)), 0); out["shutter"] = lerp(2.6, .5, eio(a, a + .3, t))
        elif n == "I":
            k = eio(a, a + .9, t); k2 = eio(a, b, t); c = Vector((24, -9, 6)).lerp(Vector((44, -12, 9)), k2); W.look(c + drift(t), CKT + Vector((0, 0, lerp(10.5, 1.5, k))), lerp(47, 50, k2), 0)
        else:
            y, p = (-15, 0); W.gaze(y, p, 1.5); w = C["Jland"]; k = 1 - eio(a, w, t); d = whip_dir(k); e = eio(a + .05, b if b < 99 else TOTAL, t); kk = eio(a, w + .25, t)
            tgt = POVP + d * 90; tgt = tgt.lerp(Vector((0, 2 * MIRROR_Y, .1)), kk); T = TOTAL - 1 / FPS; ph = lerp(0, 0, 0)
            dr = drift(t) * (1 - eio(w, T, t)) + drift(0) * eio(w, T, t); W.look(POVP + dr, tgt + dr * .5, lerp(50, 150, eio(a + .1, T, t)), 3.2 if kk > .9 else 0, VE("L")); out["shutter"] = lerp(2.4, .5, eio(w - .15, w, t))
        # the clock: its second hand holds, then ticks
        tk = C["tick"]; sec = 0 if t < tk else 1 + int((t - tk) / 1.0); kt = 1 if t < tk else eout(0, .10, (t - tk) % 1.0); ov = 0 if t < tk else .25 * math.sin(min(1, ((t - tk) % 1.0) / .22) * math.pi) ; W.set_clock((sec - 1 + kt + ov * (kt >= 1)) if t >= tk else 0)
    if n == "G":
        glass(t, 1.0); dn = C["down"]; amt = 1 - .90 * eio(dn - .12, dn + .16, t); back = eio(b - .12, b, t); amt = lerp(amt, .10, 0)
        for m in ("cortexL", "cortexR"): W.setv(m, "v1", amt); W.setv(m, "w", t * 2.2); W.setv(m, "glass", .62)
        W.setv("stem", "glass", .5); W.setv("cereb", "glass", .5); W.setv("flow", "amount", amt); W.setv("flow", "phase", t * 5.0)
        mj = C["midjump"]; y = lerp(-20, 20, eio(mj, mj + .14, t)); y = lerp(y, -18, eio(dn, dn + .14, t)); W.gaze(y)
        k = eio(a, b, t); an = lerp(math.radians(148), math.radians(118), k); R = lerp(43, 37, eio(a, a + 1.4, t)); tg = Vector((0, 6.5, 2.0)); el = lerp(.50, .36, k); W.look(tg + Vector((math.sin(an) * math.cos(el), -math.cos(an) * math.cos(el), math.sin(el))) * R, tg, 40, 0)
    return out

ANCH = {"fef": FEF["L"] + Vector((.5, 0, .9)), "sc": Vector((.5, 7.65, 2.0)), "pons": Vector((.9, 6.4, -.4)), "v1": V1 + Vector((1.0, .6, .8)), "eyeL": Vector((2.8, -1.5, 0)), "eyeR": Vector((-2.8, -1.5, 0)), "lat": Vector((4.55, 1.5, .1)), "med": Vector((-1.05, 1.4, .1)),
        "lgn": Vector((2.2, 7.6, 2.2)), "ck": CLOCK, "ckd": CLOCK - Vector((0, 0, 15.5)), "veL": VE("L") + Vector((0, 1.5, 0)), "veR": VE("R") + Vector((0, 1.5, 0))}
