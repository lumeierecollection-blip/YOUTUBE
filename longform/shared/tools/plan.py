#!/usr/bin/env python3
"""Split the timeline into chunks and compute each chunk's cache key.  plan.py JOB.json TIMING.json -> prints JSON {frames, chunks:[...]}.
The key covers the job folder, the shared runtime/renderer, the timing and the range, so an unchanged chunk is not rendered twice."""
import hashlib
import json
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import common as C  # noqa: E402


def tree_hash(h, root, skip=("__pycache__", "node_modules", "run.json")):
    for f in sorted(pathlib.Path(root).rglob("*")):
        if f.is_file() and f.suffix != ".md" and not any(s in f.parts for s in skip):
            h.update(f.relative_to(root).as_posix().encode())
            h.update(f.read_bytes())


def main(jobf, timingf):
    job = C.load_job(jobf)
    timing = json.loads(pathlib.Path(timingf).read_text(encoding="utf-8"))
    h = hashlib.sha256()
    tree_hash(h, job["_dir"])
    tree_hash(h, C.SHARED / "runtime")
    h.update((C.SHARED / "tools" / "render.py").read_bytes())
    for extra in job.get("hash_paths", []):
        p = C.path(job, extra)
        tree_hash(h, p) if p.is_dir() else h.update(p.read_bytes())
    h.update(json.dumps(timing, sort_keys=True).encode())
    base = h.hexdigest()[:16]
    total = C.total_frames(job, timing)
    size = job["chunk_frames"]
    chunks = [{"n": i, "start": s, "end": min(total, s + size), "key": f"{base}-{s}-{min(total, s + size)}"} for i, s in enumerate(range(0, total, size))]
    if len(chunks) > 250:
        raise SystemExit("more than 250 chunks: raise chunk_frames")
    print(json.dumps({"frames": total, "chunks": chunks}))


if __name__ == "__main__":
    main(*sys.argv[1:3])
