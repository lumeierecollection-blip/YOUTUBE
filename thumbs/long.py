"""Long-form thumbnails, two per film: graded real photography, rim-lit cut-outs, depth, one short line. usage: long.py IN OUT"""
import io, json, pathlib, subprocess, sys, time, urllib.parse
import requests
from PIL import Image, ImageEnhance, ImageFilter
IN, OUT = pathlib.Path(sys.argv[1]).resolve(), pathlib.Path(sys.argv[2]).resolve()
S = OUT / "src"; S.mkdir(parents=True, exist_ok=True)
UA = {"User-Agent": "doc-research-client/1.0"}
missing = []

def put(name, im, box=(0, 0, 1, 1)):
    w, h = im.size
    im = im.convert("RGB").crop((int(box[0] * w), int(box[1] * h), int(box[2] * w), int(box[3] * h)))
    if im.width < 1600: im = im.resize((1600, int(im.height * 1600 / im.width)), Image.LANCZOS).filter(ImageFilter.UnsharpMask(2, 80, 2))
    im.save(S / f"{name}.jpg", quality=95)

def pick(name, pack, file, box=(0, 0, 1, 1)):
    f = sorted((IN / pack).rglob(file))
    if f: put(name, Image.open(f[0]), box)
    else: missing.append(f"{pack}/{file}")

def frame(name, pack, file, t, box=(0, 0, 1, 1)):
    f = sorted((IN / pack).rglob(file))
    if not f: missing.append(f"{pack}/{file}"); return
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(t), "-i", str(f[0]), "-frames:v", "1", "-q:v", "1", str(S / "_f.jpg")], check=True)
    put(name, Image.open(S / "_f.jpg"), box)

pick("huang", "ait", "huang_close.jpg"); pick("altman", "ait", "altman.jpg"); pick("ellison", "ait", "ellison.jpg"); pick("servers", "ait", "gpu.jpg"); pick("cables", "ait", "cabling.jpg")
pick("skull", "hp", "skullw.jpg"); pick("gang", "hp", "gang.jpg"); pick("page", "hp", "qj216.jpg")
pick("contract", "tlc", "contract.jpg"); pick("court", "tlc", "court_front.jpg")
pick("woman", "dl", "window.jpg", (.3, .02, .95, 1)); pick("kitchen", "dl", "kitchen.jpg", (.03, .04, .97, .95)); pick("friends", "dl", "friends.jpg", (.03, .04, .97, .95))
pick("bikes", "dl", "couple.jpg", (.03, .04, .97, .95)); pick("family", "dl", "family.jpg", (.04, .05, .96, .95)); pick("dusk", "dl", "swing.jpg")
pick("lungs", "gm", "thumb.png", (.53, 0, 1, 1))
frame("sky", "clips", "andromeda_collision.mp4", 46); frame("merge", "clips", "andromeda_collision.mp4", 60); frame("approach", "clips", "andromeda_collision.mp4", 22)

from rembg import new_session, remove
human, general = new_session("u2net_human_seg"), new_session("isnet-general-use")
def cut(name, sess):
    p = S / f"{name}.jpg"
    if not p.exists(): return
    im = remove(Image.open(p).convert("RGB"), session=sess, post_process_mask=True)
    box = im.getchannel("A").point(lambda a: 255 if a > 40 else 0).getbbox()
    im = im.crop(box) if box else im
    rgb = ImageEnhance.Contrast(ImageEnhance.Color(im.convert("RGB")).enhance(1.12)).enhance(1.12).filter(ImageFilter.UnsharpMask(2, 90, 2))
    rgb.putalpha(im.getchannel("A").filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.8)))
    rgb.save(S / f"{name}.png")
for n in ("huang", "altman", "ellison", "woman"): cut(n, human)
cut("skull", general)

def layer(style, inner=""): return f'<div style="position:absolute;{style}">{inner}</div>'
def bg(n, pos="50% 50%", f="", scale=1.0): return layer(f"inset:0;background:url({n}.jpg) {pos}/cover;filter:{f};transform:scale({scale})")
def wash(css, blend="normal"): return layer(f"inset:0;background:{css};mix-blend-mode:{blend}")
def rim(c): return f"drop-shadow(-7px 0 0 {c}) drop-shadow(0 0 34px {c}) drop-shadow(18px 22px 36px rgba(0,0,0,.85))"
def person(n, x, y, h, c, extra=""): return f'<img src="{n}.png" style="position:absolute;left:{x}px;top:{y}px;height:{h}px;filter:{rim(c)};{extra}">'
def words(lines, x, y, size, extra=""):
    out = []
    for i, (t, fg, plate) in enumerate(lines):
        box = f"background:{plate};padding:0 .14em .04em;box-shadow:0 14px 34px rgba(0,0,0,.55);" if plate else "text-shadow:0 5px 0 rgba(0,0,0,.55),0 10px 40px rgba(0,0,0,.9);"
        out.append(f'<div style="display:table;font:{size}px/1.06 Anton;letter-spacing:.005em;color:{fg};margin-bottom:{int(size*.06)}px;transform:rotate({-2.5 if plate else 0}deg);{box}">{t}</div>')
    return layer(f"left:{x}px;top:{y}px;white-space:nowrap;{extra}", "".join(out))
def photo(n, x, y, w, h, rot, extra=""): return layer(f"left:{x}px;top:{y}px;width:{w}px;height:{h}px;border:14px solid #f6f0e2;transform:rotate({rot}deg);box-shadow:0 30px 60px rgba(0,0,0,.75);background:url({n}.jpg) 50% 45%/cover;filter:saturate(1.25) contrast(1.1);{extra}")
def circle(x, y, d, c="#ffdd00"): return layer(f"left:{x}px;top:{y}px;width:{d}px;height:{d}px;border:14px solid {c};border-radius:50%;box-shadow:0 0 28px rgba(0,0,0,.7),inset 0 0 22px rgba(0,0,0,.45)")
VIG = wash("radial-gradient(ellipse at 55% 45%,transparent 45%,rgba(0,0,0,.72) 100%)")
def shade(side): return wash(f"linear-gradient({'90deg' if side == 'left' else '0deg'},rgba(0,0,0,.92) 0%,rgba(0,0,0,.55) 38%,transparent 66%)")

C = {
 "ai-tested": [
  [bg("servers", "50% 50%", "blur(5px) brightness(.55) saturate(1.3)", 1.15), wash("linear-gradient(115deg,#001a0f 15%,rgba(20,150,70,.55) 60%,rgba(0,0,0,.2))", "multiply"), wash("radial-gradient(circle at 72% 42%,rgba(110,255,120,.55),transparent 48%)", "screen"), person("huang", 610, 24, 740, "#76ff5a"), shade("left"), words([("AI'S NEW", "#fff", ""), ("BANK", "#06120a", "#76ff5a")], 52, 130, 210)],
  [bg("cables", "50% 50%", "blur(3px) brightness(.35) saturate(1.5)", 1.1), wash("linear-gradient(90deg,rgba(0,60,40,.75),rgba(60,0,0,.6))"), person("ellison", 880, 130, 640, "#ffb020"), person("altman", -70, 130, 640, "#37b6ff"), person("huang", 330, 40, 740, "#fff"), shade("bottom"), words([("WHO PAYS?", "#111", "#ffe100")], 640, 535, 170, "transform:translateX(-50%)")],
 ],
 "red-space": [
  [bg("sky", "50% 55%", "saturate(1.7) contrast(1.22) brightness(1.08)", 1.06), wash("linear-gradient(0deg,rgba(2,4,20,.88),transparent 45%)"), VIG, words([("IT MAY NEVER", "#fff", ""), ("HIT US", "#10121c", "#ffcf3f")], 56, 385, 150)],
  [bg("merge", "50% 45%", "saturate(1.8) contrast(1.25)", 1.3), wash("radial-gradient(circle at 70% 45%,rgba(255,120,40,.35),transparent 55%)", "screen"), shade("left"), VIG, words([("GALAXY", "#fff", ""), ("CRASH", "#fff", "#e3261f"), ("CANCELLED?", "#ffdf5d", "")], 56, 110, 160)],
 ],
 "hidden-past": [
  [wash("radial-gradient(circle at 68% 45%,#b3261a,#4a0c07 60%,#170302)"), layer("inset:0;background:url(page.jpg) 50% 50%/cover;mix-blend-mode:overlay;opacity:.55"), person("skull", 560, 70, 590, "#ffe2b0", "transform:rotate(-7deg)"), circle(700, 420, 250), VIG, words([("THE 40 YEAR", "#fff", ""), ("LIE", "#140402", "#ffd21f")], 52, 70, 170)],
  [bg("gang", "55% 40%", "saturate(1.45) contrast(1.2) brightness(.95)", 1.08), wash("radial-gradient(circle at 45% 55%,rgba(255,190,90,.28),transparent 45%)", "screen"), shade("bottom"), VIG, words([("THEY ALL BELIEVED IT", "#fff", "")], 640, 560, 118, "transform:translateX(-50%)"), words([("FAKE", "#fff", "#d11d13")], 940, 34, 150)],
 ],
 "last-clause": [
  [bg("contract", "55% 55%", "saturate(1.3) contrast(1.35) brightness(.8)", 1.18), wash("linear-gradient(105deg,rgba(10,10,16,.95) 10%,rgba(10,10,16,.35) 55%,rgba(120,10,0,.35))"), VIG, words([("YOU CAN'T", "#fff", ""), ("SUE THEM", "#fff", "#e3261f")], 54, 170, 190)],
  [bg("court", "50% 40%", "grayscale(.85) contrast(1.3) brightness(.55)", 1.05), wash("linear-gradient(0deg,rgba(90,0,0,.85),rgba(0,0,0,.25) 60%)"), words([("$30.22", "#ffd21f", "")], 640, 120, 330, "transform:translateX(-50%)"), words([("COST YOU THE RIGHT", "#fff", "#0d0d10")], 640, 530, 108, "transform:translateX(-50%)")],
 ],
 "dopamine-loop": [
  [bg("dusk", "50% 50%", "blur(2px) saturate(1.6) brightness(.8)", 1.1), layer("left:300px;top:0;width:620px;height:720px;background:url(kitchen.jpg) 50% 40%/cover;filter:blur(3px) saturate(1.4) brightness(.75);-webkit-mask-image:radial-gradient(closest-side,#000 55%,transparent)"), wash("linear-gradient(110deg,rgba(20,6,26,.9),rgba(150,70,20,.35) 70%)"), person("woman", 700, 40, 700, "#ffae5c"), words([("YOU MISS", "#fff", ""), ("A LIE?", "#1a0c04", "#ffb14a")], 56, 170, 180)],
  [wash("radial-gradient(circle at 40% 45%,#5a2a14,#150a0c 75%)"), photo("bikes", 620, 40, 470, 320, 7), photo("friends", 820, 340, 430, 300, -6), photo("family", 540, 350, 420, 300, -11), photo("kitchen", 790, 130, 440, 320, -2), VIG, words([("WHY IT", "#fff", ""), ("HURTS", "#fff", "#e0532f"), ("to remember", "#ffcf9a", "")], 54, 100, 165)],
 ],
 "gray-matter": [
  [wash("radial-gradient(circle at 68% 50%,#0b4a66,#020a12 72%)"), layer("left:520px;top:-30px;width:760px;height:780px;background:url(lungs.jpg) 50% 50%/cover;filter:saturate(1.5) contrast(1.2);-webkit-mask-image:linear-gradient(90deg,transparent,#000 24%)"), wash("radial-gradient(circle at 74% 62%,rgba(255,150,30,.4),transparent 38%)", "screen"), VIG, words([("YOU WILL", "#fff", ""), ("BREATHE", "#140a00", "#ffae1f")], 54, 190, 190)],
  [layer("inset:0;background:url(lungs.jpg) 50% 68%/cover;filter:saturate(1.6) contrast(1.25) brightness(.95);transform:scale(1.12)"), shade("left"), VIG, words([("WHO", "#fff", ""), ("FORCES", "#fff", ""), ("THE GASP?", "#061014", "#46e0ff")], 54, 90, 170)],
 ],
}

FONT = "https://raw.githubusercontent.com/google/fonts/main/ofl/anton/Anton-Regular.ttf"
(S / "Anton.ttf").write_bytes(requests.get(FONT, headers=UA, timeout=90).content)
CSS = "@font-face{font-family:Anton;src:url(Anton.ttf)}html,body{margin:0}#s{position:relative;width:1280px;height:720px;overflow:hidden;background:#000}"
from playwright.sync_api import sync_playwright
report = {}
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={"width": 1280, "height": 720})
    for ch, items in C.items():
        cells = []
        for k, layers in zip("AB", items):
            body = "".join(layers)
            (S / "page.html").write_text(f"<meta charset=utf-8><style>{CSS}</style><div id=s>{body}</div>", encoding="utf-8")
            pg.goto((S / "page.html").as_uri(), wait_until="networkidle"); pg.evaluate("document.fonts.ready"); pg.wait_for_timeout(400)
            f = OUT / f"{ch}-{k}.jpg"; pg.screenshot(path=str(f), type="jpeg", quality=93); cells.append(Image.open(f).convert("RGB"))
            used = {w.split(")")[0] for w in body.split("url(")[1:]} | {w.split('"')[0] for w in body.split('src="')[1:]}
            report[f"{ch}-{k}"] = sorted(u for u in used if not (S / u).exists())
        sheet = Image.new("RGB", (1280, 360 + 190), "#1b1b1b")
        for i, im in enumerate(cells):
            sheet.paste(im.resize((636, 358)), (i * 644, 0)); sheet.paste(im.resize((320, 180)), (i * 644 + 158, 366))
        sheet.save(OUT / f"sheet-{ch}.jpg", quality=89)
    b.close()
(OUT / "report.json").write_text(json.dumps({"missing_layers": report, "missing_sources": missing}, indent=1), encoding="utf-8")
for f in S.glob("_*"): f.unlink()
print(missing, {k: v for k, v in report.items() if v})
