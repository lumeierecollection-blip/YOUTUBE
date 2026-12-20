#!/usr/bin/env python3
"""
Cue-sheet driven sound effects from real, openly licensed recordings (Openverse audio search, CC0 and CC BY only),
placed so the onset of each recording lands on the visual event. Follows the foley-skill workflow
(ekcheungAI/foley-skill: find cues, fetch licensed audio, align onset, check, record source and licence).

  realsfx.py EVENTS.json OUT.wav --seconds 28.4 --report REPORT_DIR --cache CACHE_DIR [--bed-dir AUDIO_DIR] [--fallback-palette P]

EVENTS.json is a list of {kind, t, dur?, label?, visual?, why?}. Kinds: paper, stamp, impact, lowhit, shutter, tick, ink, swish.
A cue whose kind cannot be fetched is synthesised by sfx.py and is marked "synthesised" in the report; nothing is hidden.
Writes REPORT_DIR/sfx-cue-sheet.json, sfx-sources.json (per file: title, creator, licence, URL) and sfx-timing-report.json.
The Openverse User-Agent is generic; no personal data is sent.
"""
import argparse, json, os, subprocess, sys, time, urllib.parse, urllib.request, urllib.error, hashlib, tempfile
import numpy as np

SR = 44100
UA = "nrp-sfx/1.0 (open-source video production; CC audio search)"
# query terms tried in order, longest allowed clip, level re the bed in dB (positive = louder), what the sound is for
KINDS = {
    "paper":   dict(q=["paper slide", "paper rustle", "paper"], maxd=0.8, gain=-9, fallback="paper"),
    "stamp":   dict(q=["rubber stamp", "stamp thud"], maxd=0.7, gain=-5, fallback="stamp"),
    "impact":  dict(q=["cinematic hit", "impact hit", "boom"], maxd=1.8, gain=-6, fallback="impact"),
    "lowhit":  dict(q=["cinematic low boom", "sub drop", "deep boom"], maxd=2.4, gain=-7, fallback="impact"),
    "shutter": dict(q=["camera shutter", "camera click"], maxd=0.6, gain=-7, fallback="tick"),
    "tick":    dict(q=["clock tick", "click", "tick"], maxd=0.25, gain=-12, fallback="tick"),
    "ink":     dict(q=["pen scratch", "marker writing", "pencil drawing"], maxd=2.0, gain=-12, fallback="ink"),
    "swish":   dict(q=["swoosh", "whoosh", "swish"], maxd=0.7, gain=-10, fallback="whoosh"),
    "snap":    dict(q=["string snap", "rope snap", "thread snap", "rubber band snap"], maxd=0.6, gain=-8, fallback="tick"),
}
OK_LIC = {"cc0", "by", "pdm"}
SPEECH = __import__("re").compile(r"(^LL-Q\d)|pronunciation|\bspeech\b|\bspoken\b|\bvoice\b|\bsaying\b|\bnarrat|\bwords?\b", __import__("re").I)
SPEECH_CATS = {"pronunciation", "podcast", "audiobook", "news", "music"}


DEADLINE = time.time() + 240
BLOCKED = {"n": 0}


def http(url, binary=False, tries=4):
    last = None
    for i in range(tries):
        if time.time() > DEADLINE:
            break
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=40) as r:
                b = r.read()
            BLOCKED["n"] = 0
            return b if binary else json.loads(b.decode("utf-8"))
        except urllib.error.HTTPError as e:
            last = e
            wait = 6 * (i + 1)
            if e.code == 429:
                BLOCKED["n"] += 1
                try:
                    wait = min(45, max(wait, int(e.headers.get("Retry-After", "0"))))
                except Exception:  # noqa
                    pass
                wait = max(wait, 15 * (i + 1))
            time.sleep(wait)
        except Exception as e:  # noqa
            last = e
            time.sleep(4 * (i + 1))
    raise RuntimeError(str(last))


def decode(path, maxd):
    p = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-t", str(maxd + 3), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True)
    if p.returncode != 0 or not p.stdout:
        raise RuntimeError("decode failed")
    return np.frombuffer(p.stdout, dtype=np.float32).astype(np.float64)


def onset_index(x, thr=0.22):
    w = int(0.005 * SR)
    n = len(x) // w
    if n < 3:
        return 0
    env = np.sqrt(np.mean(x[: n * w].reshape(n, w) ** 2, axis=1))
    m = env.max()
    if m <= 1e-6:
        return 0
    k = int(np.argmax(env > thr * m))
    return max(0, k * w - int(0.008 * SR))


def search(kind, cache, log):
    spec = KINDS[kind]
    cands = []
    for q in spec["q"]:
        if BLOCKED["n"] >= 6 or time.time() > DEADLINE:
            log.append(f"search {kind}/{q}: skipped, API rate limit persists")
            break
        params = urllib.parse.urlencode({"q": q, "license_type": "commercial", "page_size": 12})
        try:
            j = http("https://api.openverse.org/v1/audio/?" + params)
        except Exception as e:  # noqa
            log.append(f"search {kind}/{q}: failed {e}")
            time.sleep(4)
            continue
        time.sleep(3.5)
        for r in j.get("results", []):
            lic = (r.get("license") or "").lower()
            dur = (r.get("duration") or 0) / 1000.0
            if lic not in OK_LIC or not r.get("url") or dur <= 0 or dur > 8:
                continue
            # never a recording of someone speaking: Lingua Libre pronunciation files ("LL-Q...") once put a voice saying
            # "rubber stamp" into a Short, so spoken-word sources and categories are refused outright
            if SPEECH.search(r.get("title") or "") or (r.get("category") or "").lower() in SPEECH_CATS or (r.get("provider") or "") == "wikimedia_audio":
                log.append(f"search {kind}/{q}: refused spoken-word result {r.get('title')!r} ({r.get('provider')}, {r.get('category')})")
                continue
            cands.append(dict(id=r["id"], title=r.get("title"), creator=r.get("creator"), license=lic, license_version=r.get("license_version"),
                              license_url=r.get("license_url"), page=r.get("foreign_landing_url"), url=r["url"], duration_s=dur, provider=r.get("provider"), query=q))
        if len(cands) >= 3:
            break
    return cands


def fetch(c, cache, maxd, log):
    ext = os.path.splitext(urllib.parse.urlparse(c["url"]).path)[1] or ".bin"
    path = os.path.join(cache, hashlib.sha1(c["url"].encode()).hexdigest()[:16] + ext)
    if not os.path.exists(path):
        open(path, "wb").write(http(c["url"], binary=True))
    return decode(path, maxd)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("events"); ap.add_argument("dst")
    ap.add_argument("--seconds", type=float, required=True)
    ap.add_argument("--report", required=True); ap.add_argument("--cache", required=True)
    ap.add_argument("--bed-dir", default=None); ap.add_argument("--fallback-palette", default="court-and-spotlight-photo")
    ap.add_argument("--no-network", action="store_true")
    ap.add_argument("--pinned", default=None, help="JSON {files:[{kind, title, creator, license, url, page, provider, ...}]} of recordings found by an earlier search; tried before a new search")
    a = ap.parse_args()
    os.makedirs(a.report, exist_ok=True); os.makedirs(a.cache, exist_ok=True)
    ev = sorted(json.load(open(a.events, encoding="utf-8")), key=lambda e: e["t"])
    log = []
    pool = {}  # kind -> list of (candidate, samples)
    for kind in sorted({e["kind"] for e in ev}):
        if kind not in KINDS or a.no_network:
            pool[kind] = []
            continue
        got = []
        pinned = [c for c in (json.load(open(a.pinned))["files"] if a.pinned else []) if c.get("kind") == kind]
        for c in pinned:
            if SPEECH.search(c.get("title") or "") or c.get("provider") == "wikimedia_audio":
                log.append(f"pinned {kind}: refused spoken-word file {c.get('title')!r}"); continue
            try:
                got.append((c, fetch(c, a.cache, KINDS[kind]["maxd"], log)))
                log.append(f"pinned {kind}: {c.get('title')!r} fetched")
            except Exception as e:  # noqa
                log.append(f"pinned {kind} {c.get('id')}: {e}")
        try:
            for c in ([] if got else search(kind, a.cache, log)):
                try:
                    got.append((c, fetch(c, a.cache, KINDS[kind]["maxd"], log)))
                except Exception as e:  # noqa
                    log.append(f"fetch {kind} {c['id']}: {e}")
                if len(got) >= 3:
                    break
        except Exception as e:  # noqa
            log.append(f"kind {kind}: {e}")
        pool[kind] = got
        log.append(f"kind {kind}: {len(got)} usable recordings")

    n = int(a.seconds * SR)
    buf = np.zeros(n)
    sheet, synth_events, used = [], [], {}
    counts = {}
    for e in ev:
        kind, t = e["kind"], float(e["t"])
        opts = pool.get(kind) or []
        if not opts:
            synth_events.append(e)
            sheet.append(dict(t=t, kind=kind, label=e.get("label"), visual=e.get("visual"), why=e.get("why"), source="synthesised (numpy, sfx.py)", licence="own work", reason="no licensed recording was fetched for this kind"))
            continue
        i = counts.get(kind, 0); counts[kind] = i + 1
        c, x = opts[i % len(opts)]
        spec = KINDS[kind]
        x = x.copy()
        k0 = onset_index(x)
        x = x[k0:]
        maxn = int((float(e["dur"]) if kind == "ink" and e.get("dur") else spec["maxd"]) * SR)
        x = x[:maxn]
        if len(x) < 64:
            synth_events.append(e); continue
        fade = min(len(x) // 4, int(0.12 * SR))
        x[-fade:] *= np.linspace(1, 0, fade)
        x = x / (np.max(np.abs(x)) + 1e-9) * 0.9
        x *= 10 ** (spec["gain"] / 20.0) * float(e.get("level", 1.0))
        at = int(round((t - 0.008) * SR))  # the pre-roll kept above is 8 ms, so the onset lands on t
        lo = max(0, at); seg = x[lo - at:]
        hi = min(n, lo + len(seg))
        if hi > lo:
            buf[lo:hi] += seg[: hi - lo]
        used.setdefault(c["id"], c)
        sheet.append(dict(t=t, kind=kind, label=e.get("label"), visual=e.get("visual"), why=e.get("why"), duration_s=round(len(x) / SR, 3), relative_level_db=spec["gain"],
                          source=c["title"], creator=c["creator"], licence=f"{c['license']} {c.get('license_version') or ''}".strip(), source_page=c["page"], file_url=c["url"], provider=c["provider"]))

    if synth_events:
        tmp = tempfile.mkdtemp()
        ej = os.path.join(tmp, "ev.json"); wj = os.path.join(tmp, "syn.wav")
        remap = {"lowhit": "impact", "shutter": "tick", "swish": "whoosh"}
        json.dump([dict(e, kind=remap.get(e["kind"], e["kind"])) for e in synth_events], open(ej, "w"))
        here = os.path.dirname(os.path.abspath(__file__))
        p = subprocess.run([sys.executable, os.path.join(here, "sfx.py"), ej, wj, "--seconds", str(a.seconds), "--palette", a.fallback_palette], capture_output=True, text=True)
        if p.returncode == 0:
            import wave
            with wave.open(wj) as w:
                raw = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float64) / 32768.0
                if w.getnchannels() == 2:
                    raw = raw.reshape(-1, 2).mean(axis=1)
            m = min(n, len(raw)); buf[:m] += raw[:m]
        else:
            log.append("sfx.py failed: " + p.stderr[-300:])

    pk = np.max(np.abs(buf)) or 1.0
    if pk > 0.95:
        buf *= 0.95 / pk
    st = np.stack([buf, buf], axis=1)
    import wave
    with wave.open(a.dst, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(st, -1, 1) * 32767).astype(np.int16).tobytes())

    # timing and level check on the written stem (independent of how it was placed)
    out = np.zeros(n)
    import wave as _w
    with _w.open(a.dst) as w:
        raw = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float64) / 32768.0
        out[: len(raw) // 2] = raw.reshape(-1, 2).mean(axis=1)[:n]
    bed = None
    if a.bed_dir:
        try:
            bed = np.zeros(n)
            for f, g in (("stem-music.wav", 0.42), ("stem-voice.wav", 1.0)):
                with _w.open(os.path.join(a.bed_dir, f)) as w:
                    r = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float64) / 32768.0
                    r = r.reshape(-1, w.getnchannels()).mean(axis=1)
                    m = min(n, len(r)); bed[:m] += r[:m] * g
        except Exception as e:  # noqa
            log.append("bed read failed: " + str(e)); bed = None
    checks = []
    for s in sheet:
        t = s["t"]; i0 = max(0, int((t - 0.06) * SR)); i1 = min(n, int((t + 0.45) * SR))
        seg = out[i0:i1]
        if len(seg) < 100 or np.max(np.abs(seg)) < 1e-4:
            checks.append(dict(t=t, kind=s["kind"], onset_error_ms=None, note="no energy in window")); continue
        w = int(0.003 * SR); m = len(seg) // w
        env = np.sqrt(np.mean(seg[: m * w].reshape(m, w) ** 2, axis=1))
        k = int(np.argmax(env > 0.25 * env.max()))
        err = (i0 / SR + k * w / SR) - t
        over = None
        if bed is not None:
            b = np.sqrt(np.mean(bed[int(t * SR): min(n, int((t + 0.25) * SR))] ** 2) + 1e-12)
            sfx_r = np.sqrt(np.mean(out[int(t * SR): min(n, int((t + 0.25) * SR))] ** 2) + 1e-12)
            over = round(20 * np.log10(sfx_r / b), 1)
        checks.append(dict(t=round(t, 3), kind=s["kind"], onset_error_ms=round(err * 1000, 1), within_40ms=abs(err) <= 0.04, db_over_bed_pre_normalisation=over))
    json.dump(sheet, open(os.path.join(a.report, "sfx-cue-sheet.json"), "w"), indent=2)
    json.dump(dict(note="Openverse audio search, licence types CC0, CC BY, PDM only. Attribution for CC BY items is listed here and in the description.", files=list(used.values())), open(os.path.join(a.report, "sfx-sources.json"), "w"), indent=2)
    ok = [c for c in checks if c.get("within_40ms")]
    json.dump(dict(method="onset of the written SFX stem (3 ms RMS, first window above 25% of the local peak) compared to the cue time; level is the SFX RMS over the 250 ms after the cue against the music and voice stems before loudness normalisation",
                   cues=len(checks), within_40ms=len(ok), checks=checks, synthesised_cues=len(synth_events), log=log), open(os.path.join(a.report, "sfx-timing-report.json"), "w"), indent=2)
    print(f"sfx: {len(sheet)} cues, {len(sheet) - len(synth_events)} from licensed recordings, {len(synth_events)} synthesised, {len(ok)}/{len(checks)} onsets within 40 ms")


if __name__ == "__main__":
    main()
