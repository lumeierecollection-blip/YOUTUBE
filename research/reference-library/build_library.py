"""Build per-channel, per-format reference libraries from rea-video/PySceneDetect/ASR metrics.

Usage: python build_library.py METRICS_JSON OUT_DIR
Writes metrics and public source metadata only. No media, frames or transcripts.
"""
import json, os, re, statistics, sys

metrics_path, out = sys.argv[1], sys.argv[2]
rows = json.load(open(metrics_path, encoding="utf-8"))
CH = {"rival-lines": "Rival Lines", "hidden-past": "Hidden Past", "ai-tested": "AI Tested"}


def clean(t):
    return re.sub(r"[^\x20-\x7e]", "", t or "").strip() or "(title has non-ASCII characters)"


def med(xs):
    xs = [x for x in xs if x is not None]
    return round(statistics.median(xs), 2) if xs else None


groups = {}
for r in rows:
    groups.setdefault((r["channel_key"], r["format"]), []).append(r)

for (ch, fmt), items in sorted(groups.items()):
    d = os.path.join(out, ch, fmt)
    os.makedirs(d, exist_ok=True)
    idx = [f"# {CH[ch]} / {fmt}: reference library\n",
           f"n = {len(items)} analysed clip(s). Provisional: too few for statistics, read as observations.\n",
           "| id | source channel | views | clip s | shots (rea-video) | shots (PySceneDetect) | avg shot s |",
           "|---|---|---|---|---|---|---|"]
    for r in items:
        rec = {
            "id": r["local_id"], "channel": ch, "format": fmt,
            "source": {"url": r["source_url"], "title": clean(r["source_title"]), "channel": r["source_channel"],
                       "views_at_fetch": r["source_views"], "duration_s": r["source_duration_s"], "upload_date": r["upload_date"]},
            "analysed_clip_s": r["analysed_clip_s"], "resolution": r["resolution"], "fps": r["fps"],
            "measured": {k: r[k] for k in ("shots_rea_video", "shots_pyscenedetect_whole_frame", "avg_shot_s", "first_cut_s",
                                           "voice_ratio", "music_present", "rms_dbfs", "peak_dbfs", "asr_words", "asr_wpm", "first_speech_s")},
            "unreliable": {"note": "pixel-statistics guess, no VLM; contradicted by contact-sheet checks",
                           "production_mix": r["made_mix_inferred_unreliable"], "caption_cue_count": r["subtitle_text_cues"]},
            "tools": "rea-video decompose + asr, PySceneDetect detect-content",
            "evidence_location": "private, not in Git (media and frames stay on the analysis machine)",
        }
        json.dump(rec, open(os.path.join(d, r["local_id"] + ".json"), "w", encoding="utf-8"), indent=1)
        idx.append(f"| {r['local_id']} | {r['source_channel']} | {r['source_views']:,} | {r['analysed_clip_s']:.0f} | "
                   f"{r['shots_rea_video']} | {r['shots_pyscenedetect_whole_frame']} | {r['avg_shot_s']} |")
    asl = [r["avg_shot_s"] for r in items]
    wpm = [r["asr_wpm"] for r in items]
    fs = [r["first_speech_s"] for r in items]
    idx += ["", "## Medians (provisional)", "",
            f"- Average shot length: {med(asl)} s (range {min(asl)} to {max(asl)})",
            f"- Speech rate from ASR: {med(wpm)} words per minute. ASR is imperfect, so treat as approximate.",
            f"- First speech at: {med(fs)} s", "",
            "Cut counts from the two detectors disagree on most clips. Neither has ground truth. Cuts were checked against a contact sheet on one clip per channel only.", ""]
    open(os.path.join(d, "INDEX.md"), "w", encoding="utf-8").write("\n".join(idx))
print("ok", {f"{a}/{b}": len(v) for (a, b), v in groups.items()})
