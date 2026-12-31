#!/usr/bin/env python3
"""Technical QA of a finished long-form MP4. Runs the repo's qc/technical_gates.py and adds format, frame count, black/freeze,
loudness, static/slideshow detection and contact sheets.

    python qa.py VIDEO.mp4 OUT_DIR [--job JOB.json --timing TIMING.json] [--test]

--test drops the 180 s minimum (short test renders). Exit 1 on a critical failure. This is technical QA only: it does not judge
the creative work and nothing has been listened to."""
import argparse
import json
import pathlib
import re
import subprocess
import sys

import numpy as np

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import common as C  # noqa: E402

W, H, RATE = 160, 90, 2.0


def ff(args):
    return subprocess.run(["ffmpeg", "-hide_banner", "-nostats", *args], capture_output=True, text=True, errors="replace").stderr


def motion(video):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", video, "-vf", f"fps={RATE},scale={W}:{H},format=gray", "-f", "rawvideo", "-"], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.uint8).reshape(-1, H, W).astype(np.float32)
    d = np.abs(np.diff(x, axis=0))
    mean, moved = d.mean((1, 2)), (d > 6).mean((1, 2))
    static = (mean < 0.6) & (moved < 0.01)            # under 1 % of pixels changed in half a second
    cuts = np.where((mean > 25) & (moved > 0.5))[0]
    longest = cur = start = best_at = 0
    for i, s in enumerate(static):
        start = i if s and not cur else start
        cur = cur + 1 if s else 0
        if cur > longest:
            longest, best_at = cur, start
    # held image: between two cuts, most sampled intervals barely change -> a slide
    edges = [0, *cuts.tolist(), len(mean)]
    slides = sum((b - a) / RATE for a, b in zip(edges, edges[1:]) if b - a >= 8 and np.median(moved[a + 1:b]) < 0.03)
    dur = len(x) / RATE
    return {"static_fraction": round(float(static.mean()), 3), "longest_static_s": round(longest / RATE, 1), "longest_static_at_s": round(best_at / RATE, 1),
            "hard_cuts": int(len(cuts)), "held_image_fraction": round(slides / dur, 3)}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("video")
    ap.add_argument("out")
    ap.add_argument("--job")
    ap.add_argument("--timing")
    ap.add_argument("--test", action="store_true")
    a = ap.parse_args()
    out = pathlib.Path(a.out)
    out.mkdir(parents=True, exist_ok=True)
    gates = []

    def gate(name, ok, value, rule, critical=True):
        gates.append({"gate": name, "pass": bool(ok), "value": value, "rule": rule, "critical": critical})

    info = C.probe(a.video)
    v = next((s for s in info["streams"] if s["codec_type"] == "video"), None)
    au = next((s for s in info["streams"] if s["codec_type"] == "audio"), None)
    dur = float(info["format"]["duration"])
    gate("streams", v and au, {"video": v and v["codec_name"], "audio": au and au["codec_name"]}, "video and audio present")
    gate("size", (v["width"] >= 1280 and abs(v["width"] / v["height"] - 16 / 9) < .01) or (a.test and v["width"] == 1080 and v["height"] == 1920), f"{v['width']}x{v['height']}", "16:9, at least 1280x720")
    gate("duration", a.test or 480 <= dur <= 1500, round(dur, 2), "8..25 min")
    if a.job and a.timing:
        job = C.load_job(a.job)
        t = json.loads(pathlib.Path(a.timing).read_text(encoding="utf-8"))
        want = C.total_frames(job, t) / job["fps"]
        gate("duration_matches_timeline", abs(dur - want) < 0.2, round(dur - want, 3), "within 0.2 s of the narration timeline")
    e = ff(["-i", a.video, "-vf", "blackdetect=d=0.5:pix_th=0.04:pic_th=0.98,freezedetect=n=-60dB:d=2.5", "-an", "-f", "null", "-"])
    black = [(float(s), float(d)) for s, d in re.findall(r"black_start:([\d.]+).*?black_duration:([\d.]+)", e)]
    freeze = list(zip(map(float, re.findall(r"freeze_start: ([\d.]+)", e)), map(float, re.findall(r"freeze_duration: ([\d.]+)", e))))
    gate("black", not black, black[:10], "no black segment >= 0.5 s")
    gate("freeze", not freeze, freeze[:10], "no frozen segment >= 2.5 s")
    l = ff(["-i", a.video, "-vn", "-af", "ebur128=peak=true", "-f", "null", "-"])
    tail = l[l.rfind("Summary:"):]
    lufs = float((re.search(r"I:\s+(-?[\d.]+) LUFS", tail) or [0, -99])[1])
    tp = float((re.search(r"Peak:\s+(-?[\d.]+) dBFS", tail) or [0, -99])[1])
    gate("loudness", -18.6 <= lufs <= -15.4, lufs, "-18..-16 LUFS integrated (0.6 LU tolerance)")
    gate("true_peak", tp <= -1.0, tp, "<= -1 dBTP")
    m = motion(a.video)
    gate("static_time", m["static_fraction"] <= 0.30, m["static_fraction"], "at most 30 % of half-second intervals near-static")
    gate("longest_static", m["longest_static_s"] <= 6, f"{m['longest_static_s']} s at {m['longest_static_at_s']} s", "no near-static run over 6 s")
    gate("slideshow", m["held_image_fraction"] <= 0.25, m["held_image_fraction"], "at most 25 % of runtime held as a still between cuts")
    # contact sheets: 5x5, one frame every `step` seconds
    step = max(dur / 100, 1.0)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", a.video, "-vf",
                    f"fps=1/{step:.3f},scale=384:216,drawtext=text='%{{pts\\:hms}}':x=6:y=6:fontsize=16:fontcolor=white:box=1:boxcolor=black@0.6,tile=5x5:padding=4",
                    "-q:v", "4", str(out / "contact-%02d.jpg")], check=True)
    g = subprocess.run([sys.executable, str(C.TOOLS_REPO / "qc" / "technical_gates.py"), a.video, "--format", "long", "--report", str(out / "repo-gates.json")],
                       capture_output=True, text=True)
    repo = json.loads((out / "repo-gates.json").read_text()) if (out / "repo-gates.json").exists() else {"error": g.stderr[-500:]}
    ok = all(x["pass"] for x in gates if x["critical"])
    rep = {"video": pathlib.Path(a.video).name, "pass": ok, "gates": gates, "motion": m, "repo_technical_gates": repo, "audio_listened": False}
    (out / "qa.json").write_text(json.dumps(rep, indent=1), encoding="utf-8")
    for x in gates:
        print(("PASS " if x["pass"] else "FAIL ") + f"{x['gate']}: {x['value']}  ({x['rule']})")
    sys.exit(0 if ok else 1)


if __name__ == "__main__":
    main()
