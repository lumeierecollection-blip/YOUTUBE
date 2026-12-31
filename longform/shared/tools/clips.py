#!/usr/bin/env python3
"""Real footage: fetch Wikimedia Commons videos on the runner, keep their licence records, transcribe what is said, cut review sheets.
    python clips.py LIST.json OUT      LIST = {"clips":[{"id","title":"File:...","in":0,"out":null,"role":"speaker|footage"}]}
OUT/review/<id>.jpg (frames), OUT/review/<id>.txt (timed transcript), OUT/review/provenance.json, OUT/clips/<id>.mp4 (trimmed, 30 fps).
Only free licences pass (public domain, CC0, CC BY, CC BY-SA). Speech is never altered; a cut is a straight in/out."""
import json, pathlib, re, subprocess, sys, time, urllib.parse, urllib.request
UA = {"User-Agent": "doc-research-client/1.0"}
FREE = re.compile(r"^(public domain|cc0|cc by(-sa)? \d)", re.I)

def get(url, timeout=600):
    for i in range(6):
        try:
            return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=timeout).read()
        except Exception as e:  # noqa: BLE001
            print(f"retry {i}: {e}", flush=True); time.sleep(20 * (i + 1))
    raise SystemExit(f"could not fetch {url}")

def run(*a): subprocess.run(a, check=True)

def main():
    L = json.load(open(sys.argv[1])); O = pathlib.Path(sys.argv[2])
    for d in ("review", "clips", "raw"): (O / d).mkdir(parents=True, exist_ok=True)
    from faster_whisper import WhisperModel
    asr = WhisperModel("small.en", device="cpu", compute_type="int8")
    prov = []
    for c in L["clips"]:
        q = urllib.parse.urlencode({"action": "query", "format": "json", "titles": c["title"], "prop": "imageinfo", "iiprop": "url|extmetadata|size"})
        page = next(iter(json.loads(get("https://commons.wikimedia.org/w/api.php?" + q))["query"]["pages"].values()))
        if "imageinfo" not in page: print("MISSING", c["title"]); continue
        ii = page["imageinfo"][0]; m = ii["extmetadata"]; lic = m.get("LicenseShortName", {}).get("value", "")
        clean = lambda k: re.sub(r"<[^>]+>", "", m.get(k, {}).get("value", "")).strip()
        rec = {"id": c["id"], "title": c["title"], "source_url": ii["descriptionurl"], "creator": clean("Artist"), "credit": clean("Credit"),
               "licence": lic, "description": clean("ImageDescription")[:600], "date": clean("DateTimeOriginal"), "type": "original footage", "usable": bool(FREE.match(lic))}
        prov.append(rec)
        if not rec["usable"]: print("LICENCE NOT ACCEPTED", c["id"], lic); continue
        raw = O / "raw" / (c["id"] + pathlib.Path(urllib.parse.urlparse(ii["url"]).path).suffix)
        raw.write_bytes(get(ii["url"]))
        cut = O / "clips" / f"{c['id']}.mp4"
        trim = (["-ss", str(c.get("in") or 0)] + (["-to", str(c["out"])] if c.get("out") else []))
        run("ffmpeg", "-v", "error", "-y", *trim, "-i", str(raw), "-vf", "scale='min(1920,iw)':-2,fps=30", "-c:v", "libx264", "-crf", "18", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", str(cut))
        dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(cut)]))
        rec["seconds"] = round(dur, 2)
        run("ffmpeg", "-v", "error", "-y", "-i", str(cut), "-vf", f"fps=12/{max(dur, 1):.3f},scale=320:-2,tile=4x3", "-frames:v", "1", "-q:v", "4", str(O / "review" / f"{c['id']}.jpg"))
        has_audio = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "a", "-show_entries", "stream=codec_name", "-of", "csv=p=0", str(cut)], capture_output=True, text=True).stdout.strip()
        text = ""
        if has_audio:
            segs, _ = asr.transcribe(str(cut), language="en", vad_filter=True)
            text = "".join(f"{s.start:7.2f} {s.end:7.2f} {s.text.strip()}\n" for s in segs)
        (O / "review" / f"{c['id']}.txt").write_text(text or "(no speech)\n", encoding="utf-8")
    (O / "review" / "provenance.json").write_text(json.dumps(prov, indent=1, ensure_ascii=False), encoding="utf-8")

def fetch(title, dest, start=0, end=None):
    """One free-licence Commons video, trimmed to dest (mp4). Returns its licence record; raises on a non-free licence."""
    q = urllib.parse.urlencode({"action": "query", "format": "json", "titles": title, "prop": "imageinfo", "iiprop": "url|extmetadata"})
    ii = next(iter(json.loads(get("https://commons.wikimedia.org/w/api.php?" + q))["query"]["pages"].values()))["imageinfo"][0]
    lic = ii["extmetadata"].get("LicenseShortName", {}).get("value", "")
    if not FREE.match(lic): raise SystemExit(f"licence not accepted for {title}: {lic}")
    raw = str(dest) + ".raw" + pathlib.Path(urllib.parse.urlparse(ii["url"]).path).suffix
    pathlib.Path(raw).write_bytes(get(ii["url"]))
    trim = ["-ss", str(start or 0)] + (["-to", str(end)] if end else [])
    run("ffmpeg", "-v", "error", "-y", *trim, "-i", raw, "-vf", "fps=30", "-c:v", "libx264", "-crf", "18", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", str(dest))
    return {"title": title, "source_url": ii["descriptionurl"], "licence": lic}

if __name__ == "__main__": main()
