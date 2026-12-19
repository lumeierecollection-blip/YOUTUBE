#!/usr/bin/env python3
"""
Event-driven sound effects, synthesised from scratch with numpy (no samples, no third-party audio).
Each event comes from the scene itself (window.NRP_EVENTS, derived from the same model that moves the picture), so a sound
only exists where something happens on screen.

  sfx.py EVENTS.json OUT.wav --seconds 28.4 --palette space [--seed 7]

Palettes are per channel, so the channels do not share one sound. Kinds this palette knows:
  riser, impact, whoosh, tick, chime_orbit, chime_spin, sunrise, hiss
  for the map channels, ink (a pen stroke that lasts as long as the line takes to draw), stamp, paper
  and, for the pitch channel, kick, crowd (swell, dur), net
"""
import argparse, json, wave
import numpy as np

SR = 44100


def t_of(n):
    return np.arange(n) / SR


def lp(x, fc):
    a = np.exp(-2 * np.pi * fc / SR)
    y = np.zeros_like(x); s = 0.0
    for i in range(len(x)):
        s = (1 - a) * x[i] + a * s; y[i] = s
    return y


def hp(x, fc):
    return x - lp(x, fc)


def noise(n, rng):
    return rng.standard_normal(n)


def add(buf, start, sig, gain):
    i = int(start * SR)
    if i >= len(buf): return
    j = min(len(buf), i + len(sig))
    buf[i:j] += sig[: j - i] * gain


def swept_noise(n, rng, f0, f1, q=0.12):
    # band-limited noise whose centre sweeps f0 -> f1 (a two-pole state-variable filter, block-wise for speed)
    x = noise(n, rng); out = np.zeros(n); lo = bp = 0.0
    fs = np.exp(np.linspace(np.log(f0), np.log(f1), n))
    for i in range(n):
        f = 2 * np.sin(np.pi * fs[i] / SR)
        lo += f * bp
        hi = x[i] - lo - q * bp
        bp += f * hi
        out[i] = bp
    return out / (np.max(np.abs(out)) + 1e-9)


def riser(dur, rng, P):
    n = int(dur * SR); t = t_of(n)
    sweep = swept_noise(n, rng, 200, 5200, 0.25)
    f = P["riser_f0"] * (P["riser_f1"] / P["riser_f0"]) ** (t / dur)
    ph = 2 * np.pi * np.cumsum(f) / SR
    tone = np.sin(ph) * 0.5 + np.sin(ph * 1.5) * 0.2
    env = (t / dur) ** 2.2
    return (0.55 * sweep + 0.45 * tone) * env


def impact(rng, P):
    n = int(1.9 * SR); t = t_of(n)
    f = P["impact_f"] * (0.45 + 0.55 * np.exp(-t * 9))
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 2.6)
    click = lp(noise(n, rng), 3000) * np.exp(-t * 38) * 0.6
    tail = lp(noise(n, rng), 420) * np.exp(-t * 2.2) * 0.35
    return body + click + tail


def whoosh(rng, P):
    n = int(0.9 * SR); t = t_of(n)
    s = swept_noise(n, rng, P["whoosh_f0"], P["whoosh_f1"], 0.35)
    env = np.sin(np.pi * np.clip(t / 0.9, 0, 1)) ** 1.6
    return s * env


def tick(rng, P):
    n = int(0.09 * SR); t = t_of(n)
    return (np.sin(2 * np.pi * P["tick_f"] * t) * 0.6 + hp(noise(n, rng), 3000) * 0.4) * np.exp(-t * 70)


def bell(f, rng, dur=2.4, partials=((1, 1.0), (2.76, 0.5), (5.4, 0.25), (8.93, 0.12))):
    n = int(dur * SR); t = t_of(n)
    s = sum(a * np.sin(2 * np.pi * f * h * t) * np.exp(-t * (1.3 + 0.9 * h)) for h, a in partials)
    return s * (1 - np.exp(-t * 400))


def sunrise(rng, P):
    n = int(2.2 * SR); t = t_of(n)
    f = P["sun_f0"] * (1 + 0.5 * (t / 2.2))
    ph = 2 * np.pi * np.cumsum(f) / SR
    env = np.sin(np.pi * np.clip(t / 2.2, 0, 1)) ** 1.5
    shimmer = hp(noise(n, rng), 5000) * 0.12 * env
    return (np.sin(ph) + 0.4 * np.sin(2 * ph) + 0.2 * np.sin(3 * ph)) * env * 0.6 + shimmer


def hiss(dur, rng, P):
    n = int(dur * SR); t = t_of(n)
    x = lp(noise(n, rng), 7000)
    cut = np.linspace(1.0, 0.0, n)
    y = x * (0.35 + 0.65 * (t / dur)) * 0.8
    return y * (0.6 + 0.4 * cut) + lp(noise(n, rng), 160) * 0.5 * (t / dur)


def ink(dur, rng, P):
    # a nib dragged over rag paper: band-passed noise, grain-modulated,
    n = int(dur * SR); t = t_of(n)
    x = hp(lp(noise(n, rng), 5200), 1400)
    grain = 0.55 + 0.45 * np.abs(np.sin(2 * np.pi * (38 + 14 * np.sin(2 * np.pi * 1.7 * t)) * t))
    env = np.minimum(1, t / 0.05) * np.minimum(1, (dur - t) / 0.08)
    return x * grain * env * 0.9


def stamp(rng, P):
    # a rubber stamp on a desk: short low thud, paper tap, short room tail
    n = int(0.9 * SR); t = t_of(n)
    thud = np.sin(2 * np.pi * np.cumsum(P["impact_f"] * 1.5 * (0.5 + 0.5 * np.exp(-t * 22))) / SR) * np.exp(-t * 14)
    tap = hp(noise(n, rng), 1800) * np.exp(-t * 90) * 0.6
    tail = lp(noise(n, rng), 600) * np.exp(-t * 9) * 0.25
    return thud + tap + tail


def paper(rng, P):
    # a sheet of map paper pulled across a table: short air sweep with a dry crackle
    n = int(0.7 * SR); t = t_of(n)
    s = swept_noise(n, rng, 900, 3800, 0.4)
    crack = hp(noise(n, rng), 6000) * (rng.random(n) > 0.985) * 1.4
    env = np.sin(np.pi * np.clip(t / 0.7, 0, 1)) ** 1.2
    return (s * 0.7 + crack) * env


def kick(rng, P):
    # a ball struck or passed: a short low thump, a leather slap and a little air; P["kick_f"] sets the body
    n = int(0.42 * SR); t = t_of(n)
    body = np.sin(2 * np.pi * np.cumsum(P["kick_f"] * (0.6 + 0.4 * np.exp(-t * 40))) / SR) * np.exp(-t * 22)
    slap = hp(lp(noise(n, rng), 4200), 900) * np.exp(-t * 60) * 0.9
    air = lp(noise(n, rng), 1500) * np.exp(-t * 14) * 0.2
    return body + slap + air


def crowd(dur, rng, P):
    # a stadium murmur that swells: low band-limited noise with slow irregular modulation, then a short fall
    n = int(dur * SR); t = t_of(n)
    base = lp(hp(noise(n, rng), 250), P["crowd_f"])
    mod = 0.7 + 0.3 * lp(noise(n, rng), 3.0) / (np.max(np.abs(lp(noise(n, rng), 3.0))) + 1e-9)
    env = np.minimum(1, t / (dur * 0.8)) ** 1.6 * np.minimum(1, (dur - t) / 0.5)
    return base * mod * env * 2.2


def net(rng, P):
    # ball into the net: a soft slap, a rattle of fine noise and a short low thump
    n = int(0.9 * SR); t = t_of(n)
    rattle = hp(noise(n, rng), 3500) * np.exp(-t * 7) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 27 * t)))
    thump = np.sin(2 * np.pi * 70 * t) * np.exp(-t * 18)
    return rattle * 0.8 + thump * 0.8


PALETTES = {
    "rival-lines": dict(riser_f0=110, riser_f1=520, impact_f=55, whoosh_f0=400, whoosh_f1=3200, tick_f=1900, orbit_f=440.0, spin_f=330.0, sun_f0=196.0, kick_f=95, crowd_f=1700),
    "space": dict(riser_f0=70, riser_f1=420, impact_f=62, whoosh_f0=180, whoosh_f1=4200, tick_f=2100, orbit_f=523.25, spin_f=392.0, sun_f0=196.0),
    "world-view": dict(riser_f0=60, riser_f1=240, impact_f=48, whoosh_f0=260, whoosh_f1=2200, tick_f=2600, orbit_f=349.23, spin_f=261.63, sun_f0=174.6),
    "court-and-spotlight": dict(riser_f0=100, riser_f1=380, impact_f=66, whoosh_f0=300, whoosh_f1=2800, tick_f=1700, orbit_f=392.0, spin_f=329.63, sun_f0=196.0),
    "hidden-past": dict(riser_f0=90, riser_f1=300, impact_f=78, whoosh_f0=320, whoosh_f1=2600, tick_f=1400, orbit_f=392.0, spin_f=293.66, sun_f0=196.0),
    "court-and-spotlight-photo": dict(riser_f0=70, riser_f1=300, impact_f=58, whoosh_f0=240, whoosh_f1=2200, tick_f=1500, orbit_f=392.0, spin_f=293.66, sun_f0=174.6),
    "dopamine-loop": dict(riser_f0=80, riser_f1=260, impact_f=52, whoosh_f0=220, whoosh_f1=1800, tick_f=2300, orbit_f=329.63, spin_f=246.94, sun_f0=174.6),
}

GAIN = dict(riser=0.55, impact=0.9, whoosh=0.5, tick=0.32, chime_orbit=0.42, chime_spin=0.42, sunrise=0.5, hiss=0.5, ink=0.5, stamp=0.9, paper=0.45, kick=0.8, crowd=0.55, net=0.7)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("events"); ap.add_argument("dst"); ap.add_argument("--seconds", type=float, required=True)
    ap.add_argument("--palette", default="space"); ap.add_argument("--seed", type=int, default=7)
    a = ap.parse_args()
    P = PALETTES[a.palette]; rng = np.random.default_rng(a.seed)
    ev = json.load(open(a.events, encoding="utf-8"))
    n = int(a.seconds * SR); buf = np.zeros(n); placed = []
    for e in ev:
        k = e["kind"]; t = float(e["t"])
        if k == "riser": s = riser(max(0.6, float(e.get("dur", 2.0))), rng, P)
        elif k == "impact": s = impact(rng, P)
        elif k == "whoosh": s = whoosh(rng, P)
        elif k == "tick": s = tick(rng, P) * (0.85 + 0.15 * ((e.get("n", 0) % 4 == 0)))
        elif k == "chime_orbit": s = bell(P["orbit_f"], rng)
        elif k == "chime_spin": s = bell(P["spin_f"], rng)
        elif k == "sunrise": s = sunrise(rng, P)
        elif k == "ink": s = ink(max(0.3, float(e.get("dur", 1.0))), rng, P)
        elif k == "stamp": s = stamp(rng, P)
        elif k == "paper": s = paper(rng, P)
        elif k == "kick": s = kick(rng, P)
        elif k == "crowd": s = crowd(max(1.0, float(e.get("dur", 3.0))), rng, P)
        elif k == "net": s = net(rng, P)
        elif k == "hiss": s = hiss(max(0.6, float(e.get("dur", 2.0))), rng, P)
        else: continue
        # a riser or hiss is placed so it ENDS at its event time plus its length; others start at the event
        add(buf, t, s, GAIN[k])
        placed.append({"kind": k, "t": round(t, 3), "len_s": round(len(s) / SR, 2), "what": e.get("what", "")})
    buf = np.tanh(buf * 1.1) * 0.9
    right = np.concatenate([np.zeros(int(0.008 * SR)), buf])[:n]
    st = np.stack([buf, right], axis=1)
    pcm = (np.clip(st, -1, 1) * 32767).astype("<i2")
    with wave.open(a.dst, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
    json.dump(placed, open(a.dst + ".placed.json", "w"), indent=1)
    print(f"sfx: {len(placed)} events -> {a.dst}")


if __name__ == "__main__":
    main()
