#!/usr/bin/env python3
"""Diagnostic for the missing opening figure (rival-lines 2fpY-wOByro). Voice stage only; no video is rendered and nothing is published.

    python3 scripts/diag_opening_trace.py --voice Charon --style "..." --file section0.txt --out out/diag --takes 3

For each take it runs the SAME functions src/utils/tts_gemini.py runs, one at a time, and transcribes the first seconds after each:
  1 raw Gemini audio -> mp3 with the dead-air filter (synth + to_mp3)
  2 align the script to a transcript of that mp3 and apply the lead guard exactly as tts_gemini.main() does (lead_cut, then lead_is_script)
  3 the mp3 after the lead cut, if one was made
  4 the loudnorm pass make-voice.mjs applies next
  5 a SECOND, independent take through the real CLI (python src/utils/tts_gemini.py ...) end to end: its final mp3 and words.json are checked, then loudnorm again
Nothing is patched: this only reports where the first script words stop being audible. Baseline (before the D1 fix): run 46961949393.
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
        words, matched, total, lead = T.align_full(mp3, text)
    except Exception as e:  # noqa: BLE001
        t["2_align"] = {"error": str(e)}
        report["takes"].append(t)
        continue
    first = [[w["text"], w["start"], w["end"]] for w in words[:8]]
    cut = T.lead_cut(words[0]["start"], 2.0)
    t["2_align"] = {"matched": f"{matched}/{total}", "first_script_words": first, "first_word_start": words[0]["start"], "lead_cut_s": cut, "lead": lead}
    if cut and T.lead_is_script(lead["script_unmatched"], lead["heard_before"]):
        cut = None
        t["2_align"]["lead_cut_s_after_guard"] = None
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
    cli = os.path.join(a.out, f"take{n}.5-cli")
    os.makedirs(cli, exist_ok=True)
    final_mp3, wjson = os.path.join(cli, "final.mp3"), os.path.join(cli, "final.words.json")
    r = subprocess.run([sys.executable, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "src", "utils", "tts_gemini.py"), "--voice", a.voice, "--style", a.style,
                        "--file", a.file, "--mp3", final_mp3, "--srt", os.path.join(cli, "final.srt"), "--words", wjson], capture_output=True, text=True)
    c = {"exit": r.returncode, "log": (r.stdout + r.stderr).strip().splitlines()[-6:]}
    if r.returncode == 0:
        ws = json.load(open(wjson, encoding="utf8"))["words"]
        c["words_json_first"] = [[w["text"], w["start"]] for w in ws[:6]]
        c["heard_final"] = heard(final_mp3)
        c["figure_audible_final"] = mentions_figure(c["heard_final"])
        c["first_word_start_final"] = ws[0]["start"]
        cl = os.path.join(cli, "final.loudnorm.mp3")
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", final_mp3, "-af", "loudnorm=I=-20:LRA=9:TP=-2", "-ar", "24000", "-ac", "1", "-b:a", "160k", cl], check=True)
        c["heard_loudnorm"] = heard(cl)
        c["figure_audible_loudnorm"] = mentions_figure(c["heard_loudnorm"])
    t["5_cli_end_to_end"] = c
    report["takes"].append(t)
    print(json.dumps(t)[:2500], flush=True)
    if n < a.takes:
        time.sleep(30)

json.dump(report, open(os.path.join(a.out, "trace.json"), "w", encoding="utf8"), indent=1)
print("wrote trace.json")
bad = [x["take"] for x in report["takes"] if "5_cli_end_to_end" in x and not (x["5_cli_end_to_end"].get("figure_audible_final") and x["5_cli_end_to_end"].get("figure_audible_loudnorm"))]
done = [x for x in report["takes"] if "5_cli_end_to_end" in x]
print(f"final-audio figure check: {len(done) - len(bad)}/{len(done)} takes keep the opening figure" + (f" (missing in take(s) {bad})" if bad else ""))
sys.exit(1 if bad or not done else 0)
