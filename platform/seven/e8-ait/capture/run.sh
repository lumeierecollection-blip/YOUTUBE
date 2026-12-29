set -ex
O=$1; H=$(cd "$(dirname "$0")" && pwd); mkdir -p /tmp/pw; cp $H/*.mjs /tmp/pw/
(cd /tmp/pw && node shots.mjs $O/shots)
for f in $O/shots/*.png; do ffmpeg -v error -y -i $f -q:v 2 ${f%.png}.jpg && rm $f; done
