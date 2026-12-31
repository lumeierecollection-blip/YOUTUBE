#!/usr/bin/env python3
"""Mix narration, music bed and effects into separate stems plus a master.

    python mix.py JOB.json TIMING.json VOICE.wav OUT_DIR

job.audio = {
 "target_lufs": -17, "bed_db_under_voice": 9, "duck_db": 2.5,
 "music": [{"file": "repo:platform/longform/v2/audio/music/MUSIC_DOC_HEART.mp3", "from": "start", "to": "end", "offset": 0, "gain_db": 0,
            "credit": "Title, artist, licence"}],
 "sfx":   [{"at": "p2+0.1", "synth": "impact|boom|whoosh|riser|tick|ping|rumble", "gain_db": 0, "pan": 0, "why": "picture event"},
           {"at": "word:Saturn", "file": "repo:platform/longform/v2/audio/sfx/SFX_PAPER.mp3", "gain_db": -6, "why": "..."}]}
Outputs OUT/voice.wav music.wav sfx.wav mix.wav (48 kHz stereo, all stems at the master's gain) and audio-report.json.
Loudness and peaks are measured by ffmpeg; nothing here has been LISTENED to."""
import json
import math
import pathlib
import re
import subprocess
import sys
import wave

import numpy as np
from scipy.signal import butter, sosfilt

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import common as C  # noqa: E402

SR = 48000
rng = np.random.default_rng(7)


def dec(f, ss=0.0):
    r = subprocess.run(["ffmpeg", "-v", "error", "-ss", str(ss), "-i", str(f), "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    return np.frombuffer(r, np.float32).reshape(-1, 2).astype(float)


def measure(x):
    p = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-af", "ebur128=peak=true", "-f", "null", "-"],
                       input=x.astype(np.float32).tobytes(), capture_output=True).stderr.decode(errors="replace")
    tail = p[p.rfind("Summary:"):]
    i = re.search(r"I:\s+(-?[\d.]+) LUFS", tail)
    pk = re.search(r"Peak:\s+(-?[\d.]+|-inf) dBFS", tail)
    return (float(i.group(1)) if i else -70.0), (float(pk.group(1)) if pk and pk.group(1) != "-inf" else -120.0)


def db(g):
    return 10 ** (g / 20)


def filt(x, lo=None, hi=None):
    if lo and hi:
        s = butter(2, [lo, hi], "band", fs=SR, output="sos")
    else:
        s = butter(2, lo or hi, "high" if lo else "low", fs=SR, output="sos")
    return sosfilt(s, x, axis=0)


def env(n, a, d):
    t = np.arange(n) / SR
    return np.minimum(t / max(a, 1e-4), 1) * np.exp(-np.maximum(t - a, 0) / d)


def sweep(f0, f1, d):
    t = np.linspace(0, 1, int(d * SR))
    return np.sin(2 * np.pi * np.cumsum(f0 * (f1 / f0) ** t) / SR)


def synth(kind):
    if kind in ("impact", "boom"):
        s = sweep(110, 34, 2.0) * env(int(2.0 * SR), .004, .45)
        n = filt(rng.normal(0, 1, len(s)), hi=900) * env(len(s), .002, .09)
        return s + n * .5
    if kind == "whoosh":
        n = int(.8 * SR)
        return filt(rng.normal(0, 1, n), 400, 3500) * np.sin(np.pi * np.linspace(0, 1, n)) ** 2
    if kind == "riser":
        n = int(2.0 * SR)
        u = np.linspace(0, 1, n)
        return filt(rng.normal(0, 1, n), 300, 6000) * u ** 2.5 * np.minimum((1 - u) / .02, 1) * .6 + sweep(200, 900, 2.0) * u ** 2 * .3
    if kind == "tick":
        n = int(.05 * SR)
        return filt(rng.normal(0, 1, n), 2000, 9000) * env(n, .001, .008)
    if kind == "ping":
        t = np.arange(int(1.2 * SR)) / SR
        return (np.sin(2 * np.pi * 880 * t) + .35 * np.sin(2 * np.pi * 2210 * t)) * env(len(t), .003, .3)
    if kind == "rumble":
        n = int(3.0 * SR)
        return filt(rng.normal(0, 1, n), 30, 160) * np.sin(np.pi * np.linspace(0, 1, n))
    raise SystemExit(f"unknown synth effect {kind!r}")


def main(jobf, timingf, voicef, outdir):
    job = C.load_job(jobf)
    timing = json.loads(pathlib.Path(timingf).read_text(encoding="utf-8"))
    out = pathlib.Path(outdir)
    out.mkdir(parents=True, exist_ok=True)
    au = job.get("audio", {})
    N = int(round(timing["duration"] * SR))

    def fit(x):
        return x[:N] if len(x) >= N else np.vstack([x, np.zeros((N - len(x), 2))])

    voice = fit(dec(voicef))
    voice = filt(voice, lo=65)
    VL = -18.0
    voice *= db(VL - measure(voice)[0])
    e = np.sqrt(np.maximum(filt(voice[:, 0] ** 2, hi=4), 0))
    e = np.clip(e / max(np.percentile(e, 90), 1e-6), 0, 1)
    duck = db(-au.get("duck_db", 2.5) * e)[:, None]

    music, credits = np.zeros((N, 2)), []
    for cue in au.get("music", []):
        a = max(0, C.anchor(cue.get("from", "start"), timing))
        b = min(timing["duration"], C.anchor(cue.get("to", "end"), timing))
        need = int((b - a) * SR)
        if need <= 0:
            continue
        src = dec(C.path(job, cue["file"]), cue.get("offset", 0))
        src = src * db(VL - au.get("bed_db_under_voice", 9) - measure(src)[0] + cue.get("gain_db", 0))
        xf = min(int(3 * SR), len(src) // 3)
        bed = src.copy()
        while len(bed) < need:                       # loop with a 3 s equal-power crossfade
            u = np.linspace(0, math.pi / 2, xf)[:, None]
            bed[-xf:] = bed[-xf:] * np.cos(u) + src[:xf] * np.sin(u)
            bed = np.vstack([bed, src[xf:]])
        bed = bed[:need]
        f = min(int(cue.get("fade_s", 1.5) * SR), need // 2)
        if f:
            bed[:f] *= np.linspace(0, 1, f)[:, None]
            bed[-f:] *= np.linspace(1, 0, f)[:, None]
        i = int(a * SR)
        n = min(len(bed), N - i)
        music[i:i + n] += bed[:n]
        credits.append(cue.get("credit", str(cue["file"])))
    music *= duck

    sfx, log = np.zeros((N, 2)), []
    for s in au.get("sfx", []):
        t = max(0, C.anchor(s["at"], timing))
        x = dec(C.path(job, s["file"])) if s.get("file") else synth(s["synth"])
        if x.ndim == 1:
            x = np.stack([x, x], 1)
        x = x / max(np.abs(x).max(), 1e-9) * db(-9 + s.get("gain_db", 0))
        pan = s.get("pan", 0)
        x = x * np.array([min(1, 1 - pan), min(1, 1 + pan)])
        i = int(t * SR)
        n = min(len(x), N - i)
        if n > 0:
            sfx[i:i + n] += x[:n]
            log.append({"t": round(t, 2), "sound": s.get("synth") or pathlib.Path(s["file"]).name, "why": s.get("why", "")})
    sfx *= np.sqrt(duck)

    target = au.get("target_lufs", -17)
    g = db(target - measure(voice + music + sfx)[0])
    voice, music, sfx = voice * g, music * g, sfx * g
    mix = voice + music + sfx
    # limiter: ffmpeg alimiter at about -2 dBFS keeps the true peak under -1 dBTP
    lim = subprocess.run(["ffmpeg", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-af",
                          "alimiter=limit=0.79:level=false:attack=5:release=80", "-f", "f32le", "-"],
                         input=mix.astype(np.float32).tobytes(), capture_output=True, check=True).stdout
    mix = np.frombuffer(lim, np.float32).reshape(-1, 2).astype(float)
    report = {"duration_s": round(N / SR, 3), "music_credits": credits, "sfx": log, "listened": False, "stems": {}}
    for name, x in (("voice", voice), ("music", music), ("sfx", sfx), ("mix", mix)):
        with wave.open(str(out / f"{name}.wav"), "wb") as w:
            w.setnchannels(2)
            w.setsampwidth(2)
            w.setframerate(SR)
            w.writeframes((np.clip(x, -1, 1) * 32767).astype("<i2").tobytes())
        lu, pk = measure(x)
        report["stems"][name] = {"lufs": lu, "true_peak_dbfs": pk}
    (out / "audio-report.json").write_text(json.dumps(report, indent=1), encoding="utf-8")
    print(json.dumps(report["stems"]))


if __name__ == "__main__":
    main(*sys.argv[1:5])
