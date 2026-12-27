#!/usr/bin/env python3
"""Gray Matter narration, from ONE locked voice. No picking, no fallback.

Why (issue 39): GM-S1 (run 52031756927) tested six free voices and picked the one with the lowest speech-recognition word
error rate inside a 140-185 wpm window. That picked edge-tts en-GB-RyanNeural at -10%, reading 180.5 words a minute.
Recognition error measures intelligibility, not naturalness, so the rule rewarded a fast, flat read; and the same rule
could hand the channel a different voice on any run (Andrew, Ava, Kokoro) without anyone deciding it.

Now: the voice is whatever voice-lock.json names (engine, voice, rate or speed, model). If that exact engine and voice
cannot speak, the run FAILS; it never switches to another voice. The measured pace must sit inside the lock's window
(default 145-165 wpm, a natural explainer read); a script too long for that window fails with "shorten the script"
instead of being read faster. Every output records engine, voice, rate/speed, model and package version.

Automated checks are not approval: the audio stays UNVERIFIED until the owner listens.

usage: voice.py <script.json> <outdir>          (lock: $GM_VOICE_LOCK, default ../voice-lock.json from this file)
"""
import json, os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import tts_engines as T  # noqa: E402

GAP = 0.24            # silence between sentences
LEAD = 0.15           # silence before the first word
MAX_NARRATION = 33.4  # leaves room for a 0.6 s tail inside 35.0 s


def tts_text(s, engine):
    t = s.get("tts", s["text"]).replace("lub-dub", "lub dub")
    return T.kokoro_text(t) if engine == "kokoro" else t


def load_lock():
    path = os.environ.get("GM_VOICE_LOCK") or os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "voice-lock.json")
    lock = json.load(open(path))
    for k in ("engine", "voice"):
        if not lock.get(k):
            raise SystemExit(f"voice lock {path} has no {k}")
    if lock["engine"] not in ("edge-tts", "kokoro", "gemini"):
        raise SystemExit(f"voice lock {path}: unknown engine {lock['engine']}")
    return path, lock


def build(lock, S, out):
    d = os.path.abspath(os.path.join(out, "voice")); os.makedirs(d, exist_ok=True)
    eng, voice = lock["engine"], lock["voice"]
    gap = os.path.join(d, "gap.wav"); T.silence(gap, GAP)
    lead = os.path.join(d, "lead.wav"); T.silence(lead, LEAD)
    parts, timeline, t, meta = [lead], [], LEAD, {}
    ext = ".mp3" if eng == "edge-tts" else ".wav"
    raws = [os.path.join(d, f"{s['id']}.raw{ext}") for s in S["sentences"]]
    if eng == "edge-tts":
        if not T.edge_voice_exists(voice):
            raise SystemExit(f"locked voice {voice} is not offered by edge-tts today: failing, not switching voice")
        for s, raw in zip(S["sentences"], raws):
            T.edge(voice, tts_text(s, eng), raw, lock.get("rate", "+0%"))
    elif eng == "kokoro":
        T.kokoro_batch(voice, [[tts_text(s, eng), r] for s, r in zip(S["sentences"], raws)], float(lock.get("speed", 1.0)))
    else:
        for s, raw in zip(S["sentences"], raws):
            meta = T.gemini(voice, lock.get("style", ""), tts_text(s, eng), raw, lock.get("model", T.GEMINI_MODEL))
    for i, (s, raw) in enumerate(zip(S["sentences"], raws)):
        wav = os.path.join(d, f"{s['id']}.wav"); T.trim(raw, wav)
        L = T.dur(wav)
        timeline.append({"id": s["id"], "text": s["text"], "start": round(t, 3), "end": round(t + L, 3)})
        parts.append(wav); t += L
        if i < len(S["sentences"]) - 1:
            parts.append(gap); t += GAP
    full = os.path.join(d, "full.wav"); T.concat(parts, full)
    return full, timeline, t, meta


def main():
    script, out = sys.argv[1], sys.argv[2]
    os.makedirs(out, exist_ok=True)
    S = json.load(open(script))
    lock_path, lock = load_lock()
    try:
        full, tl, total, meta = build(lock, S, out)
    except SystemExit:
        raise
    except Exception as e:  # noqa: BLE001
        raise SystemExit(f"locked voice {lock['engine']}/{lock['voice']} failed: {type(e).__name__}: {e}. No fallback by design (issue 39).")
    n_words = len(T.words(" ".join(s["text"] for s in S["sentences"])))
    speech = sum(x["end"] - x["start"] for x in tl)
    wpm = round(n_words / speech * 60, 1)
    lo, hi = lock.get("wpm_window", [145, 165])
    record = {
        "engine": lock["engine"], "voice": lock["voice"], "rate": lock.get("rate"), "speed": lock.get("speed"),
        "model": meta.get("model") or {"kokoro": "hexgrad/Kokoro-82M", "edge-tts": "Microsoft Edge online read-aloud (no model id exposed)"}.get(lock["engine"]),
        "package_version": {"edge-tts": T.pkg_version("edge-tts"), "kokoro": T.pkg_version("kokoro")}.get(lock["engine"]),
        "lock_file": os.path.relpath(lock_path), "lock_status": lock.get("status"), "fallback": "none (fail-closed)",
        "words": n_words, "speech_s": round(speech, 2), "narration_s": round(total, 2), "wpm": wpm, "wpm_window": [lo, hi],
        "audio_status": "UNVERIFIED: needs the owner's listening review",
    }
    json.dump(record, open(os.path.join(out, "voice-test.json"), "w"), indent=1)
    print(json.dumps(record), flush=True)
    if not lo <= wpm <= hi:
        raise SystemExit(f"pace {wpm} wpm is outside the locked window {lo}-{hi}: change the rate in the lock or shorten the script; never read faster to fit")
    if total > MAX_NARRATION:
        raise SystemExit(f"narration {total:.2f} s is over {MAX_NARRATION} s at the locked pace: shorten the script ({n_words} words now)")
    wav = os.path.join(out, "narration.wav")
    record["loudnorm_first_pass"] = T.loudnorm(full, wav)
    T.sh("ffmpeg", "-y", "-v", "error", "-i", wav, "-c:a", "libmp3lame", "-b:a", "192k", os.path.join(out, "narration.mp3"))
    record.update(T.measure(wav))
    json.dump(record, open(os.path.join(out, "voice-test.json"), "w"), indent=1)
    json.dump({"voice": f"{lock['engine']}/{lock['voice']}", "sentences": tl, "total": round(total + 0.6, 3)},
              open(os.path.join(out, "timeline.json"), "w"), indent=1)
    print("voice", lock["engine"], lock["voice"], "wpm", wpm, "total", round(total + 0.6, 3))


if __name__ == "__main__":
    main()
