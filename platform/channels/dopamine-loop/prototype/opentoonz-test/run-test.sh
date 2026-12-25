#!/usr/bin/env bash
# OpenToonz render test (issue #20). Expects OpenToonz installed under $OT (default /opt/opentoonz) and xvfb-run.
# Every step is timed and logged to /tmp/ottest/report; a step that fails does not stop the others.
set -uo pipefail
OT=${OT:-/opt/opentoonz}; W=/tmp/ottest; HERE=$(cd "$(dirname "$0")" && pwd)
mkdir -p $W/{drawings,scene,out-script,out-tcomposer,out-fx,report}
REP=$W/report/report.md; : > $REP
log(){ echo "$*" | tee -a $REP; }
step(){ local name=$1; shift; local t0=$(date +%s); log ""; log "### $name"; log '```'; timeout 240 "$@" > $W/report/$name.log 2>&1; local rc=$?; tail -40 $W/report/$name.log | tee -a $REP; log '```'; log "exit $rc, $(( $(date +%s) - t0 )) s"; return $rc; }

# Stuff folder, as the project's Linux build notes require.
mkdir -p $HOME/.config/OpenToonz
# The full stuff folder from the release source (the installed copy lacks the menubar and room templates the app asks for).
if [ ! -d $HOME/.config/OpenToonz/stuff ]; then
  git clone -q --depth 1 --branch ${OT_REF:-v1.8.0} --filter=blob:none --sparse https://github.com/opentoonz/opentoonz.git /tmp/otstuff && (cd /tmp/otstuff && git sparse-checkout set stuff) && cp -r /tmp/otstuff/stuff $HOME/.config/OpenToonz/ \
    || cp -r $OT/share/opentoonz/stuff $HOME/.config/OpenToonz/
fi
log "menubar templates: $(find $HOME/.config/OpenToonz/stuff -iname '*menubar*' | head -3 | tr '\n' ' ')"
# OpenToonz on Linux reads its folders from SystemVar.ini; without it the profile paths are empty and start-up warns forever.
S=$HOME/.config/OpenToonz/stuff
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
mkdir -p $HOME/.config/OpenToonz/stuff/sandbox/scripts
cp "$HERE/test.toonzscript" $HOME/.config/OpenToonz/stuff/sandbox/scripts/
log "## OpenToonz render test, $(date -u +%FT%TZ)"
log "binaries: $(ls $OT/bin | tr '\n' ' ')"

# Three test drawings: a seated figure in three poses, ink on transparent, 1080x1920.
for i in 1 2 3; do
  convert -size 1080x1920 xc:none -stroke '#1c1f24' -strokewidth 9 -fill none \
    -draw "circle 540,$((700 - i*20)) 540,$((800 - i*20))" \
    -draw "line 540,$((800 - i*20)) 540,1300" -draw "line 540,1000 $((380 + i*40)),$((1180 - i*60))" \
    -draw "line 540,1000 700,1160" -draw "line 540,1300 420,1600" -draw "line 540,1300 660,1600" \
    $W/drawings/pose.000$i.png
done
log "drawings: $(ls $W/drawings | tr '\n' ' ')"

export LD_LIBRARY_PATH="$(find $OT -name "*.so*" -printf "%h\n" | sort -u | tr "\n" ":")${LD_LIBRARY_PATH:-}"
log "library dirs: $LD_LIBRARY_PATH"
export QT_QPA_PLATFORM=xcb LIBGL_ALWAYS_SOFTWARE=1
# Run the script on a display we can photograph, so a dialog that waits for a click shows up in the report.
Xvfb :99 -screen 0 1920x1080x24 >/dev/null 2>&1 & XV=$!; sleep 2; export DISPLAY=:99
t0=$(date +%s); ( $OT/bin/OpenToonz $HOME/.config/OpenToonz/stuff/sandbox/scripts/test.toonzscript > $W/report/script.log 2>&1; echo "exit $?" >> $W/report/script.log ) & OTP=$!
for i in $(seq 1 16); do sleep 15; import -window root $W/report/screen-$(printf %02d $i).png 2>/dev/null
  xdotool search --onlyvisible --name . getwindowname %@ 2>/dev/null | sed "s/^/[$((i*15))s] window: /" >> $W/report/windows.log
  for wid in $(xdotool search --onlyvisible --name "Warning" 2>/dev/null); do import -window root $W/report/dialog-$i.png 2>/dev/null; xdotool windowactivate --sync $wid key Return 2>/dev/null; echo "[$((i*15))s] pressed OK on a warning" >> $W/report/windows.log; done
  kill -0 $OTP 2>/dev/null || break; done
kill $OTP 2>/dev/null; sleep 1; pkill -f bin/OpenToonz 2>/dev/null
log ""; log "### script (display photographed every 15 s)"; log '```'; tail -40 $W/report/script.log | tee -a $REP; log '```'; log "ran $(( $(date +%s) - t0 )) s"
log "visible windows:"; sort -u $W/report/windows.log | tail -20 | tee -a $REP
ls $W/report/screen-*.png >/dev/null 2>&1 && montage $W/report/screen-*.png -tile 4x -geometry 480x270+4+4 $W/report/screens.jpg
log "script frames: $(ls $W/out-script 2>/dev/null | wc -l)"
log "scene saved: $(ls -la $W/scene 2>/dev/null | tail -n +2 | tr '\n' ' ')"

if [ -f $W/scene/test.tnz ]; then
  sed -e "s/16 9 $/9 16 /" -e "s/1920 1080 $/1080 1920 /" $W/scene/test.tnz > $W/scene/test-v.tnz
  step tcomposer xvfb-run -a -s "-screen 0 1920x1080x24" $OT/bin/tcomposer $W/scene/test-v.tnz -o $W/out-tcomposer/frame..png
  log "tcomposer frames: $(ls $W/out-tcomposer 2>/dev/null | wc -l)"
  step tcomposer-offscreen env QT_QPA_PLATFORM=offscreen $OT/bin/tcomposer $W/scene/test-v.tnz -o $W/out-tcomposer/off..png
  log "tcomposer offscreen frames: $(ls $W/out-tcomposer/off* 2>/dev/null | wc -l)"
  python3 "$HERE/add-blur.py" $W/scene/test.tnz $W/scene/test-blur.tnz > $W/report/add-blur.log 2>&1 && \
    step tcomposer-blur xvfb-run -a -s "-screen 0 1920x1080x24" $OT/bin/tcomposer $W/scene/test-blur.tnz -o $W/out-fx/frame..png
  log "blur frames: $(ls $W/out-fx 2>/dev/null | wc -l)"
fi
exit 0
