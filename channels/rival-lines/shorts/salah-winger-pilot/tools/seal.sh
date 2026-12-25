#!/usr/bin/env bash
# The YOUTUBE repo is PUBLIC. Analytics, scripts and renders for unreleased private videos must not be readable there, so every
# output is sealed before it leaves the runner: a fresh AES-256 key encrypts a tar of the folder, and that key is encrypted with
# the owner's RSA public key (output-key.pub.pem beside this script; copied from platform/daily-shorts on claude/daily-shorts). Only the private key, which is never in this repo, opens it.
#   seal.sh <src-folder> <out-folder> <name>   ->  <out>/<name>.tar.enc + <out>/<name>.key.enc
set -euo pipefail
SRC="$1"; OUT="$2"; NAME="$3"; PUB="$(dirname "$0")/output-key.pub.pem"
mkdir -p "$OUT"; K=$(mktemp); openssl rand -hex 32 > "$K"
tar -C "$SRC" -cf - . | openssl enc -aes-256-cbc -pbkdf2 -salt -pass file:"$K" -out "$OUT/$NAME.tar.enc"
openssl pkeyutl -encrypt -pubin -inkey "$PUB" -pkeyopt rsa_padding_mode:oaep -pkeyopt rsa_oaep_md:sha256 -in "$K" -out "$OUT/$NAME.key.enc"
rm -f "$K"; echo "sealed $NAME ($(du -h "$OUT/$NAME.tar.enc" | cut -f1))"
