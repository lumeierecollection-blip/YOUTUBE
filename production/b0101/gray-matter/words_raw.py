#!/usr/bin/env python3
"""words_raw.py narration.wav -> words_raw.json [[word,start,end,sentence id]] : the SCRIPT's words timed on this take (faster-whisper).
Also writes voice-edit.json for this take: no hand cuts (the old cut list belonged to another read), same 96 % tempo."""
import json, os, re, sys, difflib
from faster_whisper import WhisperModel
H = os.path.dirname(os.path.abspath(__file__)); SC = json.load(open(H + "/script.json"))["sentences"]
segs, _ = WhisperModel("small.en", device="cpu", compute_type="int8").transcribe(sys.argv[1], word_timestamps=True, beam_size=5, language="en")
W = [(w.word, w.start, w.end) for s in segs for w in s.words]
norm = lambda s: re.sub(r"[^a-z0-9]", "", s.lower()); flat = [(t, s["id"]) for s in SC for t in s["text"].split()]
a = [norm(t) for t, _ in flat]; b = [norm(w[0]) for w in W]; T = [None] * len(a); miss = len(a)
for tag, i1, i2, j1, j2 in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
    if i2 == i1: continue
    if tag == "equal": miss -= i2 - i1; T[i1:i2] = [[W[j][1], W[j][2]] for j in range(j1, j2)]; continue
    t0 = W[j1][1] if j2 > j1 else (T[i1 - 1][1] if i1 else 0); t1 = W[j2 - 1][2] if j2 > j1 else t0 + .2 * (i2 - i1); st = (t1 - t0) / (i2 - i1)
    T[i1:i2] = [[t0 + k * st, t0 + (k + 1) * st] for k in range(i2 - i1)]
assert miss <= 4, f"{miss} script words not heard"
json.dump([[t, round(T[i][0], 3), round(T[i][1], 3), sid] for i, (t, sid) in enumerate(flat)], open("words_raw.json", "w"))
ed = json.load(open(H + "/voice-edit.json")); ed["cut"] = []; ed["note"] = "this run's read; no cuts"; json.dump(ed, open(H + "/voice-edit.json", "w"))
print("script words", len(flat), "not heard exactly", miss, "speech ends", T[-1][1])
