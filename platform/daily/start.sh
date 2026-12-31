#!/usr/bin/env bash
# Opens one production: a branch daily/p/<ID> that is a copy of the channel's approved e8 film, with its workflows pointed at itself.
# Nothing renders yet (the commit is [skip ci]); the next commit that writes the new topic's files does. The e8 branches are never changed.
#   bash platform/daily/start.sh <CHANNEL> <YYYYMMDD> <1|2> [--no-push]     run from the repo root; prints the work folder
set -euo pipefail
ch=$1; date=$2; cycle=$3; push=${4:-}
id=$(node -e 'import("./platform/daily/production.mjs").then(m=>console.log(m.productionId(...process.argv.slice(1))))' "$ch" "$date" "$cycle")
read -r engine flows < <(node -e 'const c=require("./platform/daily/channels.json")[process.argv[1]];console.log(c.branch,c.workflows.join(","))' "$ch")
dir=../prod/$id
if git ls-remote --exit-code --heads origin "daily/p/$id" >/dev/null 2>&1; then echo "daily/p/$id already exists: resume it" >&2; exit 3; fi
git fetch -q --depth=1 --filter=blob:none origin "$engine"
git worktree add -q --no-checkout -b "daily/p/$id" "$dir" FETCH_HEAD
git -C "$dir" sparse-checkout set --no-cone '/.github/workflows/' "/$(node -p 'require("./platform/daily/channels.json")[process.argv[1]].dir' "$ch")/" '/platform/seven/hf-library/tools/'
git -C "$dir" checkout -q "daily/p/$id"
IFS=, read -ra list <<< "$flows"
for f in "${list[@]}"; do
  w="$dir/.github/workflows/$f"
  [ -f "$w" ] || { echo "missing workflow $f on $engine" >&2; exit 4; }
  sed -i -E "/branches:/ s#\"?$engine\"?#\"daily/p/$id\"#; s#(group: *[A-Za-z0-9_-]+)#\1-$id#; s#retention-days: *[0-9]+#retention-days: 3#g" "$w"
  grep -q "daily/p/$id" "$w" || { echo "could not retarget $f" >&2; exit 4; }
done
git -C "$dir" commit -qam "daily: open $id from $engine [skip ci]"
[ "$push" = --no-push ] || git -C "$dir" push -q origin "daily/p/$id"
echo "$dir"
