#!/usr/bin/env python3
"""Assemble the HyperFrames project for the final AI Tested Short (issue #41), built on the approved issue #37 benchmark.

Reads the template project (index.html with {{DURATION}} placeholders), the prep outputs (NTSB page renders, photo, word boxes),
the narration word timings, the cue map in the narration file, and the AI Tested palette from platform/channels/ai-tested/channel.json.
Writes OUT/index.html, OUT/data.js and OUT/assets/*. Every cue time is looked up from the spoken words; a missing cue or a missing
phrase box fails the build (nothing is placed by guesswork).
Usage: build.py TEMPLATE_DIR SRC_DIR OUT_DIR [NARRATION_JSON]   (OUT_DIR must already hold node_modules with gsap and @fontsource fonts)
"""
import json, os, pathlib, re, shutil, sys

MAX_S = 35.0    # Shorts hard limit (rendered)
TAIL_S = 1.0

# phrases drawn on each page: name -> (page, phrase searched in the PDF by prep.py, which occurrence: "all" lines or "first" line)
PHRASES = {
    "p56": ("page-v", "The ADS detected the pedestrian 5.6 seconds before impact", "all"),
    "march": ("page-v", "On March 18, 2018, at 9:58 p.m.", "all"),
    "tempe": ("page-v", "in Tempe, Arizona", "first"),
    "bike": ("page-v", "pushing a bicycle by her side", "all"),
    "deact": ("page-22", "all the Volvo ADAS components were automatically deactivated", "all"),
    "radar": ("page-22", "radars because they operated on the same frequencies", "all"),
    "relied": ("page-1", "the design of the system relied on the vehicle operator to take control of the vehicle", "all"),
    "stream": ("page-1", "streaming a television show using an application on her phone", "all"),
    "culture": ("page-vi", "all a consequence of its inadequate safety culture", "all"),
}
PAGES = ["page-v", "page-22", "page-1", "page-vi"]


def find(words, sent, pattern, nth=1):
    rx = re.compile(pattern, re.I)
    k = 0
    for w in words:
        if w["sent"] == sent and rx.search(w["w"]):
            k += 1
            if k == nth:
                return w
    raise SystemExit(f"cue not found: sentence {sent} /{pattern}/ #{nth}")


def main(tpl, src, out, narr=None):
    tpl, src, out = map(pathlib.Path, (tpl, src, out))
    narr = pathlib.Path(narr or os.environ.get("FINAL", "bench/ai-tested/narration-final.json"))
    N = json.loads(narr.read_text(encoding="utf-8"))
    (out / "assets" / "fonts").mkdir(parents=True, exist_ok=True)
    shutil.copy(src / "assets" / "photo.jpg", out / "assets" / "photo.jpg")
    for p in PAGES:
        shutil.copy(src / "assets" / f"{p}.png", out / "assets" / f"{p}.png")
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

    boxes = {}
    for name, (page, phrase, pick) in PHRASES.items():
        rs = [h["box"] for h in hits.get(phrase, []) if h["page"] == page]
        if not rs:
            raise SystemExit(f"phrase box not found: {name} '{phrase}' on {page}")
        rs.sort(key=lambda b: (round(b[1], 3), b[0]))
        if pick == "first":
            rs = rs[:1]
        merged = []  # one box per printed line (justified text can split a line into several word boxes)
        for b in rs:
            if merged and abs(merged[-1][1] - b[1]) < 0.004:
                m = merged[-1]; x1 = max(m[0] + m[2], b[0] + b[2]); m[0] = min(m[0], b[0]); m[2] = round(x1 - m[0], 4)
            else:
                merged.append(list(b))
        boxes[name] = merged
    sent_box = boxes["p56"][0]
    num = next(w for w in recon["pages"]["page-v"]["words"] if w[0] == "5.6" and abs(w[2] - sent_box[1]) < 0.01)

    cue = {}
    for i, s in enumerate(sents):
        cue[f"S{i}"] = s["speech_start"]
        cue[f"S{i}_end"] = s["speech_end"]
    for name, spec in N["cues"].items():
        if isinstance(spec, str):       # alias of a sentence boundary
            cue[name] = cue[spec]
            continue
        si, pat, nth, edge = spec
        cue[name] = find(words, si, pat, nth)["s" if edge == "s" else "e"]
    cue["speech_end"] = words[-1]["e"]
    dur = round(min(MAX_S, cue["speech_end"] + TAIL_S), 3)
    if cue["speech_end"] + 0.5 > MAX_S:
        raise SystemExit(f"narration ends at {cue['speech_end']:.2f} s: too long for the {MAX_S} s cap")
    cue["end"] = dur
    pal = json.loads(pathlib.Path("platform/channels/ai-tested/channel.json").read_text(encoding="utf-8"))["palette"]
    pages = {p: {"img": f"assets/{p}.png", "aspect": recon["pages"][p]["size_pt"][1] / recon["pages"][p]["size_pt"][0]} for p in PAGES}
    data = {
        "duration": dur, "cue": cue, "palette": pal, "pages": pages, "boxes": boxes,
        "page": {"img": "assets/page-v.png", "aspect": pages["page-v"]["aspect"], "sentence": sent_box, "num": num[1:5]},
        "voice": {"engine": W["engine"], "name": W["voice"], "rate": W["rate"]},
    }
    (out / "data.js").write_text("window.BENCH = " + json.dumps(data, indent=1) + ";\n", encoding="utf-8")
    html = (tpl / "index.html").read_text(encoding="utf-8").replace("{{DURATION}}", str(dur))
    (out / "index.html").write_text(html, encoding="utf-8")
    print(json.dumps({"duration": dur, "cues": cue, "boxes": {k: len(v) for k, v in boxes.items()}}, indent=1))


if __name__ == "__main__":
    main(*sys.argv[1:5])
