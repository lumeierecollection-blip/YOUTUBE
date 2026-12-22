"""screen.py OUT_DIR : records the real llama.cpp chat page answering one question, at normal speed."""
import os
import sys
import time

from playwright.sync_api import sync_playwright

from tasks import INVOICE

out = sys.argv[1]
os.makedirs(out, exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch()
    c = b.new_context(viewport={"width": 1280, "height": 720}, record_video_dir=out, record_video_size={"width": 1280, "height": 720})
    g = c.new_page()
    g.goto("http://127.0.0.1:8099/")
    g.wait_for_timeout(4000)
    g.screenshot(path=out + "/1-open.png")
    box = g.locator("textarea").first
    box.click()
    box.press_sequentially("How much do we pay on this invoice, and when? ", delay=45)
    box.fill(box.input_value() + "\n\n" + INVOICE)
    g.wait_for_timeout(1500)
    g.screenshot(path=out + "/2-typed.png")
    box.press("Enter")
    t0 = time.time()
    last, still = "", 0
    while time.time() - t0 < 300 and still < 6:
        g.wait_for_timeout(2000)
        now = g.inner_text("body")
        still = still + 1 if now == last and time.time() - t0 > 20 else 0
        last = now
    g.screenshot(path=out + "/3-answered.png")
    v = g.video
    c.close()
    os.replace(v.path(), out + "/chat-page.webm")
    b.close()
print(last[-1200:])
