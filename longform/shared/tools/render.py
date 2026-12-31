#!/usr/bin/env python3
"""Render one chunk of frames [start, end) to a silent H.264 mp4, and report the measured frames per second.

    python render.py JOB.json TIMING.json --start 0 --end 1500 --out chunk.mp4 [--workers N]

job.engine:
  {"type":"html","page":"scene/index.html","workers":2}   headless Chromium; the page defines window.LF_PAGE = {ready, seek(frame)}
  {"type":"remotion","entry":"repo:src/.../index.js","composition":"Id","concurrency":4}
  {"type":"cmd","command":"python {jobdir}/scene.py {start} {end} {out}"}   placeholders: start end out fps width height timing jobdir repo shared
Every engine must be a pure function of the frame number so chunks join and resume."""
import argparse
import base64
import functools
import http.server
import json
import multiprocessing as mp
import os
import pathlib
import socketserver
import subprocess
import sys
import tempfile
import threading
import time

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import common as C  # noqa: E402

ENC = ["-c:v", "libx264", "-preset", "veryfast", "-crf", "18", "-pix_fmt", "yuv420p", "-profile:v", "high", "-video_track_timescale", "90000"]


def serve():
    """Serve the job repo at / and the tools' longform/shared at /_lfshared/."""
    class H(http.server.SimpleHTTPRequestHandler):
        def translate_path(self, p):
            if p.startswith("/_lfshared/"):
                return str(C.SHARED / p[len("/_lfshared/"):].split("?")[0])
            return super().translate_path(p)

        def log_message(self, *a):
            pass

    class S(socketserver.ThreadingMixIn, socketserver.TCPServer):
        daemon_threads = True

    s = S(("127.0.0.1", 0), functools.partial(H, directory=str(C.REPO)))
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return s.server_address[1]


def lf_data(job, timing):
    return {"fps": job["fps"], "width": job["width"], "height": job["height"], "frames": C.total_frames(job, timing),
            "timing": timing, "data": job.get("data", {})}


def html_range(args):
    jobf, timingf, start, end, out = args
    from playwright.sync_api import sync_playwright
    job = C.load_job(jobf)
    timing = json.loads(pathlib.Path(timingf).read_text(encoding="utf-8"))
    port = serve()
    page_rel = C.path(job, job["engine"]["page"]).resolve().relative_to(C.REPO).as_posix()
    W, H = job["width"], job["height"]
    with sync_playwright() as p:
        b = p.chromium.launch(args=["--use-angle=swiftshader", "--use-gl=angle", "--enable-webgl", "--ignore-gpu-blocklist", "--enable-unsafe-swiftshader",
                                    "--font-render-hinting=none", "--force-color-profile=srgb", "--hide-scrollbars"])
        pg = b.new_page(viewport={"width": W, "height": H}, device_scale_factor=1)
        errors = []
        pg.on("pageerror", lambda e: errors.append(str(e)))
        pg.on("console", lambda m: m.type == "error" and errors.append(m.text))
        pg.add_init_script(f"window.LF_DATA = {json.dumps(lf_data(job, timing))};")
        pg.goto(f"http://127.0.0.1:{port}/{page_rel}", wait_until="load")
        try:
            pg.wait_for_function("window.LF_PAGE && window.LF_PAGE.ready", timeout=120000)
            pg.evaluate("async () => { await window.LF_PAGE.ready; await document.fonts.ready; }")
        except Exception as e:
            raise SystemExit(f"page did not become ready: {e}; page errors: {errors[:5]}")
        cdp = pg.context.new_cdp_session(pg)
        ff = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "image2pipe", "-framerate", str(job["fps"]), "-c:v", "mjpeg", "-i", "-",
                               "-vf", "scale=in_range=full:out_range=tv:out_color_matrix=bt709", *ENC, str(out)], stdin=subprocess.PIPE)
        import time
        t_seek = t_shot = 0.0
        print(f"render: frames {start}-{end} begin", flush=True)
        for f in range(start, end):
            t0 = time.time()
            pg.evaluate("async f => { await window.LF_PAGE.seek(f); }", f)
            t1 = time.time()
            shot = cdp.send("Page.captureScreenshot", {"format": "jpeg", "quality": 94, "optimizeForSpeed": True})
            ff.stdin.write(base64.b64decode(shot["data"]))
            t_seek += t1 - t0
            t_shot += time.time() - t1
            n = f - start + 1
            if n in (1, 5) or n % 30 == 0:
                print(f"render: {n}/{end - start} frames, draw {t_seek / n:.2f} s, capture {t_shot / n:.2f} s per frame", flush=True)
            if errors:
                print(f"page error at frame {f}: {errors[:5]}", flush=True)
                ff.kill()
                os._exit(1)
            if n == 30 and (t_seek + t_shot) / n > 1.5:
                raise SystemExit(f"too slow to finish: draw {t_seek / n:.2f} s + capture {t_shot / n:.2f} s per frame")
        ff.stdin.close()
        if ff.wait():
            raise SystemExit("ffmpeg failed")
        b.close()


def concat(parts, out):
    with tempfile.NamedTemporaryFile("w", suffix=".txt", delete=False) as f:
        f.writelines(f"file '{pathlib.Path(p).resolve().as_posix()}'\n" for p in parts)
    C.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", f.name, "-c", "copy", str(out)])
    os.unlink(f.name)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("job")
    ap.add_argument("timing")
    ap.add_argument("--start", type=int, required=True)
    ap.add_argument("--end", type=int, required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--workers", type=int)
    a = ap.parse_args()
    job = C.load_job(a.job)
    eng = job["engine"]
    out = pathlib.Path(a.out).resolve()
    out.parent.mkdir(parents=True, exist_ok=True)
    t0, n = time.time(), a.end - a.start
    if eng["type"] == "html":
        w = max(1, min(a.workers or eng.get("workers", 2), n))
        cuts = [a.start + n * i // w for i in range(w + 1)]
        parts = [str(out.with_name(f"{out.stem}.part{i}.mp4")) for i in range(w)]
        tasks = [(a.job, a.timing, cuts[i], cuts[i + 1], parts[i]) for i in range(w)]
        with mp.get_context("spawn").Pool(w) as pool:
            pool.map(html_range, tasks)
        concat(parts, out)
        for p in parts:
            os.unlink(p)
    elif eng["type"] == "remotion":
        timing = json.loads(pathlib.Path(a.timing).read_text(encoding="utf-8"))
        with tempfile.NamedTemporaryFile("w", suffix=".json", delete=False) as f:
            json.dump(lf_data(job, timing), f)
        C.run(["npx", "remotion", "render", str(C.path(job, eng["entry"])), eng["composition"], str(out), f"--frames={a.start}-{a.end - 1}",
               "--muted", "--codec=h264", "--crf=18", "--pixel-format=yuv420p", f"--concurrency={eng.get('concurrency', 4)}", f"--props={f.name}"], cwd=C.REPO)
    elif eng["type"] == "cmd":
        cmd = eng["command"].format(start=a.start, end=a.end, out=out, fps=job["fps"], width=job["width"], height=job["height"],
                                    timing=pathlib.Path(a.timing).resolve(), jobdir=job["_dir"], repo=C.REPO, shared=C.SHARED)
        C.run(cmd, shell=True, cwd=C.REPO)
    else:
        raise SystemExit(f"unknown engine {eng['type']}")
    secs = time.time() - t0
    got = int(subprocess.check_output(["ffprobe", "-v", "error", "-select_streams", "v:0", "-count_packets", "-show_entries", "stream=nb_read_packets", "-of", "csv=p=0", str(out)]).split()[0].strip(b","))
    if got != n:
        raise SystemExit(f"chunk has {got} frames, expected {n}")
    rep = {"start": a.start, "end": a.end, "frames": n, "seconds": round(secs, 1), "fps_measured": round(n / secs, 2), "engine": eng["type"]}
    out.with_suffix(".json").write_text(json.dumps(rep))
    print(f"render: {n} frames in {secs:.1f} s = {n / secs:.2f} frames/s")


if __name__ == "__main__":
    main()
