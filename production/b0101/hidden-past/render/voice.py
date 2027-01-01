"""voice.py <out-dir>: Gemini takes (one voice, one model, the Red Space route), transcribed with word times; the best is kept."""
import sys, os, json, time, difflib, re, base64, subprocess, pathlib, urllib.request
here = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(here, "..", "voice"))
import tts_engines as T
from faster_whisper import WhisperModel
import numpy as np
out = pathlib.Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
S = json.load(open(os.path.join(here, "..", "script.json"))); R = json.load(open(os.path.join(here, "request.json")))
text = " ".join(l["text"] for l in S["lines"])
W = WhisperModel("small.en", device="cpu", compute_type="int8")
norm = lambda s: re.sub(r"[^a-z0-9]+", " ", s.lower().replace("ten thousand", "10 000").replace("10,000", "10 000").replace("eighteen fifty nine", "1859").replace("apologised", "apologized")).split()
def judge(mp3):
    q = 'Listen to this narration. Reply with JSON only: {"accent":"...","natural_0_10":n,"varied_pitch_0_10":n,"defects":["..."]}'
    b = {"contents": [{"parts": [{"inlineData": {"mimeType": "audio/mpeg", "data": base64.b64encode(open(mp3, "rb").read()).decode()}}, {"text": q}]}], "generationConfig": {"responseMimeType": "application/json"}}
    for m in ["gemini-flash-latest", "gemini-3.5-flash-lite", "gemini-2.5-flash"]:
        for k in T.gemini_keys():
            try:
                r = urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{m}:generateContent", json.dumps(b).encode(), {"x-goog-api-key": k, "Content-Type": "application/json"})
                return {"model": m, **json.loads(json.loads(urllib.request.urlopen(r, timeout=120).read())["candidates"][0]["content"]["parts"][0]["text"])}
            except Exception as e: err = str(e)[:120]
    return {"error": err}
takes = {}
for i in range(R["takes"]):
    raw, wav = str(out / f"take{i}.raw.wav"), str(out / f"take{i}.wav")
    for attempt in range(4):
        try: how = T.gemini(R["voice"], "", text, raw, style_format="plain"); break
        except Exception as e: print("take", i, "attempt", attempt, e, flush=True); time.sleep(60 * (attempt + 1))
    else: continue
    T.trim(raw, wav); os.unlink(raw)
    pcm = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", wav, "-f", "f32le", "-ar", "16000", "-ac", "1", "-"], capture_output=True, check=True).stdout, np.float32)
    seg, _ = W.transcribe(pcm, word_timestamps=True, beam_size=5)
    ws = [dict(w=w.word.strip(), s=round(w.start, 3), e=round(w.end, 3)) for s in seg for w in s.words]
    mp3 = str(out / f"take{i}.mp3"); T.sh("ffmpeg", "-y", "-v", "error", "-i", wav, "-b:a", "128k", mp3)
    heard = " ".join(w["w"] for w in ws); match = difflib.SequenceMatcher(None, norm(text), norm(heard), autojunk=False).ratio(); d = T.dur(wav); j = judge(mp3)
    score = match * 100 + 2 * float(j.get("natural_0_10", 5)) - 4 * max(0, d - 45) - 4 * max(0, 36 - d) - (40 if len(ws) > 1.15 * len(text.split()) else 0)
    takes[f"take{i}"] = dict(how=how, voice=R["voice"], dur=d, match=round(match, 3), heard=heard, judge=j, score=round(score, 1), words=ws)
    print(i, d, match, j, heard, flush=True); time.sleep(20)
assert takes, "no Gemini take"
best = max(takes, key=lambda k: takes[k]["score"]); b = takes[best]
assert b["match"] >= .88, "narration does not match the script: " + b["heard"]
tempo = min(1.08, max(1.0, b["dur"] / 43))
T.sh("ffmpeg", "-y", "-v", "error", "-i", str(out / f"{best}.wav"), "-af", f"atempo={tempo:.4f}", "-ar", "48000", "-ac", "1", str(out / "voice.wav"))
words = [dict(w=w["w"], s=round(w["s"] / tempo, 3), e=round(w["e"] / tempo, 3)) for w in b["words"]]
json.dump(words, open(out / "words.json", "w"))
json.dump(dict(chosen=best, tempo=tempo, dur=T.dur(str(out / "voice.wav")), takes=takes), open(out / "takes.json", "w"), indent=1)
print("chosen", best, tempo)
