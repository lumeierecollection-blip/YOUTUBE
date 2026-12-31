#!/usr/bin/env python3
"""Continuous Gemini narration (the whole script as one performance) with caching and word timing. Reuses src/utils/tts_gemini.py (synth, pause trim, lead guard,
faster-whisper alignment). No other voice, no Edge-TTS fallback.

    python tts_chunks.py JOB.json --cache DIR --out DIR [--dry]

Narration file: paragraphs separated by a blank line. "## Title" lines are chapter markers (not spoken). "# ..." lines are comments.
job.voice = {"name": "Charon", "style": "...", "model": optional pin, "say": {"written": "spoken"}, "gap_s": 0.6, "chapter_gap_s": 1.4}

Cache: one <sha>.mp3 + <sha>.json per request block, keyed by (voice, style, spoken text). Unchanged text is never regenerated.
Exit codes: 0 all done; 3 quota/API failure (everything synthesised so far IS cached: run again later, only the rest is requested).
Writes OUT/voice.wav (48 kHz mono, not levelled), OUT/timing.json, OUT/narration.srt, OUT/tts-report.json."""
import argparse
import hashlib
import json
import os
import pathlib
import subprocess
import sys
import time
import zlib

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import common as C  # noqa: E402

sys.path.insert(0, str(C.TOOLS_REPO / "src" / "utils"))
import tts_gemini as G  # noqa: E402
from tts_words import ts  # noqa: E402

SR = 48000


def parse(text):
    paras, chapters, buf = [], [], []

    def flush():
        if buf:
            paras.append(" ".join(buf))
            buf.clear()

    for line in text.splitlines():
        s = line.strip()
        if s.startswith("## "):
            flush()
            chapters.append({"title": s[3:].strip(), "paragraph": len(paras)})
        elif s.startswith("#"):
            continue
        elif not s:
            flush()
        else:
            buf.append(s)
    flush()
    return paras, chapters


def key_of(voice, style, spoken):
    return hashlib.sha256(json.dumps([voice, style, spoken], ensure_ascii=False).encode()).hexdigest()[:20]


def rotate_keys(channel):
    """Six channels share the free quota: each starts on a different key, then falls through to the others."""
    base = G.keys()
    if base:
        n = zlib.crc32(channel.encode()) % len(base)
        G.keys = lambda: base[n:] + base[:n]


def synth_one(spoken, voice, style, mp3, pace):
    waits = [65, 120, 240]
    for i in range(len(waits) + 1):
        since = time.time() - pace[0]
        if since < 8:
            time.sleep(8 - since)
        pace[0] = time.time()
        try:
            mime, data, model = G.synth(spoken, voice, style)
            break
        except RuntimeError as e:
            if i == len(waits):
                raise
            print(f"tts: {e}; waiting {waits[i]} s", flush=True)
            time.sleep(waits[i])
    if not ("l16" in (mime or "").lower() or "pcm" in (mime or "").lower()):
        data, mime = G.to_pcm(data), "audio/L16;codec=pcm;rate=24000"
    G.to_mp3(mime, data, str(mp3))
    return model


def aligned(mp3, spoken):
    words, matched, total = G.align(str(mp3), spoken)
    cut = G.lead_cut(words[0]["start"] if words else None)
    if cut:
        tmp = str(mp3) + ".lead.mp3"
        C.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{cut:.3f}", "-i", str(mp3), "-ar", "24000", "-ac", "1", "-b:a", "192k", tmp])
        os.replace(tmp, mp3)
        words, matched, total = G.align(str(mp3), spoken)
    return words, matched, total


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("job")
    ap.add_argument("--cache", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--dry", action="store_true", help="count what would be requested, synthesise nothing")
    a = ap.parse_args()
    job = C.load_job(a.job)
    v = job["voice"]
    voice, style = v["name"], v.get("style", "")
    if v.get("model"):
        G.MODELS = [v["model"]]
    rotate_keys(job.get("channel", job.get("id", "")))
    paras, chapters = parse(C.path(job, job["narration"]).read_text(encoding="utf-8"))
    if not paras:
        raise SystemExit("no paragraphs in narration")
    cache, out = pathlib.Path(a.cache), pathlib.Path(a.out)
    cache.mkdir(parents=True, exist_ok=True)
    out.mkdir(parents=True, exist_ok=True)
    spoken = []
    for p in paras:
        for k, r in v.get("say", {}).items():
            p = p.replace(k, r)
        spoken.append(p)
    words_total = sum(len(s.split()) for s in spoken)
    starts = sorted({c["paragraph"] for c in chapters} | {0})
    print(f"tts: ONE continuous performance requested for {len(paras)} paragraphs, {words_total} words (about {words_total / 150:.1f} min)")
    if a.dry:
        return 0
    os.environ.setdefault("TTS_HTTP_TIMEOUT", "900")
    os.environ.setdefault("TTS_PAUSE_TRIM", str(v.get("pause_trim", 0.9)))   # only dead air is cut; breaths and beats stay
    pace, failed, units, splits = [0.0], None, [], []

    def speak(lo, hi):
        """Paragraphs lo..hi-1 as ONE request. Split only if the provider cannot return all of it, and only at a chapter or paragraph break."""
        text = "\n\n".join(spoken[lo:hi])
        k = key_of(voice, style, text)
        mp3, meta = cache / f"{k}.mp3", cache / f"{k}.json"
        why = None
        try:
            if not mp3.exists():
                model = synth_one(text, voice, style, mp3, pace)
                meta.write_text(json.dumps({"model": model, "text": text}), encoding="utf-8")
            m = json.loads(meta.read_text(encoding="utf-8"))
            if "words" not in m:
                words, matched, total = aligned(mp3, text)
                m.update(words=words, matched=matched, total=total)
                meta.write_text(json.dumps(m), encoding="utf-8")
            # numbers and names are often transcribed differently, so truncation is judged mainly by length
            if m["matched"] / m["total"] < 0.65 or C.duration(mp3) < m["total"] * 0.25:
                why = f"only {m['matched']}/{m['total']} words came back (truncated or misread)"
        except RuntimeError as e:
            why = str(e)[:300]
            if "429" in why or "quota" in why.lower():
                raise
        if why is None:
            units.append((lo, hi, k, m))
            return
        mp3.unlink(missing_ok=True)
        meta.unlink(missing_ok=True)
        if hi - lo < 2:
            raise RuntimeError(f"paragraph {lo}: {why}")
        inner = [p for p in starts if lo < p < hi] or list(range(lo + 1, hi))
        half = sum(len(s.split()) for s in spoken[lo:hi]) / 2
        cut = min(inner, key=lambda p: abs(sum(len(s.split()) for s in spoken[lo:p]) - half))
        splits.append({"paragraphs": [lo, hi], "at": cut, "reason": why})
        print(f"tts: paragraphs {lo}-{hi - 1} could not be one request ({why}); splitting at paragraph {cut}", flush=True)
        speak(lo, cut)
        speak(cut, hi)

    try:
        speak(0, len(paras))
    except RuntimeError as e:
        failed = str(e)
        print(f"tts: STOPPED {failed}", flush=True)
    report = [{"paragraphs": [lo, hi - 1], "key": k, "model": m.get("model"), "matched": m["matched"], "words": m["total"],
               "seconds": round(C.duration(cache / f"{k}.mp3"), 2)} for lo, hi, k, m in units]
    rep = {"voice": voice, "style": style, "paragraphs": len(paras), "requests_used": len(units),
           "continuity": "single request" if len(units) == 1 and not splits else f"{len(units)} blocks (provider limit, see splits)",
           "splits": splits, "failed": failed, "items": report, "models": sorted({r["model"] for r in report if r["model"]})}
    (out / "tts-report.json").write_text(json.dumps(rep, indent=1), encoding="utf-8")
    if failed:
        return 3

    # assemble one timeline: each block's words are sliced back into paragraphs; no gaps are added inside a block
    pcm, t, tp, words, sentences = bytearray(), 0.0, [], [], []

    def silence(sec):
        nonlocal t
        n = int(round(sec * SR))
        pcm.extend(b"\x00\x00" * n)
        t += n / SR

    silence(job["lead_s"])
    for u, (lo, hi, k, m) in enumerate(units):
        if u:
            silence(v.get("chapter_gap_s", 1.4) if lo in starts else v.get("gap_s", 0.6))
        data = subprocess.run(["ffmpeg", "-v", "error", "-i", str(cache / f"{k}.mp3"), "-f", "s16le", "-ar", str(SR), "-ac", "1", "-"],
                              check=True, capture_output=True).stdout
        t0 = t
        pcm.extend(data)
        t += len(data) / 2 / SR
        at = 0
        for i in range(lo, hi):
            n = len([x for x in spoken[i].split() if C.norm(x)])
            ws = [{"text": w["text"], "start": round(w["start"] + t0, 3), "end": round(w["end"] + t0, 3), "paragraph": i} for w in m["words"][at:at + n]]
            at += n
            if not ws:
                continue
            words += ws
            tp.append({"i": i, "text": paras[i], "start": ws[0]["start"], "end": ws[-1]["end"]})
            cur = 0
            for s0, s1 in G.sentence_spans(spoken[i]):
                n2 = len([x for x in spoken[i][s0:s1].split() if C.norm(x)])
                if n2 and ws[cur:cur + n2]:
                    sentences.append({"text": spoken[i][s0:s1].strip(), "start": ws[cur]["start"], "end": ws[cur:cur + n2][-1]["end"], "paragraph": i})
                cur += n2
    silence(job["tail_s"])
    inserts, shift = [], []
    for n, x in enumerate(sorted(v.get("inserts", []), key=lambda x: x["after_paragraph"])):
        import clips as K
        mp4 = out / f"insert{n}.mp4"
        if "url" in x:   # an official recording (video or audio only) with its licence stated in the job
            if not (x.get("licence") and x.get("source_url")):
                raise SystemExit("an insert fetched by url needs licence and source_url")
            raw = out / f"insert{n}.src"
            raw.write_bytes(K.get(x["url"]))
            C.run(["ffmpeg", "-v", "error", "-y", "-ss", str(x.get("in", 0)), *(["-to", str(x["out"])] if x.get("out") else []), "-i", str(raw), "-c:a", "aac", "-b:a", "192k", "-vn", str(mp4)])
            raw.unlink()
            rec = {"title": x.get("title", x["url"]), "source_url": x["source_url"], "licence": x["licence"]}
        else:
            rec = K.fetch(x["title"], mp4, x.get("in", 0), x.get("out"))
        data = subprocess.run(["ffmpeg", "-v", "error", "-i", str(mp4), "-vn", "-af", "loudnorm=I=-18:TP=-2:LRA=11", "-f", "s16le", "-ar", str(SR), "-ac", "1", "-"], check=True, capture_output=True).stdout
        # subtitles carry what the speaker actually said: aligned to "text" when given (and checked), else transcribed
        heard_f = out / f"insert{n}.wav"
        C.run(["ffmpeg", "-v", "error", "-y", "-i", str(mp4), "-vn", "-ar", "16000", "-ac", "1", str(heard_f)])
        if x.get("text"):
            said, matched, total = G.align(str(heard_f), x["text"])
            if matched / max(total, 1) < 0.7:
                raise SystemExit(f"insert {n}: the subtitle text does not match the recording ({matched}/{total} words)")
        else:
            from faster_whisper import WhisperModel
            segs, _ = WhisperModel("small.en", device="cpu", compute_type="int8").transcribe(str(heard_f), language="en", word_timestamps=True)
            said = [{"text": w.word.strip(), "start": w.start, "end": w.end} for sg in segs for w in sg.words]
        heard_f.unlink()
        i, added = x["after_paragraph"], sum(d for _, d in shift)
        cut = 0.0 if i < 0 else (tp[i]["end"] + (tp[i + 1]["start"] if i + 1 < len(tp) else tp[i]["end"] + 0.4)) / 2 + added
        pre, post = (0.0, 0.35) if i < 0 else (0.25, 0.35)
        block = b"\x00\x00" * int(pre * SR) + data + b"\x00\x00" * int(post * SR)
        at = int(round(cut * SR)) * 2
        pcm[at:at] = block
        dur = len(block) / 2 / SR
        shift.append((cut - added, dur))
        inserts.append({"words": [{"text": w["text"], "start": round(w["start"] + cut + pre, 3), "end": round(w["end"] + cut + pre, 3)} for w in said], "start": round(cut + pre, 3), "end": round(cut + pre + len(data) / 2 / SR, 3), "after_paragraph": i, "label": x.get("label", ""), **rec})
        mp4.unlink()
        for junk in out.glob(f"insert{n}.mp4.raw*"):
            junk.unlink()
    moved = lambda s: round(s + sum(d for c, d in shift if s >= c), 3)
    for group in (words, sentences, tp):
        for w in group:
            w["start"], w["end"] = moved(w["start"]), moved(w["end"])
    t = len(pcm) / 2 / SR
    raw = out / "voice.raw"
    raw.write_bytes(bytes(pcm))
    C.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(SR), "-ac", "1", "-i", str(raw), str(out / "voice.wav")])
    raw.unlink()
    ch = [{"title": c["title"], "paragraph": c["paragraph"], "start": tp[c["paragraph"]]["start"]} for c in chapters if c["paragraph"] < len(tp)]
    (out / "timing.json").write_text(json.dumps({"duration": round(t, 3), "paragraphs": tp, "chapters": ch, "sentences": sentences, "words": words, "inserts": inserts}, indent=1), encoding="utf-8")
    (out / "narration.srt").write_text("".join(f"{n + 1}\n{ts(c['start'])} --> {ts(c['end'])}\n{c['text']}\n\n" for n, c in enumerate(sentences)), encoding="utf-8")
    print(f"tts: timeline {t:.1f} s, {rep['continuity']}")
    return 0

if __name__ == "__main__":
    sys.exit(main())
