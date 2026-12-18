set +e
O=/tmp/out; cd /tmp
git clone --depth 1 https://github.com/openfilm/openfilm of; cd of; git rev-parse HEAD > $O/commit.txt
corepack enable; timeout 900 pnpm install --frozen-lockfile 2>&1 | tail -3
node packages/openfilm/bin/openfilm.mjs --help 2>&1 | head -40
ls packages/openfilm/src | head -60; ls skills/*; ls -R skills | head -60
find . -path ./node_modules -prune -o -name "*.html" -path "*example*" -print | head; find . -path ./node_modules -prune -o -iname "*.film*" -print | head
