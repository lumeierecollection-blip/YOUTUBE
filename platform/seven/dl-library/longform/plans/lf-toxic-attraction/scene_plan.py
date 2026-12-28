#!/usr/bin/env python3
"""Writes scene-plan.md for DL-LF1 from plan.json + the run's timings.json (so durations, narration and cue times are the rendered ones).
Usage: scene_plan.py plan.json timings.json > scene-plan.md
Per shot: number and duration; narration; what the viewer must understand; main and secondary layers; asset source and rights; composition;
camera start/end, movement and easing; animation events; type and labels; transition; music/SFX/silence; evidence."""
import json, sys, re

UNDERSTAND = [
 "The wait for a reply: delivered, read, nothing; then relief far bigger than the message.",
 "The silence returns: the same person, alone in a dimmer light.",
 "Calm people rarely pull this hard; the uncertain one does (the amber tether appears only when the partner is uncertain).",
 "The central question, asked plainly.",
 "What this film refuses to do: label, diagnose, advise.",
 "The four things research has measured, and that its limits are part of the story.",
 "Chapter 1 begins: anticipation and reward are different events.",
 "CENTREPIECE. A dopamine neuron in monkeys fires to surprise, then to the predicting light, and dips when the predicted juice fails: it codes the error in a prediction, not pleasure.",
 "Wanting (the pull) and liking (the pleasure) are separable; in rats dopamine moves wanting, not liking.",
 "Applied with care: the pull toward a reply is not a measure of how good it will feel.",
 "Chapter 2: uncertainty.",
 "In two monkeys, cue responses scale with probability and a slow rise in the wait peaks at 50/50; that ramp is contested.",
 "One small human study: 'maybe' attracted more than 'likes you', possibly because people thought about the men more.",
 "The proposed mechanism, shown as a loop and labelled as the researchers' explanation.",
 "Chapter 3: unpredictable rewards are the most resistant to extinction (textbook learning science).",
 "The same pattern imagined in warmth and coldness: a hypothesis, built on solid learning science.",
 "Direct but limited evidence: Dutton & Painter's interviews; intermittency and power shifts predicted attachment after leaving; cannot show cause.",
 "Chapter 4: old patterns.",
 "Attachment varies along two dimensions, not boxes; anxiety has been shown to decrease over time.",
 "Familiarity with uncertainty could make an unpredictable partner feel recognisable: labelled an interpretation.",
 "Self-verification: people with negative self-views were more committed to spouses who saw them that way (one study).",
 "Chapter 5: arousal signs and the idea that arousal gets its meaning from context.",
 "A pooled analysis: arousal tended to raise attraction, more when its source was ambiguous.",
 "Back to the phone: the racing heart of waiting can be hard to tell apart from desire.",
 "Chapter 6: rejection activated reward, craving and emotion-regulation regions in 15 people.",
 "The careful reading: shared regions with wanting; not 'love is a drug'.",
 "Chapter 7: what research cannot tell us.",
 "Nobody is labelled: unpredictable is not automatically harmful, calm not automatically right.",
 "The four threads, gathered.",
 "No verdict on the viewer; the figure small in a fading light; sources in the description.",
]
EVID = {0: "-", 1: "-", 2: "-", 3: "-", 4: "EDITORIAL s3", 5: "-", 6: "-", 7: "S1", 8: "S4", 9: "S4 (extrapolation, hypothesis)", 10: "-", 11: "S2, S3",
        12: "S5", 13: "S5", 14: "S6", 15: "S6, S7 (hypothesis)", 16: "S7", 17: "-", 18: "S8", 19: "interpretation", 20: "S9", 21: "S12", 22: "S10",
        23: "S10 (extrapolation)", 24: "S11", 25: "S11, EDITORIAL brain language", 26: "S1-S11 (limits)", 27: "EDITORIAL s3", 28: "-", 29: "-"}
SCENE_DESC = {"closeup": "close-up: the target holds a phone at chest height in a hard top light; the screen is the one emissive thing",
  "spotlight": "one figure alone in a hard top light, warm plaster wall, dark floor", "pair": "two people in one hard top light; distance, turning away, amber tether",
  "endcard": "the figure small in a fading light", "none": "no stage: dark widened room only, evidence panel fills the frame"}
MUSIC = {"piano": "sparse melancholic piano (D minor), strings enter after 8 s", "pad": "warm pad, very sparse piano", "pulse": "soft steady low piano pulse over pad and slow strings (anticipation bed)",
  "irregular": "the pulse with unpredictable gaps (intermittency) over pad", "strings": "slow strings, cello, pad, piano", "close": "piano and strings resolving to F major"}

def fmt(v):
    if isinstance(v, (int, float)): return f"{v:g}"
    if isinstance(v, list) and v and all(isinstance(p, list) for p in v): return " -> ".join(f"{p[1]:g} @ {p[0]}" + (f" ({p[2]})" if len(p) > 2 else " (io)") for p in v)
    if isinstance(v, dict) and "win" in v: return f"{v.get('range', [0, 1])[0]:g} -> {v.get('range', [0, 1])[1]:g} from {v['win'][0]} over {v['win'][1]} ({v.get('ease', 'lin')})"
    return json.dumps(v)

def main(plan_path, tim_path):
    P, T = json.load(open(plan_path)), json.load(open(tim_path))
    chs = {c["id"]: c for c in T["chapters"]}; words = T["words"]; dur = T["dur"]
    shots = []
    for c in P["chapters"]:
        for k, s in enumerate(c["shots"]): shots.append((c, k, s))
    # shot starts from the engine's own resolution, if present beside the timings
    try: res = json.load(open(tim_path.replace("timings.json", "plan-resolved.json")))["shots"]
    except Exception: res = None
    out = [f"# DL-LF1 scene plan (issue #64): {len(shots)} shots, {len(P['chapters'])} chapters, {dur/60:.2f} min",
           "", "Generated by `scene_plan.py` from `plan.json` and the run's `timings.json`. Frame 1920x1080, 30 fps, drawings on twos. All drawings are",
           "original code drawings from the approved DL library (`scenes.mjs`, `figure.mjs`, MIT Claude Animation Skill route); no stock footage, no photos,",
           "no likeness of real people. Phone photos and profile tiles are generic halftone portraits generated in code. Camera values: stage scale `s`,",
           "portrait point `cx, cy` filmed, screen position `sx`; `uicam` = push/track over evidence layers. Moves are eased (io) and land before text is read.", ""]
    for i, (c, k, s) in enumerate(shots):
        st = res[i]["start"] if res else None; en = res[i]["end"] if res else None
        nar = " ".join(w["text"] for w in words if w["ch"] == c["id"] and (st is None or (st - .05 <= w["start"] < en - .05)))
        cam = s.get("cam", {}); ui = s.get("ui", [])
        types = [L for L in ui if L["layer"] in ("text", "chapter", "card", "source")]
        labels = "; ".join((L.get("title") or L.get("text") or "") + (" [" + ", ".join(x for x in [L.get("tier"), L.get("tier2")] if x) + "]" if L.get("tier") else "") for L in types) or "none"
        main_layer = s.get("scene", "none"); sec = ", ".join(L["layer"] + (":" + L["L"]["layer"] if L["layer"] == "portrait" else "") for L in ui if L["layer"] not in ("source",)) or "-"
        events = []
        for key, val in (s.get("params") or {}).items():
            if isinstance(val, (list, dict)) and key not in ("phone",): events.append(f"{key}: {fmt(val)}")
        ph = (s.get("params") or {}).get("phone")
        if ph:
            for m in ph.get("messages", []): events.append(f"bubble '{m['text']}' ({m['side']}) {fmt(m.get('show', 1))}")
            if "typing" in ph: events.append(f"typing {fmt(ph['typing'])}")
            if "tiles" in ph: events.append(f"profile tiles {fmt(ph['tiles'].get('show', 1))}")
            if "photo" in ph: events.append(f"halftone photo {fmt(ph['photo'].get('show', 1))}")
        for L in ui:
            for key in ("draw", "highlight", "contested", "dopamine", "boxes", "field", "drift", "bpm"):
                if key in L: events.append(f"{L['layer']}.{key}: {fmt(L[key])}")
            for r in L.get("rows", []) if isinstance(L.get("rows"), list) else []:
                if isinstance(r, dict) and "show" in r and isinstance(r["show"], dict): events.append(f"{L['layer']} row '{(r.get('title') or r.get('text'))[:48]}' {fmt(r['show'])}")
        tr = s.get("trans", {"type": "cut"})
        out += [f"## {i+1:02d}. {c['id']} {c['title']} / {main_layer}" + (f"  ({st:.1f}-{en:.1f} s, {en-st:.1f} s)" if st is not None else ""),
                f"- **Narration:** {nar or '(silence / music)'}",
                f"- **Viewer must understand:** {UNDERSTAND[i] if i < len(UNDERSTAND) else '-'}",
                f"- **Main layer:** {SCENE_DESC.get(main_layer, main_layer)}. **Secondary:** {sec}",
                f"- **Assets and rights:** original code drawings (DL library, MIT route); type DejaVu (free licence); no external assets",
                f"- **Composition:** " + ("stage centred" if cam.get("sx", 960) == 960 else f"stage at x={fmt(cam.get('sx'))}, evidence or title opposite") + "; text inside 96 px title-safe margins",
                f"- **Camera:** s {fmt(cam.get('s', .9))}; cx {fmt(cam.get('cx', 540))}; cy {fmt(cam.get('cy', 1120))}; sx {fmt(cam.get('sx', 960))}" + (f"; uicam s {fmt(s['uicam'].get('s', 1))}, fy {fmt(s['uicam'].get('fy', 540))}" if s.get("uicam") else ""),
                f"- **Animation events:** " + ("; ".join(events) if events else "scene defaults (breathing, light motes, drawings on twos)"),
                f"- **Type and labels:** {labels}",
                f"- **Transition in:** {tr['type']}" + (f" {tr.get('dur', .6)} s" if tr['type'] != 'cut' else ""),
                f"- **Music / SFX:** {MUSIC.get(P.get('music', {}).get(c['id'], 'piano'))}; no SFX (deliberate: voice and score only)",
                f"- **Evidence:** {EVID.get(i, '-')} (see evidence.md)", ""]
    print("\n".join(out))

if __name__ == "__main__": main(*sys.argv[1:3])
