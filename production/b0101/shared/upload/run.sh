#!/usr/bin/env bash
# Opens each sealed film on the runner and uploads it as PRIVATE, no publish date. One channel failing does not stop the others.
set -uo pipefail
U=production/b0101/shared/upload; fail=0; mkdir -p rec
for i in $(seq 0 $(($(jq length $U/request.json) - 1))); do
  g() { jq -r ".[$i].$1" $U/request.json; }
  k=$(g key); d=v/$k
  (
    set -e
    mkdir -p $d/a $d/o
    gh run download "$(g run)" -n "$(g artifact)" -D $d/a
    openssl enc -d -aes-256-cbc -pbkdf2 -pass file:k/$k -in $d/a/"$(g seal)".tar.enc | tar -C $d/o --no-same-owner -xf -
    mv $d/o/"$(g file)" $d/episode.mp4
    jq ".[$i] | {title, description, synthetic, tags: (.tags // [])}" $U/request.json > $d/episode-meta.json
    case $k in
      dl) export CH_CLIENT_ID="$DL_ID" CH_CLIENT_SECRET="$DL_SECRET" CH_REFRESH_TOKEN="$DL_TOKEN" ;;
      hp) export CH_CLIENT_ID="$HP_ID" CH_CLIENT_SECRET="$HP_SECRET" CH_REFRESH_TOKEN="$HP_TOKEN" ;;
      ait) export CH_CLIENT_ID="$AIT_ID" CH_CLIENT_SECRET="$AIT_SECRET" CH_REFRESH_TOKEN="$AIT_TOKEN" ;;
      rl) export CH_CLIENT_ID="$RL_ID" CH_CLIENT_SECRET="$RL_SECRET" CH_REFRESH_TOKEN="$RL_TOKEN" ;;
      gm) export CH_CLIENT_ID="$GM_ID" CH_CLIENT_SECRET="$GM_SECRET" CH_REFRESH_TOKEN="$GM_TOKEN" ;;
      tlc) export CH_CLIENT_ID="$TLC_ID" CH_CLIENT_SECRET="$TLC_SECRET" CH_REFRESH_TOKEN="$TLC_TOKEN" ;;
      rsf) export CH_CLIENT_ID="$RSF_ID" CH_CLIENT_SECRET="$RSF_SECRET" CH_REFRESH_TOKEN="$RSF_TOKEN" ;;
      mvl) export CH_CLIENT_ID="$MVL_ID" CH_CLIENT_SECRET="$MVL_SECRET" CH_REFRESH_TOKEN="$MVL_TOKEN" ;;
    esac
    node $U/upload_private.mjs $d "$(g slot)" "$(g expect)" "$(g category)"
    cp $d/upload-record.json rec/$k.json
  ) && echo "$k: uploaded private" || { echo "::error::$k: upload failed"; fail=1; }
done
exit $fail
