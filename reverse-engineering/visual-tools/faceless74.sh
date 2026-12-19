set +e
O=/tmp/out; cd /tmp
git clone --depth 1 https://github.com/kevinbadi/claude-motion-faceless-skills fl 2>&1 | tail -1
cd fl/skills/motion-styles/engine; git rev-parse HEAD > $O/commit.txt
cat package.json | head -30
echo "=== render.mjs head"; head -60 render.mjs
echo "=== gallery.mjs head"; head -60 gallery.mjs
npm ci 2>&1 | tail -3 || npm install 2>&1 | tail -3
export CHROME_PATH=$(command -v google-chrome || command -v chromium-browser || command -v chromium); echo "CHROME_PATH=$CHROME_PATH"
cp ../index.json $O/index.json
( time node gallery.mjs ) 2>&1 | tail -20
find /tmp/fl -newer package.json \( -name "*.jpg" -o -name "*.png" -o -name "*.mp4" \) | head -20
for f in $(find /tmp/fl -newer package.json \( -name "*.jpg" -o -name "*.png" \) | head -10); do cp $f $O/; done
# one real 9:16 render to prove the engine
( time node render.mjs --style editorial-chart --size 1080x1920 --out $O/editorial-chart-v.mp4 ) 2>&1 | tail -8
ls -la $O
