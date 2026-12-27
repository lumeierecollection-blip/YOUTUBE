#!/usr/bin/env python3
"""TLC final Short (issue #41) build-time preparation. Runs on the GitHub runner; media never enters Git.

Extends the approved BENCH-TLC (issue #36, bench/last-clause/prep.py) to the full story. Same rules:
every highlight, tape and crop box is located in the PDF's own text layer, never typed by hand; if a phrase is
not found the build stops; the narration is edge-tts with word timing and there is no silent fallback.

Usage: prep.py FINAL_DIR OUT_DIR
Writes into OUT_DIR (the HyperFrames project's assets/ folder):
  page_<n>.png (complaint pages used), complaint_cover.png, order_p.png, court.jpg
  voice.mp3, words.json, stem_voice.wav, stem_music.wav, stem_sfx.wav
  data.js (window.TLC), provenance.json, thumb_crop.png (the "Iliad" line for the thumbnail)
"""
import asyncio, datetime, hashlib, json, pathlib, re, subprocess, sys, time, urllib.parse, urllib.request
import numpy as np

UA = "TLCFinal/1.0 (production build; contact via repository issues)"
COMPLAINT = "https://www.ftc.gov/system/files/ftc_gov/pdf/2023-09-20-067-AmendedComplaint(redacted).pdf"
ORDER = "https://www.ftc.gov/system/files/ftc_gov/pdf/Amazon-ROSCA-Order-Filed_0.pdf"
COURT_FILES = ["File:U.S. Courthouse, Seattle.jpg", "File:U.S. Courthouse, Seattle - from Olive Way.jpg"]
OK_LICENCES = re.compile(r"^(public domain|pd|cc0|cc by(-sa)? [\d.]+)", re.I)
ZOOM = 3.0
SR = 48000


def get(url, tries=8):
    variants = [url] + ([urllib.parse.quote(url, safe=":/?=&%")] if "(" in url else [])
    for i in range(tries):
        u = variants[i % len(variants)]
        try:
            with urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": UA, "Accept": "*/*"}), timeout=90) as r:
                return r.read()
        except Exception as e:
            if i == tries - 1:
                raise
            wait = 3 * (i + 1)
            if getattr(e, "code", None) == 429:  # rate limited (Wikimedia): honour Retry-After, else back off hard
                ra = getattr(e, "headers", {}).get("Retry-After") if getattr(e, "headers", None) else None
                wait = max(20 * (i + 1), int(ra) if ra and ra.isdigit() else 0)
            print(f"retry in {wait}s {u}: {e}", file=sys.stderr); time.sleep(min(wait, 120))


def letters(s):
    return re.sub(r"[^a-z0-9]", "", s.lower())


def find_phrase(page, phrase):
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


def boxes(match, zoom=ZOOM):
    return [dict(x=round(w["x0"] * zoom, 1), y=round(w["y0"] * zoom, 1), w=round((w["x1"] - w["x0"]) * zoom, 1),
                 h=round((w["y1"] - w["y0"]) * zoom, 1), text=w["text"], line=f'{w["block"]}-{w["line"]}') for w in match]


def locate(doc, phrase, page_hint=None):
    pages = [page_hint] if page_hint is not None else range(len(doc))
    for p in pages:
        r = find_phrase(doc[p], phrase)
        if r:
            return p, r
    raise SystemExit(f"phrase not found in PDF text: {phrase!r}")


def para_on_page(doc, p, n, phrase_y):
    """True if the paragraph number 'n.' is printed on page p above (or level with) the phrase."""
    return any(w[4] == f"{n}." and w[1] <= phrase_y + 2 for w in doc[p].get_text("words"))


def render(doc, p, out):
    import pymupdf
    pix = doc[p].get_pixmap(matrix=pymupdf.Matrix(ZOOM, ZOOM), alpha=False)
    pix.save(str(out))
    return pix.width, pix.height


def commons(out):
    for title in COURT_FILES:
        q = urllib.parse.urlencode({"action": "query", "titles": title, "prop": "imageinfo", "iiprop": "url|extmetadata",
                                    "iiurlwidth": 1280, "format": "json"})
        js = json.loads(get("https://commons.wikimedia.org/w/api.php?" + q))
        page = next(iter(js["query"]["pages"].values()))
        if "imageinfo" not in page:
            continue
        ii = page["imageinfo"][0]; md = ii.get("extmetadata", {})
        lic = md.get("LicenseShortName", {}).get("value", "")
        if not OK_LICENCES.match(lic.strip()):
            print(f"skip {title}: licence {lic!r}"); continue
        # Wikimedia now appends utm_* tracking parameters; requests carrying them are refused (429) from runners. Use the bare file URL.
        dl = (ii.get("thumburl") or ii["url"]).split("?")[0]
        try:
            out.write_bytes(get(dl, 4))
        except Exception as e:  # thumbnail refused: fall back to the original file, same licence record
            print(f"thumb failed ({e}); trying original", file=sys.stderr); dl = ii["url"].split("?")[0]; out.write_bytes(get(dl, 4))
        ii["thumburl"] = dl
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


def timed(bs, t0, t1):
    """Spread [t0, t1] across the boxes in reading order, proportional to letters (the highlighter's speed)."""
    tot = sum(len(letters(b["text"])) for b in bs) or 1; acc = 0
    for b in bs:
        n = len(letters(b["text"])); b["t0"] = round(t0 + (t1 - t0) * acc / tot, 3); acc += n; b["t1"] = round(t0 + (t1 - t0) * acc / tot, 3)
    return bs


def main():
    import pymupdf
    fin, out = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True)
    spec = json.load(open(fin / "script.json", encoding="utf-8"))
    text = " ".join(b["text"] for b in spec["beats"])
    now = datetime.datetime.now(datetime.timezone.utc).isoformat(timespec="seconds")
    prov = []

    # ---------- Documents (US federal works): locate every phrase in the text layer ----------
    cdata, odata = get(COMPLAINT), get(ORDER)
    cdoc, odoc = pymupdf.open(stream=cdata, filetype="pdf"), pymupdf.open(stream=odata, filetype="pdf")
    # b1 / b6: para. 7, the internal name and the complaint's own gloss.
    pA, s7 = locate(cdoc, "named that process Iliad which refers to Homers epic about the long arduous Trojan War")
    iliad7 = [w for w in s7 if letters(w["text"]).startswith("iliad")]
    k_long = next(i for i, w in enumerate(s7) if letters(w["text"]) == "long")
    war7 = s7[k_long:]
    trojan7 = [w for w in s7 if letters(w["text"]).startswith(("trojan", "war"))]
    if not iliad7 or not war7:
        raise SystemExit("para. 7 words not split as expected")
    # b2: what Prime is (auto-renewing subscription, para. 2) and its price (para. 29).
    pB, renew = locate(cdoc, "automatically-renewing Prime subscriptions")
    pP, price = locate(cdoc, "Consumers pay $139 per year or $14.99 monthly to subscribe to Prime")
    # b3: enrolment without knowledge (para. 2).
    pE, duped = locate(cdoc, "duped millions of consumers into unknowingly enrolling")
    # b4: para. 128, the clause and the contrast line.
    pD, clause = locate(cdoc, "four-page, six-click, fifteen-option cancellation process")
    _, contrast = locate(cdoc, "customers could enroll in Prime with one or two clicks", pD)
    oneortwo = contrast[-4:]
    if letters("".join(w["text"] for w in oneortwo)) != "oneortwoclicks":
        raise SystemExit(f"contrast words not split as expected: {[w['text'] for w in oneortwo]}")
    # Cover page (b3) and the order (b5).
    _, ftc = locate(cdoc, "FEDERAL TRADE COMMISSION", 0)
    _, amazon = locate(cdoc, "AMAZON.COM, INC.", 0)
    _, caseno = locate(cdoc, "2:23-cv-00932", 0)
    po, noadmit = locate(odoc, "neither admit nor deny any of the allegations in the Complaint")

    paras = {"p7": 7 if para_on_page(cdoc, pA, 7, s7[0]["y0"]) else None,
             "renew": 2 if para_on_page(cdoc, pB, 2, renew[0]["y0"]) else None,
             "duped": 2 if para_on_page(cdoc, pE, 2, duped[0]["y0"]) else None,
             "price": 29 if para_on_page(cdoc, pP, 29, price[0]["y0"]) else None,
             "p128": 128 if para_on_page(cdoc, pD, 128, clause[0]["y0"]) else None}

    used = sorted({pA, pB, pE, pD} - {0})
    pages = {}
    for p in [0] + used:
        f = "complaint_cover.png" if p == 0 else f"page_{p + 1}.png"
        w, h = render(cdoc, p, out / f)
        # Tape every printed "Iliad" on every page shown, so the name stays hidden until the sting (b6).
        tapes = [x for x in cdoc[p].get_text("words") if letters(x[4]).startswith("iliad")]
        pages[str(p)] = {"src": f"assets/{f}", "w": w, "h": h, "page": p + 1,
                         "tapes": boxes([dict(x0=x[0], y0=x[1], x1=x[2], y1=x[3], text=x[4], block=x[5], line=x[6]) for x in tapes])}
        prov.append({"asset": f, "source_url": COMPLAINT, "creator": "U.S. Federal Trade Commission / U.S. District Court W.D. Wash. (court filing)",
                     "licence": "Public domain (US federal government work, 17 USC 105)", "retrieved_at": now,
                     "restrictions": "none (government work); shown unaltered except crop, scale, highlighter and a removable red tape over the word Iliad (an on-screen device, removed at the end)",
                     "shows": f"FTC amended complaint, page {p + 1}", "sha256": hashlib.sha256((out / f).read_bytes()).hexdigest()})
    ow, oh = render(odoc, po, out / "order_p.png")
    prov.append({"asset": "order_p.png", "source_url": ORDER, "creator": "U.S. District Court W.D. Wash. (stipulated order filed by the FTC)",
                 "licence": "Public domain (US federal government work, 17 USC 105)", "retrieved_at": now, "restrictions": "none; crop and scale only",
                 "shows": f"Stipulated order, page {po + 1} (no-admission clause)", "sha256": hashlib.sha256((out / "order_p.png").read_bytes()).hexdigest()})

    # Thumbnail crop: the para. 7 lines with "Iliad", unaltered (thumbnail.py adds the highlight and type).
    import pymupdf as pm
    u = [min(w["x0"] for w in s7) - 8, min(w["y0"] for w in s7) - 8, max(w["x1"] for w in s7) + 8, max(w["y1"] for w in s7) + 8]
    pix = cdoc[pA].get_pixmap(matrix=pm.Matrix(6, 6), clip=pm.Rect(*u), alpha=False); pix.save(str(out / "thumb_crop.png"))
    thumb = {"clip_pt": u, "zoom": 6, "iliad": [[(w["x0"] - u[0]) * 6, (w["y0"] - u[1]) * 6, (w["x1"] - u[0]) * 6, (w["y1"] - u[1]) * 6] for w in iliad7],
             "war": [[(w["x0"] - u[0]) * 6, (w["y0"] - u[1]) * 6, (w["x1"] - u[0]) * 6, (w["y1"] - u[1]) * 6] for w in war7]}
    (out / "thumb.json").write_text(json.dumps(thumb), encoding="utf-8")

    court = commons(out / "court.jpg")
    prov.append({"asset": "court.jpg", "source_url": court["source_url"], "download_url": court["download_url"], "creator": court["author"],
                 "licence": court["licence"], "licence_url": court["licence_url"], "retrieved_at": now,
                 "restrictions": "attribution required if CC BY / BY-SA (credited on screen and in provenance)",
                 "shows": "United States Courthouse, Seattle (seat of W.D. Wash., where the trial opened), real photograph",
                 "sha256": hashlib.sha256((out / "court.jpg").read_bytes()).hexdigest()})

    # ---------- Narration with word timing ----------
    v = spec["voice"]
    words = asyncio.run(synth(text, v["name"], v["rate"], out / "voice.mp3"))
    if len(words) < 60:
        raise SystemExit(f"edge-tts returned {len(words)} word boundaries")
    (out / "words.json").write_text(json.dumps(words, indent=1), encoding="utf-8")

    def w(token, after=0, exact=False):
        for i in range(after, len(words)):
            l = letters(words[i]["text"])
            if (l == letters(token)) if exact else l.startswith(letters(token)):
                return i
        raise SystemExit(f"spoken word not found: {token} after {after}")
    I = {}
    I["long"] = w("long"); I["war"] = w("war", I["long"])
    I["prime2"] = w("prime", I["war"]); I["paid"] = w("paid", I["prime2"]); I["renews"] = w("renews", I["paid"]); I["cancel1"] = w("cancel", I["renews"])
    I["y2023"] = next(i for i in range(I["cancel1"], len(words)) if re.search(r"2023|twenty", words[i]["text"].lower()))
    for k in ("federal", "commission", "sued", "alleging", "enrolled", "knowledge", "maze"):
        I[k] = w(k, I["y2023"])
    I["one1"] = w("one", I["maze"], exact=True); I["clicks1"] = w("clicks", I["one1"]); I["join"] = w("join", I["clicks1"])
    for k in ("four", "pages", "six", "fifteen", "options"):
        I[k] = w(k, I["join"])
    I["cancel2"] = w("cancel", I["options"])
    I["days"] = w("days", I["cancel2"]); I["trial"] = w("trial", I["days"]); I["amazon2"] = w("amazon", I["trial"]); I["settled"] = w("settled", I["amazon2"])
    I["billion1"] = w("billion", I["settled"]); I["penalty"] = w("penalty", I["billion1"])
    I["one2"] = w("one", I["penalty"], exact=True); I["billion2"] = w("billion", I["one2"]); I["refunds"] = w("refunds", I["billion2"])
    I["admitting"] = w("admitting", I["refunds"]); I["wrongdoing"] = w("wrongdoing", I["admitting"])
    for k in ("complaint", "called", "iliad", "homer", "trojan"):
        I[k] = w(k, I["wrongdoing"])
    I["war2"] = w("war", I["trojan"])
    T = {k: words[i] for k, i in I.items()}
    end_speech = words[-1]["end"]
    total = round(end_speech + spec.get("tail_s", 1.2), 1)
    if total > spec["max_total_s"]:
        raise SystemExit(f"total {total} s is over {spec['max_total_s']} s: cut words, do not speed up the voice")
    if total < 15.0:
        raise SystemExit(f"total {total} s is under the 15 s Shorts floor")

    # ---------- Highlighter timing (anchored to the spoken words that name each line) ----------
    war_b = timed(boxes(war7), T["long"]["start"], T["war"]["end"])
    renew_b = timed(boxes(renew), T["renews"]["start"], T["cancel1"]["end"])
    duped_b = timed(boxes(duped), T["enrolled"]["start"], T["knowledge"]["end"])
    one_b = timed(boxes(oneortwo), T["one1"]["start"], T["join"]["end"])
    cl = boxes(clause)
    offs, acc = [], 0
    for b in cl:
        offs.append((acc, acc + len(letters(b["text"])))); acc += len(letters(b["text"]))
    anchors = []
    for key, prefix in (("four", "four"), ("six", "six"), ("fifteen", "fifteen"), ("cancel2", "cancellation")):
        j = next((n for n, b in enumerate(cl) if letters(b["text"]).startswith(prefix)), None)
        if j is not None:
            anchors.append((offs[j][0], T[key]["start"]))
    anchors.append((acc, T["cancel2"]["end"] + 0.1))
    xs, ts = zip(*anchors)
    for b, (a0, a1) in zip(cl, offs):
        b["t0"], b["t1"] = round(float(np.interp(a0, xs, ts)), 3), round(float(np.interp(a1, xs, ts)), 3)
    na = timed(boxes(noadmit), T["admitting"]["start"], T["wrongdoing"]["end"])
    il_b = timed(boxes(iliad7), T["iliad"]["start"], T["iliad"]["end"] + 0.05)
    trj_b = timed(boxes(trojan7), T["trojan"]["start"], T["war2"]["end"])

    S = lambda k: T[k]["start"]
    E = lambda k: T[k]["end"]
    cues = {
        "speech_start": words[0]["start"], "end_speech": end_speech, "total": total,
        # Shot 1 (b1): para. 7 page enters, push to the taped name, then the war phrase.
        "push": [0.5, max(1.2, S("long") - 0.2)], "war": [S("long"), E("war")],
        # Shot 2 (b2): Prime's own description and price.
        "s2": S("prime2") - 0.15, "paid": S("paid"), "renew": [S("renews"), E("cancel1")],
        # Shot 3 (b3a): caption page, who sued and when.
        "s3": S("y2023") - 0.35, "y2023": S("y2023"), "circle_ftc": [S("federal"), E("commission")], "sued": S("sued"),
        # Shot 4 (b3b): enrolment allegation.
        "s4": S("alleging") - 0.1, "duped": [S("enrolled"), E("knowledge")],
        # Shot 5 (b3c-b4): para. 128.
        "s5": S("maze") - 0.15, "one": [S("one1"), E("join")], "hl": [S("four"), E("cancel2") + 0.1],
        "lift": E("cancel2") + 0.05,
        # Timeline (b5).
        "trans": [S("days") - 0.45, S("days") + 0.35], "node2": S("days") + 0.35, "node3": S("trial"),
        "scroll": [S("amazon2"), E("settled")], "count1": [S("billion1") - 0.1, E("penalty")], "count2": [S("one2"), E("refunds")],
        "order": [S("admitting") - 0.3, E("wrongdoing")], "stamp": E("wrongdoing") + 0.05,
        # Sting (b6): back to para. 7, the tape comes off.
        "back": [S("complaint") - 0.35, S("complaint") + 0.45], "iliad": [S("iliad"), E("iliad")], "trojan": [S("trojan"), E("war2")],
    }

    keys = {"long", "exhausting", "renews", "federal", "knowledge", "maze", "one", "fifteen", "trial", "penalty", "refunds", "wrongdoing", "iliad", "trojan"}
    caps, cur = [], []
    for i, x in enumerate(words):
        cur.append(x)
        brk = len(cur) == 3 or x["text"].endswith((",", ".", ":")) or (i + 1 < len(words) and words[i + 1]["start"] - x["end"] > 0.18)
        if brk or i == len(words) - 1:
            caps.append({"t0": cur[0]["start"], "t1": cur[-1]["end"], "words": [{"text": y["text"], "key": letters(y["text"]) in keys or "2023" in y["text"]} for y in cur]})
            cur = []

    data = {"zoom": ZOOM, "pages": pages,
            "shots": {"p7": {"page": str(pA), "para": paras["p7"], "iliad": boxes(iliad7), "sentence": boxes(s7), "war": war_b, "ilhl": il_b, "trojan": trj_b},
                      "renew": {"page": str(pB), "para": paras["renew"], "hl": renew_b, "price_para": paras["price"], "price_page": pP + 1},
                      "duped": {"page": str(pE), "para": paras["duped"], "hl": duped_b},
                      "p128": {"page": str(pD), "para": paras["p128"], "clause": cl, "one": one_b},
                      "cover": {"page": "0", "ftc": boxes(ftc), "amazon": boxes(amazon), "caseno": boxes(caseno)}},
            "order": {"src": "assets/order_p.png", "w": ow, "h": oh, "page": po + 1, "noadmit": na},
            "court": {"src": "assets/court.jpg", "credit": f'Photo: {court["author"] or "Wikimedia Commons"}, {court["licence"]}, via Wikimedia Commons'},
            "words": words, "captions": caps, "cues": cues}
    (out / "data.js").write_text("window.TLC = " + json.dumps(data, indent=1) + ";\n", encoding="utf-8")
    (out / "provenance.json").write_text(json.dumps(prov, indent=1), encoding="utf-8")

    # ---------- Stems: voice; generated drone (root and fifth, no melody); generated whooshes, ticks, thuds and one tear. No samples. ----------
    vo = pcm(out / "voice.mp3"); n = int(total * SR); vo = np.pad(vo, (0, max(0, n - len(vo))))[:n]
    t = np.arange(n) / SR
    drone = (np.sin(2 * np.pi * 55 * t) + 0.35 * np.sin(2 * np.pi * 82.41 * t)) * np.clip(t / 1.2, 0, 1) * np.clip((total - t) / 0.8, 0, 1)
    rng = np.random.default_rng(41); sfx = np.zeros(n)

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

    def tear(d=0.22):
        m = int(d * SR); x = rng.standard_normal(m); x = x - np.convolve(x, np.ones(6) / 6, mode="same")
        return x / (np.abs(x).max() + 1e-9) * np.exp(-np.linspace(0, 5, m)) * (0.6 + 0.4 * np.sign(np.sin(np.linspace(0, 90, m))))
    put(0.0, whoosh(0.7), 0.5)
    for c in ("s2", "s3", "s4", "s5"):
        put(cues[c] - 0.1, whoosh(0.6), 0.42)
    put(cues["lift"], whoosh(0.45), 0.35); put(cues["trans"][0], whoosh(0.6), 0.5)
    for tk in (cues["trans"][1], cues["node2"], cues["node3"], cues["scroll"][1], cues["count1"][1], cues["count2"][1]):
        put(tk, tick(), 0.6)
    put(cues["order"][0], whoosh(0.45), 0.4); put(cues["stamp"], thud(), 0.9)
    put(cues["back"][0], whoosh(0.7), 0.5); put(cues["iliad"][0] - 0.02, tear(), 0.7); put(cues["iliad"][0] + 0.05, thud(0.3), 0.5)
    wav(out / "stem_voice.wav", vo); wav(out / "stem_music.wav", drone * 0.3); wav(out / "stem_sfx.wav", sfx * 0.5)
    print(json.dumps({"total_s": total, "end_speech_s": end_speech, "words": len(words), "pages_used": [p + 1 for p in [0] + used],
                      "para_check": paras, "tapes_per_page": {k: len(v["tapes"]) for k, v in pages.items()},
                      "noadmit_page": po + 1, "court": court["title"], "licence": court["licence"]}, indent=1))


if __name__ == "__main__":
    main()
