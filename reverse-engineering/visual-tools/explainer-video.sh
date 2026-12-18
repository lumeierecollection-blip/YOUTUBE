set +e
O=/tmp/out; cd /tmp
git clone --depth 1 https://github.com/doorlessai/explainer-video ev; cd ev; git rev-parse HEAD > $O/commit.txt
npm ci 2>&1 | tail -3
npx playwright-core install chromium --with-deps 2>&1 | tail -3
ls styles > $O/styles.txt; wc -l $O/styles.txt
grep -i -E "map|document|timeline|globe|camera|parallax|evidence|chart|network" $O/styles.txt | head -40
for s in 3d-globe-network; do echo RENDER $s; ls styles/$s/demo | head; ( time node core/render/render-video.mjs $s --out $O/$s.mp4 ) 2>&1 | tail -10; done
ls $O
for m in $O/*.mp4; do [ -f "$m" ] || continue; ffprobe -v error -show_entries format=duration:stream=width,height,r_frame_rate -of compact "$m"; ffmpeg -nostdin -v error -y -i "$m" -vf "fps=1/2,scale=400:-2,tile=5x3" -frames:v 1 "${m%.mp4}-sheet.jpg"; done
