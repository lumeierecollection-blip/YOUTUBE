"""Build per-channel, per-format reference libraries from rea-video/PySceneDetect/ASR metrics.

Usage: python build_library.py OUT_DIR METRICS_JSON [METRICS_JSON ...]
Accepts the first-round metrics (rows with channel_key) and the second-round metrics
(rows with tag/channel/format, produced by aggregate3.py). Writes measured metrics and
public source metadata only. No media, frames or transcripts.

rea-video's "production method" labels (AI video, 3D render, code render) are NOT read or stored:
without a vision model they are pixel guesses and are not treated as facts.
"""
import json, os, re, statistics, sys

out = sys.argv[1]
CH = {"rival-lines": "Rival Lines", "hidden-past": "Hidden Past", "ai-tested": "AI Tested", "the-last-clause": "The Last Clause"}
PREFIX = {"MN": "the-last-clause", "SP": "ai-tested", "TM": "ai-tested", "AR": "ai-tested", "AE": "ai-tested", "BC": "ai-tested"}
VISUAL = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "visual-review.json"), encoding="utf-8")) \
    if os.path.exists(os.path.join(os.path.dirname(os.path.abspath(__file__)), "visual-review.json")) else {}


def clean(t):
    return re.sub(r"[^\x20-\x7e]", "", t or "").strip() or "(title has non-ASCII characters)"


def med(xs):
    xs = [x for x in xs if x is not None]
    return round(statistics.median(xs), 2) if xs else None


def num(x):
    return int(x) if isinstance(x, str) and x.isdigit() else (x if isinstance(x, (int, float)) else None)


def norm(r):
    if "tag" in r:
        l = r["source_listing"]
        title = l[-1] if l else ""
        views = num(l[1]) if len(l) >= 4 else None
        return dict(id=r["tag"], ch=PREFIX[r["tag"][:2]], fmt=r["format"], url=r["url"], title=title, src_channel=r["channel"],
                    views=views, clip_s=r["duration_s"], res=r["resolution"], rea=r["shots_rea_video"], psd=r["shots_pyscenedetect"],
                    asl=r["avg_shot_s"], first_cut=None, scope=r.get("scope"), full_dur=r.get("full_duration_s"), psd_asl=r.get("psd_avg_shot_s_full"), voice=r["voice_ratio"], music=r["music_present"], sfx=r["sfx_candidates_per_min"],
                    rms=r["rms_dbfs"], peak=r["peak_dbfs"], words=r["asr_words"], wpm=r["asr_wpm"], first=r["first_speech_s"], date=None, whole=True)
    return dict(id=r["local_id"], ch=r["channel_key"], fmt=r["format"], url=r["source_url"], title=r["source_title"], src_channel=r["source_channel"],
                views=r["source_views"], clip_s=r["analysed_clip_s"], res=r["resolution"], rea=r["shots_rea_video"], psd=r["shots_pyscenedetect_whole_frame"],
                asl=r["avg_shot_s"], first_cut=r["first_cut_s"], voice=r["voice_ratio"], music=r["music_present"], sfx=r["sfx_candidates_per_min"],
                rms=r["rms_dbfs"], peak=r["peak_dbfs"], words=r["asr_words"], wpm=r["asr_wpm"], first=r["first_speech_s"], date=r["upload_date"], scope=None, full_dur=None, psd_asl=None,
                whole=r["format"] == "shorts")


rows = []
for p in sys.argv[2:]:
    for r in json.load(open(p, encoding="utf-8")):
        n = norm(r)
        n["fmt"] = "shorts" if n["fmt"] in ("short", "shorts") else "long"
        rows.append(n)

groups = {}
for r in rows:
    groups.setdefault((r["ch"], r["fmt"]), []).append(r)

for (ch, fmt), items in sorted(groups.items()):
    d = os.path.join(out, ch, fmt)
    os.makedirs(d, exist_ok=True)
    idx = [f"# {CH[ch]} / {fmt}: reference library\n",
           f"n = {len(items)} analysed video(s). Provisional: read as observations, not statistics.\n",
           "| id | source channel | views | analysed s | shots (rea-video) | shots (PySceneDetect) | avg shot s | contact sheet reviewed |",
           "|---|---|---|---|---|---|---|---|"]
    for r in items:
        v = VISUAL.get(r["id"])
        rec = {
            "id": r["id"], "channel": ch, "format": fmt,
            "source": {"url": r["url"], "title": clean(r["title"]), "channel": r["src_channel"], "views_at_fetch": r["views"], "upload_date": r["date"]},
            "analysed_clip_s": r["clip_s"], "analysed_scope": r["scope"] or ("full video" if r["whole"] else "excerpt only (first round)"), "full_duration_s": r["full_dur"], "pyscenedetect_avg_shot_s_whole_video": r["psd_asl"], "resolution": r["res"],
            "measured": {"shots_rea_video": r["rea"], "shots_pyscenedetect_whole_frame": r["psd"], "avg_shot_s": r["asl"], "first_cut_s": r["first_cut"],
                         "voice_ratio": r["voice"], "music_present": r["music"], "sfx_candidates_per_min": r["sfx"], "rms_dbfs": r["rms"], "peak_dbfs": r["peak"],
                         "asr_words": r["words"], "asr_wpm": r["wpm"], "first_speech_s": r["first"]},
            "visual_review": v or {"status": "contact sheet not yet reviewed"},
            "not_recorded": "rea-video production-method labels (AI video / 3D render / code render) are not stored: unverified pixel guesses.",
            "tools": "rea-video decompose (no OCR, no VLM) + asr, PySceneDetect detect-content",
            "evidence_location": "private, not in Git (media and frames stay on the analysis machine)",
        }
        json.dump(rec, open(os.path.join(d, r["id"] + ".json"), "w", encoding="utf-8"), indent=1)
        idx.append(f"| {r['id']} | {r['src_channel']} | {(r['views'] or 0):,} | {r['clip_s']:.0f} | {r['rea']} | {r['psd']} | {r['asl']} | {'yes' if v else 'no'} |")
    asl = [r["asl"] for r in items]
    idx += ["", "## Medians (provisional)", "",
            f"- Average shot length: {med(asl)} s (range {min(asl)} to {max(asl)})",
            f"- Speech rate from ASR: {med([r['wpm'] for r in items])} words per minute (approximate).",
            f"- First speech at: {med([r['first'] for r in items])} s", "",
            "The two shot detectors disagree on most clips and neither has ground truth.", ""]
    open(os.path.join(d, "INDEX.md"), "w", encoding="utf-8").write("\n".join(idx))
print("ok", {f"{a}/{b}": len(v) for (a, b), v in groups.items()})
