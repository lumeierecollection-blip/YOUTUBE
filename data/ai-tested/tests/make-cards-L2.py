"""Cards for AI Tested long-form L2 (DeepSeek V4.1 Flash) from DeepSeek's own model card (tests/raw/ds-README.md, fetched 2026-12-15).
Every number is parsed from the card's benchmark table and asserted, so a changed source fails loudly. usage: python make-cards-L2.py <raw> <out>"""
import re, sys
from PIL import Image, ImageDraw, ImageFont

md = open(f"{sys.argv[1]}/ds-README.md", encoding="utf8").read(); out = sys.argv[2]
F = "C:/Windows/Fonts/"
def font(n, s): return ImageFont.truetype(F + n, s)
rows = {}
for line in md.splitlines():
    if line.startswith("| ") and not line.startswith("| :") and not line.startswith("| Benchmark") and not line.startswith("| Parameter") and not line.startswith("| `"):
        cells = [c.strip() for c in line.strip("|").split("|")]
        rows[cells[0]] = [float(re.sub(r"<[^>]+>|[*]", "", c)) for c in cells[1:]]
COLS = ["DS-V4.1-Flash-1214", "DS-V4.1-Flash-1017", "Minimax M4", "Kimi K3.1 Pro", "GPT 6.2 Sol", "Claude Opus 5.5"]
assert rows["OSWorld V2.1"][:2] == [83.3, 74.9] and rows["Terminal-Bench 4.1"][:2] == [61.1, 39.2] and rows["THU-ResearchMath"][:2] == [65.7, 42.7]

# 1. model card
im = Image.new("RGB", (580, 250), "white"); d = ImageDraw.Draw(im)
d.text((26, 20), "huggingface.co  ·  model card, 15 Dec 2026", font=font("arial.ttf", 22), fill="#666")
d.text((26, 62), "DeepSeek-V4.1-Flash-1214", font=font("arialbd.ttf", 38), fill="#111")
d.text((26, 128), "Open weights · MIT License", font=font("arialbd.ttf", 34), fill="#111")
d.text((26, 188), "context window: 1M tokens", font=font("arial.ttf", 28), fill="#333")
im.save(f"{out}/model-card.png")

# 2. before/after bars, one card per benchmark
def bars(name, label, fn):
    new, old = rows[name][0], rows[name][1]
    im = Image.new("RGB", (580, 300), "white"); d = ImageDraw.Draw(im)
    d.text((26, 18), label, font=font("arialbd.ttf", 34), fill="#111")
    d.text((26, 62), "DeepSeek's own table", font=font("arial.ttf", 22), fill="#666")
    for i, (lab, v, col) in enumerate([("previous (1017)", old, "#9aa0a6"), ("V4.1 Flash (1214)", new, "#111111")]):
        y = 110 + i * 90; w = int(500 * v / 100)
        d.rectangle((26, y, 26 + w, y + 54), fill=col); d.text((26, y + 58), f"{lab}", font=font("arial.ttf", 20), fill="#444")
        d.text((36 + w, y + 6), f"{v:g}", font=font("arialbd.ttf", 36), fill="#111")
    im.save(f"{out}/{fn}.png")
bars("OSWorld V2.1", "OSWorld: using a computer", "bars-osworld")
bars("Terminal-Bench 4.1", "Terminal-Bench: long command-line tasks", "bars-terminal")
bars("THU-ResearchMath", "Tsinghua research math", "bars-math")

# 3. where others lead
im = Image.new("RGB", (580, 250), "white"); d = ImageDraw.Draw(im)
d.text((26, 18), "Where others lead (same table)", font=font("arialbd.ttf", 30), fill="#111")
o, g = rows["OSWorld V2.1"], rows["THU-ResearchMath"]
assert o[5] == 87.2 and g[4] == 86.2
d.text((26, 80), f"OSWorld: Claude Opus 5.5  {o[5]:g}  vs  {o[0]:g}", font=font("arial.ttf", 28), fill="#222")
d.text((26, 140), f"Research math: GPT 6.2 Sol  {g[4]:g}  vs  {g[0]:g}", font=font("arial.ttf", 28), fill="#222")
im.save(f"{out}/others-lead.png")

# 4. how it was tested
assert "Claude Code harness" in md and "82 tasks without internet access" in md
im = Image.new("RGB", (580, 220), "#0d1117"); d = ImageDraw.Draw(im)
d.text((24, 20), "model card footnote", font=font("arial.ttf", 22), fill="#8b949e")
d.text((24, 64), "Coding agents: Claude Code harness", font=font("arialbd.ttf", 30), fill="white")
d.text((24, 120), "OSWorld: offline subset, 82 tasks,", font=font("arialbd.ttf", 30), fill="white")
d.text((24, 160), "no internet access", font=font("arialbd.ttf", 30), fill="white")
im.save(f"{out}/tested.png")

# 5. the Tom's Hardware headline, quoted
im = Image.new("RGB", (600, 250), "white"); d = ImageDraw.Draw(im)
d.text((24, 18), "Tom's Hardware  ·  headline", font=font("arial.ttf", 22), fill="#666")
for i, l in enumerate(["DeepSeek trained its newest AI on", "Huawei's Ascend 950DT alongside", "Nvidia GPUs: claims Ascend kernels", "run about 3.57x faster"]):
    d.text((24, 60 + i * 44), l, font=font("arialbd.ttf", 32), fill="#111")
im.save(f"{out}/toms-headline.png")
print("cards ok")
