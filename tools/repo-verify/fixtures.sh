#!/usr/bin/env bash
# Synthetic fixtures with exact ground truth. No YouTube media. Usage: fixtures.sh OUTDIR
set -eu
o="${1:-fixtures}"; mkdir -p "$o"; cd "$o"
SCRIPT="Here is a short test of the reference toolchain. First we hold a test pattern. Then we cut to red. Then we cut to a color ramp. Last, we dissolve to a second pattern."
printf '%s' "$SCRIPT" > script.txt
python -m edge_tts --voice en-GB-RyanNeural --text "$SCRIPT" --write-media speech.mp3 || { espeak-ng -w speech.wav "$SCRIPT" && ffmpeg -v error -y -i speech.wav speech.mp3; }
S=540x960
mk() { # name, first-segment seconds
  ffmpeg -v error -y -nostdin \
   -f lavfi -i "testsrc2=size=$S:rate=30:duration=$2" \
   -f lavfi -i "color=c=red:size=$S:rate=30:duration=2" \
   -f lavfi -i "rgbtestsrc=size=$S:rate=30:duration=4" \
   -f lavfi -i "smptebars=size=$S:rate=30:duration=4" \
   -f lavfi -i "testsrc2=size=$S:rate=30:duration=3,hue=h=120" \
   -i speech.mp3 \
   -f lavfi -i "aevalsrc='sin(2*PI*1000*t)*lt(mod(t,0.5),0.03)':d=16:s=44100" \
   -filter_complex "[0:v][1:v][2:v]concat=n=3:v=1:a=0[a];[3:v][4:v]xfade=transition=fade:duration=1:offset=3[b];[a][b]concat=n=2:v=1:a=0,format=yuv420p[v];[5:a]aresample=44100,apad,atrim=duration=16[sp];[6:a]volume=0.25[ck];[sp][ck]amix=inputs=2:duration=first:normalize=0[aud]" \
   -map "[v]" -map "[aud]" -c:v libx264 -crf 20 -c:a aac -t 16 "$1.mp4"
}
mk ref 3
mk render 2
ffmpeg -v error -y -i ref.mp4 -ac 1 -ar 16000 ref_audio.wav
python - <<PY
import json
s = open("script.txt").read()
json.dump({"ref": {"hard_cuts_s": [3.0, 5.0, 9.0], "dissolve_s": [12.0, 13.0], "click_bpm": 120, "script": s},
           "render": {"hard_cuts_s": [2.0, 4.0, 8.0], "dissolve_s": [11.0, 12.0]}}, open("truth.json", "w"))
PY
for f in ref.mp4 render.mp4; do ffprobe -v error -show_entries format=duration -of csv=p=0 $f; done
