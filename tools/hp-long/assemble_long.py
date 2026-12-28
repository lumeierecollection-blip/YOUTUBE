#!/usr/bin/env python3
"""Hidden Past long-form: narration (edge-tts, locked voice), word timing, event times, stems, film.html (1920x1080).
Usage: assemble_long.py SCRIPT.json PLAN.json FILM_DIR PAGE.html
Forked from tools/hp-assemble/assemble.py (the approved Short route) for 16:9 long-form:
  - no 35 s cap; each beat may carry "pause_before" seconds of silence (silence before a reveal)
  - the original generated SFX of the Short route (whoosh etc.), sparse
  - an original generated atmospheric music bed (no samples, no licence needed) whose intensity follows the chapters
    and which drops out around the marked reveals; kept as its own stem (stem_music.wav) for the stem mix
  - chapters.json: chapter start/end times (render chunks are cut at chapter boundaries)
"""
import asyncio, json, pathlib, shutil, subprocess, sys, time, wave
import numpy as np
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent / "hp-assemble"))
from assemble import synth, pcm, ts, clean, synth_sfx, RATE_HZ  # noqa: E402


def music_bed(n, beats, chapters, cfg, events):
    """Original pad: detuned triads per chapter, filtered air, a low pulse that grows with the stakes; drops before reveals."""
    sr = RATE_HZ; tt = np.arange(n) / sr; dur = n / sr
    chords = cfg.get("chords", {})
    inten = np.zeros(n); y = np.zeros(n)
    rng = np.random.default_rng(11)
    for ch in chapters:
        i0, i1 = int(ch["start"] * sr), min(n, int(ch["end"] * sr) + int(2.5 * sr))
        seg_t = tt[i0:i1] - ch["start"]; m = len(seg_t)
        if m <= 0:
            continue
        lvl = cfg.get("intensity", {}).get(ch["id"], 0.5)
        notes = chords.get(ch["id"], [73.42, 110.0, 146.83, 174.61])
        sig = np.zeros(m)
        for k, f in enumerate(notes):
            for det in (-0.12, 0.0, 0.13):
                ph = rng.uniform(0, 6.28)
                sig += (0.55 if k == 0 else 0.32) * (np.sin(2 * np.pi * (f + det) * seg_t + ph) + 0.18 * np.sin(2 * np.pi * 2 * (f + det) * seg_t + ph))
        sig *= 0.82 + 0.18 * np.sin(2 * np.pi * 0.07 * seg_t + k)
        if lvl >= 0.7:   # low pulse, heartbeat-slow, only where the stakes rise
            pulse = np.maximum(0, np.sin(2 * np.pi * 0.9 * seg_t)) ** 8
            sig += (lvl - 0.6) * 2.2 * np.sin(2 * np.pi * notes[0] / 2 * seg_t) * pulse
        env = np.minimum(1, np.minimum(seg_t / 2.5, (m / sr - seg_t) / 2.5))
        y[i0:i1] += sig * env * (0.35 + 0.65 * lvl)
    air = np.convolve(rng.standard_normal(n), np.ones(60) / 60, mode="same") * 0.6
    y = y / (np.abs(y).max() + 1e-9) + air * 0.08
    # drop-outs: music fades to silence for the reveal windows, then returns
    gain = np.ones(n)
    for d in cfg.get("drops", []):
        a = events.get(d["from"]); b = events.get(d["to"])
        if a is None or b is None:
            continue
        ia, ib = int(a * sr), int(b * sr); fade = int(0.8 * sr)
        gain[max(0, ia - fade):ia] = np.minimum(gain[max(0, ia - fade):ia], np.linspace(1, 0, ia - max(0, ia - fade)))
        gain[ia:ib] = 0; gain[ib:ib + fade] = np.minimum(gain[ib:ib + fade], np.linspace(0, 1, len(gain[ib:ib + fade])))
    fade = np.minimum(1, np.minimum(tt / 3, (dur - tt) / 3))
    return y * gain * fade


def main():
    script = json.load(open(sys.argv[1], encoding="utf-8"))
    plan = json.load(open(sys.argv[2], encoding="utf-8"))
    fd = pathlib.Path(sys.argv[3]); page = pathlib.Path(sys.argv[4])
    (fd / "assets").mkdir(parents=True, exist_ok=True)
    tmp = fd / "tts"; tmp.mkdir(exist_ok=True)
    v, tm = script["voice"], script["timing"]
    PRE, POST = 0.03, 0.08
    buf = bytearray(); t = 0.0; beats, words_abs = {}, []; sent_i = 0
    for bi, b in enumerate(script["beats"]):
        pb = b.get("pause_before", 0.0)
        if pb:
            buf += b"\x00\x00" * int(pb * RATE_HZ); t += pb
        b_start = None
        for si, sent in enumerate(b["sentences"]):
            mp3 = tmp / f"s{sent_i}.mp3"; sent_i += 1
            for attempt in range(9):
                try:
                    wb = asyncio.run(synth(sent, v["name"], v["rate"], mp3)); break
                except Exception as e:
                    print(f"tts sentence {sent_i - 1} attempt {attempt + 1} failed: {type(e).__name__}", file=sys.stderr)
                    if attempt == 8:
                        raise
                    time.sleep(min(60, 8 * (attempt + 1)))
            toks = sent.split(); aligned, k = [], 0
            for text_b, a_, e_ in wb:
                nn = len(text_b.split())
                for i in range(nn):
                    if k < len(toks):
                        aligned.append((toks[k], a_ + (e_ - a_) * i / nn, a_ + (e_ - a_) * (i + 1) / nn)); k += 1
            if k != len(toks):
                raise SystemExit(f"{b['id']}: {len(toks)} script tokens but boundaries cover {k}")
            wb = aligned; raw = pcm(mp3)
            a0 = max(0.0, wb[0][1] - PRE); a1 = wb[-1][2] + POST
            seg = raw[int(a0 * RATE_HZ) * 2:int(a1 * RATE_HZ) * 2]; lead = wb[0][1] - a0
            buf += seg
            if b_start is None:
                b_start = t + lead
            for tk, a, e in wb:
                words_abs.append({"beat": b["id"], "si": si, "text": tk, "start": round(t + (a - a0), 3), "end": round(t + (e - a0), 3)})
            t += len(seg) / 2 / RATE_HZ
            last_end = words_abs[-1]["end"]
            last_beat = bi + 1 == len(script["beats"])
            gap = tm["within_beat_gap_s"] if si + 1 < len(b["sentences"]) else (0.0 if last_beat else tm["between_beat_gap_s"])
            buf += b"\x00\x00" * int(gap * RATE_HZ); t += gap
        beats[b["id"]] = {"start": round(b_start, 3), "end": round(last_end, 3), "chapter": b["chapter"]}
    tail = tm["tail_s"]; buf += b"\x00\x00" * int(tail * RATE_HZ); duration = round(t + tail, 3)
    # captions file for YouTube (not burned in): sentence-sized cues of at most ~42 characters
    cues, cur = [], []
    for w_ in words_abs:
        if cur and (w_["beat"] != cur[0]["beat"] or w_["si"] != cur[0]["si"] or len(" ".join(x["text"] for x in cur + [w_])) > 42):
            cues.append(cur); cur = []
        cur.append(w_)
        if cur[-1]["text"][-1:] in ".?!":
            cues.append(cur); cur = []
    if cur:
        cues.append(cur)
    out = ["WEBVTT", ""]
    for i, c in enumerate(cues):
        end = c[-1]["end"] + 0.25
        if i + 1 < len(cues):
            end = min(end, cues[i + 1][0]["start"])
        out += [f"{ts(c[0]['start'])} --> {ts(end)}", " ".join(x["text"] for x in c), ""]
    (fd / "assets" / "voice.vtt").write_text("\n".join(out), encoding="utf-8")
    events = {}
    for ev in plan["events"]:
        if "at_beat_start" in ev:
            events[ev["name"]] = round(beats[ev["at_beat_start"]]["start"] + ev.get("offset", 0.0), 3); continue
        if "at_beat_end" in ev:
            events[ev["name"]] = round(beats[ev["at_beat_end"]]["end"] + ev.get("offset", 0.0), 3); continue
        cand = [w_ for w_ in words_abs if w_["beat"] == ev["beat"] and clean(w_["text"]) == ev["word"].lower()]
        if len(cand) < ev.get("nth", 1):
            raise SystemExit(f"event {ev['name']}: word '{ev['word']}' not found in {ev['beat']}")
        events[ev["name"]] = round(cand[ev.get("nth", 1) - 1]["start"] + ev.get("offset", 0.0), 3)
    # chapters: from the first beat of each chapter (minus its pause) to the next chapter's start
    chapters, order = [], []
    for b in script["beats"]:
        if not order or order[-1] != b["chapter"]:
            order.append(b["chapter"])
    for ci, cid in enumerate(order):
        first = next(b for b in script["beats"] if b["chapter"] == cid)
        st = 0.0 if ci == 0 else beats[first["id"]]["start"] - first.get("pause_before", 0.0) - 0.4
        chapters.append({"id": cid, "start": round(st, 3)})
    for ci, c in enumerate(chapters):
        c["end"] = chapters[ci + 1]["start"] if ci + 1 < len(chapters) else duration
    sfx_marks = [(ev["name"], ev["sfx"]) for ev in plan["events"] if "sfx" in ev]
    voice = np.frombuffer(bytes(buf), dtype=np.int16).astype(np.float64) / 32768.0
    sfx = synth_sfx(len(voice), events, sfx_marks, np.random.default_rng(7))
    mcfg = script.get("music", {})
    bed = music_bed(len(voice), beats, chapters, mcfg, events) if mcfg.get("enabled") else np.zeros(len(voice))
    for name, sig in (("stem_voice", voice), ("stem_sfx", sfx), ("stem_music", bed * 0.25)):
        pk = max(np.abs(sig).max(), 1e-9); sig = sig * (0.98 / pk) if pk > 0.98 else sig
        with wave.open(str(fd / "assets" / f"{name}.wav"), "wb") as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(RATE_HZ); w.writeframes((sig * 32767).astype(np.int16).tobytes())
    (fd / "data.js").write_text("window.TIMING=" + json.dumps({"duration": duration, "beats": beats, "events": events}) + ";\n", encoding="utf-8")
    shutil.copy(page, fd / "page.html")
    html = (f'<!doctype html>\n<html>\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=1920, height=1080">\n</head>\n<body>\n'
            f'<section>\n  <iframe src="page.html#t=0,{duration}" at="0"></iframe>\n</section>\n</body>\n</html>\n')
    (fd / "film.html").write_text(html, encoding="utf-8")
    (fd / "chapters.json").write_text(json.dumps(chapters, indent=1))
    n_words = len(words_abs)
    rep = {"voice": v, "tts": "edge-tts (unofficial Microsoft endpoint)", "total_s": duration, "words": n_words,
           "wpm": round(n_words / (sum(w_["end"] - w_["start"] for w_ in words_abs) / 60), 1), "words_per_min_of_runtime": round(n_words / duration * 60, 1),
           "first_word_s": words_abs[0]["start"], "last_word_end_s": words_abs[-1]["end"], "chapters": chapters, "beats": beats, "events": events,
           "sfx_marks": len(sfx_marks), "music_bed": "original generated pad" if mcfg.get("enabled") else None}
    (fd / "assemble-report.json").write_text(json.dumps(rep, indent=1), encoding="utf-8")
    (fd / "words.json").write_text(json.dumps(words_abs, indent=1), encoding="utf-8")
    shutil.rmtree(tmp, ignore_errors=True)
    print(json.dumps({k: rep[k] for k in ("total_s", "words", "wpm", "words_per_min_of_runtime")}), json.dumps(chapters))


if __name__ == "__main__":
    main()
