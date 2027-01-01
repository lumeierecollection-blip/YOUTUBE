"""Voice (pauses over 0.34 s shortened, nothing sped up) -> word times on the script (aligned, numbers may be heard as digits) -> captions -> film data.
usage: prep.py VOICE.wav WORDS.json SHOTS_DIR OUT"""
import json, pathlib, re, shutil, subprocess, sys, difflib
import numpy as np
SR, KEEP, LEAD, TAIL = 48000, 0.34, 0.10, 0.55
vw, wj, shots, out = sys.argv[1], json.load(open(sys.argv[2])), pathlib.Path(sys.argv[3]), pathlib.Path(sys.argv[4])
HERE = pathlib.Path(__file__).resolve().parent; A = HERE.parent
for d in ("assets", "fonts", "stems"): (out / d).mkdir(parents=True, exist_ok=True)
SAY = [("b1", "Someone broke into Google| at Christmas| and walked off| with Gemini code."), ("b2", "Google says it happened| on December 24th| and 25th."),
       ("b3", "The way in was a weakness| involving an| employee credential."), ("b4", "The attacker copied code| from two models:| Gemini 4 Hydrogen| and Gemini 4 Carbon."),
       ("b4b", "Google says| it blocked the attacker,| and has seen no sign| they reached| its other models,| including unreleased ones."), ("b5", "Google says there is no sign| customer data| or training data| was touched."), ("b6", "Anthropic says| it was targeted too,| but was not breached."),
       ("b7", "Google says it has seen| repeated attempts| to take AI model code,| from Google and from| other AI companies."), ("b7b", "It is working with| law enforcement| to identify the attacker."), ("b8", "And who did it?| Google has not said.")]
k = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())
toks = [(b, t) for b, s in SAY for t in s.split()]; brk = [t.endswith("|") for _, t in toks]; toks = [(b, t.rstrip("|")) for b, t in toks]
sm = difflib.SequenceMatcher(None, [k(t) for _, t in toks], [k(w["text"]) for w in wj], autojunk=False); T = [None] * len(toks); hit = 0
for tag, i1, i2, j1, j2 in sm.get_opcodes():
    if tag == "equal": hit += i2 - i1
    if j2 > j1:
        for n, i in enumerate(range(i1, i2)): j = j1 + min(j2 - j1 - 1, int(n * (j2 - j1) / max(1, i2 - i1))); T[i] = (wj[j]["start"], wj[j]["end"])
assert hit / len(toks) > .85, f"the read does not match the script: {hit}/{len(toks)}"
for i in range(len(T)):
    if T[i] is None: p = T[i - 1][1] if i else 0; T[i] = (p, p + .2)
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
v = np.concatenate([np.zeros(int(LEAD * SR))] + seg); total = round(mp(T[-1][1]) + TAIL, 2)
v = np.pad(v, (0, max(0, int(total * SR) - len(v))))[:int(total * SR)]; v.astype(np.float32).tofile(out / "stems" / "voice.f32")
W = [{"beat": b, "text": t, "start": round(mp(a), 3), "end": round(mp(z), 3)} for (b, t), (a, z) in zip(toks, T)]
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
shutil.copy(shots / "blog.jpg", out / "assets/blog.jpg")
for p in (A / "img").glob("*.jpg"): shutil.copy(p, out / "assets" / p.name)
shutil.copy(A / "vendor/gsap-3.15.0.min.js", out / "assets/gsap.min.js")
for p in (A / "vendor/fonts").glob("*.woff2"): shutil.copy(p, out / "fonts" / p.name)
JS = (HERE / "film.js").read_text(); P = json.load(open(A / "img/provenance.json"))
for key, tok in (("pichai", "%PICHAI%"), ("amodei", "%AMODEI%")):
    assert P[key]["licence"], key
    JS = JS.replace(tok, f"Photo: {P[key]['artist'][:40]} · {P[key]['licence']}".replace('"', "'").replace("`", "'"))
(out / "index.html").write_text(f"""<!doctype html><html lang="en"><head><meta charset="UTF-8"/><meta name="viewport" content="width=1080, height=1920"/>
<script src="assets/gsap.min.js"></script><script src="data.js"></script><style>{(HERE / 'film.css').read_text()}</style></head><body>
<div id="root" data-composition-id="main" data-start="0" data-duration="{total}" data-width="1080" data-height="1920" data-fps="30">
<div id="stage" class="clip" data-start="0" data-duration="{total}" data-track-index="0"><div id="world"></div></div><div id="hud"></div></div>
<script>{JS}</script></body></html>""")
(out / "meta.json").write_text('{"id":"b0101-ait","name":"b0101-ait"}'); (out / "hyperframes.json").write_text('{"paths":{"blocks":"compositions","components":"compositions/components","assets":"assets"}}')
print("total", total); [print(c) for c in caps]
