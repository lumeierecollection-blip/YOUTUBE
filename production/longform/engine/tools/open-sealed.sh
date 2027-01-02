#!/usr/bin/env bash
# open-sealed.sh <folder with *.tar.enc> <private key> <out folder> [session|owner]
set -euo pipefail
D="$1"; PRIV="$2"; OUT="$3"; WHO="${4:-session}"; mkdir -p "$OUT"
T=$(ls "$D"/*.tar.enc); N=${T%.tar.enc}; S=.session; [ "$WHO" = owner ] && S=
K=$(openssl pkeyutl -decrypt -inkey "$PRIV" -pkeyopt rsa_padding_mode:oaep -pkeyopt rsa_oaep_md:sha256 -in "$N$S.key.enc")
openssl enc -d -aes-256-cbc -pbkdf2 -pass pass:"$K" -in "$T" | tar -C "$OUT" -xf -
