#!/usr/bin/env python3
"""Acquire ONE reference video and verify it. Sources:
  youtube   plain yt-dlp (no cookies, no tokens, no client spoofing). Metadata probe first, then download. Retries with backoff.
  url       owner-provided direct https URL to a media file (no credentials).
  repo-file a reference already supplied inside this repository.
Writes <out>/acquisition.json always (status ok|failed). Never substitutes another video. Exit 0 only if status == ok."""
import argparse, json, os, pathlib, shutil, subprocess, sys, time, urllib.parse
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from re_common import validate_video, classify_error, sanitize

ap = argparse.ArgumentParser()
ap.add_argument("--kind", required=True, choices=["youtube", "url", "repo-file"]); ap.add_argument("--id", required=True)
ap.add_argument("--source", default=""); ap.add_argument("--out", required=True)
ap.add_argument("--max-height", type=int, default=1080); ap.add_argument("--retries", type=int, default=3)
ap.add_argument("--timeout", type=int, default=1800); ap.add_argument("--max-bytes", type=int, default=2_000_000_000)
a = ap.parse_args()
out = pathlib.Path(a.out); out.mkdir(parents=True, exist_ok=True)
rec = {"id": a.id, "kind": a.kind, "status": "failed", "attempts": [], "started": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())}
def finish(code):
    rec["finished"] = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
    json.dump(rec, open(out / "acquisition.json", "w"), indent=1); print(json.dumps({k: rec.get(k) for k in ("id", "kind", "status", "failure")}, indent=1)); sys.exit(code)

def run(cmd, timeout):
    t = time.time()
    try:
        r = subprocess.run(cmd, capture_output=True, text=True, timeout=timeout); return r.returncode, r.stdout, r.stderr, time.time() - t
    except subprocess.TimeoutExpired as e:
        return 124, "", "timeout after %ss" % timeout, time.time() - t

meta = {}; target = None; expected = None
if a.kind == "youtube":
    url = f"https://www.youtube.com/watch?v={a.id}"; rec["source"] = url
    for n in range(1, a.retries + 1):                                   # 1) metadata probe (also checks availability, age/geo/region)
        rc, so, se, dt = run([sys.executable, "-m", "yt_dlp", "--no-warnings", "--skip-download", "-J", url], 180)
        rec["attempts"].append({"stage": "metadata", "n": n, "rc": rc, "seconds": round(dt, 1), "error_class": classify_error(se) if rc else None, "stderr_tail": sanitize(se) if rc else None})
        if rc == 0: meta = json.loads(so); break
        if classify_error(se) in ("bot_check", "private", "members_only", "age_restricted", "geo_blocked", "unavailable"): break   # retrying cannot fix these; do not hammer the platform
        time.sleep(5 * 2 ** n)
    if not meta:
        last = rec["attempts"][-1]; rec["failure"] = {"stage": "metadata", "class": last["error_class"], "message": last["stderr_tail"]}; finish(2)
    heights = [f.get("height") or 0 for f in meta.get("formats", []) if f.get("vcodec") not in (None, "none")]
    rec["metadata"] = {k: meta.get(k) for k in ("id", "title", "channel", "channel_id", "duration", "upload_date", "availability", "age_limit", "view_count", "like_count", "comment_count", "tags", "categories", "chapters", "thumbnail", "live_status")}
    rec["metadata"]["description"] = (meta.get("description") or "")[:4000]
    rec["available_max_height"] = max(heights) if heights else None
    expected = meta.get("duration")
    (out / "info.json").write_text(json.dumps(rec["metadata"], indent=1))
    fmt = f"bv*[height<={a.max_height}]+ba/b[height<={a.max_height}]"
    for n in range(1, a.retries + 1):                                   # 2) download
        for old in out.glob("video.*"): old.unlink()
        rc, so, se, dt = run([sys.executable, "-m", "yt_dlp", "--no-warnings", "-f", fmt, "--merge-output-format", "mkv", "-o", str(out / "video.%(ext)s"), "--write-thumbnail", "--convert-thumbnails", "jpg", "--socket-timeout", "30", "--max-filesize", str(a.max_bytes), url], a.timeout)
        rec["attempts"].append({"stage": "download", "n": n, "rc": rc, "seconds": round(dt, 1), "format": fmt, "error_class": classify_error(se) if rc else None, "stderr_tail": sanitize(se) if rc else None})
        cand = next(iter(sorted(out.glob("video.mkv"))), None) or next(iter(sorted(out.glob("video.*"))), None)
        if rc == 0 and cand:
            v = validate_video(cand, expected_duration=expected)
            rec["attempts"][-1]["validation_ok"] = v["ok"]
            if v["ok"]: target = cand; rec["validation"] = v; break
            rec["attempts"][-1]["validation"] = v["checks"]
        elif classify_error(se) in ("bot_check", "private", "members_only", "age_restricted", "geo_blocked", "unavailable"): break
        time.sleep(5 * 2 ** n)
    for thumb in out.glob("video*.jpg"): thumb.rename(out / "thumbnail.jpg")
    if target and rec["available_max_height"] and rec["validation"]["info"]["height"] and rec["validation"]["info"]["height"] < min(rec["available_max_height"], a.max_height):
        rec["quality_note"] = "downloaded height below the best available and below the cap; investigate"
    rec["quality"] = {"downloaded_height": target and rec["validation"]["info"]["height"], "available_max_height": rec["available_max_height"], "cap": a.max_height,
                      "is_original_quality": bool(target and rec["available_max_height"] and rec["validation"]["info"]["height"] >= rec["available_max_height"])}
elif a.kind == "url":
    u = urllib.parse.urlparse(a.source)
    if u.scheme != "https" or u.username or u.password: rec["failure"] = {"stage": "input", "class": "rejected_url", "message": "only credential-free https URLs are accepted"}; finish(2)
    rec["source"] = f"{u.scheme}://{u.hostname}{u.path}"
    ext = pathlib.Path(u.path).suffix or ".mp4"; dest = out / f"video{ext}"
    for n in range(1, a.retries + 1):
        rc, so, se, dt = run(["curl", "-fsSL", "--max-filesize", str(a.max_bytes), "--max-time", str(a.timeout), "-o", str(dest), a.source], a.timeout + 30)
        rec["attempts"].append({"stage": "download", "n": n, "rc": rc, "seconds": round(dt, 1), "stderr_tail": sanitize(se) if rc else None})
        if rc == 0:
            v = validate_video(dest); rec["attempts"][-1]["validation_ok"] = v["ok"]
            if v["ok"]: target = dest; rec["validation"] = v; break
        time.sleep(5 * 2 ** n)
    rec["quality"] = {"downloaded_height": target and rec["validation"]["info"]["height"], "note": "owner-supplied file, quality as supplied"}
else:  # repo-file
    root = pathlib.Path(os.environ.get("GITHUB_WORKSPACE", ".")).resolve(); src = (root / a.source).resolve()
    if root not in src.parents or not src.is_file(): rec["failure"] = {"stage": "input", "class": "not_in_repo", "message": f"{a.source} is not a file inside the repository"}; finish(2)
    rec["source"] = a.source; dest = out / ("video" + src.suffix); shutil.copyfile(src, dest)
    v = validate_video(dest); rec["attempts"].append({"stage": "copy", "n": 1, "rc": 0, "validation_ok": v["ok"]})
    if v["ok"]: target = dest; rec["validation"] = v
    rec["quality"] = {"downloaded_height": target and v["info"]["height"], "note": "file supplied in the repository, not acquired from YouTube"}

if not target:
    rec["failure"] = rec.get("failure") or {"stage": "download/validation", "class": rec["attempts"][-1].get("error_class") or "validation_failed", "message": rec["attempts"][-1].get("stderr_tail") or json.dumps(rec["attempts"][-1].get("validation"))}
    finish(3)
rec["status"] = "ok"; rec["file"] = target.name; rec["sha256"] = rec["validation"]["sha256"]; rec["bytes"] = rec["validation"]["info"]["bytes"]
finish(0)
