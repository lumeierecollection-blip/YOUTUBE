#!/usr/bin/env bash
# Audition reel: each sound of a palette on its own 3 s card, labelled (role, id, title/original filename, source), played twice.
#   audition-reel.sh <sounds-dir> <labels.json {id:{role,title,source}}> <out.mp4>
set -euo pipefail
SND="$1"; LAB="$2"; OUT="$3"; T=$(mktemp -d); FONT=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf; FONT2=/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf
i=0; list="$T/list.txt"; : > "$list"
for id in $(jq -r 'to_entries | sort_by(.value.order // 99) | .[].key' "$LAB"); do
  f=$(ls "$SND"/"$id".* 2>/dev/null | head -1); [ -n "$f" ] || { echo "missing $id"; continue; }
  jq -r --arg id "$id" '.[$id] | "\(.role | ascii_upcase)"' "$LAB" > "$T/a$i.txt"
  jq -r --arg id "$id" '.[$id].title' "$LAB" > "$T/b$i.txt"; jq -r --arg id "$id" '.[$id].source' "$LAB" > "$T/s$i.txt"; printf 'plays twice' > "$T/p$i.txt"
  ffmpeg -hide_banner -loglevel error -y -f lavfi -i "color=c=0x111111:s=1080x1920:r=30:d=3.2" -f lavfi -i "anullsrc=r=48000:cl=stereo" -i "$f" \
    -filter_complex "[2:a]aformat=sample_rates=48000:channel_layouts=stereo,atrim=0:1.1,asplit=2[x][y];[x]adelay=500|500[x1];[y]adelay=1900|1900[y1];[1:a][x1][y1]amix=inputs=3:normalize=0,atrim=0:3.2[a];[0:v]drawtext=expansion=none:fontfile=$FONT:textfile=$T/a$i.txt:fontcolor=0xF5C542:fontsize=72:x=(w-text_w)/2:y=760,drawtext=expansion=none:fontfile=$FONT2:textfile=$T/b$i.txt:fontcolor=white:fontsize=36:x=(w-text_w)/2:y=880,drawtext=expansion=none:fontfile=$FONT2:textfile=$T/s$i.txt:fontcolor=0xBBBBBB:fontsize=30:x=(w-text_w)/2:y=940,drawtext=expansion=none:fontfile=$FONT2:textfile=$T/p$i.txt:fontcolor=0x888888:fontsize=26:x=(w-text_w)/2:y=1000[v]" \
    -map "[v]" -map "[a]" -c:v libx264 -pix_fmt yuv420p -c:a aac -ar 48000 -t 3.2 "$T/c$i.mp4"
  echo "file '$T/c$i.mp4'" >> "$list"; i=$((i+1))
done
ffmpeg -hide_banner -loglevel error -y -f concat -safe 0 -i "$list" -c copy "$OUT"
echo "audition reel: $i sounds -> $OUT"
