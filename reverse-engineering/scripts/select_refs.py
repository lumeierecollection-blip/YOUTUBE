#!/usr/bin/env python3
"""Choose which manifest items to process; writes GitHub step outputs. Request: workflow_dispatch inputs | push of reverse-engineering/run-request.json | schedule.
Only IDs from media-manifest.json are accepted; nothing is invented. Items whose acquisition is BLOCKED by design (youtube) are never in the media matrix: they go to the metadata job."""
import json, os, pathlib
ev = os.environ.get("EVENT_NAME", "workflow_dispatch")
req = json.load(open("reverse-engineering/run-request.json")) if ev == "push" else {k: os.environ.get("INPUT_" + k.upper(), "") for k in ("channel_key", "roles", "ids", "max_items", "force_analyze", "whisper_model", "retention_days", "youtube_metadata", "competitor_window")} if ev == "workflow_dispatch" else {}
M = json.load(open("reverse-engineering/media-manifest.json"))["media"]
ids = req.get("ids") or []; ids = ids.split() if isinstance(ids, str) else ids
roles = req.get("roles") or []; roles = roles.split() if isinstance(roles, str) else roles
sel = [m for m in M if (not ids or m["id"] in ids) and (not roles or m["role"] in roles) and (not req.get("channel_key") or m.get("channel_key") == req["channel_key"])]
mx = int(req.get("max_items") or 0); sel = sel[:mx] if mx else sel
b = lambda x: "true" if str(x).lower() in ("true", "1", "yes") else "false"
out = {"ids": json.dumps([m["id"] for m in sel]), "n": str(len(sel)), "force_analyze": b(req.get("force_analyze")), "whisper_model": req.get("whisper_model") or "small", "retention": str(req.get("retention_days") or 3),
       "youtube_metadata": "false" if str(req.get("youtube_metadata", "true")).lower() in ("false", "0", "no") else "true",
       # competitor long-form scan (scripts/competitor_window.py): 'channel_key:start:end' or 'channel_key:last30'; the weekly schedule scans red-space-facts' last 30 days
       "competitor_window": (req.get("competitor_window") or "").strip() if ev != "schedule" else "red-space-facts:last30"}
with open(os.environ["GITHUB_OUTPUT"], "a") as f:
    for k, v in out.items(): f.write(f"{k}={v}\n")
print(out)
