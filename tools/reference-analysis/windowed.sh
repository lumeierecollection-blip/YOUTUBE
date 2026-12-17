#!/usr/bin/env bash
# Windowed, resumable analysis of one long reference video. One window at a time, bounded memory.
# Usage: windowed.sh MEDIA_FILE OUT_DIR [WINDOW_S=240] [MAX_WINDOWS=0 (0 = all)]
# Each finished window leaves OUT_DIR/win_<start>/done. Re-running skips finished windows, so a killed run resumes.
# Output per window: rea/ (VIDEO.md, breakdown.json), asr.json, psd/*.csv, window.json (start, length).
# Whole-file outputs: OUT_DIR/shots_lite.json and OUT_DIR/sheet.jpg (cheap pass, 320 px).
# Media stays local. Commit only metrics.
set -u
export PYTHONUTF8=1
PY=python3; "$PY" -c "" 2>/dev/null || PY=python
f="$1"; o="$2"; W="${3:-240}"; MAXW="${4:-0}"
mkdir -p "$o"
dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$f" | cut -d. -f1)
n=$(( (dur + W - 1) / W ))
echo "duration ${dur}s, ${n} windows of ${W}s"

if [ ! -f "$o/lite.done" ]; then
  ffmpeg -v info -hide_banner -nostdin -i "$f" -vf "scale=320:-2,select='gt(scene,0.30)',showinfo" -an -f null - 2> "$o/lite.log" || true
  grep -o 'pts_time:[0-9.]*' "$o/lite.log" | cut -d: -f2 | "$PY" -c "import sys,json; print(json.dumps({'duration_s': $dur, 'cut_times': [float(x) for x in sys.stdin.read().split()]}))" > "$o/shots_lite.json"
  ffmpeg -v error -nostdin -y -i "$f" -vf "fps=min(1/12\,96/$dur),scale=250:-2,tile=8x12" -frames:v 1 "$o/sheet.jpg" || true
  touch "$o/lite.done"
fi

did=0
for i in $(seq 0 $((n - 1))); do
  s=$(( i * W )); w="$o/win_$(printf '%05d' $s)"
  [ -f "$w/done" ] && continue
  [ "$MAXW" -gt 0 ] && [ "$did" -ge "$MAXW" ] && break
  mkdir -p "$w/psd"
  tmp="$w/clip.mp4"
  ffmpeg -v error -nostdin -y -ss "$s" -t "$W" -i "$f" -vf "scale=-2:480" -c:v libx264 -preset veryfast -crf 28 -c:a aac -b:a 64k "$tmp" || { echo "cut failed at $s"; continue; }
  rea-video --lang en decompose --no-stems --no-vlm --no-whole --no-speakers --no-ocr --no-packaging "$tmp" -o "$w/rea" > "$w/rea.log" 2>&1; rc1=$?
  rea-video --lang en asr "$tmp" > "$w/asr.json" 2> "$w/asr.log"; rc2=$?
  scenedetect -i "$tmp" -o "$w/psd" detect-content list-scenes > "$w/psd.log" 2>&1; rc3=$?
  rm -f "$tmp"
  printf '{"start_s":%s,"length_s":%s,"rea_rc":%s,"asr_rc":%s,"psd_rc":%s}\n' "$s" "$W" "$rc1" "$rc2" "$rc3" > "$w/window.json"
  if [ "$rc1" -eq 0 ] && [ "$rc2" -eq 0 ] && [ "$rc3" -eq 0 ]; then touch "$w/done"; fi
  echo "window $s done rc=$rc1/$rc2/$rc3"
  did=$((did + 1))
done
echo "finished pass: $(ls -d "$o"/win_*/done 2>/dev/null | wc -l) of $n windows complete"
