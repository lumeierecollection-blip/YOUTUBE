#!/usr/bin/env bash
# Copy a folder into the orphan data branch (default seven-data) at <dest> and push. Retries on a race with another job.
set -euo pipefail
SRC=$(realpath "$1"); DEST="$2"; MSG="$3"
git config --global user.name "seven-bot"; git config --global user.email "seven-bot@users.noreply.github.com"
W=$(mktemp -d); cd "$W"
git init -q; git remote add origin "https://x-access-token:${GITHUB_TOKEN}@github.com/${GITHUB_REPOSITORY}.git"
for i in 1 2 3 4 5; do
  if git fetch -q --depth=1 origin ${DATA_BRANCH:-seven-data} 2>/dev/null; then git checkout -q -B ${DATA_BRANCH:-seven-data} FETCH_HEAD; else git checkout -q --orphan ${DATA_BRANCH:-seven-data}; git rm -rqf . 2>/dev/null || true; fi
  mkdir -p "$DEST"; cp -r "$SRC"/. "$DEST"/
  git add -A "$DEST"; git commit -qm "$MSG" || { echo "nothing to commit"; exit 0; }
  if git push -q origin HEAD:${DATA_BRANCH:-seven-data}; then echo "pushed $DEST"; exit 0; fi
  sleep $((i*7)); git reset -q --hard; git clean -qfd
done
echo "push failed"; exit 1
