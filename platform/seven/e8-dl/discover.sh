#!/usr/bin/env bash
# Downloads CC0 sources and writes listings (no secrets, no media of ours). Output: out/
mkdir -p out dl; cd dl
git clone -q --depth=1 https://github.com/makehumancommunity/mpfb2 && (cd mpfb2; git rev-parse HEAD > ../../out/mpfb.sha; du -sh src/mpfb/data; tar -cJf ../../out/mpfb-src.tar.xz -C src mpfb)
get(){ curl -sSL -m 600 -o "$2" -w "%{http_code} %{size_download} %{url_effective}\n" "$1"; }
get https://files.makehumancommunity.org/asset_packs/makehuman_system_assets/makehuman_system_assets_cc0.zip sys.zip
get https://static.makehumancommunity.org/assets/assetpacks.html packs.html; cp packs.html ../out/
unzip -l sys.zip > ../out/sys-list.txt; ls -la sys.zip
for t in hdris models textures; do curl -s "https://api.polyhaven.com/assets?t=$t" | python3 -c "
import json,sys
for k,v in json.load(sys.stdin).items(): print(k,'|',v['name'],'|',','.join(v['categories']),'|',','.join(v['tags'])[:120])" > ../out/ph-$t.txt; done
get "https://bigsoundbank.com/search?q=bridge" a.html; get https://incompetech.com/music/royalty-free/mp3-royaltyfree/Heartbreaking.mp3 h.mp3
git clone -q --filter=blob:none --no-checkout --depth=1 https://github.com/sgossner/VSCO-2-CE vsco && git -C vsco ls-tree -r --name-only HEAD > ../out/vsco.txt
git clone -q --filter=blob:none --no-checkout --depth=1 https://github.com/sgossner/VCSL vcsl && git -C vcsl ls-tree -r --name-only HEAD > ../out/vcsl.txt
ls -la ../out
