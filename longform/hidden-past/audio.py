#!/usr/bin/env python3
"""audio.py WORK ASSETS_DIR IMPACT.mp3 -> voice/music/sfx stems + mix.wav + levels.json.
Music: Kevin MacLeod "On the Passing of Time" and "Winter Reflections" (CC BY 3.0). Impact: AudioPapkin (CC0). All other effects synthesised here, from the picture's own cue list."""
import json, re, subprocess, sys, wave
import numpy as np
from scipy.signal import butter, sosfilt
from scipy.ndimage import minimum_filter1d, uniform_filter1d
W, A, IMPACT = sys.argv[1:4]; SR = 48000
tl = json.load(open(f"{W}/timeline.json")); cues = json.load(open(f"{W}/cues.json")); N = int(tl["total"] * SR); rng = np.random.default_rng(5)
def dec(f, ss=0.0):
    r = subprocess.run(["ffmpeg", "-v", "error", "-ss", str(ss), "-i", f, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    return np.frombuffer(r, np.float32).reshape(-1, 2).astype(float)
def filt(x, lo=None, hi=None, o=2):
    if lo and hi: s = butter(o, [lo, hi], "band", fs=SR, output="sos")
    elif lo: s = butter(o, lo, "high", fs=SR, output="sos")
    else: s = butter(o, hi, "low", fs=SR, output="sos")
    return sosfilt(s, x, axis=0)
def lufs(x):
    p = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-af", "ebur128=peak=true", "-f", "null", "-"], input=x.astype(np.float32).tobytes(), capture_output=True).stderr.decode()[-900:]
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", p)[-1]), float(re.findall(r"Peak:\s+(-?[\d.]+|-inf) dBFS", p)[-1])
def level(x, I): return x * 10 ** ((I - lufs(x)[0]) / 20)
def noise(d): return rng.normal(0, 1, int(d * SR))
def env(n, a, d): t = np.arange(n) / SR; return np.minimum(t / max(a, 1e-4), 1) * np.exp(-np.maximum(t - a, 0) / d)
def swp(f0, f1, d): u = np.linspace(0, 1, int(d * SR)); return np.sin(2 * np.pi * np.cumsum(f0 * (f1 / f0) ** u) / SR)
def bell(d): u = np.linspace(0, 1, int(d * SR)); return np.sin(np.pi * u) ** 2
def nz(x): return x / (np.abs(x).max() + 1e-9)

def make(c):
    k = c["k"]
    if k == "whoosh":
        x = noise(.75); return nz(filt(x, 250, 2600) * bell(.75)), .50
    if k == "move":
        x = noise(1.1); return nz(filt(x, 120, 900) * bell(1.1)), .14
    if k == "paper":
        x = noise(.34); g = np.interp(np.arange(len(x)), np.linspace(0, len(x), 24), rng.random(24) ** 2)
        return nz(filt(x, 1400, 7000) * g * env(len(x), .02, .11)), .26
    if k == "stamp":
        n = int(.5 * SR); return nz(swp(150, 48, .5) * env(n, .002, .09) + .5 * filt(noise(.5), 200, 2500) * env(n, .001, .025)), .55
    if k == "pencil":
        x = noise(.8); n = len(x); g = .55 + .45 * np.sin(2 * np.pi * 17 * np.arange(n) / SR + rng.random() * 6)
        return nz(filt(x, 2200, 6500) * g * bell(.8)), .17
    if k == "marker":
        x = noise(.7); return nz(filt(x, 700, 3200) * bell(.7)), .17
    if k == "click":
        n = int(.09 * SR); return nz(np.sin(2 * np.pi * 1350 * np.arange(n) / SR) * env(n, .001, .012) + filt(noise(.09), 3000, 9000) * env(n, .001, .006)), .22
    if k == "rise":
        d = 1.1; n = int(d * SR); return nz(swp(180, 520, d) * bell(d) + .25 * filt(noise(d), 500, 3000) * bell(d)), .12
    if k == "type":
        cps = c.get("cps", 34); cnt = c.get("n", 20); y = np.zeros(int((cnt / cps + .2) * SR))
        for i in range(0, cnt, 2):
            m = int(.03 * SR); s = filt(noise(.03), 1800, 8000) * env(m, .001, .005) * rng.uniform(.5, 1)
            j = int(i / cps * SR); y[j:j + m] += s
        return nz(y), .20
    if k == "impact":
        x = dec(IMPACT); return nz(x), .85
    if k == "tick":
        n = int(.12 * SR); return nz(np.sin(2 * np.pi * 880 * np.arange(n) / SR) * env(n, .001, .03)), .2
    raise SystemExit("unknown sfx " + k)

fx = np.zeros((N + SR * 8, 2)); log = []; last = {}
for c in cues:
    if c["t"] - last.get(c["k"], -9) < .12: continue
    last[c["k"]] = c["t"]
    x, g = make(c)
    if x.ndim == 1:
        pan = rng.uniform(-.35, .35); x = np.stack([x * (1 - pan), x * (1 + pan)], 1) * .8
    lead = .28 if c["k"] == "whoosh" else 0
    i = max(0, int((c["t"] - lead) * SR)); fx[i:i + len(x)] += x[: len(fx) - i] * g; log.append(c)
fx = fx[:N]; fx[-SR:] *= np.linspace(1, 0, SR)[:, None]

# music: two soft no-drum beds, alternated with 4 s equal-power crossfades for the whole film
beds = [level(dec(f"{A}/media/music_passing.ogg"), -24), level(dec(f"{A}/media/music_winter.mp3"), -24)]
mus = np.zeros((N + SR * 400, 2)); pos = 0; i = 0; X = 4 * SR
while pos < N:
    b = beds[i % 2].copy(); b[:X] *= np.sin(np.linspace(0, np.pi / 2, X))[:, None]; b[-X:] *= np.cos(np.linspace(0, np.pi / 2, X))[:, None]
    mus[pos:pos + len(b)] += b; pos += len(b) - X; i += 1
mus = mus[:N]
tt = np.arange(N) / SR; P = tl["paras"]
pts = [(0, .8), (P["p02"]["start"] - .6, .9), (P["p02"]["start"] - .05, .12), (P["p02"]["start"] + 1.2, .25), (P["p03"]["start"], 1.0),
       (P["p15"]["end"] - 6, 1.0), (P["p15"]["end"], 1.3), (P["p16"]["start"] + 1, .9), (P["p20"]["end"], 1.0), (P["p20"]["end"] + 1.5, 1.6), (tl["total"] - 2.5, 1.5), (tl["total"], 0)]
mus *= np.interp(tt, [p[0] for p in pts], [p[1] for p in pts])[:, None]

v = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f"{W}/narration.wav", "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).astype(float)[:N]
v = np.vstack([v, np.zeros((N - len(v), 2))]); voice = filt(v, 70)
voice = level(voice, -18.0); mus = level(mus, -26.5); fx = level(fx, -28.0)
e = np.sqrt(filt(voice[:, :1] ** 2, None, 4).clip(0)); e = (e / np.percentile(e, 90)).clip(0, 1)
mus *= 10 ** (-3.0 * e / 20); fx *= 10 ** (-2.5 * e / 20); fx = np.tanh(fx / .5) * .5
x = voice + mus + fx
for _ in range(4):
    I, _p = lufs(x); x = x * 10 ** ((-16.8 - I) / 20); lim = 10 ** (-2.0 / 20); a = np.abs(x).max(1); need = np.minimum(1, lim / np.maximum(a, 1e-9))
    x *= uniform_filter1d(minimum_filter1d(need, 481), 241)[:, None]
def save(n, y):
    with wave.open(f"{W}/{n}.wav", "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y.clip(-1, 1) * 32767).astype("<i2").tobytes())
for n, y in (("mix", x), ("voice", voice), ("music", mus), ("sfx", fx)): save(n, y)
speaking = e[:, 0] > .3
db = lambda y: float(20 * np.log10(np.sqrt((y[speaking] ** 2).mean()) + 1e-9))
json.dump({"mix_lufs_truepeak": lufs(x), "voice": lufs(voice), "music": lufs(mus), "sfx": lufs(fx),
           "rms_while_speaking_db": {"voice": db(voice), "music": db(mus), "sfx": db(fx)}, "sfx_cue_count": len(log), "sfx_cues": log}, open(f"{W}/levels.json", "w"), indent=1)
print(open(f"{W}/levels.json").read()[:500])
