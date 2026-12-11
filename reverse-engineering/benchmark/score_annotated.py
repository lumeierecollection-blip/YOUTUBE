#!/usr/bin/env python3
"""Score detector boundaries against an eye-annotated list with a tolerance (greedy one-to-one match). Reuses score_shots adapters.
usage: score_annotated.py <truth.json> name=adapter:path ..."""
import json, sys, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).parent)); from score_shots import ADAPTERS
T = json.load(open(sys.argv[1])); tol = T["tolerance_s"]; truth = T["scene_boundaries_s"]; res = {}
for spec in sys.argv[2:]:
    n, rest = spec.split("=", 1); ad, p = rest.split(":", 1); found = ADAPTERS[ad](p); used = set(); errs = []
    for t in truth:
        c = min(((abs(f - t), i) for i, f in enumerate(found) if i not in used), default=None)
        if c and c[0] <= tol: used.add(c[1]); errs.append(c[0])
    tp = len(errs); res[n] = {"reported": len(found), "matched": f"{tp}/{len(truth)}", "recall": round(tp / len(truth), 3), "precision": round(tp / len(found), 3) if found else 0.0, "mae_s": round(sum(errs) / len(errs), 3) if errs else None, "unmatched_detections_s": [round(f, 2) for i, f in enumerate(found) if i not in used]}
print(json.dumps(res, indent=1))
