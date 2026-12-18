set +e
O=/tmp/out; cd /tmp
git clone --depth 1 https://github.com/GovinduSasanka/opus-motion-library oml; cd oml; git rev-parse HEAD > $O/commit.txt
head -3 LICENSE; cat THIRD_PARTY_NOTICES.md | head -20; ls src | head -30; ls examples storyboards recipes | head -40
npm ci 2>&1 | tail -5
node cli/mgl.mjs list 2>&1 | head -60
node cli/mgl.mjs render --help 2>&1 | head -30
