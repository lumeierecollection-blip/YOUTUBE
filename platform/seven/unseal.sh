#!/usr/bin/env bash
# Open a sealed output (see seal.sh) with the owner's private key, which lives outside this repo.
#   unseal.sh <private.pem> <dir-with-name.tar.enc-and-name.key.enc> <name> <dest>
set -euo pipefail
KEY="$1"; DIR="$2"; NAME="$3"; DEST="$4"; mkdir -p "$DEST"; K=$(mktemp)
openssl pkeyutl -decrypt -inkey "$KEY" -pkeyopt rsa_padding_mode:oaep -pkeyopt rsa_oaep_md:sha256 -in "$DIR/$NAME.key.enc" -out "$K"
openssl enc -d -aes-256-cbc -pbkdf2 -pass file:"$K" -in "$DIR/$NAME.tar.enc" | tar -C "$DEST" -xf -
rm -f "$K"
