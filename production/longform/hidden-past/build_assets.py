#!/usr/bin/env python3
"""assets.json from Commons search results (com*.json paths given as arguments). Picks are by exact file title."""
import html, json, os, re, sys
H = os.path.dirname(os.path.abspath(__file__))
PICK = {
 "potsdam": "Bundesarchiv Bild 183-S38324, Tag von Potsdam",
 "versailles": "Orpen, William (Sir) (RA) - The Signing of Peace",
 "hitler_early": "724053-000000 NSDAP Reichsparteitag Luitpoldhain",
 "inflation": "Bundesarchiv Bild 146-1971-109-42",
 
 "landsberg": "Hitler, Maurice, Kriebel, Hess, Weber",
 "campaign": "Bundesarchiv Bild 102-10313,",
 "bruning": "Bundesarchiv Bild 102-12408",
 "rally": "Bundesarchiv B 145 Bild-P046287",
 "sa": "Bundesarchiv Bild 102-13377,",
 "sa2": "Bundesarchiv Bild 137-048390",
 "papen": "Bundesarchiv Bild 102-13851,",
 "schleicher": "Bundesarchiv Bild 183-B0527-0001-020, Kurt von Schleicher.jpg",
 "hitler_1932": "Bundesarchiv Bild 102-13774, Adolf Hitler.jpg",
 "cabinet": "Bundesarchiv Bild 102-15348",
 "fire": "Bundesarchiv Bild 146-1977-148-19A",
 "wels": "Bundesarchiv Bild 102-13201",
 "oath": "Bundesarchiv Bild 102-16107",
 "torch": "Bundesarchiv Bild 102-02982A, Berlin, Fackelzug zur Machtergreifung Hitlers.jpg",
}
EXTRA = json.load(open(f"{H}/picks.json")) if os.path.exists(f"{H}/picks.json") else {}
PICK.update({k: v for k, v in EXTRA.items()})
rows = []
for f in sys.argv[1:]:
    for r in json.load(open(f)).values():
        if isinstance(r, list):
            rows += r
assets, missing = [], []
for k, prefix in PICK.items():
    hit = next((r for r in rows if prefix and r["title"][5:].startswith(prefix)), None)
    if not hit:
        missing.append(k); continue
    author = re.sub(r"(Unknown author)+", "Unknown author", html.unescape(hit["author"]).split("\n")[0])[:60] or "Unknown author"
    src = "Bundesarchiv" if "Bundesarchiv" in hit["title"] else "Wikimedia Commons"
    num = re.search(r"Bild[- ]([\w-]+)", hit["title"])
    credit = f"Bundesarchiv, Bild {num.group(1)} / {author} / {hit['licence']}" if src == "Bundesarchiv" and num else f"{author} / {hit['licence']} / Wikimedia Commons"
    ext = ".png" if hit["url"].lower().endswith(".png") else ".jpg"
    assets.append({"id": k, "type": "photo", "url": hit["url"], "page_url": hit["page_url"], "licence": hit["licence"], "author": author,
                   "credit": credit, "file": f"img/{k}{ext}", "title": hit["title"], "description": hit["desc"], "date": hit["date"]})
# Wikimedia refuses bulk downloads from CI runners, so downscaled copies are committed; url stays for provenance.
for a in assets:
    if os.path.exists(f"{H}/local/{a['file']}"):
        a["local"] = "local/" + a["file"]
A = "../../../platform/longform/v2/audio"
for i, (fn, title, page) in enumerate([
    ("MUSIC_DOC_WINTER", "Winter Reflections", "https://commons.wikimedia.org/wiki/File:Winter_Reflections_(ISRC_USUAN1100580).mp3"),
    ("MUSIC_DOC_PASSING", "On the Passing of Time", "https://commons.wikimedia.org/wiki/File:Kevin_MacLeod_-_On_the_Passing_of_Time.ogg"),
    ("MUSIC_DOC_HEART", "Heart of Nowhere", "https://commons.wikimedia.org/wiki/File:Heart_of_Nowhere_(MacLeod,_Kevin)_(ISRC_USUAN1400045).oga")]):
    assets.append({"id": ["bed-a", "bed-b", "bed-c"][i], "type": "audio", "local": f"{A}/music/{fn}.mp3", "page_url": page, "licence": "CC BY 3.0",
                   "author": "Kevin MacLeod", "credit": f'"{title}" by Kevin MacLeod (incompetech.com), CC BY 3.0', "file": f"audio/{fn}.mp3"})
assets.append({**assets[-3], "id": "bed-d", "file": "audio/closing.mp3"})
for i, fn, page, au in [("sfx-paper", "SFX_PAPER", "https://freesound.org/people/Eipeiknip/sounds/344433", "Eipeiknip"),
                        ("sfx-boom", "SFX_IMPACT", "https://freesound.org/people/AudioPapkin/sounds/430978", "AudioPapkin")]:
    assets.append({"id": i, "type": "audio", "local": f"{A}/sfx/{fn}.mp3", "page_url": page, "licence": "CC0 1.0", "author": au, "credit": f"{au}, CC0", "file": f"audio/{fn}.mp3"})
for i, fn, fam in [("font-serif", "serif-500", "Cormorant Garamond"), ("font-serif-b", "serif-700", "Cormorant Garamond"), ("font-sans", "sans-400", "Source Sans 3")]:
    assets.append({"id": i, "type": "font", "local": f"local/fonts/{fn}.woff2", "page_url": "https://fontsource.org", "licence": "SIL OFL 1.1", "author": fam, "credit": fam, "file": f"fonts/{fn}.woff2"})
json.dump(assets, open(f"{H}/assets.json", "w"), indent=1, ensure_ascii=False)
print(len(assets), "assets; missing:", missing)
