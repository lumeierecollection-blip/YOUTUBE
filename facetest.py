# HOOks' own visual analyzer on the rendered opening
import sys, glob, os, subprocess
sys.path.insert(0, os.path.join("../hooks", "RGIT", "backend"))
from core.config import ANALYSIS_FPS
from services.visual_analyzer import analyze_visual
for v in sorted(glob.glob("facetest/*.mp4")):
    d = v[:-4]
    os.makedirs(d, exist_ok=True)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", v, "-vf", f"fps={ANALYSIS_FPS}", d + "/frame_%05d.jpg"], check=True)
    r = analyze_visual(d, 3.0)
    print("RESULT", v, [(x["motion_score"], x["scene_cut"], x["face_present"]) for x in r])
