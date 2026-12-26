#!/usr/bin/env python3
"""Fetch a production's cleared assets and write provenance records.

Usage: fetch.py production/<ID>/assets.json OUT_DIR
assets.json: {"video_id": "...", "assets": [{"id", "url", "kind": "image"|"pdf_page", "page": 1, "zoom": 2.5,
  "out": "file.png", "origin", "class", "licence", "author", "source_url", "shows", "story_beat", "attribution_text"}]}
Media is downloaded at build time and never committed. Every asset must carry origin, class, licence and source_url;
class must be "A" or "original" (schemas/shot-provenance.schema.json), otherwise the build stops.
Wikimedia Commons assets may give "commons_title" (File:...): the licence is then read again from the file's Commons metadata at
build time, must be a free licence (CC0, CC BY, CC BY-SA, public domain) and must match "licence_short" if given; the Commons
licence, artist and credit are written into the provenance record and the file is downloaded at "width" px (default 1600).
"kind": "generated" assets are original diagrams drawn on the runner: "script" (path in the repo) is run as
`python SCRIPT FIGURE OUT` and no download happens; "url" may then be the script path.
"""
import datetime, hashlib, html, json, pathlib, re, subprocess, sys, time, urllib.parse, urllib.request

UA = "Rebuild Research admin@rebuild-research.invalid"
FREE = re.compile(r"^(CC0.*|CC BY(-SA)? [0-9.]+( [a-z-]+)?|Public domain|PD[- ].*|No restrictions)$", re.I)
strip = lambda v: re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", html.unescape(str(v or "")))).strip()


def commons(title, width):
    q = urllib.parse.urlencode({"action": "query", "titles": title, "prop": "imageinfo", "iiprop": "url|extmetadata|size",
                                "iiurlwidth": str(width), "format": "json", "formatversion": 2})
    pg = json.loads(get("https://commons.wikimedia.org/w/api.php?" + q))["query"]["pages"][0]
    ii = (pg.get("imageinfo") or [None])[0]
    if not ii:
        raise SystemExit(f"Commons has no file {title}")
    md = ii.get("extmetadata", {})
    g = lambda k: strip(md.get(k, {}).get("value", ""))
    return {"page": ii["descriptionurl"], "download": ii.get("thumburl") or ii["url"], "original": ii["url"], "w": ii["width"], "h": ii["height"],
            "licence": g("LicenseShortName"), "licence_url": g("LicenseUrl"), "artist": g("Artist")[:200], "credit": g("Credit")[:300],
            "usage_terms": g("UsageTerms"), "restrictions": g("Restrictions"), "date": g("DateTimeOriginal") or g("DateTime")}


def get(url):
    for i in range(4):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=60) as r:
                return r.read()
        except Exception as e:
            if i == 3:
                raise
            print(f"retry {url}: {e}", file=sys.stderr)
            time.sleep(3 * (i + 1))


def main():
    spec = json.load(open(sys.argv[1], encoding="utf-8"))
    out = pathlib.Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True)
    recs, cache = [], {}
    now = datetime.datetime.now(datetime.timezone.utc).isoformat(timespec="seconds")
    for a in spec["assets"]:
        for k in ("id", "url", "out", "origin", "class", "licence", "source_url", "shows", "story_beat"):
            if not a.get(k):
                raise SystemExit(f"asset {a.get('id')}: missing {k}")
        if a["class"] not in ("A", "original"):
            raise SystemExit(f"asset {a['id']}: class {a['class']} is not cleared")
        dst = out / a["out"]
        cm = None
        if a.get("kind") == "generated":
            subprocess.run([sys.executable, a["script"], a["figure"], str(dst)], check=True)
            recs.append({"video_id": spec["video_id"], "shot_id": a["id"], "story_beat": a["story_beat"], "origin": a["origin"], "class": a["class"],
                         "source_url": a["source_url"], "licence": a["licence"], "author": a.get("author", ""), "attribution_text": a.get("attribution_text", ""),
                         "retrieved_at": now, "shows": a["shows"], "matches_story": True, "modifications": "original drawing generated at build time",
                         "generator": f'{a["script"]} {a["figure"]}', "facts_from": a.get("facts_from", []), "sha256": hashlib.sha256(dst.read_bytes()).hexdigest()})
            print(f"drew {a['id']} -> {dst.name}")
            continue
        if a.get("commons_title"):
            cm = commons(a["commons_title"], a.get("width", 1600))
            if not FREE.match(cm["licence"]) or re.search(r"\bNC\b|\bND\b|fair use", cm["licence"], re.I):
                raise SystemExit(f"asset {a['id']}: Commons licence '{cm['licence']}' is not a free licence")
            if a.get("licence_short") and cm["licence"].lower() != a["licence_short"].lower():
                raise SystemExit(f"asset {a['id']}: Commons now says '{cm['licence']}', assets.json says '{a['licence_short']}'")
            a["url"] = cm["download"]
        data = cache.get(a["url"]) or get(a["url"])
        cache[a["url"]] = data
        if a.get("kind") == "pdf_page":
            import pymupdf
            doc = pymupdf.open(stream=data, filetype="pdf")
            pg = doc[a.get("page", 1) - 1]
            clip = pymupdf.Rect(*a["clip"]) if a.get("clip") else None
            pix = pg.get_pixmap(matrix=pymupdf.Matrix(a.get("zoom", 2.5), a.get("zoom", 2.5)), clip=clip, alpha=False)
            pix.save(str(dst))
        else:
            dst.write_bytes(data)
        recs.append({"video_id": spec["video_id"], "shot_id": a["id"], "story_beat": a["story_beat"], "origin": a["origin"], "class": a["class"],
                     "source_url": a["source_url"], "licence": a["licence"], "author": a.get("author", ""), "attribution_text": a.get("attribution_text", ""),
                     "retrieved_at": now, "shows": a["shows"], "matches_story": True, "modifications": a.get("modifications", "rendered/cropped for 9:16 framing"),
                     "download_url": a["url"], "sha256": hashlib.sha256(dst.read_bytes()).hexdigest()})
        if cm:
            recs[-1]["commons_check"] = {"checked_at": now, **{k: cm[k] for k in ("page", "licence", "licence_url", "artist", "credit", "usage_terms", "restrictions", "date", "original", "w", "h")}}
        print(f"ok {a['id']} -> {dst.name} ({dst.stat().st_size} bytes)")
    (out / "provenance.json").write_text(json.dumps(recs, indent=1), encoding="utf-8")


if __name__ == "__main__":
    main()
