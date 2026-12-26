#!/usr/bin/env python3
"""Voice audition for a script: synthesise the full narration in each candidate edge-tts voice and measure it.

Usage: audition.py production/<ID>/script.json OUT_DIR
script.json "voice": {"name": ..., "rate": ..., "audition": ["en-US-GuyNeural", "en-US-ChristopherNeural", ...]}
Writes OUT_DIR/audition-<voice>.mp3 and OUT_DIR/audition.json: duration, words per minute, longest internal pause and a crude
pitch-spread figure (std of log F0 in semitones over voiced frames; higher = less monotone). Measurements only: nobody has listened.
"""
import asyncio, json, pathlib, subprocess, sys

import numpy as np

SR = 16000


async def synth(text, voice, rate, mp3):
    import edge_tts
    await edge_tts.Communicate(text, voice, rate=rate).save(str(mp3))


def f0_spread(x):
    hop, win = 160, 640
    f0 = []
    for i in range(0, len(x) - win, hop):
        fr = x[i:i + win] * np.hanning(win)
        if np.sqrt(np.mean(fr ** 2)) < 0.02:
            continue
        ac = np.correlate(fr, fr, "full")[win - 1:]
        lo, hi = SR // 300, SR // 70
        k = lo + int(np.argmax(ac[lo:hi]))
        if ac[k] > 0.45 * ac[0]:
            f0.append(SR / k)
    if len(f0) < 20:
        return None, None
    st = 12 * np.log2(np.array(f0) / np.median(f0))
    return round(float(np.std(st)), 2), round(float(np.median(f0)), 1)


def main():
    script = json.load(open(sys.argv[1], encoding="utf-8"))
    out = pathlib.Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True)
    text = " ".join(s for b in script["beats"] for s in b["sentences"])
    words = len(text.split())
    v = script["voice"]
    res = []
    for name in v.get("audition", [v["name"]]):
        mp3 = out / f"audition-{name}.mp3"
        for attempt in range(4):
            try:
                asyncio.run(synth(text, name, v["rate"], mp3)); break
            except Exception as e:
                print(f"{name} attempt {attempt + 1}: {type(e).__name__}", file=sys.stderr)
        if not mp3.exists():
            res.append({"voice": name, "error": "synthesis failed"}); continue
        raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", str(mp3), "-f", "s16le", "-ac", "1", "-ar", str(SR), "-"])
        x = np.frombuffer(raw, dtype=np.int16).astype(np.float64) / 32768.0
        env = np.array([np.sqrt(np.mean(x[i:i + 160] ** 2)) for i in range(0, len(x) - 160, 160)])
        voiced = np.where(env > 0.01)[0]
        speech = (voiced[-1] - voiced[0]) * 0.01 if len(voiced) else 0
        gaps, run = [], 0
        for e in env[voiced[0]:voiced[-1]] if len(voiced) else []:
            run = run + 1 if e <= 0.01 else 0
            gaps.append(run)
        spread, med = f0_spread(x)
        res.append({"voice": name, "rate": v["rate"], "speech_s": round(speech, 2), "words": words, "wpm": round(words / speech * 60, 1) if speech else None,
                    "longest_pause_s": round(max(gaps or [0]) * 0.01, 2), "f0_spread_semitones": spread, "f0_median_hz": med})
        print(json.dumps(res[-1]))
    (out / "audition.json").write_text(json.dumps({"text": text, "results": res, "note": "measurements only; not listened to"}, indent=1), encoding="utf-8")


if __name__ == "__main__":
    main()
