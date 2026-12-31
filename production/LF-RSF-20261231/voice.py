"""Narration, one Gemini TTS request per paragraph, cached by content so nothing unchanged is ever synthesised again.
    python voice.py synth CACHE_DIR            (fills the cache; exits 3 if any paragraph is still missing)
    python voice.py timeline CACHE_DIR OUT_DIR (narration.wav, timeline.json, narration.srt)
"""
import hashlib
import json
import os
import subprocess
import sys
import time

here = os.path.dirname(os.path.abspath(__file__))
repo = os.path.abspath(os.path.join(here, "..", ".."))
script = json.load(open(os.path.join(here, "script.json"), encoding="utf-8"))
LEAD, GAP, ACT_GAP, TAIL = 1.0, 0.75, 1.6, 10.0
ACTS = {"p03", "p08", "p11", "p15", "p19"}


def key(p):
    return f"{p['id']}-{hashlib.sha256((script['voice'] + '|' + p['text']).encode()).hexdigest()[:12]}"


def synth(cache):
    os.makedirs(cache, exist_ok=True)
    missing, fails = [], 0
    for p in script["paragraphs"]:
        base = os.path.join(cache, key(p))
        if os.path.exists(base + ".json") and os.path.exists(base + ".mp3"):
            print("cached", p["id"])
            continue
        txt = base + ".txt"
        open(txt, "w", encoding="utf-8").write(p["text"])
        ok = False
        for attempt in range(3):
            if fails >= 4:
                break
            r = subprocess.run([sys.executable, os.path.join(repo, "src", "utils", "tts_gemini.py"), "--voice", script["voice"],
                                "--file", txt, "--mp3", base + ".tmp.mp3", "--srt", base + ".srt", "--words", base + ".tmp.json"],
                               capture_output=True, text=True)
            print(p["id"], "attempt", attempt + 1, "exit", r.returncode, r.stdout[-300:], r.stderr[-900:], flush=True)
            if r.returncode == 0:
                os.replace(base + ".tmp.mp3", base + ".mp3")
                os.replace(base + ".tmp.json", base + ".json")
                ok, fails = True, 0
                break
            fails += 1 if "429" in r.stderr else 0
            time.sleep(65 if "429" in r.stderr else 15)
        if not ok:
            missing.append(p["id"])
        time.sleep(22)   # free tier: stay under the per-minute limit that six channels share
    print("missing:", missing or "none")
    if missing:
        sys.exit(3)


def duration(f):
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).strip())


def ts(t):
    ms = int(round(t * 1000))
    return f"{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}"


def timeline(cache, out):
    import numpy as np
    import wave
    os.makedirs(out, exist_ok=True)
    SR = 48000
    t, paras, chunks = LEAD, [], [np.zeros(int(LEAD * SR), np.float32)]
    for i, p in enumerate(script["paragraphs"]):
        base = os.path.join(cache, key(p))
        meta = json.load(open(base + ".json", encoding="utf-8"))
        raw = subprocess.run(["ffmpeg", "-v", "error", "-i", base + ".mp3", "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
        a = np.frombuffer(raw, np.float32)
        words = meta["words"]
        # keep a short breath after the last word, drop any trailing dead air
        a = a[: int(min(len(a) / SR, words[-1]["end"] + 0.55) * SR)]
        if i:
            g = ACT_GAP if p["id"] in ACTS else GAP
            chunks.append(np.zeros(int(g * SR), np.float32))
            t += g
        # even out level differences between separate takes
        rms = float(np.sqrt(np.mean(a[np.abs(a) > 0.01] ** 2)))
        a = a * (0.1 / max(rms, 1e-4))
        chunks.append(a)
        paras.append(dict(id=p["id"], title=p["title"], text=p["text"], start=round(t, 3), end=round(t + len(a) / SR, 3), model=meta.get("model"),
                          heard=meta.get("heard_text"), words=[dict(text=w["text"], start=round(t + w["start"], 3), end=round(t + w["end"], 3)) for w in words]))
        t += len(a) / SR
    chunks.append(np.zeros(int(TAIL * SR), np.float32))
    y = np.concatenate(chunks)
    y = y / max(1.0, float(np.abs(y).max()) / 0.97)
    with wave.open(f"{out}/narration.wav", "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((y * 32767).astype("<i2").tobytes())
    total = round(len(y) / SR, 3)
    json.dump(dict(total=total, voice=script["voice"], paragraphs=paras), open(f"{out}/timeline.json", "w"), indent=1)
    cues = []
    for p in paras:
        line = []
        for j, w in enumerate(p["words"]):
            line.append(w)
            text = " ".join(x["text"] for x in line)
            src_end = j + 1 == len(p["words"])
            if len(text) > 62 or src_end or (len(text) > 34 and w["end"] + 0.18 < p["words"][j + 1]["start"]):
                cues.append((line[0]["start"], line[-1]["end"], text))
                line = []
    with open(f"{out}/narration.srt", "w", encoding="utf-8") as f:
        for i, (a_, b_, s) in enumerate(cues):
            f.write(f"{i + 1}\n{ts(a_)} --> {ts(b_)}\n{s}\n\n")
    print("narration", total, "seconds,", len(cues), "caption cues")


if __name__ == "__main__":
    if sys.argv[1] == "synth":
        synth(sys.argv[2])
    else:
        timeline(sys.argv[2], sys.argv[3])
