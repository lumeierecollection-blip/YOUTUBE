#!/usr/bin/env python3
"""Final GM-S1 narration: up to 3 reads from the ONE locked voice, keep a read that says the script word for word.

Why (issue 41, run 52071948633): Gemini TTS is not deterministic, and one plain Rasalgethi read was heard by small.en as
"aortic valve shut" where the script says "valves". This driver never changes the voice, model, text or style: each attempt
is the same voice.py call (same lock, one request for the whole script, fail-closed). After each read, two recognisers
(small.en, medium.en) compare the narration with the script. The first read that BOTH hear exactly is kept; if none is exact
after 3 reads, the read with the fewest differences is kept and the differences stay on record (the final
verify_transcript.py step still fails a read with a spoken note or WER > 5 %). Every attempt is logged in voice-attempts.json.

usage: final_voice.py <script.json> <outdir> [attempts=3]
"""
import json, os, shutil, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import verify_transcript as V  # noqa: E402


def main():
    script, out = sys.argv[1], sys.argv[2]
    n = int(sys.argv[3]) if len(sys.argv) > 3 else 3
    os.makedirs(out, exist_ok=True)
    attempts, best = [], None
    for k in range(1, n + 1):
        d = os.path.join(out, f"read{k}")
        r = subprocess.run([sys.executable, os.path.join(HERE, "voice.py"), script, d], capture_output=True, text=True)
        rec = {"attempt": k, "voice_py_exit": r.returncode, "voice_py_tail": (r.stdout + r.stderr)[-600:]}
        if r.returncode == 0:
            res = V.check_all(script, os.path.join(d, "narration.wav"))
            errs = sum(len(x["differences"]) for x in res["by_recogniser"])
            rec.update({"voice_test": json.load(open(os.path.join(d, "voice-test.json"))), "transcript": res, "difference_count": errs})
            if res["pass"] and (best is None or errs < best[1]):
                best = (k, errs)
        attempts.append(rec)
        if r.returncode: print(rec["voice_py_tail"], flush=True)
        print(json.dumps({"attempt": k, "exit": r.returncode, "differences": rec.get("difference_count"),
                          "heard": [x["heard_text"] for x in rec.get("transcript", {}).get("by_recogniser", [])]}), flush=True)
        if best and best[1] == 0:
            break
    log = {"rule": __doc__.split("\n\n")[1].strip(), "attempts": attempts, "kept": best and best[0]}
    json.dump(log, open(os.path.join(out, "voice-attempts.json"), "w"), indent=1)
    if not best:
        raise SystemExit("no read of the locked voice passed (see voice-attempts.json). No fallback voice by design (issue 39).")
    src = os.path.join(out, f"read{best[0]}")
    for f in ("narration.wav", "narration.mp3", "timeline.json", "voice-test.json"):
        shutil.copy(os.path.join(src, f), os.path.join(out, f))
    shutil.copy(os.path.join(src, "voice", "passage.raw.wav"), os.path.join(out, "narration-raw-gemini.wav"))
    print("kept read", best[0], "with", best[1], "recogniser differences")


if __name__ == "__main__":
    main()
