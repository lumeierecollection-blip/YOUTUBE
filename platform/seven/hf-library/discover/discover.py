#!/usr/bin/env python3
"""Discovery for a TLC plan (issue #58/#59), run on the GitHub runner because the authoring sandbox cannot reach these hosts.

Reads a discovery JSON (see tlc-identity.json) and writes OUT/:
  filings/<id>.txt, <id>.pdf   the filing's text and (pdf: true) a print of the HTML filing made with the runner's Chrome,
                               plus find.json: for each phrase, every PDF page where it is printed and the line around it
  commons/                     candidates with licence re-read from the Commons API, 640 px thumbs, contact sheet
  audio/                       Openverse candidates with licence, duration, preview file, loudness and a spectrogram picture
Nothing found here is used by a render until a plan names it; the render's prep step re-reads every licence again.
Usage: discover.py CONFIG OUT
"""
import json, pathlib, re, subprocess, sys, time, urllib.parse, urllib.request

UA = "SevenHF/1.0 (research build; contact via repository issues)"
SEC_UA = "SevenHF research build (repository issues) bot@users.noreply.github.com"
FREE = re.compile(r"^(public domain|pd|cc0|cc by(-sa)? [\d.]+)", re.I)


def get(url, ua=UA, tries=5):
    for i in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": ua, "Accept": "*/*"}), timeout=120) as r:
                return r.read()
        except Exception as e:  # noqa: BLE001
            print(f"retry {i + 1} {url}: {e}", file=sys.stderr)
            if i == tries - 1:
                raise
            time.sleep(4 * (i + 1))


def letters(s):
    return re.sub(r"[^a-z0-9]", "", s.lower())


def chrome():
    for c in ("google-chrome", "google-chrome-stable", "chromium", "chromium-browser"):
        if subprocess.run(["which", c], capture_output=True).returncode == 0:
            return c
    raise SystemExit("no Chrome on the runner")


def html_to_pdf(html_path, pdf_path):
    subprocess.run([chrome(), "--headless=new", "--no-sandbox", "--disable-gpu", "--no-pdf-header-footer", "--run-all-compositor-stages-before-draw",
                    f"--print-to-pdf={pdf_path}", f"file://{html_path}"], check=True, capture_output=True, timeout=600)


def pdf_find(pdf_path, phrases):
    import pymupdf
    d = pymupdf.open(pdf_path); res = {}
    for ph in phrases:
        hits = []
        for pi in range(d.page_count):
            t = d[pi].get_text("text"); flat = " ".join(t.split())
            if letters(ph) in letters(t):
                k = flat.lower().find(ph.lower()[:20]); hits.append({"page": pi + 1, "context": flat[max(0, k - 160):k + 260] if k >= 0 else flat[:200]})
        res[ph] = hits
    return {"pages": d.page_count, "find": res}


def filings(cfg, out):
    (out / "filings").mkdir(parents=True, exist_ok=True); rep = {}
    for f in cfg.get("filings", []):
        try:
            url = f.get("url")
            if f.get("edgar_8k"):  # the 8-K filed on a date, and its exhibit 99.1 (earnings release)
                e = f["edgar_8k"]; sub = json.loads(get(f"https://data.sec.gov/submissions/CIK{int(e['cik']):010d}.json", SEC_UA))
                r = sub["filings"]["recent"]
                idx = [i for i, (fm, dt) in enumerate(zip(r["form"], r["filingDate"])) if fm == "8-K" and dt == e["date"]]
                if not idx:
                    raise RuntimeError(f"no 8-K on {e['date']}")
                acc = r["accessionNumber"][idx[0]].replace("-", "")
                ix = json.loads(get(f"https://www.sec.gov/Archives/edgar/data/{int(e['cik'])}/{acc}/index.json", SEC_UA))
                names = [x["name"] for x in ix["directory"]["item"]]
                ex = [n for n in names if re.search(r"(ex|exhibit)[-_]?99", n, re.I) and n.endswith(".htm")]
                url = f"https://www.sec.gov/Archives/edgar/data/{int(e['cik'])}/{acc}/{(ex or [r['primaryDocument'][idx[0]]])[0]}"
                rep[f["id"] + "_files"] = names
            raw = get(url, SEC_UA if "sec.gov" in url else UA)
            if f.get("kind") == "pdf":
                pp = out / "filings" / f"{f['id']}.pdf"; pp.write_bytes(raw)
                rep[f["id"]] = {"url": url, "bytes": len(raw), "pdf": pdf_find(pp, f.get("find", []))}; continue
            hp = out / "filings" / f"{f['id']}.htm"; hp.write_bytes(raw)
            txt = re.sub(r"<[^>]+>", " ", raw.decode("utf-8", "replace")); txt = re.sub(r"&#160;|&nbsp;", " ", txt); txt = " ".join(txt.split())
            (out / "filings" / f"{f['id']}.txt").write_text(txt)
            row = {"url": url, "bytes": len(raw), "html_find": {p: (letters(p) in letters(txt)) for p in f.get("find", [])}}
            for p in f.get("find", []):
                k = txt.lower().find(p.lower()[:24]); row.setdefault("html_context", {})[p] = txt[max(0, k - 200):k + 300] if k >= 0 else None
            if f.get("pdf"):
                pp = out / "filings" / f"{f['id']}.pdf"; html_to_pdf(hp.resolve(), pp.resolve()); row["pdf"] = pdf_find(pp, f.get("find", []))
            rep[f["id"]] = row
        except Exception as e:  # noqa: BLE001
            rep[f["id"]] = {"error": repr(e)[:500]}
    (out / "filings" / "find.json").write_text(json.dumps(rep, indent=1))


def commons(cfg, out):
    d = out / "commons"; d.mkdir(parents=True, exist_ok=True); rows = []; seen = set()
    for s in cfg.get("commons", []):
        q = urllib.parse.urlencode({"action": "query", "list": "search", "srsearch": s["q"], "srnamespace": 6, "srlimit": s.get("n", 10), "format": "json"})
        try:
            js = json.loads(get("https://commons.wikimedia.org/w/api.php?" + q))
        except Exception as e:  # noqa: BLE001
            rows.append({"query": s["q"], "error": repr(e)}); continue
        if not js.get("query", {}).get("search"):
            rows.append({"query": s["q"], "empty_response": json.dumps(js)[:600]})
        for r in js.get("query", {}).get("search", []):
            t = r["title"]
            if t in seen or not re.search(r"\.(jpe?g|png)$", t, re.I):
                continue
            seen.add(t)
            q2 = urllib.parse.urlencode({"action": "query", "titles": t, "prop": "imageinfo", "iiprop": "url|size|extmetadata", "iiurlwidth": 640, "format": "json"})
            try:
                page = next(iter(json.loads(get("https://commons.wikimedia.org/w/api.php?" + q2))["query"]["pages"].values()))
                ii = page["imageinfo"][0]; md = ii.get("extmetadata", {})
                val = lambda k: re.sub(r"<[^>]+>", "", (md.get(k) or {}).get("value", "")).strip()
                lic = val("LicenseShortName"); n = len(rows)
                row = {"n": n, "query": s["q"], "title": t, "licence": lic, "free": bool(FREE.match(lic)), "author": val("Artist")[:120],
                       "w": ii.get("width"), "h": ii.get("height"), "page": ii.get("descriptionurl")}
                if row["free"]:
                    (d / f"c{n:02d}.jpg").write_bytes(get(ii["thumburl"])); row["thumb"] = f"c{n:02d}.jpg"
                rows.append(row)
            except Exception as e:  # noqa: BLE001
                rows.append({"title": t, "error": repr(e)[:200]})
    (d / "candidates.json").write_text(json.dumps(rows, indent=1, ensure_ascii=False))
    thumbs = sorted(d.glob("c*.jpg"))
    if thumbs:  # labelled contact sheet: candidate number on each tile
        lst = d / "list.txt"
        for i, p in enumerate(thumbs):
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(p), "-vf", f"scale=320:320:force_original_aspect_ratio=decrease,pad=320:320:(ow-iw)/2:(oh-ih)/2,drawtext=text='{p.stem}':x=6:y=6:fontsize=28:fontcolor=yellow:box=1:boxcolor=black", str(d / f"t_{p.stem}.png")])
        tl = sorted(d.glob("t_*.png"))
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-pattern_type", "glob", "-i", str(d / "t_*.png"), "-vf", f"tile=6x{(len(tl) + 5) // 6}", "-frames:v", "1", str(d / "contact.jpg")])
        for p in tl:
            p.unlink()


def openverse(cfg, out):
    d = out / "audio"; d.mkdir(parents=True, exist_ok=True); rows = []; seen = set()
    for s in cfg.get("openverse_audio", []):
        prm = {"q": s["q"], "license": "cc0,pdm", "page_size": s.get("n", 10)}
        prm.update({k: s[k] for k in ("category", "source") if s.get(k)})
        q = urllib.parse.urlencode(prm)
        try:
            js = json.loads(get("https://api.openverse.org/v1/audio/?" + q, tries=4))
        except Exception as e:  # noqa: BLE001
            rows.append({"query": s["q"], "error": repr(e)[:300]}); continue
        if not js.get("results"):
            rows.append({"query": s["q"], "empty_response": json.dumps(js)[:600]})
        for r in js.get("results", []):
            if r["id"] in seen:
                continue
            seen.add(r["id"]); n = len(rows)
            row = {"n": n, "query": s["q"], "category": r.get("category"), "id": r["id"], "title": r.get("title"), "creator": r.get("creator"),
                   "license": r.get("license"), "license_version": r.get("license_version"), "license_url": r.get("license_url"),
                   "source": r.get("source"), "landing": r.get("foreign_landing_url"), "url": r.get("url"), "duration_ms": r.get("duration"),
                   "filetype": r.get("filetype"), "tags": [t.get("name") for t in (r.get("tags") or [])][:12]}
            try:
                if (r.get("duration") or 0) > 900000:
                    raise RuntimeError("longer than 15 min: not downloaded")
                ext = (r.get("filetype") or "mp3").split("/")[-1][:4]; f = d / f"a{n:02d}.{ext}"; f.write_bytes(get(r["url"]))
                row["file"] = f.name
                L = subprocess.run(["ffmpeg", "-nostats", "-i", str(f), "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
                m = re.search(r"I:\s+(-?[\d.]+) LUFS", L[L.rfind("Summary"):]); row["lufs"] = float(m.group(1)) if m else None
                row["dur_s"] = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(f)]).decode() or 0)
                subprocess.run(["ffmpeg", "-v", "error", "-y", "-t", "60", "-i", str(f), "-lavfi", "showspectrumpic=s=640x240:legend=0:scale=log", str(d / f"a{n:02d}-spec.png")])
                subprocess.run(["ffmpeg", "-v", "error", "-y", "-t", "60", "-i", str(f), "-lavfi", "showwavespic=s=640x120", str(d / f"a{n:02d}-wave.png")])
            except Exception as e:  # noqa: BLE001
                row["download_error"] = repr(e)[:200]
            rows.append(row)
        time.sleep(9)  # anonymous Openverse rate limit (429 seen at 1.5 s)
    (d / "candidates.json").write_text(json.dumps(rows, indent=1, ensure_ascii=False))


def main(cfg, out):
    cfg = json.loads(pathlib.Path(cfg).read_text()); out = pathlib.Path(out); out.mkdir(parents=True, exist_ok=True)
    for f in (filings, commons, openverse):
        try:
            f(cfg, out)
        except Exception as e:  # noqa: BLE001
            print(f"{f.__name__} failed: {e!r}", file=sys.stderr)
    print("done")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
