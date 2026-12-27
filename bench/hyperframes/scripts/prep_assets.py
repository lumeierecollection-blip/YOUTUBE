#!/usr/bin/env python3
"""Fetch and prepare every external asset for the HyperFrames bench (issue 35), with provenance.
Usage: prep_assets.py <repo-root> <bench-dir>
- NTSB HAR-19/03 (US federal work, public domain): renders two pages and records the exact pixel boxes of the quoted
  clauses with PyMuPDF, so highlights land on the real words.
- Wikimedia Commons clip "Jane M. Byrne Interchange Traffic.webm": licence read from the Commons API at download time;
  the job stops if it is not a free licence.
- Existing repo narration data/ai-tested/shorts-v5/if/audio/24.{mp3,vtt}: copied, VTT parsed to word timings.
Writes <bench>/projects/*/assets/ and <bench>/provenance.json. Nothing here is committed: media stays on the runner.
"""
import hashlib, json, os, re, shutil, subprocess, sys, urllib.parse, urllib.request, datetime
import fitz  # PyMuPDF

repo, bench = sys.argv[1], sys.argv[2]
today = datetime.date.today().isoformat()
UA = {"User-Agent": "hyperframes-bench/1.0 (GitHub Actions; benchmark render)"}
prov = []

def get(url, dest):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=120) as r, open(dest, "wb") as f:
        shutil.copyfileobj(r, f)
    return hashlib.sha256(open(dest, "rb").read()).hexdigest()

# ---- 1. NTSB report pages ------------------------------------------------------------------------------------
doc_assets = os.path.join(bench, "projects/doc/assets"); os.makedirs(doc_assets, exist_ok=True)
pdf_url = "https://www.ntsb.gov/investigations/AccidentReports/Reports/HAR1903.pdf"
pdf = os.path.join(bench, "work-HAR1903.pdf")
sha = get(pdf_url, pdf)
d = fitz.open(pdf)
targets = {
  "p1": ["The ADS detected the pedestrian 5.6 seconds before impact."],
  "p2": ["Action suppression begins", "Action suppression ends", "Classification: Vehicle"],
}
SCALE = 2.0
hits = {}
for key, phrases in targets.items():
    page_no = None
    for i, pg in enumerate(d):
        if pg.search_for(phrases[0]):
            page_no = i; break
    if page_no is None:
        sys.exit(f"phrase not found in PDF: {phrases[0]}")
    pg = d[page_no]
    pix = pg.get_pixmap(matrix=fitz.Matrix(SCALE, SCALE), alpha=False)
    out = os.path.join(doc_assets, f"ntsb-{key}.png"); pix.save(out)
    boxes = []
    for ph in phrases:
        for r in pg.search_for(ph):
            boxes.append({"phrase": ph, "x": r.x0 * SCALE, "y": r.y0 * SCALE, "w": (r.x1 - r.x0) * SCALE, "h": (r.y1 - r.y0) * SCALE})
    hits[key] = {"pdf_page_index": page_no, "printed_label": pg.get_label() or str(page_no + 1),
                 "width": pix.width, "height": pix.height, "boxes": boxes}
with open(os.path.join(doc_assets, "doc-hits.js"), "w") as f:
    f.write("window.DOC = " + json.dumps(hits) + ";\n")
prov.append({"asset": "projects/doc/assets/ntsb-p1.png, ntsb-p2.png (+ doc-hits.js boxes)", "source_url": pdf_url,
  "creator": "National Transportation Safety Board", "title": "Collision Between Vehicle Controlled by Developmental Automated Driving System and Pedestrian, Tempe, Arizona, March 18, 2018 (NTSB/HAR-19/03)",
  "licence": "US federal government work, public domain (17 U.S.C. 105)", "download_date": today, "sha256_pdf": sha,
  "pages": {k: v["printed_label"] for k, v in hits.items()}, "restrictions": "none; no endorsement implied", "use": "document scene, clause highlights"})

# ---- 2. Wikimedia Commons footage ---------------------------------------------------------------------------------
title = "File:Jane M. Byrne Interchange Traffic.webm"
api = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode({"action": "query", "titles": title, "prop": "imageinfo",
      "iiprop": "url|extmetadata|sha1|size", "format": "json"})
info = json.load(urllib.request.urlopen(urllib.request.Request(api, headers=UA), timeout=60))
ii = next(iter(info["query"]["pages"].values()))["imageinfo"][0]
md = ii["extmetadata"]
lic = md.get("LicenseShortName", {}).get("value", "")
if not re.search(r"^(CC BY|CC0|Public domain|CC BY-SA)", lic, re.I):
    sys.exit(f"footage licence not free: {lic!r}")
webm = os.path.join(bench, "work-traffic.webm"); fsha = get(ii["url"], webm)
clip = os.path.join(doc_assets, "traffic.mp4")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", "4", "-t", "6", "-i", webm, "-an", "-vf", "scale=1280:-2,fps=30",
                "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", clip], check=True)
artist = re.sub("<[^>]+>", "", md.get("Artist", {}).get("value", "")).strip()
prov.append({"asset": "projects/doc/assets/traffic.mp4 (6 s from 0:04, scaled to 1280 wide, no audio)", "source_url": ii["descriptionurl"],
  "file_url": ii["url"], "creator": artist, "licence": lic, "licence_url": md.get("LicenseUrl", {}).get("value", ""),
  "download_date": today, "sha256_original": fsha, "restrictions": "attribution and ShareAlike for derivatives (if CC BY-SA)",
  "use": "real-footage integration test inside a layered frame; labelled on screen as Chicago traffic, not the Tempe crash",
  "attribution": f"{artist}, {lic}, via Wikimedia Commons"})

# ---- 3. Existing narration + word VTT -------------------------------------------------------------------------------
cap_assets = os.path.join(bench, "projects/captions/assets"); os.makedirs(cap_assets, exist_ok=True)
src = os.path.join(repo, "data/ai-tested/shorts-v5/if/audio")
shutil.copy(os.path.join(src, "24.mp3"), os.path.join(cap_assets, "narration.mp3"))
words = []
for m in re.finditer(r"(\d+):(\d+):([\d.]+) --> (\d+):(\d+):([\d.]+)\s*\n(.+)", open(os.path.join(src, "24.vtt")).read()):
    s = int(m[1]) * 3600 + int(m[2]) * 60 + float(m[3]); e = int(m[4]) * 3600 + int(m[5]) * 60 + float(m[6])
    if e <= 10.8: words.append({"w": m[7].strip(), "s": round(s, 3), "e": round(e, 3)})
with open(os.path.join(cap_assets, "words.js"), "w") as f:
    f.write("window.WORDS = " + json.dumps(words) + ";\n")
prov.append({"asset": "projects/captions/assets/narration.mp3 + words.js", "source_url": "repo: data/ai-tested/shorts-v5/if/audio/24.mp3 and 24.vtt",
  "creator": "existing AI Tested narration in this repository (TTS output; engine not recorded next to the file)", "licence": "project's own output",
  "download_date": today, "restrictions": "none", "use": "audio + word-timed captions test, first 10.8 s (words up to 'build')",
  "facts_source": "TweakTown, 10 Nov 2026, https://www.tweaktown.com/news/114611/saltline-is-a-playable-fps-created-by-anthropics-fable-5-2-in-8-hours/index.html (FPS playable in a browser, made with Fable 5.2, one-shot prompt, no human feedback). 'Free' is the narration's word and is not confirmed by that article."})

# ---- 4. Catalog block ---------------------------------------------------------------------------------------------
prov.append({"asset": "projects/chart/compositions/data-chart.html", "source_url": "https://github.com/heygen-com/hyperframes (registry item data-chart)",
  "creator": "HeyGen / HyperFrames contributors", "licence": "Apache-2.0", "download_date": "2026-12-27",
  "registry_sha256_as_installed": "de7c99255100819cc38ed0207a74cfa8736cf31e0dea941e3380430777ae6a5c",
  "changes": "portrait 1080x1920 layout, NTSB timing values in place of the sample revenue data, line series removed, source line set",
  "data_source": pdf_url + " (pages v and 13-17: detection 5.6 s, reclassified other 5.2 s, bicycle 2.6 s, emergency 1.2 s, braking suppression ends 0.2 s before impact)",
  "restrictions": "keep Apache-2.0 notice", "use": "catalog chart block test"})
json.dump(prov, open(os.path.join(bench, "provenance.json"), "w"), indent=1)
print(json.dumps(hits, indent=1)[:1500])
