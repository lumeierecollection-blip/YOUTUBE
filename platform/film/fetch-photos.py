#!/usr/bin/env python3
"""Fetch real photos from Wikimedia Commons, record licence + author, cut the subject out with rembg.
Usage: fetch-photos.py <photos.json> <outdir>
photos.json: [{"title": "File:...jpg", "out": "name"}]. Refuses any file whose licence is not on the allow list."""
import json, sys, os, re, io, urllib.request, urllib.parse, html

ALLOW = re.compile(r"^(CC BY(-SA)? [0-9.]+|CC0.*|Public domain|PD.*)$", re.I)
UA = {"User-Agent": "yt-pipeline-film/1.0 (research; contact via repo)"}

def get(url):
    return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60).read()

def main():
    spec, outdir = json.load(open(sys.argv[1])), sys.argv[2]
    os.makedirs(outdir, exist_ok=True)
    from rembg import remove, new_session
    from PIL import Image
    sess = new_session("u2net_human_seg")
    credits = {}
    for p in spec:
        q = urllib.parse.urlencode({"action": "query", "titles": p["title"], "prop": "imageinfo", "iiprop": "url|extmetadata|size",
                                    "iiurlwidth": 1400, "iiextmetadatafilter": "LicenseShortName|Artist|Credit|LicenseUrl", "format": "json"})
        d = json.loads(get("https://commons.wikimedia.org/w/api.php?" + q))
        page = next(iter(d["query"]["pages"].values()))
        info = page["imageinfo"][0]; m = info["extmetadata"]
        lic = m.get("LicenseShortName", {}).get("value", "")
        if not ALLOW.match(lic):
            print("REFUSED", p["title"], "licence:", lic or "none recorded"); sys.exit(6)
        artist = html.unescape(re.sub(r"<[^>]+>", "", m.get("Artist", {}).get("value", "unknown"))).strip()
        raw = get(info["thumburl"])
        im = Image.open(io.BytesIO(raw)).convert("RGBA")
        cut = remove(im, session=sess)
        bbox = cut.getchannel("A").point(lambda a: 255 if a > 40 else 0).getbbox()
        cut = cut.crop(bbox)
        cut.save(os.path.join(outdir, p["out"] + ".png"))
        credits[p["out"]] = {"title": p["title"], "page": info["descriptionurl"], "license": lic, "author": artist, "size": cut.size}
        print("OK", p["title"], lic, artist, cut.size)
    json.dump(credits, open(os.path.join(outdir, "credits.json"), "w"), indent=2)

main()
