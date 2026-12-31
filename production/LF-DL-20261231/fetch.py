"""Job prepare hook (Actions only): fetch the pinned photographs, fonts and music into $LF_BUILD, cut people out of their
backgrounds, and write the asset manifest with licences."""
import io
import json
import os
import pathlib
import subprocess
import sys
import time
import urllib.request

from PIL import Image, ImageOps

HERE = pathlib.Path(__file__).resolve().parent
B = pathlib.Path(os.environ["LF_BUILD"])
UA = {"User-Agent": "docu-asset-client/1.0 (educational documentary)"}
for d in ("img", "cut", "fonts", "audio"):
    (B / d).mkdir(parents=True, exist_ok=True)


def get(url):
    for i in range(5):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=90) as r:
                return r.read()
        except Exception as e:  # noqa: BLE001
            err = e
            print("retry", url, e)
            time.sleep(15 * (i + 1))
    raise SystemExit(f"could not fetch {url}: {err}")


cands = json.loads((HERE / "candidates.json").read_text(encoding="utf-8"))
picks = json.loads((HERE / "picks.json").read_text(encoding="utf-8"))
manifest, raw = [], {}
for name, spec in picks["images"].items():
    spec = {"id": spec} if isinstance(spec, str) else spec
    c = cands[spec["id"]]
    if spec["id"] not in raw:
        raw[spec["id"]] = get(c.get("big") or c["url"])
        time.sleep(1.5)
    im = ImageOps.exif_transpose(Image.open(io.BytesIO(raw[spec["id"]]))).convert("RGB")
    if "crop" in spec:  # fractions: left, top, right, bottom
        l, t, r, bt = spec["crop"]
        im = im.crop((int(l * im.width), int(t * im.height), int(r * im.width), int(bt * im.height)))
    im.thumbnail((2400, 2400))
    im.save(B / "img" / f"{name}.jpg", quality=92)
    manifest.append({"asset": name, "file": f"img/{name}.jpg", "title": c.get("title"), "creator": c.get("creator"), "license": c.get("license"),
                     "license_url": c.get("license_url"), "source_page": c.get("page"), "download_url": c["url"], "size": [im.width, im.height],
                     "modifications": "resized, cropped, colour graded, composited" + (", background removed" if name in picks["cutouts"] else "")})

if picks["cutouts"]:
    subprocess.run([sys.executable, "-m", "pip", "install", "-q", "rembg[cpu]==2.0.67"], check=True)
    from rembg import new_session, remove
    sess = new_session("u2net_human_seg")
    for name in picks["cutouts"]:
        out = remove(Image.open(B / "img" / f"{name}.jpg"), session=sess, post_process_mask=True).convert("RGBA")
        box = out.getchannel("A").point(lambda a: 255 if a > 20 else 0).getbbox()
        if not box:
            raise SystemExit(f"cutout of {name} is empty")
        out = out.crop(box)
        out.thumbnail((1800, 1800))
        out.save(B / "cut" / f"{name}.png")
        print("cutout", name, out.size)

GF = "https://raw.githubusercontent.com/google/fonts/main/ofl/"
for dst, src in (("SpaceGrotesk.ttf", "spacegrotesk/SpaceGrotesk%5Bwght%5D.ttf"), ("JetBrainsMono.ttf", "jetbrainsmono/JetBrainsMono%5Bwght%5D.ttf")):
    (B / "fonts" / dst).write_bytes(get(GF + src))

SB = "https://www.scottbuckley.com.au/library/wp-content/uploads/"
for name, path, title in (("hiraeth", "2020/06/sb_hiraeth.mp3", "Hiraeth"), ("reverie", "2020/03/sb_reverie.mp3", "Reverie"),
                          ("snowfall", "2018/12/sb_snowfall.mp3", "Snowfall")):
    (B / "audio" / f"{name}.mp3").write_bytes(get(SB + path))
    manifest.append({"asset": name, "file": f"audio/{name}.mp3", "title": title, "creator": "Scott Buckley", "license": "CC BY 4.0",
                     "license_url": "https://creativecommons.org/licenses/by/4.0/", "source_page": f"https://www.scottbuckley.com.au/library/{name}/",
                     "download_url": SB + path, "modifications": "trimmed, levelled, ducked under narration"})
for name, lic in (("Space Grotesk", "OFL 1.1"), ("JetBrains Mono", "OFL 1.1")):
    manifest.append({"asset": name, "license": lic, "source_page": "https://github.com/google/fonts"})

(B / "assets.json").write_text(json.dumps({"images": list(picks["images"]), "cutouts": picks["cutouts"]}), encoding="utf-8")
(B / "asset-manifest.json").write_text(json.dumps(manifest, indent=1), encoding="utf-8")
print(len(manifest), "assets")
