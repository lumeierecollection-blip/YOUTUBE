#!/usr/bin/env python3
"""Per-item report. Every expected stage is listed with its own status (PASS/PARTIAL/BLOCKED/FAIL/NOT_APPLICABLE/NOT_RUN); nothing is silently omitted or upgraded.
usage: report.py <itemdir> <id> <outdir>"""
import csv, html, json, pathlib, sys
R, vid, out = pathlib.Path(sys.argv[1]), sys.argv[2], pathlib.Path(sys.argv[3]); out.mkdir(parents=True, exist_ok=True)
REQ = {"inspect": "metadata and technical inspection", "roi_detect": "locate the changing region (framed layouts)", "shots_pyscenedetect": "scene/shot detection (whole frame)", "shots_roi_pyscenedetect": "scene/shot detection inside the auto-detected changing region", "frames_teardown": "frames, contact sheets, colour", "motion_evidence_reav": "motion/animation evidence",
       "ocr_index_reav": "OCR and typography", "transcribe": "transcription, word timestamps", "audio": "audio, music, sound events", "thumbnail_seo": "thumbnail and SEO", "align": "narration-to-visual and audio alignment"}
def jl(p):
    try: return json.load(open(R / p))
    except Exception: return None
stages = []
for n, req in REQ.items():
    s = jl(f"status/{n}.json")
    stages.append({"stage": n, "requirement": req, "status": "NOT_RUN", "reason": "no status file"} if s is None else
                  {"stage": n, "requirement": req, "status": s["status"], "reason": s.get("reason", ""), "seconds": s.get("seconds"), "peak_rss_mb_upper_bound": s.get("peak_rss_mb_upper_bound")})
acq = jl("acquisition.json") or {"status": "NOT_RUN"}
ff = jl("ffprobe.json"); facts = {}
if ff:
    v = next((s for s in ff["streams"] if s["codec_type"] == "video"), {}); facts = {"duration_s": round(float(ff["format"]["duration"]), 2), "resolution": f"{v.get('width')}x{v.get('height')}", "fps": v.get("avg_frame_rate"), "has_audio": any(s["codec_type"] == "audio" for s in ff["streams"])}
tr, au, al, td = jl("transcript.json"), jl("audio.json"), jl("alignment.json"), jl("teardown/manifest.json")
psd = list(csv.reader(open(R / "pyscenedetect-content.csv")))[2:] if (R / "pyscenedetect-content.csv").exists() else None
roi_s = list(csv.reader(open(R / "pyscenedetect-roi.csv")))[2:] if (R / "pyscenedetect-roi.csv").exists() else None
ri = jl("reav-index/index.json"); dur = facts.get("duration_s")
ocr_frames = (ri or {}).get("frames", []); ocr_text = [f for f in ocr_frames if (f.get("text") or "").strip()]
n = {"shots_pyscenedetect": psd and len(psd), "shots_video_teardown": td and td["pacing"]["scene_count"], "beats_video_teardown": td and td["pacing"]["beat_count"],
     "cuts_per_min_pyscenedetect": psd and dur and round((len(psd) - 1) * 60 / dur, 1), "shots_roi_pyscenedetect": roi_s and len(roi_s), "cuts_per_min_roi": roi_s and dur and round((len(roi_s) - 1) * 60 / dur, 1), "cuts_per_min_teardown": td and dur and round((td["pacing"]["scene_count"] - 1) * 60 / dur, 1), "words": tr and tr["stats"]["words"], "wpm": tr and tr["stats"]["words_per_minute_over_speech"], "language": tr and tr["stats"]["language"],
     "tempo_bpm": au and au["tempo_bpm"], "audio_layers_window_counts": au and au["layer_window_counts"], "sound_event_candidates": au and len(au["sound_events"]),
     "ocr_frames_sampled": ri and len(ocr_frames), "ocr_frames_with_text": ri and len(ocr_text), "ocr_text_share": ri and ocr_frames and round(len(ocr_text) / len(ocr_frames), 2),
     "palette_teardown": td and td.get("palette") or td and td.get("colors")}
rep = {"id": vid, "acquisition": {k: acq.get(k) for k in ("status", "kind", "source", "sha256", "bytes", "reason", "licence", "creator")}, "facts": facts, "stages": stages, "numbers": n,
       "limits": ["Tool outputs are measurements or model judgements, not human-verified annotations.", "Where the two shot detectors disagree both counts are reported; neither is assumed right.",
                  "No accuracy score is claimed for this item unless it appears in BENCHMARK-RESULTS.md (hand-annotated truth only exists for the synthetic clips and the items listed there)."]}
json.dump(rep, open(out / "report.json", "w"), indent=1, ensure_ascii=False, default=str)
col = {"PASS": "#2a7", "PARTIAL": "#c80", "BLOCKED": "#68a", "FAIL": "#c33", "NOT_APPLICABLE": "#888", "NOT_RUN": "#c33"}
rows = "".join(f"<tr><td>{html.escape(s['stage'])}<td>{html.escape(s['requirement'])}<td style='color:{col[s['status']]}'><b>{s['status']}</b><td>{s.get('seconds','')}<td>{html.escape(s.get('reason','')[:200])}</tr>" for s in stages)
sheets = "".join(f"<img src='{p}' style='max-width:48%;margin:4px'>" for p in sorted(str(x.relative_to(R)) for x in R.glob("teardown/sheets/*.jpg")))
(out / "report.html").write_text(f"<!doctype html><meta charset=utf-8><title>{vid}</title><body style='font:14px sans-serif;max-width:1200px;margin:20px auto'><h1>{vid}</h1><p>Acquisition <b>{acq.get('status')}</b> ({acq.get('kind')}) sha256 <code>{(acq.get('sha256') or '')[:16]}</code></p><table border=1 cellpadding=4><tr><th>stage<th>requirement<th>status<th>s<th>reason</tr>{rows}</table><pre>{html.escape(json.dumps(n, indent=1, default=str))}</pre>{sheets}<ul>{''.join('<li>'+html.escape(x) for x in rep['limits'])}</ul></body>")
print("\n".join(f"{s['stage']:22} {s['status']:15} {s['reason'][:90]}" for s in stages)); print("NUMBERS", json.dumps(n, default=str))
