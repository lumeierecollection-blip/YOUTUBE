"""Contact sheets of every photograph in the long-form picture packs, plus a few extra free-licence finds. usage: inventory.py IN OUT"""
import io, json, pathlib, sys, time
import requests
from PIL import Image, ImageDraw
IN, OUT = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2]); (OUT / "extra").mkdir(parents=True, exist_ok=True)
UA = {"User-Agent": "doc-research-client/1.0"}
for pack in sorted(IN.iterdir()):
    files = [f for f in sorted(pack.rglob("*")) if f.suffix.lower() in (".jpg", ".jpeg", ".png", ".webp") and f.stat().st_size > 60000]
    files = [f for f in files if "clip" not in f.parts and "bg" not in f.parts][:48]
    if not files: print("no pictures in", pack.name); continue
    sheet = Image.new("RGB", (6 * 320, ((len(files) + 5) // 6) * 250), "#777777"); d = ImageDraw.Draw(sheet)
    for i, f in enumerate(files):
        try:
            im = Image.open(f).convert("RGB"); w, h = im.size; im.thumbnail((316, 220))
        except Exception: continue
        x, y = (i % 6) * 320, (i // 6) * 250
        sheet.paste(im, (x + 2, y + 2)); d.text((x + 4, y + 228), f"{f.relative_to(pack).as_posix()[:40]} {w}x{h}", fill="black")
    sheet.save(OUT / f"inv-{pack.name}.jpg", quality=80); print(pack.name, len(files))

WANT = {"banknote": "United States one hundred dollar bill", "scalia": "Antonin Scalia official portrait", "underwater": "swimmer face underwater holding breath",
        "window": "young woman looking out window portrait photograph", "andromeda": "Andromeda Milky Way collision night sky illustration NASA", "signing": "hand signing contract pen close up"}
rows = []
for key, q in WANT.items():
    row = Image.new("RGB", (4 * 400, 300), "white"); n = 0
    try:
        j = requests.get("https://commons.wikimedia.org/w/api.php", headers=UA, timeout=60, params={"action": "query", "format": "json", "generator": "search", "gsrnamespace": 6, "gsrlimit": 16,
              "gsrsearch": q + " filetype:bitmap", "prop": "imageinfo", "iiprop": "url|size|extmetadata", "iiurlwidth": 1920}).json()
        for p in sorted(j.get("query", {}).get("pages", {}).values(), key=lambda x: x.get("index", 0)):
            ii = p["imageinfo"][0]; lic = ii["extmetadata"].get("LicenseShortName", {}).get("value", "")
            if n >= 4 or not lic.lower().startswith(("public domain", "cc0", "cc by")) or ii.get("width", 0) < 1400: continue
            r = requests.get(ii.get("thumburl") or ii["url"], headers=UA, timeout=90); time.sleep(12)
            if r.status_code != 200: continue
            im = Image.open(io.BytesIO(r.content)).convert("RGB"); im.save(OUT / "extra" / f"{key}_{n}.jpg", quality=92)
            t = im.copy(); t.thumbnail((396, 275)); row.paste(t, (n * 400, 0)); ImageDraw.Draw(row).text((n * 400 + 4, 282), f"{key}_{n} {lic}", fill="black")
            (OUT / "extra" / f"{key}_{n}.txt").write_text(f"{p['title']}\n{ii.get('descriptionurl')}\n{lic}\n", encoding="utf-8"); n += 1
    except Exception as e:  # noqa: BLE001
        print("extra failed", key, e)
    rows.append(row); print(key, n); time.sleep(10)
s = Image.new("RGB", (1600, 300 * len(rows)), "#888888")
for i, r in enumerate(rows): s.paste(r, (0, i * 300))
s.save(OUT / "inv-extra.jpg", quality=80)
