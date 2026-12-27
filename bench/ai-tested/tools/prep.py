#!/usr/bin/env python3
"""AI Tested motion benchmark (issue #37): fetch the primary sources on the runner and write what the composition needs.

Sources (both US federal government works, public domain, 17 USC 105):
  - NTSB Highway Accident Report NTSB/HAR-19/03 (PDF)
  - NTSB investigative photo HWY18MH010 (same file AIT-S2 used, see production/AIT-S2/assets.json on seven/ai-tested-s1)

Writes to OUT:
  assets/photo.jpg, assets/page-v.png, assets/page-15.png, assets/page-16.png   (page renders at 4x)
  recon.json   every word with its box (fractions of the page) for the pages used, plus the page text,
               so every highlight and every chart value can be checked against the report itself
  hits.json    boxes of the exact phrases the benchmark highlights
  provenance.json
Nothing here is published; the run seals its outputs (platform/seven/seal.sh).
Usage: prep.py OUT
"""
import datetime, hashlib, json, pathlib, sys, time, urllib.request

UA = "Rebuild Research admin@rebuild-research.invalid"
PDF = "https://www.ntsb.gov/investigations/AccidentReports/Reports/HAR1903.pdf"
PHOTO = "https://www.ntsb.gov/investigations/PublishingImages/HWY18MH010-img.jpg"
# PDF page index (1-based) -> name. Printed page N = PDF page N+12 (checked by AIT-S2, evidence.md).
PAGES = {8: "page-v", 9: "page-vi", 13: "page-1", 25: "page-13", 27: "page-15", 28: "page-16", 29: "page-17", 34: "page-22"}
RENDER = {8, 9, 13, 25, 27, 28, 34}
PHRASES = ["The ADS detected the pedestrian 5.6 seconds before impact", "detected the pedestrian 5.6 seconds",
           "Selected parameters recorded", "Classification", "Vehicle", "Other", "Bicycle",
           "1-second period", "action suppression", "Action suppression", "emergency situation", "Highway Accident Report",
           "Collision Between Vehicle Controlled", "Executive Summary",
           # final Short (issue #41): sentences shown on screen, each line box measured from the PDF
           "pushing a bicycle by her side", "the pedestrian began walking across N. Mill Avenue where there was no crosswalk",
           "On March 18, 2018, at 9:58 p.m.", "in Tempe, Arizona",
           "it no longer considered the tracking history of that object when generating a new trajectory",
           "If the perception process changed the classification of a detected object",
           "ATG stated that it implemented action suppression because of concerns about false alarms",
           "all the Volvo ADAS components were automatically deactivated",
           "radars because they operated on the same frequencies",
           "the design of the system relied on the vehicle operator to take control of the vehicle",
           "streaming a television show using an application on her phone",
           "all a consequence of its inadequate safety culture", "inadequate safety culture"]


def get(url):
    for i in range(4):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": UA}), timeout=90) as r:
                return r.read()
        except Exception as e:  # noqa: BLE001
            print(f"retry {url}: {e}", file=sys.stderr)
            time.sleep(4 * (i + 1))
    raise SystemExit(f"download failed: {url}")


def main(out):
    import pymupdf
    out = pathlib.Path(out)
    (out / "assets").mkdir(parents=True, exist_ok=True)
    today = datetime.date.today().isoformat()
    pdf = get(PDF)
    photo = get(PHOTO)
    (out / "assets" / "photo.jpg").write_bytes(photo)
    d = pymupdf.open(stream=pdf, filetype="pdf")
    recon, hits = {"pdf": PDF, "sha256": hashlib.sha256(pdf).hexdigest(), "page_count": d.page_count, "pages": {}}, {}
    for p, name in PAGES.items():
        pg = d[p - 1]
        W, H = pg.rect.width, pg.rect.height
        recon["pages"][name] = {
            "pdf_page": p, "size_pt": [W, H], "text": pg.get_text("text"),
            "words": [[w[4], round(w[0] / W, 4), round(w[1] / H, 4), round((w[2] - w[0]) / W, 4), round((w[3] - w[1]) / H, 4),
                       w[5], w[6]] for w in pg.get_text("words")],
            "drawings": len(pg.get_drawings()),
        }
        for ph in PHRASES:
            for r in pg.search_for(ph):
                hits.setdefault(ph, []).append({"page": name, "box": [round(r.x0 / W, 4), round(r.y0 / H, 4),
                                                                       round(r.width / W, 4), round(r.height / H, 4)]})
        if p in RENDER:
            pg.get_pixmap(matrix=pymupdf.Matrix(4, 4), alpha=False).save(str(out / "assets" / f"{name}.png"))
    (out / "recon.json").write_text(json.dumps(recon, indent=1), encoding="utf-8")
    (out / "hits.json").write_text(json.dumps(hits, indent=1), encoding="utf-8")
    pd_lic = "Public domain (US federal government work, 17 USC 105): National Transportation Safety Board"
    prov = [
        {"id": "ntsb_photo", "file": "assets/photo.jpg", "source_url": PHOTO,
         "page_url": "https://www.ntsb.gov/investigations/Pages/HWY18MH010.aspx", "creator": "National Transportation Safety Board",
         "licence": pd_lic, "downloaded": today, "sha256": hashlib.sha256(photo).hexdigest(),
         "restrictions": "none; credit NTSB as courtesy", "use": "editorial opening, large central asset"},
    ] + [
        {"id": name, "file": f"assets/{name}.png", "source_url": PDF, "pdf_page": p,
         "creator": "National Transportation Safety Board", "licence": pd_lic, "downloaded": today,
         "sha256_pdf": recon["sha256"], "restrictions": "none", "use": "report page rendered by PyMuPDF at 4x"}
        for p, name in PAGES.items() if p in RENDER
    ]
    (out / "provenance.json").write_text(json.dumps(prov, indent=1), encoding="utf-8")
    print("prep ok", d.page_count, "pages;", {k: len(v) for k, v in hits.items()})


if __name__ == "__main__":
    main(sys.argv[1])
