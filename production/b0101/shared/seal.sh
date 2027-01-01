#!/usr/bin/env bash
# The repo is public, so finished films and analytics leave the runner encrypted.
#   seal.sh <src-folder> <out-folder> <name>
# Writes <name>.tar.enc, <name>.key.enc (owner's key, same format as platform/seven/seal.sh) and
# <name>.session.key.enc (temporary key of the production session that QAs the film).
set -euo pipefail
SRC="$1"; OUT="$2"; NAME="$3"; H="$(cd "$(dirname "$0")" && pwd)"
mkdir -p "$OUT"; K=$(mktemp); openssl rand -hex 32 > "$K"
tar -C "$SRC" -cf - . | openssl enc -aes-256-cbc -pbkdf2 -salt -pass file:"$K" -out "$OUT/$NAME.tar.enc"
for who in owner session; do
  f="$NAME.key.enc"; [ $who = session ] && f="$NAME.session.key.enc"
  openssl pkeyutl -encrypt -pubin -inkey "$H/$who.pub.pem" -pkeyopt rsa_padding_mode:oaep -pkeyopt rsa_oaep_md:sha256 -in "$K" -out "$OUT/$f"
done
rm -f "$K"; echo "sealed $NAME ($(du -h "$OUT/$NAME.tar.enc" | cut -f1))"
