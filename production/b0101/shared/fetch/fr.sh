# fr.sh <dest> : push request.json, wait for the fetch run, download its artifact
set -e
cd /home/user/YOUTUBE; git add production/b0101/shared/fetch; git commit -qm "b0101: research fetch

Co-Authored-By: Claude Sonnet 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_015ozsPohFjK7CjUhD42Zx96"; git pull -q --no-edit origin claude/modest-wright-b6krlf; git push -q origin claude/modest-wright-b6krlf; H=$(git rev-parse HEAD); sleep 25
R=$(gh api "repos/lumeierecollection-blip/youtube/actions/workflows/b0101-fetch.yml/runs?head_sha=$H" -q '.workflow_runs[0].id')
for i in $(seq 1 45); do [ "$(gh api repos/lumeierecollection-blip/youtube/actions/runs/$R -q .status)" = completed ] && break; sleep 10; done
rm -rf "$1"; gh run download $R -R lumeierecollection-blip/youtube -n fetch -D "$1" 2>&1 | grep -oE "productionresultssa[0-9]+" | head -1; ls "$1"
