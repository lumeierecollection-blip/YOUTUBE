#!/usr/bin/env bash
# Thin launcher: runs the registry's selected tools on ONE video and collects their own outputs. No analysis logic here.
# usage: run_tools.sh <video.mp4> <outdir> [--transcript]
# env:   TEARDOWN_DIR  path to a checkout of RomanSlack/video-teardown at the commit pinned in registry.json
set -euo pipefail
video=$1; out=$2; transcript=${3:-}
mkdir -p "$out"
ffprobe -v error -show_format -show_streams -of json "$video" > "$out/ffprobe.json"
scenedetect -i "$video" -q detect-content list-scenes -f "$out/pyscenedetect-content.csv" || echo "FAILED pyscenedetect" >> "$out/failures.txt"
if [ -n "${TEARDOWN_DIR:-}" ]; then
  mkdir -p "$out/teardown-in" && cp "$video" "$out/teardown-in/in.mp4"
  python3 "$TEARDOWN_DIR/teardown.py" "$out/teardown-in/in.mp4" || echo "FAILED video-teardown" >> "$out/failures.txt"
  mv "$out/teardown-in/in.teardown" "$out/video-teardown" 2>/dev/null || true
  rm -rf "$out/teardown-in"
fi
tflag=--no-transcript; [ "$transcript" = "--transcript" ] && tflag=""
reverse-engineer-any-video index "$video" --out "$out/reav-index" $tflag --no-ocr || echo "FAILED reav index" >> "$out/failures.txt"
reverse-engineer-any-video evidence "$video" --out "$out/reav-evidence" --no-transcript --detect-dissolves || echo "FAILED reav evidence" >> "$out/failures.txt"
[ -d "$out/reav-index" ] && reverse-engineer-any-video view "$out/reav-index" --out "$out/review.html" || true
[ -f "$out/failures.txt" ] && { echo "some tools failed:"; cat "$out/failures.txt"; exit 1; } || echo "all selected tools ran"
