#!/usr/bin/env python3
"""timing.py <timeline.json> <words.json|-> <tempo> <lead_cut> : timing.json (sentence times, word times, picture cues). tempo<1 = slower."""
import json, os, re, sys
H = os.path.dirname(os.path.abspath(__file__)); T = json.load(open(sys.argv[1])); wf, tempo, cut = sys.argv[2], float(sys.argv[3]), float(sys.argv[4])
f = lambda t: round(max(0, (t - cut)) / tempo, 3)
S = [{"id": s["id"], "text": s["text"], "start": f(s["start"]), "end": f(s["end"])} for s in T["sentences"]]; words = []
W = json.load(open(wf)) if wf != "-" else None; i = 0
for s in S:
    ws = s["text"].split()
    if W:
        for w in ws: x = W[i]; i += 1; words.append({"w": w, "s": f(x[1]), "e": f(x[2]), "id": s["id"]})
    else:
        n = sum(len(w) + 2 for w in ws); c = 0
        for w in ws: a = s["start"] + (s["end"] - s["start"]) * c / n; c += len(w) + 2; words.append({"w": w, "s": round(a, 3), "e": round(s["start"] + (s["end"] - s["start"]) * (c - 1) / n, 3), "id": s["id"]})
def w(sid, k, end=False, nth=0):
    m = [x for x in words if x["id"] == sid and re.sub(r"[^a-z\-']", "", x["w"].lower()).startswith(k)][nth]; return m["e" if end else "s"]
b = {s["id"]: s for s in S}
total = round(S[-1]["end"] + .22, 3)
C = {"jumps": [round(.30 + i / 3, 3) for i in range(12) if .30 + i / 3 < b["s2"]["start"] - .2], "B": b["s2"]["start"] - .12, "other": w("s2", "other") + .02, "C": b["s3"]["start"] - .14, "jumpA": w("s3", "sees"), "jumpB": w("s3", "jump", True) + .05, "dont": w("s3", "don"),
     "D": b["s4"]["start"] - .12, "fef": w("s4", "frontal"), "stem": w("s4", "brainstem"), "E": b["s5"]["start"] - .10, "snap1": w("s5", "snap"), "snap2": w("s5", "hundredths") + .15, "F": b["s6"]["start"] - .10, "smear": w("s6", "smear"),
     "G": w("s6", "but") - .08, "midjump": w("s6", "mid"), "down": w("s6", "down"), "H": b["s7"]["start"] - .08, "stretch": w("s7", "stretches"), "gap": w("s7", "gap"), "I": b["s8"]["start"] - .08, "tick": b["s8"]["end"] + .10, "J": b["s9"]["start"] - .10}
C["Jland"] = C["J"] + .55
C = {k: (v if isinstance(v, list) else round(v, 3)) for k, v in C.items()}
json.dump({"total": total, "tempo": tempo, "lead_cut": cut, "sentences": S, "words": words, "cues": C}, open(os.path.join(H, "timing.json"), "w"), indent=1); print(total, C)
