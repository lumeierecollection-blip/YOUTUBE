#!/usr/bin/env python3
"""Independent QA on a rendered Short: probes streams, samples frames from the
FINAL mp4, OCRs them with tesseract, checks text legibility/safe margins,
non-blank visuals and non-silent audio, and writes a contact sheet.

Usage: python3 scripts/new-shorts/qa_render.py <final.mp4> <script.json> <outdir>
Exit 1 on any hard defect. Does not trust renderer-generated meta or slides.
"""

import glob
import json
import os
import re
import subprocess
import sys

import numpy as np
from PIL import Image

W, H = 1080, 1920
SCALE = 2  # sampled frames are 540x960


def run(cmd):
    return subprocess.run(cmd, check=True, capture_output=True, text=True).stdout


def words(text):
    return set(re.findall(r"[a-z0-9]{4,}", text.lower()))


def ocr_tsv(path):
    out = run(["tesseract", path, "stdout", "--psm", "11", "tsv"])
    rows = []
    for line in out.splitlines()[1:]:
        cols = line.split("\t")
        if len(cols) != 12:
            continue
        try:
            conf = float(cols[10])
            left, top, w, h = int(cols[6]), int(cols[7]), int(cols[8]), int(cols[9])
        except ValueError:
            continue
        txt = cols[11].strip()
        if conf < 30 or not txt or cols[0] != "5":
            continue
        rows.append({
            "text": txt,
            "left": left * SCALE,
            "top": top * SCALE,
            "right": (left + w) * SCALE,
            "bottom": (top + h) * SCALE,
            "conf": conf,
        })
    return rows


def main():
    mp4, script_path, outdir = sys.argv[1], sys.argv[2], sys.argv[3]
    os.makedirs(outdir, exist_ok=True)
    s = json.load(open(script_path))
    sentences = [x["text"] for x in s["sentences"]]
    defects = []

    probe = json.loads(run([
        "ffprobe", "-v", "error", "-print_format", "json",
        "-show_format", "-show_streams", mp4,
    ]))
    fmt = probe["format"]
    v = [x for x in probe["streams"] if x["codec_type"] == "video"][0]
    a = [x for x in probe["streams"] if x["codec_type"] == "audio"][0]
    duration = float(fmt["duration"])
    if v["width"] != W or v["height"] != H:
        defects.append(f"wrong resolution {v['width']}x{v['height']}")
    if v["codec_name"] != "h264" or a["codec_name"] != "aac":
        defects.append(f"unexpected codecs {v['codec_name']}/{a['codec_name']}")
    if not (10 <= duration <= 60):
        defects.append(f"duration out of range: {duration}")

    vol = subprocess.run(
        ["ffmpeg", "-hide_banner", "-i", mp4, "-af", "volumedetect",
         "-vn", "-f", "null", "-"],
        check=True, capture_output=True, text=True,
    ).stderr
    mean_v = float(re.search(r"mean_volume:\s*([-\d.]+) dB", vol).group(1))
    max_v = float(re.search(r"max_volume:\s*([-\d.]+) dB", vol).group(1))
    if mean_v < -45 or max_v < -20:
        defects.append(f"audio too quiet/silent mean={mean_v} max={max_v}")

    frames_dir = os.path.join(outdir, "frames")
    os.makedirs(frames_dir, exist_ok=True)
    run(["ffmpeg", "-v", "error", "-y", "-i", mp4,
         "-vf", "fps=1,scale=540:960",
         os.path.join(frames_dir, "f_%03d.png")])
    frames = sorted(glob.glob(os.path.join(frames_dir, "f_*.png")))
    if len(frames) < 5:
        defects.append(f"too few sampled frames: {len(frames)}")

    sheet = os.path.join(outdir, "contact-sheet.jpg")
    run(["ffmpeg", "-v", "error", "-y", "-pattern_type", "glob",
         "-i", os.path.join(frames_dir, "f_*.png"),
         "-vf", "scale=270:480,tile=4x4", "-frames:v", "1", sheet])

    margins = []
    blank = []
    contrast = []
    frame_ocr = []
    for i, fp in enumerate(frames):
        arr = np.asarray(Image.open(fp).convert("RGB"), dtype=np.float32)
        luma = arr[..., 0] * 0.2126 + arr[..., 1] * 0.7152 + arr[..., 2] * 0.0722
        bright = luma > 120
        if bright.sum() < 300:
            blank.append(i)
        fg = float(luma[bright].mean()) if bright.sum() else 0.0
        bg = float(np.median(luma[~bright])) if (~bright).sum() else 0.0
        contrast.append(round(fg - bg, 1))
        rows = ocr_tsv(fp)
        frame_ocr.append(rows)
        bad = [r for r in rows if r["left"] < 40 or r["top"] < 40
               or r["right"] > W - 40 or r["bottom"] > H - 40]
        if bad:
            margins.append({"frame": i, "words": [b["text"] for b in bad][:8]})

    if blank:
        defects.append(f"blank/dark sampled frames: {blank}")
    if min(contrast) < 40:
        defects.append(f"low text contrast: min={min(contrast)}")
    if margins:
        defects.append(f"text outside safe margins: {margins[:3]}")

    sentence_matches = []
    for idx, sentence in enumerate(sentences):
        expected = words(sentence)
        best = (0.0, None, [])
        for fi, rows in enumerate(frame_ocr):
            seen = words(" ".join(r["text"] for r in rows))
            recall = len(expected & seen) / max(1, len(expected))
            if recall > best[0]:
                best = (round(recall, 3), fi, sorted(expected - seen))
        sentence_matches.append({
            "sentence": idx,
            "best_ocr_recall": best[0],
            "frame": best[1],
            "missing_words": best[2][:10],
        })
        if best[0] < 0.6:
            defects.append(f"sentence {idx} not legible in rendered frames (OCR recall {best[0]})")

    # Monotonic slide order: best-matching frame indices should not go backwards.
    idxs = [m["frame"] for m in sentence_matches]
    backwards = [i for i in range(1, len(idxs))
                 if idxs[i] is not None and idxs[i - 1] is not None and idxs[i] < idxs[i - 1]]
    if backwards:
        defects.append(f"slide order appears out of sequence at sentences {backwards}")

    report = {
        "production_id": s.get("production_id"),
        "slug": s.get("slug"),
        "file": os.path.basename(mp4),
        "verdict": "PASS" if not defects else "FAIL",
        "defects": defects,
        "stream": {
            "duration_s": duration,
            "size_bytes": int(fmt["size"]),
            "video": f"{v['codec_name']} {v['width']}x{v['height']} {v.get('avg_frame_rate')}",
            "audio": f"{a['codec_name']} {a.get('sample_rate')}Hz",
            "mean_volume_db": mean_v,
            "max_volume_db": max_v,
        },
        "visual": {
            "sampled_frames": len(frames),
            "min_contrast_db": min(contrast) if contrast else 0,
            "blank_frames": blank,
            "safe_margin_violations": margins,
            "sentence_ocr": sentence_matches,
            "frame_ocr_text": [
                {"frame": fi, "text": " | ".join(r["text"] for r in rows)[:260]}
                for fi, rows in enumerate(frame_ocr)
            ],
            "contact_sheet": os.path.basename(sheet),
        },
        "human_audio_review": "UNVERIFIED",
        "vision_model_review": "NOT_PERFORMED_NO_VISION_API_KEY",
    }
    with open(os.path.join(outdir, "qa.json"), "w") as fh:
        json.dump(report, fh, indent=2)
    print(json.dumps(report, indent=2))
    sys.exit(0 if not defects else 1)


if __name__ == "__main__":
    main()
