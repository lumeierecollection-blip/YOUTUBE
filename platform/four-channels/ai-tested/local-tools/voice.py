"""voice.py OUT_DIR : Kokoro reads lines with known traps, Whisper large-v3-turbo writes down what it hears."""
import os
import subprocess
import sys
import time

import soundfile as sf
from faster_whisper import WhisperModel
from kokoro_onnx import Kokoro

from common import save

out = sys.argv[1]
os.makedirs(out, exist_ok=True)
LINES = [
    ("plain", "Most people pay for a voice tool because the free ones used to sound like a satnav."),
    ("plain", "It was raining when the last train left, and nobody on the platform seemed surprised."),
    ("question", "You really read the whole contract before you signed it?"),
    ("money", "The plan costs $16.99 a month, or $203.88 over a year."),
    ("money", "It raised $1.2B in 2024, up from $350M."),
    ("date", "The bill dated 03/04/2026 is due on 1st May."),
    ("number", "Call 020 7946 0958 before 6:30pm."),
    ("number", "Version 3.10 came out after version 3.9."),
    ("spelling", "The bass player caught a bass, then took a bow and put down the bow."),
    ("spelling", "They will lead the team to the lead mine, where the wind makes it hard to wind the rope."),
    ("name", "Siobhan met Nguyen and Saoirse outside Worcester station."),
    ("name", "Xiaomi, Huawei and Hermès all sell watches."),
    ("abbreviation", "Dr. Adams lives on St. John's Dr. near the A40."),
    ("code", "Run npm install, then open localhost:3000/api in your browser."),
    ("unit", "The file is 12.1 GB and copies at 480 MB/s."),
    ("list", "You need three things: a microphone, a quiet room, and patience."),
]
k = Kokoro("/tmp/kk/kokoro-v1.0.onnx", "/tmp/kk/voices-v1.0.bin")
w = WhisperModel("large-v3-turbo", device="cpu", compute_type="int8")
rows, secs, spent = [], 0, 0
for i, (kind, text) in enumerate(LINES):
    for voice in ("af_heart", "am_michael"):
        t0 = time.time()
        a, sr = k.create(text, voice=voice, speed=1.0, lang="en-us")
        dt = time.time() - t0
        f = f"{out}/{i:02d}-{voice}"
        sf.write(f + ".wav", a, sr)
        heard = " ".join(s.text for s in w.transcribe(f + ".wav", language="en", beam_size=5)[0]).strip()
        subprocess.run(["ffmpeg", "-nostdin", "-y", "-v", "error", "-i", f + ".wav", "-b:a", "64k", f + ".mp3"], check=True)
        os.remove(f + ".wav")
        secs += len(a) / sr
        spent += dt
        rows.append({"file": os.path.basename(f) + ".mp3", "kind": kind, "voice": voice, "script": text, "heard": heard,
                     "phonemes": k.tokenizer.phonemize(text, "en-us"), "audio_seconds": round(len(a) / sr, 2), "seconds_taken": round(dt, 2)})
        print(kind, voice, "|", heard, flush=True)
save(out + "/voice.json", {"model": "Kokoro-82M (Apache-2.0) through kokoro-onnx", "times_faster_than_speech": round(secs / spent, 2), "lines": rows})
