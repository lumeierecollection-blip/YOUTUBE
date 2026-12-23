"""Collects what this film draws: our own files, frames of our screen recording, loudness of the sounds and the
words of the speech sample. Usage: fetch.py FILM OUT NARRATION"""
import json
import os
import shutil
import subprocess
import sys
from urllib.parse import urlparse

import numpy as np

FILM, OUT, NARRATION = sys.argv[1:4]
RESULTS = "data/four-channels/ai-tested/results"
TREE = "https://github.com/lumeierecollection-blip/YOUTUBE/tree/claude/four-channel-rebuild/" + RESULTS
assets = {k: v for k, v in json.load(open(f"{FILM}/assets.json", encoding="utf8")).items() if k != "_note"}
os.makedirs(f"{OUT}/assets", exist_ok=True)
index = {"assets": {}, "data": {}, "text": {}, "frames": {}, "env": {}, "repo": None, "files": [], "words": [], "src": {}}
local = {}

for key, entry in assets.items():
    src = entry["file"]
    ext = os.path.splitext(src)[1].lower()
    local[key] = src
    if key == "session":
        continue
    shutil.copy(src, f"{OUT}/assets/{key}{ext}")
    if ext in (".png", ".jpg"):
        index["assets"][key] = f"assets/{key}{ext}"
    if key.startswith("r-") or key == "nonet":
        index["text"][key] = open(src, encoding="utf8").read()
        if ext == ".json":
            index["data"][key] = json.loads(index["text"][key])
    if key.startswith("p-"):
        u = urlparse(entry["url"])
        where = u.netloc.removeprefix("www.") + u.path.rstrip("/")
        if len(where) > 60:
            where = u.netloc.removeprefix("www.")
        index["src"][key] = f"{where} · {entry['credit']}"
    if key.startswith("c-"):
        index["src"][key] = f"{entry['credit']} ({entry['rights']})"

for win, a, b in (("w1", 4, 10), ("w2", 95, 136), ("w3", 154, 162)):
    d = f"{OUT}/frames/{win}"
    os.makedirs(d, exist_ok=True)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-ss", str(a), "-t", str(b - a), "-i", local["session"],
                    "-vf", "fps=12,crop=1280:720:320:170,scale=1920:1080:flags=lanczos", "-q:v", "3", f"{d}/%04d.jpg"], check=True)
    index["frames"][win] = {"a": a, "n": len(os.listdir(d))}


def envelope(path):
    """Loudness, 100 values a second, scaled so the loudest is 1."""
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", path, "-ac", "1", "-ar", "16000", "-f", "f32le", "-"],
                         check=True, capture_output=True).stdout
    x = np.frombuffer(raw, dtype=np.float32)
    x = x[: len(x) // 160 * 160].reshape(-1, 160)
    rms = np.sqrt((x ** 2).mean(axis=1))
    return [round(float(v), 3) for v in rms / max(float(rms.max()), 1e-6)]


for key in ("a-clean", "a-babble", "v-bass", "v-address", "v-speed"):
    index["env"][key] = envelope(local[key])
index["env"]["voice"] = envelope(f"{NARRATION}/voice.mp3")

from faster_whisper import WhisperModel  # noqa: E402

segments, _ = WhisperModel("small.en", device="cpu", compute_type="int8").transcribe(local["a-clean"], word_timestamps=True)
index["words"] = [{"text": w.word.strip(), "start": w.start, "end": w.end} for s in segments for w in s.words]

for root, _, names in os.walk(RESULTS):
    index["files"] += [os.path.relpath(os.path.join(root, n), RESULTS).replace("\\", "/") for n in names]
index["files"].sort()

try:
    from playwright.sync_api import sync_playwright

    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page(viewport={"width": 1280, "height": 900}, device_scale_factor=1.5)
        response = page.goto(TREE, wait_until="networkidle", timeout=90000)
        if not response or not response.ok:
            raise RuntimeError(f"status {response.status if response else None}")
        page.screenshot(path=f"{OUT}/assets/repo.png", full_page=True)
        index["repo"] = "assets/repo.png"
        browser.close()
except Exception as e:
    print("NOT CAPTURED, the file list is drawn instead:", TREE, str(e).splitlines()[0])

shutil.copy(f"{NARRATION}/timing.json", f"{OUT}/timing.json")
json.dump(index, open(f"{OUT}/index.json", "w", encoding="utf8"), ensure_ascii=False)
print(f"fetch: {len(index['assets'])} pictures, {sum(f['n'] for f in index['frames'].values())} recording frames, "
      f"{len(index['words'])} sample words, repo {'captured' if index['repo'] else 'not captured'}")
