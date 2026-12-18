set +e
O=/tmp/out; cd /tmp
git clone --depth 1 https://github.com/givemotion/givemotion gm-src; (cd gm-src; git rev-parse HEAD > $O/commit.txt)
mkdir proj && cd proj && npm init -y >/dev/null && npm i givemotion 2>&1 | tail -3
npx givemotion install 2>&1 | tail -2
npx givemotion skill 2>&1 | tail -3
npx givemotion init demo 2>&1 | tail -3
( time npx givemotion render demo/index.html -o $O/starter.mp4 ) 2>&1 | tail -12
echo "== camera/enter/transition vocabulary from skill pack"; ls -R .claude/skills/givemotion | head -60
grep -rhoE 'data-camera="[^"]+"' .claude/skills/givemotion | sort | uniq -c | sort -rn | head -30
grep -rhoE 'data-transition="[^"]+"' .claude/skills/givemotion | sort | uniq -c | sort -rn | head -30
grep -rhoE 'data-enter="[^"]+"' .claude/skills/givemotion | sort | uniq -c | sort -rn | head -30
echo "== check/inspect tools"; npx givemotion check demo/index.html 2>&1 | tail -15
for f in $(ls /tmp/gm-src/examples/*/index.html /tmp/gm-src/examples/*.html 2>/dev/null | head -2); do echo EXAMPLE $f; timeout 600 npx givemotion render $f -o $O/ex-$(basename $(dirname $f)).mp4 2>&1 | tail -6; done
for m in $O/*.mp4; do [ -f "$m" ] || continue; ffprobe -v error -show_entries format=duration:stream=width,height,r_frame_rate -of compact "$m"; ffmpeg -nostdin -v error -y -i "$m" -vf "fps=1/1.5,scale=480:-2,tile=4x3" -frames:v 1 "${m%.mp4}-sheet.jpg"; done
