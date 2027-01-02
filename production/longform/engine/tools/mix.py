#!/usr/bin/env python3
"""Narration + music bed (ducked) + effects -> stems and a loudness-normalised mix (-14 LUFS, -1.5 dBTP)."""
import json, os, re, subprocess, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
key = sys.argv[1]
d = os.path.join(ROOT, key)
cache, out, pub = (os.path.join(d, ".cache", x) for x in ("", "out", "public"))
tl = json.load(open(os.path.join(out, "timeline.json")))
ep = json.load(open(os.path.join(d, "episode.json")))
timing = json.load(open(os.path.join(d, ".cache", "timing.json")))
total = tl["frames"] / tl["fps"]
FF = ["ffmpeg", "-v", "error", "-y"]


def place(items, path):
    """items: [(file, start_s, gain_db)] -> one stereo track of the full length."""
    cmd = FF + ["-f", "lavfi", "-t", str(total), "-i", "anullsrc=r=48000:cl=stereo"]
    filt, labels = [], ["[0:a]"]
    for i, (f, at, gain) in enumerate(items, 1):
        cmd += ["-i", f]
        ms = int(at * 1000)
        filt.append(f"[{i}:a]aresample=48000,aformat=channel_layouts=stereo,volume={gain}dB,adelay={ms}|{ms}[a{i}]")
        labels.append(f"[a{i}]")
    filt.append("".join(labels) + f"amix=inputs={len(labels)}:duration=first:normalize=0[o]")
    script = path + ".filter"
    open(script, "w").write(";".join(filt))
    subprocess.run(cmd + ["-filter_complex_script", script, "-map", "[o]", "-t", str(total), path], check=True)
    os.remove(script)


narr = [(os.path.join(d, timing[s["id"]]["wav"]), s["from"] / 30 + s.get("lead", 0.25), 0) for s in tl["scenes"] if s["id"] in timing]
sfx = [(os.path.join(pub, tl["assets"][x["asset"]]["file"]), max(0, (s["from"] + x.get("at", 0) * s["frames"]) / 30), x.get("gain_db", -12))
       for s in tl["scenes"] for x in s.get("sfx", [])]
vo, fx, mu, mix = (os.path.join(out, f"stem-{n}.wav") for n in ("narration", "sfx", "music", "premix"))
place(narr, vo)
place(sfx, fx)
m = ep.get("music") or {}
cues = m.get("cues") or ([{"asset": m["asset"], "from_scene": tl["scenes"][0]["id"], "gain_db": m.get("gain_db", -20)}] if m.get("asset") else [])
if not cues:
    sys.exit("episode.music is required")
start = {s["id"]: s["from"] / 30 for s in tl["scenes"]}
parts = []
for i, c in enumerate(cues):
    a = start[c["from_scene"]]
    b = start[cues[i + 1]["from_scene"]] if i + 1 < len(cues) else total
    p = os.path.join(out, f"music-cue-{i}.wav")
    length = b - a + 2
    subprocess.run(FF + ["-stream_loop", "-1", "-i", os.path.join(pub, tl["assets"][c["asset"]]["file"]), "-t", str(length), "-af",
                         f"aresample=48000,aformat=channel_layouts=stereo,loudnorm=I=-20:TP=-3,aresample=48000,afade=t=in:d=2,afade=t=out:st={max(0, length - 2.5)}:d=2.5", p], check=True)
    parts.append((p, a, c.get("gain_db", -16)))
place(parts, mu)
subprocess.run(FF + ["-i", vo, "-i", mu, "-i", fx, "-filter_complex",
                     "[0:a]asplit=2[v][key];[1:a][key]sidechaincompress=threshold=0.02:ratio=5:attack=40:release=600[m];[v][m][2:a]amix=inputs=3:normalize=0[o]",
                     "-map", "[o]", mix], check=True)
r = subprocess.run(["ffmpeg", "-hide_banner", "-i", mix, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr
j = json.loads(re.findall(r"\{[^{}]+\}", r)[-1])
af = (f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}"
      f":measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true,aresample=192000,alimiter=limit=0.75:level=false:attack=2:release=60,aresample=48000")
subprocess.run(FF + ["-i", mix, "-af", af, os.path.join(out, "mix.wav")], check=True)
print("mixed", round(total, 1), "s")
