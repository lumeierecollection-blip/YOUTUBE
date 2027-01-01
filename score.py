# runs aarchi4/HOOks' own analyzers and scorer on the finished file
import sys, os, json, subprocess, glob
hooks, video, channel = sys.argv[1:4]
sys.path.insert(0, os.path.join(hooks, "RGIT", "backend"))
from core.config import ANALYSIS_FPS
from services.audio_analyzer import analyze_audio
from services.visual_analyzer import analyze_visual
from services.hook_scorer import compute_hook_score
os.makedirs("build/frames", exist_ok=True)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", video, "-t", "6", "-vf", f"fps={ANALYSIS_FPS}", "build/frames/frame_%05d.jpg"], check=True)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", video, "-t", "6", "-ac", "1", "-ar", "22050", "build/head.wav"], check=True)
text = json.load(open("channels.json", encoding="utf-8"))[channel]["text"]
res = compute_hook_score(analyze_audio("build/head.wav", 6.0), analyze_visual("build/frames", 6.0), {"transcript": text}, None)
out = {k: res.get(k) for k in ("hook_score", "grade", "breakdown", "has_face_opening", "suggestions")}
json.dump(out, open(f"out/{channel}_score.json", "w"), indent=1, default=str)
print("SCORE", channel, out["hook_score"], out["breakdown"], "face", out["has_face_opening"])
