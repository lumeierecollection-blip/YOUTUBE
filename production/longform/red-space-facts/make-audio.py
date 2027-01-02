#!/usr/bin/env python3
"""Original music beds and effects for Red Space Facts, synthesised from sine and noise. No samples, no third-party
material. Run from this folder: python3 make-audio.py  (writes local/audio/*.mp3). Nobody has listened to these yet."""
import os, subprocess, wave
import numpy as np

SR = 32000
rng = np.random.default_rng(7)
os.makedirs("local/audio", exist_ok=True)


def save(name, x):
    x = x / (np.max(np.abs(x)) + 1e-9) * 0.7
    p = f"local/audio/{name}.wav"
    with wave.open(p, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype(np.int16).tobytes())
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", p, "-b:a", "96k", p[:-3] + "mp3"], check=True)
    os.remove(p)


def t(s):
    return np.arange(int(SR * s)) / SR


def pad(chords, beat, bright=0.25):
    """Slow overlapping chords; each voice is two slightly detuned sines plus a quiet octave."""
    out = np.zeros(int(SR * beat * len(chords)))
    n = len(out)
    for i, ch in enumerate(chords):
        x = t(beat * 1.6)
        env = np.sin(np.pi * np.clip(x / x[-1], 0, 1)) ** 2
        v = sum(np.sin(2 * np.pi * f * x) + np.sin(2 * np.pi * f * 1.003 * x + 1) + bright * np.sin(2 * np.pi * 2 * f * x) for f in ch)
        s = int(i * beat * SR)
        idx = (np.arange(len(x)) + s) % n  # wraps round, so the loop has no seam
        out[idx] += v * env
    return out


# "silence": low, unresolved D minor with a slow ping (the spacecraft's tone)
bed = pad([(73.4, 110.0, 174.6), (73.4, 116.5, 174.6), (69.3, 110.0, 164.8), (73.4, 110.0, 155.6)], 10, 0.1)
x = t(40)
for k in range(8):
    e = np.where(x >= 5 * k + 2, np.exp(-(x - 5 * k - 2) * 2.2), 0)
    bed += 0.5 * e * np.sin(2 * np.pi * 880 * x)
save("bed-silence", bed)
# "voyage": brighter, moving
bed = pad([(98.0, 146.8, 246.9), (87.3, 130.8, 220.0), (110.0, 164.8, 261.6), (98.0, 146.8, 233.1)], 8, 0.3)
x = t(32)
for k in range(64):
    f = [392.0, 493.9, 587.3, 493.9][k % 4] * (1 if (k // 16) % 2 == 0 else 0.89)
    e = np.where(x >= 0.5 * k, np.exp(-(x - 0.5 * k) * 6), 0)
    bed += 0.18 * e * np.sin(2 * np.pi * f * x)
save("bed-voyage", bed)
# "far": wide and still
save("bed-far", pad([(65.4, 130.8, 196.0, 329.6), (61.7, 123.5, 185.0, 293.7), (65.4, 130.8, 220.0, 329.6), (55.0, 110.0, 196.0, 293.7)], 12, 0.15))

x = t(1.6)
save("sfx-ping", np.exp(-x * 3) * (np.sin(2 * np.pi * 1046 * x) + 0.4 * np.sin(2 * np.pi * 1568 * x)))
x = t(1.2)
bits = rng.integers(0, 2, 60)
f = np.where(bits[np.minimum((x * 50).astype(int), 59)] > 0, 1400, 900)
save("sfx-telemetry", np.sin(2 * np.pi * np.cumsum(f) / SR) * np.clip(1 - x / 1.2, 0, 1) * np.clip(x * 20, 0, 1))
x = t(2.5)
save("sfx-low", np.exp(-x * 1.6) * np.sin(2 * np.pi * np.cumsum(70 * np.exp(-x * 0.8) + 30) / SR))
x = t(1.5)
n = np.convolve(rng.standard_normal(len(x)), np.ones(40) / 40, "same")
save("sfx-air", n * np.sin(np.pi * x / x[-1]) ** 2)
