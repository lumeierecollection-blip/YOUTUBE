#!/usr/bin/env python3
"""Narration for the documentary: Kokoro-82M (kokoro-onnx), voice am_fenrir, read as whole-sentence takes.

A take is a run of consecutive sentences up to about MAX_PHONEMES, spoken in one call at one speed, so the voice keeps
one rhythm across sentence boundaries. Takes end early only where the film needs a silence (a chapter card, or a real
recorded soundbite) or at a chapter's end. The per-chunk speeds and pauses in script.json are not used; chunk texts are
only joined back into their sentences. Names are forced to set phonemes, word by word, inside each take.

Word times come from faster-whisper on each take's audio, aligned to the script. Every script word must be heard and
nothing may be heard that is not in the script (numbers are compared as values, names may be spelled differently);
anything left over is listed in timing.json "asr_issues" and fails the join checks.

Usage: narrate.py SCRIPT_JSON PLAN_JSON OUT_DIR
  PLAN_JSON: {"gaps": {"<sentence id>": seconds before it}, "bites": {"<sentence id>": {"dur": s, "id": key}}}
Writes OUT_DIR/voice.wav (24 kHz raw), voice.mp3 (processed), timing.json (takes, sentences, words, gaps, bites), voice.srt."""
import difflib, json, os, re, subprocess, sys

SCRIPT, PLAN, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
os.makedirs(OUT, exist_ok=True)
SR = 24000
MAX_PHONEMES = 250
TAKE_GAP = 0.32
CHAPTER_BREATH = 1.2   # a chapter break that has no card gap in the plan
BITE_PRE = 0.25        # air between the narrator and a recorded voice
BITE_POST = 0.32
TAIL = 4.0

UNITS = {w: i for i, w in enumerate("zero one two three four five six seven eight nine ten eleven twelve thirteen "
                                    "fourteen fifteen sixteen seventeen eighteen nineteen".split())}
TENS = {w: 10 * i for i, w in enumerate("twenty thirty forty fifty sixty seventy eighty ninety".split(), 2)}
ORD = {w: i for i, w in enumerate("zeroth first second third fourth fifth sixth seventh eighth ninth tenth eleventh twelfth "
                                  "thirteenth fourteenth fifteenth sixteenth seventeenth eighteenth nineteenth".split())}
ORD.update({"twentieth": 20, "thirtieth": 30, "fortieth": 40, "fiftieth": 50})
ALIAS = {"jr": "junior", "dr": "doctor", "mr": "mister"}


def ts(t):
    h, r = divmod(t, 3600); m, s = divmod(r, 60)
    return f"{int(h):02d}:{int(m):02d}:{int(s):02d},{int(round((s - int(s)) * 1000)):03d}"


def subtokens(words):
    """[(piece, word index)] lower-case pieces, split on spaces, hyphens and dashes; symbols become words."""
    out, dollars = [], []
    for i, w in enumerate(words):
        w = re.sub(r"(?<=\d),(?=\d)", "", w.lower())
        if "#" in w: out.append(("number", i))
        w = re.sub(r"\.(?=(?:com|net|org)\b)", " dot ", w)  # a spoken "dot com" is transcribed as ".com"
        for p in re.split(r"[\s\-–—]+", w):
            p = re.sub(r"[^a-z0-9.]", "", p).replace(".", "")
            if p: out.append((ALIAS.get(p, p), i))
        if "$" in w: dollars.append(len(out))  # "dollars" is spoken after the amount
        if "%" in w: out.append(("percent", i))
    for at in reversed(dollars):
        if at < len(out) and out[at][0] in ("million", "billion"): at += 1
        out.insert(at, ("dollars", out[at - 1][1]))
    return out


def number_at(t, i):
    """Spoken or written number starting at t[i] -> (value, next index, had_hundred) or None."""
    w = t[i][0]
    m = re.fullmatch(r"(\d+)(st|nd|rd|th)?s?", w)
    if m: return int(m.group(1)), i + 1, True
    val, j, hundred, used = 0, i, False, False
    peek = lambda k: t[k][0] if k < len(t) else ""
    if peek(j) in UNITS and peek(j + 1) in ("hundred", "thousand"):
        val = UNITS[peek(j)] * (100 if peek(j + 1) == "hundred" else 1000); j += 2; hundred = used = True
        if peek(j) == "and" and (peek(j + 1) in UNITS or peek(j + 1) in TENS): j += 1
    w = peek(j)
    if w in TENS:
        val += TENS[w]; j += 1; used = True
        n = peek(j)
        if n in UNITS and 0 < UNITS[n] < 10: val += UNITS[n]; j += 1
        elif n in ORD and 0 < ORD[n] < 10: val += ORD[n]; j += 1
    elif w in UNITS: val += UNITS[w]; j += 1; used = True
    elif w in ORD and (hundred or ORD[w] > 3): val += ORD[w]; j += 1; used = True
    return (val, j, hundred) if used else None


def canon(words):
    """words -> [(token, [word indices])] with numbers folded to values, so '2024' equals 'twenty twenty-four'."""
    t = subtokens(words)
    out, i = [], 0
    while i < len(t):
        n = number_at(t, i)
        if not n:
            out.append((t[i][0], [t[i][1]])); i += 1; continue
        val, j, hundred = n
        if not hundred and val in (18, 19, 20) and j < len(t):
            n2 = number_at(t, j)
            if n2 and not n2[2] and 10 <= n2[0] <= 99: val, j = val * 100 + n2[0], n2[1]
        out.append((str(val), sorted({x[1] for x in t[i:j]}))); i = j
    return out


def align(script_words, heard):
    """script_words: list of str. heard: [(word, start, end)] -> (times per script word or None, issues, variants)."""
    a = canon(script_words)
    b = canon([h[0] for h in heard])
    times = [None] * len(script_words)
    issues, variants = [], []

    def give(ai, bi):
        """script canon entries ai share the time span of heard canon entries bi."""
        ws = sorted({w for _, idx in ai for w in idx}); hs = [w for _, idx in bi for w in idx]
        if not ws or not hs: return
        t0, t1 = min(heard[h][1] for h in hs), max(heard[h][2] for h in hs)
        wt = [max(1, len(script_words[w])) for w in ws]; cur = t0
        for w, k in zip(ws, wt):
            d = (t1 - t0) * k / sum(wt)
            times[w] = (cur, cur + d) if times[w] is None else (min(times[w][0], cur), max(times[w][1], cur + d))
            cur += d

    sm = difflib.SequenceMatcher(a=[x[0] for x in a], b=[x[0] for x in b], autojunk=False)
    for tag, i1, i2, j1, j2 in sm.get_opcodes():
        if tag == "equal":
            for k in range(i2 - i1): give([a[i1 + k]], [b[j1 + k]])
            continue
        sa, sb = "".join(x[0] for x in a[i1:i2]), "".join(x[0] for x in b[j1:j2])
        ratio = difflib.SequenceMatcher(a=sa, b=sb, autojunk=False).ratio() if sa and sb else 0.0
        if sa == sb: give(a[i1:i2], b[j1:j2])
        elif ratio >= 0.6:
            give(a[i1:i2], b[j1:j2]); variants.append([sa, sb])
        else:
            issues.append({"script": " ".join(x[0] for x in a[i1:i2]), "heard": " ".join(x[0] for x in b[j1:j2])})
    return times, issues, variants


def interpolate(words, times, t0, t1):
    i = 0
    while i < len(times):
        if times[i] is not None: i += 1; continue
        e = i
        while e < len(times) and times[e] is None: e += 1
        lo = times[i - 1][1] if i else t0; hi = times[e][0] if e < len(times) else t1
        hi = max(hi, lo)
        wt = [max(1, len(words[x])) for x in range(i, e)]; cur = lo
        for x, k in zip(range(i, e), wt):
            d = (hi - lo) * k / sum(wt); times[x] = (cur, cur + d); cur += d
        i = e
    return times


def main():
    import numpy as np, soundfile as sf
    from kokoro_onnx import Kokoro
    from faster_whisper import WhisperModel
    sc = json.load(open(SCRIPT)); plan = json.load(open(PLAN))
    lang = sc.get("lang", "en-us"); speed = float(sc.get("default_speed", 0.93))
    k = Kokoro(os.environ.get("KOKORO_MODEL", "/tmp/kk/kokoro-v1.0.onnx"), os.environ.get("KOKORO_VOICES", "/tmp/kk/voices-v1.0.bin"))
    style = k.get_voice_style(sc["voice"])
    ph_of = lambda s: k.tokenizer.phonemize(s, lang).strip()
    lex = sorted(((w, ph_of(w), ipa) for w, ipa in sc.get("lexicon", {}).items()), key=lambda x: -len(x[0]))
    lexlog, lexmiss = [], []

    def phonemes(text):
        ph = ph_of(text)
        for w, said, want in lex:
            if not re.search(r"\b" + re.escape(w) + r"\b", text) or said == want: continue
            if said and said in ph:
                ph = ph.replace(said, want); lexlog.append([w, text[:40]])
                continue
            # the word sounds different in context: phonemize around it and place the set phonemes between
            parts = re.split(r"\b" + re.escape(w) + r"\b", text)
            ph = f" {want} ".join(ph_of(p) if re.search(r"\w", p) else p.strip() for p in parts).strip()
            lexlog.append([w, text[:40]]); lexmiss.append([w, text[:60]])
        return ph

    # --- group grammatical sentences into takes ----------------------------------------------------------------
    units = []  # (sentence id, chapter id, tag, sentence text)
    for ch in sc["chapters"]:
        for s in ch["sentences"]:
            full = " ".join(c[0] for c in s["chunks"])
            for part in re.split(r"(?<=[.?!])\s+", full):
                units.append({"id": s["id"], "chapter": ch["id"], "tag": s.get("tag"), "text": part, "full": full})
    gaps_plan, bites_plan = plan.get("gaps", {}), plan.get("bites", {})
    takes, cur = [], []
    for n, u in enumerate(units):
        prev = units[n - 1] if n else None
        first_of_sentence = not prev or prev["id"] != u["id"]
        hard = bool(prev) and (prev["chapter"] != u["chapter"] or (first_of_sentence and (u["id"] in gaps_plan or prev["id"] in bites_plan)))
        if cur and (hard or len(ph_of(" ".join(x["text"] for x in cur + [u]))) > MAX_PHONEMES):
            takes.append(cur); cur = []
        cur.append(u)
    takes.append(cur)

    # --- speak --------------------------------------------------------------------------------------------------
    models = {}

    def hear(path, name):
        m = models.get(name) or models.setdefault(name, WhisperModel(name, device="cpu", compute_type="int8"))
        segs, _ = m.transcribe(path, word_timestamps=True, language="en", beam_size=5, vad_filter=False,
                               condition_on_previous_text=False)
        return [(w.word.strip(), w.start, w.end) for s in segs for w in s.words if w.word.strip()]

    parts, pos = [], 0

    def add(a):
        nonlocal pos
        parts.append(a); pos += len(a)

    def silence(sec): add(np.zeros(int(sec * SR), dtype=np.float32))

    silence(float(sc.get("lead_in", 0.6)))
    gaps, bites, words, take_log, asr_issues, variants = [], [], [], [], [], []
    wav_tmp = os.path.join(OUT, "take.wav")
    for n, take in enumerate(takes):
        first, last = take[0], take[-1]
        prev = takes[n - 1][-1] if n else None
        starts_sentence = not prev or prev["id"] != first["id"]
        if starts_sentence and first["id"] in gaps_plan:
            g = float(gaps_plan[first["id"]]); s0 = pos / SR; silence(g)
            gaps.append({"before": first["id"], "chapter": first["chapter"], "start": s0, "end": pos / SR})
        elif prev and prev["chapter"] != first["chapter"]:
            silence(CHAPTER_BREATH)
        elif prev and prev["id"] in bites_plan and starts_sentence:
            pass  # BITE_POST already placed after the bite
        elif prev:
            silence(TAKE_GAP)

        text = " ".join(u["text"] for u in take)
        ph = phonemes(text)
        audio, _ = k.create(ph, voice=style, speed=speed, lang=lang, is_phonemes=True, trim=True)
        a = np.asarray(audio, dtype=np.float32).copy()
        ramp = min(len(a) // 2, int(0.006 * SR))
        a[:ramp] *= np.linspace(0, 1, ramp); a[-ramp:] *= np.linspace(1, 0, ramp)
        t0 = pos / SR; add(a); t1 = pos / SR

        sf.write(wav_tmp, a, SR)
        script_words = text.split()
        times, issues, var = align(script_words, hear(wav_tmp, "small.en"))
        if issues:  # ask a larger recogniser before calling it a fault in the read
            times2, issues2, var2 = align(script_words, hear(wav_tmp, "medium.en"))
            if len(issues2) < len(issues): times, issues, var = times2, issues2, var2
        times = interpolate(script_words, [None if t is None else (t0 + t[0], min(t1, t0 + t[1])) for t in times], t0, t1)
        asr_issues += [{"take": n, **x} for x in issues]; variants += var
        w_i = 0
        for u in take:
            for tok in u["text"].split():
                s_, e_ = times[w_i]; w_i += 1
                words.append({"text": tok, "start": round(s_, 3), "end": round(e_, 3), "sentence": u["id"], "chunk": n})
        take_log.append({"n": n, "start": round(t0, 3), "end": round(t1, 3), "phonemes": len(ph),
                         "sentences": [u["id"] for u in take], "text": text})

        nxt = takes[n + 1][0] if n + 1 < len(takes) else None
        if last["id"] in bites_plan and (not nxt or nxt["id"] != last["id"]):
            b = bites_plan[last["id"]]
            silence(BITE_PRE); s0 = pos / SR; silence(float(b["dur"]))
            bites.append({"id": b["id"], "after": last["id"], "start": s0, "end": pos / SR})
            silence(BITE_POST)
    silence(TAIL)
    if os.path.exists(wav_tmp): os.remove(wav_tmp)

    sentences = []
    for ch in sc["chapters"]:
        for s in ch["sentences"]:
            ws = [w for w in words if w["sentence"] == s["id"]]
            sentences.append({"id": s["id"], "chapter": ch["id"], "tag": s.get("tag"), "text": " ".join(c[0] for c in s["chunks"]),
                              "start": ws[0]["start"], "end": ws[-1]["end"]})

    audio = np.concatenate(parts)
    raw = os.path.join(OUT, "voice.wav"); sf.write(raw, audio, SR)
    chain = ("highpass=f=70,equalizer=f=180:t=q:w=1.0:g=1.2,equalizer=f=3000:t=q:w=1.2:g=1.0,"
             "acompressor=threshold=-22dB:ratio=2.0:attack=10:release=150:makeup=1.5,loudnorm=I=-18:TP=-2:LRA=9")
    subprocess.run(["ffmpeg", "-nostdin", "-y", "-v", "error", "-i", raw, "-af", chain, "-ar", "48000", "-ac", "1",
                    "-c:a", "libmp3lame", "-b:a", "192k", os.path.join(OUT, "voice.mp3")], check=True)

    total = len(audio) / SR
    heard_ok = len(words) - sum(len(x["script"].split()) for x in asr_issues)
    json.dump({"duration": round(total, 3), "voice": sc["voice"], "speed": speed,
               "words_matched": f"{heard_ok}/{len(words)}", "asr_issues": asr_issues, "asr_spelling_variants": variants,
               "takes": take_log, "sentences": sentences, "gaps": gaps, "bites": bites, "words": words,
               "lexicon_applied": lexlog, "lexicon_in_context": lexmiss},
              open(os.path.join(OUT, "timing.json"), "w"), indent=1)
    with open(os.path.join(OUT, "voice.srt"), "w") as f:
        for n, s in enumerate(sentences):
            f.write(f"{n + 1}\n{ts(s['start'])} --> {ts(s['end'])}\n{s['text']}\n\n")
    print(f"narrate: {sc['voice']} {speed}, {len(takes)} takes (longest {max(t['phonemes'] for t in take_log)} phonemes), "
          f"{len(words)} words, {len(asr_issues)} recognition issues, {total:.1f}s, {len(gaps)} gaps, {len(bites)} bites")
    for x in asr_issues: print("  asr issue", x)


if __name__ == "__main__":
    main()
