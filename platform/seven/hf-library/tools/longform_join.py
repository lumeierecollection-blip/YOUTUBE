#!/usr/bin/env python3
"""Issue #56: join the chapter files of a chunked long-form into one film and judge the whole.

Usage: longform_join.py LONGFORM.json CHAPTER_DIR OUT_DIR
CHAPTER_DIR holds <plan-id>/film.mp4 and <plan-id>/hf-plan.json for every chapter named in LONGFORM.json (in order).
Writes OUT_DIR/<id>.mp4 (video streams copied, audio re-encoded once so the joins are gapless), levels.json, qc-joined.json,
chapters.json (start/end of each chapter in the film), contact-<n>.jpg (2 fps per chapter), keyframes/ (full-resolution frame at
every scene boundary and at each scene's midpoint). Free tools only (ffmpeg). Never uploads anything.
"""
import json, pathlib, re, subprocess, sys


def run(a, **k):
    return subprocess.run(a, capture_output=True, text=True, **k)


def dur(p):
    return float(run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(p)]).stdout.strip())


def loud(p):
    e = run(["ffmpeg", "-nostats", "-i", str(p), "-vn", "-af", "ebur128=peak=true", "-f", "null", "-"]).stderr
    I = re.findall(r"I:\s+(-?[\d.]+) LUFS", e); TP = re.findall(r"Peak:\s+(-?[\d.]+) dBFS", e); LRA = re.findall(r"LRA:\s+([\d.]+) LU", e)
    return (float(I[-1]) if I else None, float(TP[-1]) if TP else None, float(LRA[-1]) if LRA else None)


def main(cfg, cdir, out):
    L = json.loads(pathlib.Path(cfg).read_text()); cdir, out = pathlib.Path(cdir), pathlib.Path(out); out.mkdir(parents=True, exist_ok=True)
    files, chapters, t = [], [], 0.0
    for i, pid in enumerate(L["chapters"]):
        f = cdir / pid / "film.mp4"
        if not f.is_file():
            raise SystemExit(f"chapter {pid} has no film.mp4 (did its render fail?)")
        d = dur(f); hp = json.loads((cdir / pid / "hf-plan.json").read_text())
        chapters.append({"n": i + 1, "plan": pid, "start": round(t, 3), "end": round(t + d, 3), "scenes": hp.get("scenes", [])})
        files.append(f); t += d
    lst = out / "concat.txt"; lst.write_text("".join(f"file '{f.resolve()}'\n" for f in files))
    raw = out / "joined-raw.mp4"; final = out / f"{L['id']}.mp4"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(lst), "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", str(raw)], check=True)
    I, TP, LRA = loud(raw)
    # every chapter was mixed to -18 LUFS on its own; a small whole-film trim only if the join drifted (gain + true-peak limiter)
    if I is None or abs(I + 18) > 0.5 or TP is None or TP > -1.0:
        g = -18 - (I or -18)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(raw), "-c:v", "copy", "-af", f"volume={g:.2f}dB,alimiter=limit=0.82:attack=5:release=60:level=disabled",
                        "-c:a", "aac", "-b:a", "192k", str(final)], check=True); trim = round(g, 2)
    else:
        raw.rename(final); trim = 0.0
    raw.unlink(missing_ok=True)
    I2, TP2, LRA2 = loud(final); D = dur(final)
    pr = json.loads(run(["ffprobe", "-v", "error", "-print_format", "json", "-show_streams", "-show_format", str(final)]).stdout)
    v = next(s for s in pr["streams"] if s["codec_type"] == "video"); a = next((s for s in pr["streams"] if s["codec_type"] == "audio"), None)
    bl = run(["ffmpeg", "-nostats", "-i", str(final), "-vf", "blackdetect=d=0.2:pix_th=0.10", "-an", "-f", "null", "-"]).stderr
    fr = run(["ffmpeg", "-nostats", "-i", str(final), "-vf", "freezedetect=n=0.003:d=1.0", "-an", "-f", "null", "-"]).stderr
    blacks = [(float(s), float(e)) for s, e in re.findall(r"black_start:([\d.]+) black_end:([\d.]+)", bl)]
    fs = [float(x) for x in re.findall(r"freeze_start: ([\d.]+)", fr)]; fd = [float(x) for x in re.findall(r"freeze_duration: ([\d.]+)", fr)]
    freezes = [[round(s, 2), round(d, 2)] for s, d in zip(fs, fd)]
    num, den = map(int, v["r_frame_rate"].split("/"))
    G = {"dimensions": {"value": f"{v['width']}x{v['height']}", "pass": (v["width"], v["height"]) == (1920, 1080)},
         "fps": {"value": round(num / den, 3), "pass": abs(num / den - 30) < 0.01},
         "duration": {"value": round(D, 2), "pass": 360 <= D <= 900, "rule": "6-15 min (owner aim 8-12 min; formula 8-20 min)", "in_owner_aim_8_12": 480 <= D <= 720},
         "codec": {"value": f"{v['codec_name']} {v.get('pix_fmt')}", "pass": v["codec_name"] == "h264" and v.get("pix_fmt") == "yuv420p"},
         "audio_stream": {"value": f"{a['codec_name']} {a.get('sample_rate')} Hz" if a else None, "pass": a is not None},
         "loudness": {"value": I2, "pass": I2 is not None and -20 <= I2 <= -17, "rule": "-20..-17 LUFS (target -18)"},
         "true_peak": {"value": TP2, "pass": TP2 is not None and TP2 <= -1.0, "rule": "<= -1.0 dBTP"},
         "black": {"value": blacks, "pass": not any(e - s >= 0.5 for s, e in blacks), "rule": "no black >= 0.5 s"},
         "freeze": {"value": freezes, "pass": not any(d > 4.0 for _, d in freezes), "rule": "no frozen span > 4 s (long-form)"},
         "joins": {"value": [c["end"] for c in chapters[:-1]], "pass": abs(D - t) < 0.5, "rule": "joined length = sum of chapters (+-0.5 s)"}}
    (out / "levels.json").write_text(json.dumps({"I": I2, "TP": TP2, "LRA": LRA2, "before_trim": {"I": I, "TP": TP, "LRA": LRA}, "trim_db": trim}, indent=1))
    (out / "chapters.json").write_text(json.dumps(chapters, indent=1))
    # contact sheet per chapter (2 fps, 12 columns) and full-resolution key frames at scene boundaries and mid-points
    kf = out / "keyframes"; kf.mkdir(exist_ok=True)
    for c in chapters:
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(c["start"]), "-t", str(c["end"] - c["start"]), "-i", str(final), "-vf",
                        "fps=2,scale=240:-1,tile=12x" + str(int((c["end"] - c["start"]) * 2 / 12) + 1), "-frames:v", "1", "-q:v", "4", str(out / f"contact-{c['n']}.jpg")])
        for s in c["scenes"]:
            for tag, tt in (("in", s["start"] + 0.6), ("mid", (s["start"] + s["end"]) / 2), ("out", s["end"] - 0.25)):
                ts = c["start"] + max(0.0, min(tt, c["end"] - c["start"] - 0.05))
                subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{ts:.2f}", "-i", str(final), "-frames:v", "1", "-q:v", "3", str(kf / f"c{c['n']}-{s['id']}-{tag}-{ts:06.1f}s.jpg")])
    ok = all(g["pass"] for g in G.values())
    (out / "qc-joined.json").write_text(json.dumps({"pass": ok, "gates": G, "chapters": [{k: c[k] for k in ("n", "plan", "start", "end")} for c in chapters]}, indent=1))
    print(json.dumps({"pass": ok, "duration": round(D, 1), "I": I2, "TP": TP2, "failed": [k for k, g in G.items() if not g["pass"]]}))


if __name__ == "__main__":
    main(*sys.argv[1:4])
