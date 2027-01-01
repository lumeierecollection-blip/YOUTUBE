"""Technical QC of the finished MP4: ffprobe, loudness, black, freeze; what a recogniser hears; contact sheet and full frames. usage: qc.py MP4 OUT"""
import json, pathlib, re, subprocess, sys
V, O = sys.argv[1], pathlib.Path(sys.argv[2]); r = lambda *a: subprocess.run(a, capture_output=True, text=True); E = lambda *a: r("ffmpeg", "-hide_banner", "-nostats", "-i", V, *a, "-f", "null", "-").stderr
p = json.loads(r("ffprobe", "-v", "error", "-show_format", "-show_streams", "-of", "json", V).stdout); v = next(s for s in p["streams"] if s["codec_type"] == "video"); a = next(s for s in p["streams"] if s["codec_type"] == "audio")
l = E("-af", "ebur128=peak=true"); l = l[l.rfind("Summary:"):]; Q = {"size": f"{v['width']}x{v['height']}", "fps": v["r_frame_rate"], "codec": v["codec_name"] + " " + v["pix_fmt"], "duration": float(p["format"]["duration"]), "audio": f"{a['codec_name']} {a['sample_rate']} {a['channels']}ch",
 "lufs": float(re.search(r"I:\s+(-?[\d.]+)", l)[1]), "true_peak": float(re.search(r"Peak:\s+(-?[\d.]+)", l)[1]), "black": re.findall(r"black_start:\S+ black_end:\S+", E("-vf", "blackdetect=d=0.1")), "freeze_over_0.5s": re.findall(r"freeze_(?:start|duration): [\d.]+", E("-vf", "freezedetect=n=0.001:d=0.5"))}
import numpy as np
from faster_whisper import WhisperModel
x = np.frombuffer(subprocess.check_output(["ffmpeg", "-v", "error", "-i", V, "-f", "f32le", "-ac", "1", "-ar", "16000", "-"]), np.float32)
s, _ = WhisperModel("small.en", device="cpu", compute_type="int8").transcribe(x, beam_size=5, language="en", word_timestamps=True); W = [w for g in s for w in g.words]
Q["heard"] = "".join(w.word for w in W).strip(); Q["heard_words"] = [[w.word.strip(), round(w.start, 2)] for w in W]
Q["pass"] = Q["size"] == "1080x1920" and 25 < Q["duration"] <= 60 and -20 <= Q["lufs"] <= -17 and Q["true_peak"] <= -1 and not Q["black"]
r("ffmpeg", "-v", "error", "-y", "-i", V, "-vf", "fps=2,scale=216:-2,tile=10x6:padding=4:color=0x333333", "-frames:v", "1", "-q:v", "3", str(O / "contact-sheet.jpg")); json.dump(Q, open(O / "qc.json", "w"), indent=1); print(json.dumps(Q)[:1800]); sys.exit(0 if Q["pass"] else 1)
