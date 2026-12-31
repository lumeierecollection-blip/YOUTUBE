#!/usr/bin/env python3
"""The job's prepare hook (GitHub Actions only): archival assets, fonts, synthesised effects and the music bed -> $LF_BUILD."""
import glob, json, os, shutil, subprocess, sys, tempfile, wave
import numpy as np
from scipy.signal import butter, sosfilt
B = os.environ["LF_BUILD"]; T = json.load(open(os.environ["LF_TIMING"])); here = os.path.dirname(os.path.abspath(__file__)); SR = 48000; rng = np.random.default_rng(5)
subprocess.run([sys.executable, f"{here}/fetch_assets.py", B], check=True)
shutil.rmtree(f"{B}/raw", ignore_errors=True)

# fonts (SIL OFL) from the fontsource packages
with tempfile.TemporaryDirectory() as d:
    subprocess.run(["npm", "install", "--prefix", d, "--no-audit", "--no-fund", "-s", "@fontsource/playfair-display@5.1.0", "@fontsource/inter@5.1.0", "@fontsource/special-elite@5.1.0"], check=True)
    css = []
    for fam, files in (("playfair-display", ["700.css", "900.css", "700-italic.css"]), ("inter", ["500.css", "800.css"]), ("special-elite", ["400.css"])):
        root = f"{d}/node_modules/@fontsource/{fam}"; shutil.copytree(f"{root}/files", f"{B}/fonts/files", dirs_exist_ok=True)
        css += [open(f"{root}/{f}").read().replace("./files/", "files/") for f in files]
    open(f"{B}/fonts/fonts.css", "w").write("\n".join(css))

def filt(x, lo=None, hi=None):
    s = butter(2, [lo, hi], "band", fs=SR, output="sos") if lo and hi else butter(2, lo or hi, "high" if lo else "low", fs=SR, output="sos")
    return sosfilt(s, x, axis=0)
def noise(d): return rng.normal(0, 1, int(d * SR))
def env(n, a, d): t = np.arange(n) / SR; return np.minimum(t / max(a, 1e-4), 1) * np.exp(-np.maximum(t - a, 0) / d)
def swp(f0, f1, d): u = np.linspace(0, 1, int(d * SR)); return np.sin(2 * np.pi * np.cumsum(f0 * (f1 / f0) ** u) / SR)
def bell(d): return np.sin(np.pi * np.linspace(0, 1, int(d * SR))) ** 2
def save(path, y):
    y = y if y.ndim == 2 else np.stack([y, y], 1)
    with wave.open(path, "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y.clip(-1, 1) * 32767).astype("<i2").tobytes())

os.makedirs(f"{B}/sfx", exist_ok=True)
n = int(.34 * SR); g = np.interp(np.arange(n), np.linspace(0, n, 24), rng.random(24) ** 2)
m = int(.09 * SR); k = int(.8 * SR)
fx = {
    "whoosh": filt(noise(.75), 250, 2600) * bell(.75),
    "move": filt(noise(1.1), 120, 900) * bell(1.1),
    "paper": filt(noise(.34), 1400, 7000) * g * env(n, .02, .11),
    "stamp": swp(150, 48, .5) * env(int(.5 * SR), .002, .09) + .5 * filt(noise(.5), 200, 2500) * env(int(.5 * SR), .001, .025),
    "pencil": filt(noise(.8), 2200, 6500) * (.55 + .45 * np.sin(2 * np.pi * 17 * np.arange(k) / SR)) * bell(.8),
    "marker": filt(noise(.7), 700, 3200) * bell(.7),
    "click": np.sin(2 * np.pi * 1350 * np.arange(m) / SR) * env(m, .001, .012) + filt(noise(.09), 3000, 9000) * env(m, .001, .006),
    "rise": swp(180, 520, 1.1) * bell(1.1) + .25 * filt(noise(1.1), 500, 3000) * bell(1.1),
}
typing = np.zeros(int(1.8 * SR))
for i in range(0, 42, 2):
    s = filt(noise(.03), 1800, 8000) * env(int(.03 * SR), .001, .005) * rng.uniform(.5, 1); j = int(i / 24 * SR); typing[j:j + len(s)] += s
fx["type"] = typing
for name, y in fx.items():
    save(f"{B}/sfx/{name}.wav", y / (np.abs(y).max() + 1e-9) * .9)

# one music bed for the whole film: two soft no-drum pieces alternating with 4 s equal-power crossfades,
# with the film's own envelope (drops out before "A fake", lifts at the verdict and the end)
def dec(f):
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    return np.frombuffer(r, np.float32).reshape(-1, 2).astype(float)
def rms_level(x): return x * (.08 / np.sqrt((x ** 2).mean()))
beds = [rms_level(dec(f"{B}/media/music_passing.ogg")), rms_level(dec(f"{B}/media/music_winter.mp3"))]
N = int(T["duration"] * SR); mus = np.zeros((N + SR * 400, 2)); pos = i = 0; X = 4 * SR
while pos < N:
    b = beds[i % 2].copy(); b[:X] *= np.sin(np.linspace(0, np.pi / 2, X))[:, None]; b[-X:] *= np.cos(np.linspace(0, np.pi / 2, X))[:, None]
    mus[pos:pos + len(b)] += b; pos += len(b) - X; i += 1
mus = mus[:N]; P = T["paragraphs"]; tt = np.arange(N) / SR
pts = [(0, .8), (P[1]["start"] - .6, .9), (P[1]["start"] - .05, .12), (P[1]["start"] + 1.2, .25), (P[2]["start"], 1.0), (P[14]["end"] - 6, 1.0),
       (P[14]["end"], 1.3), (P[15]["start"] + 1, .9), (P[19]["end"], 1.0), (P[19]["end"] + 1.2, 1.6), (T["duration"], 1.2)]
save(f"{B}/bed.wav", mus * np.interp(tt, [p[0] for p in pts], [p[1] for p in pts])[:, None])
print("prepared", B)
