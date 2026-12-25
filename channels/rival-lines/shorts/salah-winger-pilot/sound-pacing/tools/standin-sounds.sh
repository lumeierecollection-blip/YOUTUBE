#!/usr/bin/env bash
# Gather the CC0 stand-in palette into <out-dir> as <id>.<ext> (see channels/rival-lines/audio/standin-palette.json).
set -euo pipefail
OUT="$1"; mkdir -p "$OUT"; R=$(git rev-parse --show-toplevel); P="$R/channels/rival-lines/audio/standin-palette.json"
node "$R/scripts/sfx-cc0.mjs" fetch >/dev/null
for id in $(jq -r '.sounds | keys[]' "$P"); do
  f=$(jq -r ".sounds[\"$id\"].from" "$P")
  if [[ "$f" == cc0:* ]]; then src="$R/src/skills/remotion-render/public/sfx/cc0/${f#cc0:}"; else src="$R/$f"; fi
  cp "$src" "$OUT/$id.${src##*.}"
done
ls -la "$OUT"
