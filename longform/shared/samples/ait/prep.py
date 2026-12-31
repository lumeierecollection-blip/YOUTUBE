"""Real material only: the White House clip as frames, licensed photographs, captures of the source documents."""
import json, os, pathlib, subprocess, sys
HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE)); import fetch as F  # the AI Tested capture and Commons code
for root in (pathlib.Path("_shared"), pathlib.Path(".")):
    if (root / "longform/shared/tools/clips.py").exists(): sys.path.insert(0, str(root.resolve() / "longform/shared/tools")); break
import clips as K
B = pathlib.Path(os.environ["LF_BUILD"]); (B / "clip").mkdir(parents=True, exist_ok=True); (B / "img").mkdir(exist_ok=True)
rec = K.fetch("File:The White House - American AI investment.webm", B / "clip.mp4", 6.4, 14.6)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(B / "clip.mp4"), "-vf", "crop=iw:iw*9/16:0:ih*0.312,scale=1080:608:flags=lanczos", "-q:v", "3", str(B / "clip" / "%04d.jpg")], check=True)
(B / "bg").mkdir(exist_ok=True)   # the soft backdrop is blurred once here, not on every frame in the browser
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(B / "clip.mp4"), "-vf", "crop=iw*0.3:iw*9/16:iw*0.35:ih*0.312,scale=108:192,gblur=sigma=5,eq=brightness=-0.22", "-q:v", "5", str(B / "bg" / "%04d.jpg")], check=True)
(B / "clip.mp4").unlink()
for p in B.glob("clip.mp4.raw*"): p.unlink()
prov = [rec]
pinned = json.load(open(HERE / "assets-pinned.json"))
import time
for key in ("nvidia_hq", "huang", "hall", "racks"):
    title = pinned.get(key)
    def lookup():   # the pinned picture first; search is a fallback and may be refused when the service is busy
        try:
            if title:
                for x in F.info(titles=[title], width=1920): yield x
        except Exception as e: print("lookup failed", title, e)
        try:
            for x in F.info(search=F.QUERIES[key], width=1920, limit=20):
                if key != "racks" and key != "hall" and F.OK_LIC.match(x["licence"] or "") and (x["w"] or 0) >= 2000: yield x
        except Exception as e: print("search failed", key, e)
    c = lookup()
    import itertools
    for x in itertools.islice(c, 5):   # a rate-limited or non-free file is skipped, never forced
        if not F.OK_LIC.match(x["licence"] or ""): continue
        time.sleep(15)
        try: data = F.requests.get(x["url"], headers=F.UA, timeout=90); data.raise_for_status()
        except Exception as e: print("picture skipped", x["title"], e); continue
        (B / "img" / f"{key}.jpg").write_bytes(data.content)
        prov.append({"id": key, "title": x["title"], "source_url": x["page"], "licence": x["licence"], "creator": x["creator"]})
        break
    else: print("no picture for", key)
have = {p.stem for p in (B / "img").glob("*.jpg")}
if "nvidia_hq" not in have or not have & {"racks", "hall"}: raise SystemExit(f"essential pictures missing: have {have}")
F.PAGES = [p for p in F.PAGES if p[0] in ("blog", "pr_ohio")]
F.TRANSCRIPT = (F.TRANSCRIPT[0], {"labs": "are growing faster than"})
docs = F.captures(B / "doc")
from PIL import Image
for k, d in docs.items():
    d["w"], d["h"] = Image.open(B / d["file"]).size
    prov.append({"id": k, "source_url": d["url"], "licence": "excerpt of a published document, shown for commentary with attribution"})
for need in ("blog", "pr_ohio", "call_labs"):
    if need not in docs: raise SystemExit(f"evidence capture missing: {need}")   # never render an empty frame
(B / "media.json").write_text(json.dumps({"docs": docs, "clip_frames": len(list((B / "clip").glob("*.jpg"))), "img": sorted(p.stem for p in (B / "img").glob("*.jpg"))}), encoding="utf-8")
(B / "provenance.json").write_text(json.dumps(prov, indent=1, ensure_ascii=False), encoding="utf-8")
