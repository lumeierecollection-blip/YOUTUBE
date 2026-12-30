"""Sound for the hedge Short. Foley is synthesised here and placed on the picture's own cue times (data.json); paper and impact are the library's CC0 files; music is Kevin MacLeod, "On the Passing of Time" (CC BY 3.0).
mix.py <data.json> <voice> <music> <paper> <impact> <out.wav> <stems-dir>"""
import sys, json, subprocess, numpy as np, os
SR = 48000; D = json.load(open(sys.argv[1])); c = D["cue"]; N = int(D["dur"] * SR); rnd = np.random.default_rng(4)
def load(p, ss=0, t=None):
    a = ["ffmpeg", "-v", "error", "-ss", str(ss)] + (["-t", str(t)] if t else []) + ["-i", p, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"]
    return np.frombuffer(subprocess.run(a, capture_output=True, check=True).stdout, np.float32).astype(float)
def bp(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(X * (1 / (1 + (lo / np.maximum(f, 1)) ** 4)) * (1 / (1 + (f / hi) ** 4)), len(x))
def env(n, pts): return np.interp(np.arange(n) / SR, [p[0] for p in pts], [p[1] for p in pts])
fx = np.zeros(N + SR * 3)
def put(x, t, g=1.0):
    i = int(t * SR); x = x[max(0, -i):]; i = max(i, 0); x = x[:len(fx) - i]; fx[i:i + len(x)] += x * g
def rustle(d, pts, dens, lo=1800, hi=9000):      # leaf and twig grains, not a whoosh
    n = int(d * SR); y = np.zeros(n + 6000); e = env(n, pts)
    for i in np.sort(rnd.integers(0, n, int(dens * d))):
        m = int(rnd.uniform(.004, .045) * SR); g = rnd.standard_normal(m) * np.exp(-np.linspace(0, 5, m)) * rnd.uniform(.2, 1) * e[i]; y[i:i + m] += g[:len(y) - i]
    return bp(y, lo, hi)
def modal(fs, ds, amp, d=.6):
    t = np.arange(int(d * SR)) / SR; return sum(a * np.sin(2 * np.pi * f * t + rnd.uniform(0, 6)) * np.exp(-t / q) for f, q, a in zip(fs, ds, amp))
def knock(f=260, d=.07, g=1): return g * (modal([f, f * 2.3, f * 4.1], [d, d * .5, d * .25], [1, .5, .25], .3) + .25 * np.pad(rnd.standard_normal(300) * np.exp(-np.linspace(0, 6, 300)), (0, int(.3 * SR) - 300)))
def coin(): f = rnd.uniform(3300, 4700); return modal([f, f * 1.53, f * 2.21], [.09, .06, .035], [1, .6, .4], .35)
def thud(f=62, q=.13): t = np.arange(int(.6 * SR)) / SR; return np.sin(2 * np.pi * (f * t + 26 * .03 * (1 - np.exp(-t / .03)))) * np.exp(-t / q) + .18 * bp(rnd.standard_normal(len(t)) * np.exp(-t / .03), 200, 1800)
def wind(d, pts, lo, hi): return bp(rnd.standard_normal(int(d * SR)), lo, hi) * env(int(d * SR), pts)
G0 = c["salt"] - .30; G1 = c["guarded"] - .05
put(rustle(c["india"] + .5, [(0, .55), (1.0, .8), (c["india"], 1), (c["india"] + .5, 0)], 320), 0, .42)                                  # the hedge grows
put(thud(70, .16), c["hedge1"], .42)                                                                                                    # the total lands on "hedge"
put(wind(1.1, [(0, 0), (.75, 1), (.95, .5), (1.1, 0)], 250, 1500), G0 - .72, .9); put(thud(52, .2), c["salt"], .8); put(rustle(.7, [(0, 1), (.7, 0)], 500, 900, 5000), c["salt"], .35)   # dive, touch down in the salt
put(wind(G1 - G0, [(0, 0), (.4, 1), (G1 - G0 - .3, 1), (G1 - G0, 0)], 180, 700), G0, .16)                                                # open air while we are on the ground
put(rustle(1.0, [(0, 0), (.45, 1), (1.0, 0)], 700), c["this2"] - .35, .55)                                                               # the camera brushes over the top
for i in range(26): put(coin(), c["heavily"] - .02 + i * .013 + rnd.uniform(0, .02), .11 * rnd.uniform(.5, 1))
put(thud(58, .22), c["heavily"] + .16, .95); put(knock(170, .1), c["heavily"] + .16, .3)                                                 # rupees drop, the beam slams over
for i in range(6): put(knock(300 + i * 38, .05), c["up"] - .03 + i * .07, .16 + .02 * i)                                                 # the staff goes up foot by foot
put(wind(.9, [(0, 0), (.35, 1), (.9, 0)], 250, 1300), G1 - .2, .55)
n = 22
for i in range(n): put(knock(520 + rnd.uniform(-60, 60), .03), c["guarded"] + .15 + (c["men"] + .2 - c["guarded"]) * (i / n) ** .8, .10)       # posts driven in along the line
pap = load(sys.argv[4]); pk = int(np.argmax(np.abs(pap))); pap = pap[max(0, pk - 4000):pk + 16000]; pap = pap / (np.abs(pap).max() + 1e-9) * np.exp(-np.linspace(0, 4, len(pap)))
imp = load(sys.argv[5]); imp = imp / (np.abs(imp).max() + 1e-9)
for t in (c["oneman"] + .06, c["helped"] + .02): put(pap, t - .05, .42); put(knock(140, .05), t + .02, .3)                                 # prints laid on the map
d = .45; put(bp(rnd.standard_normal(int(d * SR)), 1500, 5200) * env(int(d * SR), [(0, 0), (.05, 1), (.2, .55), (.3, .95), (d, 0)]), c["found"] - .05, .22)      # pencil ring
put(knock(120, .09), c["independence"], .5); put(imp[:int(1.6 * SR)], c["ended"] + .05, .42)                                              # two stamps, the second heavier
wd = c["vanished"] + .55 - c["hedge2"] + .1; put(rustle(wd, [(0, .2), (wd * .5, 1), (wd, .05)], 260, 900, 4200), c["hedge2"] - .1, .5)     # dry crackle as it goes
fx = fx[:N]
v = load(sys.argv[2]); v = np.pad(v, (0, max(0, N - len(v))))[:N]
m = load(sys.argv[3], float(os.environ.get("MUSIC_SS", "0")), D["dur"] + .1); m = np.pad(m, (0, max(0, N - len(m))))[:N]
m *= env(N, [(0, .75), (.6, .85), (G0, .85), (G0 + .3, .55), (c["heavily"], .7), (c["guarded"], 1), (c["oneman"], .8), (c["but"] - .1, .6), (c["but"] + .5, 1.05), (c["ended"], 1.15), (c["hedge2"] - .15, 1.1), (c["hedge2"] + .5, .45), (c["vanished"] + .3, .22), (D["dur"], .5)])
def lufs(x, name):
    p = f"{sys.argv[7]}/{name}.wav"; subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "pcm_s16le", p], input=(x * .5).astype(np.float32).tobytes(), check=True)
    e = subprocess.run(["ffmpeg", "-nostats", "-i", p, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr; return float(e.rsplit("I:", 1)[1].split()[0]) + 6.02
os.makedirs(sys.argv[7], exist_ok=True); T = dict(voice=-18.5, music=-27.5, sfx=-27.0); out = 0; rep = {}
for n_, x in (("voice", v), ("music", m), ("sfx", fx)):
    L = lufs(x, n_); y = x * 10 ** ((T[n_] - L) / 20); rep[n_] = T[n_]; lufs(y, n_); out = out + y
out = np.tanh(out / .8) * .8 if np.abs(out).max() > .8 else out
f = int(.012 * SR); out[-f:] *= np.linspace(1, 0, f); L = lufs(out, "pre"); print("pre", L, rep)
subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-af", f"volume={-18 - L}dB,alimiter=limit=0.8:level=false", "-ac", "2", sys.argv[6]], input=out.astype(np.float32).tobytes(), check=True)
