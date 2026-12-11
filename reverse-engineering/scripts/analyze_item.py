#!/usr/bin/env python3
"""Run every applicable analysis stage on ONE item, independently: a failed/blocked stage is recorded and the rest still run.
usage: analyze_item.py --id ID --acq <dir with acquisition.json (+video.*)> --out <dir>   env: TEARDOWN_DIR, WHISPER_MODEL, OCR_SAMPLE_EVERY"""
import argparse, glob, json, os, pathlib, shutil, subprocess, sys
S = pathlib.Path(__file__).parent; sys.path.insert(0, str(S))
from stage import run_stage, write_status
ap = argparse.ArgumentParser(); ap.add_argument("--id", required=True); ap.add_argument("--acq", required=True); ap.add_argument("--out", required=True); a = ap.parse_args()
out = pathlib.Path(a.out); out.mkdir(parents=True, exist_ok=True); acq = json.load(open(pathlib.Path(a.acq) / "acquisition.json")); shutil.copy(pathlib.Path(a.acq) / "acquisition.json", out / "acquisition.json")
MEDIA = ["inspect", "roi_detect", "shots_pyscenedetect", "shots_roi_pyscenedetect", "frames_teardown", "motion_evidence_reav", "ocr_index_reav", "transcribe", "audio", "align"]
if acq["status"] != "PASS":
    for s in MEDIA: write_status(out, s, "BLOCKED" if acq["status"] == "BLOCKED" else "FAIL", f"no verified media: acquisition {acq['status']} - {acq.get('reason', '')}"[:300])
    write_status(out, "thumbnail_seo", "NOT_APPLICABLE", "no YouTube metadata for this item")
    sys.exit(0)
V = sorted(glob.glob(str(pathlib.Path(a.acq) / "video.*")))[0]; py = sys.executable
probe = json.loads(subprocess.run(["ffprobe", "-v", "error", "-show_streams", "-of", "json", V], capture_output=True, text=True).stdout or "{}")
has_audio = any(s["codec_type"] == "audio" for s in probe.get("streams", []))
run_stage("inspect", out, ["sh", "-c", f"ffprobe -v error -show_format -show_streams -of json '{V}' > '{out}/ffprobe.json'"])
run_stage("shots_pyscenedetect", out, ["scenedetect", "-i", V, "-q", "detect-content", "list-scenes", "-f", str(out / "pyscenedetect-content.csv")])
run_stage("roi_detect", out, [py, str(S / "auto_roi.py"), V, str(out / "roi.json")])
try: roi = json.load(open(out / "roi.json")); roi_ok = roi["status"] == "PASS"
except Exception: roi_ok = False
if roi_ok: run_stage("shots_roi_pyscenedetect", out, ["scenedetect", "-i", V, "-q", "--crop", str(roi["x0"]), str(roi["y0"]), str(roi["x1"]), str(roi["y1"]), "detect-content", "-t", "8", "list-scenes", "-f", str(out / "pyscenedetect-roi.csv")])
else: write_status(out, "shots_roi_pyscenedetect", "NOT_APPLICABLE", "changes span the whole frame (or no usable motion): the whole-frame detector already sees them")
td = os.environ.get("TEARDOWN_DIR"); (out / "_td").mkdir(exist_ok=True)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", V, "-c", "copy", str(out / "_td/in.mp4")]) if not V.endswith(".mp4") else shutil.copy(V, out / "_td/in.mp4")
run_stage("frames_teardown", out, [py, f"{td}/teardown.py", str(out / "_td/in.mp4")])
if (out / "_td/in.teardown").exists(): shutil.move(str(out / "_td/in.teardown"), str(out / "teardown"))
shutil.rmtree(out / "_td", ignore_errors=True)
run_stage("motion_evidence_reav", out, ["reverse-engineer-any-video", "evidence", V, "--out", str(out / "reav-evidence"), "--no-transcript", "--detect-dissolves"])
run_stage("ocr_index_reav", out, ["reverse-engineer-any-video", "index", V, "--out", str(out / "reav-index"), "--no-transcript", "--sample-every", os.environ.get("OCR_SAMPLE_EVERY", "2")])
if has_audio:
    run_stage("transcribe", out, [py, str(S / "transcribe.py"), V, str(out)]); run_stage("audio", out, [py, str(S / "audio.py"), V, str(out)])
else:
    for s in ("transcribe", "audio"): write_status(out, s, "NOT_APPLICABLE", "file has no audio stream")
if (pathlib.Path(a.acq) / "info.json").exists(): run_stage("thumbnail_seo", out, [py, str(S / "thumbnail_seo.py"), a.acq, str(out)])
else: write_status(out, "thumbnail_seo", "NOT_APPLICABLE", "no YouTube metadata/thumbnail for this item (not a YouTube reference)")
run_stage("align", out, [py, str(S / "align.py"), str(out), str(out / "alignment.json")])
