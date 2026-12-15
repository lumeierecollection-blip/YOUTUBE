"""Channel audit report: for each channel and format, our videos against several winning references, measured the same way.
usage: python aggregate.py <channels.json> <measured_dir> <out_dir>
Writes <out_dir>/AUDIT-<channel>-<format>.md (metrics table, what is outside the references' range, the opening minute of every
script side by side) and GRID-<channel>-<format>.jpg (one contact-sheet row per video: several visual identities next to ours)."""
import json, os, sys, statistics as st
from PIL import Image, ImageDraw

cfg, mdir, out = json.load(open(sys.argv[1], encoding="utf8")), sys.argv[2], sys.argv[3]
os.makedirs(out, exist_ok=True)
KEYS = [("cut_per_min", "cuts a minute"), ("median_shot_s", "median shot (s)"), ("appear_per_min", "things appearing a minute"), ("hold_per_min", "holds a minute"),
        ("wpm", "words a minute"), ("mean_sentence_words", "words a sentence"), ("first_number_s", "first number at (s)"), ("questions_first_30s", "questions in first 30 s"),
        ("you_first_30s", "'you' in first 30 s"), ("lufs", "loudness (LUFS)"), ("lra", "loudness range (LU)"), ("duration_s", "length (s)")]
L = lambda v: json.load(open(f"{mdir}/{v}/metrics.json")) if os.path.exists(f"{mdir}/{v}/metrics.json") else None
index = []
for ch, fmts in cfg["channels"].items():
    for fmt, s in fmts.items():
        refs = [(v, L(v)) for v in s["refs"]]; ours = [(v, L(v)) for v in s["ours"]]
        refs = [(v, x) for v, x in refs if x]; ours = [(v, x) for v, x in ours if x]
        if not refs: continue
        rep = [f"# {ch} · {fmt}-form audit", "", f"References: {s['ref_channel']} ({', '.join(v for v, _ in refs)}). Ours: {', '.join(v for v, _ in ours) or 'none published in this format yet'}.",
               "All measured the same way (channel-audit workflow: HyperFrames measure, ffmpeg ebur128, faster-whisper, earshot).", "",
               "| | " + " | ".join(f"ref {v}" for v, _ in refs) + " | ref range | " + " | ".join(f"ours {v}" for v, _ in ours) + " |",
               "|---|" + "---|" * (len(refs) + 1 + len(ours))]
        wrong = []
        for k, label in KEYS:
            rv = [x.get(k) for _, x in refs if x.get(k) is not None]
            if not rv: continue
            lo, hi = min(rv), max(rv)
            ov = [x.get(k) for _, x in ours]
            rep.append(f"| {label} | " + " | ".join(str(x.get(k)) for _, x in refs) + f" | {lo}-{hi} | " + " | ".join(str(o) for o in ov) + " |")
            for (v, _), o in zip(ours, ov):
                if o is None: continue
                if o < lo * 0.85 or o > hi * 1.15: wrong.append(f"- **{label}**: ours {o} ({v}) against the references' {lo}-{hi}")
        rep += ["", "## What is outside the winners' range", ""] + (wrong or ["- nothing outside the references' range on these measures"])
        rep += ["", "## Sound (earshot, whole video)", ""] + [f"- **{v}** ({'ref' if (v, x) in refs else 'ours'}): {x.get('sound', '')[:500]}" for v, x in refs + ours]
        rep += ["", "## The first minute of every script, side by side", ""]
        for v, x in refs + ours: rep += [f"### {'Reference' if (v, x) in refs else 'Ours'} {v}", "", "> " + x.get("opening_60s", "")[:1400], ""]
        name = f"{ch}-{fmt}"
        open(f"{out}/AUDIT-{name}.md", "w", encoding="utf8").write("\n".join(rep))
        rows = [Image.open(f"{mdir}/{v}/sheet.jpg") for v, _ in refs + ours if os.path.exists(f"{mdir}/{v}/sheet.jpg")]
        if rows:
            W = max(r.width for r in rows); rh = [min(r.height, 400) for r in rows]
            g = Image.new("RGB", (W + 150, sum(rh)), "#000"); d = ImageDraw.Draw(g); y = 0
            for (v, x), r, h in zip(refs + ours, rows, rh):
                g.paste(r.crop((0, 0, r.width, h)), (150, y)); d.text((6, y + 6), ("REF " if (v, x) in refs else "OURS ") + v, fill="yellow" if (v, x) in refs else "red"); y += h
            g.save(f"{out}/GRID-{name}.jpg", quality=70)
        index.append(f"- [{name}](AUDIT-{name}.md): {len(wrong)} measures outside the winners' range")
open(f"{out}/README.md", "w", encoding="utf8").write("# Channel audit\n\nOurs against several winning references per channel and format. Re-run by changing channels.json.\n\n" + "\n".join(index) + "\n")
print("\n".join(index))
