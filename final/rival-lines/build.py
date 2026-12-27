#!/usr/bin/env python3
"""Rival Lines benchmark (issue #38): build the HyperFrames project from recorded data only.
- Events: Wyscout public dataset, Pappalardo et al. 2019 (figshare collection 4415000, CC BY 4.0 per the authors'
  data descriptor, Scientific Data 6:236). Each animated move is one logged event, origin to destination.
- Photo: Wikimedia Commons file whose licence is re-read from the Commons API at build time (must still be free).
Usage: build.py WORKDIR  (expects WORKDIR/timing.json and WORKDIR/voice.wav; writes WORKDIR/hf/ and WORKDIR/provenance.json)"""
import datetime, io, json, os, re, shutil, sys, urllib.parse, urllib.request, zipfile

W = sys.argv[1]; HERE = os.path.dirname(os.path.abspath(__file__)); HF = f"{W}/hf"
os.makedirs(f"{HF}/assets", exist_ok=True)
UA = {"User-Agent": "rival-lines-bench/1.0 (GitHub Actions; public research use)"}
TODAY = datetime.date.today().isoformat()


def get(url, binary=False):
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=300) as r:
        b = r.read()
    return b if binary else json.loads(b)


def dec(s):  # the dataset stores names with literal \\uXXXX escapes
    return re.sub(r"\\u([0-9a-fA-F]{4})", lambda m: chr(int(m.group(1), 16)), s)


files = {}
for a in get("https://api.figshare.com/v2/collections/4415000/articles?page_size=100"):
    for f in get(f"https://api.figshare.com/v2/articles/{a['id']}")["files"]:
        files[f["name"]] = (f["download_url"], a["id"])


def zjson(zname, hint):
    z = zipfile.ZipFile(io.BytesIO(get(files[zname][0], True)))
    return json.loads(z.read(next(n for n in z.namelist() if hint in n)))


matches, events = zjson("matches.zip", "World_Cup"), zjson("events.zip", "World_Cup")
players = {p["wyId"]: p for p in get(files["players.json"][0])}
tid = {t["name"]: t["wyId"] for t in get(files["teams.json"][0]) if t["name"] in ("France", "Croatia") and t.get("type") == "national"}
final = next(m for m in matches if m["wyId"] == 2058017)
assert final["label"] == "France - Croatia, 4 - 2" and "July 15, 2018" in final["date"], final["label"]
ev = {e["id"]: e for e in events if e["matchId"] == 2058017}
teams = {}
for e in ev.values():
    t = teams.setdefault(e["teamId"], {"passes": 0, "accurate": 0})
    if e["eventName"] == "Pass":
        t["passes"] += 1; t["accurate"] += any(x["id"] == 1801 for x in e["tags"])
FRA, CRO = tid["France"], tid["Croatia"]
assert set(teams) == {FRA, CRO}, (teams, tid)

# The chain, in order, with what each must be. A mismatch stops the build (no fallback to other events).
CHAIN = [("build", 263885016, "Pass", "O. Giroud"), ("build", 263885018, "Pass", "S. N'Zonzi"), ("build", 263885019, "Pass", "A. Griezmann"),
         ("pass", 263885020, "Pass", "P. Pogba"), ("duel", 263885012, "Duel", "K. Mbappé"), ("p2", 263885031, "Pass", "K. Mbappé"),
         ("p3", 263885024, "Pass", "A. Griezmann"), ("blocked", 263885025, "Shot", "P. Pogba"), ("goal", 263885027, "Shot", "P. Pogba")]
chain = []
for role, eid, kind, who in CHAIN:
    e = ev[eid]; name = dec(players[e["playerId"]]["shortName"]); tags = [x["id"] for x in e["tags"]]
    assert e["eventName"] == kind and name == who and e["teamId"] == FRA and e["matchPeriod"] == "2H", (eid, e["eventName"], name)
    chain.append({"role": role, "id": eid, "player": name, "event": e["eventName"], "sub": e["subEventName"], "sec": e["eventSec"], "tags": tags,
                  "x0": e["positions"][0]["x"], "y0": e["positions"][0]["y"], "x1": e["positions"][1]["x"], "y1": e["positions"][1]["y"]})
by = {c["role"]: c for c in chain}
assert 101 in by["goal"]["tags"] and 2101 in by["blocked"]["tags"] and by["pass"]["x0"] < 50
assert (by["pass"]["x1"], by["pass"]["y1"]) == (by["duel"]["x0"], by["duel"]["y0"])
gap = round(by["goal"]["sec"] - by["pass"]["sec"], 1)
clock = lambda s: f"{45 + int(s // 60)}:{int(s % 60):02d}"

# Photo, licence re-checked now
PHOTO = "File:Paul Pogba in 2018.jpg"
d = get("https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(
    {"action": "query", "format": "json", "titles": PHOTO, "prop": "imageinfo", "iiprop": "url|size|sha1|extmetadata"}))
ii = next(iter(d["query"]["pages"].values()))["imageinfo"][0]; md = ii["extmetadata"]
v = lambda k: re.sub("<[^>]+>", "", (md.get(k) or {}).get("value", "")).strip()
lic = v("LicenseShortName")
if not re.fullmatch(r"CC BY(-SA)? [0-9.]+|CC0|Public domain", lic):
    raise SystemExit(f"photo licence is not free: {lic}")
open(f"{HF}/assets/pogba.jpg", "wb").write(get(ii["url"].split("?")[0], True))

T = json.load(open(f"{W}/timing.json"))
dur = round(T["duration"], 3)
shutil.copy(f"{W}/voice.wav", f"{HF}/assets/voice.wav")
shutil.copy(f"{W}/gsap.min.js", f"{HF}/assets/gsap.min.js")
DATA = {"match": {"label": "France 4-2 Croatia", "date": "15 July 2018", "venue": "Luzhniki Stadium, Moscow"},
        "chain": chain, "gap_s": gap, "clock": {"pass": clock(by["pass"]["sec"]), "goal": clock(by["goal"]["sec"])},
        "passes": {"Croatia": teams[CRO]["passes"], "France": teams[FRA]["passes"]},
        "accurate": {"Croatia": teams[CRO]["accurate"], "France": teams[FRA]["accurate"]},
        "photo": {"credit": f"Photo: {v('Artist')} / soccer.ru, {lic}, via Wikimedia Commons"},
        "timing": T}
open(f"{HF}/assets/data.js", "w", encoding="utf-8").write("window.DATA=" + json.dumps(DATA, ensure_ascii=False) + ";\n")
html = open(f"{HERE}/index.html", encoding="utf-8").read().replace("__DURATION__", str(dur))
open(f"{HF}/index.html", "w", encoding="utf-8").write(html)

prov = {"built": TODAY, "assets": [
    {"name": "Wyscout public match event dataset (events_World_Cup.json, matches_World_Cup.json, players.json)",
     "source": "https://doi.org/10.6084/m9.figshare.c.4415000.v2", "figshare_items": {k: files[k][1] for k in ("events.zip", "matches.zip", "players.json")},
     "creator": "Luca Pappalardo, Paolo Cintia, Alessio Rossi, Emanuele Massucco, Paolo Ferragina, Dino Pedreschi, Fosca Giannotti; data collected by Wyscout",
     "licence": "CC BY 4.0", "licence_evidence": "Data descriptor, Scientific Data 6:236 (2019), Data Records: 'The data sets are released under the CC BY 4.0 License and are publicly available on figshare.' https://doi.org/10.1038/s41597-019-0247-7. The figshare item records themselves carry no licence field (checked by API, run 52036891826).",
     "download_date": TODAY, "restrictions": "Attribution required. Commercial use allowed by CC BY 4.0. Not StatsBomb data.",
     "use": "event coordinates for the 9 animated events (ids above), whole-match pass counts per team", "attribution": "Data: Wyscout public dataset, Pappalardo et al. 2019 (CC BY 4.0)"},
    {"name": PHOTO, "source": ii["descriptionurl"], "file_url": ii["url"].split("?")[0], "sha1": ii.get("sha1"), "creator": v("Artist"), "original_source": v("Credit"),
     "licence": lic, "licence_url": v("LicenseUrl"), "date_taken": v("DateTimeOriginal"), "download_date": TODAY,
     "restrictions": (v("Restrictions") or "none listed") + "; share-alike applies to adaptations of the photo; personality rights of the person shown may apply in some countries",
     "use": "circular crop on the closing card", "attribution": DATA["photo"]["credit"]},
    {"name": "GSAP 3 (gsap.min.js)", "source": "https://www.npmjs.com/package/gsap", "licence": "GSAP Standard License (no charge, commercial use allowed since 2025)", "use": "animation timeline"},
    {"name": "Narration", "source": "generated on the runner", "creator": "Kokoro-82M (hexgrad, Apache-2.0)", "voice": T["voice"], "licence": "Apache-2.0 model; output owned by the user"}],
    "fonts": "Inter and Oswald from the HyperFrames bundle (SIL OFL)", "music": "none", "sfx": "none", "ambience": "none"}
json.dump(prov, open(f"{W}/provenance.json", "w"), indent=1, ensure_ascii=False)
print("chain", [(c["role"], c["player"]) for c in chain], "gap", gap, "passes", DATA["passes"], "accurate", DATA["accurate"], "photo", lic, "duration", dur)
