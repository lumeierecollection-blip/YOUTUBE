#!/usr/bin/env bash
# Join labelled clips into one comparison video: a 2 s silent title card before each clip.
#   compare.sh <out.mp4> "<label>|<clip.mp4>" ...
set -euo pipefail
OUT="$1"; shift; T=$(mktemp -d); i=0; inputs=(); filt=""; n=0
FONT=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf
for pair in "$@"; do
  label="${pair%%|*}"; clip="${pair#*|}"
  # one drawtext per line (some ffmpeg builds draw a box glyph for a newline inside textfile)
  dt=""; j=0
  while IFS= read -r line; do printf '%s' "$line" > "$T/l$i-$j.txt"; dt+="${dt:+,}drawtext=expansion=none:fontfile=$FONT:textfile=$T/l$i-$j.txt:fontcolor=white:fontsize=$([ $j = 0 ] && echo 60 || echo 44):x=(w-text_w)/2:y=$((820 + j*90))"; j=$((j+1)); done <<< "$label"
  ffmpeg -hide_banner -loglevel error -y -f lavfi -i "color=c=0x111111:s=1080x1920:r=30:d=2" -f lavfi -i "anullsrc=r=48000:cl=stereo" -t 2 \
    -vf "$dt" -c:v libx264 -pix_fmt yuv420p -c:a aac -ar 48000 -ac 2 -shortest "$T/c$i.mp4"
  ffmpeg -hide_banner -loglevel error -y -i "$clip" -vf "scale=1080:1920,fps=30" -c:v libx264 -pix_fmt yuv420p -c:a aac -ar 48000 -ac 2 "$T/v$i.mp4"
  inputs+=(-i "$T/c$i.mp4" -i "$T/v$i.mp4"); filt+="[$((2*i)):v][$((2*i)):a][$((2*i+1)):v][$((2*i+1)):a]"; n=$((n+2)); i=$((i+1))
done
ffmpeg -hide_banner -loglevel error -y "${inputs[@]}" -filter_complex "${filt}concat=n=$n:v=1:a=1[v][a]" -map "[v]" -map "[a]" -c:v libx264 -crf 20 -pix_fmt yuv420p -c:a aac -b:a 192k "$OUT"
echo "comparison: $OUT"
