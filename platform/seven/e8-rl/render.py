#!/usr/bin/env python3
"""Deterministic frame render: headless Chromium draws film/index.html at each frame time; N workers; ffmpeg encodes.
render.py FILM_DIR OUT.mp4 [--fps 30] [--workers 4] [--times a,b,c --stills DIR]"""
import sys, argparse, pathlib, subprocess, multiprocessing as mp, http.server, threading, functools, json, os, time, base64
ap = argparse.ArgumentParser(); ap.add_argument("film"); ap.add_argument("out"); ap.add_argument("--fps", type=int, default=30); ap.add_argument("--workers", type=int, default=4); ap.add_argument("--times"); ap.add_argument("--stills"); ap.add_argument("--exe"); a = ap.parse_args()
class H(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, ".js": "text/javascript", ".woff2": "font/woff2"}
    def log_message(self, *k): pass
def work(port, frames, d, q):
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=a.exe, args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--no-sandbox"]); pg = b.new_page(viewport={"width": 1080, "height": 1920}); pg.on("console", lambda m: print("page:", m.text, flush=True)); pg.on("pageerror", lambda e: print("PAGE ERROR", e, flush=True))
        pg.goto(f"http://127.0.0.1:{port}/index.html"); pg.wait_for_function("window.READY===true", timeout=180000)
        if q is not None: q.put(pg.evaluate("({dur:window.DUR,ev:window.EVENTS})"))
        for n, t in frames: pg.evaluate("t=>window.seek(t)", t); pg.screenshot(path=f"{d}/{n}.jpg", type="jpeg", quality=96, timeout=180000)
        b.close()
if __name__ == "__main__":
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(H, directory=a.film)); port = srv.server_port; threading.Thread(target=srv.serve_forever, daemon=True).start()
    q = mp.Queue(); t0 = time.time(); d = pathlib.Path(a.stills or a.out + ".frames"); d.mkdir(parents=True, exist_ok=True)
    if a.times: work(port, [(f"t{float(x):05.2f}", float(x)) for x in a.times.split(",")], d, q); print(json.dumps(q.get())); os._exit(0)
    T = json.load(open(pathlib.Path(a.film) / "words.json"))["total"]; N = round(T * a.fps); fr = [(f"{i:05d}", i / a.fps) for i in range(N)]
    ps = [mp.Process(target=work, args=(port, fr[k::a.workers], d, q)) for k in range(a.workers)]; [p.start() for p in ps]; info = q.get(); [p.join() for p in ps]; assert all(p.exitcode == 0 for p in ps)
    pathlib.Path(a.out).with_suffix(".events.json").write_text(json.dumps(info))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-framerate", str(a.fps), "-i", f"{d}/%05d.jpg", "-vf", "scale=out_range=tv:out_color_matrix=bt709,format=yuv420p", "-c:v", "libx264", "-preset", "slow", "-crf", "16", "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709", "-movflags", "+faststart", a.out], check=True); print(f"{N} frames in {time.time()-t0:.0f}s"); os._exit(0)
