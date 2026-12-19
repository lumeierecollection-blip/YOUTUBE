set +e
O=/tmp/out; cd /tmp
git clone --depth 1 https://github.com/kevinbadi/claude-motion-faceless-skills fl 2>&1 | tail -1
cd fl/skills/motion-styles/engine; git rev-parse HEAD > $O/commit.txt
npm ci 2>&1 | tail -1
export CHROME_PATH=$(command -v google-chrome)
cp ../index.json $O/index.json
node -e "const j=require('../index.json');const a=Array.isArray(j)?j:(j.styles||Object.values(j));console.log(a.map(x=>x.id||x.name).join('\n'))" > /tmp/ids.txt
wc -l /tmp/ids.txt; head -3 /tmp/ids.txt
mkdir -p $O/gal /tmp/st
for id in $(cat /tmp/ids.txt); do
  node render.mjs --style $id --stills 2.5,6.5,10.5 --out /tmp/st/$id > /tmp/st/$id.log 2>&1 || { echo "FAIL $id: $(tail -2 /tmp/st/$id.log | tr '\n' ' ' | cut -c1-200)" >> $O/failed.txt; continue; }
  fs=$(ls /tmp/st/$id/*.jpg 2>/dev/null | sort | head -3); [ $(echo "$fs" | wc -l) -eq 3 ] || { echo "FEWSTILLS $id" >> $O/failed.txt; continue; }
  set -- $fs
  ffmpeg -nostdin -v error -y -i $1 -i $2 -i $3 -filter_complex "[0]scale=480:270[a];[1]scale=480:270[b];[2]scale=480:270[c];[a][b][c]hstack=3" -frames:v 1 -q:v 3 $O/gal/$id.jpg
done
ls $O/gal | wc -l; cat $O/failed.txt 2>/dev/null
