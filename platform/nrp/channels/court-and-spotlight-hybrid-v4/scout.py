"""v4 scout: official Marvel Studios images and footage, with provenance, for the Doom Short.
The user chose studio stills and trailer clips (copyrighted; used as commentary) over openly licensed pictures.
  1. Wikipedia: every image on the articles for the films, characters and people the narration names, with the file
     page's own description, source and licence fields (en.wikipedia non-free files carry the studio as the source).
  2. YouTube: official trailers and announcement videos, kept only when the uploader is Marvel's own channel; each is
     downloaded at 720p and sampled to a frame strip so the clips can be chosen by eye.
Writes <out>/images.json, <out>/images/, <out>/videos.json, <out>/videos/. Read-only against every service."""
import json, os, re, subprocess, sys, time, urllib.parse, urllib.request

OUT = sys.argv[1]
UA = {"User-Agent": "NewReferenceProduction/1.0 (https://github.com/lumeierecollection-blip/YOUTUBE; fact-checked Shorts)"}
PAGES = ["Kang the Conqueror", "Kang the Conqueror (Marvel Cinematic Universe)", "He Who Remains", "Ant-Man and the Wasp: Quantumania",
         "Avengers: Doomsday", "Avengers: Secret Wars (film)", "Doctor Doom", "Victor von Doom (Marvel Cinematic Universe)", "Loki season 1",
         "Loki (TV series)", "Jonathan Majors", "Robert Downey Jr.", "Kevin Feige", "Marvel Studios", "Fantastic Four", "The Fantastic Four: First Steps",
         "Marvel Cinematic Universe: Phase Five", "Marvel Cinematic Universe: Phase Six", "The Multiverse Saga"]
VIDEOS = ["Ant-Man and the Wasp: Quantumania official trailer Marvel Studios", "Ant-Man and the Wasp: Quantumania official trailer 2",
          "Loki season 1 He Who Remains Marvel", "Loki season 2 trailer Marvel Studios", "Avengers Doomsday teaser trailer Marvel Studios",
          "Avengers Doomsday official trailer", "Robert Downey Jr Doctor Doom reveal Hall H Comic-Con 2024", "Avengers Doomsday Doctor Doom teaser",
          "Marvel Studios Hall H 2024 panel", "Jonathan Majors Kang Quantumania featurette"]
OFFICIAL = re.compile(r"^(Marvel Entertainment|Marvel Studios|Marvel|Disney|Disney\+|Walt Disney Studios)$", re.I)


def get(url, binary=False):
    for i in range(4):
        try:
            r = urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60)
            return r.read() if binary else json.load(r)
        except Exception as e:
            print("retry", url[:100], e); time.sleep(4 * (i + 1))
    return None


def strip(html):
    return re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", html or "")).strip()


os.makedirs(os.path.join(OUT, "images"), exist_ok=True)
imgs, seen = [], set()
for page in PAGES:
    q = urllib.parse.urlencode({"action": "query", "format": "json", "titles": page, "redirects": 1, "prop": "images", "imlimit": 100})
    j = get("https://en.wikipedia.org/w/api.php?" + q) or {}
    for pg in (j.get("query", {}).get("pages", {}) or {}).values():
        for im in pg.get("images", []):
            t = im["title"]
            if t in seen or re.search(r"\.(svg)$", t, re.I) and not re.search(r"logo|title", t, re.I):
                continue
            if re.search(r"(Commons-logo|Wiktionary|Edit-clear|Question_book|Symbol |Ambox|Folder|Padlock|Wikiquote|OOjs|Increase|Decrease|Steady|Red_pog|Flag of)", t, re.I):
                continue
            seen.add(t)
            q2 = urllib.parse.urlencode({"action": "query", "format": "json", "titles": t, "prop": "imageinfo", "iiprop": "url|size|extmetadata", "iiurlwidth": 900})
            k = get("https://en.wikipedia.org/w/api.php?" + q2) or {}
            for ip in (k.get("query", {}).get("pages", {}) or {}).values():
                ii = (ip.get("imageinfo") or [{}])[0]
                if not ii.get("thumburl"):
                    continue
                md = ii.get("extmetadata", {})
                row = dict(page=page, title=t, w=ii.get("width"), h=ii.get("height"), url=ii.get("url"), thumb=ii.get("thumburl"), file_page=ii.get("descriptionurl"),
                           description=strip(md.get("ImageDescription", {}).get("value"))[:400], credit=strip(md.get("Credit", {}).get("value"))[:300],
                           artist=strip(md.get("Artist", {}).get("value"))[:200], licence=strip(md.get("LicenseShortName", {}).get("value")),
                           nonfree=strip(md.get("NonFree", {}).get("value")), repo="en" if "/wikipedia/en/" in (ii.get("url") or "") else "commons")
                fn = re.sub(r"[^A-Za-z0-9._-]+", "_", t.replace("File:", ""))[:90]
                fn = os.path.splitext(fn)[0] + ".jpg"
                b = get(ii["thumburl"], binary=True)
                if b:
                    open(os.path.join(OUT, "images", fn), "wb").write(b); row["saved"] = fn
                imgs.append(row); time.sleep(0.3)
json.dump(imgs, open(os.path.join(OUT, "images.json"), "w"), indent=1)
print("images", len(imgs))

os.makedirs(os.path.join(OUT, "videos"), exist_ok=True)
vids, vseen = [], set()
for qtext in VIDEOS:
    p = subprocess.run(["yt-dlp", "--dump-json", "--flat-playlist", "--no-warnings", f"ytsearch6:{qtext}"], capture_output=True, text=True, timeout=180)
    if p.returncode != 0:
        print("search failed", qtext, p.stderr[-300:]); vids.append(dict(query=qtext, error=p.stderr[-300:])); continue
    for line in p.stdout.splitlines():
        try:
            v = json.loads(line)
        except Exception:
            continue
        ch = v.get("channel") or v.get("uploader") or ""
        if v.get("id") in vseen or not OFFICIAL.match(ch):
            continue
        vseen.add(v["id"])
        row = dict(query=qtext, id=v["id"], title=v.get("title"), channel=ch, channel_id=v.get("channel_id"), url=f"https://www.youtube.com/watch?v={v['id']}", duration=v.get("duration"))
        d = subprocess.run(["yt-dlp", "-f", "bv*[height<=720][ext=mp4]+ba[ext=m4a]/b[height<=720]", "--merge-output-format", "mp4", "-o", os.path.join(OUT, "videos", "%(id)s.%(ext)s"), "--no-warnings", "--write-info-json", row["url"]],
                           capture_output=True, text=True, timeout=600)
        row["download"] = "ok" if d.returncode == 0 else d.stderr[-300:]
        mp4 = os.path.join(OUT, "videos", v["id"] + ".mp4")
        if os.path.exists(mp4):
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", mp4, "-vf", "fps=1/2,scale=192:-2,tile=10x8", "-frames:v", "1", os.path.join(OUT, "videos", v["id"] + "-strip.jpg")])
            row["bytes"] = os.path.getsize(mp4)
            os.remove(mp4)  # the render run downloads only the chosen seconds again; the scout keeps strips and info
        vids.append(row); print(row["title"], ch, row["download"][:60])
json.dump(vids, open(os.path.join(OUT, "videos.json"), "w"), indent=1)
print("videos", len([v for v in vids if v.get("download") == "ok"]))
