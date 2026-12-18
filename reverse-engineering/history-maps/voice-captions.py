#!/usr/bin/env python3
"""Adds narration, word-timed captions and a mixed sound bed to a silent explainer-video render.
Usage: voice-captions.py <spec.json> <in.mp4> <out.mp4> <explainer-video-root>
Fails (exit 1) if a sentence overruns the next one, instead of squeezing or speeding the voice."""
import json, os, subprocess, sys, tempfile
spec_p, vin, vout, root = sys.argv[1:5]
sys.path.insert(0, os.path.join(root, "core", "audio"))
import tts_align
spec = json.load(open(spec_p, encoding="utf-8"))
tmp = tempfile.mkdtemp()
S = spec["sentences"]; words = []; wavs = []
for i, s in enumerate(S):
    wav = os.path.join(tmp, f"s{i}.wav")
    r = tts_align.generate_voiceover(s["text"], wav, voice=spec["voice"], rate=spec.get("rate", "+0%"))
    if r["engine"] != "edge-tts" and "edge" not in str(r["engine"]).lower():
        print("WARNING: TTS engine was", r["engine"], "not edge-tts"); sys.exit(1)
    end = s["start_s"] + r["duration"]
    nxt = S[i + 1]["start_s"] if i + 1 < len(S) else spec["duration_s"]
    print(f"sentence {i}: {s['start_s']:.2f}s -> {end:.2f}s (next at {nxt:.2f}s)")
    if end > nxt - 0.15: print("OVERRUN sentence", i); sys.exit(1)
    for w in r["words"]: words.append((s["start_s"] + w["start"], s["start_s"] + w["end"], w["text"], i))
    wavs.append((wav, s["start_s"]))
args = ["ffmpeg", "-nostdin", "-y", "-v", "error"]; fl = []
for i, (w, st) in enumerate(wavs):
    args += ["-i", w]; fl.append(f"[{i}:a]adelay={int(st*1000)}|{int(st*1000)}[a{i}]")
fl.append("".join(f"[a{i}]" for i in range(len(wavs))) + f"amix=inputs={len(wavs)}:normalize=0,apad=whole_dur={spec['duration_s']}[v]")
voice = os.path.join(tmp, "voice.wav")
subprocess.run(args + ["-filter_complex", ";".join(fl), "-map", "[v]", "-t", str(spec["duration_s"]), "-ar", "48000", "-ac", "2", voice], check=True)
ev = os.path.join(tmp, "events.json"); json.dump(spec["events"], open(ev, "w"))
mix = os.path.join(tmp, "mix.wav")
subprocess.run([sys.executable, os.path.join(root, "core", "audio", "mix_master.py"), "--duration", str(spec["duration_s"]), "--bgm", spec["bgm"], "--events-json", ev, "--voice", voice, "--out", mix], check=True)
norm = os.path.join(tmp, "norm.wav")
subprocess.run(["ffmpeg", "-nostdin", "-y", "-v", "error", "-i", mix, "-af", "loudnorm=I=-18:TP=-2:LRA=9,alimiter=limit=0.84:level=false", "-ar", "48000", "-ac", "2", norm], check=True)
def t(x): h=int(x//3600); m=int(x%3600//60); s=x%60; return f"{h}:{m:02d}:{s:05.2f}"
ass = ["[Script Info]", "ScriptType: v4.00+", "PlayResX: 1080", "PlayResY: 1920", "",
 "[V4+ Styles]", "Format: Name,Fontname,Fontsize,PrimaryColour,SecondaryColour,OutlineColour,BackColour,Bold,Italic,Underline,StrikeOut,ScaleX,ScaleY,Spacing,Angle,BorderStyle,Outline,Shadow,Alignment,MarginL,MarginR,MarginV,Encoding",
 "Style: Cap,DejaVu Sans,74,&H00FFFFFF,&H00FFFFFF,&H00202020,&H80000000,1,0,0,0,100,100,0,0,1,6,0,2,60,60,520,1", "",
 "[Events]", "Format: Layer,Start,End,Style,Name,MarginL,MarginR,MarginV,Effect,Text"]
groups = []
for si in range(len(S)):
    sw = [x for x in words if x[3] == si]
    groups += [sw[k:k+2] for k in range(0, len(sw), 2)]
for gi, g in enumerate(groups):
    gnext = groups[gi + 1][0][0] if gi + 1 < len(groups) else spec["duration_s"]
    for j, (ws, we, wt, _si) in enumerate(g):
        end = g[j+1][0] if j + 1 < len(g) else min(we + 0.25, gnext)
        txt = " ".join((r"{\c&H0066D9FF&}" + x[2] + r"{\c&H00FFFFFF&}") if m == j else x[2] for m, x in enumerate(g))
        ass.append(f"Dialogue: 0,{t(ws)},{t(end)},Cap,,0,0,0,,{txt}")
assf = os.path.join(tmp, "caps.ass"); open(assf, "w", encoding="utf-8").write("\n".join(ass))
subprocess.run(["ffmpeg", "-nostdin", "-y", "-v", "error", "-i", vin, "-i", norm, "-vf", f"ass={assf}", "-map", "0:v", "-map", "1:a", "-c:v", "libx264", "-crf", "18", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-shortest", vout], check=True)
json.dump({"words": [[round(a,3), round(b,3), c] for a,b,c,_i in words], "voice": spec["voice"]}, open(vout + ".words.json", "w"))
print("wrote", vout)
