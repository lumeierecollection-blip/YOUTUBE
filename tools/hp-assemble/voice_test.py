#!/usr/bin/env python3
"""Measure candidate edge-tts voices on a production's real script before choosing one.
Usage: voice_test.py VOICE_TEST.json OUT_DIR
VOICE_TEST.json: {"voices": [{"name": "en-GB-RyanNeural", "rate": "+0%"}], "sentences": ["...", "..."], "gap_s": 0.14}
Writes OUT_DIR/<voice>_<rate>.mp3 (sentences joined with the gap, as assemble.py does) and OUT_DIR/voice-test.json with
words, speech seconds, words per second and the estimated total. The numbers say nothing about how natural a voice sounds;
a person still has to listen."""
import asyncio, json, pathlib, subprocess, sys, time


async def synth(text, voice, rate, mp3):
    import edge_tts
    com = edge_tts.Communicate(text, voice, rate=rate, boundary="WordBoundary")
    wb = []
    with open(mp3, "wb") as f:
        async for ch in com.stream():
            if ch["type"] == "audio":
                f.write(ch["data"])
            elif ch["type"] == "WordBoundary":
                wb.append((ch["offset"] / 1e7, (ch["offset"] + ch["duration"]) / 1e7))
    return wb


def main():
    spec = json.load(open(sys.argv[1], encoding="utf-8"))
    out = pathlib.Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True)
    gap = spec.get("gap_s", 0.14)
    res = []
    for v in spec["voices"]:
        tag = f"{v['name']}_{v['rate'].replace('%', 'pc').replace('+', 'p').replace('-', 'm')}"
        parts, speech, words = [], 0.0, 0
        for i, s in enumerate(spec["sentences"]):
            mp3 = out / f"{tag}_{i}.mp3"
            for a in range(5):
                try:
                    wb = asyncio.run(synth(s, v["name"], v["rate"], mp3)); break
                except Exception as e:
                    print("tts retry", e, file=sys.stderr); time.sleep(4 * (a + 1))
            a0, a1 = max(0, wb[0][0] - 0.03), wb[-1][1] + 0.08
            seg = out / f"{tag}_{i}.wav"
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(mp3), "-ss", f"{a0:.3f}", "-to", f"{a1:.3f}", "-ar", "24000", "-ac", "1", str(seg)], check=True)
            parts.append(seg); speech += a1 - a0; words += len(s.split()); mp3.unlink()
        lst = out / f"{tag}.txt"
        sil = out / "gap.wav"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", "anullsrc=r=24000:cl=mono", "-t", str(gap), str(sil)], check=True)
        lst.write_text("".join(f"file '{p.name}'\nfile 'gap.wav'\n" for p in parts))
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(lst), "-c:a", "libmp3lame", "-b:a", "128k", str(out / f"{tag}.mp3")], check=True)
        for p in parts: p.unlink()
        lst.unlink()
        total = speech + gap * (len(parts) - 1) + 0.8
        res.append({"voice": v["name"], "rate": v["rate"], "words": words, "speech_s": round(speech, 2), "words_per_s_speech": round(words / speech, 2),
                    "est_total_s_with_gaps_and_tail": round(total, 2), "file": f"{tag}.mp3"})
        print(res[-1])
    (out / "gap.wav").unlink(missing_ok=True)
    (out / "voice-test.json").write_text(json.dumps({"sentences": spec["sentences"], "results": res}, indent=1), encoding="utf-8")


if __name__ == "__main__":
    main()
