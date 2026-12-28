#!/usr/bin/env bash
# Fail-closed check run before any job that can make a YouTube video public (owner decision N11, 28 Dec 2026).
# It passes only when the GitHub Environment "youtube-public" exists AND has at least one required reviewer.
# Without this check, a job that names a missing environment would auto-create it with no protection and run ungated.
set -euo pipefail
ENV_NAME="${PUBLIC_ENV:-youtube-public}"
URL="https://api.github.com/repos/${GITHUB_REPOSITORY}/environments/${ENV_NAME}"
J=$(curl -fsS -H "Authorization: Bearer ${GH_TOKEN:-}" -H "Accept: application/vnd.github+json" "$URL" 2>/dev/null) \
  || J=$(curl -fsS -H "Accept: application/vnd.github+json" "$URL" 2>/dev/null) \
  || { echo "::error::GitHub Environment '${ENV_NAME}' was not found. The owner creates it in Settings > Environments and adds themselves as required reviewer. Nothing was published."; exit 1; }
N=$(printf '%s' "$J" | jq '[.protection_rules[]? | select(.type=="required_reviewers") | .reviewers[]?] | length')
if [ "${N:-0}" -lt 1 ]; then
  echo "::error::GitHub Environment '${ENV_NAME}' has no required reviewer, so it is not a gate. Nothing was published."; exit 1
fi
echo "Gate OK: '${ENV_NAME}' requires review by ${N} reviewer(s). The next job waits for that approval."
