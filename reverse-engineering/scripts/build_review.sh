#!/usr/bin/env bash
# Build the side-by-side reviewer for one item: browser-playable copy of the verified video + REAV `view` + report + contact sheets + (own render vs reference when a pair exists).
# usage: build_review.sh <itemdir> <video> <review_dir>
set -eu; I=$1; V=$2; R=$3; mkdir -p "$R"
ffmpeg -v error -y -i "$V" -vf "scale='min(1280,iw)':-2" -c:v libx264 -preset veryfast -crf 23 -c:a aac -movflags +faststart "$R/video.mp4"
if [ -d "$I/reav-index" ] && [ -f "$I/reav-index/index.json" ]; then cp -r "$I/reav-index" "$R/index"; else reverse-engineer-any-video index "$R/video.mp4" --out "$R/index" --no-transcript --no-ocr; fi
python3 - "$R" <<'PY'
import json, sys
p = sys.argv[1] + "/index/index.json"; d = json.load(open(p)); d["video"] = "../video.mp4"; json.dump(d, open(p, "w"))
PY
reverse-engineer-any-video view "$R/index" --out "$R/review.html" --detect-dissolves
cp "$I/report/report.html" "$I/report/report.json" "$R/" 2>/dev/null || true
[ -d "$I/teardown" ] && { mkdir -p "$R/teardown"; cp -r "$I/teardown/sheets" "$R/teardown/" 2>/dev/null || true; }
echo "video.mp4 = browser-playable re-encode (<=1280 px wide) of the verified original; analysis ran on the original." > "$R/README.txt"
