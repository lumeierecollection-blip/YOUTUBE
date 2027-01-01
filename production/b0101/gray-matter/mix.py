#!/usr/bin/env python3
"""Narration edit + original score + synced effects -> mix.wav. usage: mix.py <voice full.wav> <out-dir>
The score and most effects are synthesised here from scratch (no samples, no licence needed); three effects are CC0 (sfx/SOURCES.json)."""
import json, os, subprocess, sys, numpy as np
from scipy.signal import butter, sosfilt, sosfiltfilt, fftconvolve
from scipy.io import wavfile
H = os.path.dirname(os.path.abspath(__file__)); SR = 48000; V, OUT = sys.argv[1:3]; T = json.load(open(H + "/timing.json")); C = T["cues"]; N = int(T["total"] * SR); ED = json.load(open(H + "/voice-edit.json")); rng = np.random.default_rng(7)
def sh(*a): subprocess.run(a, check=True)
def load(p, ch=1): sh("ffmpeg", "-y", "-v", "error", "-i", p, "-ar", str(SR), "-ac", str(ch), "-c:a", "pcm_f32le", "/tmp/_l.wav"); return wavfile.read("/tmp/_l.wav")[1].astype("f8")
def filt(x, f, ty="low", o=2): return sosfilt(butter(o, f, ty, fs=SR, output="sos"), x, axis=0)
def env(n, a, d, p=2.0): t = np.arange(n) / SR; return np.minimum(1, t / max(a, 1e-4)) * np.exp(-np.maximum(0, t - a) / d * p)
def st(x, pan=0.0): return np.stack([x * np.cos((pan + 1) * np.pi / 4), x * np.sin((pan + 1) * np.pi / 4)], 1) * 1.2
def put(bus, t, x, g=1.0):
    i = int(t * SR); 
    if i < 0: x = x[-i:]; i = 0
    m = min(len(x), len(bus) - i)
    if m > 0: bus[i:i + m] += x[:m] * g
# ---- voice
x = load(V); parts = []; p = 0
for a, b in ED["cut"] + [[len(x) / SR, 0]]:
    y = x[int(p * SR):int(a * SR)].copy(); k = min(480, len(y) // 2)
    if k: y[:k] *= np.linspace(0, 1, k); y[-k:] *= np.linspace(1, 0, k)
    parts.append(y); p = b
wavfile.write("/tmp/_v.wav", SR, np.concatenate(parts).astype("f4"))
sh("ffmpeg", "-y", "-v", "error", "-i", "/tmp/_v.wav", "-af", f"rubberband=tempo={ED['tempo']}:pitchq=quality:formant=preserved,highpass=f=70,equalizer=f=250:t=q:w=1:g=-1.5,equalizer=f=3400:t=q:w=1.2:g=1.8,acompressor=threshold=-20dB:ratio=2.4:attack=8:release=140:makeup=2", "-ar", str(SR), "-c:a", "pcm_f32le", "/tmp/_v2.wav") if "rubberband" in subprocess.run(["ffmpeg", "-hide_banner", "-filters"], capture_output=True, text=True).stdout else \
sh("ffmpeg", "-y", "-v", "error", "-i", "/tmp/_v.wav", "-af", f"atempo={ED['tempo']},highpass=f=70,equalizer=f=250:t=q:w=1:g=-1.5,equalizer=f=3400:t=q:w=1.2:g=1.8,acompressor=threshold=-20dB:ratio=2.4:attack=8:release=140:makeup=2", "-ar", str(SR), "-c:a", "pcm_f32le", "/tmp/_v2.wav")
vo = wavfile.read("/tmp/_v2.wav")[1].astype("f8"); vo = np.pad(vo, (0, max(0, N - len(vo))))[:N]; vo *= 10 ** (-18.6 / 20) / np.sqrt(np.mean(vo[np.abs(vo) > .01] ** 2))
# ---- score: 90 bpm, D minor; a clock-like pluck figure, warm pad, soft sub. It thins into the brain, floods at the smear, sinks under water when sight dims, holds its breath before the tick.
mus = np.zeros((N + SR * 4, 2)); bt = 60 / 90; f0 = lambda m: 440 * 2 ** ((m - 69) / 12)
def pluck(m, d=.55, br=1.0):
    n = int(1.6 * SR); t = np.arange(n) / SR; f = f0(m); y = np.sin(2 * np.pi * f * t) + .45 * br * np.sin(2 * np.pi * 3.93 * f * t) * np.exp(-t * 14) + .18 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t * 6); return y * env(n, .003, d) * .5
def pad(ms, L):
    n = int(L * SR); t = np.arange(n) / SR; y = np.zeros((n, 2))
    for m in ms:
        for k, dt in enumerate((-.10, .04, .12)):
            f = f0(m + dt); s = sum(np.sin(2 * np.pi * f * h * t + k * h) / h ** 1.7 for h in range(1, 7)); y += st(s, (-.6, 0, .6)[k])
    a = np.minimum(1, t / .9) * np.minimum(1, (L - t) / .9); return filt(y, 1300) * a[:, None] * .05
E0, F0, G0, H0 = C["E"], C["F"], C["G"], C["H"]
ch = [(0, C["B"], [50, 57, 62, 65]), (C["B"], C["C"], [46, 53, 62, 65]), (C["C"], C["D"], [43, 55, 58, 62]), (C["D"], E0, [45, 52, 61, 64]), (E0, F0, [46, 53, 57, 62]), (F0, G0 + .3, [48, 55, 60, 64]), (G0, H0, [46, 53, 57, 62]), (H0, T["total"] + .5, [50, 57, 62, 65])]
for a, b, m in ch: put(mus, a - .25, pad(m, b - a + .9), 1.0)
fig = [74, 69, 77, 69, 72, 69, 76, 69]; i = 0; t = 0.0
while t < T["total"] - .05:
    dens = 1 if t < C["B"] else .55 if t < C["C"] else .9 if t < C["D"] else .5 if t < E0 else .8 if t < H0 else 1
    q = next((m for a, b, m in ch if a <= t < b), [50, 57, 62, 65]); m = fig[i % 8]; m = min((k + o for k in q for o in (0, 12, 24)), key=lambda k: abs(k - m) + .1 * (k % 2))
    if dens: put(mus, t, st(pluck(m, .32 if i % 2 else .5), .45 * (-1) ** i), .15 * dens * (1 if i % 2 == 0 else .62))
    if i % 4 == 0: n = int(.7 * SR); tt = np.arange(n) / SR; put(mus, t, st(np.sin(2 * np.pi * (f0(q[0] - 12) * tt + 1.1 * np.exp(-tt * 28))) * env(n, .004, .45)), .30)
    t += bt / 2; i += 1
mus = mus[:N]
lp = filt(mus, 420, o=2); tv = np.arange(N) / SR; k = np.interp(tv, [C["D"] - .1, C["D"] + .3, E0 - .2, E0 + .2], [0, 1, 1, 0])[:, None]; mus = mus * (1 - k) + lp * 1.1 * k
ir = rng.normal(size=(int(1.8 * SR), 2)) * np.exp(-np.arange(int(1.8 * SR)) / SR * 3.6)[:, None]; ir = filt(ir, [250, 5000], "band"); ir /= np.sqrt((ir ** 2).sum(0)); rev = lambda y, w: y + w * np.stack([fftconvolve(y[:, c], ir[:, c])[:len(y)] for c in (0, 1)], 1); mus = rev(mus, .22)
# ---- effects
fx = np.zeros((N + SR * 3, 2)); LOG = []
def ev(t, name, y, g, pan=0.0): put(fx, t, y if y.ndim == 2 else st(y, pan), g); LOG.append([round(t, 3), name, g])
def noise(L, band, a, d): n = int(L * SR); return filt(rng.normal(size=n), band, "band") * env(n, a, d)
def flick(p=1.0): n = int(.12 * SR); t = np.arange(n) / SR; return noise(.12, [2200 * p, 7000], .002, .02) * .9 + .35 * np.sin(2 * np.pi * (900 * p * t + 500 * p * t ** 2 * 6)) * env(n, .002, .03)
def sweep(L, f1, f2, a=.02, nz=0.0):
    n = int(L * SR); t = np.arange(n) / SR; f = f1 * (f2 / f1) ** (t / L); y = np.sin(2 * np.pi * np.cumsum(f) / SR); w = np.sin(np.pi * np.minimum(1, t / L)) ** .6; return (y + nz * rng.normal(size=n)) * w
def thump(f, d, g): n = int(.5 * SR); t = np.arange(n) / SR; return np.sin(2 * np.pi * (f * t + 7 * np.exp(-t * 30))) * env(n, .003, d) * g
def tick(g=1.0): n = int(.25 * SR); t = np.arange(n) / SR; return (noise(.25, [2500, 9000], .0005, .012) * 1.6 + np.sin(2 * np.pi * 2350 * t) * env(n, .0005, .03) * .6 + np.sin(2 * np.pi * 410 * t) * env(n, .001, .05) * .7) * g
W1, W2, TH = [load(f"{H}/sfx/{n}.mp3", 2) for n in ("whoosh_quick", "whoosh_swipe", "thud_medium")]
for w in (W1, W2, TH): w /= np.abs(w).max()
def air(L, f1, f2, rise): n = int(L * SR); t = np.arange(n) / SR; e = np.minimum(1, t / (L * rise)) * np.minimum(1, (L - t) / (L * (1 - rise))); return filt(rng.normal(size=n), [f1, f2], "band") * e ** 1.5
def ping(f, d): n = int(.9 * SR); t = np.arange(n) / SR; return (np.sin(2 * np.pi * f * t) + .35 * np.sin(2 * np.pi * f * 2.01 * t)) * env(n, .004, d)
ev(C["disappear"] + .05, "the dot goes", sweep(.4, 1500, 300), .07); ev(C["disappear"] - .06, "punch in", W1, .18)
ev(C["B"] - .02, "test card", W2, .18); ev(C["cross"], "cross", flick(1.1), .10, -.3); ev(C["B2"], "close on the eye", W1, .14); ev(C["vanish"], "it vanishes", ping(880, .35), .10)
n = int(.9 * SR); sh1 = sum(sweep(.9, f, f * 2.1) * a for f, a in ((900, .5), (1370, .35), (2100, .22))); ev(C["C"], "skin turns to glass", sh1 + air(.9, 3000, 9000, .5)[:n] * .25, .045)
ev(C["light"] - .2, "light enters the eye", sweep(.9, 260, 1300), .05); ev(C["light"] + .7, "lands on the disc", ping(660, .4), .12, -.2); ev(C["nerve"], "nerve", thump(70, .25, 1), .24)
ev(C["D"] - .05, "into the retina", W2, .20); ev(C["D"] + .15, "retina air", air(max(1.0, C["E"] - C["D"] - .3), 300, 1800, .3), .05); ev(C["nosens"], "no sensors", thump(58, .3, 1), .34)
ev(C["E"] - .02, "out to both eyes", W1, .18); ev(C["both"], "left field", flick(1.0), .10, -.5); ev(C["both"] + .12, "right field", flick(1.15), .10, .5); ev(C["covers"] + .35, "fields merge", ping(587, .5), .10)
ev(C["F"] - .02, "to the wall", W1, .18); ev(C["fills"] - .1, "the gap fills", sweep(1.0, 220, 520, nz=.04), .055)
ev(C["G"], "into the cortex", W2, .16); ev(C["neurons"] - .2, "neurons", np.sin(2 * np.pi * 196 * np.arange(int(.9 * SR)) / SR) * (1 + .5 * np.sin(2 * np.pi * 9 * np.arange(int(.9 * SR)) / SR)) * env(int(.9 * SR), .03, .6), .12); ev(C["patch"], "the patch", ping(784, .3), .07)
ev(C["H"] - .04, "back to the mirror", W1, .22); ev(C["H"] + .35, "card lands", TH, .16)
fx = rev(fx[:N], .07)
# ---- duck and balance
e = np.sqrt(np.maximum(0, filt(vo ** 2, 6))); e = np.clip(e / np.percentile(e, 90), 0, 1); duck = 1 - .45 * e; loud = lambda y: 20 * np.log10(np.sqrt(np.mean(y ** 2)) + 1e-9)
mus *= 10 ** ((loud(vo) - 13.5 - loud(mus)) / 20); mix = st(vo) / 1.2 * np.sqrt(2) + mus * duck[:, None] + fx * (.75 + .25 * duck)[:, None]
fa = int(.012 * SR); mix[:fa] *= np.linspace(0, 1, fa)[:, None]; mix[-fa:] *= np.linspace(1, 0, fa)[:, None]
os.makedirs(OUT, exist_ok=True); wavfile.write("/tmp/_m.wav", SR, mix.astype("f4"))
m = subprocess.run(["ffmpeg", "-hide_banner", "-i", "/tmp/_m.wav", "-af", "loudnorm=I=-18:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr; j = json.loads(m[m.rindex("{"):m.rindex("}") + 1]); g = -18 - float(j["input_i"])
sh("ffmpeg", "-y", "-v", "error", "-i", "/tmp/_m.wav", "-af", f"volume={g}dB,alimiter=limit=0.80:attack=2:release=60:level=false", "-ar", str(SR), "-c:a", "pcm_s16le", OUT + "/mix.wav")
wavfile.write(OUT + "/voice.wav", SR, vo.astype("f4")); json.dump({"input_lufs": j["input_i"], "gain_db": g, "music_vs_voice_db": loud(mus * duck[:, None]) - loud(vo), "events": LOG}, open(OUT + "/mix.json", "w"), indent=1); print("events", len(LOG), "music vs voice", round(loud(mus * duck[:, None]) - loud(vo), 1))
