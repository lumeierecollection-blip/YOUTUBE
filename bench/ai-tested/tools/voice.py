#!/usr/bin/env python3
"""Narration for the issue #37 benchmark: edge-tts (free, unofficial Microsoft endpoint, no key; disclosed) with word timings.
Tries the channel voice at each listed rate and keeps the first take whose speech ends by max_speech_end_s.
No other voice is ever substituted: if every rate fails, the step fails (no silent fallback).
Writes OUT/voice.mp3 (loudness-normalised to -18 LUFS, -1.5 dBTP) and OUT/words.json.
Usage: voice.py narration.json OUT
"""
import asyncio, json, pathlib, subprocess, sys, time


async def synth(text, voice, rate, mp3):
    import edge_tts
    words, audio = [], bytearray()
    c = edge_tts.Communicate(text, voice, rate=rate, boundary="WordBoundary")
    async for ch in c.stream():
        if ch["type"] == "audio":
            audio += ch["data"]
        elif ch["type"] == "WordBoundary":
            words.append({"w": ch["text"], "s": round(ch["offset"] / 1e7, 3), "e": round((ch["offset"] + ch["duration"]) / 1e7, 3)})
    mp3.write_bytes(bytes(audio))
    return words


def main(cfg_path, out):
    cfg = json.loads(pathlib.Path(cfg_path).read_text(encoding="utf-8"))
    out = pathlib.Path(out); out.mkdir(parents=True, exist_ok=True)
    raw = out / "voice-raw.wav"
    for rate in cfg["rates"]:
        words, sents = [], []
        t0 = 0.0
        # one call per sentence keeps sentence boundaries exact; a fixed 0.25 s pause joins them
        parts = []
        for i, s in enumerate(cfg["sentences"]):
            m = out / f"s{i}.mp3"
            for k in range(6):  # the free endpoint drops connections at times; retry the SAME voice, never another
                try:
                    ws = asyncio.run(synth(s, cfg["voice"], rate, m))
                    if ws:
                        break
                except Exception as e:  # noqa: BLE001
                    print(f"edge-tts attempt {k + 1} failed: {e}", file=sys.stderr)
                time.sleep(6 * (k + 1))
            else:
                raise SystemExit("edge-tts unavailable after 6 attempts; no other voice is substituted")
            p = out / f"s{i}.wav"  # decode once, so durations and joins are sample-exact (no mp3 padding drift)
            subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(m), "-ar", "48000", "-ac", "1", "-c:a", "pcm_s16le", str(p)], check=True)
            dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(p)]).decode())
            for w in ws:
                words.append({"w": w["w"], "s": round(w["s"] + t0, 3), "e": round(w["e"] + t0, 3), "sent": i})
            sents.append({"i": i, "s": round(t0, 3), "e": round(t0 + dur, 3), "speech_end": round(ws[-1]["e"] + t0, 3)})
            parts.append(p)
            t0 += dur + 0.25
        end = words[-1]["e"]
        print(f"rate {rate}: speech ends {end:.2f} s")
        if end <= cfg["max_speech_end_s"]:
            break
    else:
        raise SystemExit("narration too long at every allowed rate; shorten the script (no other voice is substituted)")
    lst = out / "concat.txt"
    sil = out / "sil.wav"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-i", "anullsrc=r=48000:cl=mono", "-t", "0.25", "-c:a", "pcm_s16le", str(sil)], check=True)
    lines = []
    for i, p in enumerate(parts):
        lines.append(f"file '{p.resolve()}'")
        if i < len(parts) - 1:
            lines.append(f"file '{sil.resolve()}'")
    lst.write_text("\n".join(lines) + "\n")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", str(lst), "-c:a", "pcm_s16le", str(raw)], check=True)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(raw), "-af", "loudnorm=I=-18:TP=-1.5:LRA=11", "-ar", "48000",
                    "-ac", "2", "-b:a", "192k", str(out / "voice.mp3")], check=True)
    (out / "words.json").write_text(json.dumps({"voice": cfg["voice"], "rate": rate, "engine": "edge-tts", "sentences": sents,
                                                "words": words}, indent=1), encoding="utf-8")
    print(json.dumps({"rate": rate, "speech_end": end, "n_words": len(words)}))


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
