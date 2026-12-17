#!/usr/bin/env python3
"""Turn narrator words.json into the asr.json line format measure.py reads (one line per sentence, exact script text).
Usage: words_to_asr.py words.json asr.json
For a measured transcript of the final audio, run rea-video asr or faster-whisper instead; this keeps measurement possible on a runner.
"""
import json, sys

w = json.load(open(sys.argv[1], encoding="utf-8"))
lines, cur = [], []
for x in w:
    if cur and (x["beat"], x["si"]) != (cur[0]["beat"], cur[0]["si"]):
        lines.append(cur); cur = []
    cur.append(x)
if cur:
    lines.append(cur)
out = {"ok": True, "engine": "narrator word timings (edge-tts WordBoundary)", "language": "en",
       "lines": [{"start": l[0]["start"], "end": l[-1]["end"], "text": " ".join(x["text"] for x in l)} for l in lines]}
json.dump(out, open(sys.argv[2], "w", encoding="utf-8"), indent=1)
