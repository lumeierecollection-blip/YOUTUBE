#!/usr/bin/env python3
"""Free narration engines for Gray Matter, with nothing chosen silently.

Each function makes speech for ONE engine and ONE voice and raises if it cannot. There is no fallback in here on purpose:
the caller decides (voice.py fails the run; audition.py records the failure and goes on to the next candidate).

Engines (all zero cost):
  edge-tts  Microsoft Edge read-aloud voices (online, no key). Rate is the engine's own percentage, no time-stretching.
  kokoro    hexgrad/Kokoro-82M (Apache-2.0), runs on the runner's CPU. lang_code "b" = British voices (bf_/bm_), "a" = US.
  gemini    Gemini TTS through the keys the pipeline already holds (src/utils/tts_gemini.py uses the same keys). One fixed
            model, never a list: a different model is a different voice.

Every result says what actually made it: engine, voice, rate/speed, model, package version.
"""
import asyncio, base64, json, os, re, subprocess, sys, time, urllib.error, urllib.request

GEMINI_MODEL = "gemini-3.8-flash-tts"   # gemini-3.1-flash-tts-preview shut down 2026-11-17 (src/utils/tts_gemini.py note)


def sh(*a):
    return subprocess.run(a, check=True, capture_output=True, text=True).stdout


def dur(path):
    return float(sh("ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path).strip())


def words(x):
    return re.sub(r"[^a-z' ]", " ", x.lower().replace("-", " ")).split()


def pkg_version(name):
    try:
        from importlib.metadata import version
        return version(name)
    except Exception:  # noqa: BLE001
        return None


# ---------------------------------------------------------------- edge-tts
async def _edge(voice, text, path, rate, sentences):
    import edge_tts
    c = edge_tts.Communicate(text, voice, rate=rate, boundary="SentenceBoundary")
    with open(path, "wb") as f:
        async for chunk in c.stream():
            if chunk["type"] == "audio":
                f.write(chunk["data"])
            elif chunk["type"] in ("SentenceBoundary", "WordBoundary"):
                sentences.append({"text": chunk.get("text", ""), "start": chunk["offset"] / 1e7, "end": (chunk["offset"] + chunk["duration"]) / 1e7})


def edge(voice, text, path, rate="+0%"):
    """mp3 at `path`; returns the engine's sentence boundaries (seconds) when the service sends them."""
    err = None
    for attempt in range(4):
        sentences = []
        try:
            asyncio.run(_edge(voice, text, path, rate, sentences))
            if os.path.getsize(path) > 1000:
                return sentences
            err = "empty audio"
        except Exception as e:  # noqa: BLE001
            err = e
        print(f"edge-tts {voice} attempt {attempt + 1} failed: {err}", flush=True)
        time.sleep(4 + 4 * attempt)
    raise RuntimeError(f"edge-tts {voice} failed after retries: {err}")


def edge_voice_list_note(voice):
    """Diagnostic only. The voice list endpoint can answer without the GB voices from a runner (bench run 52037029031:
    Ryan, Sonia and Libby all missing) while synthesis still works, so it is never used as a gate: a voice that does not
    exist fails at synthesis (no audio received), which is the fail-closed check."""
    try:
        import edge_tts
        vs = asyncio.run(edge_tts.list_voices())
        return {"voices_listed": len(vs), "listed": any(v.get("ShortName") == voice for v in vs)}
    except Exception as e:  # noqa: BLE001
        return {"voice_list_error": str(e)[:200]}


# ---------------------------------------------------------------- kokoro
KOKORO_WORKER = r"""
import sys, json, traceback
try:
    import numpy as np, soundfile as sf
    from kokoro import KPipeline
    voice, speed, jobs = sys.argv[1], float(sys.argv[2]), json.loads(sys.argv[3])
    lang = "b" if voice[:2] in ("bf", "bm") else "a"
    kp = KPipeline(lang_code=lang, repo_id="hexgrad/Kokoro-82M")
    for text, path in jobs:
        audio = [a.numpy() if hasattr(a, "numpy") else a for _, _, a in kp(text, voice=voice, speed=speed, split_pattern=None)]
        sf.write(path, np.concatenate(audio), 24000)
except Exception:
    traceback.print_exc(); sys.exit(1)
"""


def kokoro_batch(voice, jobs, speed=1.0):
    """jobs = [[text, wav_path], ...]. A fresh interpreter so nothing loaded for ASR can interfere with torch."""
    r = subprocess.run([sys.executable, "-c", KOKORO_WORKER, voice, str(speed), json.dumps(jobs)], capture_output=True, text=True)
    if r.returncode != 0:
        raise RuntimeError("kokoro: " + r.stderr[-1500:])


KOKORO_PASSAGE_WORKER = r"""
import sys, json, traceback
try:
    import numpy as np, soundfile as sf
    from kokoro import KPipeline
    voice, speed, text, path, tok_path = sys.argv[1], float(sys.argv[2]), sys.argv[3], sys.argv[4], sys.argv[5]
    lang = "b" if voice[:2] in ("bf", "bm") else "a"
    kp = KPipeline(lang_code=lang, repo_id="hexgrad/Kokoro-82M")
    audio, toks, offset = [], [], 0.0
    for r in kp(text, voice=voice, speed=speed, split_pattern=None):
        a = r.audio.numpy() if hasattr(r.audio, "numpy") else r.audio
        for t in (r.tokens or []):
            if t.start_ts is not None and t.end_ts is not None:
                toks.append({"text": t.text, "start": offset + t.start_ts, "end": offset + t.end_ts})
        audio.append(a); offset += len(a) / 24000
    sf.write(path, np.concatenate(audio), 24000)
    json.dump(toks, open(tok_path, "w"))
except Exception:
    traceback.print_exc(); sys.exit(1)
"""


def kokoro_passage(voice, text, wav_path, speed=1.0):
    """The whole text in ONE read (the voice's own phrasing between sentences, as in the audition clips).
    Returns Kokoro's word tokens with start/end seconds in the written wav."""
    tok_path = wav_path + ".tokens.json"
    r = subprocess.run([sys.executable, "-c", KOKORO_PASSAGE_WORKER, voice, str(speed), text, wav_path, tok_path], capture_output=True, text=True)
    if r.returncode != 0:
        raise RuntimeError("kokoro: " + r.stderr[-1500:])
    return json.load(open(tok_path))


def whisper_words(wav):
    """Word start/end seconds heard by faster-whisper (base.en). For engines that return no timestamps (Gemini); the
    times are the recogniser's estimate, typically within ~50-100 ms (same method as src/utils/tts_gemini.py)."""
    from faster_whisper import WhisperModel
    m = WhisperModel("base.en", device="cpu", compute_type="int8")
    segs, _ = m.transcribe(wav, beam_size=5, language="en", word_timestamps=True)
    return [{"text": w.word, "start": w.start, "end": w.end} for sg in segs for w in (sg.words or [])]


def check_no_extra_speech(text, heard_words, ratio=1.25):
    """Fail if the audio holds clearly more words than the text (e.g. the model read its instructions aloud)."""
    n, h = len(words(text)), sum(len(words(t["text"])) for t in heard_words)
    if h > ratio * n:
        raise RuntimeError(f"the audio holds {h} words for a {n}-word text: the engine spoke more than the script (instructions read aloud?)")


def sentence_times(sentences, tokens):
    """Map each sentence to (start, end) from word tokens, matching words in order. Raises if the words don't line up,
    so a wrong timeline never reaches the visuals."""
    tw = [(w, t) for t in tokens for w in words(t["text"])]
    i, out = 0, []
    for s in sentences:
        sw = words(s)
        if not sw:
            raise RuntimeError(f"empty sentence: {s!r}")
        start = end = None; hit = 0
        for w in sw:
            j = i
            while j < len(tw) and tw[j][0] != w and j - i < 4:   # tolerate a split/merged token or two
                j += 1
            if j >= len(tw) or tw[j][0] != w:
                continue
            start = tw[j][1]["start"] if start is None else start
            end = tw[j][1]["end"]; i = j + 1; hit += 1
        if start is None or end is None or hit < 0.8 * len(sw):
            raise RuntimeError(f"could not place sentence in the audio: {s!r}")
        out.append((start, end))
    return out


def kokoro_text(t):
    # misaki inline phonemes: an ASR test heard Kokoro's default "aortic" as "yordic" (GM-S1, voice.py)
    return t.replace("aortic", "[aortic](/eɪˈɔɹtɪk/)")


# ---------------------------------------------------------------- gemini
def gemini_keys():
    seen, out = set(), []
    for k in ("GEMINI_API_KEY_4", "GEMINI_API_KEY_1", "GEMINI_API_KEY", "GEMINI_API_KEY_2", "GEMINI_API_KEY_3", "GOOGLE_GENERATIVE_AI_API_KEY"):
        v = os.environ.get(k)
        if v and v not in seen:
            seen.add(v); out.append(v)
    return out


def gemini(voice, style, text, wav_path, model=GEMINI_MODEL, style_format="director"):
    """24 kHz mono wav at wav_path. Tries each key the pipeline holds, but only this one model and this one voice."""
    keys = gemini_keys()
    if not keys:
        raise RuntimeError("gemini: no GEMINI_API_KEY* secret in this job")
    # How the style reaches the model. gemini-3.8-flash-tts READ ALOUD both a paragraph of instructions before the text
    # (bench run 52037669939, audition clip I) and a short "In a ... accent, say:" prefix (run 52040279536). Formats:
    #   director  Google's structured TTS prompt: notes under "### DIRECTOR'S NOTES", words to speak under "### TRANSCRIPT"
    #   system    style in systemInstruction, only the text in contents
    #   prefix    "<style>: <text>"            plain  text only, no style
    # voice.py checks the result with speech recognition and fails if more words were spoken than the script holds.
    req_body = {"generationConfig": {"responseModalities": ["AUDIO"],
                                     "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": voice}}}}}
    if not style or style_format == "plain":
        prompt = text
    elif style_format == "system":
        prompt = text; req_body["systemInstruction"] = {"parts": [{"text": style}]}
    elif style_format == "prefix":
        prompt = f"{style.rstrip(': ')}: {text}"
    else:
        prompt = f"### DIRECTOR'S NOTES\n{style}\n\n### TRANSCRIPT\n{text}"
    req_body["contents"] = [{"parts": [{"text": prompt}]}]
    body = json.dumps(req_body).encode()
    last = None
    for i, key in enumerate(keys):
        req = urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent", data=body,
                                     headers={"x-goog-api-key": key, "Content-Type": "application/json"})
        try:
            with urllib.request.urlopen(req, timeout=240) as r:
                part = json.loads(r.read())["candidates"][0]["content"]["parts"][0]["inlineData"]
            raw = wav_path + ".bin"
            open(raw, "wb").write(base64.b64decode(part["data"]))
            mime = part.get("mimeType", "")
            m = re.search(r"rate=(\d+)", mime)
            src = ["-f", "s16le", "-ar", m.group(1) if m else "24000", "-ac", "1"] if ("l16" in mime.lower() or "pcm" in mime.lower()) else []
            sh("ffmpeg", "-y", "-v", "error", *src, "-i", raw, "-ar", "24000", "-ac", "1", wav_path)
            os.unlink(raw)
            return {"model": model, "key_slot": i, "style_format": style_format if style else "plain"}
        except urllib.error.HTTPError as e:
            last = f"HTTP {e.code} {e.read()[:160]!r}"
        except Exception as e:  # noqa: BLE001
            last = str(e)
        print(f"gemini {model} {voice} key slot {i}: {last}", flush=True)
    raise RuntimeError(f"gemini {model} {voice}: no key answered ({last})")


# ---------------------------------------------------------------- shared audio steps
def trim(src, dst):
    """Cut leading/trailing silence, keep 40-60 ms of air, 48 kHz mono wav."""
    sh("ffmpeg", "-y", "-v", "error", "-i", src, "-af",
       "silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.04,areverse,"
       "silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.06,areverse",
       "-ar", "48000", "-ac", "1", dst)


def silence(path, seconds):
    sh("ffmpeg", "-y", "-v", "error", "-f", "lavfi", "-i", "anullsrc=r=48000:cl=mono", "-t", str(seconds), path)


def concat(parts, out):
    lst = out + ".list.txt"
    open(lst, "w").write("".join(f"file '{os.path.abspath(p)}'\n" for p in parts))
    sh("ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", lst, "-c", "copy", out)


def speech_seconds(wav):
    """Seconds of speech: total minus silences of 0.15 s or more (so pauses between sentences don't count as reading)."""
    e = subprocess.run(["ffmpeg", "-hide_banner", "-i", wav, "-af", "silencedetect=n=-40dB:d=0.15", "-f", "null", "-"], capture_output=True, text=True).stderr
    gaps = sum(float(x) for x in re.findall(r"silence_duration: ([\d.]+)", e))
    return max(0.1, dur(wav) - gaps)


def loudnorm(src, dst, I=-18, TP=-1.5):
    m = subprocess.run(["ffmpeg", "-hide_banner", "-i", src, "-af", f"loudnorm=I={I}:TP={TP}:LRA=11:print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr
    j = json.loads(m[m.rindex("{"):m.rindex("}") + 1])
    af = (f"loudnorm=I={I}:TP={TP}:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}"
          f":measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true")
    sh("ffmpeg", "-y", "-v", "error", "-i", src, "-af", af, "-ar", "48000", "-ac", "1", dst)
    return j


def measure(path):
    """Integrated loudness and true peak of a finished file (ebur128)."""
    e = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", path, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
    I = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", e)[-1]); TP = float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", e)[-1])
    return {"lufs": I, "true_peak_dbtp": TP}
