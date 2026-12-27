#!/usr/bin/env python3
"""Rival Lines final (#41) narration with Kokoro-82M (Apache-2.0, runs on the CPU runner, no key, no paid service).
Each sentence is made separately, its leading and trailing silence trimmed, then joined with fixed gaps, so the
composition knows where each sentence starts. The chosen voice is fixed in narration.json: no silent fallback to
another voice or engine; any failure stops the run. Also writes short auditions of the other British voices.
Usage: tts.py narration.json OUT"""
import json, os, subprocess, sys
import numpy as np, soundfile as sf
from kokoro import KPipeline

N = json.load(open(sys.argv[1], encoding="utf-8")); OUT = sys.argv[2]; os.makedirs(OUT + "/aud", exist_ok=True)
V = N["voice"]; SR = 24000
kp = KPipeline(lang_code=V["lang_code"], repo_id=V["model"])


def say(text, voice, path):
    parts = [a.numpy() if hasattr(a, "numpy") else np.asarray(a) for _, _, a in kp(text, voice=voice, speed=V["speed"])]
    if not parts:
        raise SystemExit(f"kokoro returned no audio for {voice}: {text}")
    sf.write(path, np.concatenate(parts), SR)


def trim(src, dst):
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", src, "-af",
                    "silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.04,areverse,"
                    "silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.06,areverse", "-ar", str(SR), "-ac", "1", dst], check=True)
    return sf.read(dst)[0]


def build(voice, tag):
    t, chunks, timing = N["lead_s"], [np.zeros(int(N["lead_s"] * SR))], []
    for s in N["sentences"]:
        raw, cut = f"{OUT}/aud/{tag}-{s['id']}-raw.wav", f"{OUT}/aud/{tag}-{s['id']}.wav"
        say(s["text"], voice, raw)
        a = trim(raw, cut)
        timing.append({"id": s["id"], "text": s["text"], "start": round(t, 3), "end": round(t + len(a) / SR, 3)})
        g = s.get("pause_after", N["gap_s"]); chunks += [a, np.zeros(int(g * SR))]; t += len(a) / SR + g
    chunks[-1] = np.zeros(int(N["tail_s"] * SR)); t += N["tail_s"] - g
    sf.write(f"{OUT}/{tag}.wav", np.concatenate(chunks), SR)
    return timing, round(t, 3)


timing, total = build(V["voice"], "voice-raw")
json.dump({"engine": V["engine"], "model": V["model"], "package": V["package"], "voice": V["voice"], "speed": V["speed"], "lang_code": V["lang_code"],
           "sentences": timing, "duration": total, "fallback": "none (a failure stops the run)"}, open(f"{OUT}/timing.json", "w"), indent=1)
print("narration", V["voice"], total, "s", json.dumps(timing))
if total > N["max_total_s"]:
    raise SystemExit(f"narration {total} s is over the {N['max_total_s']} s final limit")
for v in V["auditions"]:
    if v != V["voice"]:
        _, d = build(v, f"audition-{v}"); print("audition", v, d, "s")
