set +e
O=/tmp/out; cd /tmp
git clone --depth 1 https://github.com/GovinduSasanka/opus-motion-library oml; cd oml; git rev-parse HEAD > $O/commit.txt
npm ci 2>&1 | tail -3
node cli/mgl.mjs list > $O/catalog.tsv 2>&1; awk '{print $2}' $O/catalog.tsv | sort | uniq -c | sort -rn > $O/categories.txt; cat $O/categories.txt
grep -E "^\S+\s+(map|geo|chart|data|document|doc|diagram|transition|timeline|evidence|typography|text)" $O/catalog.tsv | cut -c1-200 | head -80
sed -n 1,50p cli/mgl.mjs
node cli/mgl.mjs render 2>&1 | head -20
for id in orbit-parallax whip-pan rack-focus canvas-flythrough; do echo RENDER $id; ( time node cli/mgl.mjs render $id --out $O/$id.mp4 --concurrency 2 ) 2>&1 | tail -6; done
ls $O
for m in $O/*.mp4; do [ -f "$m" ] || continue; ffprobe -v error -show_entries format=duration:stream=width,height,r_frame_rate -of compact "$m"; ffmpeg -nostdin -v error -y -i "$m" -vf "fps=2,scale=400:-2,tile=5x3" -frames:v 1 "${m%.mp4}-sheet.jpg"; done
