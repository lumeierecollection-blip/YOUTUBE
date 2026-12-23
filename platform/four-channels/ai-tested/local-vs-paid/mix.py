"""Lays the recorded voices and speech samples into the narration.
Usage: mix.py FETCHED NARRATION TIMELINE_JSON OUT_WAV"""
import json
import subprocess
import sys

FETCHED, NARRATION, TIMELINE, OUT = sys.argv[1:5]
timing = json.load(open(f"{NARRATION}/timing.json", encoding="utf8"))
shots = {s["id"]: s for s in json.load(open(TIMELINE, encoding="utf8"))}

# (file, start, seconds, gain). Bites play in their silence; samples play quietly under the narration.
clips = [(f"{b['id']}.mp3", b["start"], b["end"] - b["start"], 1.0) for b in timing["bites"]]
clips += [(f"{key}.flac", shots[i]["start"], shots[i]["end"] - shots[i]["start"], 0.2)
          for key, i in (("a-clean", "c5a.2"), ("a-babble", "c5d.1"))]
if len(timing["bites"]) != 3:
    raise SystemExit(f"expected 3 bites, got {len(timing['bites'])}")

cmd = ["ffmpeg", "-y", "-loglevel", "error", "-i", f"{NARRATION}/voice.mp3"]
chains = ["[0:a]aresample=48000,aformat=channel_layouts=mono[v]"]
for n, (name, start, seconds, gain) in enumerate(clips, 1):
    cmd += ["-i", f"{FETCHED}/assets/{name}"]
    chains.append(f"[{n}:a]atrim=0:{seconds:.3f},loudnorm=I=-18:TP=-2,aresample=48000,aformat=channel_layouts=mono,"
                  f"volume={gain},afade=t=in:d=0.08,afade=t=out:st={max(0, seconds - 0.3):.3f}:d=0.3,"
                  f"adelay={int(start * 1000)}:all=1[c{n}]")
mix = "[v]" + "".join(f"[c{n}]" for n in range(1, len(clips) + 1))
chains.append(f"{mix}amix=inputs={len(clips) + 1}:duration=first:normalize=0,alimiter=limit=0.95[a]")
subprocess.run(cmd + ["-filter_complex", ";".join(chains), "-map", "[a]", OUT], check=True)
print("mix:", ", ".join(f"{name} at {start:.1f}s" for name, start, _, _ in clips))
