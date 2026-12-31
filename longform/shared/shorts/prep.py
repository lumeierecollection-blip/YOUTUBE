"""Fetch the real material a Short names in job.data.assets: files from earlier run artifacts, or cuts of footage.
asset: {"run":"123","artifact":"name","file":"glob"} photo;  plus "in","out" for a video cut."""
import json, os, pathlib, shutil, subprocess, sys
from PIL import Image, ImageEnhance, ImageFilter
job = json.load(open(pathlib.Path(sys.argv[1])))
B = pathlib.Path(os.environ["LF_BUILD"]); (B / "img").mkdir(parents=True, exist_ok=True)
got, media = {}, {"photos": [], "videos": {}}
def pull(run, art):
    d = pathlib.Path("dl") / art
    if art not in got:
        for i in range(4):
            if subprocess.run(["gh", "run", "download", run, "-R", os.environ["GITHUB_REPOSITORY"], "-n", art, "-D", str(d)]).returncode == 0: break
            shutil.rmtree(d, ignore_errors=True)
        else: raise SystemExit(f"could not download {art}")
        got[art] = d
    return got[art]
import urllib.request
urllib.request.urlretrieve("https://raw.githubusercontent.com/google/fonts/main/ofl/anton/Anton-Regular.ttf", B / "Anton.ttf")
for name, a in job["data"]["assets"].items():
    if "commons" in a:   # one named free-licence file, fetched politely
        import time, urllib.parse
        f = pathlib.Path("dl") / f"{name}.jpg"; f.parent.mkdir(exist_ok=True)
        url = "https://commons.wikimedia.org/wiki/Special:FilePath/" + urllib.parse.quote(a["commons"]) + "?width=1280"
        for i in range(5):
            try:
                f.write_bytes(urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "doc-research-client/1.0"}), timeout=90).read()); break
            except Exception as e:  # noqa: BLE001
                print("retry", name, e); time.sleep(20 * (i + 1))
        else: raise SystemExit(f"asset {name}: could not fetch {a['commons']}")
    else:
        files = sorted(pull(a["run"], a["artifact"]).rglob(a["file"]), key=lambda p: -p.stat().st_size)
        if not files: raise SystemExit(f"asset {name}: {a['file']} not in {a['artifact']}")   # never render an empty frame
        f = files[0]
    if "out" in a:
        for d in (B / "v" / name, B / "v" / f"{name}_bg"): d.mkdir(parents=True, exist_ok=True)
        cut = ["-ss", str(a.get("in", 0)), "-to", str(a["out"]), "-i", str(f)]
        subprocess.run(["ffmpeg", "-v", "error", "-y", *cut, "-vf", "fps=30,scale=-2:'min(1920,ih*1.5)':flags=lanczos,unsharp=3:3:0.6,eq=contrast=1.08:saturation=1.15:brightness=" + str(a.get("bright", 0)), "-q:v", "3", str(B / "v" / name / "%04d.jpg")], check=True)
        subprocess.run(["ffmpeg", "-v", "error", "-y", *cut, "-vf", "fps=30,scale=108:192:force_original_aspect_ratio=increase,crop=108:192,gblur=sigma=5,eq=brightness=-0.2", "-q:v", "5", str(B / "v" / f"{name}_bg" / "%04d.jpg")], check=True)
        media["videos"][name] = {"frames": len(list((B / "v" / name).glob("*.jpg")))}
    else:
        im = Image.open(f).convert("RGB")
        if "crop" in a:
            w, h = im.size; c = a["crop"]; im = im.crop((int(c[0] * w), int(c[1] * h), int(c[2] * w), int(c[3] * h)))
        im.thumbnail((2400, 2400))
        ImageEnhance.Contrast(ImageEnhance.Color(im).enhance(1.1)).enhance(1.08).save(B / "img" / f"{name}.jpg", quality=93)
        bg = im.copy(); bg.thumbnail((200, 200)); ImageEnhance.Brightness(bg.filter(ImageFilter.GaussianBlur(5))).enhance(0.45).save(B / "img" / f"{name}_bg.jpg", quality=80)
        media["photos"].append(name)
(B / "media.json").write_text(json.dumps(media), encoding="utf-8")
print(media)
