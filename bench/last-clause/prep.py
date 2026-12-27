#!/usr/bin/env python3
"""BENCH-TLC (issue #36) build-time preparation. Runs on the GitHub runner; media never enters Git.

Usage: prep.py BENCH_DIR OUT_DIR
Writes into OUT_DIR (the HyperFrames project's assets/ folder):
  complaint_p128.png, complaint_cover.png, order_p.png, court.jpg   real documents and photo
  voice.mp3, words.json                                              edge-tts narration with word timing
  stem_voice.wav, stem_music.wav, stem_sfx.wav                       stems for the loudness mix (music and SFX are generated here, no samples)
  data.js                                                            window.BENCH: image sizes, word boxes found in the PDF text, cue times
  provenance.json                                                    one record per external asset
Every box the page highlights is located in the PDF's own text layer, never typed by hand. If a phrase is not found the build stops.
"""
import asyncio, datetime, hashlib, json, pathlib, re, subprocess, sys, time, urllib.parse, urllib.request
import numpy as np

UA = "BenchTLC/1.0 (benchmark build; contact via repository issues)"
COMPLAINT = "https://www.ftc.gov/system/files/ftc_gov/pdf/2023-09-20-067-AmendedComplaint(redacted).pdf"
ORDER = "https://www.ftc.gov/system/files/ftc_gov/pdf/Amazon-ROSCA-Order-Filed_0.pdf"
COURT_FILES = ["File:U.S. Courthouse, Seattle.jpg", "File:U.S. Courthouse, Seattle - from Olive Way.jpg"]
OK_LICENCES = re.compile(r"^(public domain|pd|cc0|cc by(-sa)? [\d.]+)", re.I)
ZOOM = 3.0
SR = 48000


def get(url):
    # ftc.gov answers 404 to raw parentheses in a path: try the percent-encoded form as well.
    variants = [url] + ([urllib.parse.quote(url, safe=":/?=&%")] if "(" in url else [])
    for i in range(6):
        u = variants[i % len(variants)]
        try:
            with urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": UA, "Accept": "*/*"}), timeout=90) as r:
                return r.read()
        except Exception as e:
            if i == 5:
                raise
            print(f"retry {u}: {e}", file=sys.stderr); time.sleep(3 * (i + 1))


def letters(s):
    return re.sub(r"[^a-z0-9]", "", s.lower())


def find_phrase(page, phrase):
    """Return the PDF words (x0,y0,x1,y1,text,block,line) covering `phrase`, matched on letters only (robust to hyphen breaks)."""
    words = page.get_text("words")
    cat, owner = "", []
    for i, w in enumerate(words):
        l = letters(w[4]); cat += l; owner += [i] * len(l)
    target = letters(phrase)
    k = cat.find(target)
    if k < 0:
        return None
    idx = sorted(set(owner[k:k + len(target)]))
    return [dict(x0=words[i][0], y0=words[i][1], x1=words[i][2], y1=words[i][3], text=words[i][4], block=words[i][5], line=words[i][6]) for i in idx]


def boxes(match, zoom):
    return [dict(x=round(w["x0"] * zoom, 1), y=round(w["y0"] * zoom, 1), w=round((w["x1"] - w["x0"]) * zoom, 1),
                 h=round((w["y1"] - w["y0"]) * zoom, 1), text=w["text"], line=f'{w["block"]}-{w["line"]}') for w in match]


def locate(doc, phrase, page_hint=None):
    pages = [page_hint] if page_hint is not None else range(len(doc))
    for p in pages:
        r = find_phrase(doc[p], phrase)
        if r:
            return p, r
    raise SystemExit(f"phrase not found in PDF text: {phrase!r}")


def render(doc, p, out):
    import pymupdf
    pix = doc[p].get_pixmap(matrix=pymupdf.Matrix(ZOOM, ZOOM), alpha=False)
    pix.save(str(out))
    return pix.width, pix.height


def commons(out):
    for title in COURT_FILES:
        q = urllib.parse.urlencode({"action": "query", "titles": title, "prop": "imageinfo", "iiprop": "url|extmetadata",
                                    "iiurlwidth": 1600, "format": "json"})
        js = json.loads(get("https://commons.wikimedia.org/w/api.php?" + q))
        page = next(iter(js["query"]["pages"].values()))
        if "imageinfo" not in page:
            continue
        ii = page["imageinfo"][0]; md = ii.get("extmetadata", {})
        lic = md.get("LicenseShortName", {}).get("value", "")
        if not OK_LICENCES.match(lic.strip()):
            print(f"skip {title}: licence {lic!r}"); continue
        out.write_bytes(get(ii.get("thumburl") or ii["url"]))
        artist = re.sub(r"<[^>]+>", "", md.get("Artist", {}).get("value", "")).strip()
        return {"title": title, "licence": lic, "licence_url": md.get("LicenseUrl", {}).get("value", ""), "author": artist,
                "source_url": ii.get("descriptionurl", ""), "download_url": ii.get("thumburl") or ii["url"]}
    raise SystemExit("no Commons courthouse photo with a cleared licence")


async def synth(text, voice, rate, mp3):
    import edge_tts
    com = edge_tts.Communicate(text, voice, rate=rate, boundary="WordBoundary")
    words = []
    with open(mp3, "wb") as f:
        async for ch in com.stream():
            if ch["type"] == "audio":
                f.write(ch["data"])
            elif ch["type"] == "WordBoundary":
                words.append({"text": ch["text"], "start": round(ch["offset"] / 1e7, 3), "end": round((ch["offset"] + ch["duration"]) / 1e7, 3)})
    return words


def pcm(path):
    raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", str(path), "-f", "s16le", "-ac", "1", "-ar", str(SR), "-"])
    return np.frombuffer(raw, dtype=np.int16).astype(np.float64) / 32768.0


def wav(path, y):
    y = np.clip(y, -1, 1)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(SR), "-ac", "1", "-i", "-", str(path)],
                   input=(y * 32767).astype(np.int16).tobytes(), check=True)


def main():
    import pymupdf
    bench, out = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True)
    spec = json.load(open(bench / "script.json", encoding="utf-8"))
    now = datetime.datetime.now(datetime.timezone.utc).isoformat(timespec="seconds")
    prov = []

    # Documents (US federal works). Locate the exact lines in the text layer.
    cdata, odata = get(COMPLAINT), get(ORDER)
    cdoc, odoc = pymupdf.open(stream=cdata, filetype="pdf"), pymupdf.open(stream=odata, filetype="pdf")
    p128, clause = locate(cdoc, "four-page, six-click, fifteen-option cancellation process")
    _, sentence = locate(cdoc, "The Iliad Flow required consumers intending to cancel to navigate a four-page, six-click, fifteen-option cancellation process", p128)
    para_no = [dict(x0=x[0], y0=x[1], x1=x[2], y1=x[3], text=x[4], block=x[5], line=x[6]) for x in cdoc[p128].get_text("words") if x[4] == "128."]
    _, ftc = locate(cdoc, "FEDERAL TRADE COMMISSION", 0)
    _, amazon = locate(cdoc, "AMAZON.COM, INC.", 0)
    _, caseno = locate(cdoc, "2:23-cv-00932", 0)
    po, noadmit = locate(odoc, "neither admit nor deny any of the allegations in the Complaint")
    pw, ph = render(cdoc, p128, out / "complaint_p128.png")
    cw, ch = render(cdoc, 0, out / "complaint_cover.png")
    ow, oh = render(odoc, po, out / "order_p.png")
    for f, url, shows in (("complaint_p128.png", COMPLAINT, f"FTC amended complaint, page {p128 + 1} (para. 128, the Iliad Flow)"),
                          ("complaint_cover.png", COMPLAINT, "FTC amended complaint, caption page"),
                          ("order_p.png", ORDER, f"Stipulated order, page {po + 1} (no-admission clause)")):
        prov.append({"asset": f, "source_url": url, "creator": "U.S. Federal Trade Commission / U.S. District Court W.D. Wash. (court filing)",
                     "licence": "Public domain (US federal government work, 17 USC 105)", "retrieved_at": now, "restrictions": "none (government work); shown unaltered except crop and scale",
                     "shows": shows, "sha256": hashlib.sha256((out / f).read_bytes()).hexdigest()})

    court = commons(out / "court.jpg")
    prov.append({"asset": "court.jpg", "source_url": court["source_url"], "download_url": court["download_url"], "creator": court["author"],
                 "licence": court["licence"], "licence_url": court["licence_url"], "retrieved_at": now,
                 "restrictions": "attribution required if CC BY / BY-SA (credited on screen and in provenance)",
                 "shows": "United States Courthouse, Seattle (seat of W.D. Wash.), real photograph", "sha256": hashlib.sha256((out / "court.jpg").read_bytes()).hexdigest()})

    # Narration with word timing. No silent fallback: if edge-tts fails, the build fails.
    v = spec["voice"]
    words = asyncio.run(synth(spec["text"], v["name"], v["rate"], out / "voice.mp3"))
    if len(words) < 20:
        raise SystemExit(f"edge-tts returned {len(words)} word boundaries")
    (out / "words.json").write_text(json.dumps(words, indent=1), encoding="utf-8")

    def w(token, after=0):
        for i in range(after, len(words)):
            if letters(words[i]["text"]).startswith(letters(token)):
                return i
        raise SystemExit(f"spoken word not found: {token}")
    iw = {k: w(k) for k in ("four", "pages", "six", "fifteen", "options", "federal", "commission", "alleged")}
    iw["y2023"] = next(i for i in range(iw["alleged"], len(words)) if re.search(r"2023|twenty", words[i]["text"].lower()))
    for k in ("days", "trial", "amazon", "settled", "two", "billion", "dollars", "admitting", "wrongdoing"):
        iw[k] = w(k, iw["y2023"])
    T = {k: words[i] for k, i in iw.items()}
    end_speech = words[-1]["end"]

    # Highlighter timing: anchor each clause word to the spoken word that names it, interpolate across letters.
    cl = boxes(clause, ZOOM)
    offs, acc = [], 0
    for b in cl:
        offs.append((acc, acc + len(letters(b["text"])))); acc += len(letters(b["text"]))
    anchors = []
    for key, prefix in (("four", "four"), ("six", "six"), ("fifteen", "fifteen"), ("options", "cancellation")):
        j = next((n for n, b in enumerate(cl) if letters(b["text"]).startswith(prefix)), None)
        if j is not None:
            anchors.append((offs[j][0], T[key]["start"]))
    anchors.append((acc, T["options"]["end"] + 0.12))
    xs, ts = zip(*anchors)
    for b, (a0, a1) in zip(cl, offs):
        b["t0"], b["t1"] = round(float(np.interp(a0, xs, ts)), 3), round(float(np.interp(a1, xs, ts)), 3)

    na = boxes(noadmit, ZOOM)
    tot = sum(len(letters(b["text"])) for b in na); acc = 0
    a0, a1 = T["admitting"]["start"], T["wrongdoing"]["end"]
    for b in na:
        n = len(letters(b["text"])); b["t0"] = round(a0 + (a1 - a0) * acc / tot, 3); acc += n; b["t1"] = round(a0 + (a1 - a0) * acc / tot, 3)

    cues = {
        "speech_start": words[0]["start"], "end_speech": end_speech, "total": round(min(end_speech + 2.1, 15.0), 2),
        "push": [0.55, T["four"]["start"]], "hl": [T["four"]["start"], T["options"]["end"] + 0.12],
        "pan": [T["options"]["end"] + 0.05, T["commission"]["end"]], "circle_ftc": [T["federal"]["start"], T["commission"]["end"]],
        "chip_2023": T["y2023"]["start"], "trans": [T["days"]["start"] - 0.45, T["days"]["start"] + 0.35],
        "node2": T["days"]["start"] + 0.35, "node3": T["trial"]["start"], "scroll": [T["amazon"]["start"], T["settled"]["end"]],
        "count": [T["two"]["start"], T["dollars"]["end"]], "bars": [T["billion"]["start"], T["dollars"]["end"] + 0.25],
        "order": [T["admitting"]["start"] - 0.3, T["wrongdoing"]["end"]], "stamp": T["wrongdoing"]["end"] + 0.05,
    }
    if cues["total"] > spec["max_total_s"]:
        raise SystemExit(f"total {cues['total']} s is over {spec['max_total_s']} s")

    # Captions: 2-3 word groups, one yellow keyword (Moon-formula structure, own wording).
    keys = {"four", "six", "fifteen", "federal", "2023", "trial", "billion", "wrongdoing"}
    caps, cur = [], []
    for i, x in enumerate(words):
        cur.append(x)
        brk = len(cur) == 3 or x["text"].endswith((",", ".")) or (i + 1 < len(words) and words[i + 1]["start"] - x["end"] > 0.18)
        if brk or i == len(words) - 1:
            caps.append({"t0": cur[0]["start"], "t1": cur[-1]["end"], "words": [{"text": y["text"], "key": letters(y["text"]) in keys or "2023" in y["text"]} for y in cur]})
            cur = []

    data = {"zoom": ZOOM, "pages": {
        "p128": {"src": "assets/complaint_p128.png", "w": pw, "h": ph, "page": p128 + 1, "clause": cl, "sentence": boxes(sentence, ZOOM), "para": boxes(para_no, ZOOM)},
        "cover": {"src": "assets/complaint_cover.png", "w": cw, "h": ch, "ftc": boxes(ftc, ZOOM), "amazon": boxes(amazon, ZOOM), "caseno": boxes(caseno, ZOOM)},
        "order": {"src": "assets/order_p.png", "w": ow, "h": oh, "page": po + 1, "noadmit": na}},
        "court": {"src": "assets/court.jpg", "credit": f'Photo: {court["author"] or "Wikimedia Commons"}, {court["licence"]}, via Wikimedia Commons'},
        "words": words, "captions": caps, "cues": cues}
    (out / "data.js").write_text("window.BENCH = " + json.dumps(data, indent=1) + ";\n", encoding="utf-8")
    (out / "provenance.json").write_text(json.dumps(prov, indent=1), encoding="utf-8")

    # Stems. Voice as delivered; a low original drone (root and fifth, no melody); generated whooshes, ticks and one thud. No samples.
    vo = pcm(out / "voice.mp3"); n = int(cues["total"] * SR); vo = np.pad(vo, (0, max(0, n - len(vo))))[:n]
    t = np.arange(n) / SR
    drone = (np.sin(2 * np.pi * 55 * t) + 0.35 * np.sin(2 * np.pi * 82.41 * t)) * np.clip(t / 1.2, 0, 1) * np.clip((cues["total"] - t) / 0.8, 0, 1)
    rng = np.random.default_rng(36); sfx = np.zeros(n)

    def put(t0, y, g):
        i = int(t0 * SR)
        if 0 <= i < n:
            y = y[: n - i]; sfx[i:i + len(y)] += y * g

    def whoosh(d=0.5):
        m = int(d * SR); x = np.convolve(rng.standard_normal(m), np.ones(24) / 24, mode="same")
        return x / (np.abs(x).max() + 1e-9) * np.sin(np.linspace(0, np.pi, m)) ** 2

    def tick(f=1800.0, d=0.04):
        tt = np.arange(int(d * SR)) / SR
        return np.sin(2 * np.pi * f * tt) * np.exp(-tt * 90)

    def thud(d=0.35):
        tt = np.arange(int(d * SR)) / SR
        return np.sin(2 * np.pi * (70 * np.exp(-tt * 6) + 40) * tt) * np.exp(-tt * 12)
    put(0.0, whoosh(0.7), 0.5); put(cues["pan"][0] - 0.1, whoosh(0.6), 0.45); put(cues["trans"][0], whoosh(0.6), 0.5)
    for tk in (cues["trans"][1], cues["node2"], cues["node3"], cues["scroll"][1]):
        put(tk, tick(), 0.6)
    put(cues["order"][0], whoosh(0.45), 0.4); put(cues["stamp"], thud(), 0.9)
    wav(out / "stem_voice.wav", vo); wav(out / "stem_music.wav", drone * 0.3); wav(out / "stem_sfx.wav", sfx * 0.5)
    print(json.dumps({"total_s": cues["total"], "clause_words": [b["text"] for b in cl], "noadmit_page": po + 1, "court": court["title"], "licence": court["licence"]}, indent=1))


if __name__ == "__main__":
    main()
