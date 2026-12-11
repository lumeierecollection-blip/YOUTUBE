#!/usr/bin/env bash
# On-screen text via reverse-engineer-any-video index (Tesseract). usage: stage_ocr.sh <video> <outdir>
set -u; V=$1; O=$2; S=$(dirname "$0"); mkdir -p "$O"
python3 "$S/stage.py" ocr_index_reav "$O" -- reverse-engineer-any-video index "$V" --out "$O/reav-index" --no-transcript --sample-every "${OCR_SAMPLE_EVERY:-2}"
