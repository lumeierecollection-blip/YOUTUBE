#!/usr/bin/env bash
# Prepares OpenToonz (installed under $OT, default /opt/opentoonz) to run on a GitHub runner: the release's full stuff folder and
# SystemVar.ini (without it the profile paths are empty and the app warns forever). Prints the LD_LIBRARY_PATH to export.
set -euo pipefail
OT=${OT:-/opt/opentoonz}; S=$HOME/.config/OpenToonz/stuff
mkdir -p $HOME/.config/OpenToonz
if [ ! -d "$S" ]; then
  git clone -q --depth 1 --branch "${OT_REF:-v1.8.0}" --filter=blob:none --sparse https://github.com/opentoonz/opentoonz.git /tmp/otstuff >&2
  (cd /tmp/otstuff && git sparse-checkout set stuff >&2) && cp -r /tmp/otstuff/stuff $HOME/.config/OpenToonz/
fi
cat > $HOME/.config/OpenToonz/SystemVar.ini <<INI
[General]
TOONZROOT="$S"
TOONZPROFILES="$S/profiles"
TOONZCONFIG="$S/config"
TOONZPROJECTS="$S/projects"
TOONZLIBRARY="$S/library"
TOONZFXPRESETS="$S/fxs"
TOONZSTUDIOPALETTE="$S/studiopalette"
TOONZCACHEROOT="$S/cache"
INI
mkdir -p "$S/sandbox/scenes"
echo "$(find $OT -name '*.so*' -printf '%h\n' | sort -u | tr '\n' ':')"
