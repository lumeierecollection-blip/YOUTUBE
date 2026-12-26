#!/usr/bin/env python3
"""AIT-S2 production extras, run on the Actions runner by produce.yml before the asset fetch.
1. Finds the quoted phrases in the NTSB report HAR-19/03 (US federal work, public domain) and writes their page index and
   box (fractions of the page) to doc-hits.json, so highlights land on the exact words. Renders the hit pages as small PNGs.
2. Voice comparison: synthesises the final narration with several edge-tts voices and records duration and rate.
Usage: extra.py production/AIT-S2 OUT_DIR. Nothing here is published; outputs are sealed with the build.
"""
import asyncio, json, pathlib, subprocess, sys, time, urllib.request

UA = "Rebuild Research admin@rebuild-research.invalid"
PDF = "https://www.ntsb.gov/investigations/AccidentReports/Reports/HAR1903.pdf"
PHRASES = ["detected the pedestrian 5.6 seconds", "jaywalking pedestrians", "alternating between vehicle", "tracking history",
           "nonpersisting", "1-second period", "action suppression", "1.2 seconds before impact", "not active at the time of the crash",
           "streaming a television show", "inadequate safety culture", "Selected parameters recorded", "Aerial view of crash location",
           "Location of sensor components", "SUV interior showing", "Precrash activities", "Approximate position of bicycle",
           "probable cause", "Highway Accident Report", "Collision Between Vehicle Controlled", "never classified her as a pedestrian",
           "glancing away from the road", "Volvo ADASs"]


def get(url):
    for i in range(4):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": UA}), timeout=60) as r:
                return r.read()
        except Exception as e:
            print(f"retry {url}: {e}", file=sys.stderr); time.sleep(3 * (i + 1))
    raise SystemExit("download failed")


def doc(out):
    import pymupdf
    d = pymupdf.open(stream=get(PDF), filetype="pdf")
    res = {"pdf": PDF, "page_count": d.page_count, "hits": {}, "pages_rendered": [], "words": {}}
    pages = set()
    for ph in PHRASES:
        res["hits"][ph] = []
        for i, pg in enumerate(d):
            for r in pg.search_for(ph):
                W, H = pg.rect.width, pg.rect.height
                res["hits"][ph].append({"page": i + 1, "box": [round(r.x0 / W, 4), round(r.y0 / H, 4), round(r.width / W, 4), round(r.height / H, 4)]})
                pages.add(i + 1)
    for p in sorted(pages | set(range(1, 4))):
        pg = d[p - 1]
        pg.get_pixmap(matrix=pymupdf.Matrix(1.4, 1.4), alpha=False).save(str(out / f"page{p:03d}.png"))
        res["pages_rendered"].append(p)
        W, H = pg.rect.width, pg.rect.height
        res["words"][p] = [[w[4], round(w[0] / W, 4), round(w[1] / H, 4), round((w[2] - w[0]) / W, 4), round((w[3] - w[1]) / H, 4)] for w in pg.get_text("words")]
    (out / "doc-hits.json").write_text(json.dumps(res, indent=0), encoding="utf-8")
    print("doc ok", d.page_count, len(pages))


async def synth(text, voice, rate, mp3):
    import edge_tts
    await edge_tts.Communicate(text, voice, rate=rate).save(str(mp3))


def voices(pd, out):
    sc = json.load(open(pd / "script.json", encoding="utf-8"))
    text = " ".join(s for b in sc["beats"] for s in b["sentences"])
    rows = []
    for v, r in [("en-US-AndrewNeural", "+0%"), ("en-US-AndrewNeural", "+6%"), ("en-US-BrianNeural", "+0%"), ("en-US-BrianNeural", "+6%"),
                 ("en-US-ChristopherNeural", "+0%"), ("en-US-GuyNeural", "+0%"), ("en-US-EricNeural", "+0%")]:
        mp3 = out / f"voice_{v.split('-')[2]}_{r.replace('%', '').replace('+', 'p')}.mp3"
        try:
            asyncio.run(synth(text, v, r, mp3))
            dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(mp3)]).decode())
            rows.append({"voice": v, "rate": r, "duration_s": round(dur, 2), "words": len(text.split()), "wpm": round(len(text.split()) / dur * 60, 1), "file": mp3.name})
        except Exception as e:
            rows.append({"voice": v, "rate": r, "error": type(e).__name__})
    (out / "voice-test.json").write_text(json.dumps(rows, indent=1), encoding="utf-8")
    print(json.dumps(rows))


if __name__ == "__main__":
    pd, out = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True)
    try:
        doc(out)
    except BaseException as e:
        print("doc failed", e, file=sys.stderr)
    voices(pd, out)
