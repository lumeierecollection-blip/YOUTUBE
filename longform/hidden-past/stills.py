#!/usr/bin/env python3
"""Layout check before the full render: 3 frames per board through the shared html server -> small sheets."""
import json, os, pathlib, subprocess, sys
sys.path.insert(0, "_shared/longform/shared/tools")
import common as C, render as R
from playwright.sync_api import sync_playwright
job = C.load_job("production/LF-HP-20261231/job.json"); timing = json.loads(pathlib.Path("work/narration/timing.json").read_text())
out = pathlib.Path("stills"); out.mkdir(exist_ok=True); port = R.serve()
with sync_playwright() as p:
    b = p.chromium.launch(args=["--font-render-hinting=none", "--force-color-profile=srgb"]); pg = b.new_page(viewport={"width": 1920, "height": 1080})
    errors = []; pg.on("pageerror", lambda e: errors.append(str(e))); pg.on("console", lambda m: m.type == "error" and errors.append(m.text))
    pg.add_init_script(f"window.LF_DATA = {json.dumps(R.lf_data(job, timing))};")
    pg.goto(f"http://127.0.0.1:{port}/production/LF-HP-20261231/scene/index.html", wait_until="load")
    try:
        pg.evaluate("async () => { await window.LF_PAGE.ready; await document.fonts.ready; }")
    except Exception as e:
        raise SystemExit(f"{e} {errors[:6]}")
    scenes = pg.evaluate("window.setupScenes || null")
    P = timing["paragraphs"]; i = 0
    for para in P:
        for f in (.3, .65, .98):
            t = para["start"] + f * (para["end"] - para["start"])
            pg.evaluate("f => window.LF_PAGE.seek(f)", int(t * job["fps"])); pg.screenshot(path=str(out / f"s{i:03d}.jpg"), type="jpeg", quality=88); i += 1
    if errors: raise SystemExit(str(errors[:6]))
    b.close()
for k in range(0, i, 12):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-start_number", str(k), "-i", "stills/s%03d.jpg", "-frames:v", "1", "-vf", "scale=640:360,tile=3x4:padding=6:color=white", "-q:v", "6", f"stills/sheet-{k // 12:02d}.jpg"], check=True)
