"""Builds the cards for AI Tested Short 44 (letter count in 'bookkeeper') from the saved results in 2026-11-29-groq.json.
Nothing is typed by hand except the question text, which is read from the file. usage: python make-cards-44.py <results.json> <out_dir>"""
import json, sys, textwrap
from PIL import Image, ImageDraw, ImageFont
res = json.load(open(sys.argv[1], encoding="utf8")); out = sys.argv[2]
F = "C:/Windows/Fonts/"
def font(n, s): return ImageFont.truetype(F + n, s)
W = 580
def get(model, qid):
    m = next(x for x in res["models"] if x["model"].startswith(model))
    return next(q for q in m["questions"] if q["id"] == qid)

q = get("allam-2-7b", "es")
assert "bookkeeper" in q["q"] and q["truth"] == "3"
word = "bookkeeper"
assert word.count("e") == 3

lines = textwrap.wrap(q["q"], 27)
H = 70 + 46 * len(lines)
im = Image.new("RGB", (W, H), "white"); d = ImageDraw.Draw(im)
d.text((24, 18), "The exact question, sent as typed", font=font("arial.ttf", 22), fill="#666")
y = 58
for line in lines:
    d.text((24, y), line, font=font("arialbd.ttf", 34), fill="#111"); y += 46
im.save(f"{out}/q-es.png"); print("q-es lines", len(lines), "H", H)

def tiles(name, hl):
    n, tw, gap, th = len(word), 50, 6, 78
    x0 = (W - (n * tw + (n - 1) * gap)) // 2
    im = Image.new("RGB", (W, th + 32), "white"); d = ImageDraw.Draw(im)
    for k, ch in enumerate(word):
        x = x0 + k * (tw + gap)
        if hl and ch == "e":
            d.rounded_rectangle([x, 16, x + tw, 16 + th], 10, fill="#111"); col = "white"
        else:
            d.rounded_rectangle([x, 16, x + tw, 16 + th], 10, outline="#111", width=3, fill="white"); col = "#111"
        d.text((x + tw / 2, 16 + th / 2), ch, font=font("consolab.ttf", 48), fill=col, anchor="mm")
    im.save(f"{out}/{name}.png")
tiles("word", False); tiles("word-e", True)

def chips_card(name, title, qq):
    ans = [a["got"] for a in qq["answers"]]
    ok = [a == qq["truth"] for a in ans]
    cols, cw, ch, pad = 2, 262, 44, 12
    rows = (len(ans) + 1) // 2
    H = 78 + rows * (ch + pad) + 12
    im = Image.new("RGB", (W, H), "white"); d = ImageDraw.Draw(im)
    d.text((24, 16), title, font=font("consolab.ttf", 28), fill="#111")
    d.text((24, 50), f"answers 1 to {len(ans)}, in the order received", font=font("arial.ttf", 20), fill="#666")
    for k, a in enumerate(ans):
        x = 24 + (k % cols) * (cw + 8); y = 84 + (k // cols) * (ch + pad)
        if ok[k]:
            d.rounded_rectangle([x, y, x + cw, y + ch], 10, outline="#111", width=3, fill="white"); col = "#111"
        else:
            d.rounded_rectangle([x, y, x + cw, y + ch], 10, fill="#111"); col = "white"
        d.text((x + 16, y + 6), a, font=font("consolab.ttf", 28), fill=col)
    im.save(f"{out}/{name}.png")
    return sum(ok), len(ok), ans

print("allam", chips_card("a-allam", "allam-2-7b", get("allam-2-7b", "es")))
print("gpt-oss-120b", chips_card("a-120b", "gpt-oss-20b and 120b, same", get("openai/gpt-oss-120b", "es")))
a20 = [a["got"] for a in get("openai/gpt-oss-20b", "es")["answers"]]
assert a20 == ["3"] * 10

im = Image.new("RGB", (W, 150), "white"); d = ImageDraw.Draw(im)
d.text((24, 16), "allam-2-7b", font=font("consolab.ttf", 44), fill="#111")
d.text((24, 80), "run through the Groq API, default settings,", font=font("arial.ttf", 24), fill="#444")
d.text((24, 112), "same prompt sent ten times", font=font("arial.ttf", 24), fill="#444")
im.save(f"{out}/m-allam.png")
