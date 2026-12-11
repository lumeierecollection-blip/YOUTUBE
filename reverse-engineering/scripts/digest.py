#!/usr/bin/env python3
"""Evidence digest printed into the job log (artifacts can't always be fetched, so the log must carry key evidence). usage: digest.py <itemdir>"""
import json, pathlib, sys
R = pathlib.Path(sys.argv[1])
def jl(p):
    try: return json.load(open(R / p))
    except Exception: return None
t = jl("transcript.json")
if t: print("TRANSCRIPT", t["stats"]); print("TEXT:", " ".join(x["text"] for x in t["segments"])[:400])
a = jl("audio.json")
if a:
    print("AUDIO", {k: a.get(k) for k in ("tempo_bpm", "beat_count", "onset_count", "silence_share", "layer_window_counts")})
    for e in a["sound_events"][:8]: print("  SFX-candidate", e["label"], e["window_start"], e["window_end"], e["score"])
al = jl("alignment.json")
if al:
    print("ALIGN shots", len(al["shots"]), "from", al["shots_source"], "missing", al.get("missing_inputs"))
    for s in al["shots"][:6]: print("  shot", s["start"], s["end"], repr(s["words"][:50]))
ri = jl("reav-index/index.json")
if ri:
    fr = ri.get("frames", []); print("OCR frames", len(fr), "text samples", [(f.get("time") or f.get("t"), (f.get("text") or "")[:40]) for f in fr if (f.get("text") or "").strip()][:6])
