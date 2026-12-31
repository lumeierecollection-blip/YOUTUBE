"""Review stills: two frames per scene, tiled into small contact sheets. usage (repo root): stills.py SHARED_TOOLS_DIR BUILD_DIR OUT_DIR"""
import io, json, pathlib, sys
sys.path.insert(0, sys.argv[1])
from render import serve
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw

job = pathlib.Path("production/LF-TLC-20261231")
build, out = pathlib.Path(sys.argv[2]), pathlib.Path(sys.argv[3]); out.mkdir(parents=True, exist_ok=True)
data = json.loads((build / "data.js").read_text()[len("window.DATA = "):-1])
timing = json.loads(pathlib.Path("work/timing.json").read_text())
sc = data["scenes"]
ends = [s["at"] for s in sc[1:]] + [timing["duration"]]
shots = [(s["id"], a, s["at"] + (b - s["at"]) * a) for s, b in zip(sc, ends) for a in (.45, .93)]
port = serve()
lf = {"fps": 24, "width": 1920, "height": 1080, "frames": int(timing["duration"] * 24), "timing": timing, "data": {}}
tiles = []
with sync_playwright() as p:
    b = p.chromium.launch(args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--font-render-hinting=none", "--hide-scrollbars"])
    pg = b.new_page(viewport={"width": 1920, "height": 1080})
    errors = []
    pg.on("pageerror", lambda e: errors.append(str(e)))
    pg.on("console", lambda m: m.type == "error" and errors.append(m.text))
    pg.add_init_script(f"window.LF_DATA = {json.dumps(lf)};")
    pg.goto(f"http://127.0.0.1:{port}/{job}/scene/index.html", wait_until="load")
    pg.wait_for_timeout(3000)
    if errors or not pg.evaluate("!!window.LF_PAGE"):
        sys.exit(f"page errors: {errors[:5]}")
    pg.evaluate("async () => { await window.LF_PAGE.ready; await document.fonts.ready; }")
    for sid, a, t in shots:
        pg.evaluate("f => window.LF_PAGE.seek(f)", int(t * 24))
        im = Image.open(io.BytesIO(pg.screenshot(type="jpeg", quality=88))).convert("RGB").resize((480, 270))
        d = ImageDraw.Draw(im); d.rectangle([0, 252, 130, 270], fill="black"); d.text((4, 255), f"{sid} {t:.0f}s", fill="white")
        tiles.append(im)
    pg.goto(f"http://127.0.0.1:{port}/{job}/scene/thumb.html", wait_until="load")
    pg.set_viewport_size({"width": 1280, "height": 720})
    pg.evaluate("async () => { await window.LF_PAGE.ready; }")
    pg.screenshot(path=str(out / "thumb.jpg"), type="jpeg", quality=85)
    if errors:
        print("PAGE ERRORS", errors[:5])
for n in range(0, len(tiles), 16):
    part = tiles[n:n + 16]
    sheet = Image.new("RGB", (4 * 484, ((len(part) + 3) // 4) * 274), "white")
    for i, im in enumerate(part):
        sheet.paste(im, ((i % 4) * 484, (i // 4) * 274))
    sheet.save(out / f"sheet-{n // 16:02d}.jpg", quality=70)
