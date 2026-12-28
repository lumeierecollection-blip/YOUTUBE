"""Documentary sound for The Last Clause (issue #59): separate stems, topic-led music sections, SFX from the scene plan's cues.

Called by build.py when the plan says `"audio": {"system": "documentary", ...}`. Writes OUT/ (the stems folder):
  voice.wav        the narration, padded to the film length
  music_raw.wav    the music sections assembled on the timeline (fades, designed silences), NOT yet levelled or ducked
  sfx.wav          every SFX cue placed at its event time (cues come from the scenes: any event or carry with "sfx")
  ambience.wav     silent unless the plan asks for a real, shown location's ambience
  audio-plan.json  the resolved plan: sections with emotion and track, cues with times and files, silences, ducking settings,
                   every asset's licence row. tools/mix_doc.py levels, ducks and measures from this.
Music sources (plan.audio.music.sections[].track):
  "<asset id>"                  a prepared audio asset (prep.py kind "openverse_audio": licence re-read from the Openverse API,
                                CC0 / public domain mark only unless the plan allows CC BY with a credit)
  "audio_library:<catalogue id>" an owner-approved YouTube Audio Library track (issue #54). PLACEHOLDER SLOT: the library needs the
                                owner's Studio sign-in, so nothing is downloaded here; the build stops and says so until the owner
                                supplies the approved file (env AUDIO_LIBRARY_DIR/<catalogue id>.wav plus an approved catalogue row).
  "gen:pulse" | "gen:pad"       generated in code (original, no licence), only as a stated placeholder.
"""
import json, os, pathlib, re
import numpy as np

KINDS_GEN = {"whoosh", "tick", "thud", "tear"}


def _gen_sfx(kind, sr, rng):
    if kind == "whoosh":
        m = int(0.5 * sr); x = np.convolve(rng.standard_normal(m), np.ones(24) / 24, mode="same")
        return x / (np.abs(x).max() + 1e-9) * np.sin(np.linspace(0, np.pi, m)) ** 2
    tt = np.arange(int({"tick": 0.04, "thud": 0.35, "tear": 0.22}[kind] * sr)) / sr
    if kind == "tick":
        return np.sin(2 * np.pi * 1800.0 * tt) * np.exp(-tt * 90)
    if kind == "thud":
        return np.sin(2 * np.pi * (70 * np.exp(-tt * 6) + 40) * tt) * np.exp(-tt * 12)
    x = rng.standard_normal(len(tt)); x = x - np.convolve(x, np.ones(6) / 6, mode="same")
    return x / (np.abs(x).max() + 1e-9) * np.exp(-np.linspace(0, 5, len(tt)))


def _gen_music(kind, n, sr):
    t = np.arange(n) / sr
    if kind == "pad":
        return (np.sin(2 * np.pi * 110 * t) + 0.5 * np.sin(2 * np.pi * 164.8 * t) + 0.3 * np.sin(2 * np.pi * 220.5 * t)) * 0.2
    env = np.exp(-((t * 2.0) % 1.0) * 7)  # 120 bpm soft pulse on a low fifth
    return (np.sin(2 * np.pi * 55 * t) + 0.4 * np.sin(2 * np.pi * 82.41 * t)) * (0.35 + 0.65 * env) * 0.25


def _fade(y, sr, fi, fo):
    n = len(y); a = min(n, int(fi * sr)); b = min(n, int(fo * sr))
    if a > 0:
        y[:a] *= np.sin(np.linspace(0, np.pi / 2, a)) ** 2
    if b > 0:
        y[n - b:] *= np.cos(np.linspace(0, np.pi / 2, b)) ** 2
    return y


def collect_cues(scenes):
    """Every dict in a resolved scene that has both "sfx" and "at" is a cue tied to that visible event."""
    cues = []

    def walk(o, sid):
        if isinstance(o, dict):
            if "sfx" in o and isinstance(o.get("at"), (int, float)):
                cues.append({"at": float(o.get("sfx_at", o["at"])), "kind": o["sfx"], "gain_db": float(o.get("sfx_gain_db", 0.0)), "scene": sid,
                             "event": o.get("kind") or ("carry" if "scene" in o and "to" in o else "event"), "target": o.get("target") or o.get("to")})
            for v in o.values():
                walk(v, sid)
        elif isinstance(o, list):
            for v in o:
                walk(v, sid)
    for s in scenes:
        walk(s, s["id"])
    return sorted(cues, key=lambda c: c["at"])


def build_stems(plan, A, scenes, voice_dir, prep_dir, P, out, total, wav, pcm, SR):
    out = pathlib.Path(out); out.mkdir(parents=True, exist_ok=True)
    au = plan["audio"]; n = int(total * SR); rng = np.random.default_rng(59)
    vo = pcm(pathlib.Path(voice_dir) / "voice.wav"); vo = np.pad(vo, (0, max(0, n - len(vo))))[:n]
    wav(out / "voice.wav", vo)
    (out / "words.json").write_text((pathlib.Path(voice_dir) / "words.json").read_text(encoding="utf-8"), encoding="utf-8")
    audio_assets = P.get("audio", {}) or {}
    rows = []

    def load_asset(aid):
        if aid not in audio_assets:
            raise SystemExit(f"audio asset {aid!r} is not prepared (prep.py: kind openverse_audio)")
        a = audio_assets[aid]
        rows.append({"asset": aid, **{k: a.get(k) for k in ("title", "creator", "licence", "licence_url", "landing", "source_api", "sha256")}})
        return pcm(pathlib.Path(prep_dir) / a["src"])

    # ---------------- music: topic-led sections ----------------
    mus = au.get("music") or {}
    music = np.zeros(n); secs = []
    for sec in mus.get("sections", []):
        t0, t1 = A.resolve(sec["from"]), A.resolve(sec["to"]); tr = sec["track"]
        fi, fo = float(sec.get("fade_in", 0.6)), float(sec.get("fade_out", 0.8))
        i0, i1 = int(t0 * SR), min(n, int((t1 + fo) * SR))
        if tr.startswith("audio_library:"):
            cid = tr.split(":", 1)[1]; d = os.environ.get("AUDIO_LIBRARY_DIR")
            cat = pathlib.Path(__file__).resolve().parents[1] / "audio-library" / "catalogue.json"
            row = next((r for r in (json.loads(cat.read_text()) if cat.exists() else []) if r.get("id") == cid), None)
            if not (row and row.get("approved_by_owner") and d and (pathlib.Path(d) / f"{cid}.wav").exists()):
                raise SystemExit(f"music section {sec.get('emotion')}: YouTube Audio Library track {cid!r} is a placeholder slot. It needs the owner's "
                                 "approval row in audio-library/catalogue.json and the file the owner downloaded from Studio (AUDIO_LIBRARY_DIR). "
                                 "Nothing was downloaded.")
            src = pcm(pathlib.Path(d) / f"{cid}.wav"); rows.append({"asset": tr, "licence": row.get("licence_line"), "title": row.get("title")})
        elif tr.startswith("gen:"):
            src = _gen_music(tr[4:], i1 - i0 + SR, SR); rows.append({"asset": tr, "licence": "generated in code (original; placeholder)"})
        else:
            src = load_asset(tr)
        off = int(float(sec.get("offset_s", 0)) * SR)
        seg = src[off:off + (i1 - i0)]
        if len(seg) < i1 - i0:  # loop the track if the section is longer than what is left of it
            reps = int(np.ceil((i1 - i0) / max(1, len(src)))) + 1; seg = np.tile(src, reps)[off:off + (i1 - i0)]
        seg = seg.copy()
        if sec.get("lowpass_hz"):  # a darker colour of the same bed (one-pole low-pass), e.g. for "unease"
            a = np.exp(-2 * np.pi * float(sec["lowpass_hz"]) / SR); y = np.empty_like(seg); acc = 0.0
            for j in range(len(seg)):
                acc = (1 - a) * seg[j] + a * acc; y[j] = acc
            seg = y
        seg = _fade(seg, SR, fi, fo) * (10 ** (float(sec.get("gain_db", 0)) / 20))
        music[i0:i0 + len(seg)] += seg
        secs.append({"from": t0, "to": t1, "emotion": sec.get("emotion"), "role": sec.get("role"), "track": tr, "offset_s": sec.get("offset_s", 0),
                     "gain_db": sec.get("gain_db", 0), "fade_in": fi, "fade_out": fo, "lowpass_hz": sec.get("lowpass_hz")})
    sil = []
    for s in mus.get("silence", []):  # designed silence: music out (0.12 s ramps), e.g. before a document reveal or under the hardest line
        t0, t1 = A.resolve(s["from"]), A.resolve(s["to"]); g = np.ones(n); i0, i1 = int(t0 * SR), int(t1 * SR); r = int(0.12 * SR)
        g[i0:i1] = 0; g[max(0, i0 - r):i0] = np.linspace(1, 0, i0 - max(0, i0 - r)); g[i1:min(n, i1 + r)] = np.linspace(0, 1, min(n, i1 + r) - i1)
        music *= g; sil.append({"from": t0, "to": t1, "reason": s.get("reason")})
    wav(out / "music_raw.wav", music / (np.abs(music).max() + 1e-9) * 0.5 if music.any() else music)

    # ---------------- SFX from the scenes' cues ----------------
    bank = au.get("sfx_bank", {})
    cues = collect_cues(scenes) + [{"at": A.resolve(e["at"]), "kind": e["kind"], "gain_db": float(e.get("gain_db", 0)), "scene": "plan", "event": "audio.sfx"}
                                   for e in au.get("sfx", [])]
    cues.sort(key=lambda c: c["at"])
    gap = float(au.get("sfx_min_gap_s", 1.5))
    for a, b in zip(cues, cues[1:]):
        if b["at"] - a["at"] < gap:
            raise SystemExit(f"SFX cues {a['kind']}@{a['at']:.2f} and {b['kind']}@{b['at']:.2f} are closer than {gap} s (restraint rule)")
    if len(cues) > int(au.get("sfx_max", 8)):
        raise SystemExit(f"{len(cues)} SFX cues: more than sfx_max {au.get('sfx_max', 8)}")
    sfx = np.zeros(n); loaded = {}
    for c in cues:
        spec = bank.get(c["kind"], {"gen": c["kind"]} if c["kind"] in KINDS_GEN else None)
        if spec is None:
            raise SystemExit(f"SFX cue kind {c['kind']!r} has no entry in audio.sfx_bank")
        if c["kind"] not in loaded:
            y = _gen_sfx(spec["gen"], SR, rng) if spec.get("gen") else load_asset(spec["asset"])
            if spec.get("offset_s"):
                y = y[int(float(spec["offset_s"]) * SR):]
            if spec.get("max_dur_s"):
                y = _fade(y[: int(float(spec["max_dur_s"]) * SR)].copy(), SR, 0.003, min(0.15, float(spec["max_dur_s"]) / 3))
            y = y / (np.abs(y).max() + 1e-9) * (10 ** (float(spec.get("gain_db", 0)) / 20))
            loaded[c["kind"]] = y
        y = loaded[c["kind"]] * (10 ** (c["gain_db"] / 20)); i = int(c["at"] * SR)
        if 0 <= i < n:
            y = y[: n - i]; sfx[i:i + len(y)] += y
        c["file"] = (spec.get("asset") or "gen:" + spec.get("gen", ""))
    wav(out / "sfx.wav", sfx * 0.5)
    wav(out / "ambience.wav", np.zeros(n))  # no real location is shown in a Short of this kind: no ambience
    duck = {"depth_db": 9.0, "attack_s": 0.06, "release_s": 0.45, "threshold_db": -38.0, "music_bed_lufs": -29.0, "voice_lufs": -18.5,
            "sfx_lufs": -31.0, "target_music_under_voice_lu": 15.0, **(mus.get("duck") or {})}
    plan_out = {"system": "documentary", "total": total, "emotion_map": mus.get("emotion_map"), "sections": secs, "silence": sil, "cues": cues,
                "duck": duck, "assets": rows, "music_present": bool(music.any()), "sfx_present": bool(sfx.any()),
                "note": "Measured only. UNVERIFIED until the owner listens."}
    (out / "audio-plan.json").write_text(json.dumps(plan_out, indent=1), encoding="utf-8")
    return {"music": bool(music.any()), "sfx": bool(sfx.any()), "system": "documentary", "cues": len(cues), "sections": len(secs)}
