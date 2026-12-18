#!/usr/bin/env python3
"""Independent technical QC gates for a finished video file.

Uses only ffprobe and ffmpeg. It never edits the video. Exit code 0 = all gates
pass, 1 = at least one critical failure. The JSON report lists every gate with
its measured value, so a rejection can be sent back to the responsible stage.

Usage: technical_gates.py VIDEO --format shorts|long [--report out.json]
"""
import argparse, os, json, re, subprocess, sys

LIMITS = {
    "shorts": {"max_s": 35.0, "min_s": 15.0, "aspect": (9, 16), "min_h": 1920},
    "long": {"max_s": 3600.0, "min_s": 180.0, "aspect": (16, 9), "min_h": 1080},
}
LUFS_TARGET = -18.0
LUFS_MIN, LUFS_MAX = -20.0, -17.0
TRUE_PEAK_MAX = -1.0
MAX_FREEZE_S = 2.5
MAX_BLACK_S = 0.5


def run(cmd):
    return subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace")


def probe(path):
    r = run(["ffprobe", "-v", "error", "-print_format", "json", "-show_format", "-show_streams", path])
    if r.returncode != 0:
        raise SystemExit(f"ffprobe failed: {r.stderr.strip()[:200]}")
    return json.loads(r.stdout)


def loudness(path):
    r = run(["ffmpeg", "-nostats", "-i", path, "-vn", "-af", "ebur128=peak=true", "-f", "null", "-"])
    txt = r.stderr
    i = txt.rfind("Summary:")
    tail = txt[i:] if i >= 0 else ""
    lufs = re.search(r"I:\s+(-?[\d.]+) LUFS", tail)
    tp = re.search(r"Peak:\s+(-?[\d.]+) dBFS", tail)
    return (float(lufs.group(1)) if lufs else None, float(tp.group(1)) if tp else None)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("video")
    ap.add_argument("--format", choices=LIMITS, required=True)
    ap.add_argument("--report")
    a = ap.parse_args()
    lim = LIMITS[a.format]
    info = probe(a.video)
    v = next((s for s in info["streams"] if s["codec_type"] == "video"), None)
    au = next((s for s in info["streams"] if s["codec_type"] == "audio"), None)
    gates = []

    def gate(name, ok, value, rule, critical=True):
        gates.append({"gate": name, "pass": bool(ok), "value": value, "rule": rule, "critical": critical})

    dur = float(info["format"]["duration"])
    gate("duration", lim["min_s"] <= dur <= lim["max_s"], round(dur, 2), f"{lim['min_s']}..{lim['max_s']} s")
    if v:
        w, h = int(v["width"]), int(v["height"])
        exact = w * lim["aspect"][1] == h * lim["aspect"][0]
        gate("resolution", exact and h >= lim["min_h"],
             f"{w}x{h}", f"{lim['aspect'][0]}:{lim['aspect'][1]}, height >= {lim['min_h']}")
        num, den = v.get("avg_frame_rate", "0/1").split("/")
        fps = float(num) / float(den) if float(den) else 0
        gate("frame_rate", 24 <= fps <= 60, round(fps, 2), "24..60 fps")
        gate("video_codec", v.get("codec_name") in ("h264", "hevc"), v.get("codec_name"), "h264 or hevc")
        gate("pixel_format", v.get("pix_fmt") == "yuv420p", v.get("pix_fmt"), "yuv420p (platform-safe)", critical=False)
    else:
        gate("video_stream", False, None, "one video stream required")
    if au:
        lufs, tp = loudness(a.video)
        gate("loudness", lufs is not None and LUFS_MIN <= lufs <= LUFS_MAX, lufs, f"target {LUFS_TARGET} LUFS, pass {LUFS_MIN}..{LUFS_MAX}")
        gate("true_peak", tp is not None and tp <= TRUE_PEAK_MAX, tp, f"<= {TRUE_PEAK_MAX} dBFS")
        r = run(["ffmpeg", "-nostats", "-i", a.video, "-vn", "-af", "silencedetect=n=-45dB:d=2", "-f", "null", "-"])
        longest = max([float(x) for x in re.findall(r"silence_duration: ([\d.]+)", r.stderr)] or [0.0])
        gate("silence_gap", longest <= 2.0, round(longest, 2), "no silent gap over 2 s", critical=False)
    else:
        gate("audio_stream", False, None, "audio required")
    rb = run(["ffmpeg", "-nostats", "-i", a.video, "-an", "-vf", f"blackdetect=d={MAX_BLACK_S}:pic_th=0.98", "-f", "null", "-"])
    black = [float(x) for x in re.findall(r"black_duration:([\d.]+)", rb.stderr)]
    gate("black_frames", not black, black, f"no black segment >= {MAX_BLACK_S} s")
    rf = run(["ffmpeg", "-nostats", "-i", a.video, "-an", "-vf", f"freezedetect=n=-60dB:d={MAX_FREEZE_S}", "-f", "null", "-"])
    frozen = [float(x) for x in re.findall(r"freeze_duration: ([\d.]+)", rf.stderr)]
    gate("frozen_frames", not frozen, frozen, f"no frozen segment >= {MAX_FREEZE_S} s")

    failed = [g for g in gates if not g["pass"] and g["critical"]]
    human = os.path.join(os.path.dirname(os.path.abspath(a.video)), "human-audio-review.json")
    report = {"video": a.video, "format": a.format, "pass": not failed, "critical_failures": [g["gate"] for g in failed], "gates": gates,
              "audio_subjective": "HUMAN_REVIEW_FILE_PRESENT" if os.path.exists(human) else "UNVERIFIED",
              "note": "Technical gates only. Loudness here is a number, not audio quality. Subjective audio needs a human listening review."}
    out = json.dumps(report, indent=1)
    if a.report:
        open(a.report, "w", encoding="utf-8").write(out)
    print(out)
    sys.exit(0 if not failed else 1)


if __name__ == "__main__":
    main()
