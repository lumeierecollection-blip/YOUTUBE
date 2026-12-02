#!/usr/bin/env python3
"""
tts_gemini.py - the voiceover from Gemini's own text-to-speech, with real per-word timings.

    python src/utils/tts_gemini.py --voice Charon --style "..." --file spoken.txt [--display-file written.txt] \
        --mp3 out.mp3 --srt out.srt --words out-words.json

Why (owner, 2026-10-10: "THE VOICE IS ROBOTIC"): the narration came from Microsoft Edge's free read-aloud voices
(edge-tts, en-US-GuyNeural / AriaNeural ...). In a blind Gemini listening test on the same sentence, edge-tts scored
SYNTHETIC 4/10 ("pacing very even ... lacking dynamic variation"); gemini-3.1-flash-tts-preview scored HUMAN 9/10
("natural cadence, good emotional tone"). The same Gemini keys the pipeline already holds are used.

The audio: Gemini returns 24 kHz 16-bit mono PCM (or WAV); ffmpeg writes it as a 192 kbps mp3 at 24 kHz with NO
EQ, compression or limiting - the voice is left as synthesised.

The word timings: Gemini TTS returns no timestamps, and the renderer pops words on the frame they are spoken. The mp3 is
transcribed by faster-whisper (word_timestamps) and the recognised words are aligned to the script's words in order
(difflib); a script word the recogniser missed takes a time interpolated between its matched neighbours. Where this stops:
the times are the recogniser's estimate of the real audio (typically within ~50-100 ms), not the engine's own boundaries as
edge-tts gave; if fewer than 60% of the script's words align, the run fails and tts.js falls back to edge-tts rather than
ship timings that are wrong.

Output files have the exact shape tts_words.py writes (the renderer and the gates read them unchanged).
"""
import argparse
import base64
import difflib
import json
import os
import re
import subprocess
import sys
import tempfile
import urllib.request
import urllib.error

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from tts_words import sentence_spans, ts  # noqa: E402

# The 2.5 TTS preview was removed 2026-10-10 (official deprecations page: shutdown Nov 17, 2026, replacement
# gemini-3.8-flash-tts). gemini-3.1-flash-tts-preview ALSO shuts down Nov 17, 2026 and stays first because a
# listening test chose it (HUMAN 9/10); re-test the voice on gemini-3.8-flash-tts before that date, do not swap silently.
MODELS = ["gemini-3.1-flash-tts-preview", "gemini-3.8-flash-tts"]


def keys():
    seen, out = set(), []
    for k in ("GEMINI_API_KEY_4", "GEMINI_API_KEY_1", "GEMINI_API_KEY", "GEMINI_API_KEY_2", "GEMINI_API_KEY_3", "GOOGLE_GENERATIVE_AI_API_KEY"):
        v = os.environ.get(k)
        if v and v not in seen:
            seen.add(v)
            out.append(v)
    return out


def synth(text, voice, style):
    prompt = f"{style}\n\n{text}" if style else text
    body = json.dumps({
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {"responseModalities": ["AUDIO"], "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": voice}}}},
    }).encode()
    last = None
    for model in MODELS:
        for key in keys():
            req = urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent", data=body,
                                         headers={"x-goog-api-key": key, "Content-Type": "application/json"})
            try:
                with urllib.request.urlopen(req, timeout=240) as r:
                    j = json.loads(r.read())
                part = j["candidates"][0]["content"]["parts"][0]["inlineData"]
                print(f"tts_gemini: {model} answered (voice {voice})", file=sys.stderr)
                return part["mimeType"], base64.b64decode(part["data"]), model
            except urllib.error.HTTPError as e:
                last = f"{model}: HTTP {e.code} {e.read()[:160]!r}"
            except Exception as e:  # noqa: BLE001
                last = f"{model}: {e}"
            print(f"tts_gemini: {last}", file=sys.stderr)
    raise RuntimeError(f"no Gemini TTS model answered ({last})")


def to_pcm(data, rate=24000):
    """Any audio the model returns (WAV, mp3...) -> raw 16-bit mono PCM at `rate`."""
    with tempfile.NamedTemporaryFile(suffix=".bin", delete=False) as f:
        f.write(data)
        raw = f.name
    try:
        r = subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-f", "s16le", "-ar", str(rate), "-ac", "1", "-"], check=True, capture_output=True)
        return r.stdout
    finally:
        os.unlink(raw)


def synth_sentences(text, voice, style, gap=0.28):
    """One request per sentence, the PCM joined with `gap` seconds of silence. Needs PCM from the model (it is: audio/L16 at 24 kHz)."""
    parts, mime0, model0 = [], None, None
    for s0, s1 in sentence_spans(text):
        sent = text[s0:s1].strip()
        if not sent:
            continue
        mime, data, model = synth(sent, voice, style)
        if not ("l16" in (mime or "").lower() or "pcm" in (mime or "").lower()):
            data = to_pcm(data)   # a short request can come back as audio/wav (voice lab 38050775355): decode it to the same 24 kHz mono PCM
            mime = "audio/L16;codec=pcm;rate=24000"
        mime0, model0 = mime0 or mime, model0 or model
        parts.append(data)
    if not parts:
        raise RuntimeError("no sentence to synthesise")
    m = re.search(r"rate=(\d+)", mime0 or "")
    rate = int(m.group(1)) if m else 24000
    silence = b"\x00\x00" * int(rate * gap)
    return mime0, silence.join(parts), model0


# PAUSE TRIM. The model reads the whole script in one request and pauses 1.2-1.6 s at every section break: 102 words took 65 s (about 94 words a minute), which
# is past the 60 s a Short is clamped to (SHORTS_CLAMP in render.js), so the video ended while the narration did not and verify-render rejected it (board
# 38772064251: ch-5 66.2 s, ch-8 61.9 s, ch-49 63.7 s, ch-2 65.1 s). Only DEAD AIR is shortened: a silence longer than TTS_PAUSE_TRIM seconds is cut down to about
# half a second; shorter, natural pauses and the voice itself are untouched. Proved on synthetic audio (1.4 s and 1.6 s pauses -> 0.52 s, a 0.3 s pause kept).
# TTS_PAUSE_TRIM=0 turns it off.
def pause_filter(trim):
    return "silenceremove=stop_periods=-1:stop_duration=%s:stop_threshold=-45dB:stop_silence=0.05" % trim


# LEAD GUARD. The model sometimes speaks something BEFORE the script: board 38777811983 ch-26 had 20 s of normal-level speech ahead of the first script word, so the
# video's first beat started at 20.07 s and the first 20 s showed nothing; the delivery note (about 55 words, about 20 s read aloud) is the only other text it
# was given. A script's first word lands within ~2 s; if it lands later the audio before it is not narration. The audio is cut to a quarter second before the
# first matched word and re-aligned, and a warning is printed. TTS_LEAD_MAX=0 turns it off.
def lead_cut(lead, lead_max=2.0, keep=0.25):
    """Seconds to cut from the start of the audio, or None when the first word comes early enough."""
    if lead_max <= 0 or lead is None or lead <= lead_max:
        return None
    return max(0.0, lead - keep)


def to_mp3(mime, data, mp3):
    with tempfile.NamedTemporaryFile(suffix=".bin", delete=False) as f:
        f.write(data)
        raw = f.name
    m = re.search(r"rate=(\d+)", mime or "")
    src = ["-f", "s16le", "-ar", m.group(1) if m else "24000", "-ac", "1", "-i", raw] if "l16" in (mime or "").lower() or "pcm" in (mime or "").lower() else ["-i", raw]
    trim = float(os.environ.get("TTS_PAUSE_TRIM", "0.45") or 0)
    af = ["-af", pause_filter(trim)] if trim > 0 else []
    subprocess.run(["ffmpeg", "-v", "error", "-y", *src, *af, "-ar", "24000", "-ac", "1", "-b:a", "192k", mp3], check=True)
    os.unlink(raw)


def norm(w):
    return re.sub(r"[^\w']", "", w.lower()).strip("'")


_ONES = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen",
         "sixteen", "seventeen", "eighteen", "nineteen"]
_TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"]
_SCALES = [(10 ** 12, "trillion"), (10 ** 9, "billion"), (10 ** 6, "million"), (1000, "thousand")]


def _int_words(n):
    if n < 20:
        return [_ONES[n]]
    if n < 100:
        return [_TENS[n // 10]] + ([_ONES[n % 10]] if n % 10 else [])
    if n < 1000:
        return [_ONES[n // 100], "hundred"] + (_int_words(n % 100) if n % 100 else [])
    for size, name in _SCALES:
        if n >= size:
            return _int_words(n // size) + [name] + (_int_words(n % size) if n % size else [])
    return [_ONES[int(d)] for d in str(n)]


def number_words(s):
    """The words a narrator says for a digit string ('45.6' -> forty five point six, '12,704' -> twelve thousand seven hundred four, '1993' -> nineteen ninety three).
    The recogniser writes spoken numbers as digits while the script spells them out, so the two are compared as words. Where this stops: a 4-digit number is read as
    a year pair for 1100-1999 and 2010-2099 and as a cardinal otherwise, and the 'and' of 'one hundred and four' is not produced (that script word stays unmatched
    and takes an interpolated time)."""
    s = s.replace(",", "")
    if "." in s:
        whole, frac = s.split(".", 1)
        return (number_words(whole) if whole else ["zero"]) + ["point"] + [_ONES[int(d)] for d in frac]
    if len(s) > 15:
        return [_ONES[int(d)] for d in s]
    n = int(s)
    if len(s) == 4 and (1100 <= n <= 1999 or 2010 <= n <= 2099):
        hi, lo = divmod(n, 100)
        return _int_words(hi) + (["oh", _ONES[lo]] if 0 < lo < 10 else _int_words(lo) if lo else ["hundred"])
    return _int_words(n)


def spoken_parts(tok):
    """A written token as the lower-case words it is spoken as: hyphenated words split ('Forty-five' -> forty five), digits spelled out, '%' -> percent."""
    out = []
    for p in re.findall(r"\d[\d,]*(?:\.\d+)?|%|[\w']+", tok):
        if p == "%":
            out.append("percent")
        elif p[0].isdigit():
            out.extend(number_words(p))
        else:
            q = p.lower().strip("'")
            if q:
                out.append(q)
    return out


def _merge_numbers(raw):
    """Recogniser output writes '45.6' as '45', '.6' and '12,704' as '12', ',704': glue a fragment that starts with . or , plus a digit onto a preceding number."""
    out = []
    for w, st, en in raw:
        w = w.strip()
        if out and re.match(r"^[.,]\d", w) and re.search(r"\d$", out[-1][0]):
            out[-1] = (out[-1][0] + w, out[-1][1], en)
        elif w:
            out.append((w, st, en))
    return out


def align_words(raw, text):
    """Pure alignment (no audio): `raw` is the recogniser's [(word, start, end)]. Returns (words, matched, total, lead) where lead = {"script_unmatched", "heard_before"}
    counts the script words before / recognised words before the first match - what lead_is_script() needs."""
    heard = []
    for w, st, en in _merge_numbers(raw):
        parts = spoken_parts(w)
        step = (en - st) / len(parts) if parts else 0.0
        for k, q in enumerate(parts):
            heard.append({"w": q, "start": float(st + step * k), "end": float(st + step * (k + 1))})
    script = []
    for t in re.findall(r"\S+", text):
        subs = spoken_parts(t)
        if subs:
            script.append({"text": re.sub(r"^[^\w']+|[^\w']+$", "", t) or t, "subs": subs})
    flat = [(i, q) for i, s in enumerate(script) for q in s["subs"]]
    sm = difflib.SequenceMatcher(a=[q for _, q in flat], b=[h["w"] for h in heard], autojunk=False)
    hit = [None] * len(flat)
    lead = {"script_unmatched": len(flat), "heard_before": len(heard)}
    first = True
    for a0, b0, size in sm.get_matching_blocks():
        if size and first:
            lead = {"script_unmatched": a0, "heard_before": b0}
            first = False
        for k in range(size):
            hit[a0 + k] = (heard[b0 + k]["start"], heard[b0 + k]["end"])
    times = [None] * len(script)
    for (i, _), h in zip(flat, hit):
        if h:
            times[i] = (min(times[i][0], h[0]), max(times[i][1], h[1])) if times[i] else h
    matched = sum(1 for t in times if t)
    if not script or matched / len(script) < 0.6:
        raise RuntimeError(f"alignment: only {matched}/{len(script)} script words matched the recognised audio")
    # interpolate the unmatched words between their matched neighbours
    for i in range(len(script)):
        if times[i]:
            continue
        a = i - 1
        while a >= 0 and not times[a]:
            a -= 1
        b = i + 1
        while b < len(script) and not times[b]:
            b += 1
        t0 = times[a][1] if a >= 0 else (times[b][0] if b < len(script) else 0.0)
        t1 = times[b][0] if b < len(script) else t0 + 0.3 * (i - a)
        span = (t1 - t0) / max(1, b - a)
        st = t0 + span * (i - a - 1)
        times[i] = (st, st + max(0.08, span))
    words = [{"text": s["text"], "start": round(t[0], 3), "end": round(max(t[1], t[0] + 0.05), 3)} for s, t in zip(script, times)]
    for i in range(1, len(words)):  # monotone
        if words[i]["start"] < words[i - 1]["start"]:
            words[i]["start"] = words[i - 1]["start"]
    return words, matched, len(script), lead


def align_full(mp3, text):
    from faster_whisper import WhisperModel  # pip install faster-whisper
    model = WhisperModel(os.environ.get("TTS_ALIGN_MODEL", "base.en"), device="cpu", compute_type="int8")
    segs, _ = model.transcribe(mp3, word_timestamps=True, language="en", beam_size=1, vad_filter=False)
    return align_words([(w.word, float(w.start), float(w.end)) for s in segs for w in (s.words or [])], text)


def align(mp3, text):
    words, matched, total, _ = align_full(mp3, text)
    return words, matched, total


# A late first MATCHED word is not proof of foreign speech: the opening can be words the recogniser wrote differently (a spoken figure written as digits), which are
# then unmatched script words, not audio to throw away (rival-lines 2fpY-wOByro: "Forty-five point six percent" heard as "45 .6 %" put the first match at 2.34 s and
# the cut removed the figure, run 46961949393). The audio before the first match is the script's own opening when it holds no more recognised words than the
# unmatched opening script words can account for (3 per script word + 3 slack); the 20 s of delivery note (~55 words) in ch-26 still fails that and is cut.
def lead_is_script(script_unmatched, heard_before):
    return script_unmatched > 0 and heard_before <= 3 * script_unmatched + 3


def main():
    p = argparse.ArgumentParser()
    for k in ("voice", "file", "mp3", "srt", "words"):
        p.add_argument(f"--{k}", required=True)
    p.add_argument("--style", default="")
    p.add_argument("--display-file", dest="display_file", default=None)
    # "whole" (default): one request for the whole script. "sentence": one request per sentence, joined with a short breath: a long
    # request lets the model settle into one even delivery (the narration judge's "even pacing, flat pitch"); a sentence is read fresh.
    p.add_argument("--mode", choices=["whole", "sentence"], default=os.environ.get("TTS_GEMINI_MODE", "whole"))
    p.add_argument("--gap", type=float, default=0.28, help="seconds of silence between sentences in --mode sentence")
    a = p.parse_args()
    text = open(a.file, encoding="utf-8").read()
    display = open(a.display_file, encoding="utf-8").read() if a.display_file else None
    if a.mode == "sentence":
        mime, data, model = synth_sentences(text, a.voice, a.style, a.gap)
    else:
        mime, data, model = synth(text, a.voice, a.style)
    to_mp3(mime, data, a.mp3)
    words, matched, total, lead = align_full(a.mp3, text)
    cut = lead_cut(words[0]["start"] if words else None, float(os.environ.get("TTS_LEAD_MAX", "2.0") or 0))
    if cut and lead_is_script(lead["script_unmatched"], lead["heard_before"]):
        print(f"tts_gemini: first matched word at {words[0]['start']:.1f}s, but the {lead['heard_before']} words before it are the script's own {lead['script_unmatched']} unmatched opening words; not cutting")
        cut = None
    if cut:
        print(f"tts_gemini: WARNING the audio had {words[0]['start']:.1f}s before the script's first word (speech that is not the script: the delivery note read aloud?); cutting the first {cut:.1f}s and re-aligning")
        trimmed = a.mp3 + ".lead.mp3"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{cut:.3f}", "-i", a.mp3, "-ar", "24000", "-ac", "1", "-b:a", "192k", trimmed], check=True)
        os.replace(trimmed, a.mp3)
        words, matched, total, _ = align_full(a.mp3, text)
    spans = sentence_spans(text)
    # each word's sentence: walk the text in order
    cur, si = 0, 0
    for w in words:
        at = text.find(w["text"], cur)
        if at >= 0:
            cur = at + len(w["text"])
        else:
            at = cur
        while si < len(spans) - 1 and at >= spans[si][1]:
            si += 1
        w["sentence"] = si
    shown, shown_spans = text, spans
    if display is not None:
        dspans = sentence_spans(display)
        if len(dspans) == len(spans):
            shown, shown_spans = display, dspans
    cues = []
    for i, (s0, s1) in enumerate(spans):
        ws = [w for w in words if w["sentence"] == i]
        if not ws:
            continue
        d0, d1 = shown_spans[i]
        cues.append({"text": re.sub(r"\s+", " ", shown[d0:d1]).strip(), "start": ws[0]["start"], "end": ws[-1]["end"]})
    with open(a.srt, "w", encoding="utf-8") as f:
        for i, c in enumerate(cues):
            f.write(f"{i + 1}\n{ts(c['start'])} --> {ts(c['end'])}\n{c['text']}\n\n")
    with open(a.words, "w", encoding="utf-8") as f:
        json.dump({"version": 1, "source": f"gemini-tts {model} + faster-whisper alignment ({matched}/{total} words matched)", "voice": a.voice,
                   "words": words, "sentences": cues}, f, indent=1)
    print(f"tts_gemini: {model} voice {a.voice}: {len(words)} words ({matched} aligned), {len(cues)} sentences")
    return 0


if __name__ == "__main__":
    sys.exit(main())
