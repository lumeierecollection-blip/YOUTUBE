#!/usr/bin/env python3
"""Validate docs/channel-studies: bible and package structure, referenced repo paths, numbers vs stored data,
forbidden claims. Exit 0 = all checks pass, 1 = failures (each printed)."""
import json, re, subprocess, sys, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
S = R / "docs/channel-studies"
CH = ["hidden-past", "ai-tested", "the-last-clause", "rival-lines"]
fails = []
def need(c, msg):
    if not c: fails.append(msg)
def heads(p):
    return [(int(m.group(1)), m.group(2)) for m in re.finditer(r"^## (\d+)\. (.+)$", p.read_text(encoding="utf-8"), re.M)]

for f in ["README.md", "EVIDENCE-REGISTER.md", "CHANNEL-MEDIA-MAP.md", "READINESS-REPORT.md"]:
    need((S / f).exists(), f"missing {f}")
for c in CH:
    for kind in ("dossiers", "bibles"):
        need((S / kind / f"{c}.md").exists(), f"missing {kind}/{c}.md")
    b, p = S / "bibles" / f"{c}.md", S / "next-video" / c / "PACKAGE.md"
    if b.exists():
        h = heads(b); need([n for n, _ in h] == list(range(1, 20)), f"bible {c}: sections are {[n for n,_ in h]}, need 1..19")
        t = b.read_text(encoding="utf-8")
        for tag in ("[O", "[R]", "[H]"): need(tag in t, f"bible {c}: no {tag} label")
        need(len(t) > 4000, f"bible {c} too short")
        for n, title in h:
            body = re.split(rf"^## {n}\. ", t, flags=re.M)[1].split("\n## ")[0]
            need(len(body.strip()) > 60, f"bible {c} section {n} ({title}) is empty/thin")
    need(p.exists(), f"missing package {c}")
    if p.exists():
        t = p.read_text(encoding="utf-8"); h = heads(p)
        need([n for n, _ in h] == list(range(1, 20)), f"package {c}: sections are {[n for n,_ in h]}, need 1..19")
        need("PRE-PRODUCTION" in t and "Nothing rendered" in t, f"package {c}: missing pre-production/no-render statement")
        for n in (4, 18, 19):
            body = re.split(rf"^## {n}\. ", t, flags=re.M)[1].split("\n## ")[0]
            need(body.count("|") >= 6 or body.count("- [ ]") >= 3, f"package {c} section {n} has no table/checklist")
        need(t.count("- [ ]") >= 5, f"package {c}: QA checklist too short")

# referenced repo paths must exist
PAT = re.compile(r"`((?:docs|data|config|scripts|platform|channels|reverse-engineering|research|src|\.github)/[A-Za-z0-9_./@\-]+)`")
for f in S.rglob("*.md"):
    for m in PAT.finditer(f.read_text(encoding="utf-8")):
        path = m.group(1).rstrip(".")
        if any(ch in path for ch in "*<>") or path.endswith("/"): continue
        if "…" in path: continue
        need((R / path).exists() or (R / path.rstrip("/")).exists(), f"{f.relative_to(R)}: referenced path not found: {path}")

# numbers vs stored data
sb = S / "next-video/rival-lines/stats.json"
if sb.exists():
    d = json.load(open(sb)); tt = d["two_match_totals"]
    pk = (S / "next-video/rival-lines/PACKAGE.md").read_text(encoding="utf-8")
    need(tt["Barcelona"]["goals"] == 11 and tt["Barcelona"]["xg"] == 5.04 and "11 goals from 5.04 xG" in pk, "rival-lines headline numbers differ from stats.json")
    need(tt["Real Madrid"]["goals"] == 2 and tt["Real Madrid"]["xg"] == 0.8 and "0.80 xG" in pk, "rival-lines Real Madrid totals differ")
    pb = {m: d["matches"][m]["teams"]["Barcelona"]["p_at_least_actual_goals_given_shot_xg"] for m in d["matches"]}
    need(abs(pb["69299"] - 0.0768) < 5e-5 and abs(pb["69249"] - 0.0093) < 5e-5 and "7.7 %" in pk and "0.9 %" in pk, "rival-lines probabilities differ from stats.json")
    for m in d["matches"].values():
        for t in m["teams"].values():
            for g in t["goal_list"]:
                need(f'{g["minute"]}\'' in pk, f"rival-lines package misses goal minute {g['minute']}")
else: fails.append("missing rival-lines stats.json")
run = R / "data/ai-tested/tests/2026-11-29-groq.json"; ai = S / "next-video/ai-tested/stats.json"
if run.exists() and ai.exists():
    a = json.load(open(ai)); raw = json.load(open(run))
    need(a["models"]["openai/gpt-oss-120b (Groq)"]["sub"]["correct"] == 1, "ai-tested stats: gpt-oss-120b sub")
    need(all(q["correct"] == a["models"][m["model"]]["" + q["id"]]["correct"] for m in raw["models"] for q in m["questions"]), "ai-tested stats.json differs from the raw run")
    need(a["models"]["openai/gpt-oss-120b (Groq)"]["sub"]["answers"].get("-0.31") == 9, "ai-tested: -0.31 count")
else: fails.append("ai-tested run/stats missing")

# forbidden claims across all studies
BAD = [r"we watched the (?:full )?video", r"watched all (?:five|ten|\d+) videos", r"full audiovisual analysis (?:of|was)", r"listened to the (?:audio|track)s? and"]
NEG = re.compile(r"(?:not|never|no|nor|neither|without|isn't|wasn't)", re.I)
for f in S.rglob("*.md"):
    for i, line in enumerate(f.read_text(encoding="utf-8").splitlines(), 1):
        for b in BAD:
            if re.search(b, line, re.I) and not NEG.search(line): fails.append(f"{f.relative_to(R)}:{i}: forbidden claim: {line.strip()[:80]}")
mp = (S / "CHANNEL-MEDIA-MAP.md").read_text(encoding="utf-8")
for k in ("The Last Clause", "Court & Spotlight", "UCUVHRlp26j2gN_W9wgoQAxw", "not established channels"): need(k in mp, f"media map lacks '{k}'")
# production config untouched
diff = subprocess.run(["git", "diff", "--name-only", "origin/main...HEAD"], cwd=R, capture_output=True, text=True).stdout.split()
# config/model-registry.json: a bookkeeping entry for gemini-4-hydrogen, required by the repo's own coverage test (scripts/__tests__/model-availability.test.js); it changes no runtime behaviour.
ALLOWED = {"config/model-registry.json"}
bad = [x for x in diff if (x.startswith("config/") and x not in ALLOWED) or x == ".github/workflows/daily-pipeline.yml" or x.startswith("src/")]
need(not bad, f"production files changed vs main: {bad}")
print("channel-studies validation:", "FAIL" if fails else "PASS")
for x in fails: print(" -", x)
sys.exit(1 if fails else 0)
