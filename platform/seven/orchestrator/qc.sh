#!/usr/bin/env bash
# Technical QC and contact sheet for one rendered video (route-independent).
#   qc.sh <video.mp4> <short|long> <out-dir> <visual_clean_blocking true|false> <report.json>
# Blocking: qc/technical_gates.py critical gates (duration, resolution, fps, codec, loudness -20..-17 LUFS, true peak, black and
# frozen frames) and a contact sheet that exists. visual_clean.py (edges, OCR safe area, blackdetect) is recorded, and blocks
# only where channels.json says visual_clean_blocking (the approved HP-S3b final has a 1 px map-label safe-area hit, so it is
# advisory by default). Subjective audio stays UNVERIFIED until the owner listens.
set -uo pipefail
V="$1"; FMT="$2"; OUT="$3"; VBLOCK="$4"; REP="$5"
ROOT=$(git rev-parse --show-toplevel); mkdir -p "$OUT" "$(dirname "$REP")"
G=$([ "$FMT" = long ] && echo long || echo shorts)
python "$ROOT/qc/technical_gates.py" "$V" --format "$G" --report "$OUT/gates.json" >/dev/null; tg=$?
python "$ROOT/tools/visual-qc/visual_clean.py" "$V" --report "$OUT/visual-clean.json" >/dev/null; vc=$?
dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$V")
if [ "$G" = shorts ]; then SC="scale=216:-2,tile=9x2"; else SC="scale=320:-2,tile=6x3"; fi
ffmpeg -v error -y -i "$V" -vf "fps=18/${dur},${SC}" -frames:v 1 "$OUT/sheet.jpg"; [ -s "$OUT/sheet.jpg" ]; cs=$?
pass=true; reasons=()
[ $tg -eq 0 ] || { pass=false; reasons+=("technical gates failed: $(jq -r '.critical_failures|join(", ")' "$OUT/gates.json" 2>/dev/null || echo 'no report')"); }
[ $cs -eq 0 ] || { pass=false; reasons+=("contact sheet not made"); }
if [ $vc -ne 0 ] && [ "$VBLOCK" = true ]; then pass=false; reasons+=("visual cleanliness failed (blocking for this channel)"); fi
jq -n --argjson pass $pass --arg dur "$dur" --argjson tg "$(cat "$OUT/gates.json" 2>/dev/null || echo null)" \
  --argjson vc "$(cat "$OUT/visual-clean.json" 2>/dev/null || echo null)" --arg vblock "$VBLOCK" --arg reasons "$(IFS='; '; echo "${reasons[*]:-}")" \
  '{stage:"qc", pass:$pass, reason:(if $reasons=="" then null else $reasons end), duration_s:($dur|tonumber),
    technical:{pass:($tg.pass // false), critical_failures:($tg.critical_failures // ["no report"]),
               gates:(($tg.gates // [])|map({gate, pass, value}))},
    visual_clean:{pass:($vc.pass // false), blocking:($vblock=="true"), checks:(($vc.checks // {})|map_values(.pass))},
    contact_sheet:"sheet.jpg (inside the sealed bundle)", audio_subjective:"UNVERIFIED until the owner listens"}' > "$REP"
cat "$REP"; [ "$pass" = true ]
