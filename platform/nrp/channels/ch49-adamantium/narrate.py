#!/usr/bin/env python3
"""betrayed narrator: Kokoro-82M (kokoro-onnx), spoken in a few long takes at one speed, names forced to set phonemes,
then a light voice chain and faster-whisper word alignment. The earlier version spoke each half-sentence on its own with
its own speed and a fixed silence after it, which the owner heard as sentences pasted together (22 Dec 2026). Now whole
sentences are grouped into takes of up to TAKE_PHONEMES (two or three sentences each), so the voice runs on across
sentences inside a take; only the two or three joins between takes get a pause. One take for the whole script is not
used: Kokoro speeds up and slurs when a single input nears its 510-phoneme window (measured: 21 s for a script that
reads in 28 s as two takes). Same CLI and words.json shape as
platform/production/tts_kokoro.py, plus --sentences (the scene of each sentence) and --direction (narration.json).
Where this stops: Kokoro has no emphasis control beyond speed, pauses and punctuation; pitch movement comes from the
voice itself. Word times come from a recogniser run on the result, so a word time can be off by a tenth of a second."""
import argparse, difflib, json, os, re, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, "..", "..", "..", ".."))
sys.path.insert(0, os.path.join(REPO, "src", "utils"))
from tts_words import sentence_spans, ts  # noqa: E402

norm = lambda w: re.sub(r"[^a-z0-9]", "", w.lower())
SR = 24000


TAKE_PHONEMES = 250


def group_takes(k, text, lang, limit):
    """Whole sentences, grouped in order into takes of at most `limit` phonemes (a longer sentence stands alone)."""
    sents = [text[s0:s1].strip() for s0, s1 in sentence_spans(text) if text[s0:s1].strip()]
    takes, cur = [], ""
    for sent in sents:
        joined = (cur + " " + sent).strip()
        if cur and len(k.tokenizer.phonemize(joined, lang)) > limit: takes.append(cur); cur = sent
        else: cur = joined
    if cur: takes.append(cur)
    return takes


def phonemes_with_names(k, chunk, lang, lex):
    ph = k.tokenizer.phonemize(chunk, lang); applied = {}
    for w, (said, want) in lex.items():
        if not re.search(r"\b" + re.escape(w) + r"\b", chunk, re.I): continue
        if not said or said == want: applied[w] = "same"; continue
        n0 = ph
        ph = re.sub(r"(?<![^\s])" + re.escape(said) + r"(?=[\s,.!?;:]|$)", want, ph)
        applied[w] = ("replaced " + said + " -> " + want) if ph != n0 else ("not found: " + said)
    return ph, applied


def main():
    p = argparse.ArgumentParser()
    for k in ("voice", "file", "mp3", "srt", "words"): p.add_argument(f"--{k}", required=True)
    p.add_argument("--speed", default="1.0"); p.add_argument("--sentences", required=True)
    p.add_argument("--direction", default=os.path.join(HERE, "narration.json")); p.add_argument("--blend", default="")
    a = p.parse_args()
    import numpy as np, soundfile as sf
    from kokoro_onnx import Kokoro
    text = re.sub(r"\s+", " ", open(a.file, encoding="utf-8").read()).strip()
    d = json.load(open(a.direction, encoding="utf-8"))
    lang = d.get("lang", "en-us")
    k = Kokoro(os.environ.get("KOKORO_MODEL", "/tmp/kk/kokoro-v1.0.onnx"), os.environ.get("KOKORO_VOICES", "/tmp/kk/voices-v1.0.bin"))
    voice_name = a.voice if a.voice != "default" else d.get("voice", "am_michael")
    style = k.get_voice_style(voice_name)
    if a.blend:  # "am_fenrir:0.4" mixes a second voice in
        other, wgt = a.blend.split(":"); wgt = float(wgt)
        style = (1 - wgt) * style + wgt * k.get_voice_style(other); voice_name += f"+{a.blend}"
    lex = {w: (k.tokenizer.phonemize(w, lang).strip(), ipa) for w, ipa in d.get("lexicon", {}).items()}
    speed = float(d.get("speed", 1.0)) * float(a.speed)
    takes = group_takes(k, text, lang, int(d.get("take_phonemes", TAKE_PHONEMES)))
    log, parts = [], [np.zeros(int(d.get("lead_in", 0.15) * SR), dtype=np.float32)]
    for n, t in enumerate(takes):
        ph, applied = phonemes_with_names(k, t, lang, lex)
        audio_t, _ = k.create(ph, voice=style, speed=speed, lang=lang, is_phonemes=True, trim=True)
        parts.append(np.asarray(audio_t, dtype=np.float32))
        if n < len(takes) - 1: parts.append(np.zeros(int(float(d.get("take_pause", 0.32)) * SR), dtype=np.float32))
        log.append({"take": t, "speed": speed, "phoneme_count": len(ph), "phonemes": ph, "names": applied})
    audio = np.concatenate(parts + [np.zeros(int(0.1 * SR), dtype=np.float32)])
    tmp = tempfile.mkdtemp(); raw = os.path.join(tmp, "raw.wav"); sf.write(raw, audio, SR)
    chain = "highpass=f=75,equalizer=f=160:t=q:w=1.0:g=1.5,equalizer=f=3200:t=q:w=1.2:g=1.0,acompressor=threshold=-21dB:ratio=2.2:attack=8:release=120:makeup=1.5,loudnorm=I=-17:TP=-2:LRA=9"
    subprocess.run(["ffmpeg", "-nostdin", "-y", "-v", "error", "-i", raw, "-af", chain, "-ar", "44100", "-ac", "1", "-codec:a", "libmp3lame", "-b:a", "160k", a.mp3], check=True)
    dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", a.mp3], capture_output=True, text=True).stdout)

    from faster_whisper import WhisperModel
    segs, _ = WhisperModel("base.en", device="cpu", compute_type="int8").transcribe(a.mp3, word_timestamps=True, language="en", beam_size=5)
    heard = [(norm(w.word), w.start, w.end) for s in segs for w in s.words if norm(w.word)]
    script = text.split(" "); sn = [norm(w) for w in script]; times = [None] * len(script)
    sm = difflib.SequenceMatcher(a=sn, b=[h[0] for h in heard], autojunk=False)
    for blk in sm.get_matching_blocks():
        for j in range(blk.size): times[blk.a + j] = (heard[blk.b + j][1], heard[blk.b + j][2])
    n_matched = sum(t is not None for t in times); i = 0
    while i < len(times):
        if times[i] is not None: i += 1; continue
        j = i
        while j < len(times) and times[j] is None: j += 1
        t0 = times[i - 1][1] if i > 0 else 0.0; t1 = times[j][0] if j < len(times) else dur
        wts = [max(1, len(sn[x])) for x in range(i, j)]; c = t0
        for x, wt in zip(range(i, j), wts):
            dd = (t1 - t0) * wt / sum(wts); times[x] = (c, c + dd); c += dd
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
    json.dump({"version": 1, "source": f"kokoro {len(takes)} takes + faster-whisper alignment ({n_matched}/{len(script)} words matched)", "voice": voice_name, "words": words, "sentences": cues, "direction": log}, open(a.words, "w", encoding="utf-8"), indent=1)
    print(f"narrate: {voice_name}, {len(words)} words ({n_matched} matched), {len(cues)} sentences, {dur:.2f}s")
    return 0


if __name__ == "__main__":
    sys.exit(main())
