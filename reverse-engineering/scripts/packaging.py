#!/usr/bin/env python3
"""Thumbnail + title/metadata analysis from PUBLIC data only (yt-dlp metadata and thumbnail). Never claims CTR/retention (private).
usage: packaging.py <acquisition_dir> <outdir>     Unavailable (status failed with reason) when the source was not YouTube."""
import json, pathlib, re, subprocess, sys, datetime
import numpy as np
from PIL import Image, ImageFilter
acq, out = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True)
info_p, th_p = acq / "info.json", acq / "thumbnail.jpg"
if not info_p.exists(): sys.exit("UNAVAILABLE: no YouTube metadata (source was not YouTube, or acquisition did not reach the metadata step)")
m = json.load(open(info_p)); res = {"public_data_only": True}
t = m.get("title") or ""; d = m.get("description") or ""; tags = m.get("tags") or []
words = re.findall(r"[\w']+", t.lower())
res["title"] = {"text": t, "chars": len(t), "words": len(words), "opening_words": " ".join(words[:3]), "has_number": bool(re.search(r"\d", t)), "is_question": t.strip().endswith("?"),
                "upper_ratio": round(sum(c.isupper() for c in t) / max(1, sum(c.isalpha() for c in t)), 2), "has_colon_or_dash": bool(re.search(r"[:\-–—|]", t))}
stop = set("the a an of to in is it and or for on with you your why how what this that was are".split())
kw = {w for w in words if w not in stop and len(w) > 2}
res["metadata"] = {"description_chars": len(d), "hashtags": re.findall(r"#\w+", d)[:20], "links_in_description": len(re.findall(r"https?://", d)), "tag_count": len(tags), "tags": tags[:30],
                   "chapters": len(m.get("chapters") or []), "title_keywords_in_tags": sorted(kw & {x.lower() for t_ in tags for x in re.findall(r"[\w']+", t_)}),
                   "title_keywords_in_description": sorted(w for w in kw if w in d.lower()), "category": m.get("categories")}
try:
    up = datetime.datetime.strptime(m["upload_date"], "%Y%m%d"); age = max(1, (datetime.datetime.utcnow() - up).days)
    res["public_performance"] = {"views": m.get("view_count"), "likes": m.get("like_count"), "comments": m.get("comment_count"), "age_days": age,
                                 "views_per_day": round((m.get("view_count") or 0) / age, 1), "note": "public counts only; CTR/retention are private and not known"}
except Exception: pass
if th_p.exists():
    im = Image.open(th_p).convert("RGB"); w, h = im.size; a = np.asarray(im.resize((320, int(320 * h / w)))).astype(float)
    lum = 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]; mx, mn = a.max(2), a.min(2); sat = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1), 0)
    q = im.resize((160, 90)).quantize(5).convert("RGB"); cols = sorted(q.getcolors(), reverse=True)
    edges = np.asarray(im.convert("L").resize((320, int(320 * h / w))).filter(ImageFilter.FIND_EDGES)).astype(float)
    def ocr(img):
        p = out / "_t.png"; img.save(p); r = subprocess.run(["tesseract", str(p), "stdout", "-l", "eng", "tsv"], capture_output=True, text=True); p.unlink(); ws = []
        for line in r.stdout.splitlines()[1:]:
            c = line.split("\t")
            if len(c) == 12 and c[11].strip() and float(c[10]) > 50: ws.append({"text": c[11].strip(), "x": int(c[6]), "y": int(c[7]), "w": int(c[8]), "h": int(c[9]), "conf": float(c[10])})
        return ws
    try: full = ocr(im); small = ocr(im.resize((168, int(168 * h / w))))
    except Exception as e: full = small = None; res["thumbnail_ocr_error"] = str(e)[:120]
    res["thumbnail"] = {"size": [w, h], "palette": [{"hex": "#%02x%02x%02x" % c, "share": round(n / (160 * 90), 3)} for n, c in cols], "mean_luminance": round(float(lum.mean()) / 255, 3),
                        "contrast_std": round(float(lum.std()) / 255, 3), "mean_saturation": round(float(sat.mean()), 3), "warm_minus_cool": round(float((a[..., 0] - a[..., 2]).mean()) / 255, 3), "edge_density": round(float((edges > 40).mean()), 3),
                        "text_words": None if full is None else [x["text"] for x in full][:20], "largest_text_height_ratio": None if not full else round(max(x["h"] for x in full) / h, 3),
                        "words_readable_at_168px_wide": None if small is None else len(small), "words_at_full_size": None if full is None else len(full),
                        "caveat": "text/readability from Tesseract OCR; composition/subject/emotion are NOT judged by this stage - inspect thumbnail.jpg"}
    im.save(out / "thumbnail.jpg")
else: res["thumbnail"] = {"status": "unavailable", "reason": "no thumbnail.jpg in acquisition"}
json.dump(res, open(out / "packaging.json", "w"), indent=1, ensure_ascii=False); print("ok", res["title"]["chars"], "chars")
