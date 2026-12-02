#!/usr/bin/env python3
"""Transcribe the first seconds of a finished video's audio and write {"words": [[word, startSeconds], ...]}.

    python3 scripts/asr_opening.py <video.mp4> <out.json> [seconds=20]

Feeds scripts/gate-opening.mjs --asr (CHECK-REGISTER.md DIR-04). It transcribes what is actually in the mix,
not what the script says, which is the point: the script and the audio have disagreed before.
"""
import json
import subprocess
import sys
import tempfile
import os

src, out = sys.argv[1], sys.argv[2]
seconds = float(sys.argv[3]) if len(sys.argv) > 3 else 20.0

from faster_whisper import WhisperModel

with tempfile.TemporaryDirectory() as d:
    wav = os.path.join(d, "open.wav")
    subprocess.run(
        ["ffmpeg", "-loglevel", "error", "-y", "-t", str(seconds), "-i", src, "-vn", "-ac", "1", "-ar", "16000", wav],
        check=True,
    )
    model = WhisperModel("base.en", device="cpu", compute_type="int8")
    # vad_filter off: a voice that starts late or is clipped must show up as late or missing, not be trimmed away.
    segs, _ = model.transcribe(wav, language="en", word_timestamps=True, vad_filter=False, beam_size=1)
    words = [[w.word.strip(), round(w.start, 2)] for s in segs for w in (s.words or []) if w.word.strip()]

with open(out, "w", encoding="utf8") as f:
    json.dump({"source": os.path.basename(src), "engine": "faster-whisper base.en", "seconds": seconds, "words": words}, f)
print(f"{len(words)} words in the first {seconds:g} s")
