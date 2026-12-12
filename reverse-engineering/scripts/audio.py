#!/usr/bin/env python3
"""Audio stage. librosa: tempo/beats/onsets/loudness. AST (AudioSet 527 classes, Hugging Face) windowed tagging for speech/music/sound events.
Event times are WINDOW-resolution model judgements (hop below), not sample-accurate; each event is paired with the nearest librosa onset when one exists.
usage: audio.py <video> <outdir>"""
import json, os, subprocess, sys, pathlib, numpy as np, librosa
v, out = sys.argv[1], pathlib.Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True)
wav = out / "audio.wav"; subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", v, "-vn", "-ac", "1", "-ar", "16000", str(wav)], check=True)
y, sr = librosa.load(wav, sr=16000); dur = len(y) / sr
tempo, beats = librosa.beat.beat_track(y=y, sr=sr, units="time"); onsets = librosa.onset.onset_detect(y=y, sr=sr, units="time")
rms = librosa.feature.rms(y=y)[0]; db = librosa.amplitude_to_db(rms + 1e-9); t = librosa.times_like(rms, sr=sr)
silent = db < (db.max() - 50)
res = {"duration_s": round(dur, 2), "tempo_bpm": round(float(np.atleast_1d(tempo)[0]), 1), "beat_count": int(len(beats)), "onset_count": int(len(onsets)),
       "loudness_db_rel_peak": {"median": round(float(np.median(db - db.max())), 1), "p10": round(float(np.percentile(db - db.max(), 10)), 1)},
       "silence_share": round(float(silent.mean()), 3), "beats_s": [round(float(b), 2) for b in beats[:400]], "onsets_s": [round(float(o), 3) for o in onsets[:2000]]}
try:
    from transformers import pipeline
    clf = pipeline("audio-classification", model=os.environ.get("AST_MODEL", "MIT/ast-finetuned-audioset-10-10-0.4593"), device=-1)
except Exception as e:
    res["ast_error"] = str(e)[:300]; json.dump(res, open(out / "audio.json", "w"), indent=1); wav.unlink(); print("AST unavailable:", e); sys.exit(10)   # PARTIAL: librosa part only
win, n_max = 10.24, int(os.environ.get("AST_MAX_WINDOWS", "300")); hop = max(1.0, dur / n_max); frames = []
s = 0.0
while s < max(dur - 1.0, 0.1):
    seg = y[int(s * sr): int((s + win) * sr)]
    if len(seg) > sr: frames.append({"start": round(s, 2), "end": round(min(s + win, dur), 2), "top": [{"label": r["label"], "score": round(r["score"], 3)} for r in clf({"raw": seg, "sampling_rate": sr}, top_k=5)]})
    s += hop
SPEECH = {"Speech", "Male speech, man speaking", "Female speech, woman speaking", "Narration, monologue", "Conversation"}
MUSIC = {"Music", "Musical instrument", "Pop music", "Electronic music", "Ambient music", "Background music", "Soundtrack music", "Hip hop music", "Rock music", "Classical music", "Theme music", "Techno", "Electronic dance music", "Synthesizer", "Piano"}
layers = {"speech": 0, "music": 0, "other": 0}
for f in frames:
    lab = f["top"][0]["label"]; layers["speech" if lab in SPEECH else "music" if lab in MUSIC else "other"] += 1
sfx = {}
for f in frames:
    for r in f["top"]:
        if r["label"] not in SPEECH | MUSIC and r["score"] >= 0.10: sfx.setdefault(r["label"], []).append((f["start"], f["end"], r["score"]))
events = []
for lab, spans in sfx.items():
    spans.sort(); cur = list(spans[0]); 
    for a, b, sc in spans[1:]:
        if a <= cur[1]: cur[1] = max(cur[1], b); cur[2] = max(cur[2], sc)
        else: events.append((lab, *cur)); cur = [a, b, sc]
    events.append((lab, *cur))
ev = []
for lab, a, b, sc in sorted(events, key=lambda e: e[1]):
    near = [float(o) for o in onsets if a <= o <= b]
    ev.append({"label": lab, "window_start": a, "window_end": b, "score": round(sc, 3), "nearest_onsets_s": [round(o, 2) for o in near[:5]], "timing": "window-resolution; onsets are librosa spectral-flux"})
res.update({"model": os.environ.get("AST_MODEL", "MIT/ast-finetuned-audioset-10-10-0.4593"), "window_s": win, "hop_s": round(hop, 2), "layer_window_counts": layers,
            "windows": frames, "sound_events": ev, "caveat": "AudioSet labels are model judgements; not verified by listening. Music identity (track/artist) is NOT attempted."})
json.dump(res, open(out / "audio.json", "w"), indent=1); wav.unlink(); print(json.dumps({k: res[k] for k in ("duration_s", "tempo_bpm", "layer_window_counts")}), len(ev), "sound events")
