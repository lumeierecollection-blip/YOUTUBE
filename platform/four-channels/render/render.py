"""Draws a film from its storyboard, narration timing and fetched material.

Usage: render.py FILM_DIR FETCHED NARRATION OUT [--shard i/n | --stills]
  --stills  one frame per shot, on contact sheets, for checking before the full render
  --shard   that part of the frames, as one video segment per shot in OUT/seg
Fails on a missing shot, a start phrase the narration does not contain, or an error in the page."""
import base64
import functools
import http.server
import io
import json
import os
import re
import shutil
import subprocess
import sys
import threading

from PIL import Image, ImageDraw, ImageFont
from playwright.sync_api import sync_playwright

FILM, FETCHED, NARRATION, OUT = sys.argv[1:5]
HERE = os.path.dirname(os.path.abspath(__file__))
FPS = 24
STILLS = "--stills" in sys.argv
SHARD = tuple(map(int, sys.argv[sys.argv.index("--shard") + 1].split("/"))) if "--shard" in sys.argv else (0, 1)
os.makedirs(OUT, exist_ok=True)

board = json.load(open(f"{FILM}/storyboard.json", encoding="utf8"))["shots"]
timing = json.load(open(f"{NARRATION}/timing.json", encoding="utf8"))
sentences = {s["id"]: s for s in timing["sentences"]}
gaps = {g["before"]: g for g in timing["gaps"]}
norm = lambda w: re.sub(r"[^a-z0-9]", "", w.lower())


def start_of(i, shot):
    sid, _, phrase = shot["starts_on"].partition("@")
    if i == 0:
        return 0.0
    if phrase == "bite":  # the recorded voice that plays in the silence after this sentence
        for b in timing.get("bites", []):
            if b["after"] == sid:
                return b["start"]
    if phrase:
        words = [w for w in timing["words"] if w["sentence"] == sid]
        want = [norm(w) for w in phrase.split() if norm(w)]
        for j in range(len(words) - len(want) + 1):
            if [norm(w["text"]) for w in words[j:j + len(want)]] == want:
                return words[j]["start"]
        raise SystemExit(f"shot {shot['shot']}: '{phrase}' is not in sentence {sid}")
    if shot["kind"] == "card" and sid in gaps:
        return gaps[sid]["start"]
    return sentences[sid]["start"]


starts = [start_of(i, s) for i, s in enumerate(board)]
if any(b <= a for a, b in zip(starts, starts[1:])):
    raise SystemExit("shot starts do not increase")
edges = [round(t * FPS) for t in starts + [timing["duration"]]]
shots = [{"id": s["shot"], "frames": edges[i + 1] - edges[i], "start": starts[i], "end": (starts + [timing["duration"]])[i + 1]}
         for i, s in enumerate(board)]
json.dump(shots, open(f"{OUT}/timeline.json", "w"), indent=1)

for name, src in (("film.html", HERE), ("film.js", HERE), ("shots.js", FILM)):
    shutil.copy(f"{src}/{name}", f"{FETCHED}/{name}")


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=FETCHED))
threading.Thread(target=server.serve_forever, daemon=True).start()


def sheet(cells, n):
    out = Image.new("RGB", (640 * 4, 360 * 5), "#000000")
    for i, c in enumerate(cells):
        out.paste(c, (640 * (i % 4), 360 * (i // 4)))
    os.makedirs(f"{OUT}/sheets", exist_ok=True)
    out.save(f"{OUT}/sheets/sheet-{n:02d}.jpg", quality=86)


with sync_playwright() as p:
    browser = p.chromium.launch(args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
    page = browser.new_page(viewport={"width": 1920, "height": 1080}, device_scale_factor=1)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(f"http://127.0.0.1:{server.server_address[1]}/film.html")
    page.wait_for_function("window.ready || window.broken", timeout=300000)
    if page.evaluate("window.broken || ''") or errors:
        raise SystemExit(f"page did not start: {page.evaluate('window.broken || \"\"')} {errors}")
    missing = page.evaluate("ids => ids.filter(i => !window.SHOTS[i])", [s["id"] for s in shots])
    if missing:
        raise SystemExit(f"shots with nothing to draw: {missing}")
    page.evaluate("s => window.setTimeline && window.setTimeline(s)", shots)
    seek = lambda i, u: page.evaluate("([i, u]) => window.seek(i, u)", [i, u])

    if STILLS:
        font = ImageFont.truetype("DejaVuSans-Bold.ttf", 22) if shutil.which("fc-list") else ImageFont.load_default()
        cells, n, bad = [], 0, []
        for s in shots:
            try:
                seek(s["id"], 0.75)
                im = Image.open(io.BytesIO(page.screenshot(type="jpeg", quality=92))).resize((640, 360), Image.LANCZOS)
            except Exception as e:
                bad.append(f"{s['id']}: {str(e).splitlines()[0]}")
                im = Image.new("RGB", (640, 360), "#600000")
            d = ImageDraw.Draw(im)
            tag = f"{s['id']}  {s['end'] - s['start']:.1f}s"
            d.rectangle([0, 0, d.textlength(tag, font=font) + 12, 30], fill="#000000")
            d.text((6, 3), tag, fill="#ffff66", font=font)
            cells.append(im)
            if len(cells) == 20:
                sheet(cells, n)
                cells, n = [], n + 1
            print(tag, flush=True)
        if cells:
            sheet(cells, n)
        print("page failures:", page.evaluate("window.failures.slice(0, 20)"))
        if bad:
            raise SystemExit("shots that failed:\n" + "\n".join(bad))
    else:
        moving = set(page.evaluate("Object.keys(window.SHOTS).filter(k => window.SHOTS[k].t === 'map' || window.SHOTS[k].over)"))
        weight = [s["frames"] * (1.0 if s["id"] in moving else 0.15) for s in shots]
        total, done, mine = sum(weight), 0, []
        for i, w in enumerate(weight):
            if min(int((done + w / 2) / total * SHARD[1]), SHARD[1] - 1) == SHARD[0]:
                mine.append(i)
            done += w
        os.makedirs(f"{OUT}/seg", exist_ok=True)
        for i in mine:
            s = shots[i]
            enc = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", str(FPS), "-i", "-",
                                    "-c:v", "libx264", "-crf", "18", "-preset", "medium", "-pix_fmt", "yuv420p",
                                    f"{OUT}/seg/{i:03d}.mp4"], stdin=subprocess.PIPE)
            last, jpg, drawn = None, None, 0
            for f in range(s["frames"]):
                h = seek(s["id"], (f + 0.5) / s["frames"])
                if h != last:
                    jpg, last, drawn = page.screenshot(type="jpeg", quality=95), h, drawn + 1
                enc.stdin.write(jpg)
            enc.stdin.close()
            if enc.wait():
                raise SystemExit(f"ffmpeg failed on shot {s['id']}")
            print(s["id"], s["frames"], "frames,", drawn, "drawn", flush=True)
        failures = page.evaluate("window.failures")
        print(len(failures), "page failures", failures[:10])
        if len(failures) > 50:
            raise SystemExit("too many map tiles failed to load")
    if errors:
        raise SystemExit(f"page errors: {errors[:5]}")
    browser.close()
server.shutdown()
