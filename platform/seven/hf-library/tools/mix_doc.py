#!/usr/bin/env python3
"""Documentary mix for The Last Clause (issue #59). Reads the stems and audio-plan.json that build.py (doc_audio.py) wrote.

1. Each stem is levelled on its own (ffmpeg ebur128 measurement, linear gain): voice -18.5 LUFS, music bed (before ducking)
   `music_bed_lufs`, SFX `sfx_lufs`.
2. Voice-keyed sidechain ducking of the music: an envelope follower on the voice (attack / release), music pulled down by
   `depth_db` whenever the voice is above `threshold_db`. The gain curve is saved and reported (measured gain reduction).
3. Sum, final linear gain to -18 LUFS, true peak kept <= -1.5 dBTP (a limiter only if needed, reported).
4. Measured on the result: master I / TP / LRA; every stem as mixed; voice and music loudness inside the speech windows (from
   the narration's word timing) and the gap between them; music outside speech; if the gap is under the target the bed is lowered
   and the mix redone (reported).
Writes OUT/film.mp4 (video copied untouched), OUT/{mix,voice,music,sfx,ambience}.mp3 (stems as mixed), OUT/duck-gain.json, OUT/levels.json.
Usage: mix_doc.py RAW.mp4 STEMS_DIR OUT_DIR
"""
import json, pathlib, re, subprocess, sys, tempfile
import numpy as np

SR = 48000


def pcm(p):
    raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", str(p), "-f", "s16le", "-ac", "1", "-ar", str(SR), "-"])
    return np.frombuffer(raw, dtype=np.int16).astype(np.float64) / 32768.0


def wav(p, y):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "pcm_s24le", str(p)],
                   input=y.astype(np.float32).tobytes(), check=True)


def meas(y):
    """EBU R128 integrated loudness, true peak and LRA of a signal (ffmpeg ebur128, peak=true)."""
    if not np.any(np.abs(y) > 1e-7):
        return {"lufs": None, "true_peak_dbtp": None, "lra": None}
    with tempfile.NamedTemporaryFile(suffix=".wav") as f:
        wav(f.name, y)
        t = subprocess.run(["ffmpeg", "-nostats", "-i", f.name, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
    t = t[t.rfind("Summary:"):]
    g = lambda p: (lambda m: float(m.group(1)) if m else None)(re.search(p, t))
    I = g(r"I:\s+(-?[\d.]+) LUFS")
    return {"lufs": I if I is not None and I > -69 else None, "true_peak_dbtp": g(r"Peak:\s+(-?[\d.inf]+) dBFS"), "lra": g(r"LRA:\s+([\d.]+) LU")}


def level(y, target):
    m = meas(y)["lufs"]
    return (y * 10 ** ((target - m) / 20), target - m) if m is not None else (y, 0.0)


def speech_windows(words, total, join=0.35, pad=0.05):
    ws = sorted((w["start"], w["end"]) for w in words); out = []
    for a, b in ws:
        a, b = max(0.0, a - pad), min(total, b + pad)
        if out and a - out[-1][1] <= join:
            out[-1][1] = max(out[-1][1], b)
        else:
            out.append([a, b])
    return out


def mask(n, wins):
    m = np.zeros(n, dtype=bool)
    for a, b in wins:
        m[int(a * SR):int(b * SR)] = True
    return m


def duck_curve(voice, d):
    """Voice-keyed gain for the music (dB): 10 ms RMS of the voice -> above threshold = duck; attack/release smoothing."""
    hop = int(0.01 * SR); nh = len(voice) // hop + 1
    v = np.pad(voice, (0, nh * hop - len(voice)))
    rms = np.sqrt(np.mean(v.reshape(nh, hop) ** 2, axis=1) + 1e-12); db = 20 * np.log10(rms)
    target = np.where(db > d["threshold_db"], -d["depth_db"], 0.0)
    a_c, r_c = np.exp(-0.01 / d["attack_s"]), np.exp(-0.01 / d["release_s"]); g = np.zeros(nh); acc = 0.0
    for i in range(nh):  # moving down = attack (fast), coming back up = release (slow)
        c = a_c if target[i] < acc else r_c
        acc = c * acc + (1 - c) * target[i]; g[i] = acc
    return np.interp(np.arange(len(voice)) / hop, np.arange(nh), g)


def main(vin, st, o):
    st, o = pathlib.Path(st), pathlib.Path(o); o.mkdir(parents=True, exist_ok=True)
    ap = json.loads((st / "audio-plan.json").read_text()); d = ap["duck"]
    words = json.loads((st / "words.json").read_text())["words"]
    vo = pcm(st / "voice.wav"); n = len(vo)
    fit = lambda y: np.pad(y, (0, max(0, n - len(y))))[:n]
    mu_raw, sx, am = fit(pcm(st / "music_raw.wav")), fit(pcm(st / "sfx.wav")), fit(pcm(st / "ambience.wav"))
    vo, g_v = level(vo, d["voice_lufs"])
    sx, g_s = level(sx, d["sfx_lufs"]) if np.any(sx) else (sx, 0.0)
    gdb = duck_curve(vo, d); duck = 10 ** (gdb / 20)
    total = n / SR; wins = speech_windows(words, total); M = mask(n, wins)
    bed = d["music_bed_lufs"]; attempts = []
    for attempt in range(4):
        mu, g_m = level(mu_raw, bed) if np.any(mu_raw) else (mu_raw, 0.0)
        mud = mu * duck
        pre = vo + mud + sx + am
        I = meas(pre)["lufs"]; G = 10 ** ((-18.0 - I) / 20)
        mix = pre * G
        tp = meas(mix)["true_peak_dbtp"]; limited = False
        if tp is not None and tp > -1.5:  # keep 0.5 dB headroom under the -1 dBTP gate: a gentle limiter, then re-level
            with tempfile.TemporaryDirectory() as td:
                wav(f"{td}/a.wav", mix)
                subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{td}/a.wav", "-af", "aresample=192000,alimiter=limit=0.74:attack=1:release=60:level=false,aresample=48000",
                                f"{td}/b.wav"], check=True)
                mix = pcm(f"{td}/b.wav")[:n]; limited = True
        stems = {"voice": vo * G, "music": mud * G, "sfx": sx * G, "ambience": am * G}
        v_sp, m_sp = meas(stems["voice"][M])["lufs"], meas(stems["music"][M])["lufs"]
        gap = (v_sp - m_sp) if (v_sp is not None and m_sp is not None) else None
        attempts.append({"music_bed_lufs": bed, "voice_speech_lufs": v_sp, "music_speech_lufs": m_sp, "gap_lu": gap})
        if gap is None or gap >= d["target_music_under_voice_lu"] or not np.any(mu_raw):
            break
        bed -= (d["target_music_under_voice_lu"] - gap) + 1.0
    wav(o / "mix.wav", mix)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", vin, "-i", str(o / "mix.wav"), "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
                    "-shortest", str(o / "film.mp4")], check=True)
    for k, y in [("mix", mix)] + list(stems.items()):
        if k == "ambience" and not np.any(y):
            continue
        with tempfile.NamedTemporaryFile(suffix=".wav") as f:
            wav(f.name, y); subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f.name, "-c:a", "libmp3lame", "-b:a", "160k", str(o / f"{k}.mp3")], check=True)
    fin = subprocess.run(["ffmpeg", "-nostats", "-i", str(o / "film.mp4"), "-vn", "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
    fin = fin[fin.rfind("Summary:"):]; f = lambda p: (lambda m: float(m.group(1)) if m else None)(re.search(p, fin))
    NS = ~M
    gr_sp = gdb[M]; gr_ns = gdb[NS] if NS.any() else np.zeros(1)
    rep = {
        "system": "documentary (issue #59)", "status": "MEASURED ONLY. UNVERIFIED until the owner listens.",
        "targets": {"final_I": -18, "final_TP_max": -1.0, "voice_I": d["voice_lufs"], "music_under_voice_during_speech_lu_min": d["target_music_under_voice_lu"], "sfx_I": d["sfx_lufs"]},
        "final_mix": {"lufs": f(r"I:\s+(-?[\d.]+) LUFS"), "true_peak_dbtp": f(r"Peak:\s+(-?[\d.]+) dBFS"), "lra": f(r"LRA:\s+([\d.]+) LU"), "limiter_used": limited},
        "stems_as_mixed": {k: meas(y) for k, y in stems.items()},
        "speech_windows": {"count": len(wins), "seconds": round(float(M.sum()) / SR, 2)},
        "during_speech": {"voice_lufs": attempts[-1]["voice_speech_lufs"], "music_lufs": attempts[-1]["music_speech_lufs"], "music_under_voice_lu": attempts[-1]["gap_lu"]},
        "outside_speech": {"music_lufs": meas(stems["music"][NS])["lufs"] if NS.any() else None},
        "ducking": {**d, "gain_reduction_db_during_speech": {"mean": round(float(-gr_sp.mean()), 2), "max": round(float(-gr_sp.min()), 2)},
                    "gain_reduction_db_outside_speech": {"mean": round(float(-gr_ns.mean()), 2)},
                    "music_pre_duck_speech_lufs": meas((mu * G)[M])["lufs"] if np.any(mu_raw) else None},
        "gains_db": {"voice": round(g_v, 2), "music_bed": round(g_m, 2), "sfx": round(g_s, 2), "final": round(20 * np.log10(G), 2)},
        "attempts": attempts, "sections": ap["sections"], "silence": ap["silence"], "cues": ap["cues"], "assets": ap["assets"],
    }
    (o / "levels.json").write_text(json.dumps(rep, indent=1))
    (o / "duck-gain.json").write_text(json.dumps({"hop_s": 0.1, "gain_db": [round(float(x), 2) for x in gdb[::int(0.1 * SR)]]}))
    (o / "mix.wav").unlink()
    print(json.dumps({k: rep[k] for k in ("final_mix", "during_speech", "outside_speech", "gains_db")}, indent=1))


if __name__ == "__main__":
    main(*sys.argv[1:4])
