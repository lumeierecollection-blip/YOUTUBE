#!/usr/bin/env python3
"""Issue 34 bench: fetch NTSB HAR-19/03 (public domain, US federal work) and render printed page v (PDF page 8) to the
Remotion engine's public folder, with a provenance record. Facts in beats.json come from the same report (p. v and the
p. 15-16 timeline table), as verified in production/AIT-S2/evidence.md on branch seven/ai-tested-s1.
  prep_assets.py <public-dir> <provenance.json>"""
import datetime, hashlib, json, os, sys, urllib.request
import fitz  # PyMuPDF

URL = "https://www.ntsb.gov/investigations/AccidentReports/Reports/HAR1903.pdf"
pub, prov_path = sys.argv[1], sys.argv[2]
os.makedirs(os.path.join(pub, "bench"), exist_ok=True)
pdf = urllib.request.urlopen(urllib.request.Request(URL, headers={"User-Agent": "Mozilla/5.0 (bench)"}), timeout=120).read()
doc = fitz.open(stream=pdf, filetype="pdf")
page = doc[7]  # PDF page 8 = printed page v (Executive Summary)
text = page.get_text()
assert "5.6 seconds before impact" in text, "page v no longer carries the quoted sentence"
out = os.path.join(pub, "bench", "ntsb-har1903-pv.jpg")
page.get_pixmap(matrix=fitz.Matrix(2.5, 2.5)).save(out)
rec = {"assets": [{
  "file": "src/skills/remotion-render/public/bench/ntsb-har1903-pv.jpg", "source_url": URL, "pdf_sha256": hashlib.sha256(pdf).hexdigest(),
  "page": "PDF page 8 = printed page v", "creator": "National Transportation Safety Board",
  "licence": "Public domain (US federal government work, 17 USC 105)", "downloaded_utc": datetime.datetime.utcnow().isoformat(timespec="seconds") + "Z",
  "restrictions": "none; NTSB is not an endorser", "checked_quote": "The ADS detected the pedestrian 5.6 seconds before impact."}],
  "facts": {"5.6 s first detection": "HAR-19/03 p. v", "5.6 / 5.2 / 2.6 / 1.2 s classification and emergency times": "HAR-19/03 timeline table pp. 15-16 (vehicle by radar, other by lidar, bicycle by lidar, emergency situation)"},
  "no_audio": "the clip is silent: qa-canvas-render.mjs uses made-up word timings and no voiceover"}
json.dump(rec, open(prov_path, "w"), indent=1)
print(json.dumps(rec["assets"][0], indent=1))
