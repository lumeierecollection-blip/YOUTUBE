#!/bin/bash
# Commit a job's output folder to claude/doom-short-v2-renders under doomhelmet/<mode>/<run>-<sha>/ (never main).
# Usage: publish-output.sh MODE DIR   (needs TOKEN, GITHUB_* from Actions)
set -e
MODE=$1; SRC=$2
[ -d "$SRC" ] || { echo "no output"; exit 0; }
OUTB=claude/doom-short-v2-renders
DEST="doomhelmet/$MODE/${GITHUB_RUN_ID}-${GITHUB_SHA::7}"
P=$(mktemp -d); cd "$P"
git init -q; git config user.name "github-actions[bot]"; git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
git remote add origin "https://x-access-token:${TOKEN}@github.com/${GITHUB_REPOSITORY}.git"
for i in 1 2 3 4 5 6; do
  rm -rf "$P/work"; mkdir "$P/work"; cd "$P/work"; git init -q; git config user.name "github-actions[bot]"; git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
  git remote add origin "https://x-access-token:${TOKEN}@github.com/${GITHUB_REPOSITORY}.git"
  if git fetch -q --depth 1 origin "$OUTB"; then git checkout -q -b "$OUTB" FETCH_HEAD; else git checkout -q --orphan "$OUTB"; fi
  mkdir -p "$DEST"
  rsync -a --exclude '*.wav' --exclude 'node_modules' --exclude 'frames' ${EXCLUDE:+--exclude "$EXCLUDE"} "$SRC/" "$DEST/"
  find "$DEST" -type f -size +90M -print -delete
  echo "run ${GITHUB_RUN_ID}, source commit ${GITHUB_SHA}, mode ${MODE}" > "$DEST/RUN-$(date +%s%N).txt"
  git add -A; git commit -q -m "doom-helmet ${MODE} output, run ${GITHUB_RUN_ID} (source ${GITHUB_SHA::7})" || true
  git push -q origin "HEAD:$OUTB" && exit 0
  sleep $((RANDOM % 10 + 5))
done
echo "push failed"; exit 1
