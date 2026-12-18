set +e
O=/tmp/out; cd /tmp
git clone --depth 1 https://github.com/openfilm/openfilm of; cd of; git rev-parse HEAD > $O/commit.txt
corepack enable; timeout 900 pnpm install --frozen-lockfile 2>&1 | tail -2
OF="node /tmp/of/packages/openfilm/bin/openfilm.mjs"
$OF doctor 2>&1 | head -40
$OF actions 2>&1 | head -80
$OF skills 2>&1 | head -40
$OF film --help 2>&1 | head -30
$OF open --help 2>&1 | head -30
mkdir -p /tmp/proj && cd /tmp/proj
$OF open /tmp/proj 2>&1 | head -20
ls -la /tmp/proj
$OF film render --help 2>&1 | head -30
timeout 300 $OF film render --out $O/openfilm-sample.mp4 2>&1 | tail -20
ls -la $O
for m in $O/*.mp4; do [ -f "$m" ] || continue; ffprobe -v error -show_entries format=duration:stream=width,height,r_frame_rate -of compact "$m"; ffmpeg -nostdin -v error -y -i "$m" -vf "fps=1/2,scale=400:-2,tile=5x3" -frames:v 1 "${m%.mp4}-sheet.jpg"; done
