#!/usr/bin/env python3
"""Export a 1280x720 JPG thumbnail under 2 MB.  thumbnail.py JOB.json TIMING.json VIDEO.mp4 OUT.jpg
job.thumbnail = {"page": "thumb.html"}  (a 1280x720 page; it may set window.LF_PAGE.ready)
              | {"image": "file.png"}   (cover-cropped to 16:9)
              | {"frame": "p2+1.0"}     (a frame of the film; anchor syntax)"""
import json
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import common as C  # noqa: E402


def main(jobf, timingf, video, out):
    job = C.load_job(jobf)
    th = job.get("thumbnail") or {"frame": "p1"}
    out = pathlib.Path(out)
    out.parent.mkdir(parents=True, exist_ok=True)
    src = out.with_suffix(".src.png")
    if "page" in th:
        from playwright.sync_api import sync_playwright
        from render import serve
        port = serve()
        rel = C.path(job, th["page"]).resolve().relative_to(C.REPO).as_posix()
        with sync_playwright() as p:
            b = p.chromium.launch(args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
            pg = b.new_page(viewport={"width": 1280, "height": 720})
            pg.add_init_script(f"window.LF_DATA = {json.dumps({'data': job.get('data', {})})};")
            pg.goto(f"http://127.0.0.1:{port}/{rel}", wait_until="networkidle")
            pg.evaluate("async () => { if (window.LF_PAGE) await window.LF_PAGE.ready; await document.fonts.ready; }")
            pg.screenshot(path=str(src))
            b.close()
    elif "image" in th:
        src = C.path(job, th["image"])
    else:
        t = C.anchor(th["frame"], json.loads(pathlib.Path(timingf).read_text(encoding="utf-8")))
        C.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{t:.3f}", "-i", video, "-frames:v", "1", str(src)])
    for q in (2, 4, 7, 12):
        C.run(["ffmpeg", "-v", "error", "-y", "-i", str(src), "-vf", "scale=1280:720:force_original_aspect_ratio=increase,crop=1280:720", "-q:v", str(q), str(out)])
        if out.stat().st_size < 2_000_000:
            break
    if src.name.endswith(".src.png"):
        src.unlink()
    print(f"thumbnail: {out} {out.stat().st_size} bytes")


if __name__ == "__main__":
    main(*sys.argv[1:5])
