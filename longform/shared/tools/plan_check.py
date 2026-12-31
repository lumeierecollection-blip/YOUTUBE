#!/usr/bin/env python3
"""Visual acceptance BEFORE rendering: a scene plan that is mostly cards and text does not render.
    python plan_check.py scenes.json      exit 1 on any failure
scenes.json = {"scenes":[{"narration","purpose","subject","asset_type","assets":[{"ref","source_url","licence"}],"composition",
               "camera":{"start","move"},"integration","sfx":[],"transition","seconds"}]}"""
import json, sys
REAL = {"footage", "speaker_clip", "news", "archival", "document", "interface", "scientific_imagery", "map"}
MADE = {"motion_graphic", "3d", "ai_image"}
NEED = ("narration", "purpose", "subject", "asset_type", "composition", "camera", "integration", "transition", "seconds")

def check(plan):
    S, bad = plan["scenes"], []
    total = sum(s.get("seconds", 0) for s in S) or 1
    for i, s in enumerate(S):
        miss = [k for k in NEED if not s.get(k)]
        if miss: bad.append(f"scene {i}: missing {', '.join(miss)}")
        if s.get("asset_type") not in REAL | MADE: bad.append(f"scene {i}: unknown asset_type {s.get('asset_type')}")
        cam = s.get("camera") or {}
        if not (cam.get("start") and cam.get("move")): bad.append(f"scene {i}: camera needs start and move ('static' is a valid move)")
        if s.get("asset_type") in REAL | {"ai_image"} and not all(a.get("source_url") and a.get("licence") for a in s.get("assets") or [{}]):
            bad.append(f"scene {i}: real or generated material without source_url and licence")
    sec = lambda f: sum(s.get("seconds", 0) for s in S if f(s))
    real = sec(lambda s: s.get("asset_type") in REAL) / total
    moving = sec(lambda s: s.get("asset_type") in {"footage", "speaker_clip", "news"}) / total
    flat = sec(lambda s: s.get("asset_type") == "motion_graphic") / total
    if real < plan.get("min_real", 0.6): bad.append(f"real material {real:.0%} of runtime (minimum {plan.get('min_real', 0.6):.0%})")
    if flat > plan.get("max_graphic", 0.3): bad.append(f"standalone graphics {flat:.0%} of runtime (maximum {plan.get('max_graphic', 0.3):.0%})")
    if moving < plan.get("min_moving", 0.2): bad.append(f"moving footage {moving:.0%} of runtime (minimum {plan.get('min_moving', 0.2):.0%})")
    for i in range(2, len(S)):
        if S[i].get("composition") == S[i - 1].get("composition") == S[i - 2].get("composition"): bad.append(f"scenes {i-2}-{i}: same composition three times running")
    return bad, {"real": round(real, 2), "moving": round(moving, 2), "graphics": round(flat, 2)}

if __name__ == "__main__":
    bad, share = check(json.load(open(sys.argv[1], encoding="utf-8")))
    print(json.dumps({"pass": not bad, "shares": share, "failures": bad}, indent=1))
    sys.exit(1 if bad else 0)
