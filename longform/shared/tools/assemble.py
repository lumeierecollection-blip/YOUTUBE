#!/usr/bin/env python3
"""Join chunk mp4s (in order, no re-encode) and mux the master audio.  assemble.py JOB.json TIMING.json CHUNK_DIR MIX.wav OUT.mp4"""
import json
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import common as C  # noqa: E402
from render import concat  # noqa: E402


def main(jobf, timingf, cdir, mixf, out):
    job = C.load_job(jobf)
    timing = json.loads(pathlib.Path(timingf).read_text(encoding="utf-8"))
    reps = sorted((json.loads(p.read_text()) | {"file": p.with_suffix(".mp4")} for p in pathlib.Path(cdir).rglob("chunk-*.json")), key=lambda r: r["start"])
    total, at = C.total_frames(job, timing), 0
    for r in reps:
        if r["start"] != at:
            raise SystemExit(f"missing frames {at}..{r['start']}: re-run the failed chunk jobs")
        at = r["end"]
    if at != total:
        raise SystemExit(f"missing frames {at}..{total}")
    sigs = set()
    for r in reps:
        v = C.probe(r["file"])["streams"][0]
        sigs.add((v["codec_name"], v["width"], v["height"], v["r_frame_rate"], v["pix_fmt"]))
    if len(sigs) != 1:
        raise SystemExit(f"chunks differ in format: {sigs}")
    silent = pathlib.Path(out).with_suffix(".silent.mp4")
    concat([r["file"] for r in reps], silent)
    C.run(["ffmpeg", "-v", "error", "-y", "-i", str(silent), "-i", str(mixf), "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "256k",
           "-ar", "48000", "-movflags", "+faststart", "-t", f"{total / job['fps']:.3f}", str(out)])
    silent.unlink()
    frames = sum(r["frames"] for r in reps)
    secs = sum(r["seconds"] for r in reps)
    pathlib.Path(out).with_name("render-report.json").write_text(json.dumps(
        {"frames": frames, "chunks": len(reps), "render_seconds_total": round(secs, 1), "fps_per_job": round(frames / max(secs, .1), 2)}, indent=1))


if __name__ == "__main__":
    main(*sys.argv[1:6])
