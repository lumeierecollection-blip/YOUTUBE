#!/usr/bin/env python3
"""Narration for the documentary: Kokoro-82M (kokoro-onnx), voice am_fenrir, spoken chunk by chunk from script.json with
directed speed and pauses, names forced to set phonemes. Silences for chapter cards and for real soundbites are placed
between chunks, so their times are exact (they are counted in samples, not recognised). Word times inside each chunk come
from faster-whisper and are kept inside that chunk's own span.

Usage: narrate.py SCRIPT_JSON PLAN_JSON OUT_DIR
  PLAN_JSON: {"gaps": {"<sentence id>": seconds before it}, "bites": {"<sentence id>": {"after_chunk": n, "dur": s, "id": key}}}
Copied from platform/nrp/doom-doc/tools/narrate.py on claude/doom-documentary; the one addition is heard.txt, which lists every
chunk where the recogniser wrote something else, so that a wrong pronunciation can be found without listening to everything.
Writes OUT_DIR/voice.wav (24 kHz raw), voice.mp3 (processed), timing.json (chunks, sentences, words, gaps, bites), voice.srt."""
import json, os, re, subprocess, sys, tempfile

SCRIPT, PLAN, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
os.makedirs(OUT, exist_ok=True)
SR = 24000
norm = lambda w: re.sub(r"[^a-z0-9]", "", w.lower())


def ts(t):
    h, r = divmod(t, 3600); m, s = divmod(r, 60)
    return f"{int(h):02d}:{int(m):02d}:{int(s):02d},{int(round((s - int(s)) * 1000)):03d}"


def main():
    import numpy as np, soundfile as sf
    from kokoro_onnx import Kokoro
    sc = json.load(open(SCRIPT)); plan = json.load(open(PLAN))
    lang = sc.get("lang", "en-us")
    k = Kokoro(os.environ.get("KOKORO_MODEL", "/tmp/kk/kokoro-v1.0.onnx"), os.environ.get("KOKORO_VOICES", "/tmp/kk/voices-v1.0.bin"))
    style = k.get_voice_style(sc["voice"])
    lex = {w: (k.tokenizer.phonemize(w, lang).strip(), ipa) for w, ipa in sc.get("lexicon", {}).items()}
    parts, pos = [], 0

    def add(a):
        nonlocal pos
        parts.append(a); pos += len(a)

    add(np.zeros(int(sc.get("lead_in", 0.5) * SR), dtype=np.float32))
    chunks, sentences, gaps, bites, lexlog = [], [], [], [], []
    for ch in sc["chapters"]:
        for s in ch["sentences"]:
            g = plan.get("gaps", {}).get(s["id"])
            if g:
                gaps.append({"before": s["id"], "chapter": ch["id"], "start": pos / SR, "end": (pos + int(g * SR)) / SR}); add(np.zeros(int(g * SR), dtype=np.float32))
            s0 = pos
            bite = plan.get("bites", {}).get(s["id"])
            for n, (text, speed, pause) in enumerate(s["chunks"]):
                ph = k.tokenizer.phonemize(text, lang)
                for w, (said, want) in lex.items():
                    if re.search(r"\b" + re.escape(w) + r"\b", text, re.I) and said and said in ph and said != want:
                        ph = ph.replace(said, want); lexlog.append([w, text[:40]])
                audio, _ = k.create(ph, voice=style, speed=float(speed), lang=lang, is_phonemes=True, trim=True)
                a = np.asarray(audio, dtype=np.float32)
                c0 = pos; add(a)
                chunks.append({"sentence": s["id"], "n": n, "text": text, "start": c0 / SR, "end": pos / SR, "speed": speed})
                add(np.zeros(int(float(pause) * SR), dtype=np.float32))
                if bite and bite.get("after_chunk", len(s["chunks"]) - 1) == n:
                    bites.append({"id": bite["id"], "after": s["id"], "start": pos / SR, "end": (pos + int(bite["dur"] * SR)) / SR})
                    add(np.zeros(int(bite["dur"] * SR), dtype=np.float32))
            sentences.append({"id": s["id"], "chapter": ch["id"], "tag": s.get("tag"), "text": " ".join(c[0] for c in s["chunks"]), "start": s0 / SR,
                              "end": max(c["end"] for c in chunks if c["sentence"] == s["id"])})
    add(np.zeros(int(1.0 * SR), dtype=np.float32))
    audio = np.concatenate(parts)
    raw = os.path.join(OUT, "voice.wav"); sf.write(raw, audio, SR)
    chain = ("highpass=f=70,equalizer=f=180:t=q:w=1.0:g=1.2,equalizer=f=3000:t=q:w=1.2:g=1.0,"
             "acompressor=threshold=-22dB:ratio=2.0:attack=10:release=150:makeup=1.5,loudnorm=I=-18:TP=-2:LRA=9")
    mp3 = os.path.join(OUT, "voice.mp3")
    subprocess.run(["ffmpeg", "-nostdin", "-y", "-v", "error", "-i", raw, "-af", chain, "-ar", "48000", "-ac", "1", "-c:a", "libmp3lame", "-b:a", "192k", mp3], check=True)

    # word times: recognise the whole take once, then place each chunk's words inside that chunk's exact span
    from faster_whisper import WhisperModel
    segs, _ = WhisperModel("small.en", device="cpu", compute_type="int8").transcribe(raw, word_timestamps=True, language="en", beam_size=5, vad_filter=False)
    heard = [(norm(w.word), w.start, w.end) for s in segs for w in s.words if norm(w.word)]
    words, matched, odd = [], 0, []
    for c in chunks:
        toks = c["text"].split(" ")
        cand = [h for h in heard if h[1] >= c["start"] - 0.25 and h[2] <= c["end"] + 0.25]
        tn = [norm(t) for t in toks]
        inside = [h[0] for h in heard if c["start"] < h[2] - 0.05 <= c["end"] + 0.15]  # by the end of the word: the recogniser starts a first word too early, in the pause before it
        if inside != [t for t in tn if t]: odd.append(f"{c['sentence']}.{c['n']}  {c['text']}\n    heard: {' '.join(inside)}")
        times = [None] * len(toks); j = 0
        for i, t in enumerate(tn):
            for jj in range(j, min(j + 4, len(cand))):
                if cand[jj][0] == t:
                    times[i] = (max(c["start"], cand[jj][1]), min(c["end"], cand[jj][2])); j = jj + 1; matched += 1; break
        # fill gaps by length-weighted interpolation inside the chunk
        i = 0
        while i < len(times):
            if times[i] is not None: i += 1; continue
            e = i
            while e < len(times) and times[e] is None: e += 1
            t0 = times[i - 1][1] if i > 0 else c["start"]; t1 = times[e][0] if e < len(times) else c["end"]
            wts = [max(1, len(tn[x])) for x in range(i, e)]; cur = t0
            for x, wt in zip(range(i, e), wts):
                d = (t1 - t0) * wt / sum(wts); times[x] = (cur, cur + d); cur += d
            i = e
        for t, (a, b) in zip(toks, times):
            words.append({"text": t, "start": round(a, 3), "end": round(b, 3), "sentence": c["sentence"], "chunk": c["n"]})
    total = len(audio) / SR
    json.dump({"duration": round(total, 3), "voice": sc["voice"], "words_matched": f"{matched}/{len(words)}", "chunks": chunks, "sentences": sentences,
               "gaps": gaps, "bites": bites, "words": words, "lexicon_applied": lexlog}, open(os.path.join(OUT, "timing.json"), "w"), indent=1)
    open(os.path.join(OUT, "heard.txt"), "w", encoding="utf8").write("\n".join(odd) + "\n")
    with open(os.path.join(OUT, "voice.srt"), "w") as f:
        for n, s in enumerate(sentences):
            f.write(f"{n + 1}\n{ts(s['start'])} --> {ts(s['end'])}\n{s['text']}\n\n")
    print(f"narrate: {sc['voice']}, {len(words)} words ({matched} matched), {len(sentences)} sentences, {total:.1f}s, {len(gaps)} gaps, {len(bites)} bites")


if __name__ == "__main__":
    main()
