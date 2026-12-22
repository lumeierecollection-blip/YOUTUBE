"""speech.py LIBRISPEECH_DIR OUT_DIR : faster-whisper on known text, clean and noisy, then on audio where nobody speaks."""
import glob
import os
import random
import sys
import time

import numpy as np
import soundfile as sf
from faster_whisper import WhisperModel
from jiwer import process_words
from whisper_normalizer.english import EnglishTextNormalizer

from common import save

src, out = sys.argv[1:3]
os.makedirs(out, exist_ok=True)
N = EnglishTextNormalizer()
SR = 16000
refs = {}
for f in glob.glob(src + "/**/*.trans.txt", recursive=True):
    for line in open(f):
        k, t = line.strip().split(" ", 1)
        refs[k] = (os.path.join(os.path.dirname(f), k + ".flac"), t)
pick = sorted(random.Random(2026).sample(sorted(refs), 120))
audio = {k: sf.read(refs[k][0], dtype="float32")[0] for k in pick}
total = sum(len(a) for a in audio.values()) / SR
rng = np.random.default_rng(2026)
# "babble": eight other LibriSpeech readers talking at once, 5 dB below the reader. This is a noisy room, not a studio.
others = [sf.read(refs[k][0], dtype="float32")[0] for k in random.Random(7).sample(sorted(set(refs) - set(pick)), 8)]


def noisy(a, db=5):
    b = np.zeros(len(a), dtype="float32")
    for o in others:
        b += np.resize(o, len(a))
    return (a + b * np.sqrt((a ** 2).mean() / ((b ** 2).mean() * 10 ** (db / 10)))).astype("float32")


brown = np.cumsum(rng.standard_normal(60 * SR))
brown -= np.convolve(brown, np.ones(801) / 801, "same")
quiet = {"digital silence, 60 s": np.zeros(60 * SR, dtype="float32"),
         "room hum, 60 s": (0.02 * brown / np.abs(brown).max()).astype("float32"),
         "white noise, 60 s": (0.03 * rng.standard_normal(60 * SR)).astype("float32")}


def write(m, a, **kw):
    return " ".join(s.text for s in m.transcribe(a, language="en", beam_size=5, **kw)[0]).strip()


res = []
for size in ["tiny.en", "base.en", "small.en", "large-v3-turbo"]:
    m = WhisperModel(size, device="cpu", compute_type="int8", cpu_threads=os.cpu_count())
    row = {"model": size}
    for cond, fn in [("clean", lambda a: a), ("babble at 5 dB", noisy)]:
        given = {k: fn(audio[k]) for k in pick}
        t0 = time.time()
        hyp = {k: write(m, given[k]) for k in pick}
        dt = time.time() - t0
        w = process_words([N(refs[k][1]) for k in pick], [N(hyp[k]) for k in pick])
        row[cond] = {"word_error_rate": round(w.wer, 4), "words": w.hits + w.substitutions + w.deletions, "wrong": w.substitutions,
                     "missing": w.deletions, "added": w.insertions, "seconds_taken": round(dt, 1), "times_faster_than_speech": round(total / dt, 2),
                     "examples": [{"id": k, "said": refs[k][1].lower(), "heard": hyp[k]} for k in pick if N(refs[k][1]) != N(hyp[k])][:12]}
        print(size, cond, row[cond]["word_error_rate"], row[cond]["times_faster_than_speech"], flush=True)
    row["nobody_speaking"] = [{"audio": k, "voice_filter": v, "wrote": write(m, a, vad_filter=v)} for k, a in quiet.items() for v in (False, True)]
    print(row["nobody_speaking"], flush=True)
    res.append(row)
    save(out + "/speech.json", {"corpus": "LibriSpeech test-clean, CC BY 4.0, 120 utterances, seed 2026", "audio_seconds": round(total, 1), "results": res})
k = max(pick, key=lambda x: len(audio[x]))
sf.write(out + "/sample-clean.flac", audio[k], SR)
sf.write(out + "/sample-babble.flac", noisy(audio[k]), SR)
