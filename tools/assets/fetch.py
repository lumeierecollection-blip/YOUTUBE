#!/usr/bin/env python3
"""Fetch a production's cleared assets and write provenance records.

Usage: fetch.py production/<ID>/assets.json OUT_DIR
assets.json: {"video_id": "...", "assets": [{"id", "url", "kind": "image"|"pdf_page", "page": 1, "zoom": 2.5,
  "out": "file.png", "origin", "class", "licence", "author", "source_url", "shows", "story_beat", "attribution_text"}]}
Media is downloaded at build time and never committed. Every asset must carry origin, class, licence and source_url;
class must be "A" or "original" (schemas/shot-provenance.schema.json), otherwise the build stops.
"""
import datetime, hashlib, json, pathlib, sys, time, urllib.request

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
        data = cache.get(a["url"]) or get(a["url"])
        cache[a["url"]] = data
        dst = out / a["out"]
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
        print(f"ok {a['id']} -> {dst.name} ({dst.stat().st_size} bytes)")
    (out / "provenance.json").write_text(json.dumps(recs, indent=1), encoding="utf-8")


if __name__ == "__main__":
    main()
