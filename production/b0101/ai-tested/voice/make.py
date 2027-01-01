"""Gemini TTS (existing free entitlement, repo secrets) -> several whole-script reads; faster-whisper word times; keeps every read with its transcript so the
choice is on record. usage: make.py script.json OUT"""
import sys, os, json, subprocess, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import tts_engines as T
S = json.load(open(sys.argv[1])); out = sys.argv[2]; os.makedirs(out, exist_ok=True)
text = " ".join(b["text"] for b in S["beats"]); log = []
from faster_whisper import WhisperModel
M = WhisperModel("small.en", device="cpu", compute_type="int8")
def pcm(p):
    return np.frombuffer(subprocess.check_output(["ffmpeg", "-v", "error", "-i", p, "-f", "f32le", "-ac", "1", "-ar", "16000", "-"]), np.float32)
# "director" notes were read aloud on 2026-12-29 (44-48 s for 90 words), and this model refuses systemInstruction, so only the script is sent
for v in S["voices"]:
    for k, mode in enumerate(("plain",) * S["reads"]):
        n = f"{v}-{k+1}"; p = f"{out}/{n}.wav"
        try:
            meta = T.gemini(v, "", text, p, T.GEMINI_MODEL, mode)
            segs, _ = M.transcribe(pcm(p), beam_size=5, language="en", word_timestamps=True)
            ws = [{"text": w.word.strip(), "start": round(w.start, 3), "end": round(w.end, 3)} for s in segs for w in s.words]
            json.dump(ws, open(f"{out}/{n}.words.json", "w"), indent=0)
            r = {"read": n, "model": meta["model"], "dur": round(T.dur(p), 2), "last_word": ws[-1]["end"], "heard": " ".join(w["text"] for w in ws)}
        except Exception as e:
            r = {"read": n, "error": str(e)[:300]}
        log.append(r); print(json.dumps(r), flush=True)
json.dump({"text": text, "reads": log}, open(f"{out}/voice-log.json", "w"), indent=1)
assert any("error" not in r for r in log)
