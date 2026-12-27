#!/usr/bin/env bash
# Technical QC for one bench MP4: probe, loudness (EBU R128 integrated + true peak), black and freeze detection,
# a 2 frames/s contact sheet, and per-frame MD5s (for the determinism comparison). Writes <out>/<name>.qc.json.
#   qc.sh <mp4> <out-dir> <name>
set -euo pipefail
F="$1"; O="$2"; N="$3"; mkdir -p "$O"
probe=$(ffprobe -v error -show_entries format=duration:stream=codec_type,codec_name,width,height,r_frame_rate,nb_frames -of json "$F")
has_audio=$(echo "$probe" | jq '[.streams[] | select(.codec_type=="audio")] | length')
lufs=null; tp=null
if [ "$has_audio" -gt 0 ]; then
  ffmpeg -hide_banner -nostats -i "$F" -map 0:a -af ebur128=peak=true -f null - 2> "$O/$N.ebur128.txt" || true
  lufs=$(grep -A12 "Summary" "$O/$N.ebur128.txt" | awk '/I:/ {print $2; exit}')
  tp=$(grep -A12 "Summary" "$O/$N.ebur128.txt" | awk '/Peak:/ {print $2; exit}')
fi
ffmpeg -hide_banner -nostats -i "$F" -vf "blackdetect=d=0.25:pix_th=0.10" -an -f null - 2> "$O/$N.black.txt" || true
ffmpeg -hide_banner -nostats -i "$F" -vf "freezedetect=n=0.003:d=1.0" -an -f null - 2> "$O/$N.freeze.txt" || true
black=$(grep -c "black_start" "$O/$N.black.txt" || true)
freeze=$(grep -c "freeze_start" "$O/$N.freeze.txt" || true)
dur=$(echo "$probe" | jq -r .format.duration)
cols=6; n=$(python3 -c "import math;print(math.ceil(float('$dur')*2))"); rows=$(( (n + cols - 1) / cols ))
ffmpeg -v error -y -i "$F" -vf "fps=2,scale=180:-2,tile=${cols}x${rows}:padding=4:color=white" -frames:v 1 "$O/$N.contact-2fps.jpg"
ffmpeg -v error -i "$F" -map 0:v -f framemd5 "$O/$N.framemd5"
jq -n --argjson probe "$probe" --arg lufs "$lufs" --arg tp "$tp" --arg black "$black" --arg freeze "$freeze" --arg name "$N" \
  '{name:$name, duration_s:($probe.format.duration|tonumber), streams:$probe.streams, integrated_lufs:($lufs|tonumber? // null), true_peak_dbtp:($tp|tonumber? // null), black_segments:($black|tonumber), freeze_segments:($freeze|tonumber)}' > "$O/$N.qc.json"
cat "$O/$N.qc.json"
