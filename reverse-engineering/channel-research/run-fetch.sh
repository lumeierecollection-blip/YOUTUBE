#!/usr/bin/env bash
cd "$(dirname "$0")/../.."
O="$TEMP/refs"; mkdir -p "$O"
for kv in "ins:InsiderForce / shorts" "aisearch:AI Search / videos" "rllshorts:RealLifeLore / shorts" "fmsshorts:Football Made Simple / shorts" "moon:Moon / videos" "realm:The Football Realm / videos" "paper:Paper Pitch / videos"; do
  g="${kv%%:*}"; n="${kv#*:}"
  ids=$(node -e 'const j=require("./docs/channel-studies/reference-topics-2026-12-14.json");console.log(j[process.argv[1]].slice(0,10).map(x=>x.id).join(" "))' "$n")
  python reverse-engineering/channel-research/fetch-refs.py "$O" "$g" $ids
done
