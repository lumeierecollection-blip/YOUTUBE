#!/usr/bin/env python3
"""Approval entry for config/upload-approval.json from one checked build: the artifact, its SHA-256, the title and a
description assembled from seo.json (summary, hashtags, sources) and the build's own assets.json and music record
(every picture's credit and licence, the music's title, author and licence). Privacy is always private.
Usage: approval.py BUILD_DIR RUN_ID SLUG  -> prints {"court-and-spotlight-<slug>": {...}}"""
import hashlib, json, os, sys

B, RUN, SLUG = sys.argv[1], int(sys.argv[2]), sys.argv[3]
qa = json.load(open(os.path.join(B, "qa-report.json")))
seo, assets, music = qa["seo"], qa["assets"], qa["checks"]["music"]
sha = hashlib.sha256(open(os.path.join(B, "episode.mp4"), "rb").read()).hexdigest()
lines = [seo["summary"], "", " ".join(seo["hashtags"]), "", "Sources:"] + [f"- {s}" for s in seo["sources"]] + ["", "Images and footage:"]
seen = set()
for k, a in assets.items():
    if a.get("file"):
        c = f"- {a['subject']}: {a.get('artist') or 'Wikimedia Commons'}, {a.get('licence')}, {a.get('file_page')}"
    else:
        c = f"- {a['subject']}: {a.get('rights') or a.get('credit')} ({a.get('page')}); used for commentary and news reporting"
    if c not in seen: seen.add(c); lines.append(c)
lic = music["licence"]; url = "https://creativecommons.org/licenses/by/3.0/" if lic.startswith("CC BY") else ""
lines += ["", f"Music: \"{music['title']}\" by {music['creator']}, {lic} {url} ({music.get('page')})".replace("  ", " "), "Narration: synthetic voice."]
desc = "\n".join(lines)
assert len(desc) <= 4900, len(desc)
key = f"court-and-spotlight-{SLUG}"
entry = {"run_id": RUN, "artifact": f"preview-court-and-spotlight-{SLUG}-{RUN}", "sha256": sha, "privacy": "private", "legacy_channel_id": "3",
         "title": seo["title"], "description": desc, "tags": seo["tags"], "thumbnail": "thumbnail.jpg",
         "approved_by": "the channel owner's message of 21 Dec 2026 asking for five Court & Spotlight Shorts to be produced and uploaded as private"}
print(json.dumps({key: entry}, indent=1, ensure_ascii=False))
