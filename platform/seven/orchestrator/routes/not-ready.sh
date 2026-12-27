#!/usr/bin/env bash
# Fail-closed adapter stub for a route whose library is not ready. It never renders, copies or fakes a video:
# it records why and exits 3, so the request becomes a failure record and nothing is uploaded.
#   not-ready.sh <request.json> <out-dir> <route-key>
set -euo pipefail
REQ="$1"; OUT="$2"; ROUTE="$3"; REG="$(cd "$(dirname "$0")/.." && pwd)/channels.json"
mkdir -p "$OUT"
REASON=$(jq -r --arg r "$ROUTE" '.routes[$r].reason // "route not ready"' "$REG")
jq -n --arg route "$ROUTE" --arg reason "$REASON" '{route:$route, status:"not_ready", reason:$reason, stub:true}' > "$OUT/route-report.json"
echo "ROUTE NOT READY ($ROUTE): $REASON"
exit 3
