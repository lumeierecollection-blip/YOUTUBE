#!/usr/bin/env bash
# Same 12 s script, four materially different looks, two aspect ratios, through the real faceless engine.
# Any style failure is recorded and fails the job at the end (no fallback renderer, no silent skip).
set -u
O=${OUT:-/tmp/out}; mkdir -p $O; REPO=$PWD
SHA=ca04944b268c38d0c7218069f312b425781ce834
git clone -q https://github.com/kevinbadi/claude-motion-faceless-skills /tmp/fl && git -C /tmp/fl checkout -q $SHA || exit 1
(cd /tmp/fl/skills/motion-styles/engine && npm ci 2>&1 | tail -1)
export ENGINE_FACELESS=/tmp/fl CHROME_PATH=$(command -v google-chrome)
cp /tmp/fl/LICENSE $O/engine-LICENSE.txt; git -C /tmp/fl rev-parse HEAD > $O/engine-commit.txt
cp /tmp/fl/skills/motion-styles/engine/package.json $O/engine-package.json
node platform/styles/benchmark/verify-source.mjs platform/styles/benchmark/plan.json $O/source-manifest.json || { echo "SOURCE CHECK FAILED" > $O/FAILED.txt; exit 1; }
cp platform/styles/benchmark/plan.json $O/scene-plan.json
FAIL=0
for entry in vox-collage:editorial-collage 3d-soft:soft-3d flat-diagram:editorial-chart cinematic:film-noir; do
  label=${entry%%:*}; id=${entry##*:}
  for size in 1920x1080 1080x1920; do
    node platform/styles/render.mjs --channel court-and-spotlight --style $id --plan platform/styles/benchmark/plan.json --size $size --out $O/render >> $O/render-all.log 2>&1 || { echo "FAIL $id $size" >> $O/FAILED.txt; FAIL=1; continue; }
    mv $O/render/$id-$size.mp4 $O/render/$label-$id-$size.mp4 2>/dev/null
  done
done
# contact sheet: one row per style, five moments each (landscape); portrait sheet alongside
FONT=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf
for size in 1920x1080 1080x1920; do
  rows=""; n=0
  for f in $O/render/*-$size.mp4; do
    [ -f "$f" ] || continue; b=$(basename $f .mp4)
    if [ $size = 1920x1080 ]; then w=384; h=216; else w=216; h=384; fi
    for t in 1.0 3.2 5.8 7.2 10.5; do ffmpeg -nostdin -v error -y -ss $t -i $f -frames:v 1 -vf "scale=$w:$h" /tmp/f_${b}_$t.png; done
    ffmpeg -nostdin -v error -y $(for t in 1.0 3.2 5.8 7.2 10.5; do echo -n "-i /tmp/f_${b}_$t.png "; done) -filter_complex "hstack=5,drawtext=fontfile=$FONT:text='${b%%-$size}':x=8:y=8:fontsize=22:fontcolor=white:box=1:boxcolor=black@0.7" -frames:v 1 /tmp/row_$n.png
    n=$((n+1))
  done
  [ $n -gt 0 ] && ffmpeg -nostdin -v error -y $(for i in $(seq 0 $((n-1))); do echo -n "-i /tmp/row_$i.png "; done) -filter_complex "vstack=$n" -frames:v 1 -q:v 3 $O/contact-sheet-$size.jpg
done
# loudness per render (EBU R128). The engine's sound is synthesized sfx and beds only: no narration, no music stem yet.
for f in $O/render/*.mp4; do
  [ -f "$f" ] || continue
  ffmpeg -nostdin -hide_banner -i $f -af ebur128=peak=true -f null - 2> /tmp/ebu.txt
  I=$(grep -A1 "Integrated loudness" /tmp/ebu.txt | grep -o "I: *[-0-9.]*" | grep -o "[-0-9.]*"); P=$(grep -A1 "True peak" /tmp/ebu.txt | grep -o "Peak: *[-0-9.]*" | grep -o "[-0-9.]*")
  echo "$(basename $f .mp4) integrated_LUFS=$I true_peak_dBTP=$P duration_s=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $f)" >> $O/loudness.txt
  ffmpeg -nostdin -v error -y -i $f -vn -ac 2 -ar 48000 $O/render/$(basename $f .mp4).final-stem.wav
done
exit $FAIL
