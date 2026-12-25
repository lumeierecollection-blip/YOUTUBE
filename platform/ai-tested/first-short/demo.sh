#!/usr/bin/env bash
# Recorded on camera by asciinema in the demo step. Types the command the way it is run, then runs it. $1 = model alias (see ask.mjs).
set -e
cd "$(dirname "$0")"
cmd="node ask.mjs $1 10"
printf '\033[32m~ $\033[0m '; for ((i = 0; i < ${#cmd}; i++)); do printf '%s' "${cmd:i:1}"; sleep 0.04; done; printf '\n'
node ask.mjs "$1" 10 reverse
sleep 1.5
