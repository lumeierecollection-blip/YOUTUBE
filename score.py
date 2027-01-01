# runs aarchi4/HOOks' own analyzers and scorer on the finished file
import sys, os, json, subprocess, glob
hooks, video, channel = sys.argv[1:4]
sys.path.insert(0, os.path.join(hooks, "RGIT", "backend"))
from core.config import ANALYSIS_FPS
from services.audio_analyzer import analyze_audio
from services.visual_analyzer import analyze_visual
from services.hook_scorer import compute_hook_score
os.makedirs("build/frames", exist_ok=True)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", video, "-vf", f"fps={ANALYSIS_FPS}", "build/frames/frame_%05d.jpg"], check=True)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", video, "-ac", "1", "-ar", "22050", "build/head.wav"], check=True)
seconds = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", video], check=True, capture_output=True, text=True).stdout)
from faster_whisper import WhisperModel
text = " ".join(s.text.strip() for s in WhisperModel("small.en", compute_type="int8").transcribe("build/head.wav")[0])
audio, visual = analyze_audio("build/head.wav", seconds), analyze_visual("build/frames", seconds)
res = compute_hook_score(audio, visual, {"transcript": text}, None)
out = {k: res.get(k) for k in ("hook_score", "grade", "breakdown", "has_face_opening", "first_words", "suggestions")}
out["opening"] = {"visual": visual[:3], "audio": audio[:3]}
json.dump(out, open(f"out/{channel}_score.json", "w"), indent=1, default=str)
print("SCORE", channel, out["hook_score"], out["breakdown"], "face", out["has_face_opening"])
