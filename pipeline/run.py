#!/usr/bin/env python3
"""One command per channel and format: reference blueprint -> script -> evidence -> assets -> render -> mix -> QC -> audio package
-> independent review -> private upload.

Usage (from the repo root):
  python pipeline/run.py status  <ID>              where the production stands, what is missing
  python pipeline/run.py check   <ID>              script vs the channel formula (numbers), evidence coverage, provenance
  python pipeline/run.py build   <ID>              commit production/builds/<ID>.json, wait for produce.yml, download the result
  python pipeline/run.py qc      <ID>              gates + visual_clean (+ pitch_fill) verdicts from the last build
  python pipeline/run.py package <ID>              audio review package (final mix, stems, reference excerpts, levels, notes template)
  python pipeline/run.py review  <ID> <REVIEW.json> score an independent comparison review (qc/comparison_review.py)
  python pipeline/run.py upload  <ID>              private upload via upload-private.yml (only after an accepted or owner-requested review)

Stages that need judgement are done by Claude (script writing, review). Stages that measure or render are done by repos and tools:
OpenFilm (render), edge-tts (voice), ffmpeg (mix, gates), OpenCV + RapidOCR (visual QC), PySceneDetect + measure.py (cuts), StatsBomb /
Natural Earth / NASA GIBS / arXiv / Wikimedia Commons (cleared sources). Media never enters Git.
"""
import json, pathlib, subprocess, sys, time

ROOT = pathlib.Path(__file__).resolve().parents[1]
BENCH = ROOT.parent / "bench"
CHANNELS = {
    "the-last-clause": {"slot": 3, "expect": "The Last Clause", "formula": "research/reference-library/the-last-clause/shorts/FORMULA.md", "page": "stills"},
    "ai-tested": {"slot": 2, "expect": "AI Tested", "formula": "research/reference-library/ai-tested/shorts/FORMULA-FACELESS.md", "page": "stills"},
    "rival-lines": {"slot": 4, "expect": "Rival Lines", "formula": "research/reference-library/rival-lines/shorts/FORMULA.md", "page": "pitch"},
    "hidden-past": {"slot": 1, "expect": "Hidden Past", "formula": "research/reference-library/hidden-past/shorts/FORMULA.md", "page": "geo"},
}
# Shorts targets per channel, from each FORMULA.md (scaled to the 35 s cap). [min, max]
TARGETS = {
    "the-last-clause": {"wpm": [175, 230], "words_per_s": [2.9, 3.4], "first_speech_s": [0, 0.3], "beats": [4, 6], "spoken_numbers": [0, 4]},
    "ai-tested": {"wpm": [180, 213], "words_per_s": [2.8, 3.6], "first_speech_s": [0, 0.2], "beats": [4, 7], "spoken_numbers": [0, 4]},
    "rival-lines": {"wpm": [133, 271], "words_per_s": [2.5, 4.5], "first_speech_s": [0, 0.3], "beats": [3, 6], "spoken_numbers": [0, 1]},
    "hidden-past": {"wpm": [198, 234], "words_per_s": [3.07, 3.83], "first_speech_s": [0, 0.42], "beats": [5, 7], "spoken_numbers": [0, 3]},
}


def sh(*a, check=True):
    return subprocess.run(a, cwd=ROOT, capture_output=True, text=True, check=check).stdout.strip()


def prod(pid):
    d = ROOT / "production" / pid
    if not d.exists():
        sys.exit(f"no production/{pid}")
    return d, json.load(open(d / "script.json", encoding="utf-8"))


def last_build(pid):
    runs = sorted((BENCH / pid).glob("r*/build-*"), key=lambda p: p.stat().st_mtime)
    return runs[-1] if runs else None


def status(pid):
    d, s = prod(pid)
    have = {f: (d / f).exists() for f in ("script.json", "evidence.md", "plan-events.json", "assets.json", "shots.js", "pitch-spec.json", "geo-spec.json", "provenance.json")}
    reviews = sorted(p.name for p in (ROOT / "production" / "reviews").glob(f"{pid}-r*"))
    b = last_build(pid)
    print(json.dumps({"id": pid, "channel": s["channel"], "files": have, "last_build": str(b) if b else None, "reviews": reviews}, indent=1))


def check(pid):
    import re
    d, s = prod(pid)
    t = TARGETS[s["channel"]]
    words = sum(len(x.split()) for b in s["beats"] for x in b["sentences"])
    text = " ".join(x for b in s["beats"] for x in b["sentences"])
    out = {"beats": len(s["beats"]), "words": words, "spoken_numbers": len(re.findall(r"\b\d[\d,\.]*\b", text)), "questions": text.count("?")}
    b = last_build(pid)
    if b:
        r = json.load(open(b / "film" / "assemble-report.json", encoding="utf-8"))
        out["duration_s"] = r["total_s"]; out["first_speech_s"] = r["first_word_s"]; out["words_per_s"] = r["words_per_s_of_runtime"]
        m = next((json.load(open(f, encoding="utf-8")) for f in b.glob("measure/script-map.json")), None)
        if m:
            out["wpm"] = m["measured"]["words_per_minute"]
    res = {}
    for k, (lo, hi) in t.items():
        if k in out:
            res[k] = {"value": out[k], "target": [lo, hi], "ok": lo <= out[k] <= hi}
    ev = (d / "evidence.md").read_text(encoding="utf-8") if (d / "evidence.md").exists() else ""
    uncited = [b_["id"] for b_ in s["beats"] if b_.get("function") != "cta" and not all(f in ev for f in b_.get("facts", ["?"]))]
    print(json.dumps({"id": pid, "measured": out, "vs_formula": res, "beats_without_cited_fact": uncited, "formula": CHANNELS[s["channel"]]["formula"]}, indent=1))


def build(pid):
    d, s = prod(pid)
    req = ROOT / "production" / "builds" / f"{pid}.json"
    old = json.load(open(req, encoding="utf-8")) if req.exists() else {}
    new = {"id": pid, "page": CHANNELS[s["channel"]]["page"], "format": s.get("format", "shorts"), "revision": old.get("revision", 0), "attempt": old.get("attempt", 0) + 1}
    req.write_text(json.dumps(new) + "\n", encoding="utf-8")
    sh("git", "add", "--sparse", str(req.relative_to(ROOT)), str(d.relative_to(ROOT)))
    sh("git", "commit", "-q", "-m", f"Build {pid} attempt {new['attempt']}\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>")
    sh("git", "pull", "-q", "--rebase", "--autostash", "origin", "rebuild/reference-first")
    sh("git", "push", "-q", "origin", "HEAD:rebuild/reference-first")
    head = sh("git", "rev-parse", "HEAD")
    run = None
    for _ in range(60):
        run = sh("gh", "run", "list", "--workflow", "produce.yml", "--commit", head, "--json", "databaseId", "-q", ".[0].databaseId", check=False)
        if run:
            break
        time.sleep(10)
    print(f"run {run}; waiting")
    sh("gh", "run", "watch", run, "--exit-status", check=False)
    out = BENCH / pid / f"r{new['revision']}"
    out.mkdir(parents=True, exist_ok=True)
    sh("gh", "run", "download", run, "-D", str(out), check=False)
    print(f"downloaded to {out}")


def qc(pid):
    b = last_build(pid)
    g = json.load(open(b / "gates.json", encoding="utf-8")); v = json.load(open(b / "visual-clean.json", encoding="utf-8"))
    rep = {"technical_gates": g["pass"], "critical_failures": g["critical_failures"], "audio_subjective": g.get("audio_subjective"),
           "visual_clean": {k: c["pass"] for k, c in v["checks"].items()}}
    pf = b / "pitch-fill.json"
    if pf.exists():
        p = json.load(open(pf, encoding="utf-8")); rep["pitch_fill"] = {"pass": p["pass"], "min": p["min"], "mean": p["mean"]}
    print(json.dumps(rep, indent=1))


def package(pid):
    b = last_build(pid)
    d = ROOT / "production" / pid / "audio-review"
    d.mkdir(exist_ok=True)
    lv = json.load(open(b / "mix" / "levels.json", encoding="utf-8"))
    (d / "levels.json").write_text(json.dumps(lv, indent=1), encoding="utf-8")
    (d / "human-audio-review.TEMPLATE.json").write_text(json.dumps({"video_id": pid, "listener": "", "listened_on": "", "audio_subjective": "UNVERIFIED",
        "verdict": "approve | changes_needed", "notes": [{"t_s": 0.0, "note": ""}]}, indent=1), encoding="utf-8")
    (d / "README.md").write_text(f"# {pid} audio review package\n\naudio_subjective: **UNVERIFIED** until a human listens.\n\n"
        f"Files (out of Git, in the build artifact and `bench/{pid}/`): mix.mp3, voice.mp3, music.mp3, sfx.mp3.\n\n"
        f"Final mix: {lv['final_mix']['lufs']} LUFS, true peak {lv['final_mix']['true_peak_dbtp']} dBTP, LRA {lv['final_mix']['lra']} LU.\n"
        f"Stems: voice {lv['voice']['lufs']}, music {lv['music']['lufs']}, SFX {lv['sfx']['lufs']} LUFS.\n\n"
        "Listen for: voice naturalness, pace against the reference excerpt, whether SFX help or distract, whether the music bed is audible, the ending, overall level.\n",
        encoding="utf-8")
    print(f"package written to {d}")


def review(pid, path):
    print(sh("python", "qc/comparison_review.py", path, "--report", str(pathlib.Path(path).with_name("verdict.json")), check=False))


def upload(pid):
    d, s = prod(pid)
    c = CHANNELS[s["channel"]]
    runs = sorted((BENCH / pid).glob("r*/build-*"), key=lambda p: p.stat().st_mtime)
    art = runs[-1].name
    run_id = art.rsplit("-", 1)[1]
    req = ROOT / "production" / "uploads" / f"{pid}.json"
    req.write_text(json.dumps({"run_id": int(run_id), "artifact": art, "video": "film/film.mp4", "meta": f"production/{pid}/packaging.json",
                               "thumb": "artifact", "slot": c["slot"], "expect_channel": c["expect"], "category": "27"}) + "\n", encoding="utf-8")
    print(f"wrote {req}; commit and push it to start upload-private.yml (privacy is hard-coded private)")


if __name__ == "__main__":
    cmd, pid = sys.argv[1], sys.argv[2]
    {"status": status, "check": check, "build": build, "qc": qc, "package": package, "upload": upload}.get(cmd, lambda p: review(p, sys.argv[3]))(pid)
