#!/usr/bin/env bash
# Route adapter: Hidden Past geo page (the produce.yml "geo" route, step for step, without changing produce.yml).
#   hidden-past-geo.sh <request.json> <out-dir> <route-key>
# Tools are read from the pinned commit in channels.json (routes.hidden-past-geo.tools_ref = seven/hidden-past-s1 at HP-S3b r1),
# so the approved look (geo page, voice-led stem mix, designed thumbnail) cannot drift with later edits elsewhere.
# Needs: git checkout of this repo (origin reachable), python 3.12, node 22, network for edge-tts, Natural Earth and NASA GIBS.
set -euo pipefail
REQ=$(realpath "$1"); OUT=$(realpath -m "$2"); ROUTE="$3"
HERE=$(cd "$(dirname "$0")/.." && pwd); REG="$HERE/channels.json"
RD=$(dirname "$REQ"); W=$(realpath -m "$OUT/../route-work"); mkdir -p "$OUT" "$W"
report() { jq -n --arg route "$ROUTE" --arg status "$1" --arg reason "$2" --arg ref "$REF" '{route:$route, status:$status, reason:$reason, tools_ref:$ref}' > "$OUT/route-report.json"; }
REF=$(jq -r --arg r "$ROUTE" '.routes[$r].tools_ref' "$REG")
trap 'rc=$?; if [ $rc -ne 0 ] && [ ! -f "$OUT/route-report.json" ]; then report failed "hidden-past-geo failed at line $LINENO (exit $rc); see log"; fi' EXIT

echo "::group::Route tools from $REF"
TS="$W/tools-src"; mkdir -p "$TS"
git fetch -q --depth=1 origin "$REF"
git archive FETCH_HEAD tools qc schemas | tar -x -C "$TS"
echo "::endgroup::"

echo "::group::Inputs (canonical names the geo tools expect)"
D="$W/in"; mkdir -p "$D"
spec() { jq -r --arg k "$1" '.files.route_spec[$k] // empty' "$REQ"; }
cp "$RD/$(jq -r .files.script "$REQ")" "$D/script.json"
cp "$RD/$(spec geo_spec)" "$D/geo-spec.json"
cp "$RD/$(spec plan_events)" "$D/plan-events.json"
[ -n "$(spec assets)" ] && cp "$RD/$(spec assets)" "$D/assets.json"
[ -n "$(spec packaging)" ] && cp "$RD/$(spec packaging)" "$D/packaging.json"
ls -la "$D"
echo "::endgroup::"

echo "::group::Install"
sudo apt-get update -qq && sudo apt-get install -y -qq ffmpeg fonts-dejavu-core >/dev/null
pip install -q "edge-tts>=7" jsonschema numpy pillow pymupdf opencv-python-headless rapidocr onnxruntime "scenedetect[opencv-headless]"
echo "::endgroup::"

F="$W/film"; mkdir -p "$F/assets"
echo "::group::Assets with provenance"
if [ -f "$D/assets.json" ]; then (cd "$TS" && python tools/assets/fetch.py "$D/assets.json" "$F/assets"); fi
echo "::endgroup::"

echo "::group::Geo page data"
NE="$W/ne"; mkdir -p "$NE"; base=https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson
for n in ne_10m_admin_0_countries ne_10m_admin_1_states_provinces ne_10m_lakes ne_10m_rivers_lake_centerlines ne_10m_coastline; do
  curl -fsSL --retry 3 "$base/$n.geojson" -o "$NE/$n.geojson"; done
(cd "$TS" && python tools/geo-page/prep.py "$D/geo-spec.json" "$NE" "$F")
echo "::endgroup::"

if jq -e '.voice.audition' "$D/script.json" >/dev/null; then
  (cd "$TS" && python tools/hp-assemble/audition.py "$D/script.json" "$W/audition") || echo "AUDITION FAILED (measurements only)"
fi

echo "::group::Narration, timing, stems, film.html"
(cd "$TS" && python tools/hp-assemble/assemble.py "$D/script.json" "$D/plan-events.json" "$F" "$TS/tools/geo-page/geo.html")
echo "::endgroup::"

echo "::group::Render with OpenFilm"
(cd "$F" && OPENFILM_NO_BROWSER=1 npx -y openfilm@0.5.7 film render 2>&1 | tee "$W/render.txt")
[ -s "$F/film.mp4" ] || { report failed "OpenFilm produced no film.mp4"; exit 1; }
echo "::endgroup::"

echo "::group::Stem mix (-18 LUFS)"
mv "$F/film.mp4" "$F/film-raw.mp4"
bash "$TS/tools/audio-mix/mix_stems.sh" "$F/film-raw.mp4" "$F/assets/stem_voice.wav" "$F/assets/stem_music.wav" "$F/assets/stem_sfx.wav" "$W/mix"
cp "$W/mix/film.mp4" "$OUT/video.mp4"
echo "::endgroup::"

echo "::group::Cuts and measurements (non-blocking, as in produce.yml)"
FMT=$(jq -r 'if .format=="long" then "long" else "shorts" end' "$REQ"); ID=$(jq -r .request_id "$REQ")
mkdir -p "$W/psd" "$W/measure"
scenedetect -q -i "$OUT/video.mp4" -o "$W/psd" detect-content list-scenes || true
(cd "$TS" && python tools/blueprint/words_to_asr.py "$F/words.json" "$W/asr.json" && \
  python tools/blueprint/measure.py --id "$ID" --format "$FMT" --asr "$W/asr.json" $(ls "$W"/psd/*.csv 2>/dev/null | head -1 | sed 's/^/--psd /') --out "$W/measure") || echo "measure skipped"
echo "::endgroup::"

echo "::group::Thumbnail"
if [ -f "$D/packaging.json" ] && jq -e '.design' "$D/packaging.json" >/dev/null; then
  (cd "$TS" && python tools/thumbnail/design_thumb.py "$D/packaging.json" "$F" "$OUT/thumb.jpg" "$OUT/thumb-vertical.jpg") || echo "DESIGNED THUMBNAIL FAILED (not blocking)"
elif [ -f "$D/packaging.json" ]; then
  (cd "$TS" && python tools/thumbnail/make_thumb.py "$D" "$F" "$OUT/thumb.jpg") || echo "THUMBNAIL FAILED (not blocking)"
fi
echo "::endgroup::"

for f in "$F/assemble-report.json" "$F/words.json" "$F/assets/voice.vtt" "$F/assets/provenance.json" "$F/geo-measure.json" \
         "$F/assets/imagery-record.json" "$W/mix/levels.json" "$W/render.txt"; do [ -f "$f" ] && cp "$f" "$OUT/"; done
cp "$F"/assets/card_* "$OUT/" 2>/dev/null || true
cp "$W"/mix/*.mp3 "$OUT/" 2>/dev/null || true
cp "$W"/measure/*.json "$OUT/" 2>/dev/null || true
[ -d "$W/audition" ] && cp "$W"/audition/* "$OUT/" 2>/dev/null || true
report rendered ""
echo "rendered $(ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT/video.mp4") s"
