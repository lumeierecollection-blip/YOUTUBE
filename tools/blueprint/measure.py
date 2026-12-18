#!/usr/bin/env python3
"""Measure a reference (or a new video) into blueprint numbers.

Usage:
  measure.py --id ID --channel CH --format shorts|long --asr asr.json --psd Scenes.csv \
             [--duration S] [--source-url URL] --out OUTDIR

Writes OUTDIR/script-map.json (measured + evidence, empty formula/beats for the analyst)
and OUTDIR/edit-blueprint.json (cut times and shot-length stats).
Same tool measures the new video, so reference and new numbers are directly comparable.
"""
import argparse, csv, json, pathlib, re, statistics

ABBR = ("mr", "mrs", "ms", "dr", "st", "vs", "jr", "sr")


def pct(xs, p):
    xs = sorted(xs)
    if not xs:
        return 0.0
    k = (len(xs) - 1) * p
    f, c = int(k), min(int(k) + 1, len(xs) - 1)
    return xs[f] + (xs[c] - xs[f]) * (k - f)


def stats(xs):
    return {"mean": round(statistics.fmean(xs), 3), "median": round(statistics.median(xs), 3),
            "p10": round(pct(xs, 0.1), 3), "p90": round(pct(xs, 0.9), 3), "min": round(min(xs), 3), "max": round(max(xs), 3)}


def split_sentences(text):
    parts = re.split(r"(?<=[.!?])\s+(?=[A-Z\"'“])", text.strip())
    out, buf = [], ""
    for p in parts:
        buf = (buf + " " + p).strip() if buf else p
        last = buf.rstrip(".!?").split()[-1].lower() if buf.rstrip(".!?").split() else ""
        if last in ABBR and not buf.endswith(("!", "?")):
            continue
        out.append(buf)
        buf = ""
    if buf:
        out.append(buf)
    return [s for s in out if s.split()]


def load_cuts(psd_csv):
    cuts, ends = [], []
    with open(psd_csv, encoding="utf-8", newline="") as f:
        rows = list(csv.reader(f))
    for r in rows:
        if r and r[0].isdigit():
            cuts.append(float(r[3]))
            ends.append(float(r[6]))
    return cuts, (ends[-1] if ends else 0.0)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--id", required=True)
    ap.add_argument("--channel", default="")
    ap.add_argument("--format", required=True, choices=["shorts", "long"])
    ap.add_argument("--asr", required=True)
    ap.add_argument("--psd")
    ap.add_argument("--cuts-json", help="lite.json with duration_s and cut_times (ffmpeg scene 0.30, 320 px)")
    ap.add_argument("--duration", type=float)
    ap.add_argument("--source-url", default="")
    ap.add_argument("--out", required=True)
    a = ap.parse_args()
    out = pathlib.Path(a.out)
    out.mkdir(parents=True, exist_ok=True)

    asr = json.load(open(a.asr, encoding="utf-8"))
    lines = [l for l in asr["lines"] if l.get("text", "").strip()]
    cuts, psd_end = ([], 0.0)
    detector = "PySceneDetect detect-content (default threshold)"
    if a.psd:
        cuts, psd_end = load_cuts(a.psd)
    elif a.cuts_json:
        lj = json.load(open(a.cuts_json, encoding="utf-8"))
        cuts, psd_end = [0.0] + lj["cut_times"], float(lj["duration_s"])
        detector = "ffmpeg scene>0.30 on 320 px frames (light pass; misses gradual changes and page scrolls)"
    dur = a.duration or psd_end or (lines[-1]["end"] if lines else 0.0)

    text = " ".join(l["text"].strip() for l in lines)
    words = text.split()
    sents = split_sentences(text)
    slen = [len(s.split()) for s in sents]
    first = lines[0]["start"] if lines else 0.0
    gaps = [lines[i + 1]["start"] - lines[i]["end"] for i in range(len(lines) - 1)]
    q_times = [round(l["start"], 2) for l in lines if "?" in l["text"]]
    w30 = round(sum(len(l["text"].split()) * min(1.0, (30 - l["start"]) / max(l["end"] - l["start"], 1e-6)) for l in lines if l["start"] < 30))
    speech_s = sum(l["end"] - l["start"] for l in lines)

    script = {
        "evidence": {
            "reference_id": a.id, "channel": a.channel, "format": a.format, "source_url": a.source_url,
            "inspected": ["ASR transcript lines 0-%.1f s (%s)" % (lines[-1]["end"] if lines else 0, asr.get("engine", "asr"))],
            "not_inspected": ["Beat functions, formula and devices are not yet labelled. Fill after reading the transcript."],
            "tools": [asr.get("engine", "asr")],
        },
        "measured": {
            "duration_s": round(dur, 2), "words": len(words), "words_per_minute": round(len(words) / (speech_s / 60), 1) if speech_s else 0,
            "sentences": len(sents),
            "sentence_len_words": {"mean": round(statistics.fmean(slen), 2) if slen else 0, "median": statistics.median(slen) if slen else 0, "p90": round(pct(slen, 0.9), 1), "max": max(slen) if slen else 0},
            "first_speech_s": round(first, 2),
            "questions": sum(1 for s in sents if s.endswith("?")),
            "question_times_s": q_times,
            "numbers_spoken": len(re.findall(r"\b\d[\d,\.]*\b", text)),
            "quotes_marked": len(re.findall(r"\bquote\b|\"", text, flags=re.I)) // 2,
            "pause_gaps_over_0_6s": sum(1 for g in gaps if g > 0.6),
            "words_in_first_30s": w30,
            "hook_text_first_sentence": sents[0] if sents else "",
            "asr_line_len_s": {"mean": round(statistics.fmean([l["end"] - l["start"] for l in lines]), 2) if lines else 0, "max": round(max([l["end"] - l["start"] for l in lines]), 2) if lines else 0},
            "sentence_stats_reliable": bool(lines) and max(l["end"] - l["start"] for l in lines) <= 12,
        },
        "formula": {},
        "beats": [{"id": "b0", "start_s": 0, "end_s": round(dur, 2), "function": "other", "summary": "UNLABELLED", "tag": "inferred"}],
    }
    (out / "script-map.json").write_text(json.dumps(script, indent=1), encoding="utf-8")

    edit = {"evidence": dict(script["evidence"], inspected=["shot cuts: " + detector], not_inspected=["transitions type, text animation, motion graphics, SFX (need frame or audio review)"], tools=[detector]),
            "detector": detector, "duration_s": round(dur, 2)}
    if cuts:
        starts = cuts
        lens = [round(b - a_, 3) for a_, b in zip(starts, starts[1:] + [psd_end])]
        edit["cut_times_s"] = [round(c, 3) for c in starts[1:]]
        edit["shot_length_s"] = stats(lens)
        edit["cuts_per_minute"] = round(len(starts[1:]) / (dur / 60), 2) if dur else 0
        edit["first_cut_s"] = round(starts[1], 3) if len(starts) > 1 else None
        bounds = [l["start"] for l in lines] + [l["end"] for l in lines]
        near = sum(1 for c in starts[1:] if any(abs(c - b) <= 0.25 for b in bounds))
        edit["narration_visual_sync"] = {"cut_near_speech_boundary_share": round(near / max(1, len(starts) - 1), 3), "tag": "observed"}
        win = max(10.0, dur / 8)
        secs, t = [], 0.0
        while t < dur:
            inside = [l for s_, l in zip(starts, lens) if t <= s_ < t + win]
            if inside:
                m = statistics.fmean(inside)
                secs.append({"start_s": round(t, 1), "end_s": round(min(t + win, dur), 1), "mean_shot_s": round(m, 2), "label": "fast" if m < 2 else "medium" if m < 5 else "slow"})
            t += win
        edit["sections"] = secs
    else:
        edit["cut_times_s"] = []
        edit["shot_length_s"] = {"mean": 0, "median": 0, "p10": 0, "p90": 0, "min": 0, "max": 0}
    edit["audio"] = {"voice_ratio": round(speech_s / dur, 3) if dur else 0, "music_present": False, "music_notes": {"value": "NOT MEASURED. Needs audio analysis.", "tag": "inferred"}}
    (out / "edit-blueprint.json").write_text(json.dumps(edit, indent=1), encoding="utf-8")
    print(json.dumps({"words": len(words), "wpm": script["measured"]["words_per_minute"], "mean_sentence": script["measured"]["sentence_len_words"]["mean"], "cuts": len(cuts) - 1 if cuts else 0, "mean_shot_s": edit["shot_length_s"]["mean"]}))


if __name__ == "__main__":
    main()
