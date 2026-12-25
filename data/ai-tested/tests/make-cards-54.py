"""Cards for Short 54 (AI Tested first Short, 2026-12-25), drawn from the committed test results, never typed by hand.
usage: python make-cards-54.py <batch results.json> <on-camera ask-qwen.json> <out dir>
- answers.png    the ten answers the on-camera run got from qwen/qwen3.8-27b, each marked wrong or right against the computed truth
- prompt.png     the prompt exactly as it was sent
- scoreboard.png every Groq chat model's score on the same question in the earlier full run (10 tries each)
Fonts: Inter (fonts-inter) if installed, else DejaVu Sans. Palette: ink, grey, one restrained blue (right) and one orange (wrong)."""
import json, os, sys
from PIL import Image, ImageDraw, ImageFont

batch_path, ask_path, out = sys.argv[1:4]
os.makedirs(out, exist_ok=True)
INK, GREY, PAPER, BLUE, ORANGE, LINE = (17, 17, 17), (141, 141, 141), (250, 248, 246), (37, 99, 201), (217, 105, 43), (226, 222, 216)

def font(size, bold=False):
    for p in (["/usr/share/fonts/opentype/inter/Inter-Bold.otf", "/usr/share/fonts/truetype/inter/Inter-Bold.ttf"] if bold else ["/usr/share/fonts/opentype/inter/Inter-Regular.otf", "/usr/share/fonts/truetype/inter/Inter-Regular.ttf"]) + ["/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"]:
        if os.path.exists(p): return ImageFont.truetype(p, size)
    return ImageFont.load_default()

def mono(size):
    p = "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"
    return ImageFont.truetype(p, size) if os.path.exists(p) else font(size)

ask = json.load(open(ask_path))
batch = json.load(open(batch_path))
truth = ask["question"]["truth"]
runs = [r for r in ask["runs"] if r.get("counted")]

# 1. answers.png, 1100x1240
W, H = 1100, 1240
im = Image.new("RGB", (W, H), PAPER); d = ImageDraw.Draw(im)
d.text((60, 48), "mountain, spelled backwards", font=font(44, True), fill=INK)
d.text((60, 108), f"{ask['model']} · {len(runs)} tries", font=font(30), fill=GREY)
d.line((60, 168, W - 60, 168), fill=LINE, width=3)
for i, r in enumerate(runs):
    col, row = i // 5, i % 5
    x, y = 60 + col * 510, 200 + row * 150
    d.text((x, y + 10), f"{r['run']:>2}", font=mono(34), fill=GREY)
    d.text((x + 80, y), r["graded_answer"], font=mono(58), fill=INK)
    d.text((x + 430, y + 2), "✓" if r["correct"] else "✗", font=font(56, True), fill=BLUE if r["correct"] else ORANGE)
d.line((60, 960, W - 60, 960), fill=LINE, width=3)
d.text((60, 990), "right answer", font=font(34), fill=GREY)
d.text((60, 1040), truth, font=mono(96), fill=BLUE)
d.text((W - 60, 1180), "Groq API · 25 Dec 2026", font=font(26), fill=GREY, anchor="rs")
im.save(os.path.join(out, "answers.png"))

# 2. prompt.png, 1100x560
W, H = 1100, 440
im = Image.new("RGB", (W, H), PAPER); d = ImageDraw.Draw(im)
d.text((60, 48), "The prompt, sent as is", font=font(34), fill=GREY)
words, lines, cur = ask["question"]["q"].split(), [], ""
for w in words:
    if d.textlength((cur + " " + w).strip(), font=font(58, True)) > W - 120: lines.append(cur); cur = w
    else: cur = (cur + " " + w).strip()
lines.append(cur)
for i, l in enumerate(lines): d.text((60, 120 + i * 78), l, font=font(58, True), fill=INK)
d.text((60, H - 70), "No system prompt · default settings", font=font(30), fill=GREY)
im.save(os.path.join(out, "prompt.png"))

# 3. scoreboard.png, 1100x760, from the full run (every Groq chat model, same question)
qid = ask["question"]["id"]
rows = []
for m in batch["models"]:
    q = next(x for x in m["questions"] if x["id"] == qid)
    rows.append((m["model"], q["correct"], q["valid"]))
rows.sort(key=lambda r: (-r[1], r[0]))
W, H = 1100, 200 + 130 * len(rows) + 60
im = Image.new("RGB", (W, H), PAPER); d = ImageDraw.Draw(im)
d.text((60, 48), "Same prompt, every Groq chat model", font=font(40, True), fill=INK)
d.text((60, 104), f"{batch['runs']} tries each · earlier run, 25 Dec 2026", font=font(30), fill=GREY)
for i, (name, ok, n) in enumerate(rows):
    y = 200 + i * 130
    d.text((60, y), name, font=mono(34), fill=INK)
    bx, bw = 60, W - 300
    d.rounded_rectangle((bx, y + 52, bx + bw, y + 92), radius=12, fill=LINE)
    if ok: d.rounded_rectangle((bx, y + 52, bx + int(bw * ok / max(n, 1)), y + 92), radius=12, fill=BLUE)
    d.text((W - 60, y + 72), f"{ok}/{n}", font=font(52, True), fill=BLUE if ok else ORANGE, anchor="rm")
im.save(os.path.join(out, "scoreboard.png"))
print("cards written to", out, [r[:2] for r in rows])
