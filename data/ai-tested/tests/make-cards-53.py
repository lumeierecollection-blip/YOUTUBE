"""Builds the data cards for AI Tested Short 53 (HyperFrames) from what was fetched on 2026-12-15:
the GitHub API record of heygen-com/hyperframes (stars, licence, owner) and its README (the tagline, the install command, the agents named).
Every number and quote is read from the fetched files and asserted here, so a changed source fails loudly instead of rendering.
usage: python make-cards-53.py <repo.json> <README.md> <out_dir>"""
import json, sys
from PIL import Image, ImageDraw, ImageFont

repo = json.load(open(sys.argv[1], encoding="utf8")); readme = open(sys.argv[2], encoding="utf8").read(); out = sys.argv[3]
F = "C:/Windows/Fonts/"
def font(n, s): return ImageFont.truetype(F + n, s)

# 1. Repo card: name, stars, licence, as the API returned them.
stars, lic = repo["stargazers_count"], repo["license"]["spdx_id"]
assert repo["full_name"] == "heygen-com/hyperframes" and stars >= 100000 and lic == "Apache-2.0", (stars, lic)
im = Image.new("RGB", (580, 250), "white"); d = ImageDraw.Draw(im)
d.text((26, 20), "github.com  ·  GitHub API, 15 Dec 2026", font=font("arial.ttf", 22), fill="#666")
d.text((26, 62), repo["full_name"], font=font("arialbd.ttf", 40), fill="#111")
d.text((26, 128), f"{stars:,} GitHub stars", font=font("arialbd.ttf", 40), fill="#111")
d.text((26, 188), "Apache 2.0  ·  open source  ·  by HeyGen", font=font("arial.ttf", 28), fill="#333")
im.save(f"{out}/repo-card.png")

# 2. The tagline and the one install command, quoted from the README.
assert "Write HTML. Render video. Built for agents." in readme
cmd = "npx skills add heygen-com/hyperframes"
assert cmd in readme
im = Image.new("RGB", (600, 260), "#0d1117"); d = ImageDraw.Draw(im)
d.text((24, 22), "README", font=font("arial.ttf", 22), fill="#8b949e")
d.text((24, 62), "Write HTML. Render video.", font=font("arialbd.ttf", 38), fill="#ffffff")
d.text((24, 110), "Built for agents.", font=font("arialbd.ttf", 38), fill="#ffffff")
d.rounded_rectangle((20, 178, 580, 236), 8, fill="#161b22", outline="#30363d", width=2)
d.text((36, 190), "$ " + cmd, font=font("consola.ttf", 26), fill="#7ee787")
im.save(f"{out}/command-card.png")

# 3. The agents the README names for the skills install.
agents = ["Claude Code", "Codex", "Cursor"]
for a in agents: assert a in readme, a
im = Image.new("RGB", (580, 120), "white"); d = ImageDraw.Draw(im); x = 14
for a in agents:
    w = d.textlength(a, font=font("arialbd.ttf", 30)) + 36
    d.rounded_rectangle((x, 30, x + w, 90), 30, fill="#111"); d.text((x + 18, 42), a, font=font("arialbd.ttf", 30), fill="white"); x += w + 14
im.save(f"{out}/agents-chips.png")
print("cards ok", stars)
