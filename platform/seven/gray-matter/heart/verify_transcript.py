#!/usr/bin/env python3
"""Transcribe the finished narration on the runner and compare it with the script, word for word.

Why: gemini-3.8-flash-tts reads any style note aloud (issue 39). The voice lock sends plain text only, and voice.py already
fails on clearly extra speech; this is the stricter final check. A recogniser that is independent of the one used for
timings (faster-whisper small.en, not base.en) transcribes narration.wav; both texts are normalised (case, punctuation,
hyphens, digits) and aligned. The result lists every difference. The run FAILS if any run of 3+ words is inserted
(a spoken note or instruction), or if the word error rate is above 5 %. Single-word recogniser slips are reported, not hidden.

usage: verify_transcript.py <script.json> <narration.wav> <out.json>
"""
import difflib, json, re, sys

NUM = {"0": "zero", "1": "one", "2": "two", "3": "three", "4": "four", "5": "five", "6": "six", "7": "seven", "8": "eight", "9": "nine"}


def norm(x):
    x = x.lower().replace("\u2019", "'").replace("-", " ")
    x = re.sub(r"\b(\d)\b", lambda m: NUM[m.group(1)], x)
    x = x.replace("lubdub", "lub dub")
    return re.sub(r"[^a-z' ]", " ", x).split()


def main():
    script, wav, out = sys.argv[1:4]
    S = json.load(open(script))
    ref_text = " ".join(s["text"] for s in S["sentences"])
    from faster_whisper import WhisperModel
    m = WhisperModel("small.en", device="cpu", compute_type="int8")
    segs, _ = m.transcribe(wav, beam_size=5, language="en", condition_on_previous_text=False, vad_filter=False)
    hyp_text = " ".join(s.text.strip() for s in segs)
    ref, hyp = norm(ref_text), norm(hyp_text)
    sm = difflib.SequenceMatcher(a=ref, b=hyp, autojunk=False)
    diffs, errors, longest_insert = [], 0, 0
    for op, a0, a1, b0, b1 in sm.get_opcodes():
        if op == "equal":
            continue
        errors += max(a1 - a0, b1 - b0)
        if op == "insert":
            longest_insert = max(longest_insert, b1 - b0)
        if op == "replace" and (b1 - b0) > (a1 - a0):
            longest_insert = max(longest_insert, (b1 - b0) - (a1 - a0))
        diffs.append({"op": op, "script": " ".join(ref[a0:a1]), "heard": " ".join(hyp[b0:b1])})
    wer = round(errors / max(1, len(ref)), 4)
    res = {
        "recogniser": "faster-whisper small.en (int8, beam 5)", "script_words": len(ref), "heard_words": len(hyp),
        "word_error_rate": wer, "exact_match": not diffs, "differences": diffs, "longest_inserted_run": longest_insert,
        "script_text": ref_text, "heard_text": hyp_text,
        "rule": "fail if 3+ inserted words in a row (spoken note) or WER > 0.05",
    }
    res["pass"] = longest_insert < 3 and wer <= 0.05
    json.dump(res, open(out, "w"), indent=1)
    print(json.dumps({k: res[k] for k in ("pass", "exact_match", "word_error_rate", "script_words", "heard_words", "differences")}))
    if not res["pass"]:
        raise SystemExit("narration does not match the script (see transcript-check.json)")


if __name__ == "__main__":
    main()
