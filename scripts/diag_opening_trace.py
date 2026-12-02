#!/usr/bin/env python3
"""Diagnostic for the missing opening figure (rival-lines 2fpY-wOByro). Voice stage only; no video is rendered and nothing is published.

    python3 scripts/diag_opening_trace.py --voice Charon --style "..." --file section0.txt --out out/diag --takes 3

For each take it runs the SAME functions src/utils/tts_gemini.py runs, one at a time, and transcribes the first seconds after each:
  1 raw Gemini audio -> mp3 with the dead-air filter (synth + to_mp3)
  2 align() the script to a transcript of that mp3, then lead_cut() on the first script word's start
  3 the mp3 after the lead cut, if one was made
  4 the loudnorm pass make-voice.mjs applies next
Nothing is patched: this only reports where the first script words stop being audible.
"""
import argparse
import json
import os
import subprocess
import sys
import time

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "src", "utils"))
import tts_gemini as T  # noqa: E402
from faster_whisper import WhisperModel  # noqa: E402

p = argparse.ArgumentParser()
p.add_argument("--voice", required=True)
p.add_argument("--style", default="")
p.add_argument("--file", required=True)
p.add_argument("--out", required=True)
p.add_argument("--takes", type=int, default=3)
a = p.parse_args()
os.makedirs(a.out, exist_ok=True)
text = open(a.file, encoding="utf8").read()
model = WhisperModel("base.en", device="cpu", compute_type="int8")


def heard(mp3, seconds=12.0):
    """Words in the first `seconds` of the file, from a transcript with the voice-activity filter off so a late start shows as a late start."""
    segs, _ = model.transcribe(mp3, word_timestamps=True, language="en", beam_size=1, vad_filter=False)
    return [[w.word.strip(), round(w.start, 2)] for s in segs for w in (s.words or []) if w.start < seconds and w.word.strip()]


def mentions_figure(ws):
    flat = " ".join(w for w, _ in ws[:10]).lower()
    return any(k in flat for k in ("45", "forty", "percent", "%"))


report = {"script_opening": " ".join(text.split()[:12]), "voice": a.voice, "takes": []}
for n in range(1, a.takes + 1):
    t = {"take": n}
    try:
        mime, data, model_name = T.synth(text, a.voice, a.style)
    except Exception as e:  # noqa: BLE001
        t["error"] = f"synth failed: {e}"
        report["takes"].append(t)
        continue
    t["model"] = model_name
    mp3 = os.path.join(a.out, f"take{n}.1-raw.mp3")
    T.to_mp3(mime, data, mp3)
    t["1_raw"] = {"heard": heard(mp3), "file": os.path.basename(mp3)}
    t["1_raw"]["figure_audible"] = mentions_figure(t["1_raw"]["heard"])
    try:
        words, matched, total = T.align(mp3, text)
    except Exception as e:  # noqa: BLE001
        t["2_align"] = {"error": str(e)}
        report["takes"].append(t)
        continue
    first = [[w["text"], w["start"], w["end"]] for w in words[:8]]
    cut = T.lead_cut(words[0]["start"], 2.0)
    t["2_align"] = {"matched": f"{matched}/{total}", "first_script_words": first, "first_word_start": words[0]["start"], "lead_cut_s": cut}
    final = mp3
    if cut:
        trimmed = os.path.join(a.out, f"take{n}.3-leadcut.mp3")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{cut:.3f}", "-i", mp3, "-ar", "24000", "-ac", "1", "-b:a", "192k", trimmed], check=True)
        t["3_after_lead_cut"] = {"heard": heard(trimmed), "file": os.path.basename(trimmed)}
        t["3_after_lead_cut"]["figure_audible"] = mentions_figure(t["3_after_lead_cut"]["heard"])
        final = trimmed
    lev = os.path.join(a.out, f"take{n}.4-loudnorm.mp3")
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", final, "-af", "loudnorm=I=-20:LRA=9:TP=-2", "-ar", "24000", "-ac", "1", "-b:a", "160k", lev], check=True)
    t["4_loudnorm"] = {"heard": heard(lev), "file": os.path.basename(lev)}
    t["4_loudnorm"]["figure_audible"] = mentions_figure(t["4_loudnorm"]["heard"])
    report["takes"].append(t)
    print(json.dumps(t)[:1500], flush=True)
    if n < a.takes:
        time.sleep(30)

json.dump(report, open(os.path.join(a.out, "trace.json"), "w", encoding="utf8"), indent=1)
print("wrote trace.json")
