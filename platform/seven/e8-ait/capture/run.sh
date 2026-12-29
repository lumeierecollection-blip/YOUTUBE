set -x
O=$1; H=$(cd "$(dirname "$0")" && pwd)
(cd /tmp/pw && ONLY=$CAPTURE_ONLY node shots.mjs $O/shots)
if [ "$CAPTURE_ONLY" = hero ]; then sudo apt-get install -y -qq ffmpeg >/dev/null 2>&1; for f in $O/shots/*.png; do ffmpeg -v error -y -i $f -q:v 2 ${f%.png}.jpg && rm $f; done; exit 0; fi
mkdir -p $O/music; for t in "Investigations" "Cipher" "Lightless%20Dawn" "Deep%20Haze" "Hidden%20Agenda" "Echoes%20of%20Time" "Spy%20Glass" "Ether%20Vox" "Decisions"; do
 curl -sSfL -m 40 -o "$O/music/${t//%20/_}.mp3" "https://incompetech.com/music/royalty-free/mp3-royaltyfree/$t.mp3" || true; done
curl -sSL -m 30 -o $O/music/licence.html "https://incompetech.com/music/royalty-free/licenses/" || true
mkdir -p $O/sfx; for u in 347/347544_5662401 344/344433_3278936 430/430978_8698658 351/351256_2247456; do curl -sSfL -m 30 -o "$O/sfx/$(basename $u).mp3" "https://cdn.freesound.org/previews/$u-hq.mp3" || true; done
ls -la $O/music $O/sfx
# keep the sealed file small: two minutes of each music candidate, page pictures as high-quality JPEG
sudo apt-get install -y -qq ffmpeg >/dev/null 2>&1
for f in $O/music/*.mp3; do ffmpeg -v error -y -i $f -t 100 -b:a 160k /tmp/m.mp3 && mv /tmp/m.mp3 $f; done
for f in $O/shots/*.png; do ffmpeg -v error -y -i $f -q:v 2 ${f%.png}.jpg && rm $f; done
du -sh $O/*
# 2026-12-29 rerun: outputs stored in parts
