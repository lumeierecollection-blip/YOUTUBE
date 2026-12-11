#!/usr/bin/env python3
"""Open the built reviewer in real Chrome and record whether it works. usage: review_smoke.py <review_dir> <out.json>"""
import json, pathlib, sys
from playwright.sync_api import sync_playwright
R = pathlib.Path(sys.argv[1]); errs = []
with sync_playwright() as p:
    b = p.chromium.launch(channel="chrome"); pg = b.new_page(viewport={"width": 1400, "height": 900})
    pg.on("pageerror", lambda e: errs.append(str(e))); pg.on("console", lambda m: m.type == "error" and errs.append(m.text))
    pg.goto("file://" + str((R / "review.html").resolve())); pg.wait_for_timeout(3000)
    r = {"video_elements": pg.locator("video").count(), "video_ready_state": pg.evaluate("document.querySelector('video') ? document.querySelector('video').readyState : -1"),
         "video_duration": pg.evaluate("document.querySelector('video') ? document.querySelector('video').duration : null"), "console_errors": errs}
    pg.screenshot(path=str(R / "review-screenshot.png")); b.close()
json.dump(r, open(sys.argv[2], "w"), indent=1); print(r)
