#!/usr/bin/env python3
"""One Kokoro-82M synthesis of the WHOLE script in a single call (no per-sentence stitching), then word times
measured from that audio with faster-whisper and mapped onto the script's own words.
Same CLI and words.json shape as src/utils/tts_words.py.

Where this stops: Kokoro gives no timings, so word times come from a speech recogniser run on the generated audio.
Script words the recogniser missed or split differently are interpolated between their matched neighbours
(letter-proportional), so a word time can be off by a tenth of a second or so. Loudness is normalised to -17 LUFS."""
import argparse, difflib, json, os, re, subprocess, sys, tempfile

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "src", "utils"))
from tts_words import sentence_spans, ts  # noqa: E402

norm = lambda w: re.sub(r"[^a-z0-9]", "", w.lower())

def main():
    p = argparse.ArgumentParser()
    for k in ("voice", "file", "mp3", "srt", "words"): p.add_argument(f"--{k}", required=True)
    p.add_argument("--speed", default="1.0")
    a = p.parse_args()
    import numpy as np, soundfile as sf
    from kokoro_onnx import Kokoro
    text = re.sub(r"\s+", " ", open(a.file, encoding="utf-8").read()).strip()
    model = os.environ.get("KOKORO_MODEL", "/tmp/kk/kokoro-v1.0.onnx"); voices = os.environ.get("KOKORO_VOICES", "/tmp/kk/voices-v1.0.bin")
    k = Kokoro(model, voices)
    audio, sr = k.create(text, voice=a.voice, speed=float(a.speed), lang="en-gb")
    nz = np.where(np.abs(audio) > 0.01)[0]; audio = audio[nz[0]:nz[-1] + 1]
    tmp = tempfile.mkdtemp(); raw = os.path.join(tmp, "raw.wav"); sf.write(raw, audio, sr)
    subprocess.run(["ffmpeg", "-nostdin", "-y", "-v", "error", "-i", raw, "-af", "loudnorm=I=-17:TP=-2:LRA=7", "-ar", "44100", "-ac", "1", "-codec:a", "libmp3lame", "-b:a", "128k", a.mp3], check=True)
    dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", a.mp3], capture_output=True, text=True).stdout)

    from faster_whisper import WhisperModel
    segs, _ = WhisperModel("base.en", device="cpu", compute_type="int8").transcribe(a.mp3, word_timestamps=True, language="en", beam_size=5)
    heard = [(norm(w.word), w.start, w.end) for s in segs for w in s.words if norm(w.word)]
    script = text.split(" ")
    sn = [norm(w) for w in script]
    times = [None] * len(script)
    sm = difflib.SequenceMatcher(a=sn, b=[h[0] for h in heard], autojunk=False)
    for blk in sm.get_matching_blocks():
        for j in range(blk.size): times[blk.a + j] = (heard[blk.b + j][1], heard[blk.b + j][2])
    n_matched = sum(t is not None for t in times)
    # interpolate unmatched runs between matched neighbours, letter-proportional
    i = 0
    while i < len(times):
        if times[i] is not None: i += 1; continue
        j = i
        while j < len(times) and times[j] is None: j += 1
        t0 = times[i - 1][1] if i > 0 else 0.0
        t1 = times[j][0] if j < len(times) else dur
        wts = [max(1, len(sn[x])) for x in range(i, j)]; c = t0
        for x, wt in zip(range(i, j), wts):
            d = (t1 - t0) * wt / sum(wts); times[x] = (c, c + d); c += d
        i = j
    words = [{"text": w, "start": round(t[0], 3), "end": round(t[1], 3)} for w, t in zip(script, times)]
    spans = sentence_spans(text); cur, si = 0, 0
    for w in words:
        at = text.find(w["text"], cur); at = cur if at < 0 else at; cur = at + len(w["text"])
        while si < len(spans) - 1 and at >= spans[si][1]: si += 1
        w["sentence"] = si
    cues = []
    for n, (s0, s1) in enumerate(spans):
        ws = [w for w in words if w["sentence"] == n]
        if ws: cues.append({"text": text[s0:s1].strip(), "start": ws[0]["start"], "end": ws[-1]["end"]})
    with open(a.srt, "w", encoding="utf-8") as f:
        for n, c in enumerate(cues): f.write(f"{n + 1}\n{ts(c['start'])} --> {ts(c['end'])}\n{c['text']}\n\n")
    json.dump({"version": 1, "source": f"kokoro whole-script + faster-whisper alignment ({n_matched}/{len(script)} words matched)", "voice": a.voice, "words": words, "sentences": cues}, open(a.words, "w", encoding="utf-8"), indent=1)
    print(f"tts_kokoro: {len(words)} words ({n_matched} matched by recogniser), {len(cues)} sentences, {dur:.2f}s")
    return 0

if __name__ == "__main__":
    sys.exit(main())
