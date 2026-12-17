#!/usr/bin/env python3
"""Score a side-by-side comparison review (schemas/blueprint/comparison-review.schema.json).

Usage: comparison_review.py REVIEW.json [--report verdict.json]

Accept needs all of: technical gates passed, no critical failure, no critical difference,
weighted score >= 85, hook / visual_sequence / clip_relevance each >= 70,
reviewer different from producer, reviewer_independent not false, human_audio_approved true. Revision 2 that fails is parked.
Technical gates alone never accept a video.
"""
import json, sys

WEIGHTS = {"script_structure": 15, "hook": 15, "storytelling": 10, "visual_sequence": 15, "clip_relevance": 15,
           "editing_rhythm": 10, "motion": 5, "audio": 5, "thumbnail": 5, "overall_similarity": 5}
FLOORS = {"hook": 70, "visual_sequence": 70, "clip_relevance": 70}
THRESHOLD = 85


def judge(r):
    reasons = []
    total = sum(WEIGHTS.values())
    score = round(sum(r["scores"][k] * w for k, w in WEIGHTS.items()) / total, 1)
    if r["reviewer"].strip().lower() == r["producer"].strip().lower():
        reasons.append("reviewer is the producer")
    if r.get("reviewer_independent") is False:
        reasons.append("reviewer not independent of the producer (same agent)")
    if r.get("human_audio_approved") is not True:
        reasons.append("no human audio approval")
    if not r.get("technical_gates_passed"):
        reasons.append("technical gates not passed")
    if r.get("critical_failures"):
        reasons.append("critical failures: " + ", ".join(r["critical_failures"]))
    crit = [d for d in r["differences"] if d["severity"] == "critical"]
    if crit:
        reasons.append(f"{len(crit)} critical differences")
    for k, f in FLOORS.items():
        if r["scores"][k] < f:
            reasons.append(f"{k} {r['scores'][k]} below floor {f}")
    if score < THRESHOLD:
        reasons.append(f"score {score} below {THRESHOLD}")
    accept = not reasons
    if accept:
        verdict = "accept"
    elif r["revision"] >= 2:
        verdict = "park"
    else:
        verdict = "revise"
    by_route = {}
    for d in r["differences"]:
        by_route.setdefault(d["route_to"], []).append({"severity": d["severity"], "new_t_s": d["new_t_s"], "correction": d["correction"]})
    return {"video_id": r["video_id"], "reference_id": r["reference_id"], "revision": r["revision"], "weighted_score": score,
            "verdict": verdict, "reviewer_verdict_claimed": r["verdict"], "reasons": reasons, "corrections_by_route": by_route}


def main():
    r = json.load(open(sys.argv[1], encoding="utf-8"))
    v = judge(r)
    if v["verdict"] != r["verdict"]:
        v["note"] = f"reviewer wrote '{r['verdict']}', rules give '{v['verdict']}'. Rules win."
    if "--report" in sys.argv:
        open(sys.argv[sys.argv.index("--report") + 1], "w", encoding="utf-8").write(json.dumps(v, indent=1))
    print(json.dumps(v, indent=1))
    sys.exit(0 if v["verdict"] == "accept" else 1)


if __name__ == "__main__":
    main()
