#!/usr/bin/env bash
# Technical QA for one rendered version: size, length, audio, black frames, loudness, plus frames for a person to look at.
#   qa.sh <short.mp4> <out-dir> <label>
# A pass here is not a pass of the video: frames and the full MP4 are reviewed by eye afterwards.
set -euo pipefail
V="$1"; O="$2"; L="$3"; mkdir -p "$O/frames" "$O/first3s"
probe=$(ffprobe -v error -show_entries stream=codec_type,width,height,r_frame_rate:format=duration -of json "$V")
dur=$(echo "$probe" | jq -r '.format.duration')
w=$(echo "$probe" | jq -r '[.streams[]|select(.codec_type=="video")][0].width')
h=$(echo "$probe" | jq -r '[.streams[]|select(.codec_type=="video")][0].height')
aud=$(echo "$probe" | jq '[.streams[]|select(.codec_type=="audio")]|length')
black=$(ffmpeg -hide_banner -nostats -i "$V" -vf "blackdetect=d=0.1:pic_th=0.95" -an -f null - 2>&1 | grep -c black_start || true)
loud=$(ffmpeg -hide_banner -nostats -i "$V" -af ebur128=framelog=quiet -f null - 2>&1 | awk '/I:/{v=$2} END{print v}')
# one frame per second (contact sheet) and every 0.25 s of the first three seconds
ffmpeg -hide_banner -loglevel error -y -i "$V" -vf "fps=1,scale=270:480" "$O/frames/f%03d.jpg"
ffmpeg -hide_banner -loglevel error -y -i "$V" -vf "fps=4,scale=360:640" -t 3 "$O/first3s/t%02d.jpg"
ffmpeg -hide_banner -loglevel error -y -pattern_type glob -i "$O/frames/f*.jpg" -vf "tile=9x4:padding=6:color=white" -frames:v 1 "$O/contact-sheet.jpg"
ffmpeg -hide_banner -loglevel error -y -pattern_type glob -i "$O/first3s/t*.jpg" -vf "tile=6x2:padding=6:color=white" -frames:v 1 "$O/first-3-seconds.jpg"
# decoded audio fingerprint: identical narration + music + effects in every version gives the same hash
ah=$(ffmpeg -hide_banner -loglevel error -i "$V" -vn -ac 1 -ar 16000 -f s16le - | sha256sum | cut -c1-16)
ok=true
awk "BEGIN{exit !($dur <= 35.0)}" || ok=false
[ "$w" = 1080 ] && [ "$h" = 1920 ] || ok=false
[ "$aud" -ge 1 ] || ok=false
[ "$black" = 0 ] || ok=false
jq -n --arg l "$L" --argjson d "$dur" --argjson w "$w" --argjson h "$h" --argjson a "$aud" --argjson b "$black" --arg loud "$loud" --arg ah "$ah" --argjson ok $ok \
  '{version:$l, duration_s:$d, width:$w, height:$h, audio_streams:$a, black_segments:$b, integrated_lufs:$loud, audio_sha256_16:$ah, technical_pass:$ok}' | tee "$O/qa.json"
