"""Score an independent creative review and decide accept / reject.

Usage: creative_review.py REVIEW.json [--format shorts|long] [--report out.json]
Exit 0 accept, 1 reject.

REVIEW.json is written by a reviewer who did not produce the video:
{
  "video_id": "...", "format": "shorts", "reviewer": "name", "producer": "name",
  "technical_gates_passed": true,
  "criteria": {"<id>": {"score": 0-<max>, "evidence": "timestamps / frame notes", "deduction_reason": "..."}},
  "critical_failures": [{"id": "<critical id>", "evidence": "..."}]
}
Rules: total >= 85 and no critical failure and technical gates passed. Every criterion needs
evidence; any deduction needs a reason. Reviewer must differ from producer.
"""
import json, sys

CRITERIA = {  # id: max points
    "hook": 15,
    "story_structure": 15,
    "originality_of_treatment": 10,
    "visual_relevance_to_story": 15,
    "pacing_vs_playbook": 10,
    "audio_voice_and_mix": 10,
    "captions_legibility": 5,
    "factual_accuracy_and_sourcing": 10,
    "channel_fit_and_brand": 5,
    "ending_and_loop": 5,
}
assert sum(CRITERIA.values()) == 100

CRITICAL = {
    "unrelated_or_stock_footage": "Footage does not show the story it accompanies.",
    "uncleared_third_party_media": "Third-party footage, music, script or thumbnail used without a cleared provenance record.",
    "copied_reference": "Footage, script, music or thumbnail copied from a reference video.",
    "factual_error": "A stated fact is wrong or unsupported.",
    "fabricated_evidence": "Invented analytics, quotes, sources or records.",
    "shorts_over_35s": "Short longer than 35 seconds.",
    "long_form_cut_from_shorts_or_reverse": "Long-form made by joining Shorts, or a Short auto-cut from long-form.",
    "audio_unintelligible": "Narration cannot be understood.",
    "text_unreadable_or_clipped": "Key text is clipped, off-screen or unreadable.",
    "sound_visual_mismatch": "Narration and picture contradict each other.",
    "public_upload_without_authorisation": "Upload attempted without explicit owner approval.",
}


def evaluate(rev, fmt=None):
    problems, total = [], 0
    fmt = fmt or rev.get("format")
    if not rev.get("reviewer") or rev.get("reviewer") == rev.get("producer"):
        problems.append("reviewer missing or same as producer: review is not independent")
    for cid, mx in CRITERIA.items():
        c = rev.get("criteria", {}).get(cid)
        if c is None:
            problems.append(f"criterion missing: {cid}")
            continue
        s = c.get("score")
        if not isinstance(s, (int, float)) or s < 0 or s > mx:
            problems.append(f"{cid}: score must be 0..{mx}")
            continue
        if not c.get("evidence"):
            problems.append(f"{cid}: evidence required")
        if s < mx and not c.get("deduction_reason"):
            problems.append(f"{cid}: deduction needs a reason")
        total += s
    crit = []
    for f in rev.get("critical_failures", []):
        if f.get("id") not in CRITICAL:
            problems.append(f"unknown critical id: {f.get('id')}")
        elif not f.get("evidence"):
            problems.append(f"critical failure {f['id']}: evidence required")
        else:
            crit.append(f)
    tech = bool(rev.get("technical_gates_passed"))
    accepted = (not problems) and total >= 85 and not crit and tech
    reasons = list(problems)
    if total < 85:
        reasons.append(f"score {total} below 85")
    if crit:
        reasons.append("critical failure: " + ", ".join(f["id"] for f in crit))
    if not tech:
        reasons.append("technical gates not passed")
    return {"video_id": rev.get("video_id"), "format": fmt, "score": total, "critical_failures": crit,
            "technical_gates_passed": tech, "accepted": accepted, "reject_reasons": reasons}


if __name__ == "__main__":
    args = sys.argv[1:]
    rev = json.load(open(args[0], encoding="utf-8"))
    fmt = args[args.index("--format") + 1] if "--format" in args else None
    res = evaluate(rev, fmt)
    if "--report" in args:
        json.dump(res, open(args[args.index("--report") + 1], "w", encoding="utf-8"), indent=1)
    print(json.dumps(res, indent=1))
    sys.exit(0 if res["accepted"] else 1)
