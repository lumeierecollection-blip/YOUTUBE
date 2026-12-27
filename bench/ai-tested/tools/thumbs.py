#!/usr/bin/env python3
"""Thumbnails for the final AI Tested Short (issue #41): 1280x720 and a 1080x1920 cover, rendered with the same renderer and fonts.
One idea: the system first saw her 5.6 s before impact (NTSB HAR-19/03 p. v), on the real NTSB photo. Few words, channel palette.
Usage: thumbs.py THUMB_DIR SRC_DIR PROJECT_DIR OUT_DIR"""
import pathlib, shutil, subprocess, sys

H_BODY = """
<div class="abs" style="left:0;top:0;width:700px;height:720px"><img src="assets/photo.jpg" alt=""></div>
<div class="abs bar" style="left:700px;top:0;width:10px;height:720px"></div>
<div class="abs mono" style="left:760px;top:96px;font-size:26px">Uber self-driving test</div>
<div class="abs big" style="left:752px;top:150px;font-size:230px">5.6 s</div>
<div class="abs line" style="left:760px;top:400px;width:480px;font-size:58px">saw her.<br>It didn't stop.</div>
<div class="abs mono" style="left:760px;top:620px;font-size:20px">NTSB report HAR-19/03</div>
"""
V_BODY = """
<div class="abs" style="left:0;top:0;width:1080px;height:1060px"><img src="assets/photo.jpg" alt=""></div>
<div class="abs bar" style="left:0;top:1060px;width:1080px;height:12px"></div>
<div class="abs mono" style="left:80px;top:1150px;font-size:34px">Uber self-driving test</div>
<div class="abs big" style="left:70px;top:1210px;font-size:300px">5.6 s</div>
<div class="abs line" style="left:80px;top:1520px;width:920px;font-size:76px">saw her. It didn't stop.</div>
<div class="abs mono" style="left:80px;top:1680px;font-size:26px">NTSB report HAR-19/03</div>
"""


def main(tdir, src, proj, out):
    tdir, src, proj, out = map(pathlib.Path, (tdir, src, proj, out))
    tpl = (tdir / "index.html").read_text(encoding="utf-8")
    for name, w, h, body in (("thumbnail", 1280, 720, H_BODY), ("thumbnail-vertical", 1080, 1920, V_BODY)):
        d = proj.parent / f"thumb-{name}"
        (d / "assets" / "fonts").mkdir(parents=True, exist_ok=True)
        shutil.copy(src / "assets" / "photo.jpg", d / "assets" / "photo.jpg")
        shutil.copy(proj / "assets" / "gsap.min.js", d / "assets" / "gsap.min.js")
        for f in (proj / "assets" / "fonts").glob("*.woff2"):
            shutil.copy(f, d / "assets" / "fonts" / f.name)
        (d / "node_modules").exists() or (d / "node_modules").symlink_to((proj / "node_modules").resolve())
        shutil.copy(proj / "package.json", d / "package.json")
        (d / "index.html").write_text(tpl.replace("{{W}}", str(w)).replace("{{H}}", str(h)).replace("{{BODY}}", body), encoding="utf-8")
        mp4 = out / f"{name}.mp4"
        subprocess.run(["npx", "hyperframes", "render", ".", "--output", str(mp4.resolve()), "--fps", "30", "--quality", "looks"], cwd=d, check=True)
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-ss", "0.3", "-i", str(mp4), "-frames:v", "1", "-q:v", "2", str(out / f"{name}.jpg")], check=True)
        mp4.unlink()
        print("thumb", name, w, h)


if __name__ == "__main__":
    main(*sys.argv[1:5])
