"""Builds the cards for AI Tested Short 45 (spell 'mountain' backwards) from data/longform/ai-tested/consistency-2026-12.json.
Nothing is typed by hand except the word, which is asserted against the saved question. usage: python make-cards-45.py <results.json> <out_dir>"""
import json, sys, textwrap
from PIL import Image, ImageDraw, ImageFont
res = json.load(open(sys.argv[1], encoding="utf8")); out = sys.argv[2]
F = "C:/Windows/Fonts/"
def font(n, s): return ImageFont.truetype(F + n, s)
W = 580
def get(model, qid):
    m = next(x for x in res["models"] if x["model"].startswith(model))
    return next(q for q in m["questions"] if q["id"] == qid)

q = get("qwen/", "reverse")
word = "mountain"
assert word in q["q"] and q["truth"] == word[::-1] == "niatnuom"

lines = textwrap.wrap(q["q"], 27)
H = 70 + 46 * len(lines)
im = Image.new("RGB", (W, H), "white"); d = ImageDraw.Draw(im)
d.text((24, 18), "The exact question, sent as typed", font=font("arial.ttf", 22), fill="#666")
y = 58
for line in lines:
    d.text((24, y), line, font=font("arialbd.ttf", 34), fill="#111"); y += 46
im.save(f"{out}/q-rev.png"); print("q-rev lines", len(lines), "H", H)

def tiles(name, txt, solid):
    n, tw, gap, th = len(txt), 54, 6, 78
    x0 = (W - (n * tw + (n - 1) * gap)) // 2
    im = Image.new("RGB", (W, th + 32), "white"); d = ImageDraw.Draw(im)
    for k, ch in enumerate(txt):
        x = x0 + k * (tw + gap)
        if solid:
            d.rounded_rectangle([x, 16, x + tw, 16 + th], 10, fill="#111"); col = "white"
        else:
            d.rounded_rectangle([x, 16, x + tw, 16 + th], 10, outline="#111", width=3, fill="white"); col = "#111"
        d.text((x + tw / 2, 16 + th / 2), ch, font=font("consolab.ttf", 48), fill=col, anchor="mm")
    im.save(f"{out}/{name}.png")
tiles("word", word, False); tiles("word-rev", word[::-1], True)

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

r = chips_card("a-qwen", "qwen/qwen3.8-27b", q)
assert r[0] == 0 and len(set(r[2])) == 8, r
r2 = chips_card("a-120b", "openai/gpt-oss-120b", get("openai/gpt-oss-120b", "reverse"))
assert r2[0] == 10
print("qwen", r, "120b", r2)

im = Image.new("RGB", (W, 150), "white"); d = ImageDraw.Draw(im)
d.text((24, 16), "qwen/qwen3.8-27b", font=font("consolab.ttf", 40), fill="#111")
d.text((24, 80), "run through the Groq API, default settings,", font=font("arial.ttf", 24), fill="#444")
d.text((24, 112), "same prompt sent ten times", font=font("arial.ttf", 24), fill="#444")
im.save(f"{out}/m-qwen.png")
