#!/usr/bin/env bash
# Stem-balanced audio mix for a rendered video (owner decision 2026-12-18: -18 LUFS, range -17..-20, TP <= -1 dBTP).
# Each stem is levelled on its own first; the final trim is small and linear.
# Usage: mix_stems.sh VIDEO_IN VOICE.wav MUSIC.wav SFX.wav OUT_DIR
# Writes OUT_DIR/{film.mp4, mix.mp3, voice.mp3, music.mp3, sfx.mp3, levels.json}. Video stream is copied untouched.
set -euo pipefail
vin="$1"; voice="$2"; music="$3"; sfx="$4"; o="$5"
mkdir -p "$o"
VOICE_I=-18.5; MUSIC_I=-40; SFX_I=-30
PY=python3; "$PY" -c "" 2>/dev/null || PY=python

norm() { # two-pass loudnorm of one stem to target I
  local in="$1" I="$2" out="$3" m
  m=$(ffmpeg -nostats -hide_banner -i "$in" -af "loudnorm=I=$I:TP=-3:LRA=15:print_format=json" -f null - 2>&1 | sed -n '/^{/,/^}/p')
  g() { echo "$m" | "$PY" -c "import sys,json;print(json.load(sys.stdin)['$1'])"; }
  # A stem that is pure silence (voice-only productions write the music and SFX stems as zeros) has no measurable loudness:
  # pass it through at the mix rate instead of asking loudnorm to reach a target from -inf.
  case "$(g input_i)" in -inf|inf|nan|-nan) ffmpeg -v error -y -i "$in" -ar 48000 -ac 1 "$out"; return 0 ;; esac
  ffmpeg -v error -y -i "$in" -af "loudnorm=I=$I:TP=-3:LRA=15:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true" -ar 48000 -ac 1 "$out"
}
norm "$voice" $VOICE_I "$o/v.wav"
norm "$music" $MUSIC_I "$o/m.wav"
norm "$sfx" $SFX_I "$o/s.wav"
ffmpeg -v error -y -i "$o/v.wav" -i "$o/m.wav" -i "$o/s.wav" \
  -filter_complex "[0][1][2]amix=inputs=3:normalize=0:duration=first,alimiter=limit=0.84:level=false" -ar 48000 "$o/mix_pre.wav"
m=$(ffmpeg -nostats -hide_banner -i "$o/mix_pre.wav" -af "loudnorm=I=-18:TP=-1.5:LRA=11:print_format=json" -f null - 2>&1 | sed -n '/^{/,/^}/p')
g() { echo "$m" | "$PY" -c "import sys,json;print(json.load(sys.stdin)['$1'])"; }
ffmpeg -v error -y -i "$o/mix_pre.wav" -af "loudnorm=I=-18:TP=-1.5:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true" -ar 48000 "$o/mix.wav"
ffmpeg -v error -y -i "$vin" -i "$o/mix.wav" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest "$o/film.mp4"
for n in mix:mix v:voice m:music s:sfx; do ffmpeg -v error -y -i "$o/${n%%:*}.wav" -c:a libmp3lame -b:a 128k "$o/${n##*:}.mp3"; done
meas() { ffmpeg -nostats -i "$1" -af ebur128=peak=true -f null - 2>&1 | tail -14 | "$PY" -c "
import sys,re;t=sys.stdin.read()
i=re.search(r'I:\s+(-?[\d.]+) LUFS',t);p=re.search(r'Peak:\s+(-?[\d.]+|-inf) dBFS',t);l=re.search(r'LRA:\s+([\d.]+) LU',t)
pv=(None if (not p or p.group(1)=='-inf') else p.group(1))
print('{\"lufs\":%s,\"true_peak_dbtp\":%s,\"lra\":%s}'%(i.group(1) if i else 'null',pv or 'null',l.group(1) if l else 'null'))"; }
printf '{"targets":{"voice_I":%s,"music_I":%s,"sfx_I":%s,"final_I":-18,"final_TP":-1.5},"final_mix":%s,"voice":%s,"music":%s,"sfx":%s}\n' \
  $VOICE_I $MUSIC_I $SFX_I "$(meas "$o/film.mp4")" "$(meas "$o/v.wav")" "$(meas "$o/m.wav")" "$(meas "$o/s.wav")" > "$o/levels.json"
rm -f "$o/v.wav" "$o/m.wav" "$o/s.wav" "$o/mix_pre.wav" "$o/mix.wav"
cat "$o/levels.json"
