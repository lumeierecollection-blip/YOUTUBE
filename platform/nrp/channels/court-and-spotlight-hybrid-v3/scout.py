"""v3 picture scout: a wider search than v2 for the people, characters and events the narration names.
Searches Openverse (Flickr and other CC sources) and Wikimedia Commons full text with several wordings per subject,
keeps only licences the renderer accepts (CC BY, CC BY-SA, CC0, public domain), and saves a thumbnail of each hit
so photos can be chosen by eye. Writes <out>/index.json and <out>/thumbs/. Read-only against both services."""
import json, os, re, sys, time, urllib.parse, urllib.request

OUT = sys.argv[1]
UA = {"User-Agent": "NewReferenceProduction/1.0 (https://github.com/lumeierecollection-blip/YOUTUBE; fact-checked Shorts)"}
SUBJECTS = {
    "kang": ["Kang the Conqueror", "Kang cosplay", "Kang Conqueror cosplay Marvel", "Kang Marvel", "He Who Remains cosplay"],
    "doom": ["Doctor Doom", "Doctor Doom cosplay", "Dr Doom cosplay Comic-Con", "Doctor Doom statue"],
    "majors": ["Jonathan Majors", "Jonathan Majors premiere", "Jonathan Majors Quantumania", "Jonathan Majors Creed"],
    "rdj": ["Robert Downey Jr", "Robert Downey Jr 2024", "Robert Downey Jr Comic-Con", "Robert Downey Jr Oppenheimer", "Robert Downey Jr Doctor Doom"],
    "feige": ["Kevin Feige", "Kevin Feige Comic-Con", "Kevin Feige Hall H"],
    "sdcc24": ["Comic-Con 2024 Marvel", "Hall H 2024", "San Diego Comic-Con 2024 Marvel Studios", "Avengers Doomsday"],
    "quantumania": ["Quantumania premiere", "Ant-Man and the Wasp Quantumania", "Quantumania"],
    "marvel": ["Marvel Studios", "Marvel Studios Hall H", "Marvel Studios panel"],
    "court": ["100 Centre Street", "Manhattan Criminal Court"],
}
LIC_OK = re.compile(r"^(CC BY(-SA)? [0-9.]+|CC0|Public domain)", re.I)

def get(url, binary=False):
    for i in range(4):
        try:
            r = urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60)
            return r.read() if binary else json.load(r)
        except Exception as e:
            print("retry", url[:90], e); time.sleep(4 * (i + 1))
    return None

rows, seen = [], set()
os.makedirs(os.path.join(OUT, "thumbs"), exist_ok=True)
def keep(row, thumb_url):
    key = row["source"] + "|" + row["id"]
    if key in seen: return
    seen.add(key)
    fn = re.sub(r"[^A-Za-z0-9._-]+", "_", f"{row['subject']}_{row['source']}_{row['id']}")[:100] + ".jpg"
    b = get(thumb_url, binary=True) if thumb_url else None
    if b: open(os.path.join(OUT, "thumbs", fn), "wb").write(b); row["thumb"] = fn
    rows.append(row); time.sleep(0.25)

for subj, qs in SUBJECTS.items():
    for q in qs:
        # Openverse (anonymous): CC BY / BY-SA / CC0 / PDM only
        j = get("https://api.openverse.org/v1/images/?" + urllib.parse.urlencode({"q": q, "license": "by,by-sa,cc0,pdm", "page_size": 20, "mature": "false"}))
        n = 0
        for r in (j or {}).get("results", []):
            lic = (r.get("license") or "").lower()
            ln = {"by": "CC BY", "by-sa": "CC BY-SA", "cc0": "CC0", "pdm": "Public domain"}.get(lic)
            if not ln: continue
            keep({"subject": subj, "query": q, "source": "openverse:" + str(r.get("source")), "id": str(r.get("id")), "title": r.get("title"), "creator": r.get("creator"),
                  "licence": f"{ln} {r.get('license_version') or ''}".strip(), "w": r.get("width"), "h": r.get("height"), "url": r.get("url"), "landing": r.get("foreign_landing_url")},
                 f"https://api.openverse.org/v1/images/{r.get('id')}/thumb/")
            n += 1
        print("openverse", subj, q, n)
        # Commons full-text search in the File namespace
        j = get("https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode({"action": "query", "format": "json", "list": "search", "srsearch": q, "srnamespace": 6, "srlimit": 20}))
        titles = [s["title"] for s in (j or {}).get("query", {}).get("search", [])]
        if titles:
            j2 = get("https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode({"action": "query", "format": "json", "titles": "|".join(titles), "prop": "imageinfo", "iiprop": "url|size|extmetadata", "iiurlwidth": 360}))
            for p in (j2 or {}).get("query", {}).get("pages", {}).values():
                ii = (p.get("imageinfo") or [{}])[0]; md = ii.get("extmetadata", {})
                lic = re.sub(r"<[^>]+>", "", (md.get("LicenseShortName") or {}).get("value", ""))
                if not LIC_OK.match(lic) or not ii.get("thumburl"): continue
                keep({"subject": subj, "query": q, "source": "commons", "id": p["title"], "title": p["title"], "creator": re.sub(r"<[^>]+>", " ", (md.get("Artist") or {}).get("value", ""))[:80].strip(),
                      "licence": lic, "w": ii.get("width"), "h": ii.get("height"), "url": ii.get("url"), "landing": ii.get("descriptionurl"),
                      "date": re.sub(r"<[^>]+>", "", (md.get("DateTimeOriginal") or {}).get("value", ""))[:20]}, ii["thumburl"])
        print("commons", subj, q, len(titles))
json.dump(rows, open(os.path.join(OUT, "index.json"), "w"), indent=1)
print("kept", len(rows))
