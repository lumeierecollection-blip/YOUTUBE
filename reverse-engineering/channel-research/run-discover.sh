#!/usr/bin/env bash
cd "$(dirname "$0")/../.."; O="$TEMP/refs"; mkdir -p "$O"
D=reverse-engineering/channel-research/discover-refs.py
python $D "$O" space "space facts shorts" "planets what if shorts" "black hole explained shorts" "astronomy facts shorts"
python $D "$O" emotion "why you feel emotions shorts" "dopamine explained shorts" "anxiety psychology explained shorts" "emotional psychology facts shorts"
python $D "$O" brain "brain facts shorts" "neuroscience explained shorts" "what happens in your brain shorts" "memory sleep brain shorts"
