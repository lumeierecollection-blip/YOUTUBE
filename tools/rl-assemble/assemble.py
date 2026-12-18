#!/usr/bin/env python3
"""Assemble a Rival Lines tactical Short from tactical-board output.
Usage: assemble.py BOARD_OUT_DIR FILM_DIR [VOICE]
Reads bN.png + narration.json (+ script-map.json) from BOARD_OUT_DIR.
Writes FILM_DIR/film.html, FILM_DIR/assets/{bN.png,bN.mp3,bN.vtt}, FILM_DIR/assemble-report.json.
Narration: edge-tts (unofficial Microsoft endpoint, no key). Every number on screen and in speech comes from the board output; nothing is typed here.
"""
import json, subprocess, sys, shutil, pathlib, asyncio

GAP = 0.35
MAX_TOTAL = 35.0

def dur(p):
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(p)]).decode().strip())

async def tts(text, voice, mp3, vtt):
    import edge_tts
    com = edge_tts.Communicate(text, voice, boundary="WordBoundary")
    sub = edge_tts.SubMaker()
    words = []
    with open(mp3, "wb") as f:
        async for ch in com.stream():
            if ch["type"] == "audio":
                f.write(ch["data"])
            elif ch["type"] in ("WordBoundary", "SentenceBoundary"):
                sub.feed(ch)
                words.append((ch["offset"] / 1e7, (ch["offset"] + ch["duration"]) / 1e7))
    toks = text.split()
    if len(toks) == len(words):
        cues, cur = [], []
        for tk, (a, b) in zip(toks, words):
            cur.append((tk, a, b))
            if len(cur) >= 4 or tk[-1] in ".,!?":
                cues.append(cur); cur = []
        if cur: cues.append(cur)
        out = ["WEBVTT", ""]
        for c in cues:
            out += [f"{ts(c[0][1])} --> {ts(c[-1][2] + 0.15)}", " ".join(x[0] for x in c), ""]
        open(vtt, "w", encoding="utf-8").write("\n".join(out))
    else:
        sub.merge_cues(4)
        open(vtt, "w", encoding="utf-8").write(to_vtt(sub.get_srt()))

def ts(x):
    h, r = divmod(x, 3600); m, s = divmod(r, 60)
    return f"{int(h):02d}:{int(m):02d}:{s:06.3f}"

def to_vtt(srt):
    out = ["WEBVTT", ""]
    for line in srt.splitlines():
        if "-->" in line:
            line = line.replace(",", ".")
        out.append(line)
    return "\n".join(out) + "\n"

def main():
    bo, fd = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])
    voice = sys.argv[3] if len(sys.argv) > 3 else "en-GB-RyanNeural"
    assets = fd / "assets"
    assets.mkdir(parents=True, exist_ok=True)
    beats = json.load(open(bo / "narration.json", encoding="utf-8"))["beats"]
    rows, t = [], 0.0
    for b in beats:
        bid = b["id"]
        shutil.copy(bo / f"{bid}.png", assets / f"{bid}.png")
        shutil.copy(bo / f"{bid}_pre.png", assets / f"{bid}_pre.png")
        mp3, vtt = assets / f"{bid}.mp3", assets / f"{bid}.vtt"
        asyncio.run(tts(b["text"], voice, mp3, vtt))
        d = dur(mp3)
        rows.append({"id": bid, "start": round(t, 3), "audio_s": round(d, 3), "len": round(d + GAP, 3), "text": b["text"]})
        t += d + GAP
    total = round(t, 3)
    img, aud = [], []
    for r in rows:
        k = "pushA" if len(img) % 2 == 0 else "pushB"
        cut = round(r["len"] * 0.4, 3)
        st = f'left:0px;top:0px;width:1080px;height:1920px;animation:{k} {r["len"]}s linear both'
        img.append(f'  <img src="assets/{r["id"]}_pre.png#t=0,{cut}" at="{r["start"]}" style="{st}">')
        img.append(f'  <img src="assets/{r["id"]}.png#t={cut},{r["len"]}" at="{round(r["start"] + cut, 3)}" style="{st};animation-delay:-{cut}s">')
        aud.append(f'  <audio src="assets/{r["id"]}.mp3" at="{r["start"]}"></audio>')
    html = ('<!doctype html>\n<html>\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=1080, height=1920">\n<style>@keyframes pushA{from{scale:1}to{scale:1.06}}@keyframes pushB{from{scale:1.06}to{scale:1}}</style>\n</head>\n<body>\n'
            '<section>\n' + "\n".join(img) + '\n</section>\n<section>\n' + "\n".join(aud) + '\n</section>\n</body>\n</html>\n')
    (fd / "film.html").write_text(html, encoding="utf-8")
    rep = {"voice": voice, "tts": "edge-tts (unofficial Microsoft endpoint)", "total_s": total, "within_35s": total <= MAX_TOTAL, "beats": rows}
    (fd / "assemble-report.json").write_text(json.dumps(rep, indent=1), encoding="utf-8")
    print(json.dumps({"total_s": total, "within_35s": total <= MAX_TOTAL}))
    if total > MAX_TOTAL:
        sys.exit(2)

if __name__ == "__main__":
    main()
