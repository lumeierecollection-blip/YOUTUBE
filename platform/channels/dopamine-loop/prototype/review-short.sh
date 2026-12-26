#!/usr/bin/env bash
# Review package for one of the five Dopamine Loop Shorts, all from the real render: contact sheet, a style frame per shot, a captioned
# storyboard, a strip of 12 consecutive frames from the middle of each shot, loudness, black and freeze reports.
# Usage: review-short.sh <timeline.json> <mp4> <episode-file> <out-dir>
set -uo pipefail
TL=$1; V=$2; EPF=$3; R=$4/review; T=$(mktemp -d); mkdir -p "${R:?}/strips"
[ -f "$V" ] || { echo "no MP4, nothing to review"; exit 0; }
ffmpeg -nostdin -v error -y -i "$V" -vf "fps=1,scale=270:-1" $T/c%03d.jpg && montage $T/c*.jpg -tile 6x -geometry +3+3 -background '#111' $R/contact-sheet.jpg
node -e "import('./'+process.argv[1]).then(m=>{const tl=require(process.argv[2]);const V=Object.fromEntries(m.EPISODE.beats.map(b=>[b.id,b.vo]));for(const s of tl.shots)console.log([s.id,s.start.toFixed(2),s.end.toFixed(2),(s.start+s.len*0.5).toFixed(2),(s.end-0.2).toFixed(2),(V[s.beat]||'').replace(/ /g,'_')].join(' '))})" "$EPF" "$TL" > $T/shots.txt
title=$(node -e "import('./'+process.argv[1]).then(m=>console.log(m.EPISODE.title))" "$EPF")
i=0; while read id a b mid end vo; do i=$((i+1)); txt=$(echo $vo | tr _ ' ')
  ffmpeg -nostdin -v error -y -ss $end -i "$V" -frames:v 1 $R/style-frame-0$i.png
  ffmpeg -nostdin -v error -y -ss $mid -i "$V" -frames:v 1 -vf scale=360:-1 $T/p$i.png
  convert -size 360x150 -background '#16181d' -fill '#d8d8d8' -font DejaVu-Sans -pointsize 13 caption:"$i. $id  ($a to $b s)
\"$txt\"" $T/t$i.png && convert $T/p$i.png $T/t$i.png -append $T/s$i.png || cp $T/p$i.png $T/s$i.png
  echo "| $i | $id | $a to $b s | $txt |" >> $T/sb.md
  mkdir -p $T/st-$i; ffmpeg -nostdin -v error -y -ss $mid -i "$V" -frames:v 12 -vf scale=180:320 $T/st-$i/%02d.png; montage $T/st-$i/*.png -tile 12x1 -geometry +2+2 -background '#111' $R/strips/0$i-$id.jpg
done < $T/shots.txt
montage $T/s*.png -tile 3x -geometry +6+6 -background '#0d0f12' $R/storyboard.png
{ echo "# Storyboard: $title"; echo; echo "| # | Shot | Time | Narration |"; echo "|---|---|---|---|"; cat $T/sb.md; } > $R/storyboard.md
ffmpeg -hide_banner -nostats -i "$V" -af ebur128=peak=true -f null - 2> $R/loudness.txt; ffmpeg -hide_banner -nostats -i "$V" -vf blackdetect=d=0.3:pix_th=0.04 -an -f null - 2> $R/black.txt
ffmpeg -hide_banner -nostats -i "$V" -vf freezedetect=n=0.0005:d=2.5 -an -f null - 2> $R/freeze.txt
ffprobe -v error -show_entries format=duration:stream=codec_name,width,height,r_frame_rate -of json "$V" > $R/probe.json
echo "review ok"
