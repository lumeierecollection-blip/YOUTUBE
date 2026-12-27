#!/usr/bin/env bash
# Run a command inside a fresh checkout of the orphan data branch (default seven-data), then commit and push.
# Read-modify-write safe: on a push race it re-fetches and re-runs the command on the latest data.
#   data_commit.sh "<commit message>" <command> [args...]      (the command runs with cwd = the data checkout)
set -euo pipefail
MSG="$1"; shift
git config --global user.name "seven-bot"; git config --global user.email "seven-bot@users.noreply.github.com"
W=$(mktemp -d); cd "$W"; git init -q
git remote add origin "https://x-access-token:${GITHUB_TOKEN}@github.com/${GITHUB_REPOSITORY}.git"
B=${DATA_BRANCH:-seven-data}
for i in 1 2 3 4 5 6; do
  git fetch -q --depth=1 origin "$B"; git checkout -q -B "$B" FETCH_HEAD; git reset -q --hard FETCH_HEAD; git clean -qfd
  "$@"
  git add -A; git commit -qm "$MSG" || { echo "nothing to commit"; exit 0; }
  if git push -q origin "HEAD:$B"; then echo "pushed: $MSG"; exit 0; fi
  sleep $((i*5))
done
echo "data push failed"; exit 1
