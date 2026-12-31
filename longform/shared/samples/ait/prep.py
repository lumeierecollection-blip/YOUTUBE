"""Real material only: the White House clip as frames, licensed photographs, captures of the source documents."""
import json, os, pathlib, subprocess, sys
HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE)); import fetch as F  # the AI Tested capture and Commons code
for root in (pathlib.Path("_shared"), pathlib.Path(".")):
    if (root / "longform/shared/tools/clips.py").exists(): sys.path.insert(0, str(root.resolve() / "longform/shared/tools")); break
import clips as K
B = pathlib.Path(os.environ["LF_BUILD"]); (B / "clip").mkdir(parents=True, exist_ok=True); (B / "img").mkdir(exist_ok=True)
rec = K.fetch("File:The White House - American AI investment.webm", B / "clip.mp4", 0, 17.96)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(B / "clip.mp4"), "-vf", "crop=iw:iw*9/16:0:ih*0.312,scale=1080:608:flags=lanczos", "-q:v", "3", str(B / "clip" / "%04d.jpg")], check=True)
(B / "clip.mp4").unlink()
for p in B.glob("clip.mp4.raw*"): p.unlink()
prov = [rec]
pinned = json.load(open(HERE / "assets-pinned.json"))
pinned.setdefault("piketon", "File:Portsmouth Gaseous Diffusion Plant.jpg")
for key in ("piketon", "nvidia_hq", "huang", "hall", "construction", "power"):
    title = pinned.get(key)
    c = F.info(titles=[title], width=1920) if title else []
    if not c: c = [x for x in F.info(search=F.QUERIES[key], width=1920, limit=20) if F.OK_LIC.match(x["licence"] or "") and (x["w"] or 0) >= 1600]
    if not c: print("no picture for", key); continue
    x = c[0]
    if not F.OK_LIC.match(x["licence"] or ""): raise SystemExit(f"non-free picture {x['title']}")
    import time; time.sleep(20)
    (B / "img" / f"{key}.jpg").write_bytes(F.get(x["url"]).content)
    prov.append({"id": key, "title": x["title"], "source_url": x["page"], "licence": x["licence"], "creator": x["creator"]})
F.PAGES = [p for p in F.PAGES if p[0] in ("blog", "pr_ohio")]
F.TRANSCRIPT = (F.TRANSCRIPT[0], {"labs": "are growing faster than"})
docs = F.captures(B / "doc")
from PIL import Image
for k, d in docs.items():
    d["w"], d["h"] = Image.open(B / d["file"]).size
    prov.append({"id": k, "source_url": d["url"], "licence": "excerpt of a published document, shown for commentary with attribution"})
for need in ("blog", "pr_ohio", "call_labs"):
    if need not in docs: raise SystemExit(f"evidence capture missing: {need}")   # never render an empty frame
(B / "media.json").write_text(json.dumps({"docs": docs, "clip_frames": len(list((B / "clip").glob("*.jpg")))}), encoding="utf-8")
(B / "provenance.json").write_text(json.dumps(prov, indent=1, ensure_ascii=False), encoding="utf-8")
