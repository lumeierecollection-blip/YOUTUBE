set +e
O=/tmp/out; mkdir -p $O/gal; cd /tmp
git clone --depth 1 https://github.com/GovinduSasanka/opus-motion-library oml; cd oml; git rev-parse HEAD > $O/commit.txt
npm ci 2>&1 | tail -3
sed -i "s/gl: 'angle'/gl: 'swangle'/g" cli/mgl.mjs
IDS=$(paste -sd, "$GITHUB_WORKSPACE/reverse-engineering/visual-tools/ids-opus-$SHARD.txt")
echo "IDS=$IDS"
( time timeout 40m node cli/mgl.mjs gallery --only "$IDS" --force --dir $O/gal ) 2>&1 | tail -60
ls $O/gal | head -80
for id in $(tr ',' ' ' <<<"$IDS"); do [ -f "$O/gal/$id.jpg" ] || echo "NO STRIP $id"; done
for id in $(tr ',' ' ' <<<"$IDS"); do [ -f "$O/gal/$id.jpg" ] || { echo "RETRY $id"; timeout 5m node cli/mgl.mjs gallery --only "$id" --force --dir $O/gal 2>&1 | tail -3; }; done
for id in $(tr ',' ' ' <<<"$IDS"); do [ -f "$O/gal/$id.jpg" ] || echo "FINAL NO STRIP $id"; done
