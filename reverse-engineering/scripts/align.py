#!/usr/bin/env python3
"""Join word timings, shots and audio events BY TIME ONLY. Semantic relation (illustrative/contrast/decorative...) is NOT judged here: that needs eyes on frames.
usage: align.py <results_dir> <outfile>    results_dir holds visual/, transcribe/, audio/ stage outputs (any may be missing -> recorded)"""
import csv, json, pathlib, sys
R, outf = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2]); miss = []
def load(p):
    p = pathlib.Path(p)
    if p.exists(): return json.load(open(p))
    miss.append(str(p.relative_to(R))); return None
td = load(R / "teardown/manifest.json"); tr = load(R / "transcript.json"); au = load(R / "audio.json")
psd = []
f = R / "pyscenedetect-content.csv"
if f.exists(): psd = [float(r[3]) for r in list(csv.reader(open(f)))[2:]]
shots, src = [], None
if td: shots = [{"start": s["start"], "end": s["end"]} for s in td["scenes"]]; src = "video-teardown scenes"
elif psd:
    e = psd[1:] + [None]; shots = [{"start": s, "end": x} for s, x in zip(psd, e)]; src = "PySceneDetect"
words = tr["words"] if tr else []
for s in shots:
    s["words"] = " ".join(w["word"] for w in words if s["start"] <= w["start"] < (s["end"] if s["end"] is not None else 1e9))
    if td:
        for b in td["beats"]:
            if abs(b["start"] - s["start"]) < 1e-6: s["keyframe"] = "teardown/" + b["keyframes"][0]; break
cuts = []
for s in shots[1:]:
    t0 = s["start"]; w = min(words, key=lambda w: abs(w["start"] - t0), default=None)
    cuts.append({"cut_s": t0, "nearest_word": w and w["word"], "word_start_s": w and w["start"], "offset_s": w and round(t0 - w["start"], 3)})
events = []
for e in (au or {}).get("sound_events", []):
    for o in e["nearest_onsets_s"][:3]:
        w = min(words, key=lambda w: abs(w["start"] - o), default=None); sh = next((i for i, s in enumerate(shots) if s["start"] <= o < (s["end"] or 1e9)), None)
        events.append({"label": e["label"], "score": e["score"], "onset_s": o, "word": w and w["word"], "word_offset_s": w and round(o - w["start"], 3), "shot_index": sh,
                       "near_cut_s": min((abs(o - c["cut_s"]) for c in cuts), default=None)})
json.dump({"shots_source": src, "shots": shots, "cuts_vs_words": cuts, "sound_events_vs_words_and_shots": events, "missing_inputs": miss,
           "caveat": "time coincidence only; relationship type (illustrative/contrast/decorative) not judged; AST event times are window-resolution"}, open(outf, "w"), indent=1, ensure_ascii=False)
sys.exit_code = 10 if miss else 0
print("shots", len(shots), "cuts", len(cuts), "events", len(events), "missing", miss)

sys.exit(10 if miss else 0)
