#!/usr/bin/env bash
# Audio mastering stage: two-pass loudnorm to -14 LUFS, true peak -1.5 dBTP. Video stream is copied untouched.
# Usage: master.sh IN.mp4 OUT.mp4
set -euo pipefail
in="$1"; out="$2"
m=$(ffmpeg -nostats -hide_banner -i "$in" -vn -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
g() { echo "$m" | python3 -c "import sys,json;print(json.load(sys.stdin)['$1'])"; }
ffmpeg -v error -y -i "$in" -c:v copy -af "loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true" -ar 48000 -c:a aac -b:a 192k "$out"
