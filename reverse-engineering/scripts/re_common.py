"""Shared helpers: video validation (ffprobe + full decode), checksums, error classification. No analysis logic."""
import hashlib, json, re, subprocess, pathlib

def sha256(path, chunk=1 << 20):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        while b := f.read(chunk): h.update(b)
    return h.hexdigest()

def validate_video(path, expected_duration=None, expect_audio=True, duration_tolerance=2.0):
    """Returns dict with ok + per-check results. Full decode pass catches truncated files that ffprobe alone accepts."""
    p = pathlib.Path(path); checks = {}; info = {}
    checks["file_exists"] = p.is_file()
    checks["readable"] = checks["file_exists"] and p.stat().st_size > 0
    if checks["readable"]:
        r = subprocess.run(["ffprobe", "-v", "error", "-show_format", "-show_streams", "-of", "json", str(p)], capture_output=True, text=True)
        checks["ffprobe_ok"] = r.returncode == 0
        if checks["ffprobe_ok"]:
            j = json.loads(r.stdout); fmt = j.get("format", {}); st = j.get("streams", [])
            v = next((s for s in st if s["codec_type"] == "video"), None); a = next((s for s in st if s["codec_type"] == "audio"), None)
            dur = float(fmt.get("duration") or 0)
            info = {"duration_s": dur, "bytes": p.stat().st_size, "container": fmt.get("format_name"),
                    "width": v and v.get("width"), "height": v and v.get("height"), "video_codec": v and v.get("codec_name"),
                    "fps": v and v.get("avg_frame_rate"), "audio_streams": sum(1 for x in st if x["codec_type"] == "audio"), "audio_codec": a and a.get("codec_name"), "audio_channels": a and a.get("channels")}
            checks["duration_valid"] = dur > 0
            checks["video_stream"] = v is not None
            checks["audio_stream"] = a is not None if expect_audio else True
            if expected_duration:
                checks["duration_matches_metadata"] = abs(dur - float(expected_duration)) <= max(duration_tolerance, 0.01 * float(expected_duration))
                info["expected_duration_s"] = float(expected_duration)
            d = subprocess.run(["ffmpeg", "-v", "error", "-xerror", "-i", str(p), "-f", "null", "-"], capture_output=True, text=True)
            checks["full_decode_clean"] = d.returncode == 0 and not d.stderr.strip()
            if not checks["full_decode_clean"]: info["decode_errors"] = d.stderr.strip()[-400:]
    ok = all(checks.values()) and bool(checks)
    return {"ok": ok, "checks": checks, "info": info, "sha256": sha256(p) if checks.get("readable") else None}

_CLASSES = [
    ("bot_check", r"confirm you.?re not a bot|--cookies"),
    ("age_restricted", r"age[- ]restrict|confirm your age|inappropriate for some users"),
    ("private", r"private video"), ("members_only", r"members-only|join this channel"),
    ("geo_blocked", r"not available in your country|geo.?restrict|blocked it in your country"),
    ("unavailable", r"video unavailable|has been removed|no longer available|terminated|does not exist"),
    ("rate_limited", r"HTTP Error 429|too many requests"),
    ("network", r"timed out|timeout|connection (reset|refused)|temporary failure|unable to download"),
]
def classify_error(text):
    for name, rx in _CLASSES:
        if re.search(rx, text, re.I): return name
    return "unknown"

def sanitize(text, limit=600):
    t = re.sub(r"(?i)(cookie|token|authorization|api[_-]?key)[=: ]+\S+", r"\1=<redacted>", text)
    return t.strip()[-limit:]
