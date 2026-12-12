#!/usr/bin/env python3
"""Acquire ONE media item from an AUTHORISED source and verify it. Statuses: PASS | BLOCKED (external restriction, nothing attempted or permitted) | FAIL (our error).
Kinds:
  repo-file    a file supplied in this repository (owner references, own renders)
  url          a direct credential-free https media URL supplied by the rights holder / an authorised source
  archive-org  an Internet Archive item whose OWN metadata carries a public-domain or Creative Commons licence URL (the licence is recorded; no licence -> BLOCKED)
  youtube      NEVER downloaded: BLOCKED with the reason. (No cookies, tokens, proxies, downloader APIs or anti-bot workarounds are used anywhere in this system.)
Writes <out>/acquisition.json always. Exit code is always 0 unless the script itself crashes: a BLOCKED item must not stop other work."""
import argparse, json, os, pathlib, shutil, subprocess, sys, time, urllib.parse, urllib.request
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from re_common import validate_video, sanitize

ap = argparse.ArgumentParser()
ap.add_argument("--kind", required=True, choices=["repo-file", "url", "archive-org", "youtube"]); ap.add_argument("--id", required=True)
ap.add_argument("--source", default=""); ap.add_argument("--out", required=True); ap.add_argument("--retries", type=int, default=3)
ap.add_argument("--timeout", type=int, default=900); ap.add_argument("--max-bytes", type=int, default=400_000_000); ap.add_argument("--rights", default="")
a = ap.parse_args(); out = pathlib.Path(a.out); out.mkdir(parents=True, exist_ok=True)
rec = {"id": a.id, "kind": a.kind, "status": "FAIL", "attempts": [], "started": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())}
def finish():
    rec["finished"] = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
    json.dump(rec, open(out / "acquisition.json", "w"), indent=1); print(json.dumps({k: rec.get(k) for k in ("id", "kind", "status", "reason", "license")}, indent=1)); sys.exit(0)
def blocked(reason): rec["status"] = "BLOCKED"; rec["reason"] = reason; finish()
def fail(reason): rec["status"] = "FAIL"; rec["reason"] = reason; finish()
def getjson(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "re-pipeline/1.0 (research; open-source)"}), timeout=60) as r: return json.load(r)
def curl(url, dest):
    for n in range(1, a.retries + 1):
        t = time.time(); r = subprocess.run(["curl", "-fsSL", "--max-filesize", str(a.max_bytes), "--max-time", str(a.timeout), "-A", "re-pipeline/1.0 (research; open-source)", "-o", str(dest), url], capture_output=True, text=True)
        rec["attempts"].append({"stage": "download", "n": n, "rc": r.returncode, "seconds": round(time.time() - t, 1), "stderr_tail": sanitize(r.stderr) if r.returncode else None})
        if r.returncode == 0: return True
        time.sleep(4 * 2 ** n)
    return False

target = None
if a.kind == "youtube":
    rec["source"] = a.source
    blocked("YouTube grants no download permission for this video and refuses automated download from cloud runners; no rights-holder file or open licence is on record. Audiovisual analysis is unavailable. Only public metadata/thumbnail may be used.")
elif a.kind == "repo-file":
    root = pathlib.Path(os.environ.get("GITHUB_WORKSPACE", ".")).resolve(); src = (root / a.source).resolve()
    if root not in src.parents or not src.is_file(): fail(f"{a.source} is not a file inside the repository")
    rec["source"] = a.source; rec["rights"] = a.rights or "supplied in the repository"; dest = out / ("video" + src.suffix); shutil.copyfile(src, dest); target = dest
    rec["attempts"].append({"stage": "copy", "n": 1, "rc": 0})
elif a.kind == "url":
    u = urllib.parse.urlparse(a.source)
    if u.scheme != "https" or u.username or u.password: blocked("only credential-free https URLs are accepted")
    if not a.rights: blocked("a URL source must come with a rights statement (--rights): who permits the download")
    rec["source"] = f"{u.scheme}://{u.hostname}{u.path}"; rec["rights"] = a.rights; dest = out / ("video" + (pathlib.Path(u.path).suffix or ".mp4"))
    if not curl(a.source, dest): fail("download failed after retries: " + (rec["attempts"][-1].get("stderr_tail") or ""))
    target = dest
else:  # archive-org
    try: md = getjson(f"https://archive.org/metadata/{urllib.parse.quote(a.source)}")
    except Exception as e: fail("Internet Archive metadata request failed: " + sanitize(str(e), 200))
    meta = md.get("metadata", {}); lic = (meta.get("licenseurl") or "").lower()
    rec["source"] = f"https://archive.org/details/{a.source}"; rec["title"] = meta.get("title"); rec["license"] = meta.get("licenseurl"); rec["creator"] = meta.get("creator")
    ok_lic = any(x in lic for x in ("publicdomain", "creativecommons.org/publicdomain", "/zero/", "creativecommons.org/licenses/by"))
    if not ok_lic: blocked(f"item carries no public-domain / Creative Commons licence URL in its metadata (licenseurl={meta.get('licenseurl')!r}); not downloaded")
    if meta.get("noindex") or meta.get("access-restricted-item") == "true": blocked("item is access-restricted")
    cands = [f for f in md.get("files", []) if f.get("name", "").lower().endswith((".mp4", ".mpeg4", ".ogv", ".webm", ".mkv")) and 200_000 < int(f.get("size", 0) or 0) <= a.max_bytes]
    if not cands: blocked("no downloadable video file within the size cap")
    f = sorted(cands, key=lambda f: (0 if f["name"].lower().endswith(".mp4") else 1, int(f["size"])))[0]
    dest = out / ("video" + pathlib.Path(f["name"]).suffix); rec["file_url"] = f"https://archive.org/download/{a.source}/{urllib.parse.quote(f['name'])}"
    if not curl(rec["file_url"], dest): fail("download failed after retries")
    target = dest

v = validate_video(target); rec["validation"] = v; rec["attempts"][-1]["validation_ok"] = v["ok"]
if not v["ok"]: fail("file failed validation: " + json.dumps({k: x for k, x in v["checks"].items() if not x}))
rec["status"] = "PASS"; rec["file"] = target.name; rec["sha256"] = v["sha256"]; rec["bytes"] = v["info"]["bytes"]
rec["quality"] = {"downloaded_height": v["info"]["height"], "note": "file as supplied/published; not re-encoded"}
finish()
