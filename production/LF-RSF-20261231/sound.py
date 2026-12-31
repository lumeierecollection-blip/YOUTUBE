"""Music bed + effects, timed from the same storyboard as the picture.
    python sound.py TIMELINE NARRATION.wav ASSETS OUT_DIR     (run from the repository root)
Music: Kevin MacLeod (Heart of Nowhere, Echoes of Time, Long Note Two). One recorded impact (AudioPapkin, CC0).
Every other effect is synthesised here and tied to a picture event."""
import json
import math
import os
import re
import subprocess
import sys
import wave

import numpy as np
from scipy.ndimage import minimum_filter1d, uniform_filter1d
from scipy.signal import butter, fftconvolve, sosfilt

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import film

SR = 48000
tl_file, voice_file, assets, out = sys.argv[1:5]
os.makedirs(out, exist_ok=True)
film.TL = json.load(open(tl_file))
SCH = {s["id"]: s for s in film.schedule()}
TOTAL = film.TL["total"]
N = int(TOTAL * SR)
rng = np.random.default_rng(11)
LOG = []


def dec(f, ss=0.0):
    r = subprocess.run(["ffmpeg", "-v", "error", "-ss", str(ss), "-i", f, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    return np.frombuffer(r, np.float32).reshape(-1, 2).astype(np.float64)


def filt(x, lo=None, hi=None, o=2):
    if lo and hi:
        s = butter(o, [lo, hi], "band", fs=SR, output="sos")
    elif lo:
        s = butter(o, lo, "high", fs=SR, output="sos")
    else:
        s = butter(o, hi, "low", fs=SR, output="sos")
    return sosfilt(s, x, axis=0)


def env(n, a, d):
    t = np.arange(n) / SR
    return np.minimum(t / max(a, 1e-4), 1) * np.exp(-np.maximum(t - a, 0) / d)


def swp(f0, f1, d, p=1.0):
    t = np.linspace(0, 1, int(d * SR))
    f = f0 * (f1 / f0) ** (t ** p)
    return np.sin(2 * np.pi * np.cumsum(f) / SR)


fx = np.zeros((N + SR * 8, 2))


def put(x, t, g=1.0, pan=0.0, why=""):
    if x.ndim == 1:
        x = np.stack([x * math.cos((pan + 1) * math.pi / 4), x * math.sin((pan + 1) * math.pi / 4)], 1) * 1.2
    i = int(max(0, t) * SR)
    if i >= len(fx):
        return
    fx[i:i + len(x)] += x[: len(fx) - i] * g
    if why:
        LOG.append({"t": round(float(t), 2), "sound": why})


def noise(d):
    return rng.normal(0, 1, int(d * SR))


def verb(x, d=2.4, w=0.3):
    ir = rng.normal(0, 1, (int(d * SR), 2)) * np.exp(-np.arange(int(d * SR)) / SR / (d / 5))[:, None]
    ir = filt(ir, 200, 5000)
    ir /= np.sqrt((ir ** 2).sum(0))
    x = x if x.ndim == 2 else np.stack([x, x], 1)
    y = np.vstack([x, np.zeros((len(ir), 2))])
    for c in (0, 1):
        y[:, c] += w * np.pad(fftconvolve(x[:, c], ir[:, c]), (0, 1))[: len(y)]
    return y


def ping(f, d=0.6, h=(1, 0.4, 0.2)):
    t = np.arange(int(d * SR)) / SR
    return sum(a * np.sin(2 * np.pi * f * (k * 2.01 + 1) * t) for k, a in enumerate(h)) * env(len(t), 0.003, d / 4)


def swell(t, g, why, f=55, d=3.2):
    put(verb(swp(f, f * 0.98, d) * env(int(d * SR), 0.6, d / 3)), t - 0.4, g, why=why)


def whoosh(t, g, why, up=True, d=1.3):
    x = noise(d)
    n = len(x)
    u = np.linspace(0, 1, n)
    y = np.zeros(n)
    lo, hi = (250, 4200) if up else (4200, 250)
    for k in range(6):
        c = lo * (hi / lo) ** (k / 5)
        y += filt(x, c * 0.8, c * 1.25) * np.exp(-((u * 5 - k) ** 2) / 0.9)
    y *= np.sin(np.pi * u) ** 1.5
    put(np.stack([y * (1 - 0.35 * u), y * (0.65 + 0.35 * u)], 1), t - d * 0.6, g, why=why)


def boom(t, g, why, f=58):
    d = 2.6
    put(verb(swp(f * 1.7, f * 0.55, d, 0.35) * env(int(d * SR), 0.004, 0.55)), t, g, why=why)


def S(i):
    return SCH[f"S{i:02d}"]["t0"]


def cue(p, w, k=0):
    return film.cue_time(p, w, k)


# ---- cues tied to picture events (shot numbers follow film.py) ----
imp = dec("platform/longform/v2/audio/sfx/SFX_IMPACT.mp3")
imp /= np.abs(imp).max()
t_imp = cue("p01", "but")
boom(0.15, 0.55, "opening hit as the two galaxies appear")
whoosh(S(2), 0.35, "fly along the tidal tail")
for k in range(10):
    put(verb(ping(520 * 2 ** (k / 10), 0.25)), S(3) + 0.3 + k * 0.22, 0.05, -0.6 + 0.12 * k)
LOG.append({"t": round(S(3), 2), "sound": "rising ticks while the tagged star is flung out"})
whoosh(S(4), 0.25, "illustration plates arrive")
put(imp, t_imp - 0.05, 0.5, why="the single recorded impact: 'it may never happen'")
boom(t_imp, 0.6, "sub under the impact", 44)
put(verb(ping(660, 1.6)), S(6) + 0.6, 0.12, -0.4, "Milky Way label")
put(verb(ping(990, 1.6)), S(6) + 2.0, 0.12, 0.4, "Andromeda label")
for k in range(24):
    put(ping(1800 + 900 * rng.random(), 0.12), S(8) + 0.3 + k * 0.09, 0.035, rng.uniform(-0.9, 0.9))
LOG.append({"t": round(S(8), 2), "sound": "data blips as catalogued stars are boxed"})
x = filt(noise(3.0), 2500, 7000) * np.linspace(0, 1, 3 * SR) ** 2
put(verb(x), S(9), 0.03, why="paper-like hiss under the 1899 plate")
put(verb(swp(1200, 1800, 1.4) * env(int(1.4 * SR), 0.4, 0.5)), S(10) + 2.4, 0.09, why="tone rising as the spectrum shifts blue")
whoosh(S(11) + 0.5, 0.4, "approach arrow")
for k in range(5):
    put(verb(ping(1046, 0.5)), S(12) + 1.4 + k * 2.6, 0.07, why="Cepheid brightens" if k == 0 else "")
swell(S(14) + 0.8, 0.3, "distance line draws across")
put(verb(ping(587, 1.2)), S(16) + 0.7, 0.12, -0.3, "line-of-sight arrow")
put(verb(ping(392, 1.2)), S(16) + 4.3, 0.12, 0.4, "sideways arrow")
whoosh(S(17) + 2.0, 0.35, "the balls fly past", d=2.0)
swell(S(19) + 0.6, 0.35, "space expands", 41, 5.0)
swell(S(20) + 0.8, 0.4, "halo appears", 49, 4.0)
whoosh(S(21), 0.3, "into the encounter")
whoosh(S(22), 0.2, "real galaxy pairs")
boom(S(23) + 1.0, 0.3, "first pass in the model")
whoosh(S(25), 0.2, "Hubble mosaic")
for k in range(3):
    put(verb(ping(1320, 0.4)), S(25) + 1.5 + k * 0.9, 0.08, -0.5 + k * 0.5, "field marker" if k == 0 else "")
t = S(26) + 1.1
while t < S(27) - 0.3:
    put(ping(760, 0.09, (1,)), t, 0.09)
    t += 1.1
LOG.append({"t": round(S(26), 2), "sound": "one click per epoch blink"})
put(verb(ping(293, 1.5)), S(27) + 0.9, 0.14, why="17 km/s arrow")
boom(S(28) + (S(29) - S(28)) * 0.9, 0.35, "first close pass")
swell(S(29) + 1.0, 0.3, "merger remnant", 65)
for k in range(60):
    put(verb(ping(rng.uniform(1600, 4200), 0.1, (1, 0.6)), 0.8), S(30) + 0.5 + (S(31) - S(30) - 1) * rng.random(), rng.uniform(0.012, 0.04), rng.uniform(-1, 1))
LOG.append({"t": round(S(30), 2), "sound": "sparse chimes as the two swarms cross"})
swell(S(33) + 1.0, 0.5, "the Sun swells", 36, 6.0)
for k, f in enumerate((392, 493.9, 587.3)):
    put(verb(ping(f, 0.9)), S(35) + 0.7 + k * 1.0, 0.09, why="chart bars" if k == 0 else "")
put(verb(ping(784, 1.0)), S(36) + 2.0, 0.09, 0.5, "Triangulum label")
put(verb(ping(659, 1.0)), S(36) + 3.4, 0.09, -0.5, "Magellanic Cloud label")
d = S(38) - S(37)
for k in range(90):
    put(ping(900 + 12 * k, 0.07), S(37) + 2.0 + (d - 3.5) * math.sqrt(k / 90), 0.035, rng.uniform(-0.8, 0.8))
LOG.append({"t": round(S(37) + 2, 2), "sound": "ticks accelerate with the counter of futures"})
for i, t in enumerate((S(38), cue("p12", "add"), cue("p12", "add", 1), cue("p12", "all", 1))):
    put(verb(ping((523, 659, 440, 784)[i], 1.0)), t + 0.2, 0.12, -0.6 + 0.4 * i, "probability panel" if i == 0 else "")
whoosh(S(39), 0.3, "split screen")
boom(S(41) + 0.6, 0.3, "2 percent")
swell(S(42) + (S(43) - S(42)) * 0.45, 0.3, "the cloud falls back", 52)
swell(S(43) + 1.0, 0.45, "black hole grows", 33, 4.0)
boom(S(44) + 0.55, 0.45, "2 December 2026")
for k, f in enumerate((440, 554, 880)):
    put(verb(ping(f, 1.1)), S(45) + (0.0, 0.3, 1.4)[k], 0.10, why="bars: 17, 57, 181" if k == 0 else "")
boom(S(45) + 2.2, 0.35, "181 lands")
whoosh(S(46), 0.3, "galaxies glide apart", up=False, d=2.2)
put(verb(ping(330, 1.2)), S(47) + 1.0, 0.12, -0.4, "mass column one")
put(verb(ping(220, 1.6)), S(47) + 3.0, 0.16, 0.4, "mass column two")
put(ping(2900, 0.5, (1,)), S(48) + 3.4, 0.05, why="hair")
for k, t0 in enumerate((1.2, 2.4, 4.0)):
    put(verb(ping((698, 587, 880)[k], 0.8)), S(49) + t0, 0.09, why="proper-motion arrows" if k == 0 else "")
put(ping(180, 0.3), S(50) + 0.55, 0.18, why="preprint stamp")
swell(S(51) + 2.0, 0.3, "error circle tightens", 73, 4.0)
swell(S(54) + 2.0, 0.45, "final pair", 55, 6.0)
fx = fx[:N]
fx[-SR:] *= np.linspace(1, 0, SR)[:, None]

# ---- music: three movements with 3 s cross-fades, lifted in the gaps ----
tt = np.arange(N) / SR


def bed(path, start, t0, t1, fade=3.0):
    y = np.zeros((N, 2))
    src = dec(path, start)
    need = int((t1 - t0 + fade) * SR)
    while len(src) < need:                      # loop with a 4 s overlap if a track is shorter than its movement
        x2 = dec(path)
        ov = 4 * SR
        r = np.linspace(0, 1, ov)[:, None]
        src = np.concatenate([src[:-ov], src[-ov:] * (1 - r) + x2[:ov] * r, x2[ov:]])
    i = int(max(0, t0 - fade / 2) * SR)
    seg = src[: min(need, N - i)].copy()
    f = int(fade * SR)
    seg[:f] *= np.linspace(0, 1, f)[:, None]
    seg[-f:] *= np.linspace(1, 0, f)[:, None]
    y[i:i + len(seg)] = seg
    return y


def lufs(x):
    p = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-af", "ebur128=peak=true", "-f", "null", "-"],
                       input=x.astype(np.float32).tobytes(), capture_output=True).stderr.decode()[-900:]
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", p)[-1]), float(re.findall(r"Peak:\s+(-?[\d.]+|-inf) dBFS", p)[-1])


def level(x, I):
    return x * 10 ** ((I - lufs(x)[0]) / 20)


a, b = cue("p03", 0), cue("p11", 0)
c = cue("p15", 0)
parts = [(f"platform/longform/v2/audio/music/MUSIC_DOC_HEART.mp3", 20.0, 0.0, a), (f"{assets}/music_echoes.mp3", 0.0, a, b),
         (f"{assets}/music_long.mp3", 0.0, b, c), ("platform/longform/v2/audio/music/MUSIC_DOC_HEART.mp3", 40.0, c, TOTAL)]
mus = np.zeros((N, 2))
for path, start, t0, t1 in parts:
    y = bed(path, start, t0, t1)
    on = y[np.abs(y).max(1) > 1e-4]
    mus += y * 10 ** ((-26.5 - lufs(on)[0]) / 20)

voice = dec(voice_file)[:N]
voice = np.vstack([voice, np.zeros((max(0, N - len(voice)), 2))])
voice = filt(voice, 65)
voice = level(voice, -18.0)
# envelope of speech: music rises in the gaps and at the start and end, holds about 9-10 dB under the voice otherwise
e = np.sqrt(np.clip(filt(voice[:, :1] ** 2, None, 1.2), 0, None))[:, 0]
e = np.clip(e / np.percentile(e, 80), 0, 1)
e = uniform_filter1d(e, int(0.5 * SR))
g_db = 4.5 * (1 - e)
g_db += np.interp(tt, [0, 1.0, TOTAL - 9, TOTAL - 4, TOTAL], [2.0, 0, 0, 4.0, 2.0])
g_db -= 8 * np.exp(-((tt - (t_imp - 0.7)) / 0.45) ** 2)      # the bed drops out just before the impact
mus *= 10 ** (g_db / 20)[:, None]
mus[-SR * 2:] *= np.linspace(1, 0, SR * 2)[:, None]
fx = level(fx, -27.0)
fx *= 10 ** (-2.0 * e / 20)[:, None]
fx = np.tanh(fx / 0.5) * 0.5


def limit(x, lim_db=-2.0):
    lim = 10 ** (lim_db / 20)
    need = np.minimum(1, lim / np.maximum(np.abs(x).max(1), 1e-9))
    return x * uniform_filter1d(minimum_filter1d(need, 481), 241)[:, None]


x = voice + mus + fx
gain_total = 1.0
for _ in range(4):
    I, P = lufs(x)
    k = 10 ** ((-16.8 - I) / 20)
    x = limit(x * k)


def save(n, y):
    with wave.open(f"{out}/{n}.wav", "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((y.clip(-1, 1) * 32767).astype("<i2").tobytes())


for n, y in (("mix", x), ("voice", voice), ("music", mus), ("sfx", fx)):
    save(n, y)
speech = e > 0.5
under = 20 * math.log10(math.sqrt(np.mean(voice[speech] ** 2)) / math.sqrt(np.mean(mus[speech] ** 2)))
json.dump({"mix_I_peak": lufs(x), "voice_I_peak": lufs(voice), "music_I_peak": lufs(mus), "sfx_I_peak": lufs(fx),
           "music_below_voice_db_during_speech": round(under, 1), "sfx_cues": sorted(LOG, key=lambda c_: c_["t"]),
           "music_sections": [dict(track=os.path.basename(p), start=round(t0, 1), end=round(t1, 1)) for p, _, t0, t1 in parts]},
          open(f"{out}/audio-levels.json", "w"), indent=1)
print(open(f"{out}/audio-levels.json").read()[:500])
