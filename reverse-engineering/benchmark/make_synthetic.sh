#!/usr/bin/env bash
# Synthetic benchmark with KNOWN cut times (ground truth is constructed, not annotated by eye).
# Built only from ffmpeg lavfi sources, so it contains no third-party media and can be regenerated bit-for-bit anywhere.
# It tests shot detection and timestamp accuracy ONLY. It says nothing about real YouTube content.
set -euo pipefail
out=${1:-synthetic-cuts.mp4}
src=("testsrc2=s=1280x720:r=30" "mandelbrot=s=1280x720:r=30" "smptebars=s=1280x720:r=30" "gradients=s=1280x720:r=30:seed=7" "life=s=1280x720:r=30:mold=10:ratio=0.1:death_color=#0a2a5a:life_color=#f0c040" "rgbtestsrc=s=1280x720:r=30" "cellauto=s=1280x720:r=30:rule=110" "testsrc=s=1280x720:r=30")
dur=(4.0 3.5 5.0 2.5 4.0 3.0 4.5 3.5)
inputs=(); fc=""
for i in "${!src[@]}"; do inputs+=(-f lavfi -t "${dur[$i]}" -i "${src[$i]}"); fc+="[$i:v]format=yuv420p,setsar=1,fps=30,settb=1/30,setpts=PTS-STARTPTS[v$i];"; done
# hard cuts S0|S1|S2|S3|S4 ; dissolve (1.0 s) S4->S5 ; hard cut S5|S6 ; fade through black (0.5 s out / 0.5 in) S6->S7
fc+="[v0][v1][v2][v3][v4]concat=n=5:v=1:a=0,fps=30,settb=1/30[a];"
fc+="[a][v5]xfade=transition=fade:duration=1.0:offset=$(python3 -c 'print(4.0+3.5+5.0+2.5+4.0-1.0)')[b];"
fc+="[v6]fade=t=out:st=4.0:d=0.5,settb=1/30[c6];[v7]fade=t=in:st=0:d=0.5[c7];"
fc+="[b]settb=1/30[bb];[bb][c6]concat=n=2:v=1:a=0[d];[d][c7]concat=n=2:v=1:a=0[v]"
ffmpeg -y -v error "${inputs[@]}" -f lavfi -t 40 -i "sine=frequency=220:sample_rate=44100" -filter_complex "$fc" -map "[v]" -map "$(( ${#src[@]} )):a" -c:v libx264 -preset veryfast -crf 20 -c:a aac -shortest "$out"
