"""record.py OUT_DIR : films the real llama.cpp chat page answering two questions at normal speed, with no network.

Run it inside a network namespace that only has the loopback interface. Nothing is sped up, cut or retried: the file
that comes out is the whole session, and the log keeps the exact text and times.
"""
import json
import os
import sys
import time

from playwright.sync_api import sync_playwright

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "local-tools"))
from tasks import INVOICE, NOTICE  # noqa: E402

out = sys.argv[1]
os.makedirs(out, exist_ok=True)
SIZE = {"width": 1920, "height": 1080}
ASK = [("invoice", "How much do we have to pay on this invoice, and by when?", INVOICE),
       ("pool", "What broke in the small pool?", NOTICE)]
log = []
with sync_playwright() as p:
    b = p.chromium.launch()
    c = b.new_context(viewport=SIZE, record_video_dir=out, record_video_size=SIZE)
    g = c.new_page()
    start = time.time()
    for name, question, paper in ASK:
        g.goto("http://127.0.0.1:8099/")
        g.wait_for_timeout(3000)
        box = g.locator("textarea, [contenteditable]:not([contenteditable=false]), [role=textbox]").first
        try:
            box.click(timeout=15000)
        except Exception:
            open(f"{out}/{name}-page.html", "w", encoding="utf8").write(g.content())
            raise
        g.screenshot(path=f"{out}/{name}-1-open.png")
        g.keyboard.type(question + " ", delay=45)
        g.keyboard.insert_text(" ".join(["", paper]) if name == "pool" else "\n" + paper)
        g.wait_for_timeout(1500)
        g.screenshot(path=f"{out}/{name}-2-typed.png")
        sent = time.time()
        g.keyboard.press("Enter")
        last, still, first = g.inner_text("body"), 0, None
        while time.time() - sent < 900 and still < 8:
            g.wait_for_timeout(1000)
            now = g.inner_text("body")
            if now == last:
                still += time.time() - sent > 60
            else:
                still, first = 0, first or round(time.time() - sent, 1)
            last = now
        g.wait_for_timeout(1500)
        g.screenshot(path=f"{out}/{name}-3-answered.png")
        log.append({"name": name, "question": question, "sent_at": round(sent - start, 1), "first_change_s": first,
                    "finished_at": round(time.time() - start, 1), "page_text": last})
        json.dump(log, open(out + "/session.json", "w", encoding="utf8"), ensure_ascii=False, indent=1)
    v = g.video
    c.close()
    os.replace(v.path(), out + "/session.webm")
    b.close()
