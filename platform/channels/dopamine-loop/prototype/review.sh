#!/usr/bin/env bash
# Review package for the prototype (issues #22 to #26), all from the real render: contact sheets, style frames, storyboard, animation test
# with consecutive-frame strips, character sheet, loudness, black and freeze reports. Usage: review.sh <timeline.json> <out-dir> <sheets-dir>
set -uo pipefail
TL=$1; O=$2; SH=$3; V=$O/dopamine-loop-compare-prototype.mp4; R=$O/review; T=$(mktemp -d); mkdir -p "${R:?}/strips"
[ -f "$V" ] || { echo "no MP4, nothing to review"; exit 0; }
ffmpeg -nostdin -v error -y -i $V -vf "fps=1,scale=270:-1" $T/c%03d.jpg && montage $T/c*.jpg -tile 6x -geometry +3+3 -background '#111' $R/contact-sheet.jpg
python3 -I - "$TL" > $T/shots.txt <<'PY'
import json,sys
D={"room-wide":"Ordinary night. Small figure, phone glow, rain on the window. Thumb scrolls; long holds.",
 "window-reflection":"The mirror. The reflection stretches, leans and splits in three held steps; the person outside is still.",
 "silhouettes":"Tall faceless figures rise around the bed, one by one. The person is drawn smaller in two steps.",
 "shadow":"The person's own shadow, thrown by the phone, grows over the wall and ceiling in six steps; the room darkens.",
 "phone-down":"Close. The thumb stops, the phone lowers, the screen goes dark; the shadow pulls back.",
 "room-return":"The same room as the opening, ordinary again. Phone face down. Head lifts to the room; one exhale."}
for s in json.load(open(sys.argv[1]))["shots"]:
  print(s["id"], round(s["start"],2), round(s["end"],2), round(s["start"]+s["len"]*0.5,2), round(s["end"]-0.15,2), D.get(s["id"],"").replace(" ","_"))
PY
i=0; while read id a b mid end desc; do i=$((i+1)); txt=$(echo $desc | tr _ ' ')
  ffmpeg -nostdin -v error -y -ss $end -i $V -frames:v 1 $R/style-frame-0$i.png
  ffmpeg -nostdin -v error -y -ss $mid -i $V -frames:v 1 -vf scale=360:-1 $T/p$i.png
  convert -size 360x150 -background '#16181d' -fill '#d8d8d8' -font DejaVu-Sans -pointsize 13 caption:"$i. $id  (${a} to ${b} s)
$txt" $T/t$i.png && convert $T/p$i.png $T/t$i.png -append $T/s$i.png || cp $T/p$i.png $T/s$i.png
  echo "| $i | $id | ${a} to ${b} s | $txt |" >> $T/sb.md
done < $T/shots.txt
montage $T/s*.png -tile 3x -geometry +6+6 -background '#0d0f12' $R/storyboard.png
{ echo "# Storyboard: The More You Compare, the Less You Like Yourself"; echo; echo "| # | Shot | Time | What happens |"; echo "|---|---|---|---|"; cat $T/sb.md; } > $R/storyboard.md
read sa sb < <(python3 -I -c "import json,sys;S={s['id']:s for s in json.load(open(sys.argv[1]))['shots']};print(S['shadow']['start'],min(S['phone-down']['end'],S['shadow']['start']+8))" "$TL")
ffmpeg -nostdin -v error -y -ss $sa -to $sb -i $V -c:v libx264 -crf 20 -maxrate 9M -bufsize 18M -c:a aac $R/animation-test.mp4
python3 -I - "$TL" > $T/strips.txt <<'PY'
import json,sys
S={s["id"]:s for s in json.load(open(sys.argv[1]))["shots"]}
W=[("thumb-scroll","room-wide","scroll1",-0.15),("reflection-bends","window-reflection","bend",-0.1),("silhouettes-rise","silhouettes","rise",0),("person-shrinks","silhouettes","small",-0.5),
   ("shadow-grows","shadow","grow",0.2),("phone-down","phone-down","down",-0.35),("head-lifts","room-return","look",-0.3)]
for n,s,c,o in W: print(n, round(S[s]["start"]+S[s]["cues"][c]+o,3))
PY
while read n t; do mkdir -p $T/st-$n; ffmpeg -nostdin -v error -y -ss $t -i $V -frames:v 12 -vf scale=180:320 $T/st-$n/%02d.png; montage $T/st-$n/*.png -tile 12x1 -geometry +2+2 -background '#111' $R/strips/$n.jpg; done < $T/strips.txt
L=$(python3 -I -c "import json,sys;print('|'.join(json.load(open(sys.argv[1]))['poses']))" $SH/labels.json); IFS='|' read -ra PL <<< "$L"
for k in 1 2 3 4; do convert $SH/pose-$k.png -background '#2a2d33' -fill '#ddd' -font DejaVu-Sans -pointsize 22 -gravity south -splice 0x44 -annotate +0+10 "${PL[$((k-1))]}" $T/pl$k.png; done
montage $T/pl*.png -tile 4x -geometry +6+6 -background '#2a2d33' $T/poses.png; montage $SH/face-*.png -tile 5x -geometry 432x576+4+4 -background '#2a2d33' $T/faces.png
convert $T/poses.png $T/faces.png $SH/palette.png -background '#2a2d33' -gravity center -append $R/character-sheet.png
ffmpeg -hide_banner -nostats -i $V -af ebur128=peak=true -f null - 2> $R/loudness.txt; ffmpeg -hide_banner -nostats -i $V -vf blackdetect=d=0.3:pix_th=0.04 -an -f null - 2> $R/black.txt
ffmpeg -hide_banner -nostats -i $V -vf freezedetect=n=0.0005:d=2.5 -an -f null - 2> $R/freeze.txt
ffprobe -v error -show_entries format=duration:stream=codec_name,width,height,r_frame_rate -of json $V > $R/probe.json
echo "review ok"
