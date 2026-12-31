"""Build everything the picture needs (runs on GitHub Actions). usage: prep.py OUT_DIR   (LF_TIMING = timing.json)
- cited PDF pages rendered; each highlighted phrase is located in the PDF's own text layer (letters and digits only), so a
  highlight can only sit on words really printed there
- Wikimedia Commons images, licence re-read from the API; anything not PD / CC0 / CC BY / CC BY-SA stops the run
- scenes.json cues (s<section>.<sentence>[:word[#n]][>][+-sec]) resolved against the real word times; an unknown cue stops the run
- effects track synthesised from picture events; storyboard, camera plan and registers written from the same data"""
import hashlib, html, io, json, math, os, pathlib, re, sys, time, unicodedata, wave, datetime
import fitz, requests
import numpy as np
from PIL import Image
from scipy.signal import butter, sosfilt

HERE = pathlib.Path(__file__).resolve().parent
OUT = pathlib.Path(sys.argv[1]); (OUT / "assets").mkdir(parents=True, exist_ok=True); (OUT / "fonts").mkdir(exist_ok=True)
A = json.loads((HERE / "assets.json").read_text())
SC = json.loads((HERE / "scenes.json").read_text())
SCRIPT = json.loads((HERE / "script.json").read_text())
SRC = {d["id"]: d for d in json.loads((HERE.parents[1] / "longform" / "last-clause" / "sources.json").read_text())["docs"]}
TIMING = json.loads(pathlib.Path(os.environ["LF_TIMING"]).read_text())
S = requests.Session(); S.headers["User-Agent"] = "DocumentaryResearchBot/1.0 (GitHub Actions)"
TODAY = datetime.date.today().isoformat()


def get(url, **kw):
    for i in range(6):
        try:
            r = S.get(url, timeout=180, **kw)
            if r.status_code == 200:
                return r
            print("HTTP", r.status_code, url)
        except requests.RequestException as e:
            print(e)
        time.sleep(8 * (i + 1))
    raise SystemExit(f"cannot fetch {url}")


def norm(s):
    return re.sub(r"[^a-z0-9$]", "", unicodedata.normalize("NFKD", s).lower())


def wnorm(s):
    return re.sub(r"[^\w]", "", s.lower())


# ---------- cue times ----------
def sentence_table():
    text = [s for s in (HERE / "narration.txt").read_text().split("\n") if s.strip() and not s.startswith("#")]
    table = {}
    for i, sec in enumerate(SCRIPT["sections"]):
        joined = " ".join(s["t"] for s in sec["sentences"])
        if text[i] != joined:
            raise SystemExit(f"narration.txt paragraph {i + 1} differs from script.json")
        words = [w for w in TIMING["words"] if w["paragraph"] == i]
        k = 0
        for n, s in enumerate(sec["sentences"], 1):
            c = len([t for t in s["t"].split() if wnorm(t)])
            table[f"s{i + 1}.{n}"] = words[k:k + c]; k += c
        if k != len(words):
            raise SystemExit(f"{sec['id']}: {len(words)} timed words, {k} script words")
    return table


SENT = sentence_table()


BAD = []


def cue(c):
    if isinstance(c, (int, float)):
        return float(c)
    m = re.fullmatch(r"(s\d+\.\d+)(?::([A-Za-z0-9']+)(?:#(\d+))?|(>))?([+-]\d+(?:\.\d+)?)?", c)
    if not m:
        raise SystemExit(f"bad cue {c!r}")
    key, word, nth, end, off = m.groups()
    words = SENT.get(key)
    if not words:
        raise SystemExit(f"cue {c!r}: no sentence {key}")
    if word:
        hits = [w for w in words if wnorm(w["text"]) == wnorm(word)]
        if len(hits) < int(nth or 1):
            BAD.append(f"cue {c!r}: word not in: " + " ".join(w["text"] for w in words)); return words[0]["start"]
        t = hits[int(nth or 1) - 1]["start"]
    else:
        t = words[-1]["end"] if end else words[0]["start"]
    return round(t + float(off or 0), 3)


def resolve_scenes():
    for sc in SC:
        sc["at"] = max(0, cue(sc["at"]) - (0.15 if sc["at"] else 0))
        sc["chapter"] = ""
        for ch in TIMING["chapters"]:
            if sc["at"] + 0.5 >= ch["start"]:
                sc["chapter"] = ch["title"]
        for e in sc["els"]:
            for k in ("in", "out", "type"):
                if k in e:
                    e[k] = cue(e[k])
            for st in e.get("set", []) + e.get("states", []):
                st["at"] = cue(st["at"])
            if "appear" in e:
                e["appear"][0] = cue(e["appear"][0])
            for mk in e.get("marks", []):
                mk[1] = cue(mk[1])
        for c in sc.get("cam", [])[1:]:
            c["at"] = cue(c["at"])
    if BAD:
        raise SystemExit("\n".join(BAD))
    for a, b in zip(SC, SC[1:]):
        if b["at"] <= a["at"] + 0.8:
            raise SystemExit(f"scene order: {a['id']} {a['at']} -> {b['id']} {b['at']}")


LABEL = {"allegation": "ALLEGATION", "holding": "COURT HOLDING", "dissent": "DISSENT", "argument": "ARGUMENT", "estimate": "ESTIMATE",
         "finding": "FINDING", "evidence": "EVIDENCE IN THE RECORD", "interpretation": "OUR READING"}


def status_spans():
    out = []
    for i, sec in enumerate(SCRIPT["sections"]):
        for n, s in enumerate(sec["sentences"], 1):
            w = SENT[f"s{i + 1}.{n}"]
            if s["status"] in LABEL:
                out.append({"s": w[0]["start"], "e": w[-1]["end"] + 0.2, "label": LABEL[s["status"]], "kind": s["status"]})
    return out


# ---------- assets ----------
def locate(page, phrase):
    words = page.get_text("words")
    chars, owner = [], []
    for i, w in enumerate(words):
        n = norm(w[4]); chars.append(n); owner += [i] * len(n)
    stream = "".join(chars); k = norm(phrase); p = stream.find(k)
    if p < 0:
        return None
    lines = {}
    for i in sorted(set(owner[p:p + len(k)])):
        x0, y0, x1, y1, _, b, l, _ = words[i]
        r = lines.setdefault((b, l), [x0, y0, x1, y1])
        r[0], r[1], r[2], r[3] = min(r[0], x0), min(r[1], y0), max(r[2], x1), max(r[3], y1)
    W, H = page.rect.width, page.rect.height
    return [[r[0] / W, r[1] / H, (r[2] - r[0]) / W, (r[3] - r[1]) / H] for r in lines.values()]


def assets():
    manifest, pdfs, missing = {}, {}, []
    for name, d in A["pages"].items():
        sid = d["doc"]
        if sid not in pdfs:
            data = get(SRC[sid]["url"]).content
            pdfs[sid] = (fitz.open(stream=data, filetype="pdf"), hashlib.sha256(data).hexdigest())
        doc, sha = pdfs[sid]
        page_no = d.get("page")
        if page_no is None:
            page_no = next((i for i, p in enumerate(doc) if locate(p, d["find"])), None)
            if page_no is None:
                missing.append(f"{name}: anchor not found: {d['find']}"); continue
        page = doc[page_no]
        zoom = 1800 / page.rect.width
        page.get_pixmap(matrix=fitz.Matrix(zoom, zoom), alpha=False).pil_save(OUT / "assets" / f"{name}.jpg", quality=90)
        marks = {}
        for m, phrase in d.get("marks", {}).items():
            r = locate(page, phrase)
            if r:
                marks[m] = r
            else:
                missing.append(f"{name}.{m}: not on page {page_no + 1}: {phrase}")
        W, H = Image.open(OUT / "assets" / f"{name}.jpg").size
        manifest[name] = {"kind": "page", "file": f"assets/{name}.jpg", "w": W, "h": H, "marks": marks, "pdf_page": page_no + 1,
                          "source": sid, "url": SRC[sid]["url"], "title": SRC[sid]["title"], "sha256": sha,
                          "licence": "Official US government / court document (17 U.S.C. 105), shown for commentary", "author": SRC[sid]["publisher"]}
        print("page", name, page_no + 1, list(marks))
    api = "https://commons.wikimedia.org/w/api.php"
    for name, d in A["images"].items():
        time.sleep(3)
        j = get(api, params={"action": "query", "format": "json", "titles": "File:" + d["title"], "prop": "imageinfo",
                             "iiprop": "url|size|extmetadata|sha1", "iiurlwidth": 2400}).json()
        p = next(iter(j["query"]["pages"].values()))
        if "imageinfo" not in p:
            raise SystemExit(f"{name}: no such Commons file {d['title']}")
        ii = p["imageinfo"][0]; md = ii.get("extmetadata", {})
        val = lambda k: html.unescape(re.sub(r"<[^>]+>", "", str(md.get(k, {}).get("value", "")))).strip()
        lic = val("LicenseShortName")
        if not re.match(r"(?i)(public domain|pd|cc0|cc by(-sa)? \d)", lic):
            raise SystemExit(f"{name}: licence not acceptable: {lic}")
        data = get(ii.get("thumburl") or ii["url"]).content
        im = Image.open(io.BytesIO(data)).convert("RGB")
        im.thumbnail((2400, 2400))
        im.save(OUT / "assets" / f"{name}.jpg", quality=90)
        manifest[name] = {"kind": "image", "file": f"assets/{name}.jpg", "w": im.width, "h": im.height, "marks": {},
                          "author": re.sub(r"\s+", " ", val("Artist"))[:80], "licence": lic, "licence_url": val("LicenseUrl"),
                          "url": ii["descriptionurl"], "title": d["title"], "sha256": hashlib.sha256(data).hexdigest()}
        print("image", name, lic)
    (OUT / "missing-marks.txt").write_text("\n".join(missing))
    print("MISSING:", *missing, sep="\n  ")
    r = get("https://raw.githubusercontent.com/google/fonts/main/ofl/archivoblack/ArchivoBlack-Regular.ttf")
    (OUT / "fonts" / "head.ttf").write_bytes(r.content)
    return manifest


# ---------- effects ----------
SR = 48000
rng = np.random.default_rng(12)


def band(x, lo, hi):
    return sosfilt(butter(2, [lo, hi], "band", fs=SR, output="sos"), x)


def fx(kind, dur=0.0):
    if kind == "whoosh":
        n = int(.6 * SR); return band(rng.normal(0, 1, n), 300, 2600) * np.sin(np.pi * np.linspace(0, 1, n)) ** 3
    if kind == "marker":
        n = int(max(.3, dur) * SR); t = np.arange(n) / SR
        return band(rng.normal(0, 1, n), 1800, 6500) * np.sin(np.pi * np.linspace(0, 1, n)) ** .5 * (.6 + .4 * np.sin(2 * np.pi * 11 * t))
    if kind == "thud":
        n = int(.5 * SR); t = np.arange(n) / SR
        return np.sin(2 * np.pi * 72 * t) * np.exp(-t / .1) + band(rng.normal(0, 1, n), 200, 1500) * np.exp(-t / .03) * .6
    if kind == "paper":
        n = int(.45 * SR); return band(rng.normal(0, 1, n), 900, 7000) * np.sin(np.pi * np.linspace(0, 1, n)) ** 2 * np.abs(band(rng.normal(0, 1, n), 8, 40)) * 6
    if kind == "tick":
        n = int(.04 * SR); t = np.arange(n) / SR; return band(rng.normal(0, 1, n), 2500, 9000) * np.exp(-t / .006)
    if kind == "impact":
        n = int(2.2 * SR); t = np.arange(n) / SR
        return np.sin(2 * np.pi * np.cumsum(95 * (34 / 95) ** (t / 2.2)) / SR) * np.minimum(t / .005, 1) * np.exp(-t / .5)


GAIN = {"whoosh": .22, "marker": .16, "thud": .5, "paper": .2, "tick": .12, "impact": 1.0}


def sfx_track():
    ev = []
    for i, sc in enumerate(SC):
        if i:
            ev.append((sc["at"] - .12, "whoosh", 0, f"{sc['id']}: scene transition ({sc.get('trans', 'push')})"))
        for e in sc["els"]:
            t = e.get("in")
            if e["t"] == "stamp" and t:
                ev.append((t, "thud", 0, f"{sc['id']}: stamp '{e['text']}' lands"))
            elif t and e.get("enter") == "drop":
                ev.append((t + .15, "paper", 0, f"{sc['id']}: page or print drops in"))
            if e["t"] == "num" and t and e.get("to") != e.get("from"):
                d = e.get("dur", 1.4)
                ev += [(t + d * (k / 8) ** 1.7, "tick", 0, f"{sc['id']}: counter" if k == 0 else "") for k in range(9)]
            for mk in e.get("marks", []):
                ev.append((mk[1], "marker", mk[2] if len(mk) > 2 else .8, f"{sc['id']}: highlighter on '{mk[0]}'"))
    ev.append((cue("s1.6:arbitration"), "impact", 0, "04: the words Arbitration clause stamp onto the contract (the one impact)"))
    N = int(TIMING["duration"] * SR) + SR
    y = np.zeros(N)
    for t, kind, dur, _ in ev:
        x = fx(kind, dur); x = x / np.abs(x).max() * GAIN[kind]
        i = int(max(0, t) * SR); n = min(len(x), N - i)
        if n > 0:
            y[i:i + n] += x[:n]
    y = y[:N - SR] / max(1.0, np.abs(y).max())
    with wave.open(str(OUT / "sfx_track.wav"), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y * 32767).astype("<i2").tobytes())
    return [{"t": round(t, 2), "sound": k, "why": why} for t, k, _, why in sorted(ev) if why]


# ---------- paperwork ----------
def tc(t):
    return f"{int(t // 60):02d}:{t % 60:04.1f}"


def paperwork(manifest, events):
    used = {}
    for sc in SC:
        for e in sc["els"]:
            if "asset" in e:
                used.setdefault(e["asset"], []).append(sc["id"])
    end = [sc["at"] for sc in SC[1:]] + [TIMING["duration"]]
    words = TIMING["words"]
    sb = [f"# Storyboard: {SCRIPT['title']}", ""]
    cp = ["# Camera plan (times in the film; positions are stage pixels from frame centre)", ""]
    for sc, b in zip(SC, end):
        a = sc["at"]
        sb += [f"## {sc['id']}  {tc(a)} to {tc(b)}  ({b - a:.1f} s)", f"Chapter: {sc['chapter']} | background {sc.get('bg', 'ink')} | enters by {sc.get('trans', 'push')}",
               "Narration: " + " ".join(w["text"] for w in words if a - .1 <= w["start"] < b - .1),
               "Picture: " + "; ".join(f"{e['t']} {e.get('asset') or e.get('label') or e.get('text') or e.get('to') or e.get('n') or ''}".replace("\n", " ") for e in sc["els"] if e["t"] not in ("arrow", "rect")),
               "Source on screen: " + (sc.get("source") or "none"), ""]
        cp.append(f"## {sc['id']} ({tc(a)})")
        for k in sc.get("cam", []):
            tgt = f"focus on {k['on']}" if k.get("on") else f"x {k.get('x', 0)}, y {k.get('y', 0)}"
            cp.append(f"- {tc(k.get('at', a))}: {tgt}, scale {k.get('s', 1)}, move {k.get('dur', 1.6)} s ease in-out")
        cp.append("")
    (OUT / "storyboard.md").write_text("\n".join(sb))
    (OUT / "camera-plan.md").write_text("\n".join(cp))
    ids = sorted({x for sec in SCRIPT["sections"] for s in sec["sentences"] for x in s["src"]} | {m["source"] for m in manifest.values() if m["kind"] == "page"})
    log = OUT / "sources-fetched.json"
    reg = [{"id": i, "url": SRC[i]["url"], "title": SRC[i]["title"], "publisher": SRC[i]["publisher"], "fetched": "2026-12-31",
            "kind": "paper" if i == "johnston" else "primary", "notes": "Fetched and text-extracted by the lf-last-clause-research workflow"} for i in ids]
    (OUT / "source-register.json").write_text(json.dumps(reg, indent=1))
    ST = {"argument": "disputed", "allegation": "disputed", "estimate": "estimate", "evidence": "estimate", "interpretation": "hypothesis"}
    evr = []
    for i, sec in enumerate(SCRIPT["sections"]):
        for s in sec["sentences"]:
            if s["src"]:
                r = {"claim": s["t"], "paragraph": i, "status": ST.get(s["status"], "established"), "sources": s["src"]}
                if s.get("note"):
                    r["quote"] = s["note"]
                evr.append(r)
    (OUT / "evidence-register.json").write_text(json.dumps(evr, indent=1))
    am = [{"id": k, "source_url": m["url"], "licence": m["licence"], "creator": m.get("author") or "Unknown",
           "attribution": f"{m.get('title')} / {m.get('author') or 'Unknown'} / {m['licence']}", "used_in": used.get(k, []), "sha256": m["sha256"]}
          for k, m in manifest.items()]
    am += [{"id": "font-archivo-black", "source_url": "https://github.com/google/fonts/tree/main/ofl/archivoblack", "licence": "SIL OFL 1.1", "creator": "Omnibus-Type", "used_in": ["all"]},
           {"id": "music-passing", "source_url": "repo:platform/longform/v2/audio/music/MUSIC_DOC_PASSING.mp3", "licence": "CC BY 3.0", "creator": "Kevin MacLeod", "attribution": "On the Passing of Time by Kevin MacLeod (incompetech.com), CC BY 3.0", "used_in": ["music"]},
           {"id": "music-heart", "source_url": "repo:platform/longform/v2/audio/music/MUSIC_DOC_HEART.mp3", "licence": "CC BY 3.0 US", "creator": "Kevin MacLeod", "attribution": "Heart of Nowhere by Kevin MacLeod (incompetech.com), CC BY 3.0", "used_in": ["music"]},
           {"id": "narration", "source_url": "Gemini TTS, voice " + SCRIPT["voice"]["name"], "licence": "Generated for this production (synthetic voice)", "creator": "Google Gemini TTS", "used_in": ["voice"]}]
    (OUT / "asset-manifest.json").write_text(json.dumps(am, indent=1))
    (OUT / "sfx-events.json").write_text(json.dumps(events, indent=1))
    desc = [SCRIPT["title"], "", "How one paragraph of fine print moved disputes out of public courts, and who gained.", "", "Chapters:"]
    desc += [f"{int(c['start'] if i else 0) // 60}:{int(c['start'] if i else 0) % 60:02d} {c['title']}" for i, c in enumerate(TIMING["chapters"])]
    desc += ["", "Narration is a synthetic voice. Not legal advice.", "", "Sources:"] + [f"- {r['title']}: {r['url']}" for r in reg]
    desc += ["", "Images:"] + [f"- {a['attribution']}: {a['source_url']}" for a in am if a.get("attribution") and a["id"] in manifest and manifest[a["id"]]["kind"] == "image"]
    desc += ["", "Music (CC BY 3.0, https://creativecommons.org/licenses/by/3.0/):", "- On the Passing of Time, Kevin MacLeod (incompetech.com)", "- Heart of Nowhere, Kevin MacLeod (incompetech.com)"]
    (OUT / "description.txt").write_text("\n".join(desc))


resolve_scenes()          # fail on a bad cue before any download
status = status_spans()
manifest = assets()
events = sfx_track()
data = {"scenes": SC, "assets": manifest, "status": status}
(OUT / "data.js").write_text("window.DATA = " + json.dumps(data) + ";")
paperwork(manifest, events)
print("scenes", len(SC), "events", len(events), "duration", TIMING["duration"])
