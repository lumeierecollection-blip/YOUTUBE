#!/usr/bin/env bash
# Visual stages on one verified video. Each tool is its own recorded stage; a failure is recorded, never hidden.
# usage: stage_visual.sh <video> <outdir>      env: TEARDOWN_DIR (pinned video-teardown checkout)
set -u; V=$1; O=$2; S=$(dirname "$0"); mkdir -p "$O"
cp "$V" "$O/.in.${V##*.}" 2>/dev/null || true
python3 "$S/stage.py" inspect   "$O" -- sh -c "ffprobe -v error -show_format -show_streams -of json '$V' > '$O/ffprobe.json'"
python3 "$S/stage.py" shots_pyscenedetect "$O" -- scenedetect -i "$V" -q detect-content list-scenes -f "$O/pyscenedetect-content.csv"
mkdir -p "$O/td" && cp "$V" "$O/td/in.mp4" 2>/dev/null || ffmpeg -v error -y -i "$V" -c copy "$O/td/in.mp4"
python3 "$S/stage.py" frames_teardown "$O" -- python3 "$TEARDOWN_DIR/teardown.py" "$O/td/in.mp4"
rm -f "$O/td/in.mp4"; [ -d "$O/td/in.teardown" ] && mv "$O/td/in.teardown" "$O/teardown" ; rm -rf "$O/td" "$O"/.in.*
python3 "$S/stage.py" motion_evidence_reav "$O" -- reverse-engineer-any-video evidence "$V" --out "$O/reav-evidence" --no-transcript --detect-dissolves
