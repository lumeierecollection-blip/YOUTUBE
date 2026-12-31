#!/usr/bin/env python3
"""timing.py <words_raw.json> : timing.json (word times after the pause edit and tempo, plus every picture cue).
words_raw.json = [[word, start, end, sentence id], ...] on the locked voice's read, from forced alignment (pocketsphinx)."""
import json, os, re, sys
H = os.path.dirname(os.path.abspath(__file__)); W = json.load(open(sys.argv[1])); ED = json.load(open(H + "/voice-edit.json")); tempo = ED["tempo"]; SC = json.load(open(H + "/script.json"))["sentences"]
def f(t): return round((t - sum(max(0, min(t, b) - a) for a, b in ED["cut"])) / tempo, 3)
words = [{"w": x[0], "s": f(x[1]), "e": f(x[2]), "id": x[3]} for x in W]; S = []
for s in SC: ws = [x for x in words if x["id"] == s["id"]]; S.append({"id": s["id"], "text": s["text"], "start": ws[0]["s"], "end": ws[-1]["e"]})
assert " ".join(x["w"] for x in words) == " ".join(s["text"] for s in SC)
def w(sid, k, end=False, nth=0):
    m = [x for x in words if x["id"] == sid and re.sub(r"[^a-z\-']", "", x["w"].lower()).startswith(k)][nth]; return m["e" if end else "s"]
b = {s["id"]: s for s in S}
total = round(S[-1]["end"] + .55, 3)
C = {"B": b["s2"]["start"] - .14, "throat": w("s2", "throat"), "C": b["s3"]["start"] - .12, "stem": w("s3", "brainstem"), "D": b["s4"]["start"] - .12, "co2": w("s4", "carbon"), "o2": w("s4", "oxygen"),
     "E": b["s5"]["start"] - .12, "jerk": w("s5", "jerk"), "F": b["s6"]["start"] - .10, "give": w("s6", "give"), "G": b["s7"]["start"] - .12, "nobody": w("s7", "nobody"), "H": b["s8"]["start"] - .12}
C = {k: (v if isinstance(v, list) else round(v, 3)) for k, v in C.items()}
json.dump({"total": total, "tempo": tempo, "sentences": S, "words": words, "cues": C}, open(os.path.join(H, "timing.json"), "w"), indent=1); print(total, C)
