"""Measure narration pacing, and check every scripted word is spoken, for one or more narrations.
usage: python pacing-report.py <script.json> <out-dir> <label>=<audio-dir> [<label>=<audio-dir> ...]
Each audio dir holds narration.mp3 and timing.json (tts-beats.py or tts-paced.py format).
Per narration: sentence-by-sentence speaking rate (spoken syllables per second, numbers expanded as read), the silence after each
sentence, how much the rate varies (coefficient of variation), and an ASR check (faster-whisper, local, CPU) that the words heard
match the script in order. Writes <out>/pacing-report.json and <out>/pacing-report.md. Measurements, not a listening test."""
import difflib, json, os, re, statistics, sys
from num2words import num2words

script = json.load(open(sys.argv[1], encoding="utf8"))
out = sys.argv[2]; os.makedirs(out, exist_ok=True)
runs = [a.split("=", 1) for a in sys.argv[3:]]


def spoken(text):
    t = re.sub(r"(\d+)", lambda m: " " + num2words(int(m.group(1)), lang="en") + " ", text)
    return re.sub(r"[^a-z' ]", " ", t.lower().replace("-", " ")).split()


def syllables(word):
    w = word.lower().strip("'")
    groups = re.findall(r"[aeiouy]+", w)
    n = len(groups)
    if w.endswith("e") and not w.endswith(("le", "ee")) and n > 1:
        n -= 1
    return max(1, n)


def script_sentences():
    ss = []
    for b in script["beats"]:
        for s in re.findall(r"[^.?!]+[.?!]+|[^.?!]+$", b["text"].strip()):
            if s.strip():
                ss.append({"beat": b["id"], "text": s.strip(), "tokens": len(s.split())})
    return ss


def sentence_times(timing):
    words = [(b["t0"] + w["t0"], b["t0"] + w["t1"], w["w"]) for b in timing["beats"] for w in b["words"]]
    ss, i, outl = script_sentences(), 0, []
    if sum(s["tokens"] for s in ss) != len(words):
        return None, words
    for s in ss:
        chunk = words[i:i + s["tokens"]]; i += s["tokens"]
        outl.append({**s, "t0": chunk[0][0], "t1": chunk[-1][1]})
    for k, s in enumerate(outl):
        s["pause_after"] = round(outl[k + 1]["t0"] - s["t1"], 3) if k + 1 < len(outl) else None
        sy = sum(syllables(w) for w in spoken(s["text"]))
        s["syllables"] = sy
        s["dur"] = round(s["t1"] - s["t0"], 3)
        s["syl_per_s"] = round(sy / max(0.2, s["dur"]), 2)
    return outl, words


_model = None
def asr(mp3):
    global _model
    from faster_whisper import WhisperModel
    if _model is None:
        _model = WhisperModel(os.environ.get("ASR_MODEL", "small.en"), device="cpu", compute_type="int8")
    import subprocess, numpy as np
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", mp3, "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], capture_output=True, check=True).stdout
    segs, _ = _model.transcribe(np.frombuffer(raw, dtype=np.float32), language="en", word_timestamps=True, beam_size=5)
    ws = [(w.start, w.end, w.word.strip()) for s in segs for w in s.words]
    return ws


report = {"runs": {}}
ref = [w for b in script["beats"] for w in spoken(b["text"])]
for label, d in runs:
    timing = json.load(open(os.path.join(d, "timing.json"), encoding="utf8"))
    sents, words = sentence_times(timing)
    r = {"duration_s": timing["duration"], "engine": timing.get("engine", "tts-beats"), "rate": timing.get("rate"), "gap": timing.get("gap")}
    if sents:
        rates = [s["syl_per_s"] for s in sents]
        pauses = [s["pause_after"] for s in sents if s["pause_after"] is not None]
        r.update({"sentences": sents, "syl_per_s_mean": round(statistics.mean(rates), 2), "syl_per_s_min": min(rates), "syl_per_s_max": max(rates),
                  "rate_cv": round(statistics.pstdev(rates) / statistics.mean(rates), 3), "pause_min": min(pauses), "pause_max": max(pauses),
                  "pause_mean": round(statistics.mean(pauses), 3), "distinct_pauses": len(set(round(p, 2) for p in pauses))})
        inside = [s["pause_after"] for k, s in enumerate(sents[:-1]) if sents[k + 1]["beat"] == s["beat"]]
        between = [s["pause_after"] for k, s in enumerate(sents[:-1]) if sents[k + 1]["beat"] != s["beat"]]
        r["pause_inside_beat_mean"] = round(statistics.mean(inside), 3) if inside else None
        r["pause_between_beats_mean"] = round(statistics.mean(between), 3) if between else None
    else:
        r["sentences_error"] = "word count from TTS does not match the script's tokens; sentence timing skipped"
    try:
        heard = asr(os.path.join(d, "narration.mp3"))
        hyp = [w for _, _, t in heard for w in spoken(t)]
        sm = difflib.SequenceMatcher(a=ref, b=hyp, autojunk=False)
        diffs = [{"op": op, "script": " ".join(ref[a0:a1]), "heard": " ".join(hyp[b0:b1])} for op, a0, a1, b0, b1 in sm.get_opcodes() if op != "equal"]
        errs = sum(max(a1 - a0, b1 - b0) for op, a0, a1, b0, b1 in sm.get_opcodes() if op != "equal")
        gaps = [round(heard[k + 1][0] - heard[k][1], 3) for k in range(len(heard) - 1)]
        r["asr"] = {"model": os.environ.get("ASR_MODEL", "small.en"), "word_error_rate": round(errs / len(ref), 3), "differences": diffs,
                    "heard_text": " ".join(t for _, _, t in heard), "gaps_over_0_3s": sum(g > 0.3 for g in gaps), "longest_gap_s": max(gaps) if gaps else 0}
    except Exception as e:
        r["asr"] = {"error": repr(e)}
    report["runs"][label] = r

json.dump(report, open(os.path.join(out, "pacing-report.json"), "w"), indent=1, default=lambda o: o.item() if hasattr(o, "item") else str(o))
lines = ["# Narration pacing report", "", "Spoken syllables per second per sentence (numbers counted as read aloud), silence after each sentence, and an ASR word check. Measured, not listened to.", ""]
lines.append("| | " + " | ".join(l for l, _ in runs) + " |")
lines.append("|---|" + "---|" * len(runs))
def row(name, key, fmt="{}"):
    lines.append(f"| {name} | " + " | ".join(fmt.format(report['runs'][l].get(key, '')) if report['runs'][l].get(key) is not None else "" for l, _ in runs) + " |")
row("Length (s)", "duration_s"); row("Mean rate (syl/s)", "syl_per_s_mean"); row("Slowest sentence", "syl_per_s_min"); row("Fastest sentence", "syl_per_s_max")
row("Rate variation (CV)", "rate_cv"); row("Shortest pause (s)", "pause_min"); row("Longest pause (s)", "pause_max"); row("Different pause lengths", "distinct_pauses")
row("Mean pause inside a beat (s)", "pause_inside_beat_mean"); row("Mean pause between beats (s)", "pause_between_beats_mean")
lines.append("| ASR word error rate | " + " | ".join(str(report['runs'][l].get('asr', {}).get('word_error_rate', 'n/a')) for l, _ in runs) + " |")
for l, _ in runs:
    r = report["runs"][l]
    lines += ["", f"## {l}", "", "| Beat | Sentence | syl/s | pause after (s) |", "|---|---|---|---|"]
    for s in r.get("sentences", []):
        lines.append(f"| {s['beat']} | {s['text']} | {s['syl_per_s']} | {s['pause_after'] if s['pause_after'] is not None else ''} |")
    for d in r.get("asr", {}).get("differences", []):
        lines.append(f"- ASR difference ({d['op']}): script \"{d['script']}\", heard \"{d['heard']}\"")
open(os.path.join(out, "pacing-report.md"), "w").write("\n".join(lines) + "\n")
print("\n".join(lines[:16]))
