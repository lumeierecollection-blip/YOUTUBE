#!/usr/bin/env bash
# Downloads CC0 sources (MakeHuman system assets, Poly Haven, VSCO-2-CE samples), no secrets. Output: out/
mkdir -p out/mh out/ph out/snd dl; cd dl
get(){ curl -sSL -m 600 -o "$2" -w "%{http_code} %{size_download} %{url_effective}\n" "$1"; }
get https://files.makehumancommunity.org/asset_packs/makehuman_system_assets/makehuman_system_assets_cc0.zip sys.zip
mkdir sys; unzip -q sys.zip -d sys; cd sys
rm -rf skins/old_* skins/middleage_asian* skins/middleage_african* skins/toon01 skins/*special_suit skins/young_african_female skins/young_asian_female
rm -rf clothes/male_worksuit01 clothes/fedora* clothes/female_sportsuit01
find . -name "*.thumb" -delete; find . -name "*.png" -size +1500k -print0 | xargs -0 -r mogrify -resize 2048x2048\>
du -sk skins clothes hair eyes eyebrows eyelashes teeth proxymeshes 2>/dev/null; ls
tar -cf - . | xz -T0 -3 > ../../out/mh/sys.tar.xz; cd ..; split -b 45M ../out/mh/sys.tar.xz ../out/mh/sys.part. && rm ../out/mh/sys.tar.xz
cat > ph.py <<'P'
import json,urllib.request,os,sys
def j(u): return json.load(urllib.request.urlopen(urllib.request.Request(u,headers={"User-Agent":"asset-fetch/1.0"}),timeout=60))
def dl(u,p):
    os.makedirs(os.path.dirname(p),exist_ok=True); open(p,"wb").write(urllib.request.urlopen(urllib.request.Request(u,headers={"User-Agent":"asset-fetch/1.0"}),timeout=300).read()); return os.path.getsize(p)
for m in ["fir_tree_01","fir_sapling_medium","pine_sapling_medium","rock_face_01","rock_face_02","mountainside","coast_rocks_05","fern_02"]:
    try:
        f=j(f"https://api.polyhaven.com/files/{m}")["gltf"]["1k"]["gltf"]; t=dl(f["url"],f"ph/models/{m}/{m}.gltf")
        for k,v in f["include"].items(): t+=dl(v["url"],f"ph/models/{m}/{k}")
        print(m,t//1024,"KB",flush=True)
    except Exception as e: print("ERR",m,e)
for m in ["weathered_brown_planks","weathered_planks","brown_planks_09","aerial_rocks_02","aerial_rocks_04","forrest_ground_01","forest_ground_04","river_small_rocks","mossy_rock","cliff_side"]:
    try:
        f=j(f"https://api.polyhaven.com/files/{m}")
        for k,n in (("Diffuse","diff"),("nor_gl","nor"),("Rough","rough")):
            print(m,n,dl(f[k]["1k"]["jpg"]["url"],f"ph/tex/{m}_{n}.jpg")//1024,flush=True)
    except Exception as e: print("ERR",m,e)
for m in ["autumn_hill_view","cloudy_cliffside_road","champagne_castle_1","cliffside","dalkey_view","alps_field","aarfontein_dusk"]:
    try:
        f=j(f"https://api.polyhaven.com/files/{m}")["hdri"]["2k"]["hdr"]; print(m,dl(f["url"],f"ph/hdri/{m}.hdr")//1024,flush=True)
    except Exception as e: print("ERR",m,e)
P
python3 ph.py; du -sh ph/*; du -sk ph/models/*
tar -cf - ph | xz -T0 -3 > ph.tar.xz; split -b 45M ph.tar.xz ../out/ph/ph.part.
git clone -q --filter=blob:none --no-checkout --depth=1 https://github.com/sgossner/VSCO-2-CE vsco; cd vsco; git ls-tree -r --name-only HEAD | grep -iE "\.wav$" | grep -iE "Upright Piano/Player_dyn[12]|Cello Section/susVib|Cello Section/.*sus|Violin Section/susVib|Viola Section/susVib" > sel.txt; wc -l sel.txt; head -5 sel.txt
git ls-tree -r --name-only HEAD | grep -iE licen; git sparse-checkout set --no-cone $(sed 's/^/\//;s/ /\\ /g' /dev/null) 2>/dev/null; xargs -d '\n' git checkout HEAD -- < sel.txt; rm -rf .git; cd ..
find vsco -name "*.wav" | while read f; do ffmpeg -v error -y -i "$f" -t 8 -ar 44100 -c:a flac "${f%.wav}.flac" </dev/null && rm "$f"; done; du -sh vsco
tar -cf - vsco | split -b 45M - ../out/snd/vsco.part.; ls -laR ../out | head -40
