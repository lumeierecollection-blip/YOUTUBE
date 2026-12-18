set +e
O=/tmp/out; cd /tmp
git clone --depth 1 https://github.com/doorlessai/explainer-video ev; cd ev; git rev-parse HEAD > $O/commit.txt
head -5 LICENSE; ls styles | head -30; ls styles | wc -l; ls skills/explainer-video; ls core core/render
npm ci 2>&1 | tail -5
npx playwright-core install chromium --with-deps 2>&1 | tail -5
sed -n 1,80p core/render/render-video.mjs
node core/render/render-video.mjs --help 2>&1 | head -40
S=$(ls styles | head -1); echo "FIRST STYLE $S"; ls styles/$S
