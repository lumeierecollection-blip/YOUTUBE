#!/usr/bin/env python3
"""Long-form narration (issue #64): one edge-tts pass per chapter (free, no key), laid out on one timeline.
Usage: lf-voice.py plan.json OUTDIR
Writes OUTDIR/voice.wav (48 kHz mono, padded to the film length), OUTDIR/chXX.mp3 (raw chapter takes) and OUTDIR/timings.json:
  { voice, rate, words: [{text, start, end, ch}], chapters: [{id, start, end, audio_start, audio_end}], dur }
Layout (mirrored by lf-engine.mjs when it estimates): chapter.start = t; t += pre; audio; t += post; film dur = last end + tail.
Word timings are edge-tts WordBoundary events (100 ns units) offset by the chapter's audio start. The voice is never time-stretched."""
import asyncio, json, sys, pathlib, subprocess, time
import numpy as np
import edge_tts

SR = 48000
async def take(text, voice, rate, mp3):
    words, audio = [], bytearray()
    com = edge_tts.Communicate(text, voice, rate=rate, boundary="WordBoundary")
    async for ch in com.stream():
        if ch["type"] == "audio": audio += ch["data"]
        elif ch["type"] == "WordBoundary":
            s = ch["offset"] / 1e7; words.append({"text": ch["text"], "start": round(s, 3), "end": round(s + ch["duration"] / 1e7, 3)})
    mp3.write_bytes(bytes(audio)); return words

def decode(mp3):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(mp3), "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32)

def main(plan_path, out):
    plan_path = pathlib.Path(plan_path); plan = json.loads(plan_path.read_text()); here = plan_path.parent
    out = pathlib.Path(out); out.mkdir(parents=True, exist_ok=True)
    V, R = plan["voice"]["voice"], plan["voice"]["rate"]
    t, words, chapters, pieces = 0.0, [], [], []
    for ch in plan["chapters"]:
        text = (here / ch["file"]).read_text().strip(); mp3 = out / f"{ch['id']}.mp3"
        for i in range(4):
            try:
                w = asyncio.run(take(text, V, R, mp3))
                if w and mp3.stat().st_size > 1000: break
            except Exception as e: print("retry", ch["id"], e)
            time.sleep(8 * (i + 1))
        else: raise SystemExit(f"edge-tts failed for {ch['id']}")
        a = decode(mp3); dur = len(a) / SR
        n_txt = len(text.split())
        print(f"{ch['id']}: {len(w)} boundaries for {n_txt} words, {dur:.2f}s")
        c0 = t; t += ch.get("pre", plan.get("pre", .6)); a0 = t
        for x in w: words.append({"text": x["text"], "start": round(a0 + x["start"], 3), "end": round(a0 + x["end"], 3), "ch": ch["id"]})
        pieces.append((a0, a)); t = a0 + dur; a1 = t; t += ch.get("post", plan.get("post", .9))
        chapters.append({"id": ch["id"], "start": round(c0, 3), "end": round(t, 3), "audio_start": round(a0, 3), "audio_end": round(a1, 3), "take_s": round(dur, 3), "words_text": n_txt, "words_tts": len(w)})
    total = t + plan.get("tail", 1.5)
    buf = np.zeros(int(round(total * SR)) + SR, dtype=np.float32)
    for a0, a in pieces: i = int(round(a0 * SR)); buf[i:i + len(a)] += a
    buf = buf[:int(round(total * SR))]
    pcm = (np.clip(buf, -1, 1) * 32767).astype("<i2").tobytes()
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(SR), "-ac", "1", "-i", "-", str(out / "voice.wav")], input=pcm, check=True)
    (out / "timings.json").write_text(json.dumps({"voice": V, "rate": R, "words": words, "chapters": chapters, "dur": round(total, 3)}, indent=1))
    span = sum(c["audio_end"] - c["audio_start"] for c in chapters)
    m = {"chapters": len(chapters), "words": len(words), "film_s": round(total, 2), "speech_s": round(span, 2), "wpm_in_speech": round(len(words) / span * 60, 1)}
    (out / "voice-measures.json").write_text(json.dumps(m, indent=1)); print(m)

if __name__ == "__main__": main(*sys.argv[1:3])
