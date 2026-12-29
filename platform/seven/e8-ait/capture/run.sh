set -x
O=$1; H=$(cd "$(dirname "$0")" && pwd)
python3 $H/probe.py $O/pdf
(cd /tmp/pw && node pages.mjs $O/pages $H/pages.json)
