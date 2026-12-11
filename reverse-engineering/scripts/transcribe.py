#!/usr/bin/env python3
"""faster-whisper transcription with word timestamps, plus plain descriptive stats (rate, pauses, sentence lengths). usage: transcribe.py <video> <outdir>"""
import json, os, re, subprocess, sys, pathlib
from faster_whisper import WhisperModel
v, out = sys.argv[1], pathlib.Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True)
wav = out / "audio16k.wav"; subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", v, "-vn", "-ac", "1", "-ar", "16000", str(wav)], check=True)
model = WhisperModel(os.environ.get("WHISPER_MODEL", "small"), device="cpu", compute_type="int8")
import wave, numpy as np
wf = wave.open(str(wav)); audio = np.frombuffer(wf.readframes(wf.getnframes()), dtype="<i2").astype("float32") / 32768.0; wf.close()   # decode ourselves: avoids faster-whisper/PyAV version mismatches
segs, info = model.transcribe(audio, word_timestamps=True, vad_filter=True, beam_size=1)
S, W = [], []
for s in segs:
    S.append({"start": round(s.start, 3), "end": round(s.end, 3), "text": s.text.strip(), "avg_logprob": round(s.avg_logprob, 3), "no_speech_prob": round(s.no_speech_prob, 3)})
    for w in s.words or []: W.append({"word": w.word.strip(), "start": round(w.start, 3), "end": round(w.end, 3), "p": round(w.probability, 3)})
dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", v], capture_output=True, text=True).stdout)
speech = sum(s["end"] - s["start"] for s in S); gaps = [b["start"] - a["end"] for a, b in zip(W, W[1:]) if b["start"] - a["end"] >= 0.5]
sent = [len(x.split()) for x in re.split(r"(?<=[.!?])\s+", " ".join(s["text"] for s in S)) if x.strip()]
stats = {"language": info.language, "language_probability": round(info.language_probability, 3), "model": os.environ.get("WHISPER_MODEL", "small"), "words": len(W), "duration_s": dur,
         "speech_s": round(speech, 1), "words_per_minute_over_speech": round(len(W) / (speech / 60), 1) if speech else None, "pauses_ge_0.5s": len(gaps),
         "median_sentence_words": sorted(sent)[len(sent) // 2] if sent else None, "caveat": "machine transcript, not checked against a human transcript"}
json.dump({"stats": stats, "segments": S, "words": W}, open(out / "transcript.json", "w"), indent=1, ensure_ascii=False)
wav.unlink(); print(json.dumps(stats))
if not W: print("no speech detected: transcript is empty"); sys.exit(10)   # PARTIAL: ran, nothing to validate
