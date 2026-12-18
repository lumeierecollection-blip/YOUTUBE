#!/usr/bin/env bash
# Renders one explainer-video history-map style, both aspects, then measures it. Input: $STYLE. Output: /tmp/out
set +e
O=/tmp/out; mkdir -p $O; cd /tmp
git clone --depth 1 https://github.com/doorlessai/explainer-video ev; cd ev; git rev-parse HEAD > $O/commit.txt
npm ci 2>&1 | tail -2
npx playwright-core install chromium --with-deps 2>&1 | tail -2
s="$STYLE"
if [ -n "$FILM" ]; then
  mkdir -p styles/$s/demo
  cp "$GITHUB_WORKSPACE/platform/film/$FILM/index.html" styles/$s/demo/index.html
  node "$GITHUB_WORKSPACE/platform/film/inject-palette.mjs" "$FILM_CHANNEL" styles/$s/demo/index.html || { echo "FILM PALETTE FAILED"; exit 3; }
  [ -d "$GITHUB_WORKSPACE/platform/film/$FILM/assets" ] && cp -r "$GITHUB_WORKSPACE/platform/film/$FILM/assets" styles/$s/demo/assets
  if [ -f "$GITHUB_WORKSPACE/platform/film/$FILM/photos.json" ]; then
    pip install -q rembg onnxruntime pillow 2>&1 | tail -1
    python3 "$GITHUB_WORKSPACE/platform/film/fetch-photos.py" "$GITHUB_WORKSPACE/platform/film/$FILM/photos.json" styles/$s/demo > $O/photos.txt 2>&1; cat $O/photos.txt
    grep -q REFUSED $O/photos.txt && { echo "PHOTO LICENCE REFUSED"; exit 7; }
    [ -f styles/$s/demo/credits.json ] && cp styles/$s/demo/credits.json styles/$s/demo/subject.png $O/ 2>/dev/null
  fi
  sed "s/kurzgesagt-cosmos/$s/g" styles/kurzgesagt-cosmos/style.json > styles/$s/style.json
  echo "# $s (custom film from platform/film/$FILM)" > styles/$s/STYLE.md
fi
cp styles/$s/STYLE.md $O/STYLE.md; cp styles/$s/style.json $O/style.json
if [ -n "$PALETTE" ]; then
  mkdir -p /tmp/repo-cfg; cp -r "$GITHUB_WORKSPACE/config" /tmp/repo-cfg/ 2>/dev/null
  node "$GITHUB_WORKSPACE/reverse-engineering/history-maps/patch-palette.mjs" $s styles/$s/demo/index.html > $O/palette.txt 2>&1 || { echo "PALETTE PATCH FAILED"; cat $O/palette.txt; exit 3; }
  OUTSUF="-realmap"
fi
HM="$GITHUB_WORKSPACE/reverse-engineering/history-maps"
NARR="$HM/narration/$s.json"
if [ -f "$NARR" ]; then
  pip install -q kokoro-onnx soundfile numpy scipy 2>&1 | tail -1
  mkdir -p /tmp/kk; B=https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0
  curl -sL -o /tmp/kk/kokoro-v1.0.onnx $B/kokoro-v1.0.onnx; curl -sL -o /tmp/kk/voices-v1.0.bin $B/voices-v1.0.bin
  ls -la /tmp/kk > $O/kokoro-files.txt
  python3 "$HM/narrate.py" plan "$NARR" /tmp/nw 2>&1 | tee $O/voice.txt
  [ -f /tmp/nw/timeline.json ] || { echo "NARRATION PLAN FAILED"; exit 4; }
  python3 "$HM/narrate.py" inject styles/$s/demo/index.html /tmp/nw/timeline.json 2>&1 | tee -a $O/voice.txt
  cp /tmp/nw/timeline.json $O/timeline.json
fi
pip install -q pillow numpy 2>&1 | tail -1
node core/render/readcheck.mjs $s --aspect 9:16 > $O/readcheck.txt 2>&1
for a in 9:16; do
  n=$(echo $a | tr ':' 'x')
  echo "RENDER $s $a"; ( time node core/render/render-video.mjs $s --aspect $a --out $O/$s$OUTSUF-$n.mp4 ) 2>&1 | tail -6
  m=$O/$s$OUTSUF-$n.mp4; [ -f "$m" ] || continue
  ffprobe -v error -show_entries format=duration:stream=width,height,r_frame_rate,codec_name -of compact "$m" | tee -a $O/probe.txt
  ffmpeg -nostdin -v error -y -i "$m" -vf "fps=1/2,scale=360:-2,tile=6x2" -frames:v 1 "$O/$s$OUTSUF-$n-sheet.jpg"
  { echo "== $s $a"; ffmpeg -nostdin -hide_banner -i "$m" -vf "select='gt(scene,0.4)',showinfo" -an -f null - 2>&1 | grep -c "pts_time" ; } >> $O/measure.txt
  { echo "freeze $s $a"; ffmpeg -nostdin -hide_banner -i "$m" -vf "freezedetect=n=0.003:d=0.5" -an -f null - 2>&1 | grep -E "freeze_(start|duration)"; } >> $O/measure.txt
  { echo "ydif $s $a"; ffmpeg -nostdin -hide_banner -i "$m" -vf "scale=96:-1,signalstats,metadata=print:key=lavfi.signalstats.YDIF:file=-" -an -f null - 2>/dev/null | grep YDIF | awk -F= '{s+=$2;n++} END{if(n)print s/n}'; } >> $O/measure.txt
  ffmpeg -nostdin -v error -i "$m" -af ebur128=peak=true -f null - 2>&1 | grep -E "I:|Peak" | tail -2 >> $O/measure.txt
  if [ -f "$NARR" ] && [ "$a" = "9:16" ]; then
    f=$O/$s$OUTSUF-9x16-short.mp4
    python3 "$HM/narrate.py" mix "$NARR" /tmp/nw "$m" "$f" /tmp/ev 2>&1 | tee -a $O/voice.txt
    if [ -f "$f" ]; then
      node "$GITHUB_WORKSPACE/scripts/gate-audio.mjs" "$f" --json $O/audio-gate.json > $O/audio-gate.txt 2>&1; cat $O/audio-gate.txt | tail -12
      ffmpeg -nostdin -v error -y -i "$f" -vf "fps=1/2,scale=270:-2,tile=6x2" -frames:v 1 "$O/$s$OUTSUF-9x16-short-sheet.jpg"
      for t in 1.5 8 15 22 30 38 46 52; do ffmpeg -nostdin -v error -y -ss $t -i "$f" -frames:v 1 "$O/frame-$t.png"; done
    fi
  fi
done
ls -la $O
if [ -n "$FILM" ]; then
  ls $O/*.mp4 >/dev/null 2>&1 || { echo "FILM RENDER PRODUCED NO MP4"; tail -20 $O/readcheck.txt; exit 5; }
fi
