#!/usr/bin/env bash
# lf-mix.sh — long-form score + narration mix (issue #64). Free tools only (FluidSynth, ffmpeg).
#   lf-mix.sh <plan.json> <voice.wav> <score.mid> <film_seconds> <outdir>
# Writes <outdir>/mix.wav (-18 LUFS integrated, true peak target -1.5 dBTP), voice_stem.wav and music_stem.wav at the SAME final gain as the
# mix (so the stems sum to the mix before the limiter-free linear loudnorm), and mix-measures.json (loudness of mix and stems, voice-over-music LU).
set -euo pipefail
PLAN="$1"; VOICE="$2"; MID="$3"; D="$4"; O="$5"; mkdir -p "$O"
SF=/usr/share/sounds/sf2/FluidR3_GM.sf2
ML=$(python3 -c "import json;print(json.load(open('$PLAN')).get('mix',{}).get('music_lufs',-34))")
DK=$(python3 -c "import json;d=json.load(open('$PLAN')).get('mix',{}).get('duck',{});print('threshold=%s:ratio=%s:attack=%s:release=%s'%(d.get('threshold',.04),d.get('ratio',4),d.get('attack',150),d.get('release',900)))")
ln_json() { ffmpeg -nostats -hide_banner -i "$1" -af "loudnorm=I=$2:TP=$3:LRA=11:print_format=json" -f null - 2>&1 | sed -n '/^{/,/^}/p'; }
g() { echo "$1" | python3 -c "import sys,json;print(json.load(sys.stdin)['$2'])"; }
norm2() { # two-pass linear loudnorm: in out I TP
  local M; M=$(ln_json "$1" "$3" "$4")
  ffmpeg -v error -y -i "$1" -af "loudnorm=I=$3:TP=$4:LRA=11:measured_I=$(g "$M" input_i):measured_TP=$(g "$M" input_tp):measured_LRA=$(g "$M" input_lra):measured_thresh=$(g "$M" input_thresh):offset=$(g "$M" target_offset):linear=true:print_format=summary,aresample=48000" -ar 48000 "$2" 2> "$2.loudnorm.txt"; }
# 1) score: render the MIDI, trim/pad to the film, gentle EQ and fades
fluidsynth -ni -q -g 0.5 -r 48000 -o synth.reverb.active=1 -o synth.reverb.room-size=0.85 -o synth.reverb.level=0.7 -o synth.chorus.active=0 -F "$O/music_raw.wav" "$SF" "$MID"
ffmpeg -v error -y -i "$O/music_raw.wav" -af "apad,atrim=0:$D,highpass=f=45,lowpass=f=9000,afade=t=in:d=2,afade=t=out:st=$(python3 -c "print(max(0,$D-3.5))"):d=3.5" -ar 48000 -ac 2 "$O/music_fit.wav"
norm2 "$O/music_fit.wav" "$O/music_norm.wav" "$ML" -6
# 2) voice: pad to the film, to stereo, -19 LUFS
ffmpeg -v error -y -i "$VOICE" -af "apad,atrim=0:$D" -ar 48000 -ac 2 "$O/voice_fit.wav"
norm2 "$O/voice_fit.wav" "$O/voice_norm.wav" -19 -2
# 3) duck the score under the voice (sidechain), sum, then one linear gain to -18 LUFS
ffmpeg -v error -y -i "$O/music_norm.wav" -i "$O/voice_norm.wav" -filter_complex "[0:a][1:a]sidechaincompress=$DK[m]" -map "[m]" -ar 48000 "$O/music_duck.wav"
ffmpeg -v error -y -i "$O/voice_norm.wav" -i "$O/music_duck.wav" -filter_complex "[0:a][1:a]amix=inputs=2:normalize=0:duration=first[a]" -map "[a]" -ar 48000 "$O/pre.wav"
M=$(ln_json "$O/pre.wav" -18 -1.5); GAIN=$(python3 -c "print(round(-18-float('$(g "$M" input_i)'),2))")
PK=$(python3 -c "print(float('$(g "$M" input_tp)')+$GAIN)")
if python3 -c "import sys;sys.exit(0 if $PK<=-1.5 else 1)"; then
  ffmpeg -v error -y -i "$O/pre.wav" -af "volume=${GAIN}dB" -ar 48000 "$O/mix.wav"; MODE="linear gain ${GAIN} dB"
else  # a peak would pass -1.5 dBTP: same gain, then a transparent true-peak limiter on the sum only
  ffmpeg -v error -y -i "$O/pre.wav" -af "volume=${GAIN}dB,alimiter=limit=0.79:level=false:attack=5:release=80,aresample=48000" -ar 48000 "$O/mix.wav"; MODE="gain ${GAIN} dB + limiter"
fi
ffmpeg -v error -y -i "$O/voice_norm.wav" -af "volume=${GAIN}dB" "$O/voice_stem.wav"
ffmpeg -v error -y -i "$O/music_duck.wav" -af "volume=${GAIN}dB" "$O/music_stem.wav"
meas() { ffmpeg -nostats -i "$1" -af ebur128=peak=true -f null - 2>&1 | python3 -c "
import sys,re;t=sys.stdin.read();t=t[t.rfind('Summary:'):]
I=re.search(r'I:\s+(-?[\d.]+) LUFS',t);P=re.search(r'Peak:\s+(-?[\d.]+) dBFS',t);L=re.search(r'LRA:\s+([\d.]+) LU',t)
print('{\"I\":%s,\"TP\":%s,\"LRA\":%s}'%(I.group(1) if I else 'null',P.group(1) if P else 'null',L.group(1) if L else 'null'))"; }
MX=$(meas "$O/mix.wav"); VS=$(meas "$O/voice_stem.wav"); MS=$(meas "$O/music_stem.wav")
python3 - "$MX" "$VS" "$MS" "$MODE" "$ML" > "$O/mix-measures.json" <<'PY'
import json,sys
mx,vs,ms=(json.loads(a) for a in sys.argv[1:4])
d={"mix":mx,"voice_stem":vs,"music_stem":ms,"final_stage":sys.argv[4],"music_target_lufs_before_duck":float(sys.argv[5]),
   "voice_over_music_lu":round(vs["I"]-ms["I"],1) if vs["I"] is not None and ms["I"] is not None else None}
d["checks"]={"lufs_-19..-17":-19<=mx["I"]<=-17,"true_peak_le_-1":mx["TP"]<=-1,"voice_clearly_in_front_ge_10lu":(d["voice_over_music_lu"] or 0)>=10}
print(json.dumps(d,indent=1))
PY
cat "$O/mix-measures.json"
