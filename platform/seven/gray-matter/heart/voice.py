#!/usr/bin/env python3
"""GM-S1 narration: synthesise every free voice candidate sentence by sentence, test each one, pick one, and write
narration.wav/.mp3 (loudness -18 LUFS, true peak <= -1.5 dBTP) plus timeline.json (sentence start/end).

Test per candidate: total length at natural speed (never sped up), words per minute, and an ASR round trip
(faster-whisper base.en) whose word error rate against the script measures intelligibility and pronunciation
("lub", "dub", "tricuspid", "mitral"). Pick: lowest WER among candidates that fit the 35 s limit with room for the
tail; ties go to the stated preference order. The owner still has to listen: audio stays UNVERIFIED.

usage: voice.py <script.json> <outdir>
"""
import asyncio, json, os, re, subprocess, sys

SCRIPT, OUT = sys.argv[1], sys.argv[2]
os.makedirs(OUT, exist_ok=True)
S = json.load(open(SCRIPT))
GAP = 0.24          # silence between sentences
LEAD = 0.15         # silence before the first word
MAX_NARRATION = 33.4  # leaves room for a 0.6 s tail inside 35.0 s
CANDIDATES = [
    {"id": "edge-ryan-r10", "engine": "edge-tts", "voice": "en-GB-RyanNeural", "rate": "-10%", "why": "clear GB male, the voice of the earlier Gray Matter previews; engine rate -10% because its default measured ~200 wpm"},
    {"id": "edge-andrew-r12", "engine": "edge-tts", "voice": "en-US-AndrewNeural", "rate": "-12%", "why": "warm, conversational US male; engine rate -12% (default measured ~202 wpm)"},
    {"id": "edge-ava", "engine": "edge-tts", "voice": "en-US-AvaNeural", "why": "bright, friendly US female (default measured ~173 wpm)"},
    {"id": "edge-ryan", "engine": "edge-tts", "voice": "en-GB-RyanNeural", "why": "Ryan at the engine's default rate"},
    {"id": "kokoro-heart", "engine": "kokoro", "voice": "af_heart", "why": "Kokoro (Apache-2.0, local), its best-rated US voice"},
    {"id": "kokoro-michael", "engine": "kokoro", "voice": "am_michael", "why": "Kokoro US male"},
]

def sh(*a):
    return subprocess.run(a, check=True, capture_output=True, text=True).stdout

def dur(path):
    return float(sh("ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path).strip())

def tts_text(s, engine="edge-tts"):
    t = s.get("tts", s["text"]).replace("lub-dub", "lub dub")
    if engine == "kokoro":  # misaki inline phonemes: an ASR test heard Kokoro's default "aortic" as "yordic"
        t = t.replace("aortic", "[aortic](/eɪˈɔɹtɪk/)")
    return t

async def _edge(voice, text, path, rate):
    import edge_tts
    await edge_tts.Communicate(text, voice, rate=rate).save(path)

def edge(voice, text, path, rate="+0%"):
    import time
    for attempt in range(4):
        try:
            asyncio.run(_edge(voice, text, path, rate))
            if os.path.getsize(path) > 1000:
                return
        except Exception as e:
            err = e
            print(f"edge-tts {voice} attempt {attempt + 1} failed: {e}", flush=True)
        time.sleep(4 + 4 * attempt)
    raise RuntimeError(f"edge-tts {voice} failed after retries: {err}")

KOKORO_WORKER = r"""
import sys, json, traceback
try:
    import torch, numpy as np, soundfile as sf
    from kokoro import KPipeline
    voice, jobs = sys.argv[1], json.loads(sys.argv[2])
    kp = KPipeline(lang_code="a", repo_id="hexgrad/Kokoro-82M")
    for text, path in jobs:
        audio = [a.numpy() if hasattr(a, "numpy") else a for _, _, a in kp(text, voice=voice, speed=1)]
        sf.write(path, np.concatenate(audio), 24000)
except Exception:
    traceback.print_exc(); sys.exit(1)
"""
def kokoro_batch(voice, jobs):
    # Kokoro runs in a fresh interpreter so nothing loaded for ASR can interfere with torch
    r = subprocess.run([sys.executable, "-c", KOKORO_WORKER, voice, json.dumps(jobs)], capture_output=True, text=True)
    if r.returncode != 0:
        raise RuntimeError("kokoro: " + r.stderr[-1500:])

def trim(src, dst):
    # cut leading/trailing silence of one sentence so gaps are ours, keep 40 ms of air
    sh("ffmpeg", "-y", "-v", "error", "-i", src, "-af",
       "silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.04,areverse,silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.06,areverse",
       "-ar", "48000", "-ac", "1", dst)

def build(c):
    d = os.path.abspath(os.path.join(OUT, "voices", c["id"])); os.makedirs(d, exist_ok=True)
    parts, timeline, t = [], [], LEAD
    sil = os.path.join(d, "gap.wav"); sh("ffmpeg", "-y", "-v", "error", "-f", "lavfi", "-i", f"anullsrc=r=48000:cl=mono", "-t", str(GAP), sil)
    lead = os.path.join(d, "lead.wav"); sh("ffmpeg", "-y", "-v", "error", "-f", "lavfi", "-i", f"anullsrc=r=48000:cl=mono", "-t", str(LEAD), lead)
    parts.append(lead)
    raws = [os.path.join(d, f"{s['id']}.raw" + (".mp3" if c["engine"] == "edge-tts" else ".wav")) for s in S["sentences"]]
    if c["engine"] == "kokoro":
        kokoro_batch(c["voice"], [[tts_text(s, "kokoro"), r] for s, r in zip(S["sentences"], raws)])
    for i, s in enumerate(S["sentences"]):
        raw = raws[i]
        if c["engine"] == "edge-tts":
            edge(c["voice"], tts_text(s), raw, c.get("rate", "+0%"))
        wav = os.path.join(d, f"{s['id']}.wav"); trim(raw, wav)
        L = dur(wav)
        timeline.append({"id": s["id"], "text": s["text"], "start": round(t, 3), "end": round(t + L, 3)})
        parts.append(wav); t += L
        if i < len(S["sentences"]) - 1:
            parts.append(sil); t += GAP
    lst = os.path.join(d, "list.txt"); open(lst, "w").write("".join(f"file '{p}'\n" for p in parts))
    full = os.path.join(d, "full.wav"); sh("ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", lst, "-c", "copy", full)
    return full, timeline, t

def words(x):
    return re.sub(r"[^a-z' ]", " ", x.lower().replace("-", " ")).split()

def wer(ref, hyp):
    r, h = words(ref), words(hyp)
    D = [[0] * (len(h) + 1) for _ in range(len(r) + 1)]
    for i in range(len(r) + 1): D[i][0] = i
    for j in range(len(h) + 1): D[0][j] = j
    for i in range(1, len(r) + 1):
        for j in range(1, len(h) + 1):
            D[i][j] = min(D[i-1][j] + 1, D[i][j-1] + 1, D[i-1][j-1] + (r[i-1] != h[j-1]))
    return D[-1][-1] / max(1, len(r))

def main():
    from faster_whisper import WhisperModel
    asr = WhisperModel("base.en", device="cpu", compute_type="int8")
    ref = " ".join(s["text"] for s in S["sentences"])
    n_words = len(words(ref))
    results = []
    for c in CANDIDATES:
        r = dict(c)
        try:
            full, tl, total = build(c)
            segs, _ = asr.transcribe(full, beam_size=5, language="en")
            hyp = " ".join(x.text.strip() for x in segs)
            speech = sum(x["end"] - x["start"] for x in tl)
            r.update(ok=True, file=full, timeline=tl, narration_s=round(total, 2), speech_s=round(speech, 2),
                     wpm=round(n_words / speech * 60, 1), asr=hyp, wer=round(wer(ref, hyp), 3),
                     key_terms={k: (k in words(hyp)) for k in ["lub", "dub", "tricuspid", "mitral", "pulmonary", "aortic", "stethoscope"]})
        except Exception as e:  # a candidate that cannot run is recorded, not fatal
            r.update(ok=False, error=f"{type(e).__name__}: {e}"[-900:])
        print(json.dumps({k: v for k, v in r.items() if k not in ("timeline",)}), flush=True)
        results.append(r)
    fit = [r for r in results if r.get("ok") and r["narration_s"] <= MAX_NARRATION]
    if not fit:
        raise SystemExit("no voice fits the 35 s limit at natural speed; shorten the script")
    force = os.environ.get("GM_VOICE")
    pick = next((r for r in fit if r["id"] == force), None) if force else None
    if pick is None:
        order = {c["id"]: i for i, c in enumerate(CANDIDATES)}
        paced = [r for r in fit if 140 <= r["wpm"] <= 185] or fit   # a clear explainer pace, not a rush
        pick = sorted(paced, key=lambda r: (round(r["wer"], 2), -sum(r["key_terms"].values()), order[r["id"]]))[0]
    # loudness: two-pass loudnorm to -18 LUFS integrated, TP -1.5
    m = subprocess.run(["ffmpeg", "-hide_banner", "-i", pick["file"], "-af", "loudnorm=I=-18:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr
    j = json.loads(m[m.rindex("{"):m.rindex("}") + 1])
    af = (f"loudnorm=I=-18:TP=-1.5:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}"
          f":measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true")
    wav = os.path.join(OUT, "narration.wav")
    sh("ffmpeg", "-y", "-v", "error", "-i", pick["file"], "-af", af, "-ar", "48000", "-ac", "1", wav)
    sh("ffmpeg", "-y", "-v", "error", "-i", wav, "-c:a", "libmp3lame", "-b:a", "192k", os.path.join(OUT, "narration.mp3"))
    total = round(pick["narration_s"] + 0.6, 3)
    json.dump({"voice": pick["id"], "sentences": pick["timeline"], "total": total}, open(os.path.join(OUT, "timeline.json"), "w"), indent=1)
    json.dump({"picked": pick["id"], "rule": "candidates whose narration fits 33.4 s and whose pace is 140-185 wpm (engine rate setting allowed, no time-stretching); lowest ASR word error rate; ties: more key terms recognised, then preference order" + (f"; forced by GM_VOICE={force}" if force else ""),
               "candidates": [{k: v for k, v in r.items() if k not in ("timeline", "file")} for r in results],
               "loudnorm_first_pass": j, "audio_status": "UNVERIFIED: needs the owner's listening review"},
              open(os.path.join(OUT, "voice-test.json"), "w"), indent=1)
    print("picked", pick["id"], "total", total)

main()
