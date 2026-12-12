#!/usr/bin/env python3
"""Build media-manifest.json: every piece of media this system is allowed to analyse, plus every YouTube reference that is NOT downloadable (so the matrix is complete).
Roles: owner-reference (supplied by the owner in this repo), own-render (our own channel output), youtube-reference (metadata-only, no media), exemplar (added at run time from openly licensed archives).
Nothing is invented: every row comes from a file in the repo. Rights-unclear media (third-party match footage, skill example clips) is listed under excluded with the reason."""
import json, pathlib, re, subprocess, sys
R = pathlib.Path(__file__).resolve().parents[2]; OUT = R / "reverse-engineering/media-manifest.json"
chan = {c["channel_id"]: c for c in json.load(open(R / "config/channels.json", encoding="utf-8")).get("channels", [])}
def cname(cid): return chan.get(cid, {}).get("channel_name", cid)
items = []; excluded = []
import hashlib
def slug(p): return re.sub(r"[^a-z0-9]+", "-", pathlib.Path(p).stem.lower()).strip("-")[:42] + "-" + hashlib.sha1(p.encode()).hexdigest()[:6]
def add(path, role, channel_key, note, why=""):
    items.append({"id": slug(path), "role": role, "channel_key": channel_key, "channel_name": cname(channel_key) if channel_key.startswith("ch-") else (("PROPOSED group, not an established channel: " + channel_key) if channel_key.startswith("proposed-") else channel_key),
                  "source": {"kind": "repo-file", "path": path}, "title": pathlib.Path(path).name, "provenance": note, "rights": why})
# 1) owner-supplied references with the owner's own channel map (research/channel-map.md)
cm = (R / "research/channel-map.md").read_text(encoding="utf-8"); mapping = {}
for m in re.finditer(r"^\| (\S+\.mp4) \| ([^|]+) \|", cm, re.M):
    f, fit = m.group(1), m.group(2).strip(); mm = re.match(r"(ch-\d+)", fit); nn = re.search(r"\((N\d)\)", fit)
    mapping[f] = mm.group(1) if mm else ("proposed-" + nn.group(1) if nn else "unassigned")
for p in sorted((R / "research").glob("*.mp4")) + sorted((R / "research/motion-graphics-ref").glob("*.mp4")):
    key = mapping.get(p.name, "unassigned")
    if p.parent.name == "motion-graphics-ref": key = {"ref-02.mp4": mapping.get("VID_20261002_003232_349.mp4"), "ref-03.mp4": mapping.get("VID_20261002_003236_442.mp4")}.get(p.name) or "proposed-N1"
    add(p.relative_to(R).as_posix(), "owner-reference", key, "owner-supplied reference video in research/ (mapping from research/channel-map.md)", "supplied by the repository owner for analysis")
add("data/reference/style.mp4", "owner-reference", "style-reference", "owner-supplied style reference, documented in docs/REFERENCE-STYLE.md", "supplied by the repository owner for analysis")
# 2) our own renders (rights: owner)
own = [("data/ai-tested/uploads/*.mp4", "ch-02"), ("output/final-pipeline-repair/ai-tested/final.mp4", "ch-02"), ("data/failing-videos/aberfan-qa/approved/*.mp4", "ch-01"),
       ("data/failing-videos/egypt-qa/approved-review/*.mp4", "ch-01"), ("qa-queues-1/rejected/*.mp4", "ch-01"), ("qa-queues-48/approved-review/*.mp4", "unassigned"), ("ci-artifacts/*.mp4", "unassigned")]
for pat, key in own:
    for p in sorted(R.glob(pat)): add(p.relative_to(R).as_posix(), "own-render", key, "rendered by this repository's pipeline", "owner's own output")
# 3) excluded: rights unclear
for pat, why in [("channels/rival-lines/episodes/*/footage/*.mp4", "third-party match/press footage used in episodes; rights not established for analysis here"),
                 ("data/rival-lines/penalties-ruining-football/public/footage/*.mp4", "third-party broadcast footage; rights not established"),
                 (".agents/skills/*/assets/**/*.mp4", "example clips bundled with third-party skills; rights not established"),
                 ("src/skills/remotion-render/public/lf2/hidden-past/clips/*.mp4", "sourced stock/archive clips used inside videos, not references; excluded to keep the set about references and our renders")]:
    n = len(list(R.glob(pat)))
    if n: excluded.append({"pattern": pat, "files": n, "reason": why})
# 4) YouTube references: metadata-only
yt = []
for v in json.load(open(R / "reverse-engineering/reference-videos.json"))["videos"]:
    yt.append({"id": "yt-" + v["video_id"], "video_id": v["video_id"], "role": "youtube-reference", "channel_key": v["channel_key"], "reference_channel": v["reference_channel"], "url": v["url"], "source_doc": v["source_doc"],
               "media_acquisition": "BLOCKED", "reason": "YouTube provides no download permission for this video and refuses automated download from cloud runners (plain yt-dlp from hosted runners: 8/8 IDs bot-check, runs 48774395284 and 48775325241). No rights-holder file or open licence is on record, and no workaround is attempted."})
json.dump({"generated_by": "scripts/build_manifest.py", "media": items, "youtube_references": yt, "excluded": excluded}, open(OUT, "w"), indent=1, ensure_ascii=False)
from collections import Counter
print(len(items), "media items;", Counter(i["role"] for i in items), "|", len(yt), "youtube refs |", excluded)
