#!/usr/bin/env python3
"""Voice comparison for the v4 narrator: the real script spoken by three Kokoro voices with the same direction
(narration.json), plus the v3 voice (bm_george, one flat pass) as a reference. For each it records length, how much
the pitch moves (F0 spread in semitones, via Praat), pauses, speaking rate, and what a separate recogniser
(faster-whisper small.en) hears, including whether each name comes out right. The numbers are proxies for natural
delivery; the samples are there to be listened to. Writes <out>/voices/*.mp3 and <out>/voices/compare.json."""
import json, os, re, subprocess, sys

OUT = sys.argv[1]; VARIANTS = json.load(open(sys.argv[2])); HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, "..", "..", "..", ".."))
V = os.path.join(OUT, "voices"); os.makedirs(V, exist_ok=True)
sents = VARIANTS[0]
open(os.path.join(V, "script.txt"), "w").write(" ".join(s["text"] for s in sents) + "\n")
json.dump([{"scene": s["scene"], "text": s["text"]} for s in sents], open(os.path.join(V, "sentences.json"), "w"))
CANDS = [("A-am_michael", ["--voice", "am_michael"]), ("B-am_fenrir", ["--voice", "am_fenrir"]), ("C-am_michael+fenrir", ["--voice", "am_michael", "--blend", "am_fenrir:0.4"])]
NAMES = {"Kang": r"\bkang\b", "Majors": r"\bmajors\b", "Doom": r"\bdoom\b", "Feige": r"\bfeige\b", "Downey": r"\bdowney\b", "Quantumania": r"quantumania"}


def measure(mp3):
    import parselmouth, numpy as np
    snd = parselmouth.Sound(mp3); pitch = snd.to_pitch(time_step=0.01, pitch_floor=60, pitch_ceiling=300)
    f0 = pitch.selected_array["frequency"]; f0 = f0[f0 > 0]
    st = 12 * np.log2(f0 / np.median(f0))
    sil = subprocess.run(["ffmpeg", "-v", "info", "-i", mp3, "-af", "silencedetect=n=-38dB:d=0.12", "-f", "null", "-"], capture_output=True, text=True).stderr
    gaps = [float(x) for x in re.findall(r"silence_duration: ([0-9.]+)", sil)]
    dur = snd.get_total_duration()
    from faster_whisper import WhisperModel
    segs, _ = WhisperModel("small.en", device="cpu", compute_type="int8").transcribe(mp3, language="en", beam_size=5)
    segs = list(segs); heard = " ".join(s.text.strip() for s in segs)
    lp = float(np.mean([s.avg_logprob for s in segs])) if segs else None
    words = len(open(os.path.join(V, "script.txt")).read().split())
    return dict(seconds=round(dur, 2), pitch_spread_semitones=round(float(np.std(st)), 2), pitch_range_semitones=round(float(np.percentile(st, 95) - np.percentile(st, 5)), 2),
                pauses=len(gaps), longest_pause=round(max(gaps), 2) if gaps else 0, words_per_second=round(words / dur, 2), recogniser_heard=heard,
                recogniser_confidence=round(lp, 3) if lp is not None else None, names_heard={n: bool(re.search(r, heard, re.I)) for n, r in NAMES.items()})


rows = {}
for name, args in CANDS:
    mp3 = os.path.join(V, f"{name}.mp3")
    subprocess.run([sys.executable, os.path.join(HERE, "narrate.py"), *args, "--file", os.path.join(V, "script.txt"), "--sentences", os.path.join(V, "sentences.json"), "--mp3", mp3,
                    "--srt", os.path.join(V, f"{name}.srt"), "--words", os.path.join(V, f"{name}.words.json")], check=True)
    rows[name] = measure(mp3); print(name, json.dumps(rows[name])[:300])
ref = os.path.join(V, "ref-v3-bm_george.mp3")
subprocess.run([sys.executable, os.path.join(REPO, "platform/production/tts_kokoro.py"), "--voice", "bm_george", "--speed", "1.0", "--file", os.path.join(V, "script.txt"), "--mp3", ref,
                "--srt", os.path.join(V, "ref.srt"), "--words", os.path.join(V, "ref.words.json")], check=True)
rows["ref-v3-bm_george"] = measure(ref)
json.dump(rows, open(os.path.join(V, "compare.json"), "w"), indent=1)
