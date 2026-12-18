set +e
O=/tmp/out; cd /tmp
git clone --depth 1 https://github.com/givemotion/givemotion gm-src; (cd gm-src; git rev-parse HEAD > $O/commit.txt; cat LICENSE | head -3; ls; ls examples bench 2>/dev/null | head -50; cat package.json | head -40)
mkdir proj && cd proj && npm init -y >/dev/null && npm i givemotion 2>&1 | tail -5
npx givemotion --version
npx givemotion install 2>&1 | tail -5
npx givemotion doctor 2>&1 | tail -20
npx givemotion init demo 2>&1 | tail -10
ls -R demo | head -40
cat demo/*.html 2>/dev/null | head -80
time npx givemotion render demo -o $O/starter.mp4 2>&1 | tail -15
# render any bundled example compositions from the repo
for f in $(find /tmp/gm-src -path '*/node_modules' -prune -o \( -name '*.html' -o -name 'video.*' \) -print | grep -i -E 'example|template|style|bench' | head -3); do
  echo "EXAMPLE $f"; b=$(basename $(dirname $f)); timeout 600 npx givemotion render "$f" -o $O/ex-$b.mp4 2>&1 | tail -8
done
for m in $O/*.mp4; do [ -f "$m" ] || continue; ffprobe -v error -show_entries format=duration:stream=width,height,r_frame_rate -of compact "$m"; ffmpeg -nostdin -v error -y -i "$m" -vf "fps=1/2,scale=480:-2,tile=5x2" -frames:v 1 "${m%.mp4}-sheet.jpg"; done
