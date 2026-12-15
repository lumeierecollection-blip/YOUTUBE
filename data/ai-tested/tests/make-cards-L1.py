"""Repo cards for AI Tested long-form L1 ("5 Free Tools That Give Claude Code New Skills") from the GitHub API records fetched 2026-12-15
(data/ai-tested/tests/raw/<repo>-repo.json). Every number is read from those files and asserted, so a changed source fails loudly.
magpie and HyperFrames reuse the cards made for Shorts 52 and 53. usage: python make-cards-L1.py <raw_dir> <out_dir>"""
import json, sys
from PIL import Image, ImageDraw, ImageFont

raw, out = sys.argv[1], sys.argv[2]
F = "C:/Windows/Fonts/"
def font(n, s): return ImageFont.truetype(F + n, s)
CARDS = [  # file stem, full name, minimum stars, licence line (as the repo states it)
    ("earshot", "Leonxlnx/earshot", 7000, "MIT licence  ·  open source"),
    ("reanimate", "NiazMorshed2007/reanimate", 3800, "MIT licence  ·  open source"),
    ("lumina-sfx", "LuminaBench/lumina-sfx", 300, "Free for videos and games, no credit"),
]
for stem, name, floor, lic in CARDS:
    r = json.load(open(f"{raw}/{stem}-repo.json", encoding="utf8"))
    assert r["full_name"] == name and r["stargazers_count"] >= floor, (name, r["stargazers_count"])
    if "MIT" in lic: assert (r.get("license") or {}).get("spdx_id") == "MIT", name
    im = Image.new("RGB", (580, 250), "white"); d = ImageDraw.Draw(im)
    d.text((26, 20), "github.com  ·  GitHub API, 15 Dec 2026", font=font("arial.ttf", 22), fill="#666")
    d.text((26, 62), name, font=font("arialbd.ttf", 38 if len(name) < 24 else 32), fill="#111")
    d.text((26, 128), f"{r['stargazers_count']:,} GitHub stars", font=font("arialbd.ttf", 40), fill="#111")
    d.text((26, 188), lic, font=font("arial.ttf", 28), fill="#333")
    im.save(f"{out}/{stem}-card.png")
    print(stem, r["stargazers_count"])
