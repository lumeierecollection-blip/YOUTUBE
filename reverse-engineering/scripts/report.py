#!/usr/bin/env python3
"""Integrated report from whatever the stage jobs produced. Every expected stage appears with ok/failed/unavailable/not_run; nothing is silently omitted.
usage: report.py <results_dir> <video_id> <outdir>   results_dir = merged stage artifacts (acquisition/, visual/, ocr/, transcribe/, audio/, packaging/, align/)"""
import glob, html, json, pathlib, sys
R, vid, out = pathlib.Path(sys.argv[1]), sys.argv[2], pathlib.Path(sys.argv[3]); out.mkdir(parents=True, exist_ok=True)
EXPECTED = {  # stage name -> (artifact dir, requirement it serves)
 "inspect": ("visual", "metadata and technical inspection"), "shots_pyscenedetect": ("visual", "scene and shot detection"), "frames_teardown": ("visual", "frame extraction, contact sheets, colour"),
 "motion_evidence_reav": ("visual", "motion and animation analysis"), "ocr_index_reav": ("ocr", "OCR and typography"), "transcribe": ("transcribe", "transcription and word timestamps"),
 "audio": ("audio", "audio, music and sound-effect analysis"), "packaging": ("packaging", "thumbnail and SEO"), "align": ("align", "audio-to-word and audio-to-visual alignment")}
def jl(p):
    try: return json.load(open(p))
    except Exception: return None
stages = []
for name, (d, req) in EXPECTED.items():
    s = jl(R / d / "status" / f"{name}.json")
    if s is None: s = jl(R / d / f"{name}.status.json")
    if s is None: stages.append({"stage": name, "requirement": req, "status": "not_run", "detail": f"no status file in {d}/ (job did not produce one)"})
    else:
        e = {"stage": name, "requirement": req, "status": s["status"], "seconds": s.get("seconds"), "peak_rss_mb": s.get("peak_rss_mb")}
        if s["status"] != "ok": e["detail"] = s.get("log_tail", "")[-300:]
        if "UNAVAILABLE" in e.get("detail", ""): e["status"] = "unavailable"
        stages.append(e)
acq = jl(R / "acquisition/acquisition.json") or {"status": "not_run"}
facts = {}
f = jl(R / "visual/ffprobe.json")
if f:
    v = next((s for s in f["streams"] if s["codec_type"] == "video"), {}); facts = {"duration_s": float(f["format"]["duration"]), "resolution": f"{v.get('width')}x{v.get('height')}", "fps": v.get("avg_frame_rate")}
tr = jl(R / "transcribe/transcript.json"); au = jl(R / "audio/audio.json"); al = jl(R / "align/alignment.json"); pk = jl(R / "packaging/packaging.json")
import csv
psd = list(csv.reader(open(R / "visual/pyscenedetect-content.csv")))[2:] if (R / "visual/pyscenedetect-content.csv").exists() else None
td = jl(R / "visual/teardown/manifest.json")
numbers = {"shots_pyscenedetect": psd and len(psd), "shots_video_teardown": td and td["pacing"]["scene_count"], "beats_video_teardown": td and td["pacing"]["beat_count"],
           "words": tr and tr["stats"]["words"], "wpm": tr and tr["stats"]["words_per_minute_over_speech"], "language": tr and tr["stats"]["language"], "tempo_bpm": au and au["tempo_bpm"],
           "audio_layers_window_counts": au and au["layer_window_counts"], "sound_events": au and len(au["sound_events"]), "cuts_aligned_to_words": al and len(al["cuts_vs_words"])}
rep = {"video_id": vid, "acquisition": {k: acq.get(k) for k in ("status", "kind", "source", "sha256", "bytes", "failure", "quality")}, "facts": facts, "stages": stages, "numbers": numbers,
       "limits": ["Tool outputs are measurements/model judgements, not human-verified annotations.", "Where the two shot detectors disagree both counts are reported; neither is assumed right.",
                  "No accuracy score is claimed for this video: there is no hand-annotated truth for it."]}
json.dump(rep, open(out / "report.json", "w"), indent=1, ensure_ascii=False)
badge = {"ok": "#2a7", "failed": "#c33", "unavailable": "#c80", "not_run": "#888"}
rows = "".join(f"<tr><td>{html.escape(s['stage'])}</td><td>{html.escape(s['requirement'])}</td><td style='color:{badge[s['status']]}'><b>{s['status']}</b></td><td>{s.get('seconds','')}</td><td>{s.get('peak_rss_mb','')}</td><td><pre>{html.escape(s.get('detail',''))}</pre></td></tr>" for s in stages)
sheets = "".join(f"<img src='{p}' style='max-width:48%;margin:4px'>" for p in sorted(str(x.relative_to(R)) for x in R.glob("visual/teardown/sheets/*.jpg")))
(out / "report.html").write_text(f"<!doctype html><meta charset=utf-8><title>{vid}</title><body style='font:14px sans-serif;max-width:1200px;margin:20px auto'><h1>Reverse-engineering report: {vid}</h1><p>Acquisition: <b>{acq.get('status')}</b> ({acq.get('kind')}) sha256 <code>{(acq.get('sha256') or '')[:16]}</code></p><h2>Stages</h2><table border=1 cellpadding=4><tr><th>stage<th>requirement<th>status<th>s<th>peak MB<th>detail</tr>{rows}</table><h2>Numbers</h2><pre>{html.escape(json.dumps(numbers, indent=1))}</pre><h2>Contact sheets</h2>{sheets}<h2>Limits</h2><ul>{''.join('<li>'+html.escape(x)+'</li>' for x in rep['limits'])}</ul></body>")
(out / "report.md").write_text(f"# {vid}\nacquisition: {acq.get('status')} ({acq.get('kind')})\n\n" + "\n".join(f"- {s['stage']}: **{s['status']}** ({s['requirement']})" for s in stages) + "\n\n```json\n" + json.dumps(numbers, indent=1) + "\n```\n")
print("\n".join(f"{s['stage']:24} {s['status']}" for s in stages))
