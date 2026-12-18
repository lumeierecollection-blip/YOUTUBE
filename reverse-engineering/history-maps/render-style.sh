#!/usr/bin/env bash
# Renders one explainer-video history-map style, both aspects, then measures it. Input: $STYLE. Output: /tmp/out
set +e
O=/tmp/out; mkdir -p $O; cd /tmp
git clone --depth 1 https://github.com/doorlessai/explainer-video ev; cd ev; git rev-parse HEAD > $O/commit.txt
npm ci 2>&1 | tail -2
npx playwright-core install chromium --with-deps 2>&1 | tail -2
s="$STYLE"
cp styles/$s/STYLE.md $O/STYLE.md; cp styles/$s/style.json $O/style.json
if [ -n "$PALETTE" ]; then
  mkdir -p /tmp/repo-cfg; cp -r "$GITHUB_WORKSPACE/config" /tmp/repo-cfg/ 2>/dev/null
  node "$GITHUB_WORKSPACE/reverse-engineering/history-maps/patch-palette.mjs" $s styles/$s/demo/index.html > $O/palette.txt 2>&1 || { echo "PALETTE PATCH FAILED"; cat $O/palette.txt; exit 3; }
  OUTSUF="-realmap"
fi
for a in 16:9 9:16; do
  n=$(echo $a | tr ':' 'x')
  echo "RENDER $s $a"; ( time node core/render/render-video.mjs $s --aspect $a --out $O/$s$OUTSUF-$n.mp4 ) 2>&1 | tail -6
  m=$O/$s$OUTSUF-$n.mp4; [ -f "$m" ] || continue
  ffprobe -v error -show_entries format=duration:stream=width,height,r_frame_rate,codec_name -of compact "$m" | tee -a $O/probe.txt
  ffmpeg -nostdin -v error -y -i "$m" -vf "fps=1/2,scale=360:-2,tile=6x2" -frames:v 1 "$O/$s$OUTSUF-$n-sheet.jpg"
  { echo "== $s $a"; ffmpeg -nostdin -hide_banner -i "$m" -vf "select='gt(scene,0.4)',showinfo" -an -f null - 2>&1 | grep -c "pts_time" ; } >> $O/measure.txt
  { echo "freeze $s $a"; ffmpeg -nostdin -hide_banner -i "$m" -vf "freezedetect=n=0.003:d=0.5" -an -f null - 2>&1 | grep -E "freeze_(start|duration)"; } >> $O/measure.txt
  { echo "ydif $s $a"; ffmpeg -nostdin -hide_banner -i "$m" -vf "scale=96:-1,signalstats,metadata=print:key=lavfi.signalstats.YDIF:file=-" -an -f null - 2>/dev/null | grep YDIF | awk -F= '{s+=$2;n++} END{if(n)print s/n}'; } >> $O/measure.txt
  ffmpeg -nostdin -v error -i "$m" -af ebur128=peak=true -f null - 2>&1 | grep -E "I:|Peak" | tail -2 >> $O/measure.txt
done
ls -la $O
