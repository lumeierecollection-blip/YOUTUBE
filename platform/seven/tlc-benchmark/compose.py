#!/usr/bin/env python3
"""The Last Clause architecture benchmark (mission 2026-12-28, section 11): one 10-15 s, 1920x1080 documentary scene.

It is a TEST of the proposed scene types for the shared HyperFrames library (issue #43), written once by hand so they can be judged
on rendered frames before they are promoted into platform/seven/hf-library as JSON-driven types:
  layered_photo (blurred backplate + sharp layer, parallax, camera push), iris_to_node (match transition: the photo collapses into
  the first node of a diagram), flow_diagram (nodes light and connectors draw on their words, data pulses travel, camera pans),
  doc_rise (typeset filing excerpt rises, highlight sweeps at the pace of the voice), counter (number counts to its sourced value).
Every timing comes from the narration's word boundaries (voice.py words.json). SFX and the bed are generated here (no samples).

Usage: compose.py WORDS_JSON VOICE_WAV PHOTO_DIR OUT_HF_DIR
"""
import json, pathlib, re, shutil, sys
import numpy as np, soundfile as sf

HERE = pathlib.Path(__file__).resolve().parent
LIB = HERE.parent / "hf-library"
SR = 48000
words_p, voice_p, photo_dir, out = map(pathlib.Path, sys.argv[1:5])
out.mkdir(parents=True, exist_ok=True)
W = json.loads(words_p.read_text())
words = W["words"]; TOTAL = float(W["total"])
prov = json.loads((photo_dir / "provenance.json").read_text())["chosen"]


def norm(s):
    return re.sub(r"[^a-z0-9]", "", s.lower())


def at(token, n=1, edge="start"):
    k = 0
    exact = any(norm(w["text"]).startswith(norm(token)) for w in words)
    for w in words:
        if (norm(w["text"]).startswith(norm(token)) if exact else norm(token) in norm(w["text"])):
            k += 1
            if k == n:
                return round(float(w[edge]), 3)
    raise SystemExit(f"word {token}#{n} not in narration: {' '.join(w['text'] for w in words)}")


def first_of(opts):
    for tok, n in opts:
        try:
            return at(tok, n)
        except SystemExit:
            pass
    raise SystemExit(f"none of {opts} in narration")


T = {
    "counted_s": at("counted"), "counted_e": at("counted", 1, "end"),
    "attention_s": at("attention"), "engagement1_s": at("engagement", 1), "data1_e": at("data", 1, "end"),
    "engagement2_s": at("engagement", 2), "ad1_s": at("ad", 1), "space1_e": at("space", 1, "end"),
    "y2024_s": first_of([("2024", 1), ("twenty", 1)]), "space2_s": at("space", 2), "meta_s": at("meta"), "meta_e": at("meta", 1, "end"),
    "more_s": at("more"), "one_s": at("one"), "billion_s": at("billion"), "billion_e": at("billion", 1, "end"),
    "dollars_e": at("dollars", 1, "end"), "total": TOTAL,
}
credit = f"ILLUSTRATIVE PHOTO · {prov['author'][:60]} · {prov['licence']} · WIKIMEDIA COMMONS"
data = {"t": T, "credit": credit}

# ---------- assets ----------
(out / "assets").mkdir(exist_ok=True); (out / "fonts").mkdir(exist_ok=True); (out / "vendor").mkdir(exist_ok=True)
shutil.copy(photo_dir / "photo.jpg", out / "assets" / "photo.jpg")
shutil.copy(LIB / "vendor" / "gsap-3.15.0.min.js", out / "vendor" / "gsap.min.js")
for f in ["archivo-black-latin-400-normal.woff2", "ibm-plex-mono-latin-500-normal.woff2", "space-grotesk-latin-500-normal.woff2",
          "space-grotesk-latin-700-normal.woff2"]:
    shutil.copy(LIB / "vendor" / "fonts" / f, out / "fonts" / f)
(out / "assets" / "data.js").write_text("window.B = " + json.dumps(data) + ";\n")

HTML = r"""<!doctype html>
<html lang="en" data-resolution="landscape">
<head>
<meta charset="UTF-8" /><meta name="viewport" content="width=1920, height=1080" />
<script src="assets/data.js"></script>
<script src="vendor/gsap.min.js"></script>
<style>
@font-face { font-family: "Archivo Black"; src: url("fonts/archivo-black-latin-400-normal.woff2") format("woff2"); }
@font-face { font-family: "Plex Mono"; src: url("fonts/ibm-plex-mono-latin-500-normal.woff2") format("woff2"); font-weight: 500; }
@font-face { font-family: "Space Grotesk"; src: url("fonts/space-grotesk-latin-500-normal.woff2") format("woff2"); font-weight: 500; }
@font-face { font-family: "Space Grotesk"; src: url("fonts/space-grotesk-latin-700-normal.woff2") format("woff2"); font-weight: 700; }
:root { --ground:#07090d; --ink:#f4f1ea; --red:#e01b24; --hl:#ffd21f; --mute:#8b93a1; }
* { margin:0; padding:0; box-sizing:border-box; }
html, body { width:1920px; height:1080px; overflow:hidden; background:var(--ground); }
#root { position:relative; width:1920px; height:1080px; overflow:hidden; font-family:"Archivo Black",sans-serif; color:var(--ink); }
.abs { position:absolute; left:0; top:0; }
#grid { position:absolute; left:-300px; top:-300px; width:2520px; height:1680px; opacity:0;
  background-image:linear-gradient(rgba(70,110,190,.16) 1px,transparent 1px),linear-gradient(90deg,rgba(70,110,190,.16) 1px,transparent 1px);
  background-size:90px 90px; }
#bg { position:absolute; left:-96px; top:-54px; width:2112px; height:1188px; background:url(assets/photo.jpg) center/cover;
  filter:blur(22px) brightness(.42) saturate(.7); }
#fgWrap { position:absolute; inset:0; clip-path:circle(1300px at 960px 540px); }
#fg { position:absolute; left:0; top:0; width:1920px; height:1080px; background:url(assets/photo.jpg) center/cover; transform-origin:50% 55%;
  filter:saturate(.85) contrast(1.05); }
#shade { position:absolute; inset:0; background:linear-gradient(90deg,rgba(7,9,13,.82) 0%,rgba(7,9,13,.35) 48%,rgba(7,9,13,0) 70%); }
#ring { position:absolute; left:0; top:0; width:276px; height:276px; border-radius:50%; border:8px solid var(--ink); opacity:0;
  box-shadow:0 0 0 0 rgba(255,210,31,.0); }
#kick { position:absolute; left:110px; top:330px; font-family:"Plex Mono",monospace; font-size:44px; letter-spacing:.06em; white-space:nowrap; }
#kick span { display:inline-block; opacity:0; }
#count { position:absolute; left:104px; top:392px; font-size:210px; line-height:1; letter-spacing:-.01em; white-space:nowrap; }
#count span { display:inline-block; opacity:0; }
#credit { position:absolute; left:110px; bottom:52px; font-family:"Plex Mono",monospace; font-size:20px; color:var(--mute); letter-spacing:.05em; }
#world { position:absolute; left:0; top:0; width:3000px; height:1080px; transform-origin:0 0; }
svg#wires { position:absolute; left:0; top:0; overflow:visible; }
svg#wires line { stroke:rgba(244,241,234,.9); stroke-width:6; stroke-linecap:round; }
.node { position:absolute; width:400px; height:160px; margin-left:-200px; margin-top:-80px; border:5px solid rgba(244,241,234,.35);
  color:rgba(244,241,234,.35); display:flex; align-items:center; justify-content:center; text-align:center; font-size:46px; line-height:1;
  text-transform:uppercase; background:rgba(7,9,13,.6); opacity:0; }
.node.money { border-color:rgba(224,27,36,.5); color:rgba(224,27,36,.6); }
.youlbl { position:absolute; font-family:"Plex Mono",monospace; font-size:30px; letter-spacing:.12em; opacity:0; }
.pulse { position:absolute; width:22px; height:22px; margin:-11px 0 0 -11px; border-radius:50%; background:var(--hl); opacity:0; }
#doc { position:absolute; left:180px; top:1090px; width:1560px; height:300px; background:#f6f3ec; color:#15171c; padding:34px 56px;
  box-shadow:0 50px 110px rgba(0,0,0,.7); font-family:"Space Grotesk",sans-serif; }
#doc .src { font-family:"Plex Mono",monospace; font-size:22px; letter-spacing:.06em; color:#5a606b; }
#doc .q { position:relative; font-size:50px; font-weight:500; line-height:1.18; margin-top:20px; }
#doc .q mark { position:relative; background:none; color:inherit; }
#doc .q mark i { position:absolute; left:-6px; right:-6px; top:8%; bottom:4%; background:var(--hl); mix-blend-mode:multiply; transform:scaleX(0);
  transform-origin:0 50%; z-index:-1; }
#doc .note { position:absolute; right:56px; bottom:24px; font-family:"Plex Mono",monospace; font-size:18px; color:#7a808b; }
#big { position:absolute; right:110px; top:96px; text-align:right; opacity:0; }
#big .n { font-size:170px; line-height:1; color:var(--ink); }
#big .n b { color:var(--red); font-weight:normal; }
#big .l { font-family:"Plex Mono",monospace; font-size:24px; letter-spacing:.06em; color:var(--ink); margin-top:10px; }
#big .s { font-family:"Plex Mono",monospace; font-size:18px; color:var(--mute); margin-top:6px; }
#vig { position:absolute; inset:0; background:radial-gradient(80% 80% at 50% 50%,transparent 55%,rgba(0,0,0,.55)); pointer-events:none; }
#grain { position:absolute; left:-200px; top:-200px; width:2320px; height:1480px; opacity:.06; pointer-events:none;
  background:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' seed='3'/></filter><rect width='300' height='300' filter='url(%23n)'/></svg>"); }
#mark { position:absolute; right:56px; top:40px; font-family:"Plex Mono",monospace; font-size:22px; letter-spacing:.3em; color:rgba(244,241,234,.55); }
</style>
</head>
<body>
<div id="root" data-composition-id="main" data-start="0" data-duration="__TOTAL__" data-width="1920" data-height="1080" data-fps="30">
  <div id="stage" class="abs" style="width:1920px;height:1080px" data-start="0" data-duration="__TOTAL__" data-track-index="0">
    <div id="grid"></div>
    <div id="bg"></div>
    <div id="world">
      <svg id="wires" width="3000" height="1080"></svg>
    </div>
    <div id="fgWrap"><div id="fg"></div><div id="shade"></div></div>
    <div id="ring"></div>
    <div id="kick"></div>
    <div id="count"></div>
    <div id="credit"></div>
    <div id="big"><div class="n">$<span id="num">0.0</span><b>B</b></div>
      <div class="l">META ADVERTISING REVENUE, 2024</div><div class="s">SOURCE: META Q4 &amp; FULL YEAR 2024 RESULTS, 29 JAN 2025 ($160,633M)</div></div>
    <div id="doc"><div class="src">META PLATFORMS, INC. · FORM 10-K, FISCAL YEAR 2024 · ITEM 1A, RISK FACTORS</div>
      <div class="q">&ldquo;<mark><i></i>Substantially all of our revenue</mark> is currently generated from marketers advertising on Facebook and Instagram.&rdquo;</div>
      <div class="note">TYPESET FROM THE FILING · SEC.GOV</div></div>
    <div id="vig"></div><div id="grain"></div><div id="mark">THE LAST CLAUSE</div>
  </div>
</div>
<script>
(function () {
  const T = window.B.t, TOTAL = T.total;
  const tl = gsap.timeline({ paused: true });
  const $ = (id) => document.getElementById(id);
  $("credit").textContent = window.B.credit;
  // ---- shot A: layered photo, camera push, parallax ----
  tl.fromTo("#fg", { scale: 1.0, x: 0 }, { scale: 1.16, x: -40, duration: T.attention_s, ease: "none" }, 0);
  tl.fromTo("#bg", { scale: 1.08, x: 0 }, { scale: 1.12, x: -14, duration: T.attention_s, ease: "none" }, 0);
  const kick = "SOMETHING IS BEING".split("");
  kick.forEach((c) => { const s = document.createElement("span"); s.textContent = c === " " ? "\u00a0" : c; $("kick").appendChild(s); });
  tl.to("#kick span", { opacity: 1, duration: 0.01, stagger: 0.045 }, 0.25);
  "COUNTED.".split("").forEach((c) => { const s = document.createElement("span"); s.textContent = c; $("count").appendChild(s); });
  tl.fromTo("#count span", { opacity: 0, y: 70, rotate: 4 }, { opacity: 1, y: 0, rotate: 0, duration: 0.32, stagger: 0.03, ease: "back.out(2.2)" }, T.counted_s - 0.05);
  tl.fromTo("#count", { x: 0 }, { x: 10, duration: 0.06, yoyo: true, repeat: 3, ease: "none" }, T.counted_s + 0.28);
  // ---- transition: iris collapses the photo into the first node (match cut) ----
  const NX = [300, 900, 1500, 2100, 2700], NY = 560, ir0 = T.attention_s - 0.5, ir1 = ir0 + 0.62;
  const iris = { r: 1300, x: 960, y: 540 };
  tl.to(iris, { r: 130, x: NX[0], y: NY, duration: ir1 - ir0, ease: "power3.inOut",
    onUpdate: () => { $("fgWrap").style.clipPath = `circle(${iris.r}px at ${iris.x}px ${iris.y}px)`; } }, ir0);
  tl.to(["#kick", "#count", "#shade", "#credit"], { opacity: 0, duration: 0.3 }, ir0);
  tl.to("#bg", { opacity: 0, duration: 0.5 }, ir0 + 0.1);
  tl.to("#grid", { opacity: 0.55, duration: 0.6 }, ir0 + 0.2);
  tl.set("#ring", { x: NX[0] - 138, y: NY - 138 }, 0);
  tl.fromTo("#ring", { opacity: 0, scale: 1.4 }, { opacity: 1, scale: 1, duration: 0.3, ease: "power2.out" }, ir1 - 0.1);
  // ---- flow diagram: nodes + connectors on their words ----
  const world = $("world"), wires = $("wires");
  const names = ["", "ATTENTION", "ENGAGEMENT<br>DATA", "AD SPACE", "REVENUE"];
  const lit = [0, T.attention_s, T.engagement1_s, T.ad1_s, T.more_s];
  const you = document.createElement("div"); you.className = "youlbl"; you.textContent = "YOU"; you.style.left = (NX[0] - 32) + "px"; you.style.top = (NY + 160) + "px"; world.appendChild(you);
  tl.to(you, { opacity: 1, duration: 0.25 }, ir1);
  for (let i = 1; i < 5; i++) {
    const n = document.createElement("div"); n.className = "node" + (i === 4 ? " money" : ""); n.innerHTML = names[i];
    n.style.left = NX[i] + "px"; n.style.top = NY + "px"; world.appendChild(n);
    const ln = document.createElementNS("http://www.w3.org/2000/svg", "line");
    const x1 = i === 1 ? NX[0] + 140 : NX[i - 1] + 205, x2 = NX[i] - 205, len = x2 - x1;
    ln.setAttribute("x1", x1); ln.setAttribute("y1", NY); ln.setAttribute("x2", x2); ln.setAttribute("y2", NY);
    ln.setAttribute("stroke-dasharray", len); ln.setAttribute("stroke-dashoffset", len); wires.appendChild(ln);
    tl.to(n, { opacity: 1, duration: 0.25 }, ir1 + 0.05 * i);                           // ghost state
    tl.to(ln, { attr: { "stroke-dashoffset": 0 }, duration: 0.45, ease: "power2.inOut" }, lit[i] - 0.35);
    tl.to(n, { backgroundColor: i === 4 ? "#e01b24" : "#f4f1ea", color: i === 4 ? "#ffffff" : "#07090d",
      borderColor: i === 4 ? "#e01b24" : "#f4f1ea", scale: 1.06, duration: 0.18, ease: "power2.out" }, lit[i]);
    tl.to(n, { scale: 1, duration: 0.3, ease: "power2.out" }, lit[i] + 0.18);
    for (let k = 0; k < 3; k++) {                                                        // data pulses keep the chain moving
      const p = document.createElement("div"); p.className = "pulse"; p.style.top = NY + "px"; world.appendChild(p);
      tl.fromTo(p, { left: x1, opacity: 1 }, { left: x2, duration: 0.9, ease: "none", repeat: Math.max(0, Math.floor((TOTAL - lit[i] - 1) / 0.9) - 1), immediateRender: false }, lit[i] + 0.15 + k * 0.3);
      tl.set(p, { opacity: 0 }, lit[i] + 0.1);
    }
  }
  // camera: pan along the chain as it grows, then pull out to show the whole system
  tl.to(world, { x: -300, duration: T.engagement2_s - T.engagement1_s, ease: "power2.inOut" }, T.engagement1_s - 0.1);
  tl.to(world, { x: -820, duration: 0.8, ease: "power2.inOut" }, T.ad1_s - 0.3);
  const pullAt = T.y2024_s - 0.35;
  tl.to(world, { x: 160, y: 60, scale: 0.6, duration: 0.9, ease: "power3.inOut" }, pullAt);
  tl.to("#ring", { x: 160 + 0.6 * NX[0] - 138, y: 60 + 0.6 * NY - 138, scale: 0.6, duration: 0.9, ease: "power3.inOut" }, pullAt);
  const ir2 = { r: 130, x: NX[0], y: NY };
  tl.to(ir2, { r: 78, x: 160 + 0.6 * NX[0], y: 60 + 0.6 * NY, duration: 0.9, ease: "power3.inOut",
    onUpdate: () => { $("fgWrap").style.clipPath = `circle(${ir2.r}px at ${ir2.x}px ${ir2.y}px)`; } }, pullAt);
  tl.to("#ring", { borderWidth: 6, duration: 0.9 }, pullAt);
  // ---- evidence: filing excerpt rises, highlight sweeps with the voice ----
  tl.to("#doc", { top: 700, duration: 0.7, ease: "power3.out" }, T.y2024_s - 0.2);
  tl.to("#doc .q mark i", { scaleX: 1, duration: Math.max(0.6, T.meta_e - T.space2_s), ease: "none" }, T.space2_s);
  tl.to("#doc", { y: -8, duration: TOTAL - T.y2024_s, ease: "none" }, T.y2024_s + 0.5);
  // ---- counter: the sourced number counts up on the words that say it ----
  tl.to("#big", { opacity: 1, duration: 0.3 }, T.more_s);
  const num = { v: 0 };
  tl.to(num, { v: 160.6, duration: Math.max(0.5, T.billion_e - T.one_s), ease: "power2.out",
    onUpdate: () => { $("num").textContent = num.v.toFixed(1); } }, T.one_s);
  tl.fromTo("#big .n", { scale: 1.0 }, { scale: 1.05, duration: 0.12, yoyo: true, repeat: 1, ease: "power1.inOut", transformOrigin: "100% 50%" }, T.billion_e);
  tl.to("#grain", { x: 140, y: 90, duration: TOTAL, ease: "steps(" + Math.round(TOTAL * 12) + ")" }, 0);
  tl.set({}, {}, TOTAL);
  window.__timelines = window.__timelines || {}; window.__timelines["main"] = tl; tl.seek(0);
})();
</script>
</body>
</html>
"""
(out / "index.html").write_text(HTML.replace("__TOTAL__", str(TOTAL)))
(out / "hf-plan.json").write_text(json.dumps({"id": "tlc-bench-attention", "layout": "landscape", "w": 1920, "h": 1080, "fps": 30, "total": TOTAL, "times": T}, indent=1))

# ---------- stems: voice, a generated pulse bed (placeholder until the owner approves a track), generated SFX ----------
st = out / "stems"; st.mkdir(exist_ok=True)
n = int(TOTAL * SR); vo, vsr = sf.read(voice_p, dtype="float32")
if vo.ndim > 1:
    vo = vo.mean(axis=1)
vo = np.pad(vo, (0, max(0, n - len(vo))))[:n]
sf.write(st / "voice.wav", vo, SR)
t = np.arange(n) / SR
env = np.clip(t / 1.0, 0, 1) * np.clip((TOTAL - t) / 0.8, 0, 1)
gate = 0.55 + 0.45 * np.clip(np.sin(2 * np.pi * 1.6 * t), 0, 1) ** 3          # restrained electronic pulse
bed = (np.sin(2 * np.pi * 55 * t) + 0.4 * np.sin(2 * np.pi * 110 * t) + 0.15 * np.sin(2 * np.pi * 164.8 * t)) * gate * env * 0.3
# the bed drops out for the reveal (deliberate silence under the number)
bed *= 1 - 0.85 * np.clip((t - (T["one_s"] - 0.2)) / 0.3, 0, 1) * np.clip((T["billion_e"] + 0.4 - t) / 0.3, 0, 1)
sf.write(st / "music.wav", bed.astype(np.float32), SR)
rng = np.random.default_rng(7); sfx = np.zeros(n)


def put(y, sec, g):
    i = int(sec * SR)
    if 0 <= i < n:
        y = y[: n - i]; sfx[i:i + len(y)] += y * g


def whoosh(d=0.6):
    m = int(d * SR); x = np.convolve(rng.standard_normal(m), np.ones(30) / 30, mode="same")
    return x / (np.abs(x).max() + 1e-9) * np.sin(np.linspace(0, np.pi, m)) ** 2


def tick(d=0.05):
    tt = np.arange(int(d * SR)) / SR
    return np.sin(2 * np.pi * 1600 * tt) * np.exp(-tt * 80)


def thud(d=0.4):
    tt = np.arange(int(d * SR)) / SR
    return np.sin(2 * np.pi * (70 * np.exp(-tt * 6) + 40) * tt) * np.exp(-tt * 10)


events = [("whoosh", T["attention_s"] - 0.5, 0.7), ("tick", T["attention_s"], 0.5), ("tick", T["engagement1_s"], 0.5),
          ("tick", T["ad1_s"], 0.5), ("whoosh", T["y2024_s"] - 0.3, 0.45), ("tick", T["more_s"], 0.5), ("thud", T["billion_e"], 0.9)]
gen = {"whoosh": whoosh, "tick": tick, "thud": thud}
for k, s, g in events:
    put(gen[k](), s, g)
sf.write(st / "sfx.wav", (sfx * 0.5).astype(np.float32), SR)
(out / "audio-plan.json").write_text(json.dumps({"bed": "generated restrained pulse (55/110/165 Hz, 1.6 Hz gate), drops out under the number; placeholder until an owner-approved track",
    "sfx": [{"kind": k, "at": round(s, 3), "gain": g, "reason": r} for (k, s, g), r in zip(events, [
        "iris transition carries the photo into the diagram", "ATTENTION node lights", "ENGAGEMENT DATA node lights", "AD SPACE node lights",
        "camera pull-out and filing rise", "REVENUE node lights", "counter lands on the sourced number"])],
    "stems": ["voice.wav", "music.wav", "sfx.wav"], "mixer": "tools/audio-mix/mix_stems.sh (voice -18.5, music -40, sfx -30 LUFS; final -18 LUFS, TP -1.5)"}, indent=1))
print(json.dumps({"total": TOTAL, "times": T, "photo": prov["title"]}))
