#!/usr/bin/env python3
"""ocr.py OUT -> OCR of the review stills and thumbnail: confirms on-screen text is machine-readable in every scene."""
import glob, json, re, subprocess, sys
O = sys.argv[1]; res = {}
for f in sorted(glob.glob(f"{O}/review/scene-*.jpg")) + [f"{O}/thumbnail-1280x720.jpg"]:
    t = subprocess.run(["tesseract", f, "-", "--psm", "11"], capture_output=True, text=True).stdout
    res[f.split("/")[-1]] = sorted(set(w for w in re.findall(r"[A-Za-z0-9’']{4,}", t)))
json.dump(res, open(f"{O}/ocr.json", "w"), indent=1)
print({k: len(v) for k, v in res.items()})
