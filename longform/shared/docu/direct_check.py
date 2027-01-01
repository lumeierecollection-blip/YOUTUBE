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
BUILTIN = VISUAL | {"text", "count", "line", "ring", "box", "rect", "stars", "dust", "group"}
IDENTITIES = json.loads((pathlib.Path(__file__).resolve().parent / "identities.json").read_text(encoding="utf-8"))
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
        # a channel set (data.module) adds its own element types; those count as pictures
        custom = [e for e in items if d.get("module") and e.get("type") not in BUILTIN]
        pics = [e for e in items if e.get("type") in VISUAL] + custom
        cuts = [e for e in pics if assets.get(e.get("asset"), {}).get("cutout")]
        stills = [e for e in pics if e.get("type") == "photo" and e not in cuts]
        if cuts and stills and not custom:
            bad.append(f"{tag}: a cut-out figure pasted over a photograph (use footage, the whole photograph, or a built set)")
        grounded = custom or any(e.get("type") in ("video", "map", "doc", "sphere") or e.get("cover") or e.get("w", 1080) >= 900 for e in pics)
        if job.get("width", 0) > job.get("height", 0):   # landscape: a tall portrait or two pictures side by side fill the frame
            grounded = grounded or any(e.get("h", 0) >= 640 for e in pics) or sum(e.get("w", 0) for e in pics) >= 1100
        if pics and not grounded:
            bad.append(f"{tag}: only small pictures on a flat colour (floating cards); give the scene a ground")
        if not pics:
            bad.append(f"{tag}: only text and shapes (a slide, not a scene)")
        words = [e for e in items if e.get("type") == "text" and not e.get("data")]   # chart and chronology labels are data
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
    channel = job.get("channel")
    ident = IDENTITIES.get(channel)
    if not ident:
        bad.append(f"unknown channel identity: {channel!r}")
    else:
        for key, want in ident["theme"].items():
            if d.get("theme", {}).get(key) != want:
                bad.append(f"theme.{key} must be {want!r} for {channel}")
        if ident["music"] and not audio.get("music"):
            bad.append("no music bed")
        if not ident["music"] and audio.get("music"):
            bad.append(f"{channel} must have no music")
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
