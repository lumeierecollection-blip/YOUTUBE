#!/usr/bin/env python3
"""Gray Matter voice audition (issue 39). The same three GM-S1 lines in each free candidate voice, for the OWNER TO LISTEN.

Nothing here picks a voice. Numbers (pace, loudness, a speech-recognition pronunciation check) are recorded only so the
listener knows what each clip is; they are not a verdict. Every clip is loudness-matched to -18 LUFS so a louder clip
doesn't sound "better".

Pace: edge-tts and Kokoro are first read at their default speed, measured, then read again with the engine's own rate or
speed set to land near TARGET_WPM (no time-stretching). Gemini has no rate control; its pace is whatever it reads.

Two delivery modes are compared for Ryan, because GM-S1 synthesised each sentence separately and joined them with
identical 0.24 s gaps, which loses the voice's own phrasing across sentences:
  sentence = one request per sentence + fixed gaps (GM-S1's method)
  passage  = all three lines in one request, the voice's own pauses

usage: audition.py <script.json> <outdir>
"""
import json, os, sys, traceback

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(os.path.dirname(HERE), "heart"))
import tts_engines as T  # noqa: E402

TARGET_WPM = 155
LINES = ["s1", "s4", "s8"]
GB_STYLE = ("Read this as a calm science teacher explaining something to one curious person, in a natural British English "
            "accent, at a natural conversational pace of about 150 words a minute (not slow): warm and clear, real variation in pitch, a short breath at each comma, a clear stop at each "
            "full stop, and gentle weight on the one word in each sentence that matters. Never rushed, never dragging, never flat, never sing-song.")
CANDIDATES = [
    {"id": "A", "name": "ryan-as-gm-s1", "engine": "edge-tts", "voice": "en-GB-RyanNeural", "rate": "-10%", "mode": "sentence", "note": "exactly what GM-S1 used (baseline)"},
    {"id": "B", "name": "ryan-slower-sentence", "engine": "edge-tts", "voice": "en-GB-RyanNeural", "mode": "sentence", "note": "same method as GM-S1, slower pace only"},
    {"id": "C", "name": "ryan-slower-passage", "engine": "edge-tts", "voice": "en-GB-RyanNeural", "mode": "passage", "note": "slower pace, read in one go"},
    {"id": "D", "name": "sonia", "engine": "edge-tts", "voice": "en-GB-SoniaNeural", "mode": "passage", "note": "British female"},
    {"id": "E", "name": "libby", "engine": "edge-tts", "voice": "en-GB-LibbyNeural", "mode": "passage", "note": "British female, younger"},
    {"id": "F", "name": "kokoro-george", "engine": "kokoro", "voice": "bm_george", "mode": "passage", "note": "Kokoro British male, runs on the runner"},
    {"id": "G", "name": "kokoro-lewis", "engine": "kokoro", "voice": "bm_lewis", "mode": "passage", "note": "Kokoro British male"},
    {"id": "H", "name": "kokoro-emma", "engine": "kokoro", "voice": "bf_emma", "mode": "passage", "note": "Kokoro British female"},
    {"id": "I", "name": "gemini-rasalgethi", "engine": "gemini", "voice": "Rasalgethi", "mode": "passage", "style": GB_STYLE,
     "note": "Gemini TTS, the voice channel.json maps Ryan to; same keys the pipeline uses for Red Space Facts"},
]


def text_for(lines, engine):
    t = " ".join(s.get("tts", s["text"]) for s in lines).replace("lub-dub", "lub dub")
    return T.kokoro_text(t) if engine == "kokoro" else t


def synth_once(c, lines, d, tag, rate=None, speed=None):
    """One clip (trimmed, 48 kHz wav) for candidate c. Returns (wav_path, meta)."""
    meta = {}
    if c["mode"] == "sentence":
        parts = []
        gap = os.path.join(d, "gap.wav"); T.silence(gap, 0.24)
        for i, s in enumerate(lines):
            raw = os.path.join(d, f"{tag}-{s['id']}.mp3"); T.edge(c["voice"], text_for([s], c["engine"]), raw, rate or "+0%")
            w = os.path.join(d, f"{tag}-{s['id']}.wav"); T.trim(raw, w); parts.append(w)
            if i < len(lines) - 1:
                parts.append(gap)
        out = os.path.join(d, f"{tag}.wav"); T.concat(parts, out)
        return out, meta
    text = text_for(lines, c["engine"])
    raw = os.path.join(d, f"{tag}.raw" + (".mp3" if c["engine"] == "edge-tts" else ".wav"))
    if c["engine"] == "edge-tts":
        T.edge(c["voice"], text, raw, rate or "+0%")
    elif c["engine"] == "kokoro":
        T.kokoro_batch(c["voice"], [[text, raw]], speed or 1.0)
    else:
        meta = T.gemini(c["voice"], c.get("style", ""), text, raw)
    out = os.path.join(d, f"{tag}.wav"); T.trim(raw, out)
    return out, meta


def main():
    script, out = sys.argv[1], sys.argv[2]
    S = json.load(open(script))
    lines = [s for s in S["sentences"] if s["id"] in LINES]
    ref = " ".join(s["text"] for s in lines)
    n = len(T.words(ref))
    os.makedirs(os.path.join(out, "clips"), exist_ok=True)
    asr = None
    try:
        from faster_whisper import WhisperModel
        asr = WhisperModel("base.en", device="cpu", compute_type="int8")
    except Exception as e:  # noqa: BLE001
        print("ASR unavailable, pronunciation check skipped:", e)
    results = []
    for c in CANDIDATES:
        r = dict(c); r.pop("style", None)
        d = os.path.abspath(os.path.join(out, "work", c["id"])); os.makedirs(d, exist_ok=True)
        try:
            if c["engine"] == "edge-tts":
                r["edge_voice_list"] = T.edge_voice_list_note(c["voice"])
            rate, speed = c.get("rate"), None
            wav, meta = synth_once(c, lines, d, "first", rate=rate)
            first_wpm = round(n / T.speech_seconds(wav) * 60, 1)
            r["default_wpm"] = first_wpm
            if c["engine"] == "edge-tts" and not c.get("rate"):
                pct = round((TARGET_WPM / first_wpm - 1) * 100)
                rate = f"{pct:+d}%"
                wav, meta = synth_once(c, lines, d, "paced", rate=rate)
            elif c["engine"] == "kokoro":
                speed = round(min(1.15, max(0.75, TARGET_WPM / first_wpm)), 2)
                if abs(speed - 1.0) >= 0.02:
                    wav, meta = synth_once(c, lines, d, "paced", speed=speed)
                else:
                    speed = 1.0
            wpm = round(n / T.speech_seconds(wav) * 60, 1)
            final = os.path.join(d, "final.wav"); T.loudnorm(wav, final)
            name = f"{c['id']}-{c['name']}-{round(wpm)}wpm"
            mp3 = os.path.join(out, "clips", name + ".mp3")
            T.sh("ffmpeg", "-y", "-v", "error", "-i", final, "-c:a", "libmp3lame", "-b:a", "160k", mp3)
            r.update(ok=True, file=f"clips/{name}.mp3", rate=rate, speed=speed, wpm=wpm, seconds=round(T.dur(final), 2),
                     model=meta.get("model") or {"kokoro": "hexgrad/Kokoro-82M", "edge-tts": "Microsoft Edge online read-aloud"}[c["engine"]],
                     package_version={"edge-tts": T.pkg_version("edge-tts"), "kokoro": T.pkg_version("kokoro"), "gemini": None}[c["engine"]],
                     **T.measure(final))
            if asr:
                segs, _ = asr.transcribe(final, beam_size=5, language="en")
                hyp = " ".join(x.text.strip() for x in segs)
                hw = set(T.words(hyp))
                r["asr_heard"] = hyp
                r["key_terms_heard"] = {k: k in hw for k in ["lub", "dub", "tricuspid", "mitral", "stethoscope"]}
        except Exception as e:  # noqa: BLE001
            traceback.print_exc()
            r.update(ok=False, error=f"{type(e).__name__}: {e}"[-600:])
        print(json.dumps(r), flush=True)
        results.append(r)
    json.dump({"lines": [s["text"] for s in lines], "words": n, "target_wpm": TARGET_WPM, "loudness_target_lufs": -18,
               "candidates": results, "picked": None,
               "status": "UNVERIFIED: the owner listens and picks; no number here is approval"},
              open(os.path.join(out, "audition.json"), "w"), indent=1)
    ok = [r for r in results if r.get("ok")]
    print(f"{len(ok)}/{len(results)} candidates rendered")
    if not ok:
        raise SystemExit("no candidate rendered")


if __name__ == "__main__":
    main()
