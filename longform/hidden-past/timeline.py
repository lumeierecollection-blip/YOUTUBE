#!/usr/bin/env python3
"""timeline.py SCRIPT.json VOICE_DIR OUT_DIR -> timeline.json + narration.wav (paragraph takes joined with chapter-aware gaps)."""
import json, subprocess, sys, wave
import numpy as np
script = json.load(open(sys.argv[1], encoding="utf-8")); vd, out = sys.argv[2], sys.argv[3]
index = json.load(open(f"{vd}/index.json")); SR = 48000
t = 0.45; chunks = [np.zeros(int(t * SR), np.float32)]; paras = {}; prev = None
for p in script["paragraphs"]:
    if prev:
        gap = 1.5 if p["ch"] != prev["ch"] else 0.7
        if prev["id"] == "p01": gap = 0.9
        chunks.append(np.zeros(int(gap * SR), np.float32)); t += gap
    base = f"{vd}/{index[p['id']]}"
    a = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", base + ".mp3", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32)
    w = json.load(open(base + ".json"))["words"]
    d = len(a) / SR
    paras[p["id"]] = {"start": round(t, 3), "end": round(t + d, 3), "ch": p["ch"], "text": p["text"],
                      "words": [{"text": x["text"], "start": round(t + x["start"], 3), "end": round(t + x["end"], 3)} for x in w]}
    chunks.append(a); t += d; prev = p
tail = 5.0; chunks.append(np.zeros(int(tail * SR), np.float32)); total = t + tail
x = np.concatenate(chunks)
with wave.open(f"{out}/narration.wav", "wb") as f:
    f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((x.clip(-1, 1) * 32767).astype("<i2").tobytes())
json.dump({"total": round(total, 3), "fps": 30, "paras": paras}, open(f"{out}/timeline.json", "w"))
def ts(s): h, r = divmod(s, 3600); m, r = divmod(r, 60); return f"{int(h):02}:{int(m):02}:{int(r):02},{int(round((r % 1) * 1000)) % 1000:03}"
n = 0
with open(f"{out}/captions.srt", "w", encoding="utf-8") as f:
    for p in paras.values():
        cur = []
        for i, w in enumerate(p["words"]):
            cur.append(w)
            if len(cur) >= 11 or i == len(p["words"]) - 1:
                n += 1; f.write(f"{n}\n{ts(cur[0]['start'])} --> {ts(cur[-1]['end'])}\n{' '.join(c['text'] for c in cur)}\n\n"); cur = []
print("total seconds", round(total, 1), "frames", int(total * 30))
