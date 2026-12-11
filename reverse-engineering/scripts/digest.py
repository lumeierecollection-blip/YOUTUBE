#!/usr/bin/env python3
"""Print a short human-readable digest of the evidence files (so a run can be inspected from its log). usage: digest.py <results_dir>"""
import json, pathlib, sys
R = pathlib.Path(sys.argv[1])
def jl(p):
    try: return json.load(open(R / p))
    except Exception: return None
rep = jl("report/report.json")
if rep:
    print("ACQUISITION", json.dumps(rep["acquisition"], default=str)[:400]); print("FACTS", rep["facts"]); print("NUMBERS", json.dumps(rep["numbers"]))
    for s in rep["stages"]: print(f"STAGE {s['stage']:24} {s['status']:11} {s.get('seconds')}s  peak {s.get('peak_rss_mb')} MB")
t = jl("transcribe/transcript.json")
if t: print("TRANSCRIPT STATS", t["stats"]); print("TRANSCRIPT TEXT:", " ".join(x["text"] for x in t["segments"])[:500]); print("FIRST WORDS:", t["words"][:6])
a = jl("audio/audio.json")
if a:
    print("AUDIO", {k: a[k] for k in ("tempo_bpm", "beat_count", "onset_count", "silence_share", "layer_window_counts", "hop_s")})
    print("TOP LABELS (first window):", a["windows"][0]["top"] if a["windows"] else None)
    for e in a["sound_events"][:12]: print("  SFX-candidate", e["label"], e["window_start"], e["window_end"], e["score"], "onsets", e["nearest_onsets_s"])
al = jl("align/alignment.json")
if al:
    print("ALIGN shots from", al["shots_source"], "n=", len(al["shots"]))
    for s in al["shots"][:8]: print("  shot", s["start"], s["end"], repr(s["words"][:60]), s.get("keyframe"))
    for c in al["cuts_vs_words"][:6]: print("  cut", c)
    for e in al["sound_events_vs_words_and_shots"][:6]: print("  event", e)
ri = jl("ocr/reav-index/index.json")
if ri:
    fr = ri.get("frames", []); print("OCR frames", len(fr), "sample keys", list(fr[0].keys()) if fr else None)
    txt = [(f.get("time") or f.get("t"), f.get("text")) for f in fr if f.get("text")][:8]; print("OCR text samples", txt)
pk = jl("packaging/packaging.json"); print("PACKAGING", "present" if pk else "absent (expected for non-YouTube source)")
