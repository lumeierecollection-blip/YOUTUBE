#!/usr/bin/env python3
"""Quality gate for one Gemini report: not 'the API accepted the URL' but 'the analysis is specific, timestamped, covers audio and visuals,
and its timestamps fit the video'. Exit 1 on any FAIL. Usage: validate_report.py <report.json> [known_duration_seconds]"""
import json, sys
r = json.load(open(sys.argv[1])); known = float(sys.argv[2]) if len(sys.argv) > 2 else None
f, notes = [], []
def chk(c, m): (f if not c else notes).append(("FAIL: " if not c else "ok: ") + m)
chk(r.get("status") == "OK", f"status {r.get('status')}")
a = r.get("analysis") or {}
vt, at = a.get("visual_timeline") or [], a.get("audio_timeline") or []
dur = known or (a.get("video") or {}).get("duration_seconds_perceived") or 0
chk(len(vt) >= 15, f"visual_timeline entries: {len(vt)} (>=15)")
chk(len(at) >= 8, f"audio_timeline entries: {len(at)} (>=8)")
chk(bool(dur), f"duration {dur}")
ts = [x.get(k) for x in vt + at for k in ("t_start", "t_end") if isinstance(x.get(k), (int, float))]
over = [t for t in ts if dur and t > dur + 3]
chk(not over, f"timestamps beyond video end (+3s): {len(over)}")
chk(all(isinstance(x.get("t_start"), (int, float)) and isinstance(x.get("t_end"), (int, float)) and x["t_end"] >= x["t_start"] for x in vt), "visual entries have ordered numeric t_start/t_end")
vs = [x.get("t_start", 0) for x in vt]; chk(vs == sorted(vs), "visual timeline is chronological")
if dur and vt: chk(max(x.get("t_end", 0) for x in vt) >= 0.8 * dur, f"visual timeline covers >=80% of the video (ends {max(x.get('t_end',0) for x in vt)}s of {dur}s)")
if dur and at: chk(max(x.get("t_end", 0) for x in at) >= 0.8 * dur, "audio timeline covers >=80% of the video")
quotes = [a.get("opening", {}).get("first_spoken_line", {}).get("quote"), a.get("ending", {}).get("final_spoken_line", {}).get("quote")]
chk(all(isinstance(q, str) and len(q) > 8 for q in quotes), "opening and ending spoken lines quoted")
aud_text = " ".join(str(x.get("music", "")) + str(x.get("sound_effects", "")) + str(x.get("narration_delivery", "")) for x in at)
chk(len(aud_text) > 400, "audio entries describe delivery/music/effects with substance")
generic = sum(1 for x in vt if len(str(x.get("observed", ""))) < 25)
chk(generic <= 0.1 * max(len(vt), 1), f"thin visual observations: {generic}")
u = r.get("usage") or {}; mods = {d.get("modality"): d.get("tokenCount") for d in u.get("promptTokensDetails", [])}
chk(mods.get("VIDEO", 0) > 0 and mods.get("AUDIO", 0) > 0, f"API usage shows VIDEO and AUDIO tokens ingested: {mods}")
print(json.dumps({"video_id": r.get("video_id"), "model": r.get("model"), "result": "FAIL" if f else "PASS", "failures": f, "checks": notes}, indent=1))
sys.exit(1 if f else 0)
