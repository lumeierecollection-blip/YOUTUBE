#!/usr/bin/env python3
"""Documentary build steps. Each is a sub-command so the GitHub workflow can spread the render over many machines.

  prep OUT        narration (tools/narrate.py), media (media.json: fetched, licence re-read for Commons, conformed to
                  1920x1080 / 30 fps, sha256 recorded), soundbites and sound effects cut, the edit (edl.json) resolved
                  against the narration's exact times into remotion props, and the provenance / rights log.
  stills OUT T..  render single frames at the given times (seconds) for review, plus a contact sheet.
  shard OUT I N   render shard I of N (a contiguous frame range) to OUT/seg-I.mp4, picture only.
  join OUT        join the shards, mix voice + soundbites + effects + music bed, then the checks, thumbnail and report.
Prep output lives in OUT/prep and is passed between jobs as an artifact."""
import hashlib, json, math, os, re, shutil, subprocess, sys, time, urllib.parse, urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
DOC = os.path.dirname(HERE)
REPO = os.path.abspath(os.path.join(DOC, "../../.."))
RM = os.path.join(DOC, "remotion")
PUBLIC = os.path.join(RM, "public", "doc")
FPS = 30
UA = {"User-Agent": "NewReferenceProduction/1.0 (https://github.com/lumeierecollection-blip/YOUTUBE; fact-checked documentary)"}
BROWSER_UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36"
LIC_OK = re.compile(r"^(CC BY(-SA)? ?[0-9.]*|CC0|Public domain|PD|No restrictions)", re.I)
strip = lambda h: re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", h or "")).strip()
sha = lambda f: hashlib.sha256(open(f, "rb").read()).hexdigest()
norm = lambda w: re.sub(r"[^a-z0-9]", "", w.lower())


def log(*a): print("[build]", *a, flush=True)


def sh(*a, timeout=3600, **kw):
    p = subprocess.run([str(x) for x in a], capture_output=True, text=True, timeout=timeout, **kw)
    if p.returncode != 0: raise SystemExit(f"{a[0]} failed: {p.stderr[-2000:]}")
    return p


def get(url, binary=True, tries=4, ua=None):
    for i in range(tries):
        try:
            h = dict(UA); h["User-Agent"] = ua or UA["User-Agent"]
            with urllib.request.urlopen(urllib.request.Request(url, headers=h), timeout=120) as r:
                b = r.read(); return b if binary else json.loads(b)
        except Exception as e:
            log("retry", url[:90], e); time.sleep(5 * (i + 1))
    return None


def dur(f): return float(sh("ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f).stdout)


def J(name): return json.load(open(os.path.join(DOC, name)))


# --------------------------------------------------------------------------------------------------------------
def commons_info(title, width=2400):
    q = urllib.parse.urlencode({"action": "query", "format": "json", "titles": title, "prop": "imageinfo", "iiprop": "url|size|mime|extmetadata", "iiurlwidth": width})
    j = get("https://commons.wikimedia.org/w/api.php?" + q, binary=False) or {}
    pg = next(iter((j.get("query", {}).get("pages", {}) or {"x": {}}).values()))
    return (pg.get("imageinfo") or [None])[0]


def resolve_page_video(page, pick=0, match=None):
    h = (get(page, ua=BROWSER_UA) or b"").decode("utf-8", "replace")
    raw = set(u.replace("\\/", "/").replace("\\u002F", "/") for u in re.findall(r'https?:(?:\\?/|\\u002F){2}[^"\'\s<>]+?\.(?:mp4|m3u8)[^"\'\s<>\\]*', h))
    urls = sorted(set(raw))
    if match: urls = [u for u in urls if match in u]
    hls = [u for u in urls if "/hls/" in u] or urls
    return hls[pick] if len(hls) > pick else None


def prep_media(OUT):
    """media.json -> public/doc files (conformed) + rights rows."""
    from PIL import Image
    media = J("media.json")
    os.makedirs(PUBLIC, exist_ok=True)
    pmedia, rights, cache = {}, [], {}
    for key, m in media["items"].items():
        row = {"key": key, **{k: m.get(k) for k in ("subject", "credit", "owner", "rights", "page", "use", "licence")}}
        if m.get("frame_of"):
            srcm = pmedia[m["frame_of"]]; dst = os.path.join(PUBLIC, key + ".jpg")
            sh("ffmpeg", "-y", "-v", "error", "-ss", str(m["t"]), "-i", os.path.join(PUBLIC, srcm["src"]), "-frames:v", "1", "-q:v", "2", dst)
            pmedia[key] = {"src": key + ".jpg", "kind": "img", "w": 1920, "h": 1080, "credit": m["credit"]}
            row.update(sha256=sha(dst), derived_from=m["frame_of"], at_s=m["t"]); rights.append(row); continue
        url = m.get("url")
        if m.get("commons"):
            ii = commons_info(m["commons"], m.get("width", 2400))
            if not ii: raise SystemExit(f"{key}: not on Commons: {m['commons']}")
            lic = strip(ii.get("extmetadata", {}).get("LicenseShortName", {}).get("value"))
            if not LIC_OK.match(lic or ""): raise SystemExit(f"{key}: Commons licence not cleared ({lic})")
            row.update(licence=lic, file_page=ii.get("descriptionurl"), artist=strip(ii.get("extmetadata", {}).get("Artist", {}).get("value"))[:160])
            url = ii.get("url") if m.get("kind") == "video" else (ii.get("thumburl") or ii.get("url"))
        if m.get("page_video"):
            url = resolve_page_video(m["page"], m.get("pick", 0), m.get("match")) or m.get("url")
        if not url:
            if m.get("optional"): log("optional missing", key); continue
            raise SystemExit(f"{key}: no address")
        row["url"] = url
        if m.get("kind") == "video":
            dst = os.path.join(PUBLIC, key + ".mp4")
            ss, tt = m.get("ss", 0), m.get("t", 30)
            # Clock note (found in render 3): some HLS clips start their video several seconds after the stream's
            # own start, so the conformed file keeps a start offset S (its start_time). Remotion seeks by timestamp,
            # which is the source's clock: the same clock as the soundbites, so "sync" needs no correction. ffmpeg
            # strips and frame_of count frames from the first one, so a plain "in" chosen from a strip gets S added
            # in resolve_edl. S is logged here and kept in pmedia as "offset".
            vf = (f"crop={m['crop']}," if m.get("crop") else "") + "scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,fps=30,format=yuv420p"
            p = subprocess.run(["ffmpeg", "-y", "-v", "error", "-user_agent", BROWSER_UA, "-ss", str(ss), "-i", url, "-t", str(tt), "-an", "-vf", vf,
                                "-c:v", "libx264", "-preset", "veryfast", "-crf", "16", "-g", "30", dst], capture_output=True, text=True, timeout=1800)
            if p.returncode != 0 or not os.path.exists(dst):
                if m.get("optional"): log("optional clip failed", key, p.stderr[-300:]); continue
                raise SystemExit(f"{key}: clip failed: {p.stderr[-600:]}")
            st = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=start_time", "-of", "csv=p=0", dst], capture_output=True, text=True).stdout.strip()
            off = round(float(st), 3) if st else 0.0
            off = off if off > 0.25 else 0.0  # the usual 2-frame encoder offset is not a clock gap
            log("clip", key, "start offset", off)
            pmedia[key] = {"src": key + ".mp4", "kind": "video", "w": 1920, "h": 1080, "dur": round(dur(dst), 2), "credit": m["credit"], "offset": off}
            row["source_in_s"], row["source_len_s"] = ss, tt
            # a 1-frame-per-second strip of the conformed clip (10 per row, numbered by clip second) for choosing in-points
            os.makedirs(os.path.join(OUT, "strips"), exist_ok=True)
            subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", dst, "-vf", "fps=1,scale=240:-2,tile=10x13",
                            "-frames:v", "1", os.path.join(OUT, "strips", key + ".jpg")], capture_output=True, text=True, timeout=600)
        else:
            if url not in cache: cache[url] = get(url, ua=None if "wikimedia.org" in url else BROWSER_UA)  # several crops come from one comic page
            b = cache[url]
            if not b or len(b) < 5000:
                if m.get("optional"): log("optional image missing", key); continue
                raise SystemExit(f"{key}: download failed {url}")
            raw = os.path.join(OUT, "dl-" + key); open(raw, "wb").write(b)
            im = Image.open(raw).convert("RGB")
            if m.get("crop"):
                w_, h_, x_, y_ = [int(v) for v in m["crop"].split(":")]; im = im.crop((x_, y_, x_ + w_, y_ + h_))
            if max(im.size) > 3200: im.thumbnail((3200, 3200))
            if m.get("cutout"):  # figure lifted off its background, saved with transparency
                from rembg import new_session, remove
                cut = remove(im, session=new_session("isnet-general-use"))
                box = cut.getchannel("A").point(lambda v: 255 if v > 24 else 0).getbbox()
                if not box: raise SystemExit(f"{key}: cut-out is empty")
                im = cut.crop(box); name = key + ".png"; dst = os.path.join(PUBLIC, name); im.save(dst)
            else:
                name = key + ".jpg"; dst = os.path.join(PUBLIC, name); im.save(dst, quality=92)
            os.remove(raw)
            pmedia[key] = {"src": name, "kind": "img", "w": im.width, "h": im.height, "credit": m["credit"]}
            row["pixels"] = f"{im.width}x{im.height}"
        row["sha256"] = sha(dst); rights.append(row)
        log("media", key, pmedia[key]["kind"], pmedia[key].get("dur", pmedia[key]["w"]))
    return pmedia, rights


def prep_audio_assets(OUT):
    """soundbites (cut from news footage with their own sound) and effects (CC0 / CC BY, licence re-read)."""
    aud = J("audio.json")
    A = os.path.join(OUT, "audio"); os.makedirs(A, exist_ok=True)
    rows, full = [], {}
    for key, b in aud.get("bites", {}).items():
        url = resolve_page_video(b["page"], b.get("pick", 0), b.get("match")) if b.get("page_video") else b["url"]
        dst = os.path.join(A, f"bite-{key}.wav")
        # Seeking inside these HLS streams can return no audio at all, so read each stream once and cut from the file.
        if url not in full:
            full[url] = os.path.join(A, f"full-{len(full)}.wav")
            sh("ffmpeg", "-y", "-v", "error", "-user_agent", BROWSER_UA, "-i", url, "-map", "0:a:0", "-vn", "-af", "aresample=async=1:first_pts=0", "-ac", "2", "-ar", "48000", full[url], timeout=900)
        sh("ffmpeg", "-y", "-v", "error", "-ss", str(b["ss"]), "-t", str(b["t"]), "-i", full[url],
           "-af", f"afade=t=in:d={b.get('fade_in', 0.08)},afade=t=out:st={b['t'] - b.get('fade_out', 0.25):.3f}:d={b.get('fade_out', 0.25)}", dst, timeout=900)
        if dur(dst) < b["t"] - 0.5: raise SystemExit(f"bite {key}: only {dur(dst):.2f} s of {b['t']} s at {b['ss']} s")
        rows.append({"kind": "soundbite", "key": key, "page": b["page"], "url": url, "in_s": b["ss"], "len_s": b["t"], "credit": b["credit"], "words": b.get("words"), "sha256": sha(dst)})
    for f in full.values(): os.remove(f)
    for key, s in aud.get("sfx", {}).items():
        lic = s.get("licence")
        if s.get("openverse_id"):
            ov = get(f"https://api.openverse.org/v1/audio/{s['openverse_id']}/", binary=False)
            if ov:
                lic = f"{ov.get('license')} {ov.get('license_version')}"
                if ov.get("license") not in ("cc0", "by", "pdm"): raise SystemExit(f"sfx {key}: licence {lic}")
                s.setdefault("url", ov.get("url")); s.setdefault("page", ov.get("foreign_landing_url")); s.setdefault("creator", ov.get("creator")); s.setdefault("title", ov.get("title"))
        raw = os.path.join(A, f"raw-{key}.wav")
        if s.get("earshot"):
            sh("earshot", "sfx", "render", s["earshot"], "-o", raw, timeout=900)
            lic = "made by earshot (MIT), synthesised by code"; s.setdefault("title", s["earshot"]); s.setdefault("page", "https://github.com/Leonxlnx/earshot")
        else:
            b_ = get(s["url"])
            if not b_: raise SystemExit(f"sfx {key}: download failed")
            open(raw, "wb").write(b_)
        dst = os.path.join(A, f"sfx-{key}.wav")
        af = f"atrim=start={s.get('ss', 0)}:duration={s.get('t', 4)},asetpts=PTS-STARTPTS,afade=t=out:st={max(0.05, s.get('t', 4) - s.get('fade', 0.4)):.3f}:d={s.get('fade', 0.4)}"
        sh("ffmpeg", "-y", "-v", "error", "-i", raw, "-af", af, "-ac", "2", "-ar", "48000", dst); os.remove(raw)
        rows.append({"kind": "sfx", "key": key, "title": s.get("title"), "creator": s.get("creator"), "licence": lic, "page": s.get("page"), "sha256": sha(dst)})
    m = aud["music"]
    b_ = get(m["url"])
    if not b_ or len(b_) < 100000: raise SystemExit("music download failed")
    mf = os.path.join(A, "music-src.mp3"); open(mf, "wb").write(b_)
    rows.append({"kind": "music", **{k: m.get(k) for k in ("title", "creator", "licence", "licence_url", "page", "url")}, "sha256": sha(mf)})
    return rows


# cue language: "o3" sentence start, "o3:end" sentence end, "o3@iron mask" phrase start, "o3@iron mask:end" phrase end,
# "gap:ch1" chapter-card gap start, "gap:ch1:end", "bite:ID" / "bite:ID:end"; optional "+0.4" / "-0.2" suffix.
def make_cue(T):
    words = T["words"]
    sent = {s["id"]: s for s in T["sentences"]}

    def phrase(sid, ph, end=False):
        ws = [w for w in words if w["sentence"] == sid]
        want = [norm(x) for x in ph.split() if norm(x)]
        for i in range(len(ws) - len(want) + 1):
            if all(norm(ws[i + j]["text"]) == want[j] for j in range(len(want))):
                return ws[i + len(want) - 1]["end"] if end else ws[i]["start"]
        raise SystemExit(f"cue phrase not found: {sid}@{ph}")

    def cue(c):
        off = 0.0
        m = re.match(r"^(.*?)([+-][0-9.]+)$", c)
        if m and not c.startswith("+"): c, off = m.group(1), float(m.group(2))
        end = c.endswith(":end")
        if end: c = c[:-4]
        if c.startswith("gap:"):
            g = next(g for g in T["gaps"] if g["chapter"] == c[4:]); return (g["end"] if end else g["start"]) + off
        if c.startswith("bite:"):
            b = next(b for b in T["bites"] if b["id"] == c[5:]); return (b["end"] if end else b["start"]) + off
        if c == "END": return T["duration"] + off
        if "@" in c:
            sid, ph = c.split("@", 1); return phrase(sid, ph, end) + off
        return (sent[c]["end"] if end else sent[c]["start"]) + off
    return cue


def bite_words(OUT, T):
    """Word-synced captions for the real soundbites: faster-whisper times them, audio.json's caption gives the words."""
    import difflib
    from faster_whisper import WhisperModel
    aud = J("audio.json")["bites"]
    model, out, bad = None, [], []
    for b in T["bites"]:
        cap = aud[b["id"]].get("caption", "")
        if not cap: continue
        model = model or WhisperModel("small.en", device="cpu", compute_type="int8")
        segs, _ = model.transcribe(os.path.join(OUT, "audio", f"bite-{b['id']}.wav"), word_timestamps=True, language="en",
                                   beam_size=5, vad_filter=False, condition_on_previous_text=False, no_speech_threshold=None)
        heard = [(norm(w.word), w.start, w.end) for s in segs for w in s.words if norm(w.word)]
        toks = cap.split()
        times = [None] * len(toks)
        sm = difflib.SequenceMatcher(a=[norm(x) for x in toks], b=[h[0] for h in heard], autojunk=False)
        for i, j, n in sm.get_matching_blocks():
            for k in range(n): times[i + k] = (heard[j + k][1], heard[j + k][2])
        matched = sum(1 for x in times if x)
        log("bite caption", b["id"], f"{matched}/{len(toks)} words matched; heard:", " ".join(h[0] for h in heard))
        if matched < 0.6 * len(toks): bad.append(b["id"]); continue
        i, prev, end = 0, heard[0][1], b["end"] - b["start"]
        while i < len(toks):  # words the recogniser missed share the gap between their neighbours
            if times[i]: prev = times[i][1]; i += 1; continue
            j = i
            while j < len(toks) and not times[j]: j += 1
            step = max(0.05, ((times[j][0] if j < len(toks) else min(end, prev + 0.4 * (j - i))) - prev) / (j - i))
            for k in range(i, j): times[k] = (prev + (k - i) * step, prev + (k - i + 1) * step)
            i = j
        out += [{"text": w, "start": round(b["start"] + a, 3), "end": round(b["start"] + min(z, end), 3), "bite": True} for w, (a, z) in zip(toks, times)]
    if bad: raise SystemExit(f"bite captions that do not match their recording: {', '.join(bad)}")
    return out


def resolve_edl(T, pmedia):
    edl = J("edl.json")
    cue = make_cue(T)
    shots = []
    for i, s in enumerate(edl["shots"]):
        s = dict(s); s["start"] = 0.0 if i == 0 else round(cue(s.pop("at")), 3)
        s.pop("at", None)
        shots.append(s)
    for i, s in enumerate(shots):
        s["end"] = shots[i + 1]["start"] if i + 1 < len(shots) else round(T["duration"], 3)
        if s["end"] <= s["start"]: raise SystemExit(f"shot {s['id']} has no length ({s['start']} -> {s['end']})")
        # sync: [cue, source second] -> the clip's in-point is chosen so that source second plays exactly at the cue
        clip = pmedia.get(s.get("media") or s.get("print"), {})
        if s.get("in") is not None and not s.get("sync") and clip.get("offset"):
            s["in"] = round(s["in"] + clip["offset"], 3)  # strip seconds -> the clip's own clock
        if s.get("sync"):
            c, src = s.pop("sync"); s["in"] = round(src - (cue(c) - s["start"]) * s.get("rate", 1), 3)
            if s["in"] < 0: log(f"WARNING shot {s['id']}: sync wants in={s['in']}, clamped to 0"); s["in"] = 0.0
        # beats: {"field.path": cue} -> seconds from shot start
        for path, c in (s.pop("beats", {}) or {}).items():
            v = round(cue(c) - s["start"], 3)
            tgt = s; parts = path.split(".")
            for p_ in parts[:-1]: tgt = tgt[int(p_)] if p_.isdigit() else tgt[p_]
            last = parts[-1]
            if last.isdigit(): tgt[int(last)] = v
            else: tgt[last] = v
        keys = [s.get("media"), s.get("print"), *(s.get("prints") or []), (s.get("left") or {}).get("media"), (s.get("right") or {}).get("media")]
        for k in keys:
            if k and k not in pmedia: raise SystemExit(f"shot {s['id']}: media {k} not prepared")
        if s["kind"] == "picture" and pmedia.get(s["media"], {}).get("kind") == "video":
            m = pmedia[s["media"]]; need = (s["end"] - s["start"]) * (s.get("rate", 1)) + s.get("in", 0)
            if need > m["dur"] + 0.05: log(f"WARNING shot {s['id']}: clip {s['media']} is {m['dur']}s, shot needs {need:.2f}s (last frame holds)")
    overlays = []
    at = edl.get("auto_tags")
    if at:  # one claim tag per run of sentences that share a tag (and tag text) inside a chapter; scene lines get none
        sc = J("script.json"); texts = at.get("text", {}); runs = []
        for ch in sc["chapters"]:
            prev = None
            for se in ch["sentences"]:
                key = (se["tag"], texts.get(se["id"], ""))
                if se["tag"] in ("scene", None) or se["id"] in at.get("skip", []): prev = None; continue
                if prev and prev[0] == key: prev[2] = se["id"]
                else: prev = [key, se["id"], se["id"]]; runs.append(prev)
        for (tag, txt), a, b in runs:
            o = {"kind": "tag", "tag": tag, "from": f"{a}+0.15", "to": f"{b}:end"}
            if txt: o["text"] = txt
            edl.setdefault("overlays", []).append(o)
    for i, o in enumerate(edl.get("overlays", [])):
        o = dict(o); o["start"] = round(cue(o.pop("from")), 3); o["end"] = round(cue(o.pop("to")), 3); o.setdefault("id", f"ov{i}")
        overlays.append(o)
    return shots, overlays


def cmd_prep(OUT):
    P = os.path.join(OUT, "prep"); os.makedirs(P, exist_ok=True)
    narr = J("narration-plan.json")
    json.dump(narr, open(os.path.join(P, "narration-plan.json"), "w"))
    sh(sys.executable, os.path.join(HERE, "narrate.py"), os.path.join(DOC, "script.json"), os.path.join(P, "narration-plan.json"), P, timeout=5400)
    T = json.load(open(os.path.join(P, "timing.json")))
    log("narration", T["duration"], "s", T["words_matched"])
    pmedia, rights = prep_media(P)
    arows = prep_audio_assets(P)
    shots, overlays = resolve_edl(T, pmedia)
    props = {"duration": round(T["duration"], 3), "shots": shots, "overlays": overlays, "media": pmedia, "base": "doc", "thumb": J("edl.json").get("thumb"),
             "words": T["words"], "biteWords": bite_words(P, T), "ribbon": J("edl.json").get("ribbon")}
    json.dump(props, open(os.path.join(P, "props.json"), "w"), indent=1)
    json.dump({"visual": rights, "audio": arows}, open(os.path.join(P, "provenance.json"), "w"), indent=1)
    shutil.copytree(PUBLIC, os.path.join(P, "public-doc"), dirs_exist_ok=True)
    log("prep done:", len(shots), "shots,", len(overlays), "overlays,", len(pmedia), "media")


def restore_prep(OUT):
    P = os.path.join(OUT, "prep")
    os.makedirs(os.path.dirname(PUBLIC), exist_ok=True)
    if not os.path.isdir(PUBLIC): shutil.copytree(os.path.join(P, "public-doc"), PUBLIC)
    return P


def remotion(*args, cwd=RM):
    cmd = ["npx", "remotion", *args, "--log=error"]
    if os.environ.get("CHROME_PATH"): cmd.append(f"--browser-executable={os.environ['CHROME_PATH']}")
    return sh(*cmd, cwd=cwd, timeout=7200)


def cmd_stills(OUT, times):
    P = restore_prep(OUT); S = os.path.join(OUT, "stills"); os.makedirs(S, exist_ok=True)
    props = json.load(open(os.path.join(P, "props.json")))
    if not times:  # one frame from the middle of every shot, plus 0.6 s in
        times = []
        for s in props["shots"]:
            times += [round(s["start"] + min(0.8, (s["end"] - s["start"]) / 3), 2), round((s["start"] + s["end"]) / 2, 2)]
    from PIL import Image, ImageDraw
    sh("npx", "remotion", "bundle", "src/index.ts", "--out-dir=build", "--log=error", cwd=RM, timeout=1800)  # once, not per frame
    files = []
    for t in times:
        f = os.path.join(S, f"t{t:08.2f}.jpg")
        remotion("still", "build", "Doc", f, f"--props={os.path.join(P, 'props.json')}", f"--frame={int(round(t * FPS))}", "--image-format=jpeg", "--jpeg-quality=85")
        files.append((t, f))
    cols, tw, th = 4, 480, 270
    for part in range(0, len(files), 40):
        ff = files[part:part + 40]
        sheet = Image.new("RGB", (cols * tw, ((len(ff) + cols - 1) // cols) * (th + 24)), "white"); d = ImageDraw.Draw(sheet)
        for i, (t, f) in enumerate(ff):
            im = Image.open(f); im.thumbnail((tw, th)); x, y = (i % cols) * tw, (i // cols) * (th + 24); sheet.paste(im, (x, y))
            shot = next((s["id"] for s in props["shots"] if s["start"] <= t < s["end"]), "?")
            d.text((x + 4, y + th + 4), f"{t:.2f}s  {shot}", fill="black")
        sheet.save(os.path.join(S, f"sheet-{part // 40}.jpg"), quality=82)


def cmd_shard(OUT, i, n):
    P = restore_prep(OUT)
    props = json.load(open(os.path.join(P, "props.json")))
    total = math.ceil(props["duration"] * FPS)
    per = math.ceil(total / n); a = i * per; b = min(total, a + per) - 1
    if a > b: log("empty shard"); return
    seg = os.path.join(OUT, f"seg-{i:02d}.mp4")
    t0 = time.time()
    remotion("render", "src/index.ts", "Doc", seg, f"--props={os.path.join(P, 'props.json')}", f"--frames={a}-{b}", "--concurrency=4", "--crf=17",
             "--codec=h264", "--pixel-format=yuv420p", "--muted", "--x264-preset=medium")
    log(f"shard {i}/{n} frames {a}-{b} in {time.time() - t0:.0f}s")


if __name__ == "__main__":
    c = sys.argv[1]
    if c == "prep": cmd_prep(sys.argv[2])
    elif c == "stills": cmd_stills(sys.argv[2], [float(x) for x in sys.argv[3:]])
    elif c == "shard": cmd_shard(sys.argv[2], int(sys.argv[3]), int(sys.argv[4]))
    elif c == "join":
        sys.path.insert(0, HERE); import join; join.main(sys.argv[2])
    else: raise SystemExit("unknown command " + c)
