"""Narration with the Red Space Facts voice (Gemini Charon, plain text). usage: voice_gemini.py script.json OUTDIR
Up to three reads; keeps the first that fits 30 s. Writes OUTDIR/voice.wav and words.json (script words, timed by the repo's aligner)."""
import json, os, subprocess, sys, time
S = json.load(open(sys.argv[1])); O = sys.argv[2]; os.makedirs(O, exist_ok=True)
text = " ".join(b["text"] for b in S["beats"]); open(f"{O}/narration.txt", "w", encoding="utf-8").write(text)
best = None
for k in (1, 2, 3):
    r = subprocess.run([sys.executable, "src/utils/tts_gemini.py", "--voice", "Charon", "--file", f"{O}/narration.txt", "--mp3", f"{O}/take{k}.mp3", "--srt", f"{O}/take{k}.srt", "--words", f"{O}/take{k}.json"])
    if r.returncode == 0:
        J = json.load(open(f"{O}/take{k}.json")); W = J["words"] if isinstance(J, dict) else J
        end = W[-1]["end"]
        if len(W) == len(text.split()) and (best is None or end < best[0]): best = (end, k, W)
        if best and best[0] <= 29.4: break
    time.sleep(20)
if not best or best[0] > 33: raise SystemExit(f"no usable Charon read: {best and best[:2]}")
end, k, W = best
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", f"{O}/take{k}.mp3", "-ar", "24000", "-ac", "1", f"{O}/voice.wav"], check=True)
words, beats, i = [], [], 0
for n, b in enumerate(S["beats"]):
    toks = b["text"].split(); got = W[i:i + len(toks)]; i += len(toks)
    words += [{"text": t, "start": w["start"], "end": w["end"], "beat": n} for t, w in zip(toks, got)]
    beats.append({"id": b["id"], "start": got[0]["start"], "end": got[-1]["end"]})
json.dump({"engine": "gemini", "voice": "Charon", "rate": "plain", "word_timing": "faster-whisper alignment", "words": words, "beats": beats, "speech_start": words[0]["start"], "speech_end": end, "total": round(end + .55, 3)}, open(f"{O}/words.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print("take", k, "seconds", end)
