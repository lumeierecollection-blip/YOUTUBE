#!/usr/bin/env python3
"""Technical QC for GM-S1: duration, format, loudness, true peak, black/freeze/silence detection, safe areas,
contact sheet and review frames. usage: qc.py <final.mp4> <outdir> <timeline.json> <capture.json>"""
import json, os, re, subprocess, sys

V, OUT, TL, CAP = sys.argv[1:5]
T = json.load(open(TL)); C = json.load(open(CAP))
run = lambda *a: subprocess.run(a, capture_output=True, text=True)
pr = json.loads(run("ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", V).stdout)
vs = next(s for s in pr["streams"] if s["codec_type"] == "video")
aud = [s for s in pr["streams"] if s["codec_type"] == "audio"]
dur = float(pr["format"]["duration"])
num, den = map(int, vs["r_frame_rate"].split("/"))
ln = run("ffmpeg", "-hide_banner", "-i", V, "-af", "loudnorm=I=-18:TP=-1.5:print_format=json", "-f", "null", "-").stderr
L = json.loads(ln[ln.rindex("{"):ln.rindex("}") + 1])
eb = run("ffmpeg", "-hide_banner", "-nostats", "-i", V, "-af", "ebur128=peak=true", "-f", "null", "-").stderr
I = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", eb)[-1]); TP = float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", eb)[-1])
bl = run("ffmpeg", "-hide_banner", "-i", V, "-vf", "blackdetect=d=0.1:pix_th=0.10", "-an", "-f", "null", "-").stderr
fr = run("ffmpeg", "-hide_banner", "-i", V, "-vf", "freezedetect=n=-60dB:d=1.0", "-an", "-f", "null", "-").stderr
si = run("ffmpeg", "-hide_banner", "-i", V, "-af", "silencedetect=n=-45dB:d=0.7", "-vn", "-f", "null", "-").stderr
black = re.findall(r"black_start:([\d.]+) black_end:([\d.]+)", bl)
freeze = re.findall(r"freeze_start: ([\d.]+)", fr)
silence = [(float(a), float(b)) for a, b in re.findall(r"silence_start: ([\d.]+).*?\n.*?silence_end: ([\d.]+)", si)]
inner_sil = [s for s in silence if s[0] > 0.3 and s[1] < dur - 0.3]
checks = {
    "duration_35_to_45s": 35.0 <= dur <= 45.0,
    "resolution_1080x1920": (vs["width"], vs["height"]) == (1080, 1920),
    "fps_30": abs(num / den - 30) < 0.01,
    "has_audio": bool(aud),
    "loudness_-20_to_-17_LUFS": -20 <= I <= -17,
    "true_peak_le_-1_dBTP": float(L["input_tp"]) <= -1.0,
    "no_black_frames": not black,
    "no_freeze_over_1s": not freeze,
    "no_inner_silence_over_0.7s": not inner_sil,
    "text_in_safe_area": not C["text_issues"],
    "thumbnail_text_inside": not C["thumbnail_text_issues"],
    "no_page_errors": not C["page_errors"],
}
os.makedirs(os.path.join(OUT, "frames"), exist_ok=True)
S = T["sentences"]; shots = []
for i, s in enumerate(S):
    a = 0 if i == 0 else s["start"]; b = T["total"] if i == len(S) - 1 else S[i + 1]["start"]
    for frac, tag in ((0.5, "a"), (0.92, "b")):
        t = a + (b - a) * frac; f = os.path.join(OUT, "frames", f"{s['id']}{tag}.jpg")
        run("ffmpeg", "-y", "-v", "error", "-ss", f"{t:.3f}", "-i", V, "-frames:v", "1", "-q:v", "2", f); shots.append(f)
lst = os.path.join(OUT, "frames", "list.txt"); open(lst, "w").write("".join(f"file '{os.path.abspath(f)}'\nduration 1\n" for f in shots))
run("ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", lst, "-vf", "scale=270:480,tile=8x2:padding=6:color=white", "-frames:v", "1", "-q:v", "2", os.path.join(OUT, "contact-sheet.jpg"))
q = {
    "file": os.path.basename(V), "duration_s": round(dur, 3), "resolution": f"{vs['width']}x{vs['height']}", "fps": round(num / den, 3),
    "video_codec": vs["codec_name"], "audio_codec": aud[0]["codec_name"] if aud else None,
    "integrated_lufs_ebur128": I, "true_peak_dbtp_ebur128": TP, "loudnorm_measure": {k: L[k] for k in ("input_i", "input_tp", "input_lra")},
    "black_segments": black, "freeze_starts": freeze, "silences_over_0.7s": silence,
    "safe_area_rule": C["safe_area"], "text_issues": C["text_issues"][:40], "text_issue_count": len(C["text_issues"]),
    "thumbnail_text_issues": C["thumbnail_text_issues"], "checks": checks, "pass": all(checks.values()),
    "note": "Technical pass does not mean the audio sounds good: audio review is UNVERIFIED until the owner listens.",
}
json.dump(q, open(os.path.join(OUT, "technical-qc.json"), "w"), indent=1)
print(json.dumps({"pass": q["pass"], "duration": q["duration_s"], "I": I, "TP": L["input_tp"], "failed": [k for k, v in checks.items() if not v]}))
