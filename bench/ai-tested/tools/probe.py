#!/usr/bin/env python3
"""Final AI Tested Short: measure candidate narrations with the locked channel voice before the script is fixed.
Each candidate is synthesised sentence by sentence (as voice.py does, 0.25 s joins) at each rate; speech end is reported.
Nothing is substituted: same voice only. Usage: probe.py probe.json OUT  ->  OUT/probe-results.json (+ mp3s for listening)"""
import asyncio, json, pathlib, subprocess, sys, time
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from voice import synth  # noqa: E402


def main(cfg_path, out):
    cfg = json.loads(pathlib.Path(cfg_path).read_text(encoding="utf-8"))
    out = pathlib.Path(out); out.mkdir(parents=True, exist_ok=True)
    res = {"voice": cfg["voice"], "results": []}
    for name, sents in cfg["candidates"].items():
        for rate in cfg["rates"]:
            t0, per = 0.0, []
            for i, s in enumerate(sents):
                m = out / f"{name}_{rate}_{i}.mp3"
                for k in range(6):
                    try:
                        ws = asyncio.run(synth(s, cfg["voice"], rate, m))
                        if ws:
                            break
                    except Exception as e:  # noqa: BLE001
                        print(f"retry {k + 1}: {e}", file=sys.stderr)
                    time.sleep(5 * (k + 1))
                else:
                    raise SystemExit("edge-tts unavailable")
                dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(m)]).decode())
                per.append({"i": i, "words": len(s.split()), "speech_s": round(ws[-1]["e"] - ws[0]["s"], 3), "file_s": round(dur, 3)})
                end_here = t0 + ws[-1]["e"]
                t0 += dur + 0.25
            words = sum(len(s.split()) for s in sents)
            r = {"candidate": name, "rate": rate, "words": words, "speech_end_s": round(end_here, 2), "sentences": per}
            print(json.dumps({k: r[k] for k in ("candidate", "rate", "words", "speech_end_s")}))
            res["results"].append(r)
    (out / "probe-results.json").write_text(json.dumps(res, indent=1), encoding="utf-8")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
