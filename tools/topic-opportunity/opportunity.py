"""Topic opportunity ranking from PUBLIC listing metadata (views, duration, title).

Usage: python opportunity.py OUT.md LISTING.txt [LISTING.txt ...]
Listing lines: id|views|duration_s|title   or   id|views|duration_s|YYYYMMDD|title   (yt-dlp --flat-playlist style export)

For each source channel (listing file) the score is views / median views of that listing's own videos.
A ratio above 2 marks a topic that beat the channel's own norm. This uses public view counts only.
It reads no private analytics and makes no claim about our own channels. Views are a rough signal:
age, thumbnails and subscriber count are not adjusted for, so treat results as leads to check, not as findings.
"""
import os, re, statistics, sys

out, files = sys.argv[1], sys.argv[2:]
rows = []
for f in files:
    ch = os.path.basename(f).rsplit(".", 1)[0]
    items = []
    for l in open(f, encoding="utf-8", errors="replace"):
        p = l.rstrip("\n").split("|")
        if len(p) < 4 or not p[1].isdigit():
            continue
        views, dur = int(p[1]), int(p[2]) if p[2].isdigit() else None
        date = p[3] if len(p) >= 5 and re.fullmatch(r"\d{8}", p[3]) else None
        items.append((p[0], views, dur, date, p[-1]))
    if len(items) < 5:
        continue
    m = statistics.median(v for _, v, _, _, _ in items)
    for i, v, d, dt, t in items:
        rows.append((v / m, ch, i, v, d, dt, re.sub(r"[^\x20-\x7e]", "", t)))
rows.sort(reverse=True)
with open(out, "w", encoding="utf-8") as o:
    o.write("# Topic opportunity leads (public view counts, relative to each listing's own median)\n\n")
    o.write("Leads only. Not analytics. Check each topic against our own channel scope and the rights rules before use.\n\n")
    o.write("| ratio | listing | views | duration s | date | title |\n|---|---|---|---|---|---|\n")
    for r, ch, i, v, d, dt, t in rows[:40]:
        o.write(f"| {r:.1f} | {ch} | {v:,} | {d} | {dt or ''} | {t} ({i}) |\n")
print(len(rows), "videos ranked ->", out)
