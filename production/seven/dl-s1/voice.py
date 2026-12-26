#!/usr/bin/env python3
"""Narration for DL-S1 with edge-tts (free, no key). Writes <out>/narration.mp3 + <out>/timings.json (word starts/ends, s).
Usage: voice.py narration.txt OUTDIR VOICE RATE [sample-only]
Word timings come from edge-tts WordBoundary events (offsets in 100 ns units)."""
import asyncio, json, sys, pathlib
import edge_tts

async def main(txt, out, voice, rate):
    out = pathlib.Path(out); out.mkdir(parents=True, exist_ok=True)
    text = pathlib.Path(txt).read_text().strip()
    words, audio = [], bytearray()
    com = edge_tts.Communicate(text, voice, rate=rate, boundary="WordBoundary")
    async for ch in com.stream():
        if ch["type"] == "audio": audio += ch["data"]
        elif ch["type"] == "WordBoundary":
            s = ch["offset"] / 1e7; words.append({"text": ch["text"], "start": round(s, 3), "end": round(s + ch["duration"] / 1e7, 3)})
    (out / "narration.mp3").write_bytes(bytes(audio))
    (out / "timings.json").write_text(json.dumps({"voice": voice, "rate": rate, "words": words}, indent=1))
    print(voice, rate, len(words), "words, last end", words[-1]["end"] if words else None)

if __name__ == "__main__":
    asyncio.run(main(*sys.argv[1:5]))
