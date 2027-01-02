#!/usr/bin/env python3
"""Original synthesised audio for Gray Matter (own work, released CC0): a slow low bed and two effects.
NOT yet listened to by anyone. usage: make_audio.py <outdir>   (needs numpy and ffmpeg)"""
import os, subprocess, sys, wave
import numpy as np

SR, OUT = 44100, sys.argv[1]
rng = np.random.default_rng(7)


def save(name, x, br):
    x = x / np.abs(x).max() * 0.7
    p = os.path.join(OUT, name + ".wav")
    with wave.open(p, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype("<i2").tobytes())
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", p, "-b:a", br, os.path.join(OUT, name + ".mp3")], check=True)
    os.remove(p)


def note(f, n, det=0.0):
    t = np.arange(n) / SR
    return sum(np.sin(2 * np.pi * f * (1 + det * k) * k * t + rng.random() * 6) / k ** 2.2 for k in (1, 2, 3))


# bed: four slow open chords (D, Bb, F, C without thirds), 12 s each, long cross-fades, loops cleanly
seg, fade = 12 * SR, 4 * SR
bed = np.zeros(4 * seg)
env = np.ones(seg + fade)
env[:fade] = np.sin(np.linspace(0, np.pi / 2, fade)) ** 2
env[-fade:] = env[:fade][::-1]
for i, root in enumerate((73.42, 58.27, 87.31, 65.41)):
    chord = sum(note(root * r, seg + fade, 0.0007) * g for r, g in ((1, 1), (1.5, .55), (2, .45), (3, .18), (4, .08)))
    lfo = 0.85 + 0.15 * np.sin(2 * np.pi * np.arange(seg + fade) / SR / 6)
    idx = (np.arange(seg + fade) + i * seg) % len(bed)
    np.add.at(bed, idx, chord * env * lfo)
save("bed", bed, "112k")

t = np.arange(int(1.0 * SR)) / SR
beat = lambda at, a: a * np.where(t > at, np.sin(2 * np.pi * 52 * (t - at)) * np.exp(-(t - at) * 22), 0)
save("heartbeat", beat(0.02, 1) + beat(0.28, .65), "96k")

n = int(1.4 * SR)
noise = np.convolve(rng.standard_normal(n), np.ones(40) / 40, "same")
save("breath", noise * np.sin(np.linspace(0, np.pi, n)) ** 2, "96k")
