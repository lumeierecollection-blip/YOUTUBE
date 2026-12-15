"""Measure one video for the channel audit, the same way for references and our own videos.
usage: python measure.py <video.mp4> <out_dir> <format: long|short>
Writes <out_dir>/metrics.json, transcript.json (word times), sheet.jpg (whole video, one frame every N s).
Tools: HyperFrames CLI (measure cuts / events; local, free), ffmpeg ebur128, faster-whisper, earshot timeline (summary)."""
import json, os, re, subprocess, sys, statistics as st
from PIL import Image, ImageDraw

f, out, fmt = sys.argv[1], sys.argv[2], sys.argv[3]
os.makedirs(out, exist_ok=True)
sh = lambda *a, **k: subprocess.run(list(a), capture_output=True, text=True, **k)
HF = ["npx", "-y", "hyperframes@0.10.45"]
dur = float(sh("ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f).stdout)
m = {"duration_s": round(dur, 1), "format": fmt}

def js(r):
    try: return json.loads(r.stdout[r.stdout.index("{"):])
    except Exception: return {}
ev = js(sh(*HF, "measure", "events", f, "--map", "-o", "/tmp/ev"))
c = ev.get("counts", {})
for k in ("cut", "appear", "disappear", "change", "hold", "flash"): m[f"{k}_per_min"] = round(c.get(k, 0) / (dur / 60), 1)
shots = [s["end"] - s["start"] for s in ev.get("shots", []) if "end" in s]
m["median_shot_s"] = round(st.median(shots), 2) if shots else None
m["longest_shot_s"] = round(max(shots), 1) if shots else None

lu = sh("ffmpeg", "-hide_banner", "-i", f, "-af", "ebur128", "-f", "null", "-").stderr
mi = re.findall(r"I:\s+(-?[\d.]+) LUFS", lu); ml = re.findall(r"LRA:\s+([\d.]+) LU", lu)
m["lufs"] = float(mi[-1]) if mi else None; m["lra"] = float(ml[-1]) if ml else None

es = sh("python", "-m", "earshot", "timeline", f, "--detail", "low", "--json", "--out", f"{out}/earshot.json", timeout=3000)
try: m["sound"] = json.load(open(f"{out}/earshot.json")).get("summary", "")[:900]
except Exception: m["sound"] = "earshot failed"

sh("ffmpeg", "-v", "error", "-y", "-i", f, "-ac", "1", "-ar", "16000", "/tmp/a.wav")
from faster_whisper import WhisperModel
segs, _ = WhisperModel("base.en", device="cpu", compute_type="int8").transcribe("/tmp/a.wav", language="en", word_timestamps=True, beam_size=1, vad_filter=True)
words = [{"w": w.word.strip(), "t": round(w.start, 2)} for s in segs for w in s.words]
json.dump(words, open(f"{out}/transcript.json", "w"))
text = " ".join(x["w"] for x in words)
m["wpm"] = round(len(words) / (dur / 60))
sents = [s for s in re.split(r"(?<=[.?!])\s+", text) if s.strip()]
m["mean_sentence_words"] = round(st.mean(len(s.split()) for s in sents), 1) if sents else None
num = next((x["t"] for x in words if re.search(r"\d", x["w"])), None)
m["first_number_s"] = num
q30 = " ".join(x["w"] for x in words if x["t"] < 30)
m["questions_first_30s"] = q30.count("?")
m["you_first_30s"] = len(re.findall(r"\byou\b|\byour\b", q30.lower()))
m["opening_60s"] = " ".join(x["w"] for x in words if x["t"] < 60)

step = 2 if fmt == "short" else 10
sh("ffmpeg", "-v", "error", "-i", f, "-vf", f"fps=1/{step},scale={'160' if fmt == 'short' else '256'}:-1", "/tmp/sh_%04d.png")
fs = sorted(x for x in os.listdir("/tmp") if x.startswith("sh_"))[:72]
if fs:
    w, h = Image.open(f"/tmp/{fs[0]}").size; cols = 12; im = Image.new("RGB", (cols * w, -(-len(fs) // cols) * h), "#111"); d = ImageDraw.Draw(im)
    for i, x in enumerate(fs):
        im.paste(Image.open(f"/tmp/{x}"), ((i % cols) * w, (i // cols) * h)); t = i * step; d.text(((i % cols) * w + 3, (i // cols) * h + 2), f"{t // 60}:{t % 60:02d}", fill="yellow")
    im.save(f"{out}/sheet.jpg", quality=72)
for x in fs: os.remove(f"/tmp/{x}")
json.dump(m, open(f"{out}/metrics.json", "w"), indent=1)
print(json.dumps({k: v for k, v in m.items() if k not in ("opening_60s", "sound")}))
