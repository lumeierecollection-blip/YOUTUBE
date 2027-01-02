#!/usr/bin/env bash
# finish.sh <key>: join chunks, mux the mix, run technical QA, write contact sheets and captions.
set -euo pipefail
KEY="$1"; H="$(cd "$(dirname "$0")" && pwd)"; O="$H/../../$KEY/.cache/out"; cd "$O"
ls chunk-*.mp4 | sed "s/^/file '/;s/$/'/" > chunks.txt
ffmpeg -v error -y -f concat -safe 0 -i chunks.txt -c copy silent.mp4
ffmpeg -v error -y -i silent.mp4 -i mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -shortest -movflags +faststart "$KEY.mp4"
rm -f silent.mp4 chunk-*.mp4 music-cue-*.wav stem-premix.wav
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate:format=duration,size -of json "$KEY.mp4" > ffprobe.json
ffmpeg -hide_banner -nostats -i "$KEY.mp4" -vf "blackdetect=d=0.4:pix_th=0.05,freezedetect=n=-55dB:d=4" -af "ebur128=peak=true,silencedetect=n=-45dB:d=2.5" -f null - 2> full-detect.log
grep -E "black_start|freeze_|silence_|I: |Peak: " full-detect.log > detect.txt || true; rm full-detect.log
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$KEY.mp4")
# one frame every 5 s, 30 per sheet
ffmpeg -v error -y -i "$KEY.mp4" -vf "fps=1/5,scale=384:216,tile=5x6:padding=4:color=white" -q:v 3 contact-%02d.jpg
node "$H/captions.mjs" "$KEY"
echo "duration $DUR"; cat detect.txt | tail -20
