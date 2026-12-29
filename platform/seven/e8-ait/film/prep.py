"""Voice (pauses over 0.34 s shortened, nothing sped up) -> word times on the script -> captions -> film data. Sound stems and mix are in mix.py.
usage: prep.py VOICE.wav WORDS.json SHOTS_DIR OUT"""
import json, pathlib, re, shutil, subprocess, sys
import numpy as np
SR, KEEP, LEAD, TAIL = 48000, 0.34, 0.10, 0.55
vw, wj, shots, out = sys.argv[1], json.load(open(sys.argv[2])), pathlib.Path(sys.argv[3]), pathlib.Path(sys.argv[4])
HERE = pathlib.Path(__file__).resolve().parent; REPO = HERE.parents[3]
for d in ("assets", "fonts", "stems"): (out / d).mkdir(parents=True, exist_ok=True)
SAY = [("b1", "You see a blank space.| An AI sees an order."), ("b2", "Highlight it:| white text,| telling AI to write| a glowing review."), ("b3", "It targets reviewers| who let AI do the reading."),
       ("b4", "Reporters found it| in 17 papers."), ("b5", "Then a top AI conference| set a trap."), ("b6", "ICML planted its own order| in every submission:| use these two phrases."),
       ("b7", "506 reviewers| who'd promised not to use AI| got caught."), ("b8", "497 papers| were thrown out."), ("b9", "So check the blank space,| before your AI does.")]   # | = caption break
k = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())
toks = [(b, t) for b, s in SAY for t in s.split()]; brk = [t.endswith("|") for _, t in toks]; toks = [(b, t.rstrip("|")) for b, t in toks]
assert [k(t) for _, t in toks] == [k(w["text"]) for w in wj], "the read does not match the script word for word"
y = np.frombuffer(subprocess.check_output(["ffmpeg", "-v", "error", "-i", vw, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"]), np.float32).copy()
h = SR // 100; e = np.array([np.sqrt(np.mean(y[i:i + h] ** 2)) for i in range(0, len(y) - h, h)]); q = e < 0.012
cuts, i = [], 0
while i < len(q):
    if q[i]:
        j = i
        while j < len(q) and q[j]: j += 1
        if (j - i) / 100 > KEEP and i > 0 and j < len(q): m = (i + j) / 200; ex = (j - i) / 100 - KEEP; cuts.append((m - ex / 2, m + ex / 2))
        i = j
    else: i += 1
f = int(.008 * SR); seg, p = [], 0
for a, b in cuts + [(len(y) / SR, None)]:
    s = y[int(p * SR):int(a * SR)].copy(); s[:f] *= np.linspace(0, 1, f); s[-f:] *= np.linspace(1, 0, f); seg.append(s); p = b
mp = lambda t: LEAD + t - sum(max(0, min(t, b) - a) for a, b in cuts if t > a)
v = np.concatenate([np.zeros(int(LEAD * SR))] + seg); total = round(mp(wj[-1]["end"]) + TAIL, 2)
v = np.pad(v, (0, max(0, int(total * SR) - len(v))))[:int(total * SR)]; v.astype(np.float32).tofile(out / "stems" / "voice.f32")
W = [{"beat": b, "text": t, "start": round(mp(w["start"]), 3), "end": round(mp(w["end"]), 3)} for (b, t), w in zip(toks, wj)]
# recogniser word starts can sit inside the pause before the word: move them to where the sound starts
for w in W:
    a, b = int(w["start"] * 100), int(w["end"] * 100); ee = [np.sqrt(np.mean(v[int(c * SR / 100):int((c + 1) * SR / 100)] ** 2)) > .012 for c in range(a, b)]
    if ee and not ee[0] and any(ee): w["start"] = round((a + ee.index(True)) / 100, 3)
caps, g = [], []
def flush():
    if g: caps.append({"text": " ".join(w["text"] for w in g).rstrip(",:."), "start": max(0, g[0]["start"] - .04), "end": g[-1]["end"] + .12}); g.clear()
for i, w in enumerate(W):
    g.append(w)
    if brk[i] or i + 1 == len(W) or W[i + 1]["beat"] != w["beat"]: flush()
flush()
for a, b in zip(caps, caps[1:]): a["end"] = round(min(max(a["end"], b["start"] if b["start"] - a["end"] < .5 else a["end"]), b["start"]), 3)
caps[0]["start"] = 0; J = json.load(open(shots / "shots.json"))
(out / "data.js").write_text("window.FILM=" + json.dumps({"total": total, "words": W, "caps": caps, "shots": J}) + ";")
for p in shots.glob("*.jpg"): shutil.copy(p, out / "assets" / p.name)
V = REPO / "platform/seven/hf-library/vendor"; shutil.copy(V / "gsap-3.15.0.min.js", out / "assets/gsap.min.js")
for p in (V / "fonts").glob("*.woff2"): shutil.copy(p, out / "fonts" / p.name)
(out / "index.html").write_text(f"""<!doctype html><html lang="en"><head><meta charset="UTF-8"/><meta name="viewport" content="width=1080, height=1920"/>
<script src="assets/gsap.min.js"></script><script src="data.js"></script><style>{(HERE / 'film.css').read_text()}</style></head><body>
<div id="root" data-composition-id="main" data-start="0" data-duration="{total}" data-width="1080" data-height="1920" data-fps="30">
<div id="stage" class="clip" data-start="0" data-duration="{total}" data-track-index="0"><div id="world"></div></div><div id="hud"><div id="count"></div></div></div>
<script>{(HERE / 'film.js').read_text()}</script></body></html>""")
(out / "meta.json").write_text('{"id":"e8-ait","name":"e8-ait"}'); (out / "hyperframes.json").write_text('{"paths":{"blocks":"compositions","components":"compositions/components","assets":"assets"}}')
print("total", total, "cuts", [(round(a, 2), round(b - a, 2)) for a, b in cuts]); [print(c) for c in caps]
