#!/usr/bin/env python3
"""Assemble the HP-S1 Hidden Past Short: narration, captions, event times, film.html.
Usage: assemble.py SCRIPT.json PLAN.json FILM_DIR [PAGE.html]
PAGE defaults to map.html beside this file; the pipeline passes stills.html or pitch.html for other channels.
Needs FILM_DIR/geo.js (from prep_geo.py) and FILM_DIR/assets/basemap.jpg + detail.png (from prep_basemap.py). Writes FILM_DIR/{film.html,map.html,data.js,assets/voice.wav,assets/voice.vtt,assemble-report.json}.
assets/voice.wav is the narration plus original generated sound effects (synth_sfx) and a quiet generated bed, mixed far below the voice; the loudness master runs afterwards.
script.json "audio": {"music": false, "sfx": false} turns the bed and the effects off (voice-only; the stems are written as silence).
Narration: edge-tts (unofficial Microsoft endpoint, no key). Every drawn number comes from geo.js or from evidence.md; nothing is typed in the page except labels listed in map.html.
Exit 2 when the total is over 35 s.
"""
import asyncio, json, pathlib, re, shutil, subprocess, sys, time, wave
import numpy as np

HERE = pathlib.Path(__file__).resolve().parent
RATE_HZ = 24000


def clean(w):
    return re.sub(r"[^\w']", "", w).lower()


async def synth(text, voice, rate, mp3):
    import edge_tts
    com = edge_tts.Communicate(text, voice, rate=rate, boundary="WordBoundary")
    words = []
    with open(mp3, "wb") as f:
        async for ch in com.stream():
            if ch["type"] == "audio":
                f.write(ch["data"])
            elif ch["type"] == "WordBoundary":
                words.append((ch["text"], ch["offset"] / 1e7, (ch["offset"] + ch["duration"]) / 1e7))
    return words


def pcm(mp3):
    return subprocess.check_output(["ffmpeg", "-v", "error", "-i", str(mp3), "-f", "s16le", "-ac", "1", "-ar", str(RATE_HZ), "-"])


def ts(x):
    h, r = divmod(x, 3600); m, s = divmod(r, 60)
    return f"{int(h):02d}:{int(m):02d}:{s:06.3f}"


def synth_sfx(n, events, sfx_marks, rng):
    """Original generated effects, no samples. Returns float array of length n at RATE_HZ."""
    out = np.zeros(n)
    sr = RATE_HZ

    def put(t0, y, gain):
        i = int(t0 * sr)
        if i < 0 or i >= n:
            return
        y = y[: n - i]
        out[i:i + len(y)] += y * gain

    def env(m, a, r):
        e = np.ones(m)
        na, nr = max(1, int(a * sr)), max(1, int(r * sr))
        e[:na] = np.linspace(0, 1, na)
        e[-nr:] *= np.linspace(1, 0, nr)
        return e

    def whoosh(d=0.55):
        m = int(d * sr)
        x = rng.standard_normal(m)
        k = np.ones(18) / 18
        y = np.convolve(x, k, mode="same")
        y = y - np.convolve(y, np.ones(240) / 240, mode="same")
        return y / (np.abs(y).max() + 1e-9) * np.sin(np.linspace(0, np.pi, m)) ** 2

    def ping(f=988.0, d=0.28):
        tt = np.arange(int(d * sr)) / sr
        return (np.sin(2 * np.pi * f * tt) + 0.35 * np.sin(2 * np.pi * f * 2 * tt)) * np.exp(-tt * 14) * env(len(tt), 0.004, 0.02)

    def pop(d=0.12):
        tt = np.arange(int(d * sr)) / sr
        f = 420 * np.exp(-tt * 18) + 160
        return np.sin(2 * np.pi * np.cumsum(f) / sr) * np.exp(-tt * 28) * env(len(tt), 0.002, 0.02)

    def tick(d=0.05):
        tt = np.arange(int(d * sr)) / sr
        return rng.standard_normal(len(tt)) * np.exp(-tt * 90)

    kinds = {"whoosh": (whoosh, 0.10, -0.12), "ping": (ping, 0.07, 0.0), "pop": (pop, 0.09, 0.0), "tick": (tick, 0.05, 0.0)}
    for name, kind in sfx_marks:
        if name in events and kind in kinds:
            fn, g, lead = kinds[kind]
            put(events[name] + lead, fn(), g)
    return out


def synth_bed(n, chord=None):
    """Very quiet generated drone (default A2/E3/A3/C#4 with slow swell), original, no samples."""
    tt = np.arange(n) / RATE_HZ
    y = np.zeros(n)
    for f, a in (chord or ((110.0, 1.0), (164.81, 0.6), (220.0, 0.45), (277.18, 0.2))):
        y += a * np.sin(2 * np.pi * f * tt + 0.7 * np.sin(2 * np.pi * 0.11 * tt))
    y *= 0.75 + 0.25 * np.sin(2 * np.pi * 0.17 * tt)
    fade = np.minimum(1, np.minimum(tt / 1.5, (n / RATE_HZ - tt) / 1.5))
    return y / np.abs(y).max() * fade


def main():
    script = json.load(open(sys.argv[1], encoding="utf-8"))
    plan = json.load(open(sys.argv[2], encoding="utf-8"))
    fd = pathlib.Path(sys.argv[3])
    (fd / "assets").mkdir(parents=True, exist_ok=True)
    tmp = fd / "tts"
    tmp.mkdir(exist_ok=True)
    v = script["voice"]
    tm = script["timing"]
    PRE, POST = 0.03, 0.08
    buf = bytearray()
    t = 0.0
    beats, words_abs = {}, []
    sent_i = 0
    for bi, b in enumerate(script["beats"]):
        b_start = None
        for si, sent in enumerate(b["sentences"]):
            mp3 = tmp / f"s{sent_i}.mp3"
            sent_i += 1
            for attempt in range(5):
                try:
                    wb = asyncio.run(synth(sent, v["name"], v["rate"], mp3))
                    break
                except Exception as e:
                    print(f"tts attempt {attempt + 1} failed: {type(e).__name__}", file=sys.stderr)
                    if attempt == 4:
                        raise
                    time.sleep(4 * (attempt + 1))
            toks = sent.split()
            aligned, k = [], 0
            for text_b, a_, e_ in wb:
                n = len(text_b.split())
                for i in range(n):
                    if k < len(toks):
                        aligned.append((toks[k], a_ + (e_ - a_) * i / n, a_ + (e_ - a_) * (i + 1) / n))
                        k += 1
            if k != len(toks):
                raise SystemExit(f"{b['id']}: {len(toks)} script tokens but boundaries cover {k}")
            wb = aligned
            raw = pcm(mp3)
            a0 = max(0.0, wb[0][1] - PRE)
            a1 = wb[-1][2] + POST
            seg = raw[int(a0 * RATE_HZ) * 2:int(a1 * RATE_HZ) * 2]
            lead = wb[0][1] - a0
            buf += seg
            if b_start is None:
                b_start = t + lead
            for tk, a, e in wb:
                words_abs.append({"beat": b["id"], "si": si, "text": tk, "start": round(t + (a - a0), 3), "end": round(t + (e - a0), 3)})
            t += len(seg) / 2 / RATE_HZ
            last_end = words_abs[-1]["end"]
            gap = tm["within_beat_gap_s"] if si + 1 < len(b["sentences"]) else (tm["between_beat_gap_s"] if bi + 1 < len(script["beats"]) else 0.0)
            buf += b"\x00\x00" * int(gap * RATE_HZ)
            t += gap
        beats[b["id"]] = {"start": round(b_start, 3), "end": round(last_end, 3)}
    speech_end = words_abs[-1]["end"]
    tail = tm["tail_s"]
    buf += b"\x00\x00" * int(tail * RATE_HZ)
    duration = round(t + tail, 3)

    cues, cur = [], []
    for w_ in words_abs:
        if cur and (w_["beat"] != cur[0]["beat"] or w_["si"] != cur[0]["si"] or len(cur) >= 2
                    or len(" ".join(x["text"] for x in cur + [w_])) > 18):
            cues.append(cur); cur = []
        cur.append(w_)
        if cur[-1]["text"][-1:] in ".,:;!?":
            cues.append(cur); cur = []
    if cur:
        cues.append(cur)
    out = ["WEBVTT", ""]
    cue_list = []
    for i, c in enumerate(cues):
        end = c[-1]["end"] + 0.06
        if i + 1 < len(cues):
            end = min(end, cues[i + 1][0]["start"])
        txt = " ".join(x["text"] for x in c)
        cue_list.append({"s": round(c[0]["start"], 3), "e": round(end, 3), "text": txt})
        out += [f"{ts(c[0]['start'])} --> {ts(end)}", txt, ""]
    (fd / "assets" / "voice.vtt").write_text("\n".join(out), encoding="utf-8")

    events = {}
    for ev in plan["events"]:
        if "at_beat_start" in ev:
            events[ev["name"]] = round(beats[ev["at_beat_start"]]["start"] + ev.get("offset", 0.0), 3)
            continue
        cand = [w_ for w_ in words_abs if w_["beat"] == ev["beat"] and clean(w_["text"]) == ev["word"].lower()]
        if len(cand) < ev.get("nth", 1):
            raise SystemExit(f"event {ev['name']}: word '{ev['word']}' not found in {ev['beat']}")
        events[ev["name"]] = round(cand[ev.get("nth", 1) - 1]["start"] + ev.get("offset", 0.0), 3)

    # Audio policy: script["audio"] = {"music": false, "sfx": false} gives a voice-only mix (Rival Lines rule: no music, no ambience,
    # no SFX unless separately approved). The music and SFX stems are then written as true silence and the mixer passes them through.
    pol = script.get("audio", {})
    music_on, sfx_on = pol.get("music", True), pol.get("sfx", True)
    sfx_marks = [(ev["name"], ev["sfx"]) for ev in plan["events"] if "sfx" in ev] if sfx_on else []
    voice = np.frombuffer(bytes(buf), dtype=np.int16).astype(np.float64) / 32768.0
    rng = np.random.default_rng(7)
    sfx = synth_sfx(len(voice), events, sfx_marks, rng)
    bed = 0.012 * synth_bed(len(voice), script.get("music", {}).get("chord")) if music_on else np.zeros(len(voice))
    for name, sig in (("stem_voice", voice), ("stem_sfx", sfx), ("stem_music", bed)):
        pk = max(np.abs(sig).max(), 1e-9)
        sig = sig * (0.98 / pk) if pk > 0.98 else sig
        with wave.open(str(fd / "assets" / f"{name}.wav"), "wb") as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(RATE_HZ); w.writeframes((sig * 32767).astype(np.int16).tobytes())
    mixed = voice + sfx + bed
    peak = np.abs(mixed).max()
    if peak > 0.98:
        mixed *= 0.98 / peak
    wav = fd / "assets" / "voice.wav"
    with wave.open(str(wav), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(RATE_HZ); w.writeframes((mixed * 32767).astype(np.int16).tobytes())

    (fd / "data.js").write_text("window.TIMING=" + json.dumps({"duration": duration, "beats": beats, "events": events, "cues": cue_list}) + ";\n", encoding="utf-8")
    page = pathlib.Path(sys.argv[4]) if len(sys.argv) > 4 else HERE / "map.html"
    shutil.copy(page, fd / "page.html")
    html = (f'<!doctype html>\n<html>\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=1080, height=1920">\n</head>\n<body>\n'
            f'<section>\n  <iframe src="page.html#t=0,{duration}" at="0"></iframe>\n</section>\n'
            f'<section>\n  <audio src="assets/voice.wav" at="0"></audio>\n</section>\n</body>\n</html>\n')
    (fd / "film.html").write_text(html, encoding="utf-8")

    n_words = len(words_abs)
    speech_s = sum(w_["end"] - w_["start"] for w_ in words_abs)
    rep = {"voice": v, "tts": "edge-tts (unofficial Microsoft endpoint)", "total_s": duration, "within_35s": duration <= tm["max_total_s"],
           "words": n_words, "words_per_s_of_runtime": round(n_words / duration, 2), "first_word_s": words_abs[0]["start"],
           "last_word_end_s": speech_end, "beats": beats, "events": events, "cue_count": len(cues), "sfx_marks": len(sfx_marks), "audio_policy": {"music": music_on, "sfx": sfx_on, "ambience": False}, "max_cue_chars": max(len(" ".join(x["text"] for x in c)) for c in cues)}
    (fd / "assemble-report.json").write_text(json.dumps(rep, indent=1), encoding="utf-8")
    (fd / "words.json").write_text(json.dumps(words_abs, indent=1), encoding="utf-8")
    shutil.rmtree(tmp, ignore_errors=True)
    print(json.dumps({k: rep[k] for k in ("total_s", "within_35s", "words", "words_per_s_of_runtime", "first_word_s", "last_word_end_s")}))
    if duration > tm["max_total_s"]:
        sys.exit(2)


if __name__ == "__main__":
    main()
