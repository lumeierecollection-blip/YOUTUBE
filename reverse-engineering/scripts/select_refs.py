#!/usr/bin/env python3
"""Choose which reference videos to process; writes GitHub step outputs. Sources of the request:
 workflow_dispatch -> inputs (env INPUT_*), push -> reverse-engineering/run-request.json, schedule -> next references that have no 'done' marker.
Never invents IDs: every ID is either explicit or from reference-videos.json."""
import json, os, re, subprocess, pathlib
ACQ_LABELS = ["self-hosted", "windows", "x64", "video-acquisition"]   # YouTube acquisition ONLY runs on the dedicated runner
ev = os.environ.get("EVENT_NAME", "workflow_dispatch"); root = pathlib.Path(".")
req = {}
if ev == "push": req = json.load(open("reverse-engineering/run-request.json"))
elif ev == "workflow_dispatch":
    req = {k: os.environ.get("INPUT_" + k.upper(), "") for k in ("channel_key", "video_ids", "max_videos", "source_kind", "source", "runner", "force_acquire", "force_analyze", "retention_days", "whisper_model", "queue_timeout_min")}
else: req = {"channel_key": "", "max_videos": "2"}      # schedule
vids = json.load(open("reverse-engineering/reference-videos.json"))["videos"]
kind = req.get("source_kind") or "youtube"; maxv = int(req.get("max_videos") or 1)
explicit = [i for i in (req.get("video_ids") or "").split() if re.fullmatch(r"[\w-]{11}", i)]
if kind == "repo-file": ids = explicit[:1] or ["repo-" + re.sub(r"\W", "-", pathlib.Path(req["source"]).stem)[:40]]
elif explicit: ids = explicit
else:
    ck = req.get("channel_key") or ""
    ids = [v["video_id"] for v in vids if (not ck or v["channel_key"] == ck)]
    if ev == "schedule":                          # incremental: skip references already completed for this registry version
        h = os.environ.get("REGISTRY_HASH", ""); todo = []
        for i in ids:
            r = subprocess.run(["gh", "api", f"repos/{os.environ['GITHUB_REPOSITORY']}/actions/caches?key=re-done-{i}-{h}", "--jq", ".total_count"], capture_output=True, text=True)
            if r.stdout.strip() in ("0", ""): todo.append(i)
        ids = todo
ids = ids[:maxv]
b = lambda x: "true" if str(x).lower() in ("true", "1", "yes") else "false"
out = {"ids": json.dumps(ids), "kind": kind, "source": req.get("source", ""), "acq_runs_on": (lambda r: r if r.strip()[:1] in "[\"" and r.strip() else json.dumps(ACQ_LABELS if kind == "youtube" else "ubuntu-latest"))(str(req.get("runner") or "")),
       "queue_timeout_min": str(req.get("queue_timeout_min") or 10),
       "force_acquire": b(req.get("force_acquire")), "force_analyze": b(req.get("force_analyze")), "retention": str(req.get("retention_days") or 3),
       "whisper_model": req.get("whisper_model") or "small", "max_height": str(req.get("max_height") or 1080)}
with open(os.environ["GITHUB_OUTPUT"], "a") as f:
    for k, v in out.items(): f.write(f"{k}={v}\n")
print(out)
