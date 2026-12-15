"""Local half of the channel audit (YouTube blocks downloads from GitHub runners): download every video in channels.json at 360p
(Shorts at 640 tall), then put them on the DRAFT release audit-media (not public) for the channel-audit workflow. Skips files the
release already holds. usage: python fetch-media.py <channels.json> <work_dir>"""
import json, os, subprocess, sys
cfg, work = json.load(open(sys.argv[1], encoding="utf8")), sys.argv[2]
os.makedirs(work, exist_ok=True)
have = set(subprocess.run(["gh", "release", "view", "audit-media", "--json", "assets", "--jq", ".assets[].name"], capture_output=True, text=True).stdout.split())
ids = [(v, fmt) for ch in cfg["channels"].values() for fmt, s in ch.items() for v in s["refs"] + s["ours"]]
for vid, fmt in ids:
    f = os.path.join(work, f"{vid}.mp4")
    if f"{vid}.mp4" in have or os.path.exists(f): continue
    h = "640" if fmt == "short" else "360"
    subprocess.run([sys.executable, "-m", "yt_dlp", "-q", "--js-runtimes", "node", "-f", f"bv*[height<={h}][vcodec^=avc1]+ba[ext=m4a]/b[height<={h}]/b", "--merge-output-format", "mp4", "-o", f, "--", vid])
    print(("ok " if os.path.exists(f) else "FAILED ") + vid, flush=True)
new = [os.path.join(work, f"{v}.mp4") for v, _ in ids if f"{v}.mp4" not in have and os.path.exists(os.path.join(work, f"{v}.mp4"))]
if subprocess.run(["gh", "release", "view", "audit-media"], capture_output=True).returncode != 0:
    subprocess.run(["gh", "release", "create", "audit-media", "--draft", "--title", "audit media (temporary, not public)", "--notes", "Reference and own videos for the channel audit; never published."])
for f in new: subprocess.run(["gh", "release", "upload", "audit-media", f, "--clobber"]); print("uploaded", os.path.basename(f), flush=True)
