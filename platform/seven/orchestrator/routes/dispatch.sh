#!/usr/bin/env bash
# Dispatch layer: one stable interface for every channel route.
#   dispatch.sh <request.json> <out-dir> <report.json>
# Looks up the channel's route in ../channels.json and runs its adapter as
#   <adapter> <request.json> <out-dir> <route-key>
# Contract every adapter must meet (checked here, so a route can never pass without real output):
#   <out-dir>/video.mp4           the rendered video (Shorts 1080x1920, long-form 1920x1080)
#   <out-dir>/route-report.json   {"route": ..., "status": "rendered" | "not_ready" | "failed", "reason"?: ...}
#   optional: thumb.jpg (1280x720), provenance.json, words.json, voice.vtt, anything else worth sealing
# A route that is not ready is a fail-closed stub (not-ready.sh): it writes status not_ready with the reason and exits non-zero.
set -uo pipefail
REQ=$(realpath "$1"); OUT=$(realpath -m "$2"); REP="$3"
HERE=$(cd "$(dirname "$0")" && pwd); REG="$HERE/../channels.json"
mkdir -p "$OUT" "$(dirname "$REP")"
CH=$(jq -r .channel "$REQ"); ROUTE=$(jq -r --arg c "$CH" '.channels[$c].route // empty' "$REG")
ADAPTER=$(jq -r --arg r "$ROUTE" '.routes[$r].script // empty' "$REG")
fail() { jq -n --arg route "$ROUTE" --arg reason "$1" --argjson code "${2:-1}" \
  '{stage:"route", pass:false, route:$route, reason:$reason, exit_code:$code}' > "$REP"; cat "$REP"; exit 1; }
[ -n "$ROUTE" ] && [ -n "$ADAPTER" ] || fail "no route registered for channel $CH"
echo "channel $CH -> route $ROUTE ($ADAPTER)"
bash "$HERE/../$ADAPTER" "$REQ" "$OUT" "$ROUTE"; code=$?
status=$(jq -r '.status // "missing"' "$OUT/route-report.json" 2>/dev/null || echo missing)
reason=$(jq -r '.reason // empty' "$OUT/route-report.json" 2>/dev/null || true)
if [ $code -ne 0 ]; then fail "route $ROUTE exited $code (status $status)${reason:+: $reason}" $code; fi
[ "$status" = "rendered" ] || fail "route $ROUTE exited 0 but reported status $status${reason:+: $reason}"
[ -s "$OUT/video.mp4" ] || fail "route $ROUTE reported rendered but $OUT/video.mp4 is missing or empty"
ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT/video.mp4" >/dev/null 2>&1 || fail "route $ROUTE output video.mp4 is not a readable video"
jq -n --arg route "$ROUTE" --slurpfile r "$OUT/route-report.json" '{stage:"route", pass:true, route:$route, route_report:$r[0]}' > "$REP"
cat "$REP"
