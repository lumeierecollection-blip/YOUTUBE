#!/usr/bin/env python3
"""Narration for a history-map Short. Two phases:
  plan <spec.json> <workdir>            synthesise every sentence (Kokoro), lay them out in time, write timeline.json
  inject <demo.html> <timeline.json>    patch the demo so its shots start when their sentence starts (piecewise time map)
  mix <spec.json> <workdir> <silent.mp4> <out.mp4> <explainer-video-root>   voice + sfx + bgm + loudnorm + word captions
Word timing inside a sentence is proportional to letters (Kokoro gives none): good to about a tenth of a second, not exact."""
import json, os, re, subprocess, sys

def plan(spec_p, wd):
    import numpy as np, soundfile as sf
    from kokoro_onnx import Kokoro
    spec = json.load(open(spec_p, encoding="utf-8")); os.makedirs(wd, exist_ok=True)
    k = Kokoro(spec["model"], spec["voices"])
    gap, t = spec.get("gap_s", 0.3), spec.get("lead_s", 0.15)
    out = []
    for i, s in enumerate(spec["sentences"]):
        a, sr = k.create(s["text"], voice=spec["voice"], speed=spec.get("speed", 1.1), lang="en-gb")
        nz = np.where(np.abs(a) > 0.01)[0]; a = a[nz[0]:nz[-1] + 1]
        p = os.path.join(wd, f"s{i}.wav"); sf.write(p, a, sr); dur = len(a) / sr
        ws = s["text"].split(); wt = [len(re.sub(r"\W", "", w)) + (3 if w[-1] in ",.:;" else 0) for w in ws]
        words, c = [], t
        for w, x in zip(ws, wt):
            d = dur * x / sum(wt); words.append([round(c, 3), round(c + d, 3), w]); c += d
        out.append({"i": i, "shot": s["shot"], "start": round(t, 3), "end": round(t + dur, 3), "wav": p, "words": words})
        print(f"sentence {i} shot {s['shot']}: {t:.2f}-{t+dur:.2f}s  {len(ws)} words  {len(ws)/dur:.2f} w/s")
        t += dur + gap
    total = round(out[-1]["end"] + spec.get("tail_s", 1.4), 2)
    ss = spec["shot_starts_demo"]; knots = [[0.0, 0.0]]
    for k_ in range(1, len(ss)):
        first = next(o for o in out if o["shot"] == k_)
        knots.append([round(max(first["start"] - 0.2, knots[-1][0] + 0.5), 3), ss[k_]])
    knots.append([total, spec["demo_duration_s"]])
    json.dump({"sentences": out, "knots": knots, "total": total}, open(os.path.join(wd, "timeline.json"), "w"), indent=1)
    print("total", total, "s; knots", knots)

def inject(html_p, tl_p):
    tl = json.load(open(tl_p)); s = open(html_p, encoding="utf-8").read()
    js = ("<script>(function(){const K=%s,D=%s;let v=false;function m(t){for(let i=1;i<K.length;i++){if(t<=K[i][0]){"
          "const a=K[i-1],b=K[i];return a[1]+(b[1]-a[1])*(t-a[0])/(b[0]-a[0]);}}return K[K.length-1][1];}"
          "function wrap(){const S=window.seekTo;window.seekTo=function(t){return S(Math.min(m(t),K[K.length-1][1]-0.001));};window.render=window.seekTo;window.DUR=D;}"
          "Object.defineProperty(window,'READY',{configurable:true,get(){return v;},set(x){if(x===true&&!v)wrap();v=x;}});})();</script>"
          % (json.dumps(tl["knots"]), tl["total"]))
    assert "</body>" in s, "no </body>"
    open(html_p, "w", encoding="utf-8").write(s.replace("</body>", js + "\n</body>", 1)); print("time map injected")

def inv(knots, demo_t):
    for i in range(1, len(knots)):
        a, b = knots[i - 1], knots[i]
        if demo_t <= b[1]: return a[0] + (b[0] - a[0]) * (demo_t - a[1]) / (b[1] - a[1])
    return knots[-1][0]

def mix(spec_p, wd, vin, vout, root):
    spec = json.load(open(spec_p, encoding="utf-8")); tl = json.load(open(os.path.join(wd, "timeline.json")))
    D = tl["total"]; S = tl["sentences"]
    args = ["ffmpeg", "-nostdin", "-y", "-v", "error"]; fl = []
    for i, s in enumerate(S):
        args += ["-i", s["wav"]]; ms = int(s["start"] * 1000); fl.append(f"[{i}:a]aresample=48000,aformat=channel_layouts=stereo,adelay={ms}|{ms}[a{i}]")
    fl.append("".join(f"[a{i}]" for i in range(len(S))) + f"amix=inputs={len(S)}:normalize=0,apad=whole_dur={D}[v]")
    voice = os.path.join(wd, "voice.wav")
    subprocess.run(args + ["-filter_complex", ";".join(fl), "-map", "[v]", "-t", str(D), "-ar", "48000", "-ac", "2", voice], check=True)
    ev = [dict(e, t=round(inv(tl["knots"], e["t"]), 3)) for e in spec["events"]]
    evp = os.path.join(wd, "events.json"); json.dump(ev, open(evp, "w"))
    mixp = os.path.join(wd, "mix.wav")
    subprocess.run([sys.executable, os.path.join(root, "core", "audio", "mix_master.py"), "--duration", str(D), "--bgm", spec["bgm"], "--events-json", evp, "--voice", voice, "--out", mixp], check=True)
    norm = os.path.join(wd, "norm.wav")
    subprocess.run(["ffmpeg", "-nostdin", "-y", "-v", "error", "-i", mixp, "-af", "loudnorm=I=-18:TP=-2:LRA=9,alimiter=limit=0.84:level=false", "-ar", "48000", "-ac", "2", norm], check=True)
    def t(x): return f"{int(x//3600)}:{int(x%3600//60):02d}:{x%60:05.2f}"
    ass = ["[Script Info]", "ScriptType: v4.00+", "PlayResX: 1080", "PlayResY: 1920", "",
     "[V4+ Styles]", "Format: Name,Fontname,Fontsize,PrimaryColour,SecondaryColour,OutlineColour,BackColour,Bold,Italic,Underline,StrikeOut,ScaleX,ScaleY,Spacing,Angle,BorderStyle,Outline,Shadow,Alignment,MarginL,MarginR,MarginV,Encoding",
     "Style: Cap,DejaVu Sans,74,&H00FFFFFF,&H00FFFFFF,&H00202020,&H80000000,1,0,0,0,100,100,0,0,1,6,0,2,60,60,520,1", "",
     "[Events]", "Format: Layer,Start,End,Style,Name,MarginL,MarginR,MarginV,Effect,Text"]
    groups = [s["words"][k:k+2] for s in S for k in range(0, len(s["words"]), 2)]
    for gi, g in enumerate(groups):
        gnext = groups[gi + 1][0][0] if gi + 1 < len(groups) else D
        for j, (ws, we, wt) in enumerate(g):
            end = g[j+1][0] if j + 1 < len(g) else min(we + 0.25, gnext)
            txt = " ".join((r"{\c&H0066D9FF&}" + x[2] + r"{\c&H00FFFFFF&}") if m == j else x[2] for m, x in enumerate(g))
            ass.append(f"Dialogue: 0,{t(ws)},{t(end)},Cap,,0,0,0,,{txt}")
    assf = os.path.join(wd, "caps.ass"); open(assf, "w", encoding="utf-8").write("\n".join(ass))
    subprocess.run(["ffmpeg", "-nostdin", "-y", "-v", "error", "-i", vin, "-i", norm, "-vf", f"ass={assf}", "-map", "0:v", "-map", "1:a", "-c:v", "libx264", "-crf", "18", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-shortest", vout], check=True)
    print("wrote", vout)

if __name__ == "__main__":
    c = sys.argv[1]
    if c == "plan": plan(sys.argv[2], sys.argv[3])
    elif c == "inject": inject(sys.argv[2], sys.argv[3])
    elif c == "mix": mix(*sys.argv[2:7])
