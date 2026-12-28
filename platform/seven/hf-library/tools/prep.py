#!/usr/bin/env python3
"""HF scene library: fetch and measure every asset a scene plan names (runs on the GitHub runner; media never enters Git).

Nothing is placed by hand. A document highlight is located in the PDF's own text layer (letters-only match, so hyphenation
and line breaks do not matter); a phrase that is not found stops the build. Photos come from Wikimedia Commons with the
licence re-read from the Commons API (must be free), or from a URL whose licence the plan states. Football events come from
the Wyscout public dataset (Pappalardo et al. 2019, figshare collection 4415000, CC BY 4.0); every event the plan draws is
looked up by id and checked against the plan's expectation (event, player, team, period). StatsBomb data is refused.

Usage: prep.py PLAN_DIR OUT_DIR
Writes OUT_DIR/prepared.json, OUT_DIR/assets/*, OUT_DIR/provenance.json
"""
import datetime, hashlib, io, json, pathlib, re, sys, time, urllib.parse, urllib.request, zipfile

DUMP = bool(__import__("os").environ.get("PREP_DUMP"))
# Identify honestly as a build bot. ftc.gov refused the first wording with 403 (run 52181260358); the second is the wording the
# approved TLC final used successfully (run 52070579654), the third a standard "compatible" bot form.
UAS = ["SevenHF/1.0 (production build; contact via repository issues)",
       "Mozilla/5.0 (compatible; SevenHF/1.0; +https://github.com/lumeierecollection-blip/YOUTUBE)"]
FREE = re.compile(r"^(public domain|pd|cc0|cc by(-sa)? [\d.]+)", re.I)
NOW = datetime.datetime.now(datetime.timezone.utc).isoformat(timespec="seconds")


def letters(s):
    return re.sub(r"[^a-z0-9]", "", s.lower())


def get(url, tries=8):
    if "statsbomb" in url.lower():
        raise SystemExit("StatsBomb data is not allowed in public work")
    variants = [url] + ([urllib.parse.quote(url, safe=":/?=&%")] if "(" in url else [])
    for i in range(tries):
        u = variants[i % len(variants)]; ua = UAS[(i // len(variants)) % len(UAS)]
        try:
            with urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": ua, "Accept": "*/*"}), timeout=180) as r:
                return r.read()
        except Exception as e:  # noqa: BLE001
            if i == tries - 1:
                raise
            wait = 3 * (i + 1)
            if getattr(e, "code", None) == 429:
                ra = e.headers.get("Retry-After") if getattr(e, "headers", None) else None
                wait = max(20 * (i + 1), int(ra) if ra and ra.isdigit() else 0)
            print(f"retry in {wait}s {u} (UA {ua[:20]}): {e}", file=sys.stderr); time.sleep(min(wait, 120))


def sha(p):
    return hashlib.sha256(pathlib.Path(p).read_bytes()).hexdigest()


# ---------------------------------------------------------------- documents
def find_phrase(page, phrase, occurrence=1):
    words = page.get_text("words")
    cat, owner = "", []
    for i, w in enumerate(words):
        l = letters(w[4]); cat += l; owner += [i] * len(l)
    target, k = letters(phrase), -1
    for _ in range(occurrence):
        k = cat.find(target, k + 1)
        if k < 0:
            return None
    idx = sorted(set(owner[k:k + len(target)]))
    ws = [list(words[i]) for i in idx]
    # a match that starts or ends inside a printed word ("complacency—all"): trim that box by the share of letters outside the match
    first_off = k - owner.index(idx[0]); n0 = owner.count(idx[0])
    if first_off > 0 and n0:
        ws[0][0] += (ws[0][2] - ws[0][0]) * first_off / n0
    last_end = (k + len(target)) - owner.index(idx[-1]); n1 = owner.count(idx[-1])
    if 0 < last_end < n1:
        ws[-1][2] = ws[-1][0] + (ws[-1][2] - ws[-1][0]) * last_end / n1 if len(idx) > 1 or first_off == 0 else ws[-1][2] - (ws[-1][2] - ws[-1][0]) * (n1 - last_end) / max(1, n1 - first_off)
    return [tuple(w) for w in ws]


def take(ws, spec):
    if not spec:
        return ws
    if "from" in spec:
        k = next((i for i, w in enumerate(ws) if letters(w[4]).startswith(letters(spec["from"]))), None)
        if k is None:
            raise SystemExit(f"take.from word not in phrase: {spec['from']}")
        ws = ws[k:]
    if "until" in spec:
        k = max((i for i, w in enumerate(ws) if letters(w[4]).startswith(letters(spec["until"]))), default=None)
        if k is None:
            raise SystemExit(f"take.until word not in phrase: {spec['until']}")
        ws = ws[:k + 1]
    if "starts" in spec:
        ws = [w for w in ws if any(letters(w[4]).startswith(letters(s)) for s in spec["starts"])]
    if "last" in spec:
        ws = ws[-int(spec["last"]):]
    if "first" in spec:
        ws = ws[:int(spec["first"])]
    if not ws:
        raise SystemExit(f"take {spec} selected no words")
    return ws


def box(w, z):
    return {"x": round(w[0] * z, 1), "y": round(w[1] * z, 1), "w": round((w[2] - w[0]) * z, 1), "h": round((w[3] - w[1]) * z, 1),
            "text": w[4], "line": f"{w[5]}-{w[6]}"}


def documents(plan, out, prov, srcs):
    import pymupdf
    docs, phrases, need = {}, {}, {}
    pdfs = {k: a for k, a in plan.get("assets", {}).items() if a["kind"] == "pdf"}
    opened = {}
    for k, a in pdfs.items():
        data = get(a["url"])
        opened[k] = pymupdf.open(stream=data, filetype="pdf")
        docs[k] = {"url": a["url"], "zoom": a.get("zoom", 3.0), "page_count": opened[k].page_count, "sha256_pdf": hashlib.sha256(data).hexdigest(), "pages": {}}
        need[k] = set(a.get("pages", []))  # extra pages (1-based) the plan shows without a phrase
    for name, p in plan.get("phrases", {}).items():
        d = opened[p["doc"]]
        if p.get("same_page_as"):
            pages = [phrases[p["same_page_as"]]["page"] - 1]
        else:
            pages = [p["page"] - 1] if p.get("page") else range(d.page_count)
        hit = None
        for pi in pages:
            r = find_phrase(d[pi], p["find"], p.get("occurrence", 1))
            if r:
                hit = (pi, r); break
        if not hit:
            raise SystemExit(f"phrase {name!r} not found in {p['doc']}: {p['find']!r}")
        pi, ws = hit
        if p.get("para") is not None:  # the label's paragraph number must be printed on that page, above or level with the phrase
            if not any(w[4] == f"{p['para']}." and w[1] <= ws[0][1] + 2 for w in d[pi].get_text("words")):
                raise SystemExit(f"phrase {name!r}: paragraph {p['para']} is not printed above it on page {pi + 1}")
        z = docs[p["doc"]]["zoom"]
        phrases[name] = {"doc": p["doc"], "page": pi + 1, "boxes": [box(w, z) for w in take(ws, p.get("take"))],
                         "found": " ".join(w[4] for w in ws)}
        need[p["doc"]].add(pi + 1)
    if DUMP:  # discovery: page text and embedded images, so a writer can quote exact wording and pick figures
        (out / "text").mkdir(exist_ok=True)
        for k, d in opened.items():
            with open(out / "text" / f"{k}.txt", "w", encoding="utf-8") as fh:
                for pi in range(d.page_count):
                    pg = d[pi]
                    ims = []
                    for im in pg.get_images(full=True):
                        try:
                            r = pg.get_image_bbox(im)
                            ims.append(f"xref {im[0]} {im[2]}x{im[3]} at {[round(v) for v in r]}")
                        except Exception:  # noqa: BLE001
                            pass
                    fh.write(f"\n===== PDF PAGE {pi + 1} images: {ims}\n" + pg.get_text("text"))
    for c in plan.get("checks", []):  # every number the plan types (chart values, labels) must be printed on the cited page
        if c.get("page") is None:  # issue #56: no page given -> every page is searched and the page found is printed
            pages = [letters(pg.get_text("text")) for pg in opened[c["doc"]]]
            for t in c["texts"]:
                hit = [i + 1 for i, x in enumerate(pages) if letters(t) in x]
                if not hit:
                    raise SystemExit(f"check failed: {t!r} is not printed anywhere in {c['doc']}")
                print(f"check ok: {t!r} printed on {c['doc']} PDF page(s) {hit}")
            continue
        txt = letters(opened[c["doc"]][c["page"] - 1].get_text("text"))
        for t in c["texts"]:
            if letters(t) not in txt:
                raise SystemExit(f"check failed: {t!r} is not printed on {c['doc']} PDF page {c['page']}")
        print(f"checks ok: {len(c['texts'])} strings on {c['doc']} p{c['page']}")
    red = plan.get("redact")  # e.g. a red tape over every printed occurrence of a word, removed on screen later
    for k, d in opened.items():
        z = docs[k]["zoom"]
        for pn in sorted(need[k]):
            f = f"{k}_p{pn}.png"
            pix = d[pn - 1].get_pixmap(matrix=pymupdf.Matrix(z, z), alpha=False); pix.save(str(out / "assets" / f))
            rb = []
            if red and red.get("doc", k) == k:
                rb = [box(w, z) for w in d[pn - 1].get_text("words") if letters(w[4]).startswith(letters(red["starts"]))]
            docs[k]["pages"][str(pn)] = {"src": f"assets/{f}", "w": pix.width, "h": pix.height, "redact": rb}
            a = pdfs[k]
            prov.append({"asset": f, "source_url": a["url"], "source_id": a.get("source"), "creator": a.get("creator", ""), "licence": a["licence"],
                         "retrieved_at": NOW, "shows": f"{a.get('title', k)}, PDF page {pn}", "sha256": sha(out / "assets" / f),
                         "restrictions": a.get("restrictions", "none; crop, scale and on-screen highlight only")})
    return docs, phrases


# ---------------------------------------------------------------- images
def commons(k, a, out, prov):
    titles = list(a.get("titles", []))
    if a.get("search"):  # Commons file search (namespace 6); the first result with a free licence is used, and its licence re-read below
        q = urllib.parse.urlencode({"action": "query", "list": "search", "srsearch": a["search"], "srnamespace": 6, "srlimit": 20, "format": "json"})
        for i in range(6):  # CirrusSearch answers "too busy" at times: wait and ask again
            js = json.loads(get("https://commons.wikimedia.org/w/api.php?" + q))
            if "query" in js or "too-busy" not in str(js.get("error", {}).get("code", "")):
                break
            print(f"commons search busy, retry in {20 * (i + 1)} s", file=sys.stderr); time.sleep(20 * (i + 1))
        if "query" not in js:
            raise SystemExit(f"Commons search refused: {str(js)[:300]}")
        found = [r["title"] for r in js["query"]["search"]]
        print(f"commons search {a['search']!r}: {found[:10]}")
        titles += [t for t in found if re.search(r"\.(jpe?g|png)$", t, re.I)]
    for title in titles:
        q = urllib.parse.urlencode({"action": "query", "titles": title, "prop": "imageinfo", "iiprop": "url|size|sha1|extmetadata",
                                    "iiurlwidth": a.get("width", 1280), "format": "json"})
        js = json.loads(get("https://commons.wikimedia.org/w/api.php?" + q))
        page = next(iter(js["query"]["pages"].values()))
        if "imageinfo" not in page:
            print(f"skip {title}: not found"); continue
        ii = page["imageinfo"][0]; md = ii.get("extmetadata", {})
        val = lambda key: re.sub(r"<[^>]+>", "", (md.get(key) or {}).get("value", "")).strip()
        lic = val("LicenseShortName")
        if not FREE.match(lic):
            print(f"skip {title}: licence {lic!r}"); continue
        f = f"{k}.jpg"
        urls = ([] if a.get("original") else [(ii.get("thumburl") or "").split("?")[0]]) + [ii["url"].split("?")[0]]
        for u in [x for x in urls if x]:
            try:
                (out / "assets" / f).write_bytes(get(u, 4)); dl = u; break
            except Exception as e:  # noqa: BLE001
                print(f"download failed ({e}) {u}", file=sys.stderr)
        else:
            continue
        author = val("Artist")
        credit = a.get("credit", "Photo: {author}, {licence}, via Wikimedia Commons").format(author=author or "Wikimedia Commons", licence=lic, credit=val("Credit"))
        prov.append({"asset": f, "source_url": ii.get("descriptionurl", ""), "download_url": dl, "creator": author, "original_source": val("Credit"),
                     "licence": lic, "licence_url": val("LicenseUrl"), "retrieved_at": NOW, "shows": a.get("shows", title),
                     "restrictions": "attribution required (credited on screen and here); share-alike applies to adaptations if BY-SA", "sha256": sha(out / "assets" / f)})
        res = {"src": f"assets/{f}", "credit": credit, "licence": lic, "title": title}
        if a.get("subject_box"):  # issue #58: [x, y, w, h] fractions of the image: where the subject is (iris and camera targets)
            res["subject_box"] = a["subject_box"]
        if a.get("cutout"):  # issue #58: the subject cut out for a depth layer (rembg, u2net, free); same file, same licence
            from rembg import remove
            cf = f"{k}-cut.png"; (out / "assets" / cf).write_bytes(remove((out / "assets" / f).read_bytes()))
            res["cutout"] = f"assets/{cf}"
            prov.append({"asset": cf, "derived_from": f, "licence": lic, "creator": author, "retrieved_at": NOW,
                         "shows": "subject cut out of the photo above with rembg (u2net); an adaptation, so BY-SA terms apply if BY-SA",
                         "sha256": sha(out / "assets" / cf)})
        return res
    raise SystemExit(f"image {k}: no Commons file with a free licence among {titles}")


# ---------------------------------------------------------------- audio (issue #59)
OV_FREE = {"cc0", "pdm"}


def openverse_audio(k, a, out, prov):
    """A sound or music track from Openverse (Freesound, Wikimedia, Jamendo...). Its licence is re-read from the Openverse API on
    every build and must be CC0 or the Public Domain Mark (CC BY only when the plan sets allow_by and gives a credit)."""
    js = json.loads(get(f"https://api.openverse.org/v1/audio/{a['id']}/", 6))
    lic = (js.get("license") or "").lower()
    if not (lic in OV_FREE or (lic == "by" and a.get("allow_by") and a.get("credit"))):
        raise SystemExit(f"audio {k}: Openverse licence {lic!r} is not CC0 / PDM")
    if a.get("expect_title") and letters(a["expect_title"]) not in letters(js.get("title") or ""):
        raise SystemExit(f"audio {k}: title {js.get('title')!r} is not {a['expect_title']!r}")
    ext = (js.get("filetype") or "mp3").split("/")[-1][:4]; f = f"{k}.{ext}"
    (out / "assets" / f).write_bytes(get(js["url"], 6))
    row = {"asset": f, "title": js.get("title"), "creator": js.get("creator"), "licence": f"{lic} {js.get('license_version') or ''}".strip(),
           "licence_url": js.get("license_url"), "landing": js.get("foreign_landing_url"), "source_api": f"https://api.openverse.org/v1/audio/{a['id']}/",
           "provider": js.get("source"), "retrieved_at": NOW, "shows": a.get("role", "audio"), "sha256": sha(out / "assets" / f),
           "restrictions": "none (CC0 / public domain mark)" if lic in OV_FREE else "attribution required"}
    prov.append(row)
    return {"src": f"assets/{f}", **{x: row[x] for x in ("title", "creator", "licence", "licence_url", "landing", "source_api", "sha256")}}


def image_url(k, a, out, prov):
    for key in ("licence", "creator", "page_url"):
        if not a.get(key):
            raise SystemExit(f"image {k}: '{key}' is required for a URL image")
    f = f"{k}.jpg"; (out / "assets" / f).write_bytes(get(a["url"]))
    prov.append({"asset": f, "source_url": a["url"], "page_url": a["page_url"], "creator": a["creator"], "licence": a["licence"],
                 "retrieved_at": NOW, "shows": a.get("shows", k), "restrictions": a.get("restrictions", "none listed"), "sha256": sha(out / "assets" / f)})
    return {"src": f"assets/{f}", "credit": a.get("credit", f"Photo: {a['creator']}"), "licence": a["licence"]}


def pdf_image(k, a, plan, out, prov):
    """A photograph or figure embedded in a PDF the plan already cites (same source and licence), extracted unaltered."""
    import pymupdf
    src = plan["assets"][a["doc"]]
    d = pymupdf.open(stream=get(src["url"]), filetype="pdf")
    pg = d[a["page"] - 1]
    ims = pg.get_images(full=True)
    if not ims:
        raise SystemExit(f"image {k}: no embedded image on PDF page {a['page']}")
    im = next((x for x in ims if x[0] == a["xref"]), None) if a.get("xref") else max(ims, key=lambda x: x[2] * x[3])
    if im is None:
        raise SystemExit(f"image {k}: xref {a['xref']} not on page {a['page']}")
    pix = pymupdf.Pixmap(d, im[0])
    if pix.n - pix.alpha >= 4:
        pix = pymupdf.Pixmap(pymupdf.csRGB, pix)
    f = f"{k}.png"; pix.save(str(out / "assets" / f))
    prov.append({"asset": f, "source_url": src["url"], "creator": src.get("creator", ""), "licence": src["licence"], "retrieved_at": NOW,
                 "shows": a.get("shows", f"figure on PDF page {a['page']}"), "restrictions": "extracted unaltered from the cited PDF; crop and scale on screen",
                 "sha256": sha(out / "assets" / f)})
    return {"src": f"assets/{f}", "credit": a.get("credit", f"Image: {src.get('creator', '')}"), "licence": src["licence"], "w": pix.width, "h": pix.height}


# ---------------------------------------------------------------- football (Wyscout public dataset only)
FIG = "https://api.figshare.com/v2/collections/4415000/articles?page_size=100"


def dec(s):
    return re.sub(r"\\u([0-9a-fA-F]{4})", lambda m: chr(int(m.group(1), 16)), s)


def football(plan, out, prov):
    F = plan.get("football")
    if not F:
        return None
    a = plan["assets"][F["asset"]]
    if a["kind"] != "wyscout":
        raise SystemExit("football data must be the Wyscout public dataset (kind: wyscout)")
    files = {}
    for art in json.loads(get(FIG)):
        for f in json.loads(get(f"https://api.figshare.com/v2/articles/{art['id']}"))["files"]:
            files[f["name"]] = (f["download_url"], art["id"])

    def zj(zname, hint):
        z = zipfile.ZipFile(io.BytesIO(get(files[zname][0])))
        return json.loads(z.read(next(n for n in z.namelist() if hint in n)))
    matches, events = zj("matches.zip", a["competition"]), zj("events.zip", a["competition"])
    players = {p["wyId"]: dec(p["shortName"]) for p in json.loads(get(files["players.json"][0]))}
    teams = {t["wyId"]: dec(t["name"]) for t in json.loads(get(files["teams.json"][0]))}
    if DUMP:
        (out / "football").mkdir(exist_ok=True)
        json.dump([{"id": m["wyId"], "label": dec(m["label"]), "date": m.get("date")} for m in matches], open(out / "football" / "matches.json", "w"), indent=0, ensure_ascii=False)
    if a.get("match") is None and a.get("match_label"):
        a["match"] = next(m["wyId"] for m in matches if a["match_label"] in dec(m["label"]))
    M = next((m for m in matches if m["wyId"] == a["match"]), None)
    if not M:
        raise SystemExit(f"match {a['match']} not in {a['competition']}")
    if a.get("expect_label") and dec(M["label"]) != a["expect_label"]:
        raise SystemExit(f"match label {dec(M['label'])!r} != {a['expect_label']!r}")
    ev = {e["id"]: e for e in events if e["matchId"] == a["match"]}
    tname = lambda tid: teams.get(tid, str(tid))
    if DUMP:
        rows = []
        for e in sorted(ev.values(), key=lambda e: (e["matchPeriod"], e["eventSec"])):
            if any(w["period"] == e["matchPeriod"] and w["from"] <= e["eventSec"] <= w["to"] for w in F.get("discover_windows", [])):
                rows.append({"id": e["id"], "team": tname(e["teamId"]), "player": players.get(e["playerId"], e["playerId"]), "event": e["eventName"],
                             "sub": e["subEventName"], "period": e["matchPeriod"], "sec": round(e["eventSec"], 2), "pos": e["positions"], "tags": [t["id"] for t in e["tags"]]})
        goals = [{"id": e["id"], "team": tname(e["teamId"]), "player": players.get(e["playerId"]), "period": e["matchPeriod"], "sec": round(e["eventSec"], 1)}
                 for e in ev.values() if any(t["id"] in (101, 102) for t in e["tags"])]
        json.dump({"match": dec(M["label"]), "id": M["wyId"], "venue": M.get("venue"), "date": M.get("date"), "goals": goals, "window": rows},
                  open(out / "football" / "dump.json", "w"), indent=0, ensure_ascii=False)
    att = F["attacking_team"]
    if att not in {tname(e["teamId"]) for e in ev.values()}:
        raise SystemExit(f"attacking_team {att!r} did not play in match {a['match']}")
    out_ev = {}
    for spec in F["events"]:
        e = ev.get(spec["id"])
        if not e:
            raise SystemExit(f"event {spec['id']} is not in match {a['match']}")
        row = {"id": e["id"], "team": tname(e["teamId"]), "player": players.get(e["playerId"], str(e["playerId"])), "event": e["eventName"],
               "sub": e["subEventName"], "period": e["matchPeriod"], "sec": round(e["eventSec"], 3), "tags": [t["id"] for t in e["tags"]]}
        for key, want in spec.get("expect", {}).items():
            if row.get(key) != want:
                raise SystemExit(f"event {e['id']}: {key} is {row.get(key)!r}, plan expects {want!r}")
        mirror = row["team"] != att  # Wyscout stores each team in its own attacking direction
        q = [((100 - p["x"], 100 - p["y"]) if mirror else (p["x"], p["y"])) for p in e["positions"][:2]]
        if len(q) == 1:
            q.append(q[0])
        row.update({"x0": q[0][0], "y0": q[0][1], "x1": q[1][0], "y1": q[1][1], "end_logged": len(e["positions"]) > 1 and e["eventName"] != "Shot"})
        out_ev[spec.get("as", str(e["id"]))] = row
    for c in F.get("complete", []):  # nothing the team did between two events is left out of the drawing
        s0, s1 = ev[c["from"]]["eventSec"], ev[c["to"]]["eventSec"]; per = ev[c["from"]]["matchPeriod"]
        between = {e["id"] for e in ev.values() if e["matchPeriod"] == per and s0 <= e["eventSec"] <= s1 and tname(e["teamId"]) == c["team"]}
        drawn = {r["id"] for r in out_ev.values() if r["team"] == c["team"]}
        if not between <= drawn:
            raise SystemExit(f"{c['team']} events between {c['from']} and {c['to']} not drawn: {sorted(between - drawn)}")
    stats = {}
    for s in F.get("stats", []):
        tid = [e["teamId"] for e in ev.values() if tname(e["teamId"]) == s["team"]]
        if not tid:
            raise SystemExit(f"stat {s['id']}: team {s['team']} not in match")
        mine = [e for e in ev.values() if e["teamId"] == tid[0] and (not s.get("period") or e["matchPeriod"] == s["period"])]
        P = [e for e in mine if e["eventName"] == "Pass"]
        m = s["metric"]
        val = {"pass_events": len(P), "accurate_passes": sum(any(t["id"] == 1801 for t in e["tags"]) for e in P),
               "shots": sum(e["eventName"] == "Shot" for e in mine), "goals": sum(any(t["id"] == 101 for t in e["tags"]) and e["eventName"] in ("Shot", "Free Kick") for e in mine),
               "duels": sum(e["eventName"] == "Duel" for e in mine), "free_kicks": sum(e["eventName"] == "Free Kick" for e in mine),
               "events": len(mine), "fouls": sum(e["eventName"] == "Foul" for e in mine),
               "passes_final_third": sum(1 for e in P if len(e["positions"]) > 1 and e["positions"][1]["x"] >= 66.7)}.get(m)
        if val is None:
            raise SystemExit(f"unknown stat metric {m}")
        stats[s["id"]] = val
    lab = dec(M["label"])
    prov.append({"asset": "Wyscout public match event dataset (events, matches, players, teams; competition " + a["competition"] + ")",
                 "source_url": "https://doi.org/10.6084/m9.figshare.c.4415000.v2", "creator": "Pappalardo, Cintia, Rossi, Massucco, Ferragina, Pedreschi, Giannotti; data collected by Wyscout",
                 "licence": "CC BY 4.0", "licence_evidence": "Data descriptor, Scientific Data 6:236 (2019), https://doi.org/10.1038/s41597-019-0247-7",
                 "retrieved_at": NOW, "restrictions": "attribution required; not StatsBomb data",
                 "shows": f"match {a['match']} ({lab}): events {sorted(r['id'] for r in out_ev.values())}; stats {stats}"})
    return {"match": {"id": a["match"], "label": lab, "date": M.get("date"), "venue": M.get("venue")}, "events": out_ev, "stats": stats,
            "attacking_team": att}


def main(plan_dir, out):
    plan_dir, out = pathlib.Path(plan_dir), pathlib.Path(out); (out / "assets").mkdir(parents=True, exist_ok=True)
    plan = json.loads((plan_dir / "scene-plan.json").read_text(encoding="utf-8"))
    srcs = {s["id"]: s for s in plan.get("sources", [])}
    for k, a in plan.get("assets", {}).items():
        if a.get("source") and a["source"] not in srcs:
            raise SystemExit(f"asset {k} cites unknown source {a['source']}")
    prov = []
    docs, phrases = documents(plan, out, prov, srcs)
    images, audio = {}, {}
    for k, a in plan.get("assets", {}).items():
        if a["kind"] == "openverse_audio":
            audio[k] = openverse_audio(k, a, out, prov)
        if a["kind"] == "commons":
            images[k] = commons(k, a, out, prov)
        elif a["kind"] == "image":
            images[k] = image_url(k, a, out, prov)
        elif a["kind"] == "pdf_image":
            images[k] = pdf_image(k, a, plan, out, prov)
    fb = football(plan, out, prov)
    P = {"plan": plan["id"], "docs": docs, "phrases": phrases, "images": images, "audio": audio, "football": fb, "prepared_at": NOW}
    (out / "prepared.json").write_text(json.dumps(P, indent=1, ensure_ascii=False), encoding="utf-8")
    (out / "provenance.json").write_text(json.dumps(prov, indent=1, ensure_ascii=False), encoding="utf-8")
    print(json.dumps({"plan": plan["id"], "phrases": {k: (v["page"], len(v["boxes"])) for k, v in phrases.items()}, "images": list(images),
                      "events": len(fb["events"]) if fb else 0, "stats": fb["stats"] if fb else {}}, ensure_ascii=False))


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
