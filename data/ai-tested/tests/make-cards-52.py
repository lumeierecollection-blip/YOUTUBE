"""Builds the data cards for AI Tested Short 52 (magpie) from what was fetched on 2026-12-14:
the GitHub API record of yetone/magpie (stars, licence) and its README (the supported-agents list and the privacy sentence).
Every number and quote is read from the fetched files and asserted here, so a changed source fails loudly instead of rendering.
usage: python make-cards-52.py <repo.json> <README.md> <out_dir>"""
import json, re, sys, textwrap
from PIL import Image, ImageDraw, ImageFont

repo = json.load(open(sys.argv[1], encoding="utf8")); readme = open(sys.argv[2], encoding="utf8").read(); out = sys.argv[3]
F = "C:/Windows/Fonts/"
def font(n, s): return ImageFont.truetype(F + n, s)

# 1. Repo card: name, stars, licence, as the API returned them.
stars, lic = repo["stargazers_count"], repo["license"]["spdx_id"]
assert repo["full_name"] == "yetone/magpie" and stars >= 48000 and lic == "MIT", (stars, lic)
im = Image.new("RGB", (580, 250), "white"); d = ImageDraw.Draw(im)
d.text((26, 20), "github.com  ·  GitHub API, 14 Dec 2026", font=font("arial.ttf", 22), fill="#666")
d.text((26, 62), repo["full_name"], font=font("arialbd.ttf", 44), fill="#111")
d.text((26, 128), f"{stars:,} GitHub stars", font=font("arialbd.ttf", 40), fill="#111")
d.text((26, 188), f"{lic} licence  ·  open source", font=font("arial.ttf", 28), fill="#333")
im.save(f"{out}/repo-card.png")

# 2. Every agent the README lists under "Supported agents", as chips.
block = readme.split("## Supported agents", 1)[1].split("</table>", 1)[0]
names = [n.strip() for n in re.sub(r"<[^>]+>", " ", block).replace("\n", " ").split("·") if n.strip()]
assert len(names) >= 100, len(names)
W, pad, x, y, rows = 580, 10, 10, 10, []
f = font("arialbd.ttf", 15); im = Image.new("RGB", (W, 900), "white"); d = ImageDraw.Draw(im)
for n in names:
    tw = d.textlength(n, font=f) + 16
    if x + tw > W - pad: x, y = pad, y + 30
    d.rounded_rectangle((x, y, x + tw, y + 24), 5, fill="#111"); d.text((x + 8, y + 3), n, font=f, fill="white"); x += tw + 6
im = im.crop((0, 0, W, y + 34)); im.save(f"{out}/agents-chips.png")

# 3. The privacy sentence, quoted from the README (it is off by default; the narration says "once you switch it on").
q = "keys, passwords and emails in a prompt are masked on your computer before the request leaves it"
assert q in readme and "it's off by default" in readme
lines = textwrap.wrap(q[0].upper() + q[1:] + ".", 30)
im = Image.new("RGB", (580, int(70 + 38 * len(lines) + 30)), "white"); d = ImageDraw.Draw(im)
d.text((24, 18), "magpie README · Settings → Privacy (off by default)", font=font("arial.ttf", 21), fill="#666")
for i, l in enumerate(lines): d.text((24, 62 + 38 * i), l, font=font("arialbd.ttf", 30), fill="#111")
im.save(f"{out}/privacy-quote.png")
print(f"stars {stars}, licence {lic}, agents {len(names)}")
