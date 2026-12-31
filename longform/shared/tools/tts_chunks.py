#!/usr/bin/env python3
"""Per-paragraph Gemini narration with caching and word timing. Reuses src/utils/tts_gemini.py (synth, pause trim, lead guard,
faster-whisper alignment). No other voice, no Edge-TTS fallback.

    python tts_chunks.py JOB.json --cache DIR --out DIR [--dry]

Narration file: paragraphs separated by a blank line. "## Title" lines are chapter markers (not spoken). "# ..." lines are comments.
job.voice = {"name": "Charon", "style": "...", "model": optional pin, "say": {"written": "spoken"}, "gap_s": 0.6, "chapter_gap_s": 1.4}

Cache: one <sha>.mp3 + <sha>.json per paragraph, keyed by (voice, style, spoken text). Unchanged text is never regenerated.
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
    keys = [key_of(voice, style, s) for s in spoken]
    todo = [i for i, k in enumerate(keys) if not (cache / f"{k}.mp3").exists()]
    words_total = sum(len(s.split()) for s in spoken)
    print(f"tts: {len(paras)} paragraphs, {words_total} words (about {words_total / 150:.1f} min), {len(todo)} to request, {len(paras) - len(todo)} cached")
    if a.dry:
        return 0
    pace, failed, report = [0.0], None, []
    for i, (s, k) in enumerate(zip(spoken, keys)):
        mp3, meta = cache / f"{k}.mp3", cache / f"{k}.json"
        if not mp3.exists():
            if failed:
                continue
            try:
                model = synth_one(s, voice, style, mp3, pace)
            except RuntimeError as e:
                failed = f"paragraph {i}: {e}"
                print(f"tts: STOPPED {failed}", flush=True)
                continue
            meta.write_text(json.dumps({"model": model, "text": s}), encoding="utf-8")
        m = json.loads(meta.read_text(encoding="utf-8")) if meta.exists() else {"text": s}
        if "words" not in m:
            words, matched, total = aligned(mp3, s)
            m.update(words=words, matched=matched, total=total)
            meta.write_text(json.dumps(m), encoding="utf-8")
        report.append({"paragraph": i, "key": k, "model": m.get("model"), "matched": m["matched"], "words": m["total"],
                       "seconds": round(C.duration(mp3), 2)})
        print(f"tts: paragraph {i}: {report[-1]['seconds']} s, {m['matched']}/{m['total']} words matched", flush=True)
    rep = {"voice": voice, "style": style, "paragraphs": len(paras), "done": len(report), "failed": failed, "items": report,
           "models": sorted({r["model"] for r in report if r["model"]})}
    (out / "tts-report.json").write_text(json.dumps(rep, indent=1), encoding="utf-8")
    if failed:
        return 3

    # assemble one timeline
    pcm, t, tp, words, sentences = bytearray(), 0.0, [], [], []

    def silence(sec):
        nonlocal t
        n = int(round(sec * SR))
        pcm.extend(b"\x00\x00" * n)
        t += n / SR

    silence(job["lead_s"])
    starts = {c["paragraph"] for c in chapters}
    for i, k in enumerate(keys):
        if i:
            silence(v.get("chapter_gap_s", 1.4) if i in starts else v.get("gap_s", 0.6))
        data = subprocess.run(["ffmpeg", "-v", "error", "-i", str(cache / f"{k}.mp3"), "-f", "s16le", "-ar", str(SR), "-ac", "1", "-"],
                              check=True, capture_output=True).stdout
        t0, d = t, len(data) / 2 / SR
        pcm.extend(data)
        t += d
        m = json.loads((cache / f"{k}.json").read_text(encoding="utf-8"))
        ws = [{"text": w["text"], "start": round(w["start"] + t0, 3), "end": round(w["end"] + t0, 3), "paragraph": i} for w in m["words"]]
        words += ws
        tp.append({"i": i, "text": paras[i], "start": round(t0, 3), "end": round(t0 + d, 3)})
        cur = 0
        for s0, s1 in G.sentence_spans(spoken[i]):
            n = len([x for x in spoken[i][s0:s1].split() if C.norm(x)])
            if n and ws[cur:cur + n]:
                sentences.append({"text": spoken[i][s0:s1].strip(), "start": ws[cur]["start"], "end": ws[cur:cur + n][-1]["end"], "paragraph": i})
            cur += n
    silence(job["tail_s"])
    raw = out / "voice.raw"
    raw.write_bytes(bytes(pcm))
    C.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(SR), "-ac", "1", "-i", str(raw), str(out / "voice.wav")])
    raw.unlink()
    ch = [{"title": c["title"], "paragraph": c["paragraph"], "start": tp[c["paragraph"]]["start"]} for c in chapters if c["paragraph"] < len(tp)]
    (out / "timing.json").write_text(json.dumps({"duration": round(t, 3), "paragraphs": tp, "chapters": ch, "sentences": sentences, "words": words}, indent=1), encoding="utf-8")
    (out / "narration.srt").write_text("".join(f"{n + 1}\n{ts(c['start'])} --> {ts(c['end'])}\n{c['text']}\n\n" for n, c in enumerate(sentences)), encoding="utf-8")
    print(f"tts: timeline {t:.1f} s")
    return 0


if __name__ == "__main__":
    sys.exit(main())
