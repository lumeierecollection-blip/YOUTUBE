#!/usr/bin/env python3
"""Summarise the stored run data/ai-tested/tests/2026-11-29-groq.json (4 Groq chat models x 8 questions x 10 attempts).
Usage: summarise_run.py <path-to-run.json> > stats.json"""
import json, sys, collections
d = json.load(open(sys.argv[1]))
out = {"run_started": d["when"], "attempts_per_question": d["runs"], "models": {}}
for m in d["models"]:
    row = {}
    for q in m["questions"]:
        row[q["id"]] = {"correct": q["correct"], "valid": q["valid"], "truth": q["truth"],
                        "answers": dict(collections.Counter(a["got"] for a in q["answers"]).most_common())}
    out["models"][m["model"]] = row
print(json.dumps(out, indent=1))
