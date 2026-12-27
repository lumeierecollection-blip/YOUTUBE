#!/usr/bin/env bash
# Read one file from the data branch (default seven-data) through the contents API, without fetching the ~1.8 GB branch.
#   data_read.sh <path-on-branch> <out-file>      exit 0 = written, 1 = not found (out-file removed), 2 = API error
set -uo pipefail
P="$1"; OUT="$2"; B=${DATA_BRANCH:-seven-data}
code=$(curl -sS -o "$OUT" -w '%{http_code}' -H "Authorization: Bearer ${GITHUB_TOKEN}" -H "Accept: application/vnd.github.raw" \
  "https://api.github.com/repos/${GITHUB_REPOSITORY}/contents/${P}?ref=${B}")
case "$code" in 200) exit 0 ;; 404) rm -f "$OUT"; exit 1 ;; *) echo "data_read: HTTP $code for $P"; rm -f "$OUT"; exit 2 ;; esac
