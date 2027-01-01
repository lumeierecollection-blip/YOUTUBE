#!/usr/bin/env bash
# Runner setup: bpy (Blender as a module), MPFB2, CC0 assets from this repo's asset branch, CMU motion capture. LIB=$PWD/_lib
set -euo pipefail
sudo apt-get update -qq; sudo apt-get install -y -qq ffmpeg libxi6 libxxf86vm1 libxfixes3 libxrender1 libgl1 libegl1 libxkbcommon0 libsm6 >/dev/null
pip install -q bpy==5.3.1 pillow numpy
mkdir -p _lib _a; git init -q _a; cd _a; git remote add origin "https://github.com/${GITHUB_REPOSITORY}.git"; git fetch -q --depth=1 origin seven/e8-dl-assets; git checkout -q FETCH_HEAD; cd ..
cat _a/assets/ph/ph.part.* | tar -xJf - -C _lib
E1=$HOME/.config/blender/5.3/extensions; mkdir -p $E1/user_default $E1/.user/user_default/mpfb/data
if [ "${1:-}" = cast ]; then tar -xJf _a/assets/mpfb-src.tar.xz -C $E1/user_default; cat _a/assets/mh/sys.part.* | tar -xJf - -C $E1/.user/user_default/mpfb/data; fi
mkdir -p _lib/bvh; for f in 018/18_08 040/40_10 007/07_04; do curl -sSf --retry 5 -o _lib/bvh/$(basename $f).bvh https://raw.githubusercontent.com/una-dinosauria/cmu-mocap/master/data/$f.bvh; done
rm -rf _a; du -sh _lib
