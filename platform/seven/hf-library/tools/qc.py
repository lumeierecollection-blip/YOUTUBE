#!/usr/bin/env python3
"""HF scene library technical QC (ffprobe / ffmpeg only, plus the repo's shared gates). Never edits the video.

Checks: dimensions match the plan's layout; 30 fps; duration (Shorts 15-35 s, aim 25-32); h264 yuv420p; integrated loudness
-17..-20 LUFS (target -18) and true peak <= -1 dBTP (ebur128); black segments (blackdetect d=0.2) and frozen spans (freezedetect
n=0.003 d=1.0: a span over 2.5 s fails, any span over 1.0 s is listed). Also runs qc/technical_gates.py and
tools/visual-qc/visual_clean.py and records their reports, and makes contact sheets (2 fps grid; 1 fps labelled) and one frame per scene.
Usage: qc.py VIDEO OUT_DIR --plan PLAN_DIR --hf HF_DIR      Exit 1 if a technical gate fails.
"""
import argparse, json, pathlib, re, subprocess, sys

REPO = pathlib.Path(__file__).resolve().parents[4]
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"


def run(cmd):
    return subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace")


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("video"); ap.add_argument("out"); ap.add_argument("--plan"); ap.add_argument("--hf")
    a = ap.parse_args(); out = pathlib.Path(a.out); out.mkdir(parents=True, exist_ok=True); V = a.video
    hp = json.loads((pathlib.Path(a.hf) / "hf-plan.json").read_text()) if a.hf else {}
    fmt = "long" if hp.get("layout") == "landscape" else "shorts"
    pr = json.loads(run(["ffprobe", "-v", "error", "-print_format", "json", "-show_format", "-show_streams", V]).stdout)
    (out / "probe.json").write_text(json.dumps(pr, indent=1))
    v = next(s for s in pr["streams"] if s["codec_type"] == "video"); au = next((s for s in pr["streams"] if s["codec_type"] == "audio"), None)
    dur = float(pr["format"]["duration"]); num, den = map(int, v["r_frame_rate"].split("/")); fps = num / den
    L = run(["ffmpeg", "-nostats", "-i", V, "-vn", "-af", "ebur128=peak=true", "-f", "null", "-"]).stderr
    tail = L[L.rfind("Summary:"):]; (out / "loudness.txt").write_text(tail)
    I = re.search(r"I:\s+(-?[\d.]+) LUFS", tail); TP = re.search(r"Peak:\s+(-?[\d.]+) dBFS", tail); LRA = re.search(r"LRA:\s+([\d.]+) LU", tail)
    I, TP = (float(I.group(1)) if I else None), (float(TP.group(1)) if TP else None)
    bl = run(["ffmpeg", "-nostats", "-i", V, "-vf", "blackdetect=d=0.2:pix_th=0.10", "-an", "-f", "null", "-"]).stderr
    fr = run(["ffmpeg", "-nostats", "-i", V, "-vf", "freezedetect=n=0.003:d=1.0", "-an", "-f", "null", "-"]).stderr
    (out / "black-freeze.txt").write_text(bl[-3000:] + "\n----\n" + fr[-3000:])
    blacks = [(float(s), float(e)) for s, e in re.findall(r"black_start:([\d.]+) black_end:([\d.]+)", bl)]
    fs = [float(x) for x in re.findall(r"freeze_start: ([\d.]+)", fr)]; fd = [float(x) for x in re.findall(r"freeze_duration: ([\d.]+)", fr)]
    freezes = [[round(s, 3), round(d, 3)] for s, d in zip(fs, fd + [round(dur - fs[-1], 3)] * (len(fs) - len(fd)))] if fs else []
    W, H = hp.get("w", 1080), hp.get("h", 1920)
    chapter = bool(hp.get("longform"))  # issue #56: chapter of a chunked long-form; the joined film is judged as a whole later
    lim = (20.0, 900.0) if chapter else (180.0, 3600.0) if fmt == "long" else (15.0, 35.0)
    hold = 4.0 if fmt == "long" else 2.5
    G = {
        "dimensions": {"value": f"{v['width']}x{v['height']}", "pass": (v["width"], v["height"]) == (W, H), "rule": f"{W}x{H}"},
        "fps": {"value": round(fps, 3), "pass": abs(fps - hp.get("fps", 30)) < 0.01, "rule": str(hp.get("fps", 30))},
        "duration": {"value": round(dur, 3), "pass": lim[0] <= dur <= lim[1], "rule": f"{lim[0]}..{lim[1]} s", "in_aim_25_32": 25.0 <= dur <= 32.0 if fmt == "shorts" else None},
        "codec": {"value": f"{v['codec_name']} {v.get('pix_fmt')}", "pass": v["codec_name"] == "h264" and v.get("pix_fmt") == "yuv420p", "rule": "h264 yuv420p"},
        "audio_stream": {"value": f"{au['codec_name']} {au.get('sample_rate')} Hz {au.get('channels')} ch" if au else None, "pass": au is not None, "rule": "present"},
        "loudness": {"value": I, "pass": I is not None and -20.0 <= I <= -17.0, "rule": "-20..-17 LUFS (target -18)"},
        "true_peak": {"value": TP, "pass": TP is not None and TP <= -1.0, "rule": "<= -1.0 dBTP"},
        "black": {"value": blacks, "pass": not any(e - s >= 0.5 for s, e in blacks), "rule": "no black segment >= 0.5 s (blackdetect d=0.2, pix_th 0.10)"},
        "freeze": {"value": freezes, "pass": not any(d > hold for _, d in freezes), "rule": f"no frozen span > {hold} s (freezedetect n=0.003 d=1.0); spans over 1 s listed"},
    }
    ok = all(g["pass"] for g in G.values())
    shared = run([sys.executable, str(REPO / "qc" / "technical_gates.py"), V, "--format", fmt, "--report", str(out / "gates.json")])
    vc = run([sys.executable, str(REPO / "tools" / "visual-qc" / "visual_clean.py"), V, "--report", str(out / "visual-clean.json")])
    try:
        vcj = json.loads((out / "visual-clean.json").read_text())
    except Exception:  # noqa: BLE001
        vcj = {"error": vc.stderr[-500:]}
    # contact sheets
    run(["ffmpeg", "-v", "error", "-y", "-i", V, "-vf", "fps=2,scale=160:-2,tile=8x9:padding=4:color=0x202020", "-frames:v", "1", str(out / "contact-sheet.jpg")])
    lab = f"drawtext=fontfile={FONT}:text='%{{pts\\:hms}}':x=4:y=4:fontsize=14:fontcolor=white:box=1:boxcolor=black@0.6," if pathlib.Path(FONT).exists() else ""
    run(["ffmpeg", "-v", "error", "-y", "-i", V, "-vf", f"fps=1,scale=180:-2,{lab}tile=8x5:padding=4:color=0x202020", "-frames:v", "1", str(out / "contact-sheet-1fps.jpg")])
    (out / "frames").mkdir(exist_ok=True)
    for s in hp.get("scenes", []):
        t = (s["start"] + min(s["end"], dur)) / 2
        run(["ffmpeg", "-v", "error", "-y", "-ss", f"{t:.2f}", "-i", V, "-frames:v", "1", "-q:v", "3", str(out / "frames" / f"{s['id']}-{t:.1f}.jpg")])
    rep = {"pass": ok, "format": fmt, "gates": G, "lra": float(LRA.group(1)) if LRA else None,
           "shared_technical_gates": {"exit": shared.returncode, "report": "gates.json"},
           "visual_clean": {"exit": vc.returncode, "summary": dict(pass_=vcj.get("pass"), **{k: (vcj.get("checks", {}).get(k) or {}).get("pass") for k in ("persistent_hard_edges", "text_safe_area", "black_segments")}) if isinstance(vcj, dict) else None,
                            "note": "text_safe_area counts any OCR text near the frame edge, including document text inside full-bleed filing pages (as on the approved TLC final)"}}
    (out / "qc.json").write_text(json.dumps(rep, indent=1))
    print(json.dumps({"pass": ok, **{k: (g["value"], g["pass"]) for k, g in G.items()}, "shared_gates_exit": shared.returncode, "visual_clean_exit": vc.returncode}, indent=1))
    sys.exit(0 if ok else 1)


if __name__ == "__main__":
    main()
