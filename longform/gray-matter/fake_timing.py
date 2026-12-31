"""Estimated timing.json from narration.txt (only for check stills before the real narration exists)."""
import json, pathlib, re, sys
paras, ch, buf = [], [], []
def flush():
    if buf:
        paras.append(" ".join(buf)); buf.clear()
for line in pathlib.Path(sys.argv[1]).read_text(encoding="utf-8").splitlines():
    s = line.strip()
    if s.startswith("## "):
        flush(); ch.append({"title": s[3:], "paragraph": len(paras)})
    elif s.startswith("#"):
        continue
    elif not s:
        flush()
    else:
        buf.append(s)
flush()
t, P, W = 0.6, [], []
for i, p in enumerate(paras):
    t0 = t
    for w in p.split():
        W.append({"text": w, "start": round(t, 3), "end": round(t + 0.3, 3), "paragraph": i})
        t += 0.32 + (0.3 if re.search(r"[.?!:]$", w) else 0)
    P.append({"i": i, "text": p, "start": t0, "end": t})
    t += 0.9
for c in ch:
    c["start"] = P[c["paragraph"]]["start"]
pathlib.Path(sys.argv[2]).write_text(json.dumps({"duration": t + 3, "paragraphs": P, "chapters": ch, "words": W, "sentences": []}))
