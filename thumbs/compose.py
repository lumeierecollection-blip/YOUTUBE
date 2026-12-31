"""24 thumbnail concepts (8 channels x 3) composited from real photographs and film frames: separate background,
subject cut-out, shapes and real text layers, rendered by Chromium at 1280x720. usage: compose.py IN_DIR OUT_DIR"""
import io, json, pathlib, subprocess, sys, time, urllib.parse
import requests
from PIL import Image, ImageDraw

IN, OUT = pathlib.Path(sys.argv[1]).resolve(), pathlib.Path(sys.argv[2]).resolve()
S = OUT / "src"; S.mkdir(parents=True, exist_ok=True)
UA = {"User-Agent": "doc-research-client/1.0"}
missing = []

def save(name, im):
    im.convert("RGB").save(S / f"{name}.jpg", quality=94)

def frame(name, folder, t, box=(0, 0, 1, 1)):
    f = sorted((IN / folder).rglob("*.mp4"), key=lambda p: -p.stat().st_size)
    if not f: missing.append(name); return
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(t), "-i", str(f[0]), "-frames:v", "1", "-q:v", "2", str(S / f"_{name}.jpg")], check=True)
    im = Image.open(S / f"_{name}.jpg"); w, h = im.size
    save(name, im.crop((int(box[0] * w), int(box[1] * h), int(box[2] * w), int(box[3] * h))))

def build_img(name, folder, key):
    f = list((IN / folder).rglob(f"{key}.jpg"))
    if f: save(name, Image.open(f[0]))
    else: missing.append(name)

def commons(name, title):
    url = "https://commons.wikimedia.org/wiki/Special:FilePath/" + urllib.parse.quote(title) + "?width=1280"
    for i in range(4):
        r = requests.get(url, headers=UA, timeout=90)
        if r.status_code == 200:
            save(name, Image.open(io.BytesIO(r.content))); time.sleep(4); return
        time.sleep(15 * (i + 1))
    missing.append(name)

# ---- sources
build_img("huang", "ait", "huang"); build_img("nvidia", "ait", "nvidia_hq"); build_img("racks", "ait", "racks"); build_img("altman", "ait", "altman"); build_img("hall", "ait", "hall")
for n, t in (("saturn", "Saturn during Equinox.jpg"), ("hume", "A O Hume.jpg"), ("giroud", "Olivier Giroud 2018.jpg"), ("kane", "Harry Kane 2018.jpg"), ("jaywalk", "Don't jay walk LCCN98518433.jpg")):
    commons(n, t)
for n in ("saturn", "hume", "jaywalk", "street1920", "bridge", "eyes_face"):
    src = next(iter(sorted((IN / "assets").glob(f"{n}_0.jpg"))), None)
    if src and not (S / f"{n}.jpg").exists():
        save(n, Image.open(src))
        if n in missing: missing.remove(n)
frame("map", "hp", 3.6, (0, .05, 1, .66)); frame("hedge", "hp", 9.0, (0, .1, 1, .68))
frame("sea", "rsf", 1.0, (0, .0, 1, .62)); frame("rings", "rsf", 13.0, (0, .05, 1, .66))
frame("her", "dl", 0.4, (0, .14, 1, .62)); frame("him", "dl", 21.8, (0, .18, 1, .66)); frame("pair", "dl", 29.0, (0, .2, 1, .72)); frame("canyon", "dl", 6.0, (0, .12, 1, .7))
frame("face", "gm", 0.5, (0, .08, 1, .6)); frame("eye", "gm", 3.2, (.1, .14, .9, .52)); frame("brain", "gm", 13.5, (0, .1, 1, .62)); frame("globes", "gm", 17.0, (0, .1, 1, .66))
frame("cap", "mvl", 0.3, (0, .19, 1, .66)); frame("doom", "mvl", 2.1, (0, .02, 1, .7)); frame("chalk", "mvl", 17.5, (0, .12, 1, .62))
frame("film1906", "tlc", 0.2, (0, .05, 1, .66)); frame("walker", "tlc", 19.0, (.1, .22, .9, .74))

from rembg import new_session, remove
human, general = new_session("u2net_human_seg"), new_session("isnet-general-use")
def cut(name, sess, out=None):
    p = S / f"{name}.jpg"
    if not p.exists(): return
    im = remove(Image.open(p).convert("RGB"), session=sess)
    box = im.getchannel("A").point(lambda a: 255 if a > 24 else 0).getbbox()
    (im.crop(box) if box else im).save(S / f"{out or name}.png")
for n in ("huang", "altman", "giroud", "kane", "her", "him", "cap", "walker", "eyes_face"): cut(n, human)
for n in ("saturn", "hume", "doom", "face", "brain", "globes"): cut(n, general)

# ---- layout helpers: every value is in 1280x720 px
def bg(n, pos="50% 50%", f="", scale=1.0): return f'<div class="l" style="background:url({n}.jpg) {pos}/cover;filter:{f};transform:scale({scale})"></div>'
def fill(c): return f'<div class="l" style="background:{c}"></div>'
def grad(css): return f'<div class="l" style="background:{css}"></div>'
def cutout(n, x, y, h, extra="", glow="drop-shadow(0 18px 30px rgba(0,0,0,.65))"): return f'<img src="{n}.png" style="position:absolute;left:{x}px;top:{y}px;height:{h}px;filter:{glow};{extra}">'
def pic(n, x, y, w, h, extra="", pos="50% 50%"): return f'<div style="position:absolute;left:{x}px;top:{y}px;width:{w}px;height:{h}px;background:url({n}.jpg) {pos}/cover;{extra}"></div>'
def txt(s, x, y, size, color="#fff", font="Anton", extra="", stroke=0): return f'<div style="position:absolute;left:{x}px;top:{y}px;font:{size}px/0.98 {font};color:{color};white-space:nowrap;-webkit-text-stroke:{stroke}px #000;paint-order:stroke fill;text-shadow:0 6px 24px rgba(0,0,0,.55);{extra}">{s}</div>'
def box(x, y, w, h, c, extra=""): return f'<div style="position:absolute;left:{x}px;top:{y}px;width:{w}px;height:{h}px;background:{c};{extra}"></div>'
def ring(x, y, d, c="#ffe100", w=12): return f'<div style="position:absolute;left:{x}px;top:{y}px;width:{d}px;height:{d}px;border:{w}px solid {c};border-radius:50%;box-shadow:0 0 30px rgba(0,0,0,.6)"></div>'
def arrow(x, y, rot, c="#ff2d2d", s=1.0): return f'<svg style="position:absolute;left:{x}px;top:{y}px;transform:rotate({rot}deg) scale({s});overflow:visible" width="220" height="110"><path d="M0 40 H140 V8 L215 55 L140 102 V70 H0 Z" fill="{c}" stroke="#000" stroke-width="7"/></svg>'
LEFT_SHADE = grad("linear-gradient(90deg,rgba(0,0,0,.88) 0%,rgba(0,0,0,.55) 45%,rgba(0,0,0,0) 70%)")
LOW_SHADE = grad("linear-gradient(0deg,rgba(0,0,0,.9) 0%,rgba(0,0,0,0) 55%)")

C = {}
def add(ch, key, idea, layers): C.setdefault(ch, []).append((key, idea, "".join(layers)))

add("ai-tested", "A executive", "The man selling the chips, and the one figure he now guarantees.", [fill("radial-gradient(circle at 70% 40%,#163c34,#050807 70%)"), cutout("huang", 640, 40, 700), LEFT_SHADE, txt("$105B", 60, 170, 260, "#41e3a8"), txt("ON THE HOOK", 66, 440, 110)])
add("ai-tested", "B building", "Nvidia's own campus turned into a bank counter: a physical metaphor.", [bg("nvidia", "50% 60%", "saturate(1.15) brightness(.8)"), grad("linear-gradient(0deg,rgba(4,20,10,.92),rgba(4,20,10,.1) 60%)"), box(70, 455, 1140, 200, "#76b900", "transform:skewX(-6deg)"), txt("THE BANK OF AI", 120, 490, 140, "#08130a", "Anton", "text-shadow:none")])
add("ai-tested", "C money loop", "Two faces and the money going round between them.", [fill("#0b0d12"), cutout("huang", -20, 140, 600), cutout("altman", 800, 140, 600), arrow(520, 130, 0, "#41e3a8", 1.15), arrow(540, 500, 180, "#ffcf3f", 1.15), txt("SAME MONEY?", 640, 270, 96, "#fff", "Anton", "transform:translateX(-50%)")])

add("hidden-past", "A map", "The map is the subject: a living wall across India.", [bg("map", "50% 45%", "saturate(1.6) contrast(1.15)", 1.05), grad("linear-gradient(0deg,rgba(0,0,0,.75),rgba(0,0,0,0) 45%)"), arrow(360, 190, 25, "#ff2d2d", 1.0), txt("THIS IS A HEDGE", 60, 545, 138, "#fff", "Anton", "", 8)])
add("hidden-past", "B person", "The one man, against the line he built.", [bg("map", "70% 50%", "brightness(.45) sepia(.5)"), cutout("hume", 700, 30, 700, "", "drop-shadow(0 0 2px #f4e3bd) drop-shadow(0 16px 30px rgba(0,0,0,.8))"), txt("HE BUILT IT.", 60, 190, 130), txt("THEN TURNED.", 60, 340, 130, "#ffb020")])
add("hidden-past", "C contrast", "Cheap salt on one side, taxed salt on the other.", [bg("map", "50% 50%", "saturate(1.3)"), box(0, 0, 640, 720, "rgba(20,110,60,.55)"), box(640, 0, 640, 720, "rgba(170,30,20,.6)"), box(626, -20, 28, 760, "#173d17", "transform:rotate(4deg);box-shadow:0 0 30px #000"), txt("FREE", 130, 270, 180, "#fff", "Anton", "", 6), txt("TAXED", 740, 270, 180, "#fff", "Anton", "", 6)])

add("last-clause", "A poster", "A real 1920s warning poster, exposed as salesmanship.", [fill("#14161c"), pic("jaywalk", 700, 40, 500, 640, "transform:rotate(4deg);box-shadow:0 30px 60px #000"), txt("YOU WERE", 60, 180, 140), txt("SOLD THIS", 60, 340, 140, "#ffd21f")])
add("last-clause", "B victim", "The pedestrian with the label hung on him.", [bg("street1920", "50% 60%", "grayscale(1) brightness(.5) contrast(1.2)"), cutout("walker", 760, 60, 690, "filter:grayscale(1) contrast(1.15)"), box(690, 360, 470, 150, "#f4ead6", "border:10px solid #111;transform:rotate(-6deg)"), txt("JAYWALKER", 718, 392, 90, "#d3141d", "Anton", "transform:rotate(-6deg);text-shadow:none"), txt("WHO INVENTED", 50, 90, 92), txt("YOUR CRIME?", 50, 200, 92, "#ffd21f")])
add("last-clause", "C then/now", "The street before the car owned it.", [bg("film1906", "50% 55%", "sepia(.35) contrast(1.15)"), ring(330, 170, 360), LOW_SHADE, txt("NOT A CRIME. YET.", 60, 560, 124)])

add("rival-lines", "A versus", "Two strikers, two numbers, one question.", [fill("linear-gradient(90deg,#0b2a6f 0 50%,#a3121a 50% 100%)"), cutout("giroud", 20, 90, 660), cutout("kane", 690, 90, 660), box(566, 250, 148, 148, "#ffd23f", "border-radius:50%"), txt("VS", 596, 283, 90, "#111", "Anton", "text-shadow:none"), txt("0", 60, 20, 220, "#ffd23f", "Anton", "", 6), txt("6", 1120, 20, 220, "#fff", "Anton", "", 6)])
add("rival-lines", "B zero", "A giant zero behind a world champion.", [fill("#101418"), txt("0", 380, -110, 900, "#ffd23f"), cutout("giroud", 390, 60, 690), txt("GOALS.", 50, 440, 130), txt("CHAMPION.", 50, 580, 100, "#59a8ff")])
add("rival-lines", "C doubt", "The accused striker, the accusation crossed out.", [fill("radial-gradient(circle at 65% 45%,#245c2c,#08130a 75%)"), cutout("giroud", 660, 30, 720), txt("USELESS?", 60, 230, 190), box(40, 318, 640, 26, "#ff2d2d", "transform:rotate(-8deg)")])

add("gray-matter", "A eye", "One enormous eye and the thing it never shows you.", [bg("eye", "50% 50%", "saturate(1.2) contrast(1.12)", 1.08), LOW_SHADE, txt("YOU NEVER SEE IT", 60, 560, 128, "#fff", "Anton", "", 7)])
add("gray-matter", "B inside", "The head opened: eyes wired to the brain.", [fill("radial-gradient(circle at 70% 50%,#0f4a4c,#04141a 75%)"), cutout("brain", 640, 20, 700), txt("YOUR BRAIN", 60, 190, 120), txt("GOES BLIND", 60, 330, 120, "#38e1c4"), txt("3x a second", 66, 480, 66, "#bfeee6", "Oswald")])
add("gray-matter", "C mirror", "The same face twice, one looking away: the test you can try.", [fill("#d9d6cf"), pic("face", 0, 0, 640, 720, "", "50% 30%"), pic("face", 640, 0, 640, 720, "transform:scaleX(-1)", "50% 30%"), box(630, 0, 20, 720, "#111"), box(0, 560, 1280, 160, "rgba(0,0,0,.85)"), txt("CATCH YOUR EYES MOVING", 60, 588, 100)])

add("red-space", "A giant", "Saturn hanging where the Moon should be.", [bg("sea", "50% 100%", "brightness(.85) saturate(1.2)"), cutout("saturn", 140, 30, 470, "width:1000px;height:auto", "drop-shadow(0 0 40px rgba(255,210,150,.35))"), txt("OUR NEW MOON", 640, 560, 118, "#fff", "Archivo", "transform:translateX(-50%);letter-spacing:6px")])
add("red-space", "B scale", "The real Moon next to what replaces it.", [fill("#02030a"), cutout("saturn", 470, 90, 560, "width:900px;height:auto"), box(130, 330, 62, 62, "#d9d9d9", "border-radius:50%;box-shadow:0 0 25px #fff8"), arrow(150, 180, 85, "#fff", .6), txt("MOON", 80, 130, 62), txt("75x WIDER", 60, 560, 130, "#ffc46b")])
add("red-space", "C vanishing", "The rings disappear edge-on.", [bg("rings", "50% 50%", "contrast(1.15) saturate(1.2)"), box(0, 356, 1280, 8, "#fff", "box-shadow:0 0 34px 8px #9fd8ff"), LOW_SHADE, txt("THE RINGS VANISH", 640, 545, 116, "#fff", "Archivo", "transform:translateX(-50%)")])

add("dopamine-loop", "A face", "One close face holding your eye.", [bg("her", "50% 30%", "brightness(.8) contrast(1.15)", 1.12), LEFT_SHADE, txt("IS IT THEM?", 60, 470, 130), txt("or the fear", 66, 615, 66, "#ffb36b", "Oswald")])
add("dopamine-loop", "B bridge", "Two people, a long drop.", [bg("canyon", "50% 60%", "saturate(1.15) brightness(.75)"), cutout("her", -40, 170, 560), cutout("him", 860, 170, 560), txt("WRONG FEELING", 640, 40, 120, "#fff", "Anton", "transform:translateX(-50%)", 6)])
add("dopamine-loop", "C split", "Heart racing on one side, attraction on the other.", [bg("him", "50% 30%", "grayscale(1) contrast(1.2)"), box(640, 0, 640, 720, "transparent", "background:url(her.jpg) 60% 30%/cover"), box(620, -40, 40, 800, "#ff5a36", "transform:rotate(7deg)"), LOW_SHADE, txt("FEAR", 130, 560, 140), txt("LOVE", 830, 560, 140, "#ff8a5c")])

add("marvel", "A accused", "The hero, stamped with the charge.", [fill("radial-gradient(circle at 70% 40%,#5a1d0c,#0b0807 75%)"), cutout("cap", 660, 20, 720), txt("GUILTY?", 50, 230, 230, "#ff3b2f", "Anton", "transform:rotate(-7deg)", 8)])
add("marvel", "B versus", "Doom and Cap, face to face.", [fill("#07120b"), pic("doom", 0, 0, 700, 720, "", "50% 30%"), cutout("cap", 690, 60, 660), grad("linear-gradient(90deg,rgba(0,0,0,0) 42%,rgba(0,0,0,.85) 55%,rgba(0,0,0,0) 68%)"), txt("HE LIED?", 640, 570, 130, "#fff", "Anton", "transform:translateX(-50%)", 8)])
add("marvel", "C clue", "The one wrong digit, circled.", [bg("chalk", "50% 50%", "contrast(1.2)", 1.15), ring(820, 190, 320, "#ffe100", 16), arrow(540, 200, 15), txt("ONE WRONG DIGIT", 60, 570, 128, "#ffe100", "Anton", "", 8)])

FONTS = {"Anton": "https://raw.githubusercontent.com/google/fonts/main/ofl/anton/Anton-Regular.ttf",
         "Archivo": "https://raw.githubusercontent.com/google/fonts/main/ofl/archivoblack/ArchivoBlack-Regular.ttf",
         "Oswald": "https://raw.githubusercontent.com/google/fonts/main/ofl/oswald/Oswald%5Bwght%5D.ttf"}
for n, u in FONTS.items(): (S / f"{n}.ttf").write_bytes(requests.get(u, headers=UA, timeout=90).content)
CSS = "".join(f"@font-face{{font-family:{n};src:url({n}.ttf)}}" for n in FONTS) + "html,body{margin:0}#s{position:relative;width:1280px;height:720px;overflow:hidden;background:#000}.l{position:absolute;inset:0}"

from playwright.sync_api import sync_playwright
report = {}
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={"width": 1280, "height": 720})
    for ch, items in C.items():
        cells = []
        for key, idea, body in items:
            (S / "page.html").write_text(f"<meta charset=utf-8><style>{CSS}</style><div id=s>{body}</div>", encoding="utf-8")
            pg.goto((S / "page.html").as_uri(), wait_until="networkidle"); pg.evaluate("document.fonts.ready"); pg.wait_for_timeout(300)
            f = OUT / f"{ch}-{key[0]}.jpg"; pg.screenshot(path=str(f), type="jpeg", quality=92)
            used = sorted({w.split(")")[0] for w in body.split("url(")[1:]} | {w.split('"')[0] for w in body.split('src="')[1:]})
            gone = [u for u in used if not (S / u).exists()]
            report.setdefault(ch, []).append({"concept": key, "idea": idea, "file": f.name, "missing_assets": gone})
            cells.append((key, Image.open(f).convert("RGB"), gone))
        sheet = Image.new("RGB", (1920, 360 + 200), "#222222")
        for i, (key, im, gone) in enumerate(cells):
            sheet.paste(im.resize((636, 358)), (i * 642, 0)); sheet.paste(im.resize((320, 180)), (i * 642 + 158, 370))
            ImageDraw.Draw(sheet).text((i * 642 + 8, 364), f"{ch} {key}" + (f"  MISSING {gone}" if gone else ""), fill="white")
        sheet.save(OUT / f"sheet-{ch}.jpg", quality=88)
    b.close()
(OUT / "report.json").write_text(json.dumps({"concepts": report, "unfetched": missing}, indent=1), encoding="utf-8")
for f in list(S.glob("*")):
    if f.name == "page.html" or f.name.startswith("_"): f.unlink()
print("missing sources:", missing)
