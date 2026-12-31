"""Shared helpers for the long-form tools. Paths in job.json are relative to the job's own folder unless they start with
"repo:" (repository root of the caller checkout) or "shared:" (longform/shared of the tools checkout)."""
import json
import math
import os
import pathlib
import re
import subprocess

SHARED = pathlib.Path(__file__).resolve().parents[1]          # .../longform/shared
TOOLS_REPO = SHARED.parents[1]                                # repo root holding the tools (has src/utils, qc)
REPO = pathlib.Path(os.environ.get("LF_REPO") or os.getcwd()).resolve()   # repo root of the job (caller checkout)


def load_job(path):
    p = pathlib.Path(path).resolve()
    j = json.loads(p.read_text(encoding="utf-8"))
    j["_dir"] = p.parent
    j.setdefault("fps", 30)
    j.setdefault("width", 1920)
    j.setdefault("height", 1080)
    j.setdefault("chunk_frames", 1500)
    j.setdefault("tail_s", 1.5)
    j.setdefault("lead_s", 0.3)
    return j


def path(job, s):
    if s.startswith("repo:"):
        return REPO / s[5:]
    if s.startswith("shared:"):
        return SHARED / s[7:]
    return job["_dir"] / s


def run(cmd, **kw):
    return subprocess.run(cmd, check=True, **kw)


def probe(f):
    return json.loads(subprocess.check_output(["ffprobe", "-v", "error", "-print_format", "json", "-show_format", "-show_streams", str(f)]))


def duration(f):
    return float(probe(f)["format"]["duration"])


def norm(w):
    return re.sub(r"[^\w]", "", str(w).lower())


def anchor(spec, timing):
    """Seconds for a time spec: 12.5 | "p3" | "p3.end+0.5" | "chapter:2" | "word:Saturn#2-0.2" | "start" | "end-2"."""
    if isinstance(spec, (int, float)):
        return float(spec)
    s = str(spec).strip()
    m = re.fullmatch(r"(.*?)([+-]\d+(?:\.\d+)?)?", s)
    base, off = m.group(1).strip(), float(m.group(2) or 0)
    if base == "start":
        return off
    if base == "end":
        return timing["duration"] + off
    if re.fullmatch(r"\d+(\.\d+)?", base):
        return float(base) + off
    m = re.fullmatch(r"p(\d+)(\.end)?", base)
    if m:
        return timing["paragraphs"][int(m.group(1))]["end" if m.group(2) else "start"] + off
    m = re.fullmatch(r"chapter:(\d+)", base)
    if m:
        return timing["chapters"][int(m.group(1))]["start"] + off
    m = re.fullmatch(r"word:([^#]+)(?:#(\d+))?", base)
    if m:
        hits = [w for w in timing["words"] if norm(w["text"]) == norm(m.group(1))]
        n = int(m.group(2) or 1)
        if len(hits) >= n:
            return hits[n - 1]["start"] + off
    raise SystemExit(f"unresolvable time anchor: {spec!r}")


def total_frames(job, timing):
    return int(math.ceil(timing["duration"] * job["fps"]))
