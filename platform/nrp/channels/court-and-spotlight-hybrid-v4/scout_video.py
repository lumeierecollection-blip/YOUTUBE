"""v4 scout, part 3: official or news footage that can be fetched without YouTube (YouTube refused automated
downloads with a bot check, so it is not tried again). Looks for:
  1. the Marvel Studios logo animation that Wikipedia hosts (uploaded as a non-free Marvel Studios work);
  2. video files that ABC7 serves for its own reports on the verdict and the Hall H reveal (.mp4 / .m3u8 in the page);
  3. Wikimedia Commons videos about the people and events (licensed uploads).
Each found file is fetched (first 40 s at most), sampled to a frame strip, and recorded with the page it came from."""
import html, json, os, re, subprocess, sys, time, urllib.parse, urllib.request

OUT = sys.argv[1]; V = os.path.join(OUT, "footage"); os.makedirs(V, exist_ok=True)
UA = {"User-Agent": "NewReferenceProduction/1.0 (https://github.com/lumeierecollection-blip/YOUTUBE; fact-checked Shorts)"}


def get(url, binary=False):
    for i in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60) as r:
                b = r.read()
                return b if binary else b.decode("utf-8", "replace")
        except Exception as e:
            print("retry", url[:100], e); time.sleep(3 * (i + 1))
    return None


rows = []


def take(key, url, page, note):
    dst = os.path.join(V, key + ".mp4")
    p = subprocess.run(["ffmpeg", "-v", "error", "-y", "-user_agent", UA["User-Agent"], "-t", "40", "-i", url, "-vf", "scale=-2:720", "-c:v", "libx264", "-crf", "20", "-an", dst], capture_output=True, text=True, timeout=300)
    ok = p.returncode == 0 and os.path.exists(dst)
    if ok:
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", dst, "-vf", "fps=1,scale=192:-2,tile=8x5", "-frames:v", "1", os.path.join(V, key + "-strip.jpg")])
    rows.append(dict(key=key, url=url, page=page, note=note, ok=ok, err=p.stderr[-200:])); print(key, ok, p.stderr[-150:])


# 1. Wikipedia: Marvel Studios logo animation
for t in ["File:Marvel Studios logo animation and fanfare (since 2016).webm", "File:Marvel Studios logo animation and fanfare (2013–2016).ogv"]:
    j = json.loads(get("https://en.wikipedia.org/w/api.php?" + urllib.parse.urlencode({"action": "query", "format": "json", "titles": t, "prop": "imageinfo", "iiprop": "url|extmetadata"})) or "{}")
    for pg in j.get("query", {}).get("pages", {}).values():
        ii = (pg.get("imageinfo") or [{}])[0]
        if ii.get("url"):
            take(re.sub(r"[^A-Za-z0-9]+", "_", t[5:40]), ii["url"], ii.get("descriptionurl"), "Marvel Studios logo animation, non-free file on English Wikipedia; source " + re.sub(r"<[^>]+>", "", ii.get("extmetadata", {}).get("Credit", {}).get("value", ""))[:150])

# 2. ABC7 reports (video files named in the page)
for key, page in {"abc7-rdj": "https://abc7.com/15111140", "abc7-verdict": "https://abc7.com/post/actor-dropped-by-marvel-after-domestic-violence-trial-verdict/14202285/",
                  "abc7-doomsday-trailer": "https://abc7.com/post/avengers-doomsday-official-trailer-offers-sneak-peek-robert-downey-jrs-take-doctor-doom/19544753/"}.items():
    h = get(page) or ""
    urls = sorted(set(u.replace("\\/", "/") for u in re.findall(r'https?:(?:\\?/){2}[^"\'\s<>]+?\.(?:mp4|m3u8)[^"\'\s<>]*', h)))
    print(key, len(urls), "video urls")
    for n, u in enumerate(urls[:4]):
        take(f"{key}-{n}", html.unescape(u), page, "video file referenced by the ABC7 article page")

# 3. Commons videos
for q in ["Kevin Feige", "Jonathan Majors", "Robert Downey Jr. Comic-Con", "Marvel Studios Hall H", "Quantumania premiere", "San Diego Comic-Con 2024 Marvel"]:
    j = json.loads(get("https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode({"action": "query", "format": "json", "generator": "search", "gsrsearch": q + " filetype:video", "gsrnamespace": 6, "gsrlimit": 6, "prop": "imageinfo", "iiprop": "url|extmetadata"})) or "{}")
    for pg in (j.get("query", {}).get("pages", {}) or {}).values():
        ii = (pg.get("imageinfo") or [{}])[0]; md = ii.get("extmetadata", {})
        lic = md.get("LicenseShortName", {}).get("value", "")
        print("commons", q, pg["title"], lic)
        if ii.get("url") and re.match(r"(CC|Public)", lic):
            take(re.sub(r"[^A-Za-z0-9]+", "_", pg["title"][5:45]), ii["url"], ii.get("descriptionurl"), f"Wikimedia Commons, {lic}: " + re.sub(r"<[^>]+>", "", md.get("ImageDescription", {}).get("value", ""))[:150])
json.dump(rows, open(os.path.join(V, "footage.json"), "w"), indent=1)
