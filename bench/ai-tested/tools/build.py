#!/usr/bin/env python3
"""Assemble the HyperFrames project for the issue #37 benchmark.

Reads the template project (index.html with {{DURATION}} placeholders), the prep outputs (NTSB page render, photo, word boxes),
the narration word timings, and the AI Tested palette from platform/channels/ai-tested/channel.json (colour lives in config).
Writes OUT/index.html, OUT/data.js and OUT/assets/*. Cue times are looked up from the spoken words; a missing cue fails the build.
Usage: build.py TEMPLATE_DIR SRC_DIR OUT_DIR   (OUT_DIR must already hold node_modules with gsap and @fontsource fonts)
"""
import json, pathlib, re, shutil, sys

MAX_S = 15.0
TAIL_S = 1.5


def find(words, sent, pattern, nth=1, start=0.0):
    rx = re.compile(pattern, re.I)
    k = 0
    for w in words:
        if w["sent"] == sent and w["s"] >= start and rx.search(w["w"]):
            k += 1
            if k == nth:
                return w
    raise SystemExit(f"cue not found: sentence {sent} /{pattern}/ #{nth}")


def main(tpl, src, out):
    tpl, src, out = map(pathlib.Path, (tpl, src, out))
    (out / "assets" / "fonts").mkdir(parents=True, exist_ok=True)
    shutil.copy(src / "assets" / "photo.jpg", out / "assets" / "photo.jpg")
    shutil.copy(src / "assets" / "page-v.png", out / "assets" / "page-v.png")
    shutil.copy(src / "voice.mp3", out / "assets" / "voice.mp3")
    nm = out / "node_modules"
    shutil.copy(nm / "gsap" / "dist" / "gsap.min.js", out / "assets" / "gsap.min.js")
    for fam, wts in (("space-grotesk", (400, 500, 600, 700)), ("jetbrains-mono", (400, 500, 700))):
        for wt in wts:
            shutil.copy(nm / "@fontsource" / fam / "files" / f"{fam}-latin-{wt}-normal.woff2", out / "assets" / "fonts")

    W = json.loads((src / "words.json").read_text(encoding="utf-8"))
    words, sents = W["words"], W["sentences"]
    hits = json.loads((src / "hits.json").read_text(encoding="utf-8"))
    recon = json.loads((src / "recon.json").read_text(encoding="utf-8"))
    sent_box = next(h["box"] for h in hits["The ADS detected the pedestrian 5.6 seconds before impact"] if h["page"] == "page-v")
    num = next(w for w in recon["pages"]["page-v"]["words"] if w[0] == "5.6" and abs(w[2] - sent_box[1]) < 0.01)

    cue = {
        "uber": find(words, 0, r"^uber")["s"],
        "detected": find(words, 0, r"detect")["s"],
        "n56": find(words, 0, r"5")["s"],
        "impact_end": find(words, 0, r"impact")["e"],
        "s1": sents[1]["s"],
        "veh1": find(words, 1, r"vehicle", 1)["s"],
        "other": find(words, 1, r"other")["s"],
        "veh2": find(words, 1, r"vehicle", 2)["s"],
        "bic": find(words, 1, r"bicycle")["s"],
        "s1_end": sents[1]["speech_end"],
        "s2": sents[2]["s"],
        "n12": find(words, 2, r"1")["s"],
        "emerg": find(words, 2, r"emergency")["s"],
        "design": find(words, 2, r"design")["s"],
        "held": find(words, 2, r"held")["s"],
        "second_end": find(words, 2, r"^second\W*$")["e"],
        "speech_end": words[-1]["e"],
    }
    dur = round(min(MAX_S, cue["speech_end"] + TAIL_S), 3)
    cue["end"] = dur
    pal = json.loads(pathlib.Path("platform/channels/ai-tested/channel.json").read_text(encoding="utf-8"))["palette"]
    data = {
        "duration": dur, "cue": cue, "palette": pal,
        "page": {"img": "assets/page-v.png", "aspect": recon["pages"]["page-v"]["size_pt"][1] / recon["pages"]["page-v"]["size_pt"][0],
                 "sentence": sent_box, "num": num[1:5]},
        "voice": {"engine": W["engine"], "name": W["voice"], "rate": W["rate"]},
    }
    (out / "data.js").write_text("window.BENCH = " + json.dumps(data, indent=1) + ";\n", encoding="utf-8")
    html = (tpl / "index.html").read_text(encoding="utf-8").replace("{{DURATION}}", str(dur))
    (out / "index.html").write_text(html, encoding="utf-8")
    print(json.dumps({"duration": dur, "cues": cue}, indent=1))


if __name__ == "__main__":
    main(*sys.argv[1:4])
