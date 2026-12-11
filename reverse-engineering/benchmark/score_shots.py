#!/usr/bin/env python3
"""Score a tool's shot boundaries against constructed ground truth.

Adapters below only READ each upstream tool's own output file; no detection happens here.
Usage: score_shots.py <truth.json> <name>=<adapter>:<path> [...]
Adapters: pyscenedetect_csv, sharingan_cuts, scanner_scenes, teardown_manifest, reav_changes
"""
import csv, json, sys

HARD_TOL = 0.10      # seconds; a hard cut must be reported within this of truth
GRAD_PAD = 0.30      # a gradual transition counts if a boundary falls inside its window +/- this

def a_pyscenedetect_csv(p):
    rows = list(csv.reader(open(p)))
    return [float(r[3]) for r in rows[2:] if float(r[3]) > 0.001]
def a_sharingan_cuts(p):
    return [c["time_s"] for c in json.load(open(p))["cuts"]]
def a_scanner_scenes(p):
    return [s["start"] for s in json.load(open(p)) if s["start"] > 0.001]
def a_teardown_manifest(p):
    return [s["start"] for s in json.load(open(p))["scenes"] if s["start"] > 0.001]
def a_reav_changes(p):
    # only events the tool itself labels as shot boundaries (kind == "shot"); 'element'/'text' events are not shots
    return [e["t"] for e in json.load(open(p))["events"] if e.get("kind") == "shot"]
ADAPTERS = {k[2:]: v for k, v in globals().items() if k.startswith("a_")}

def score(truth, found):
    hard = truth["hard_cuts_s"]
    grads = truth["dissolves_s"] + truth["fades_through_black_s"]
    used = set()
    hits, errs = 0, []
    for t in hard:
        best = min(((abs(f - t), i) for i, f in enumerate(found) if i not in used), default=None)
        if best and best[0] <= HARD_TOL:
            hits += 1; errs.append(best[0]); used.add(best[1])
    ghits = 0
    for a, b in grads:
        for i, f in enumerate(found):
            if i not in used and a - GRAD_PAD <= f <= b + GRAD_PAD:
                ghits += 1; used.add(i); break
    extra = [f for i, f in enumerate(found) if i not in used]
    n_truth = len(hard) + len(grads)
    tp = hits + ghits
    return {
        "reported": len(found), "hard_found": f"{hits}/{len(hard)}", "gradual_found": f"{ghits}/{len(grads)}",
        "recall": round(tp / n_truth, 3), "precision": round(tp / len(found), 3) if found else 0.0,
        "hard_mae_s": round(sum(errs) / len(errs), 4) if errs else None,
        "false_positives_s": [round(x, 3) for x in extra],
    }

if __name__ == "__main__":
    truth = json.load(open(sys.argv[1]))
    out = {}
    for spec in sys.argv[2:]:
        name, rest = spec.split("=", 1); ad, path = rest.split(":", 1)
        out[name] = score(truth, ADAPTERS[ad](path))
    print(json.dumps(out, indent=2))
