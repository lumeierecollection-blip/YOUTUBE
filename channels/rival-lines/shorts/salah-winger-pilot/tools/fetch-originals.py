"""Download the three licensed Commons originals named in players.json (licence re-checked on Commons) to <out>/<id>.jpg."""
import json, sys, os, urllib.parse, urllib.request
cfg = json.load(open(sys.argv[1])); out = sys.argv[2]; os.makedirs(out, exist_ok=True)
UA = {"User-Agent": "RivalLinesResearch/1.0 (GitHub Actions; licence-checked asset prep)"}
rec = {}
for pid, p in cfg["players"].items():
    api = "https://commons.wikimedia.org/w/api.php?format=json&formatversion=2&action=query&prop=imageinfo&iiprop=url|extmetadata&titles=" + urllib.parse.quote(p["file"])
    ii = json.load(urllib.request.urlopen(urllib.request.Request(api, headers=UA)))["query"]["pages"][0]["imageinfo"][0]
    lic = ii["extmetadata"].get("LicenseShortName", {}).get("value", "")
    assert lic.strip().lower() == p["licence"].lower(), (pid, lic)
    open(os.path.join(out, pid + ".jpg"), "wb").write(urllib.request.urlopen(urllib.request.Request(ii["url"], headers=UA)).read())
    rec[pid] = {"url": ii["url"], "licence": lic, "artist": ii["extmetadata"].get("Artist", {}).get("value", "")}
json.dump(rec, open(os.path.join(out, "originals.json"), "w"), indent=1)
print(json.dumps(rec, indent=1))
