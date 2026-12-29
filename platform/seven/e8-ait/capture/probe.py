"""Find hidden prompts in the arXiv PDFs listed in arXiv:2507.06185 and render the page as a reader sees it. Nothing is typed in by hand."""
import fitz, json, sys, urllib.request, time, pathlib
out = pathlib.Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
ids = "2505.22998v1 2506.01324v1 2406.17241v3 2408.13940v3 2501.13461v1 2506.03074v1 2502.19918v2 2505.15075v1 2506.13901v1 2505.11718v1 2506.00418v1 2501.08667v1".split()
res = []
for i in ids:
    p = out / f"{i}.pdf"
    try:
        rq = urllib.request.Request(f"https://arxiv.org/pdf/{i}", headers={"User-Agent": "Mozilla/5.0 (editorial capture)"})
        p.write_bytes(urllib.request.urlopen(rq, timeout=60).read())
        d = fitz.open(p)
    except Exception as e:
        res.append({"id": i, "error": str(e)}); continue
    r = {"id": i, "pages": len(d), "title": d.metadata.get("title"), "hits": []}
    for n, pg in enumerate(d):
        t = pg.get_text().upper()
        if "POSITIVE REVIEW" in t or "RECOMMEND ACCEPTING" in t:
            for b in pg.get_text("dict")["blocks"]:
                for l in b.get("lines", []):
                    for s in l["spans"]:
                        if s["color"] == 0xFFFFFF or s["size"] < 2 or "POSITIVE REVIEW" in s["text"].upper():
                            r["hits"].append({"page": n + 1, "text": s["text"], "color": hex(s["color"]), "size": round(s["size"], 2), "bbox": [round(x, 1) for x in s["bbox"]]})
            pg.get_pixmap(dpi=110).save(out / f"{i}-p{n+1}.png")
    res.append(r); time.sleep(3)
json.dump(res, open(out / "probe.json", "w"), indent=1)
for r in res: print(json.dumps(r)[:1500])
