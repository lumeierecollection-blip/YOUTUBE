#!/usr/bin/env bash
# Analyse one reference video with existing tools only: rea-video (decompose + asr) and PySceneDetect.
# Usage: analyse.sh MEDIA_FILE OUT_DIR
# Output: OUT_DIR/rea (VIDEO.md, breakdown.json, storyboard.jpg), OUT_DIR/asr.json, OUT_DIR/psd/*.csv, OUT_DIR/timing.json
# Media stays local. Commit only metrics (see research/reference-library/build_library.py).
set -u
export PYTHONUTF8=1
f="$1"; o="$2"; mkdir -p "$o/psd"
t0=$(date +%s)
rea-video --lang en decompose "$f" -o "$o/rea" > "$o/rea.log" 2>&1; rc_rea=$?
t1=$(date +%s)
rea-video --lang en asr "$f" > "$o/asr.json" 2> "$o/asr.log"; rc_asr=$?
t2=$(date +%s)
scenedetect -i "$f" -o "$o/psd" detect-content list-scenes > "$o/psd.log" 2>&1; rc_psd=$?
t3=$(date +%s)
printf '{"rea_video_rc":%s,"asr_rc":%s,"scenedetect_rc":%s,"rea_video_s":%s,"asr_s":%s,"scenedetect_s":%s}\n' \
  "$rc_rea" "$rc_asr" "$rc_psd" $((t1-t0)) $((t2-t1)) $((t3-t2)) > "$o/timing.json"
cat "$o/timing.json"
exit $(( rc_rea != 0 || rc_psd != 0 ))
