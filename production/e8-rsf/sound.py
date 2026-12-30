"""Music bed + sound effects, timed from the same timeline as the picture. python sound.py WORDS VOICE.mp3 REPO OUT_DIR
Music: "Heart of Nowhere", Kevin MacLeod, CC BY 3.0 (file already in the repo). Impact: "Low impact.wav", AudioPapkin, CC0. Everything else is synthesised here."""
import json, math, os, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from scipy.signal import butter, sosfilt
import rsfcam as R
SR = 48000; words, vfile, repo, out = sys.argv[1:5]; os.makedirs(out, exist_ok=True)
T = R.Timeline(words); L = T.L; N = int(T.total * SR); rng = np.random.default_rng(11)
def dec(f, ss=0, d=None):
    r = subprocess.run(["ffmpeg", "-v", "error", "-ss", str(ss), "-i", f, *(["-t", str(d)] if d else []), "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout; return np.frombuffer(r, np.float32).reshape(-1, 2).astype(float)
def filt(x, lo=None, hi=None, o=2):
    if lo and hi: s = butter(o, [lo, hi], "band", fs=SR, output="sos")
    elif lo: s = butter(o, lo, "high", fs=SR, output="sos")
    else: s = butter(o, hi, "low", fs=SR, output="sos")
    return sosfilt(s, x, axis=0)
def env(n, a, d): t = np.arange(n) / SR; return np.minimum(t / max(a, 1e-4), 1) * np.exp(-np.maximum(t - a, 0) / d)
def swp(f0, f1, d, p=1.): t = np.linspace(0, 1, int(d * SR)); f = f0 * (f1 / f0) ** (t ** p); return np.sin(2 * np.pi * np.cumsum(f) / SR)
fx = np.zeros((N + SR * 6, 2)); LOG = []
def put(x, t, g=1., pan=0., why=""):
    if x.ndim == 1: x = np.stack([x * math.cos((pan + 1) * math.pi / 4), x * math.sin((pan + 1) * math.pi / 4)], 1) * 1.2
    i = int(max(0, t) * SR); fx[i:i + len(x)] += x[: len(fx) - i] * g
    if why: LOG.append({"t": round(t, 2), "sound": why})
def noise(d): return rng.normal(0, 1, int(d * SR))
def verb(x, d=2.2, w=.3):
    ir = rng.normal(0, 1, (int(d * SR), 2)) * np.exp(-np.arange(int(d * SR)) / SR / (d / 5))[:, None]; ir = filt(ir, 200, 5000); ir /= np.sqrt((ir ** 2).sum(0)); x = x if x.ndim == 2 else np.stack([x, x], 1)
    n = len(x) + len(ir); return np.vstack([x, np.zeros((len(ir), 2))]) + w * np.stack([np.fft.irfft(np.fft.rfft(x[:, c], n) * np.fft.rfft(ir[:, c], n), n) for c in (0, 1)], 1)
imp = dec(f"{repo}/platform/longform/v2/audio/sfx/SFX_IMPACT.mp3"); imp /= abs(imp).max()
def boom(t, g, why, f=62):
    d = 2.2; n = int(d * SR); s = swp(f * 1.7, f * .55, d, .35) * env(n, .004, .5); put(verb(s, 2.4, .25), t, .85 * g); put(imp, t, .6 * g, why=why)
def rise(t0, t1, g, why, lo=300, hi=6500):
    d = t1 - t0; x = noise(d); n = len(x); u = np.linspace(0, 1, n); y = np.zeros(n)
    for k in range(6): c = lo * (hi / lo) ** (k / 5); y += filt(x, c * .8, c * 1.25) * np.exp(-((u * 5 - k) ** 2) / .9)
    y *= u ** 2.2 * np.minimum((1 - u) / .02, 1); put(np.stack([y * (1 - .3 * u), y * (.7 + .3 * u)], 1), t0, g, why=why)
def ping(f, d=.5, h=(1, .4, .2)): t = np.arange(int(d * SR)) / SR; return sum(a * np.sin(2 * np.pi * f * (k * 2.01 + 1) * t) for k, a in enumerate(h)) * env(len(t), .002, d / 4)
# 1 hook: the giant is already there; the real Moon winks out
boom(0.0, .75, "deep hit: Saturn on frame 0"); x = noise(L[2] + 1.0); n = len(x); tt = np.arange(n) / SR
sea = filt(x, 180, 1400) * (.45 + .4 * np.sin(2 * np.pi * tt / 3.1 - 1) ** 2)
sea = sea * np.minimum(tt / .05, 1) * np.clip((L[2] + .6 - tt) / 1.2, 0, 1); put(np.stack([sea, np.roll(sea, 900)], 1), 0, .16, why="sea around the boat (fades as the camera leaves the water)")
put(swp(1500, 240, .34, .8) * np.linspace(0, 1, int(.34 * SR)) ** 2, .46, .22, -.5, "the real Moon is swallowed")
# 2 seventy-five Moons landing
for k in range(R.N_MOONS):
    f = 420 * 2 ** (k / 75 * 1.6); put(ping(f, .16, (1, .5, .3)), R.a_moon_t(T, k), .16 + .10 * k / 75, -.8 + 1.6 * k / 75)
LOG.append({"t": round(R.a_moon_t(T, 0), 2), "sound": "75 ticks, one per Moon, rising in pitch and moving left to right"}); boom(R.a_moon_t(T, 74), .45, "count lands on 75", 80); put(verb(ping(880, 1.2)), R.a_moon_t(T, 74), .10)
# 3 rings close
d = 1.95; m = int(d * SR); u = np.linspace(0, 1, m); y = sum(np.sin(2 * np.pi * np.cumsum(f0 * (1 - .5 * u ** 1.5)) / SR) for f0 in (392, 523, 659)) * .33 * np.minimum(u / .1, 1) * (1 - u) ** .6 * (.55 + .45 * np.sign(np.sin(2 * np.pi * (6 + 10 * u) * u * d)))
put(verb(filt(y, 200, 3000)), L[2] + .12, .34, why="falling, pulsing chord while the rings close"); put(verb(ping(2637, 1.4, (1, .2)), 2.6, .6), L[2] + 2.02, .10, why="thin glass note: rings edge-on, gone")
rise(T.tC - .85, T.tC + .04, .55, "dive into the ring plane")
# 4 inside the ring: rumble and ice
boom(T.tC, .55, "we enter the ring", 48); d = T.tD - T.tC; x = filt(noise(d), 35, 170) * np.minimum(np.linspace(0, d, int(d * SR)) / .1, 1) * np.linspace(1, .35, int(d * SR)); put(np.stack([x, np.roll(x, 2000)], 1), T.tC, .16, why="low rumble of the fly-through")
for j in range(46):
    t = T.tC + d * rng.random() ** 1.6; f = rng.uniform(1700, 5200); put(verb(ping(f, .10, (1, .7, .5)), .8, .3), t, rng.uniform(.04, .15) * (1.15 - (t - T.tC) / d), rng.uniform(-1, 1))
LOG.append({"t": round(T.tC, 2), "sound": "ice chips passing left and right"})
put(ping(300, .12), L[3] + 1.35, .10); put(ping(450, .12), L[3] + 1.78, .10, why="10 m bracket opens"); boom(T.word("ten") - .04, .38, '"10 m" lands', 90)
# 5 tides
rise(T.tD - .30, T.tD + .02, .25, "leave the ring", 500, 4000); put(verb(ping(660, .6)), L[4] + .40, .18, why="x1: the Moon's pull, one small note")
boom(L[5] - .02, 1.05, "x7,700: the ocean is dragged out", 52); d = 2.6; x = noise(d); n = len(x); u = np.arange(n) / SR; w_ = filt(x, 90, 900) * np.minimum(u / .12, 1) * np.exp(-u / .9) * (1 + .5 * np.cos(9 * u)); put(np.stack([w_, np.roll(w_, 1500)], 1), L[5], .34, why="water surge, following the bulge's wobble")
# 6 we are the moon
rise(L[6] - .1, L[6] + 1.25, .22, "swing round to reveal Saturn behind Earth", 200, 2500); put(verb(swp(55, 55, 3.2) * env(int(3.2 * SR), .5, 1.1)), L[6] + 1.0, .40, why="low swell as Saturn enters")
for j, f in enumerate((392, 493.9, 587.3, 784)): put(verb(ping(f, .8)), L[7] - .15 + .12 * j, .15, -.6 + .4 * j)
LOG.append({"t": round(L[7] - .15, 2), "sound": "four notes, one per moon orbit"}); put(verb(ping(1174.7, 1.6)), T.word("dione"), .24, .3, "Dione's orbit lights up")
rise(T.end_voice + .1, T.total, .55, "fall back to Earth, cut by the opening hit on the loop")
fx = fx[:N]; fx[-240:] *= np.linspace(1, 0, 240)[:, None]
# music: slow choir and strings, dipped where the rings vanish, lifted at the tide and the reveal
mus = dec(f"{repo}/platform/longform/v2/audio/music/MUSIC_DOC_HEART.mp3", float(os.environ.get("MUS_SS", "134")), T.total + .1)[:N]; mus = np.vstack([mus, np.zeros((N - len(mus), 2))]); tt = np.arange(N) / SR
g = np.interp(tt, [0, .25, L[2] + 1.6, L[2] + 2.1, T.tC, T.tC + .3, L[5] - .1, L[5], L[6], L[6] + 1.2, T.end_voice, T.total], [.5, .85, .85, .30, .35, .85, .8, 1.15, 1.0, 1.25, 1.25, .5]); mus = mus * g[:, None]
bt = T.tC + .3; j = 0      # a soft heartbeat under the ring flight and the tide, growing until the reveal lets go of it
while bt < L[6] + .1:
    p_ = swp(74, 42, .30, .5) * env(int(.30 * SR), .004, .07); i0 = int(bt * SR); mus[i0:i0 + len(p_)] += p_[:, None] * (.05 + .13 * R.ss(bt, T.tC, L[6])) * (1 if j % 2 == 0 else .55); bt += .425 if j % 2 else .425; j += 1
voice = dec(vfile, -T.lead)[:N]; voice = np.vstack([voice, np.zeros((max(0, N - len(voice)), 2))]).mean(1, keepdims=True).repeat(2, 1)
voice = filt(voice, 65)
import wave
def lufs(x):
    p = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-af", "ebur128=peak=true", "-f", "null", "-"], input=x.astype(np.float32).tobytes(), capture_output=True).stderr.decode()[-900:]
    import re; return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", p)[-1]), float(re.findall(r"Peak:\s+(-?[\d.]+|-inf) dBFS", p)[-1])
def level(x, I): return x * 10 ** ((I - lufs(x)[0]) / 20)
voice = level(voice, -18.6); mus = level(mus, -26.5); fx = level(fx, -25.0)
e = np.sqrt(filt((voice[:, :1] ** 2), None, 5).clip(0)); e = (e / np.percentile(e, 90)).clip(0, 1); mus *= 10 ** (-2.5 * e / 20); fx *= 10 ** (-2.5 * e / 20)
pk = np.abs(fx).max(); fx = np.tanh(fx / .5) * .5
x = voice + mus + fx
for _ in range(4):
    I, P = lufs(x); x = x * 10 ** ((-18.0 - I) / 20); lim = 10 ** (-2.0 / 20); a = np.abs(x).max(1); need = np.minimum(1, lim / np.maximum(a, 1e-9))
    from scipy.ndimage import minimum_filter1d, uniform_filter1d
    x *= uniform_filter1d(minimum_filter1d(need, 481), 241)[:, None]
def save(n, y): w = wave.open(f"{out}/{n}.wav", "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y.clip(-1, 1) * 32767).astype("<i2").tobytes()); w.close()
for n, y in (("mix", x), ("voice", voice), ("music", mus), ("sfx", fx)): save(n, y)
json.dump({"mix": lufs(x), "voice": lufs(voice), "music": lufs(mus), "sfx": lufs(fx), "sfx_cues": sorted(LOG, key=lambda c: c["t"])}, open(f"{out}/levels.json", "w"), indent=1); print(open(f"{out}/levels.json").read()[:400])
