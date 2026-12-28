#!/usr/bin/env bash
# HF scene library audio mix. With music/SFX stems: the shared stem mixer (tools/audio-mix/mix_stems.sh, each stem levelled on its
# own, final -18 LUFS, TP <= -1.5 dBTP). Voice only (Rival Lines, AI Tested, Red Space Facts): two-pass loudnorm of the voice to
# -18 LUFS / -1.5 dBTP. The video stream is copied untouched.   Usage: mix.sh RAW.mp4 STEMS_DIR OUT_DIR  -> OUT_DIR/film.mp4, levels.json
set -euo pipefail
vin="$1"; st="$2"; o="$3"; mkdir -p "$o"
HERE=$(cd "$(dirname "$0")" && pwd); REPO=$(cd "$HERE/../../../.." && pwd)
if [ -f "$st/audio-plan.json" ]; then  # issue #59: TLC documentary sound (stems, voice-keyed ducking, topic-led music, cue SFX)
  python3 "$HERE/mix_doc.py" "$vin" "$st" "$o"
  exit 0
fi
if [ -f "$st/music.wav" ] && [ -f "$st/sfx.wav" ]; then
  bash "$REPO/tools/audio-mix/mix_stems.sh" "$vin" "$st/voice.wav" "$st/music.wav" "$st/sfx.wav" "$o"
  exit 0
fi
m=$(ffmpeg -nostats -hide_banner -i "$st/voice.wav" -af "loudnorm=I=-18:TP=-1.5:LRA=11:print_format=json" -f null - 2>&1 | sed -n '/^{/,/^}/p')
g() { echo "$m" | python3 -c "import sys,json;print(json.load(sys.stdin)['$1'])"; }
ffmpeg -v error -y -i "$st/voice.wav" -af "loudnorm=I=-18:TP=-1.5:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true" -ar 48000 -ac 1 "$o/mix.wav"
ffmpeg -v error -y -i "$vin" -i "$o/mix.wav" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest "$o/film.mp4"
ffmpeg -v error -y -i "$o/mix.wav" -c:a libmp3lame -b:a 128k "$o/voice.mp3"
L=$(ffmpeg -nostats -i "$o/film.mp4" -af ebur128=peak=true -f null - 2>&1 | tail -14)
python3 - "$L" > "$o/levels.json" <<'PY'
import json, re, sys
t = sys.argv[1]; f = lambda p: (lambda m: float(m.group(1)) if m else None)(re.search(p, t))
print(json.dumps({"mode": "voice only (no music, no SFX)", "targets": {"final_I": -18, "final_TP": -1.5},
                  "final_mix": {"lufs": f(r"I:\s+(-?[\d.]+) LUFS"), "true_peak_dbtp": f(r"Peak:\s+(-?[\d.]+) dBFS"), "lra": f(r"LRA:\s+([\d.]+) LU")}}))
PY
rm -f "$o/mix.wav"; cat "$o/levels.json"
