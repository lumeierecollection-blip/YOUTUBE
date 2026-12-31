#!/usr/bin/env python3
"""The scene director's gate: rejects a plan that would render as a presentation, before any frame or voice quota is spent.

    python direct_check.py JOB.json            the plan (job.data)
    python direct_check.py JOB.json DELIVER    after the render: narration was one performance, provenance is delivered

It checks what can be checked from data. It does not judge the picture: that is done on real frames (QA.md)."""
import json
import pathlib
import sys

FIELDS = ("narration", "purpose", "subject", "composition", "movement", "graphics", "transition")
VISUAL = {"photo", "video", "doc", "map", "sphere"}
EVIDENCE = {"footage", "interview", "archive", "document", "website", "scientific", "map", "cutscene"}


def walk(items):
    for e in items:
        yield e
        yield from walk(e.get("items", []))


def plan(job):
    d, bad = job["data"], []
    scenes, assets = d.get("scenes", []), d.get("assets", {})
    if len(scenes) < 4:
        bad.append("fewer than 4 scenes")
    use, moving, kinds = {}, 0, []
    for i, s in enumerate(scenes):
        tag = f"scene {i}"
        for f in FIELDS:
            if not str(s.get(f, "")).strip():
                bad.append(f"{tag}: missing '{f}'")
        items = list(walk(s.get("items", [])))
        pics = [e for e in items if e.get("type") in VISUAL]
        if not pics and not d.get("module"):
            bad.append(f"{tag}: only text and shapes (a slide, not a scene)")
        words = [e for e in items if e.get("type") == "text"]
        if sum(e.get("size", 60) >= 70 for e in words) > 2:
            bad.append(f"{tag}: more than 2 headline-sized texts")
        if len(words) > 7:
            bad.append(f"{tag}: more than 7 text objects")
        for name in {e["asset"] for e in pics if e.get("asset")}:
            if name not in assets:
                bad.append(f"{tag}: unknown asset {name}")
                continue
            use.setdefault(name, []).append(i)
            kinds.append(assets[name].get("type"))
        cam = s.get("camera", [])
        pos, travels = [0, 0], False
        for k in cam:
            p = k.get("pos")
            look = k.get("look")
            if p:
                # a pure push or pull changes only z: that is the Ken Burns move this system replaces
                if cam.index(k) and (abs(p[0] - pos[0]) > 40 or abs(p[1] - pos[1]) > 40):
                    travels = True
                pos = p[:2]
                if look and (abs(look[0] - p[0]) > 60 or abs(look[1] - p[1]) > 60):
                    travels = True
            if k.get("roll") or (k.get("focus") and len(cam) > 1):
                travels = True
        alive = any(e.get("type") == "video" or e.get("move") for e in items)
        if travels:
            moving += 1
        if not travels and not alive and not s.get("static_reason"):
            bad.append(f"{tag}: nothing moves but the zoom and no static_reason is given")
    for name, where in use.items():
        if len(where) > 2:
            bad.append(f"asset {name} carries {len(where)} scenes (max 2)")
    if scenes and moving < len(scenes) / 2:
        bad.append(f"the camera travels in only {moving} of {len(scenes)} scenes")
    if len({k for k in kinds}) < 3:
        bad.append(f"fewer than 3 kinds of material: {sorted(set(map(str, kinds)))}")
    if not any(k in EVIDENCE for k in kinds):
        bad.append("no footage, document, archive, map or scientific material")
    for name, a in assets.items():
        if name not in use and not d.get("module"):
            bad.append(f"asset {name} is fetched but never shown")
        if ("url" in a or "run" in a or "git" in a) and not all(a.get(k) for k in ("source_url", "licence", "creator")):
            bad.append(f"asset {name}: no provenance")
    audio = job.get("audio", {})
    if job.get("channel") == "rival-lines" and audio.get("music"):
        bad.append("Rival Lines must have no music")
    if job.get("channel") != "rival-lines" and not audio.get("music"):
        bad.append("no music bed")
    for fx in audio.get("sfx", []):
        if not fx.get("why"):
            bad.append(f"sound effect at {fx.get('at')} has no picture reason")
    if len(job.get("voice", {}).get("inserts", [])) != len(d.get("speakers", [])):
        bad.append("every original speaker clip needs an entry in data.speakers (name, role)")
    return bad


def delivered(job, out):
    bad = []
    rep = json.loads((out / "tts-report.json").read_text(encoding="utf-8"))
    if rep.get("requests_used") != 1 or rep.get("splits"):
        bad.append(f"narration was not one performance: {rep.get('continuity')}")
    if not (out / "provenance.json").exists():
        bad.append("no provenance delivered")
    return bad


def main():
    path = pathlib.Path(sys.argv[1])
    job = json.loads(path.read_text(encoding="utf-8"))
    bad = delivered(job, pathlib.Path(sys.argv[2])) if len(sys.argv) > 2 else plan(job)
    for b in bad:
        print("direction FAIL:", b)
    print("direction:", "FAIL" if bad else "PASS")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
