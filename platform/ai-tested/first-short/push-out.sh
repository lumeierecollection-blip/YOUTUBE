#!/usr/bin/env bash
# Copies files made on the runner to the results branch claude/ait-first-short-out under <dest>/, so the authoring session (which cannot
# download Actions artifacts) can read them with git. Same pattern as platform/channels/dopamine-loop/cartoon/push-out.sh. main is never written.
set -euo pipefail
DEST="$1"; shift; BR=claude/ait-first-short-out; W=$(mktemp -d); URL="https://x-access-token:${GITHUB_TOKEN}@github.com/${GITHUB_REPOSITORY}.git"
git config --global user.name "github-actions[bot]"; git config --global user.email "41898208+github-actions[bot]@users.noreply.github.com"
for attempt in 1 2 3 4 5 6; do
  rm -rf "$W"; mkdir -p "$W"
  if git ls-remote --exit-code "$URL" "refs/heads/$BR" >/dev/null; then git clone -q --depth 1 --branch "$BR" "$URL" "$W"; else git init -q "$W"; (cd "$W" && git checkout -q -b "$BR" && git remote add origin "$URL"); fi
  mkdir -p "$W/$DEST"
  for p in "$@"; do [ -e "$p" ] && cp -r "$p" "$W/$DEST/"; done
  (cd "$W" && git add -A && { git diff --cached --quiet || git commit -qm "results: $DEST (run $GITHUB_RUN_ID)"; } && git push -q origin "HEAD:refs/heads/$BR") && exit 0
  sleep $((attempt * 7))
done
echo "push-out failed"; exit 1
