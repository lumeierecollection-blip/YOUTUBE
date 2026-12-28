#!/usr/bin/env python3
"""HF scene library: compile a scene plan into one HyperFrames project (no hand-written HTML).

1. Validates scene-plan.json against schema/scene-plan.schema.json (and the channel rules below).
2. Resolves every time anchor in the plan to seconds from the narration's word boundaries (words.json):
     number                      seconds
     w:TOKEN[@BEAT][#N][:s|:e]   start (default) or end of the Nth spoken word whose letters start with TOKEN (w:=TOKEN: exact),
                                 optionally only within beat BEAT
     b:BEAT[:s|:e|@F]            start / end of a beat, or a fraction F of the way through it
     SCENE:s / SCENE:e           another scene's start / end;  scene:s / scene:e  this scene's
     end | speech_start | speech_end
   followed by any number of +/- offsets in seconds, e.g. "w:war@b1:e+0.1". A missing word stops the build.
3. Writes OUT/index.html (theme CSS + runtime + data inline), OUT/data.js, OUT/hf-plan.json, OUT/assets/*, OUT/fonts/*,
   OUT/stems/{voice,music,sfx}.wav (music and SFX only when the plan asks for them; never for Rival Lines or Red Space Facts).
Usage: build.py PLAN_DIR VOICE_DIR PREP_DIR OUT_DIR
"""
import json, pathlib, re, shutil, subprocess, sys

LIB = pathlib.Path(__file__).resolve().parent.parent
REPO = LIB.parent.parent.parent
SR = 48000
THEMES = {"the-last-clause": "tlc", "ai-tested": "ait", "rival-lines": "rl"}
SCENES = {  # scene types each theme implements
    "tlc": {"document", "evidence_timeline", "kinetic_headline", "stamp", "world"},
    "ait": {"photo_reveal", "document", "chart", "system_diagram", "end_card", "kinetic_headline", "stamp"},
    "rl": {"pitch_board", "kinetic_headline", "stat_race", "end_card"},
}
VOICE_ONLY = {"rival-lines", "red-space-facts"}
LAYOUTS = {
    "portrait": {"w": 1080, "h": 1920,
                 "tlc": {"cam_y": 900, "union_y": 900, "drop_y": 930, "kicker_y": 1330, "chips_y": 1385, "pad_x": 70, "tl_x": 120,
                         "tl_nodes": [330, 860, 1400], "tl_scroll": 650, "card_y": 1230, "caps_y": 1470, "src_y": 1625, "band_y": 1240,
                         "world_fy": 860},
                 "ait": {"x0": 72, "cw": 936, "photo": {"l": 60, "t": 262, "w": 960, "h": 1000}, "window": {"l": 60, "t": 150, "w": 960, "h": 1410},
                         "chart_x0": 260, "chart_x1": 990, "end_y": 1236},
                 "rl": {"pad_x": 120, "score_y": 292, "src_y": 372, "title_y": 470, "timer_y": 410, "key_y": 1180, "stats_y": 860, "share_y": 960,
                        "half_y": 1120, "card_y": 580}},
    "landscape": {"w": 1920, "h": 1080,
                  "tlc": {"cam_y": 500, "union_y": 500, "drop_y": 520, "kicker_y": 790, "chips_y": 845, "pad_x": 110, "tl_x": 160,
                          "tl_nodes": [200, 480, 780], "tl_scroll": 360, "card_y": 700, "caps_y": 890, "src_y": 1010, "band_y": 720, "scale_k": 0.8,
                          "world_fy": 480, "view_w": 1640, "view_h": 700},
                  "ait": {"x0": 120, "cw": 1680, "photo": {"l": 100, "t": 150, "w": 1100, "h": 620}, "window": {"l": 100, "t": 110, "w": 1720, "h": 780},
                          "chart_x0": 420, "chart_x1": 1780, "end_y": 820},
                  "rl": {"pad_x": 140, "score_y": 60, "src_y": 140, "title_y": 200, "timer_y": 180, "key_y": 900, "stats_y": 420, "share_y": 600,
                         "half_y": 820, "card_y": 260}},
}
TIME_KEYS = {"start", "end", "at", "from", "to", "until", "cam_at", "pulse_at", "spine_from", "reshow_at", "hide_at", "close_at", "open_at",
             "chip_at", "icon_at", "out", "playhead", "sync", "lines_opacity", "bump_at", "hide", "stop", "sfx_at"}


def letters(s):
    return re.sub(r"[^a-z0-9]", "", str(s).lower())


class Anchors:
    def __init__(self, W, beats_ids):
        self.W, self.words = W, W["words"]
        self.bix = {b: i for i, b in enumerate(beats_ids)}
        self.beats = {b["id"]: b for b in W["beats"]}
        self.scenes = {}

    RX_OFF = re.compile(r"^(.*?)((?:\s*[+-]\s*\d+(?:\.\d+)?)*)$")

    def is_anchor(self, v, timekey):
        if not isinstance(v, str):
            return False
        base = self.RX_OFF.match(v.strip()).group(1)
        return base.startswith(("w:", "b:", "scene:")) or bool(re.fullmatch(r"[A-Za-z0-9_\-]+:[se]", base)) or (timekey and base in ("end", "speech_end", "speech_start"))

    def resolve(self, v, cur=None):
        if isinstance(v, (int, float)):
            return float(v)
        m = self.RX_OFF.match(v.strip()); base, offs = m.group(1).strip(), m.group(2)
        t = self.term(base, cur)
        for o in re.findall(r"([+-])\s*(\d+(?:\.\d+)?)", offs):
            t += float(o[1]) * (1 if o[0] == "+" else -1)
        return round(t, 3)

    def term(self, b, cur):
        if b == "end":
            return self.W["total"]
        if b in ("speech_end", "speech_start"):
            return self.W[b]
        mw = re.fullmatch(r"w:(=?)([^@#:]+)(?:@([^#:]+))?(?:#(\d+))?(?::([se]))?", b)
        if mw:
            exact, tok, beat, n, edge = mw.group(1), letters(mw.group(2)), mw.group(3), int(mw.group(4) or 1), mw.group(5) or "s"
            if beat is not None and beat not in self.bix:
                raise SystemExit(f"anchor {b!r}: unknown beat {beat}")
            def match(w):  # a word boundary can carry two words ("In 2023"): any part may match
                parts = [letters(w["text"])] + [letters(x) for x in str(w["text"]).split()]
                return any((p == tok) if exact else p.startswith(tok) for p in parts if p)
            hits = [w for w in self.words if (beat is None or w["beat"] == self.bix[beat]) and match(w)]
            if len(hits) < n:
                raise SystemExit(f"anchor {b!r}: spoken word not found (narration words: {' '.join(w['text'] for w in self.words)[:400]})")
            return hits[n - 1]["start" if edge == "s" else "end"]
        mb = re.fullmatch(r"b:([^:@]+)(?::([se])|@(\d*\.?\d+))?", b)
        if mb:
            bt = self.beats.get(mb.group(1))
            if not bt:
                raise SystemExit(f"anchor {b!r}: unknown beat")
            if mb.group(3):
                return bt["start"] + float(mb.group(3)) * (bt["end"] - bt["start"])
            return bt["end"] if mb.group(2) == "e" else bt["start"]
        ms = re.fullmatch(r"([A-Za-z0-9_\-]+):([se])", b)
        if ms:
            sid = cur if ms.group(1) == "scene" else ms.group(1)
            sc = self.scenes.get(sid)
            key = "start" if ms.group(2) == "s" else "end"
            if not sc or not isinstance(sc.get(key), (int, float)):
                raise KeyError(sid)
            return sc[key]
        raise SystemExit(f"cannot read anchor {b!r}")

    def walk(self, obj, cur, timekey=False):
        if isinstance(obj, dict):
            return {k: self.walk(v, cur, timekey or k in TIME_KEYS) for k, v in obj.items()}
        if isinstance(obj, list):
            return [self.walk(v, cur, timekey) for v in obj]
        if self.is_anchor(obj, timekey):
            return self.resolve(obj, cur)
        return obj


def schedule(plan, A):
    """Scene boundaries first (they may refer to each other), then every other anchor inside each scene."""
    S = plan["scenes"]
    if not S:
        raise SystemExit("plan has no scenes")
    ids = [s.get("id") or f"scene{i + 1}" for i, s in enumerate(S)]
    if len(set(ids)) != len(ids):
        raise SystemExit("scene ids must be unique")
    for s, i in zip(S, ids):
        s["id"] = i
        A.scenes[i] = {}
    total = A.W["total"]
    for _ in range(len(S) + 2):
        for j, s in enumerate(S):
            box = A.scenes[s["id"]]
            for key in ("start", "end"):
                if isinstance(box.get(key), float):
                    continue
                v = s.get(key)
                if v is None:
                    if key == "start" and j == 0:
                        box[key] = 0.0
                    elif key == "start":
                        raise SystemExit(f"scene {s['id']} needs a start")
                    else:
                        nxt = S[j + 1]["id"] if j + 1 < len(S) else None
                        if nxt is None:
                            box[key] = total
                        elif isinstance(A.scenes[nxt].get("start"), float):
                            box[key] = A.scenes[nxt]["start"]
                    continue
                try:
                    box[key] = A.resolve(v, s["id"])
                except KeyError:
                    pass
    out = []
    for s in S:
        box = A.scenes[s["id"]]
        if not all(isinstance(box.get(k), float) for k in ("start", "end")):
            raise SystemExit(f"scene {s['id']}: start/end could not be resolved (circular reference?)")
        if not (0 <= box["start"] < box["end"] <= total + 1.0):
            raise SystemExit(f"scene {s['id']}: start {box['start']} / end {box['end']} outside 0..{total}")
        r = A.walk({k: v for k, v in s.items() if k not in ("start", "end")}, s["id"])
        r["start"], r["end"] = box["start"], min(box["end"], total)
        out.append(r)
    return out


def validate(plan, script):
    try:
        import jsonschema
    except ImportError:
        print("jsonschema not installed: schema check skipped", file=sys.stderr); return
    for name, doc in (("scene-plan.schema.json", plan), ("script.schema.json", script)):
        schema = json.loads((LIB / "schema" / name).read_text(encoding="utf-8"))
        errs = sorted(jsonschema.Draft202012Validator(schema).iter_errors(doc), key=lambda e: list(e.path))
        if errs:
            raise SystemExit(f"{name}: " + "; ".join(f"{'/'.join(map(str, e.path))}: {e.message}" for e in errs[:8]))


def pcm(path):
    import numpy as np
    raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", str(path), "-f", "s16le", "-ac", "1", "-ar", str(SR), "-"])
    return np.frombuffer(raw, dtype=np.int16).astype(np.float64) / 32768.0


def wav(path, y):
    import numpy as np
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(SR), "-ac", "1", "-i", "-", str(path)],
                   input=(np.clip(y, -1, 1) * 32767).astype(np.int16).tobytes(), check=True)


def stems(plan, A, voice_wav, out, total):
    """Voice padded to the film length; a generated drone (root and fifth, no melody) and generated SFX when the plan asks. No samples."""
    import numpy as np
    out.mkdir(parents=True, exist_ok=True)
    n = int(total * SR); vo = pcm(voice_wav); vo = np.pad(vo, (0, max(0, n - len(vo))))[:n]
    wav(out / "voice.wav", vo)
    au = plan.get("audio") or {}
    if not au.get("bed") and not au.get("sfx"):
        return {"music": False, "sfx": False}
    t = np.arange(n) / SR
    drone = np.zeros(n)
    if au.get("bed") == "drone":
        drone = (np.sin(2 * np.pi * 55 * t) + 0.35 * np.sin(2 * np.pi * 82.41 * t)) * np.clip(t / 1.2, 0, 1) * np.clip((total - t) / 0.8, 0, 1) * 0.3
    rng = np.random.default_rng(43); sfx = np.zeros(n)

    def whoosh(d=0.5):
        m = int(d * SR); x = np.convolve(rng.standard_normal(m), np.ones(24) / 24, mode="same")
        return x / (np.abs(x).max() + 1e-9) * np.sin(np.linspace(0, np.pi, m)) ** 2

    def tick(d=0.04):
        tt = np.arange(int(d * SR)) / SR
        return np.sin(2 * np.pi * 1800.0 * tt) * np.exp(-tt * 90)

    def thud(d=0.35):
        tt = np.arange(int(d * SR)) / SR
        return np.sin(2 * np.pi * (70 * np.exp(-tt * 6) + 40) * tt) * np.exp(-tt * 12)

    def tear(d=0.22):
        m = int(d * SR); x = rng.standard_normal(m); x = x - np.convolve(x, np.ones(6) / 6, mode="same")
        return x / (np.abs(x).max() + 1e-9) * np.exp(-np.linspace(0, 5, m)) * (0.6 + 0.4 * np.sign(np.sin(np.linspace(0, 90, m))))
    gen = {"whoosh": whoosh, "tick": tick, "thud": thud, "tear": tear}
    for e in au.get("sfx", []):
        y = gen[e["kind"]](e["dur"]) if e.get("dur") else gen[e["kind"]]()
        i = int(A.resolve(e["at"]) * SR)
        if 0 <= i < n:
            y = y[: n - i]; sfx[i:i + len(y)] += y * float(e.get("gain", 0.5))
    wav(out / "music.wav", drone if au.get("bed") == "drone" else np.zeros(n)); wav(out / "sfx.wav", sfx * 0.5)
    return {"music": au.get("bed") == "drone", "sfx": bool(au.get("sfx"))}


def main(plan_dir, voice_dir, prep_dir, out):
    plan_dir, voice_dir, prep_dir, out = map(pathlib.Path, (plan_dir, voice_dir, prep_dir, out))
    plan = json.loads((plan_dir / "scene-plan.json").read_text(encoding="utf-8"))
    script = json.loads((plan_dir / plan.get("script", "script.json")).read_text(encoding="utf-8"))
    validate(plan, script)
    ch = plan["channel"]; th = THEMES.get(ch)
    if not th:
        raise SystemExit(f"channel {ch} has no HyperFrames theme in this library")
    if ch in VOICE_ONLY and plan.get("audio") and (plan["audio"].get("bed") or plan["audio"].get("sfx") or plan["audio"].get("music") or plan["audio"].get("system")):
        raise SystemExit(f"{ch} is voice only: no music, ambience or SFX")
    for s in plan["scenes"]:
        if s["type"] not in SCENES[th]:
            raise SystemExit(f"scene {s.get('id')}: type {s['type']} is not available for {ch} (available: {sorted(SCENES[th])})")
    srcs = {x["id"] for x in plan.get("sources", [])}
    for s in plan["scenes"]:
        for c in s.get("sources", []):
            if c not in srcs:
                raise SystemExit(f"scene {s.get('id')} cites unknown source {c}")
    W = json.loads((voice_dir / "words.json").read_text(encoding="utf-8"))
    P = json.loads((prep_dir / "prepared.json").read_text(encoding="utf-8"))
    A = Anchors(W, [b["id"] for b in script["beats"]])
    scenes = schedule(plan, A)
    chrome = A.walk(plan.get("chrome", {}), None)
    lay = LAYOUTS[plan.get("layout", "portrait")]
    pal = {}
    chj = REPO / "platform" / "channels" / ch / "channel.json"
    if th == "ait" and chj.exists():
        pal = json.loads(chj.read_text(encoding="utf-8")).get("palette", {})
    total = W["total"]; fps = int(plan.get("fps", 30))
    data = {"plan": {"id": plan["id"], "channel": ch, "chrome": chrome, "redact": plan.get("redact"), "captions": plan.get("captions")},
            "layout": lay, "total": total, "fps": fps, "palette": pal, "words": W["words"], "beats": W["beats"],
            "docs": P.get("docs", {}), "phrases": P.get("phrases", {}), "images": P.get("images", {}), "football": P.get("football"),
            "scenes": scenes}
    out.mkdir(parents=True, exist_ok=True)
    for d in ("assets", "fonts"):
        (out / d).mkdir(exist_ok=True)
    for f in (prep_dir / "assets").glob("*"):
        shutil.copy(f, out / "assets" / f.name)
    shutil.copy(LIB / "vendor" / "gsap-3.15.0.min.js", out / "assets" / "gsap.min.js")
    for f in (LIB / "vendor" / "fonts").glob("*.woff2"):
        shutil.copy(f, out / "fonts" / f.name)
    js = "window.HFP = " + json.dumps(data, ensure_ascii=False) + ";\n"
    (out / "data.js").write_text(js, encoding="utf-8")

    def tok(m):
        k = m.group(1)
        v = lay
        for part in k.split("."):
            v = v[part] if part not in ("W", "H") else v["w" if part == "W" else "h"]
        return str(v)
    css = re.sub(r"\{\{([\w.]+)\}\}", tok, (LIB / "runtime" / f"theme-{th}.css").read_text(encoding="utf-8"))
    runtime = (LIB / "runtime" / "core.js").read_text(encoding="utf-8") + "\n" + (LIB / "runtime" / f"theme-{th}.js").read_text(encoding="utf-8")
    if th == "tlc" and any(s["type"] == "world" for s in scenes):  # issue #58 documentary world, only for plans that use it
        css += "\n" + (LIB / "runtime" / "tlc-world.css").read_text(encoding="utf-8")
        runtime += "\n" + (LIB / "runtime" / "tlc-world.js").read_text(encoding="utf-8")
    D = f"{total}"
    html = f"""<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width={lay['w']}, height={lay['h']}" />
<!-- Compiled by platform/seven/hf-library/tools/build.py from plans/{plan_dir.name}/scene-plan.json (issue #43). Not hand-written:
     theme {th}, {len(scenes)} scenes, every time from the narration's word boundaries, every box from the source documents. -->
<script src="assets/gsap.min.js"></script>
<script src="data.js"></script>
<style>
{css}
</style>
</head>
<body>
<div id="root" data-composition-id="main" data-start="0" data-duration="{D}" data-width="{lay['w']}" data-height="{lay['h']}" data-fps="{fps}">
  <div id="stage" class="clip" data-start="0" data-duration="{D}" data-track-index="0"></div>
</div>
<script>
{runtime}
HF.run();
</script>
</body>
</html>
"""
    (out / "index.html").write_text(html, encoding="utf-8")
    (out / "meta.json").write_text(json.dumps({"id": plan["id"], "name": plan["id"]}) + "\n")
    (out / "hyperframes.json").write_text(json.dumps({"paths": {"blocks": "compositions", "components": "compositions/components", "assets": "assets"}}) + "\n")
    if (plan.get("audio") or {}).get("system") == "documentary":  # issue #59: stems + ducking + topic-led music + cue SFX
        import doc_audio
        au = doc_audio.build_stems(plan, A, scenes, voice_dir, prep_dir, P, out / "stems", total, wav, pcm, SR)
    else:
        au = stems(plan, A, voice_dir / "voice.wav", out / "stems", total)
    hp = {"id": plan["id"], "channel": ch, "theme": th, "layout": plan.get("layout", "portrait"), "w": lay["w"], "h": lay["h"], "fps": fps, "total": total, "longform": plan.get("longform"),
          "audio": au, "scenes": [{k: s[k] for k in ("id", "type", "start", "end")} for s in scenes]}
    (out / "hf-plan.json").write_text(json.dumps(hp, indent=1), encoding="utf-8")
    print(json.dumps(hp, indent=1))


if __name__ == "__main__":
    main(*sys.argv[1:5])
