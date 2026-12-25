#!/usr/bin/env bash
# Recorded on camera by asciinema in the demo step. Prints the prompt and command the way they are run, then runs them.
set -e
cd "$(dirname "$0")"
printf '\033[32m~ $\033[0m '; for c in $(echo "node ask.mjs $1 10" | sed 's/./& /g'); do printf '%s' "$c"; sleep 0.04; done; printf '\n'
node ask.mjs "$1" 10 reverse
sleep 1.5
