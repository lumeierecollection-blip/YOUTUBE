#!/usr/bin/env python3
"""Aggregate every item verdict + YouTube metadata into: acquisition matrix, channel profiles, comparative report, final report. Reads only what jobs produced; nothing is inferred.
usage: aggregate.py <manifest> <items_dir (item-<id>/ subdirs)> <youtube_meta_dir> <outdir>"""
import collections, html, json, os, pathlib, statistics, sys
man, items, ytd, out = json.load(open(sys.argv[1])), pathlib.Path(sys.argv[2]), pathlib.Path(sys.argv[3]), pathlib.Path(sys.argv[4]); out.mkdir(parents=True, exist_ok=True)
def jl(p):
    try: return json.load(open(p))
    except Exception: return None
SEL = set(json.loads(os.environ.get("SELECTED_IDS") or "null") or [m["id"] for m in man["media"]])
rows, profiles = [], collections.defaultdict(list)
for m in man["media"]:
    d = items / f"item-{m['id']}"; acq = jl(d / "acquisition.json"); v = jl(d / "qa.json"); rep = jl(d / "report" / "report.json") or jl(d / "report.json")
    st = {"id": m["id"], "role": m["role"], "channel_key": m.get("channel_key"), "channel_name": m.get("channel_name"), "source": m["source"].get("path") or m["source"].get("url") or m["source"].get("identifier"),
          "acquisition": (acq or {}).get("status", "NOT_RUN"), "reason": (acq or {}).get("reason", "no item artifact"), "verdict": (v or {}).get("verdict", "NOT_RUN"), "stages": (v or {}).get("stage_statuses", {})}
    if m["id"] not in SEL: st.update(acquisition="NOT_SELECTED", verdict="NOT_SELECTED", reason="not in this run's selection (max_items/channel/roles/ids filter)")
    rows.append(st)
    if rep and st["acquisition"] == "PASS": profiles[m.get("channel_key") or "unassigned"].append({"id": m["id"], "role": m["role"], **{k: x for k, x in rep["numbers"].items() if k != "palette_teardown"}, "duration_s": rep["facts"].get("duration_s")})
yt = jl(ytd / "youtube-metadata.json") or []; ytm = {r["video_id"]: r for r in yt}
for r in man["youtube_references"]:
    y = ytm.get(r["video_id"]); rows.append({"id": r["id"], "role": "youtube-reference", "channel_key": r["channel_key"], "channel_name": r.get("reference_channel"), "source": r["url"], "acquisition": "BLOCKED", "reason": r["reason"],
        "metadata": y["overall_metadata_status"] if y else "NOT_RUN", "verdict": "BLOCKED", "stages": {"audiovisual_stages": "BLOCKED", "metadata_thumbnail_seo": y["overall_metadata_status"] if y else "NOT_RUN"}})
for x in man["excluded"]: rows.append({"id": x["pattern"], "role": "excluded", "acquisition": "NOT_APPLICABLE", "reason": x["reason"], "verdict": "NOT_APPLICABLE", "files": x["files"]})
cnt = collections.Counter((r["role"], r["verdict"]) for r in rows)
json.dump({"rows": rows, "counts": {f"{a}/{b}": n for (a, b), n in sorted(cnt.items())}}, open(out / "acquisition-matrix.json", "w"), indent=1)
col = {"PASS": "#2a7", "PARTIAL": "#c80", "BLOCKED": "#68a", "FAIL": "#c33", "NOT_APPLICABLE": "#888", "NOT_RUN": "#c33", "NOT_SELECTED": "#aaa"}
T = lambda r: f"<tr><td>{html.escape(str(r['id']))[:50]}<td>{r['role']}<td>{r.get('channel_key') or ''}<td style='color:{col.get(r['acquisition'],'#000')}'>{r['acquisition']}<td style='color:{col.get(r['verdict'],'#000')}'><b>{r['verdict']}</b><td>{html.escape(str(r['reason']))[:160]}</tr>"
(out / "acquisition-matrix.html").write_text("<!doctype html><meta charset=utf-8><body style='font:13px sans-serif'><h1>Reference acquisition matrix</h1><table border=1 cellpadding=3><tr><th>id<th>role<th>channel<th>acquisition<th>verdict<th>reason</tr>" + "".join(T(r) for r in rows) + "</table>")
md = ["# Reference acquisition matrix", "", "| id | role | channel | acquisition | verdict | reason |", "|---|---|---|---|---|---|"] + [f"| {str(r['id'])[:44]} | {r['role']} | {r.get('channel_key') or ''} | {r['acquisition']} | **{r['verdict']}** | {str(r['reason'])[:110]} |" for r in rows]
(out / "acquisition-matrix.md").write_text("\n".join(md) + "\n")
# channel profiles: only from items whose media was really acquired and analysed
prof = {}
for ch, L in profiles.items():
    num = lambda k: [x[k] for x in L if isinstance(x.get(k), (int, float))]
    med = lambda k: round(statistics.median(num(k)), 2) if num(k) else None
    prof[ch] = {"items_analysed": len(L), "roles": sorted({x["role"] for x in L}), "median_cuts_per_min_pyscenedetect": med("cuts_per_min_pyscenedetect"), "median_cuts_per_min_teardown": med("cuts_per_min_teardown"), "median_cuts_per_min_roi": med("cuts_per_min_roi"), "median_wpm": med("wpm"), "median_tempo_bpm": med("tempo_bpm"), "median_ocr_text_share": med("ocr_text_share"),
                "total_duration_s": round(sum(num("duration_s")), 1), "per_item": L, "basis": "audiovisual measurements of media that was actually acquired; YouTube references contribute metadata only, never audiovisual numbers"}
comp = {}
for ch, p in prof.items():
    ref = [x for x in p["per_item"] if x["role"] == "owner-reference"]; own = [x for x in p["per_item"] if x["role"] == "own-render"]
    if ref and own:
        g = lambda L, k: round(statistics.median([x[k] for x in L if isinstance(x.get(k), (int, float))]), 2) if any(isinstance(x.get(k), (int, float)) for x in L) else None
        comp[ch] = {k: {"reference": g(ref, k), "own_render": g(own, k)} for k in ("cuts_per_min_pyscenedetect", "cuts_per_min_roi", "cuts_per_min_teardown", "wpm", "tempo_bpm", "ocr_text_share")}
json.dump(prof, open(out / "channel-profiles.json", "w"), indent=1, default=str); json.dump({"comparisons": comp, "note": "only channels with BOTH an acquired owner reference and an own render appear; others have no valid comparison"}, open(out / "comparative.json", "w"), indent=1)
sc = collections.Counter((k, v) for r in rows if r.get("role") in ("owner-reference", "own-render") for k, v in r.get("stages", {}).items() if v != "PASS")
cm = ["# Channel profiles side by side (NOT like-for-like comparisons)", "", "Medians over items that were really acquired and analysed. Different channels, durations and roles: read as descriptions, not as a score.", "",
      "| channel | items | roles | cuts/min whole-frame | cuts/min ROI | cuts/min teardown | wpm | tempo BPM | OCR text share |", "|---|---|---|---|---|---|---|---|---|"]
for ch, p in sorted(prof.items()): cm.append(f"| {ch} | {p['items_analysed']} | {','.join(p['roles'])} | {p['median_cuts_per_min_pyscenedetect']} | {p['median_cuts_per_min_roi']} | {p['median_cuts_per_min_teardown']} | {p['median_wpm']} | {p['median_tempo_bpm']} | {p['median_ocr_text_share']} |")
cm += ["", f"Channels with BOTH an acquired owner reference and an own render (the only valid like-for-like pairs): {sorted(comp) or 'none'}.", "Reverse-engineer-any-video `compare` is therefore not run: there is no valid pair."]
(out / "comparative.md").write_text("\n".join(cm) + "\n")
ytc = collections.Counter(r.get("metadata") for r in rows if r["role"] == "youtube-reference")
fin = ["# Final run report", "", f"Items by role/verdict: {dict(cnt)}", f"YouTube metadata statuses: {dict(ytc)}", f"Non-PASS stage outcomes (stage, status): {dict(sc)}", f"Channels with audiovisual profiles: {sorted(prof)}", f"Channels with a reference-vs-own comparison: {sorted(comp)}", "",
       "## Genuine limitations", "- No YouTube video/audio was acquired or analysed (no authorised download route exists for them); YouTube rows carry metadata + thumbnail only.",
       "- Metadata, thumbnails and titles are not equivalent to watching a video.", "- Measurements are tool outputs; accuracy was verified only on the synthetic clips and any hand-annotated item listed in BENCHMARK-RESULTS.md.",
       "- Whole-frame shot detectors undercount cuts inside picture-in-picture layouts (observed on data/reference/style.mp4)."]
(out / "final-report.md").write_text("\n".join(fin) + "\n"); print("\n".join(fin)); print(json.dumps({k: {"items": v["items_analysed"], "cuts_min_psd": v["median_cuts_per_min_pyscenedetect"], "cuts_min_td": v["median_cuts_per_min_teardown"], "wpm": v["median_wpm"], "bpm": v["median_tempo_bpm"]} for k, v in prof.items()}))
sys.exit(1 if any(r["verdict"] in ("FAIL", "NOT_RUN") for r in rows) else 0)
