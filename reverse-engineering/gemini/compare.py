#!/usr/bin/env python3
"""Ours-vs-reference comparison from the Gemini reports (same prompt, same model family for both sides).

usage: compare.py <gemini-analysis dir> <out dir> [retention.json]
Writes <out>/COMPARE-<channel>.md and <out>/compare.json.

Every number is computed from the report JSON; nothing is typed in by hand. The reports are an AI's description of
the video and audio, not a person watching: see EVIDENCE-REGISTER.md. Cut rates here are "described visual changes
per analysed minute", which is a floor (the model merges fast cuts), not a measured cut rate.
"""
import json, sys, pathlib, re, statistics as st

NONE = re.compile(r"^\s*(none|no|n/a|not observed|not analysed|-)?\s*\.?\s*$", re.I)

def present(x):
    return bool(x) and not NONE.match(str(x)) and not str(x).lower().startswith(("none", "no sound", "no music", "no sfx", "no sound effect", "no audible"))

def metrics(r):
    a = r.get("analysis") or {}
    vt, at = a.get("visual_timeline") or [], a.get("audio_timeline") or []
    # seconds analysed: the recorded windows, else the whole video (older reports carry no window record, so use the timeline's end)
    span = sum(b - x for x, b in (r.get("analysed_windows") or [])) or r.get("duration_seconds") or max([e.get("t_end") or 0 for e in vt] + [1])
    def share(key, pred):
        tot = sum(max(0, (e.get("t_end") or 0) - (e.get("t_start") or 0)) for e in vt) or 1
        return round(100 * sum(max(0, (e.get("t_end") or 0) - (e.get("t_start") or 0)) for e in vt if pred(str(e.get(key, "")).lower())) / tot)
    def ashare(pred):
        tot = sum(max(0, (e.get("t_end") or 0) - (e.get("t_start") or 0)) for e in at) or 1
        return round(100 * sum(max(0, (e.get("t_end") or 0) - (e.get("t_start") or 0)) for e in at if pred(e)) / tot)
    lens = [max(0.1, (e.get("t_end") or 0) - (e.get("t_start") or 0)) for e in vt]
    first30 = [e for e in vt if (e.get("t_start") or 0) < 30]
    op = a.get("opening") or {}; en = a.get("ending") or {}
    return {
        "video_id": r["video_id"], "role": r.get("role", "reference"), "ref": r.get("reference_channel"), "duration_s": r.get("duration_seconds"),
        "analysed_s": round(span), "changes_per_min": round(len(vt) / (span / 60), 1), "median_shot_s": round(st.median(lens), 1) if lens else None,
        "changes_first_30s": len(first30),
        "footage_pct": share("asset_type", lambda s: s in ("footage", "screen_recording", "talking_head")),
        "photo_pct": share("asset_type", lambda s: "photo" in s),
        "map_pct": share("asset_type", lambda s: s == "map"),
        "chart_diagram_pct": share("asset_type", lambda s: s in ("chart", "diagram")),
        "document_pct": share("asset_type", lambda s: s == "document"),
        "text_card_pct": share("asset_type", lambda s: s == "text_card"),
        "animation_pct": share("asset_type", lambda s: s == "animation"),
        "static_pct": share("motion", lambda s: s == "static"),
        "music_claimed_pct": ashare(lambda e: present(e.get("music"))),
        "sfx_claimed_pct": ashare(lambda e: present(e.get("sound_effects"))),
        "first_visual": (op.get("first_visual") or {}).get("observed"),
        "first_line": (op.get("first_spoken_line") or {}).get("quote"),
        "hook": (op.get("hook_mechanism") or {}).get("observed"),
        "promise": (op.get("promise_to_viewer") or {}).get("interpretation"),
        "final_line": (en.get("final_spoken_line") or {}).get("quote"),
        "cta": (en.get("cta") or {}).get("observed") if isinstance(en.get("cta"), dict) else en.get("cta"),
        "stages": [s.get("stage") for s in a.get("story_structure") or []],
        "sfx_examples": [f'{e.get("t_start")}s: {e.get("sound_effects")}' for e in at if present(e.get("sound_effects"))][:6],
        "music_examples": list(dict.fromkeys(str(e.get("music")) for e in at if present(e.get("music"))))[:3],
    }

COLS = ["changes_per_min", "median_shot_s", "changes_first_30s", "footage_pct", "photo_pct", "map_pct", "chart_diagram_pct", "document_pct", "text_card_pct", "animation_pct", "static_pct", "music_claimed_pct", "sfx_claimed_pct"]

def main():
    src, out = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True)
    ret = {}
    if len(sys.argv) > 3:
        for c in json.load(open(sys.argv[3], encoding="utf-8"))["reports"]:
            for v in c.get("videos") or []: ret[v["id"]] = v
    rows = []
    for p in sorted((src / "report").glob("*.json")):
        if p.name.endswith(".validation.json"): continue
        r = json.loads(p.read_text(encoding="utf-8"))
        if r.get("status") != "OK": continue
        val = src / "report" / (p.stem + ".validation.json")
        m = metrics(r); m["channel"] = r.get("channel_key"); m["gate"] = json.loads(val.read_text(encoding="utf-8")).get("result") if val.exists() else "UNVALIDATED"
        v = ret.get(m["video_id"])
        if v: m.update(title=v.get("title"), views=v.get("views"), avg_viewed_pct=v.get("average_view_percentage"), at_30s=None)
        rows.append(m)
    (out / "compare.json").write_text(json.dumps(rows, indent=1))
    for ch in sorted({r["channel"] for r in rows}):
        R = [r for r in rows if r["channel"] == ch]; ours = [r for r in R if r["role"] == "ours"]; refs = [r for r in R if r["role"] != "ours"]
        L = [f"# {ch}: our published videos vs references (Gemini video+audio analysis)", "",
             "**AUDIO CLAIMS ARE NOT EVIDENCE.** audio-truth run 49150518891 measured our uploaded Llívia Short at 14 silent gaps (16% of runtime under -45 dB) and Büsingen at 10, while Gemini described a continuous synth bed and whooshes on both; their render records hold no music or sfx manifest. `music_claimed_pct` and `sfx_claimed_pct` are what the model said, kept only to show the failure. Use measured audio (reverse-engineering/audio-truth, docs/moon-study/SOUND-AND-MOTION-REPORT.md, VIDEO-RECORDS AUDIO-MEASURED) instead.", "", "Label: AI VIDEO+AUDIO ANALYSIS, not a person watching or listening. Same prompt for both sides. `changes_per_min` counts the visual changes the model described per analysed minute: a floor, not a measured cut rate. Shares are % of described screen time (visual) or audio-timeline time (music, SFX).", "",
             "## Medians", "", "| metric | ours (n=%d) | references (n=%d) |" % (len(ours), len(refs)), "|---|---|---|"]
        med = lambda xs, k: (round(st.median([x[k] for x in xs if x[k] is not None]), 1) if [x for x in xs if x[k] is not None] else "-")
        for k in COLS: L.append(f"| {k} | {med(ours, k)} | {med(refs, k)} |")
        L += ["", "## Per video", "", "| role | video | gate | " + " | ".join(COLS) + " |", "|" + "---|" * (len(COLS) + 3)]
        for r in sorted(R, key=lambda x: x["role"]):
            L.append(f"| {r['role']} | [{r['video_id']}](https://youtu.be/{r['video_id']}) {(r.get('title') or r.get('ref') or '')[:40]} | {r['gate']} | " + " | ".join(str(r[k]) for k in COLS) + " |")
        L += ["", "## Openings (first visual, first line, hook) and endings", ""]
        for r in sorted(R, key=lambda x: x["role"]):
            L += [f"### {r['role']}: {r['video_id']} {(r.get('title') or r.get('ref') or '')}", f"- First visual: {r['first_visual']}", f"- First line: \"{r['first_line']}\"",
                  f"- Hook: {r['hook']}", f"- Promise: {r['promise']}", f"- Final line: \"{r['final_line']}\"", f"- CTA: {r['cta']}", f"- Story stages: {', '.join(map(str, r['stages']))}",
                  f"- Music: {'; '.join(r['music_examples']) or 'none described'}", f"- SFX examples: {'; '.join(r['sfx_examples']) or 'none described'}", ""]
        (out / f"COMPARE-{ch}.md").write_text("\n".join(L), encoding="utf-8")
    print(f"{len(rows)} reports compared")

if __name__ == "__main__": main()
