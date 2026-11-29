"""Builds the cards for AI Tested Short 43 from the saved results in 2026-11-29-groq.json (nothing typed by hand).
usage: python make-cards-43.py <results.json> <out_dir>"""
import json, sys
from PIL import Image, ImageDraw, ImageFont
res = json.load(open(sys.argv[1], encoding="utf8")); out = sys.argv[2]
F = "C:/Windows/Fonts/"
def font(n, s): return ImageFont.truetype(F + n, s)
W = 580
def get(model, qid):
    m = next(x for x in res["models"] if x["model"].startswith(model))
    return next(q for q in m["questions"] if q["id"] == qid)

def prompt_card(name, text, sub, H=170):
    im = Image.new("RGB", (W, H), "white"); d = ImageDraw.Draw(im)
    d.text((24, 18), sub, font=font("arial.ttf", 22), fill="#666")
    y = 58
    for line in text:
        d.text((24, y), line, font=font("arialbd.ttf", 34), fill="#111"); y += 46
    im.save(f"{out}/{name}.png")

def chips_card(name, model, q):
    ans = [a["raw"].strip() for a in q["answers"]]
    ok = [a == q["truth"] or a.replace(",", "") == q["truth"] for a in ans]
    cols, cw, ch, pad = 2, 262, 44, 12
    rows = (len(ans) + 1) // 2
    H = 78 + rows * (ch + pad) + 12
    im = Image.new("RGB", (W, H), "white"); d = ImageDraw.Draw(im)
    d.text((24, 16), model, font=font("consolab.ttf", 28), fill="#111")
    d.text((24, 50), f"answers 1 to {len(ans)}, in the order received", font=font("arial.ttf", 20), fill="#666")
    for k, a in enumerate(ans):
        x = 24 + (k % cols) * (cw + 8); y = 84 + (k // cols) * (ch + pad)
        if ok[k]:
            d.rounded_rectangle([x, y, x + cw, y + ch], 10, outline="#111", width=3, fill="white"); col = "#111"
        else:
            d.rounded_rectangle([x, y, x + cw, y + ch], 10, fill="#111"); col = "white"
        d.text((x + 16, y + 6), a, font=font("consolab.ttf", 28), fill=col)
    im.save(f"{out}/{name}.png")
    return sum(ok), len(ok)

prompt_card("q-sub", ["What is 8.8 minus 8.11?", "Answer with only the number."], "The exact question, sent as typed")
prompt_card("q-mult", ["What is 12345 times 6789?", "Answer with only the number,", "no commas."], "The exact question, sent as typed", 215)
a = chips_card("a-120b", "openai/gpt-oss-120b", get("openai/gpt-oss-120b", "sub"))
b = chips_card("a-20b", "openai/gpt-oss-20b", get("openai/gpt-oss-20b", "sub"))
c = chips_card("a-mult", "openai/gpt-oss-120b", get("openai/gpt-oss-120b", "mult"))
im = Image.new("RGB", (W, 150), "white"); d = ImageDraw.Draw(im)
d.text((24, 16), "openai/gpt-oss-120b", font=font("consolab.ttf", 36), fill="#111")
d.text((24, 70), "run through the Groq API, default settings,", font=font("arial.ttf", 24), fill="#444")
d.text((24, 102), "same prompt sent ten times", font=font("arial.ttf", 24), fill="#444")
im.save(f"{out}/m-120b.png")
print("sub 120b right/total", a, "sub 20b", b, "mult 120b", c)
