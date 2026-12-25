#!/usr/bin/env bash
# Join labelled clips into one comparison video: a 2 s silent title card before each clip.
#   compare.sh <out.mp4> "<label>|<clip.mp4>" ...
set -euo pipefail
OUT="$1"; shift; T=$(mktemp -d); i=0; inputs=(); filt=""; n=0
FONT=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf
for pair in "$@"; do
  label="${pair%%|*}"; clip="${pair#*|}"
  printf '%s' "$label" > "$T/l$i.txt"
  ffmpeg -hide_banner -loglevel error -y -f lavfi -i "color=c=0x111111:s=1080x1920:r=30:d=2" -f lavfi -i "anullsrc=r=48000:cl=stereo" -t 2 \
    -vf "drawtext=fontfile=$FONT:textfile=$T/l$i.txt:expansion=none:fontcolor=white:fontsize=54:line_spacing=18:x=(w-text_w)/2:y=(h-text_h)/2" -c:v libx264 -pix_fmt yuv420p -c:a aac -ar 48000 -ac 2 -shortest "$T/c$i.mp4"
  ffmpeg -hide_banner -loglevel error -y -i "$clip" -vf "scale=1080:1920,fps=30" -c:v libx264 -pix_fmt yuv420p -c:a aac -ar 48000 -ac 2 "$T/v$i.mp4"
  inputs+=(-i "$T/c$i.mp4" -i "$T/v$i.mp4"); filt+="[$((2*i)):v][$((2*i)):a][$((2*i+1)):v][$((2*i+1)):a]"; n=$((n+2)); i=$((i+1))
done
ffmpeg -hide_banner -loglevel error -y "${inputs[@]}" -filter_complex "${filt}concat=n=$n:v=1:a=1[v][a]" -map "[v]" -map "[a]" -c:v libx264 -crf 20 -pix_fmt yuv420p -c:a aac -b:a 192k "$OUT"
echo "comparison: $OUT"
