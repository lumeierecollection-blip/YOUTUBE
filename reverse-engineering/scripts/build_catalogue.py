#!/usr/bin/env python3
"""Derive channels.catalogue.json and reference-videos.json from files that already exist in this repo.
Nothing is invented: every reference ID below is parsed out of an existing document (source recorded per entry).
Run from repo root:  python3 reverse-engineering/scripts/build_catalogue.py"""
import json, re, collections, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
OUT = R / "reverse-engineering"
cfg = json.load(open(R / "config/channels.json", encoding="utf-8")); chans = cfg.get("channels", cfg)

refs = []
def add(channel_key, ref_channel, vid, source):
    if not any(r["video_id"] == vid for r in refs):
        refs.append({"channel_key": channel_key, "reference_channel": ref_channel, "video_id": vid,
                     "url": f"https://www.youtube.com/watch?v={vid}", "source_doc": source})

# Moon (reference for The Last Clause): table in REFERENCE-VIDEO-INDEX.md
idx = (R / "docs/moon-study/REFERENCE-VIDEO-INDEX.md").read_text(encoding="utf-8")
for m in re.finditer(r"^\| \d+ \| ([^|]+) \| https://www\.youtube\.com/watch\?v=([\w-]{11}) \|", idx, re.M):
    add("the-last-clause", "MOON (@Moon-Real)", m.group(2), "docs/moon-study/REFERENCE-VIDEO-INDEX.md")
# Per-channel references recorded in phase-3 evidence records
rec = (R / "docs/longform/research/phase3/VIDEO-RECORDS.md").read_text(encoding="utf-8")
for m in re.finditer(r"Channel key: `([\w-]+)`; reference channel: ([^;]+); URL: https://www\.youtube\.com/watch\?v=([\w-]{11})", rec):
    add(m.group(1), m.group(2).strip(), m.group(3), "docs/longform/research/phase3/VIDEO-RECORDS.md")
add("rival-lines", "The Football Realm", "YN31DA3o2Qs", "data/rival-lines/paperpitch-footballrealm-reference-study.md")
json.dump({"generated_from": "existing repo docs; see source_doc per entry",
           "gaps": ["Paper Pitch (Rival Lines reference) video IDs are not recorded in the repo - only that three of its videos were studied by frame sheets. Not invented here.",
                    "No Hidden Past reference other than RealLifeLore is recorded."],
           "videos": refs}, open(OUT / "reference-videos.json", "w", encoding="utf-8"), indent=1, ensure_ascii=False)

by_key = collections.defaultdict(list)
for r in refs: by_key[r["channel_key"]].append(r["video_id"])
key_of = {"Hidden Past": "hidden-past", "AI Tested": "ai-tested", "Court & Spotlight": "court-and-spotlight", "Rival Lines": "rival-lines"}
out = []
for c in chans:
    name = c["channel_name"]; k = key_of.get(name)
    out.append({
        "slot": c["id"], "channel_id": c["channel_id"], "name": name, "handle": c.get("handle"),
        "url": f"https://www.youtube.com/{c['handle']}" if c.get("handle") else None,
        "niche": c["niche"], "style": c["style"], "font": c.get("font"), "bg_mode": c.get("bg_mode"),
        "clone_profile": (c.get("clone") or {}).get("profile"),
        "paused": bool(c.get("paused")), "stay_private": bool(c.get("stay_private")),
        "reference_videos": by_key.get(k, []) if k else [],
        "analysis_status": "reference IDs known, not yet analysed by this system" if k and by_key.get(k) else "no reference recorded in repo",
    })
the_last_clause = {
    "public_brand": "The Last Clause", "config_slot": 3, "config_name": "Court & Spotlight",
    "mapping_evidence": "docs/moon-study/OUR-CHANNELS-VS-MOON.md says 'The Last Clause, slot 03'; config/channels.json slot 3 is 'Court & Spotlight'. Inferred from docs, not confirmed in config - verify.",
    "reference_channel": "MOON, https://www.youtube.com/@Moon-Real, id UCmFeOdJI3IXgTBDzqBLD8qg",
    "reference_videos": by_key.get("the-last-clause", []),
}
json.dump({"count": len(out), "active_count": sum(not c["paused"] for c in out), "the_last_clause_mapping": the_last_clause, "channels": out},
          open(OUT / "channels.catalogue.json", "w", encoding="utf-8"), indent=1, ensure_ascii=False)
print(len(out), "channels,", len(refs), "reference videos")
