#!/usr/bin/env bash
# Copy a folder into the orphan branch rl-sound-pacing-data at <dest> and push (retries on a race). Only sealed media or plain reports go here.
set -euo pipefail
SRC=$(realpath "$1"); DEST="$2"; MSG="$3"; BR="${DATA_BRANCH:-rl-sound-pacing-data}"
git config --global user.name "rl-pilot-bot"; git config --global user.email "rl-pilot-bot@users.noreply.github.com"
W=$(mktemp -d); cd "$W"
git init -q; git remote add origin "https://x-access-token:${GITHUB_TOKEN}@github.com/${GITHUB_REPOSITORY}.git"
for i in 1 2 3 4 5; do
  if git fetch -q --depth=1 origin "$BR" 2>/dev/null; then git checkout -q -B "$BR" FETCH_HEAD; else git checkout -q --orphan "$BR"; git rm -rqf . 2>/dev/null || true; fi
  mkdir -p "$DEST"; cp -r "$SRC"/. "$DEST"/
  git add -A "$DEST"; git commit -qm "$MSG" || { echo "nothing to commit"; exit 0; }
  if git push -q origin "HEAD:$BR"; then echo "pushed $DEST"; exit 0; fi
  sleep $((i*7)); git reset -q --hard; git clean -qfd
done
echo "push failed"; exit 1
