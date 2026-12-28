#!/usr/bin/env python3
"""HF scene library: narration with word timing (runs on the GitHub runner; free engines only, no key).

Engines (fixed by script.json `voice`; there is never a silent fallback to another voice or engine):
  edge-tts  mode "whole"      one call for the whole text (The Last Clause final), words from WordBoundary events
  edge-tts  mode "sentences"  one call per beat, each trimmed to its speech and joined with pause_s (AI Tested final);
                              `rates` are tried in order until speech ends by max_speech_end_s
  kokoro    per beat (Rival Lines final): Kokoro-82M, leading/trailing silence trimmed (ffmpeg silenceremove, -50 dB),
            joined with gap_s (or a beat's pause_after), lead_s before the first beat; word times from Kokoro's token
            timestamps (shifted by the trimmed lead-in). If Kokoro gives no timestamps the words are spread by letters
            and words.json says "word_timing": "estimated".

Writes OUT/voice.wav (48 kHz mono, not normalised; the mix step levels it) and OUT/words.json:
  {"engine","voice","rate","words":[{"text","start","end","beat"}],"beats":[{"id","start","end"}],
   "speech_start","speech_end","total","word_timing"}
Usage: voice.py SCRIPT_JSON OUT
"""
import asyncio, json, os, pathlib, re, subprocess, sys, time

SR = 48000


def letters(s):
    return re.sub(r"[^a-z0-9]", "", s.lower())


def sh(*a, **k):
    return subprocess.run(list(a), check=True, **k)


def dur_of(p):
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(p)]).decode())


async def edge(text, voice, rate, mp3):
    import edge_tts
    words, audio = [], bytearray()
    c = edge_tts.Communicate(text, voice, rate=rate, boundary="WordBoundary")
    async for ch in c.stream():
        if ch["type"] == "audio":
            audio += ch["data"]
        elif ch["type"] == "WordBoundary":
            words.append({"text": ch["text"], "start": round(ch["offset"] / 1e7, 3), "end": round((ch["offset"] + ch["duration"]) / 1e7, 3)})
    pathlib.Path(mp3).write_bytes(bytes(audio))
    return words


def edge_retry(text, voice, rate, mp3, tries=None):
    tries = tries or int(os.environ.get("EDGE_TRIES", "6"))
    for k in range(tries):  # the free endpoint drops connections at times; retry the SAME voice, never another
        try:
            ws = asyncio.run(edge(text, voice, rate, mp3))
            if ws:
                return ws
        except Exception as e:  # noqa: BLE001
            print(f"edge-tts attempt {k + 1} failed: {e}", file=sys.stderr)
        time.sleep(min(75, 6 * (k + 1)))
    raise SystemExit(f"edge-tts unavailable after {tries} attempts; no other voice is substituted")


def assign_beats(words, beats):
    """Whole-text mode: give each spoken word the beat whose letters it falls in (cumulative letter count)."""
    bounds, acc = [], 0
    for b in beats:
        acc += len(letters(b["text"])); bounds.append(acc)
    acc = 0
    for w in words:
        mid = acc + len(letters(w["text"])) / 2; acc += len(letters(w["text"]))
        w["beat"] = next((i for i, x in enumerate(bounds) if mid <= x), len(beats) - 1)


def edge_whole(S, out):
    v = S["voice"]; text = " ".join(b["text"] for b in S["beats"])
    words = edge_retry(text, v["name"], v.get("rate", "+0%"), out / "voice-raw.mp3", v.get("tries"))
    assign_beats(words, S["beats"])
    sh("ffmpeg", "-v", "error", "-y", "-i", str(out / "voice-raw.mp3"), "-ar", str(SR), "-ac", "1", str(out / "voice.wav"))
    if v.get("beat_pauses") or v.get("lead_s"):
        words = air(words, S, out / "voice.wav")
    return words, v.get("rate", "+0%"), "edge-tts word boundaries" + (" (one call; beat pauses inserted)" if v.get("beat_pauses") else "")


def air(words, S, wav):
    """Issue #56 (long-form): ONE edge-tts call per chapter (the locked voice and its own prosody, one request so the free endpoint
    is not hammered), then designed air: lead_s of silence before the first word and each beat's pause_after (else pause_s) of
    silence added at the midpoint of the natural gap after it. Word times are shifted by exactly the silence inserted."""
    import numpy as np
    v = S["voice"]; lead = float(v.get("lead_s", 0.0)); dflt = float(v.get("pause_s", 0.0)) if v.get("beat_pauses") else 0.0
    raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", str(wav), "-f", "s16le", "-ac", "1", "-ar", str(SR), "-"])
    y = np.frombuffer(raw, dtype=np.int16)
    cuts = []  # (sample index, seconds of silence)
    for i, b in enumerate(S["beats"][:-1]):
        a = [w for w in words if w["beat"] == i]; c = [w for w in words if w["beat"] == i + 1]
        if not a or not c or not v.get("beat_pauses"):
            continue
        cuts.append(((a[-1]["end"] + c[0]["start"]) / 2, float(b.get("pause_after", dflt)), i))
    parts, last, add = [np.zeros(int(lead * SR), dtype=np.int16)], 0, {}
    shift = lead
    for t, sil, i in cuts:
        k = int(t * SR); parts.append(y[last:k]); parts.append(np.zeros(int(sil * SR), dtype=np.int16)); last = k
        add[i + 1] = sil
    parts.append(y[last:])
    acc, cum = 0.0, {}
    for j in range(len(S["beats"])):
        acc += add.get(j, 0.0); cum[j] = acc
    for w in words:
        d = lead + cum[w["beat"]]; w["start"] = round(w["start"] + d, 3); w["end"] = round(w["end"] + d, 3)
    out = np.concatenate(parts)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(SR), "-ac", "1", "-i", "-", str(wav)], input=out.tobytes(), check=True)
    print(f"air: lead {lead:.2f} s, {len(cuts)} beat pauses, +{sum(c[1] for c in cuts):.2f} s")
    return words


def edge_sentences(S, out):
    v = S["voice"]; pause = float(v.get("pause_s", 0.25)); rates = v.get("rates") or [v.get("rate", "+0%")]
    lead = float(v.get("lead_s", 0.0))  # issue #56: silence before the first word (a long-form chapter card holds over it)
    for ri, rate in enumerate(rates):
        words, parts, t0 = [], [], lead
        for i, b in enumerate(S["beats"]):
            m = out / f"b{i}.mp3"
            ws = edge_retry(b["text"], v["name"], rate, m)
            a = max(0.0, ws[0]["start"] - 0.05); e = min(dur_of(m), ws[-1]["end"] + 0.15)
            p = out / f"b{i}.wav"
            sh("ffmpeg", "-y", "-loglevel", "error", "-i", str(m), "-af", f"atrim={a:.3f}:{e:.3f},asetpts=PTS-STARTPTS", "-ar", str(SR), "-ac", "1", "-c:a", "pcm_s16le", str(p))
            d = dur_of(p)
            for w in ws:
                words.append({"text": w["text"], "start": round(w["start"] - a + t0, 3), "end": round(w["end"] - a + t0, 3), "beat": i})
            parts.append(p); t0 += d + float(b.get("pause_after", pause))
        end = words[-1]["end"]
        print(f"rate {rate}: speech ends {end:.2f} s")
        if end <= v.get("max_speech_end_s", 1e9) or ri == len(rates) - 1:
            break
    if end > v.get("hard_max_speech_end_s", v.get("max_speech_end_s", 1e9)):
        raise SystemExit("narration too long at every allowed rate; shorten the script (no other voice is substituted)")
    concat(parts, [float(b.get("pause_after", pause)) for b in S["beats"]], out / "voice.wav", lead)
    return words, rate, "edge-tts word boundaries"


def concat(parts, gaps, dst, lead):
    import numpy as np
    chunks = [np.zeros(int(lead * SR), dtype=np.int16)]
    for i, p in enumerate(parts):
        raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", str(p), "-f", "s16le", "-ac", "1", "-ar", str(SR), "-"])
        chunks.append(np.frombuffer(raw, dtype=np.int16))
        if i < len(parts) - 1:
            chunks.append(np.zeros(int(gaps[i] * SR), dtype=np.int16))
    y = np.concatenate(chunks)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(SR), "-ac", "1", "-i", "-", str(dst)], input=y.tobytes(), check=True)


def kokoro(S, out):
    import numpy as np, soundfile as sf
    from kokoro import KPipeline
    v = S["voice"]; ksr = 24000
    kp = KPipeline(lang_code=v.get("lang_code", "b"), repo_id=v.get("model", "hexgrad/Kokoro-82M"))
    lead, gap = float(v.get("lead_s", 0.25)), float(v.get("gap_s", 0.22))
    words, parts, gaps, t, estimated = [], [], [], lead, False
    for i, b in enumerate(S["beats"]):
        audio, toks, off = [], [], 0.0
        for r in kp(b["text"], voice=v["name"], speed=float(v.get("speed", 1.0))):
            a = r.audio.numpy() if hasattr(r.audio, "numpy") else np.asarray(r.audio)
            for tk in (getattr(r, "tokens", None) or []):
                if getattr(tk, "start_ts", None) is not None and getattr(tk, "end_ts", None) is not None and letters(tk.text):
                    toks.append({"text": tk.text, "start": off + tk.start_ts, "end": off + tk.end_ts})
            audio.append(a); off += len(a) / ksr
        if not audio:
            raise SystemExit(f"kokoro returned no audio: {b['text']}")
        raw, f1, f2 = out / f"b{i}-raw.wav", out / f"b{i}-a.wav", out / f"b{i}.wav"
        sf.write(raw, np.concatenate(audio), ksr)
        # same trim as the Rival Lines final (silenceremove at -50 dB), done in two passes so the lead-in cut is known
        sh("ffmpeg", "-y", "-v", "error", "-i", str(raw), "-af", "silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.04", "-ar", str(ksr), "-ac", "1", str(f1))
        cut = len(sf.read(raw)[0]) / ksr - len(sf.read(f1)[0]) / ksr
        sh("ffmpeg", "-y", "-v", "error", "-i", str(f1), "-af", "areverse,silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.06,areverse", "-ar", str(SR), "-ac", "1", str(f2))
        d = len(sf.read(f2)[0]) / SR
        if not toks:  # no timestamps from the model: spread by letters (marked estimated)
            estimated = True
            ws = [x for x in b["text"].split() if letters(x)]; tot = sum(len(letters(x)) for x in ws); acc = 0
            for x in ws:
                n = len(letters(x)); toks.append({"text": x, "start": cut + (d * acc / tot), "end": cut + d * (acc + n) / tot}); acc += n
        for w in toks:
            words.append({"text": w["text"], "start": round(max(0.0, w["start"] - cut) + t, 3), "end": round(min(d, max(0.0, w["end"] - cut)) + t, 3), "beat": i})
        g = float(b.get("pause_after", gap)); parts.append(f2); gaps.append(g); t += d + g
    concat(parts, gaps, out / "voice.wav", lead)
    return words, f"speed {v.get('speed', 1.0)}", "estimated (letters)" if estimated else "kokoro token timestamps"


def main(script, out):
    S = json.loads(pathlib.Path(script).read_text(encoding="utf-8")); out = pathlib.Path(out); out.mkdir(parents=True, exist_ok=True)
    v = S["voice"]
    if v["engine"] == "edge-tts":
        words, rate, how = (edge_whole if v.get("mode", "whole") == "whole" else edge_sentences)(S, out)
    elif v["engine"] == "kokoro":
        words, rate, how = kokoro(S, out)
    else:
        raise SystemExit(f"unknown voice engine {v['engine']}")
    if len(words) < 10:
        raise SystemExit(f"only {len(words)} word timings")
    beats = []
    for i, b in enumerate(S["beats"]):
        ws = [w for w in words if w["beat"] == i]
        if not ws:
            raise SystemExit(f"beat {b['id']} has no spoken words")
        beats.append({"id": b["id"], "start": ws[0]["start"], "end": ws[-1]["end"]})
    speech_end = words[-1]["end"]
    total = round(speech_end + float(S.get("tail_s", 1.0)), 1)
    total = max(total, round(dur_of(out / "voice.wav"), 1))
    lim = float(S.get("max_total_s", 35.0))
    if total > lim:
        raise SystemExit(f"total {total} s is over {lim} s: cut words, do not speed up the voice")
    if total < 15.0 and S.get("format", "shorts") == "shorts":  # long-form chapters (format "long") have no floor
        raise SystemExit(f"total {total} s is under the 15 s Shorts floor")
    W = {"engine": v["engine"], "voice": v.get("name"), "rate": rate, "word_timing": how, "words": words, "beats": beats,
         "speech_start": words[0]["start"], "speech_end": speech_end, "total": total}
    (out / "words.json").write_text(json.dumps(W, indent=1), encoding="utf-8")
    print(json.dumps({"total": total, "speech_end": speech_end, "words": len(words), "rate": rate, "word_timing": how}))


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
