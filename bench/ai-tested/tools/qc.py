#!/usr/bin/env python3
"""Collect the technical QC for the final AI Tested Short (issue #41; built on the issue #37 benchmark) into one JSON (stdout). Usage: qc.py OUT_DIR"""
import json, pathlib, re, sys

o = pathlib.Path(sys.argv[1])
probe = json.loads((o / "probe.json").read_text())
v = next(s for s in probe["streams"] if s.get("width"))
a = next((s for s in probe["streams"] if s.get("channels")), None)
lt = (o / "loudness.txt").read_text(errors="ignore")
summ = lt[lt.rfind("Summary:"):] if "Summary:" in lt else ""
I = re.search(r"I:\s+(-?[\d.]+) LUFS", summ); TP = re.search(r"Peak:\s+(-?[\d.]+) dBFS", summ)
black = re.findall(r"black_start:([\d.]+) black_end:([\d.]+)", (o / "black.txt").read_text(errors="ignore"))
freeze = re.findall(r"freeze_duration: ([\d.]+)", (o / "freeze.txt").read_text(errors="ignore"))
tm = (o / "time.txt").read_text(errors="ignore") if (o / "time.txt").exists() else ""
el = re.search(r"Elapsed \(wall clock\) time \(h:mm:ss or m:ss\): ([\d:.]+)", tm); rss = re.search(r"Maximum resident set size \(kbytes\): (\d+)", tm)
mem = dict(l.split() for l in (o / "mem-peak.txt").read_text().splitlines()) if (o / "mem-peak.txt").exists() else {}
vc = json.loads((o / "visual-clean.json").read_text()) if (o / "visual-clean.json").exists() else {}
dur = float(probe["format"]["duration"]); fps = eval(v["r_frame_rate"])
lufs = float(I.group(1)) if I else None; tp = float(TP.group(1)) if TP else None
res = {
    "duration_s": round(dur, 3), "duration_ok_15_35": 15.0 <= dur <= 35.0, "duration_in_aim_25_32": 25.0 <= dur <= 32.0,
    "resolution": f'{v["width"]}x{v["height"]}', "resolution_ok": (v["width"], v["height"]) == (1080, 1920),
    "fps": round(fps, 3), "codec": v["codec_name"], "pix_fmt": v.get("pix_fmt"),
    "audio": {"codec": a["codec_name"], "channels": a["channels"], "sample_rate": a["sample_rate"]} if a else None,
    "integrated_lufs": lufs, "true_peak_dbtp": tp,
    "loudness_ok": lufs is not None and -20 <= lufs <= -17 and tp is not None and tp <= -1.0,
    "black_segments": [[float(s), float(e)] for s, e in black], "freeze_segments_s": [float(f) for f in freeze],
    "visual_clean": {"pass": vc.get("pass"), **{k: c.get("pass") for k, c in vc.get("checks", {}).items()},
                     "text_outside_margin": vc.get("checks", {}).get("text_safe_area", {}).get("outside", [])[:10]},
    "render_wall_clock": el.group(1) if el else None,
    "render_max_rss_mb_largest_process": round(int(rss.group(1)) / 1024) if rss else None,
    "runner_used_memory_mb": mem,
}
print(json.dumps(res, indent=1))
