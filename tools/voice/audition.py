#!/usr/bin/env python3
"""Voice audition: synthesise the same passage with several edge-tts voices and measure each one.
Usage: audition.py production/<ID>/voice-audition.json OUT_DIR
voice-audition.json: {"text": "...", "voices": [{"name": "en-US-AndrewNeural", "rate": "+10%"}, ...]}
Writes OUT_DIR/<name>.mp3 and OUT_DIR/audition.json (duration, words per second, median pitch estimate, integrated loudness).
Measurements only: they do not say which voice sounds better. A person has to listen.
"""
import asyncio, json, pathlib, re, subprocess, sys

import numpy as np


async def synth(text, voice, rate, mp3):
    import edge_tts
    await edge_tts.Communicate(text, voice, rate=rate).save(str(mp3))


def median_f0(mp3, sr=16000):
    raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", str(mp3), "-f", "s16le", "-ac", "1", "-ar", str(sr), "-"])
    x = np.frombuffer(raw, dtype=np.int16).astype(np.float64) / 32768
    hop, win, f0s = 160, 640, []
    for i in range(0, len(x) - win, hop):
        fr = x[i:i + win] * np.hanning(win)
        if np.sqrt(np.mean(fr ** 2)) < 0.02:
            continue
        ac = np.correlate(fr, fr, "full")[win - 1:]
        lo, hi = sr // 300, sr // 60
        lag = lo + int(np.argmax(ac[lo:hi]))
        if ac[lag] > 0.4 * ac[0]:
            f0s.append(sr / lag)
    return round(float(np.median(f0s)), 1) if f0s else None


def lufs(mp3):
    t = subprocess.run(["ffmpeg", "-nostats", "-i", str(mp3), "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
    m = re.findall(r"I:\s+(-?[\d.]+) LUFS", t)
    return float(m[-1]) if m else None


def main():
    spec = json.load(open(sys.argv[1], encoding="utf-8"))
    out = pathlib.Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True)
    words = len(spec["text"].split())
    res = []
    for v in spec["voices"]:
        mp3 = out / f"audition-{v['name']}.mp3"
        try:
            asyncio.run(synth(spec["text"], v["name"], v.get("rate", "+0%"), mp3))
        except Exception as e:
            res.append({"voice": v, "error": f"{type(e).__name__}: {e}"}); continue
        d = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(mp3)]).strip())
        res.append({"voice": v, "file": mp3.name, "duration_s": round(d, 2), "words": words, "words_per_s": round(words / d, 2),
                    "median_f0_hz": median_f0(mp3), "lufs": lufs(mp3)})
    (out / "audition.json").write_text(json.dumps({"text": spec["text"], "results": res,
                                                   "note": "measurements only; listening is required"}, indent=1), encoding="utf-8")
    print(json.dumps(res, indent=1))


if __name__ == "__main__":
    main()
