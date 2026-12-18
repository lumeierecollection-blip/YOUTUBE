set +e
O=/tmp/out; cd /tmp
git clone --depth 1 https://github.com/openfilm/openfilm of; cd of; git rev-parse HEAD > $O/commit.txt
head -3 LICENSE; ls packages plugins skills apps; cat THIRD_PARTY_NOTICES.md | head -30
corepack enable; pnpm -v
timeout 900 pnpm install --frozen-lockfile 2>&1 | tail -8
ls packages/openfilm; cat packages/openfilm/package.json | head -50
ls skills/*; 
