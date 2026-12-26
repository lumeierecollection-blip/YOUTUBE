#!/usr/bin/env python3
"""Fetch a production's cleared assets and write provenance records.

Usage: fetch.py production/<ID>/assets.json OUT_DIR
assets.json: {"video_id": "...", "assets": [{"id", "url", "kind": "image"|"pdf_page", "page": 1, "zoom": 2.5,
  "out": "file.png", "origin", "class", "licence", "author", "source_url", "shows", "story_beat", "attribution_text"}]}
Media is downloaded at build time and never committed. Every asset must carry origin, class, licence and source_url;
class must be "A" or "original" (schemas/shot-provenance.schema.json), otherwise the build stops.

Optional fields (added for TLC-S2, backward compatible):
  "commons": ["File:A.jpg", "File:B.jpg"]  Wikimedia Commons candidates, tried in order. The licence is read from the Commons
      API (extmetadata) at build time and must be public domain, CC0, CC BY or CC BY-SA, otherwise the next candidate is tried
      and the build stops when none passes. url, source_url, author, licence and attribution_text are then taken from Commons.
  "width": 1600                            Commons thumbnail width to download.
  "clip_find": "phrase", "clip_pad": [x0, above, x1, below]  (pdf_page) render only a band of the page around the phrase:
      x0/x1 in PDF points, above/below = points above the first and below the last match.
  "marks": {"name": "phrase", ...}         (pdf_page) write the phrase's boxes, as fractions of the rendered image, to
      OUT_DIR/boxes.js as window.BOXES["<asset id>:<name>"] = [[x, y, w, h], ...]; stills.html highlights take find: "<id>:<name>".
"""
import datetime, hashlib, html, json, pathlib, re, sys, time, urllib.parse, urllib.request

UA = "Rebuild Research admin@rebuild-research.invalid"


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


FREE = re.compile(r"^(public domain|pd\b|pd-|cc0|cc[ -]by(-sa)?[ -]\d)", re.I)


def commons_pick(a):
    """Return (file_title, info) for the first candidate whose Commons licence is free, with provenance fields."""
    tried = []
    for title in a["commons"]:
        q = urllib.parse.urlencode({"action": "query", "titles": title, "prop": "imageinfo", "format": "json",
                                    "iiprop": "url|size|extmetadata|mime", "iiurlwidth": a.get("width", 1600)})
        try:
            d = json.loads(get("https://commons.wikimedia.org/w/api.php?" + q))
        except Exception as e:
            tried.append(f"{title}: api error {e}"); continue
        pg = next(iter(d.get("query", {}).get("pages", {}).values()), {})
        ii = (pg.get("imageinfo") or [None])[0]
        if not ii:
            tried.append(f"{title}: not found"); continue
        md = {k: html.unescape(re.sub(r"<[^>]+>", "", str(v.get("value", "")))).strip() for k, v in ii.get("extmetadata", {}).items()}
        lic = md.get("LicenseShortName", "")
        if not FREE.match(lic) or "fair use" in lic.lower() or "non-free" in md.get("UsageTerms", "").lower():
            tried.append(f"{title}: licence '{lic}' not accepted"); continue
        return pg.get("title", title), ii, md, tried
    raise SystemExit(f"asset {a['id']}: no Commons candidate passed: {tried}")


def main():
    spec = json.load(open(sys.argv[1], encoding="utf-8"))
    out = pathlib.Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True)
    recs, cache, boxes, warn = [], {}, {}, []
    now = datetime.datetime.now(datetime.timezone.utc).isoformat(timespec="seconds")
    for a in spec["assets"]:
        if a.get("commons"):
            title, ii, md, tried = commons_pick(a)
            artist = md.get("Artist", "") or "unknown"
            lic = md.get("LicenseShortName", "")
            a.update({"url": ii.get("thumburl") or ii["url"], "source_url": ii.get("descriptionurl", ""), "author": artist,
                      "licence": f"{lic} (read from the Commons API at build time)" + (f", {md['LicenseUrl']}" if md.get("LicenseUrl") else ""),
                      "attribution_text": a.get("attribution_text") or f"{artist} / Wikimedia Commons, {lic}",
                      "commons_file": title, "commons_tried": tried, "commons_restrictions": md.get("Restrictions", ""),
                      "commons_credit": md.get("Credit", "")[:300], "commons_date": md.get("DateTimeOriginal", "")[:80],
                      "commons_description": md.get("ImageDescription", "")[:400],
                      "original_size": [ii.get("width"), ii.get("height")]})
        for k in ("id", "url", "out", "origin", "class", "licence", "source_url", "shows", "story_beat"):
            if not a.get(k):
                raise SystemExit(f"asset {a.get('id')}: missing {k}")
        if a["class"] not in ("A", "original"):
            raise SystemExit(f"asset {a['id']}: class {a['class']} is not cleared")
        data = cache.get(a["url"]) or get(a["url"])
        cache[a["url"]] = data
        dst = out / a["out"]
        if a.get("kind") == "pdf_page":
            import pymupdf
            doc = pymupdf.open(stream=data, filetype="pdf")
            pno = a.get("page", 1) - 1
            if a.get("page_find"):
                found = [i for i in range(len(doc)) if doc[i].search_for(a["page_find"])]
                if found:
                    pno = found[0]; a["page"] = pno + 1
                else:
                    warn.append(f"{a['id']}: page phrase not found, page {pno + 1} used"); print(warn[-1], file=sys.stderr)
            pg = doc[pno]
            clip = pymupdf.Rect(*a["clip"]) if a.get("clip") else None
            if a.get("clip_find"):
                hits = pg.search_for(a["clip_find"])
                if not hits:
                    warn.append(f"{a['id']}: clip phrase not found, full page used"); print(warn[-1], file=sys.stderr)
                else:
                    x0, up, x1, down = a.get("clip_pad", [60, 90, 560, 140])
                    clip = pymupdf.Rect(x0, max(0, hits[0].y0 - up), x1, min(pg.rect.y1, hits[-1].y1 + down))
            area = clip or pg.rect
            for name, phrase in (a.get("marks") or {}).items():
                hits = [r & area for r in pg.search_for(phrase) if r.intersects(area)]
                if not hits:
                    warn.append(f"{a['id']}:{name}: phrase not found"); print(warn[-1], file=sys.stderr); continue
                boxes[f"{a['id']}:{name}"] = [[round((r.x0 - area.x0) / area.width, 4), round((r.y0 - area.y0) / area.height, 4),
                                               round(r.width / area.width, 4), round(r.height / area.height, 4)] for r in hits]
            pix = pg.get_pixmap(matrix=pymupdf.Matrix(a.get("zoom", 2.5), a.get("zoom", 2.5)), clip=clip, alpha=False)
            pix.save(str(dst))
        else:
            dst.write_bytes(data)
        recs.append({"video_id": spec["video_id"], "shot_id": a["id"], "story_beat": a["story_beat"], "origin": a["origin"], "class": a["class"],
                     "source_url": a["source_url"], "licence": a["licence"], "author": a.get("author", ""), "attribution_text": a.get("attribution_text", ""),
                     "retrieved_at": now, "shows": a["shows"], "matches_story": True, "modifications": a.get("modifications", "rendered/cropped for 9:16 framing"),
                     "download_url": a["url"], "sha256": hashlib.sha256(dst.read_bytes()).hexdigest(),
                     **{k: a[k] for k in ("commons_file", "commons_tried", "commons_restrictions", "commons_credit", "commons_date", "commons_description", "original_size", "page", "clip_find") if k in a}})
        print(f"ok {a['id']} -> {dst.name} ({dst.stat().st_size} bytes)")
    (out / "provenance.json").write_text(json.dumps(recs, indent=1), encoding="utf-8")
    (out / "boxes.js").write_text("window.BOXES=" + json.dumps(boxes) + ";\nwindow.BOX_WARNINGS=" + json.dumps(warn) + ";\n", encoding="utf-8")


if __name__ == "__main__":
    main()
