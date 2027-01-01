"""Score a rendered file with aarchi4/HOOks exactly as it analyses an upload: 5 fps frames, 22050 Hz mono audio.

usage: python score.py <HOOks/RGIT/backend> <video.mp4> <out dir>
The scorer is a set of fixed heuristics about the first 3 seconds. It is not a prediction of views.
"""
import json
import pathlib
import subprocess
import sys

backend, video, out = sys.argv[1], sys.argv[2], pathlib.Path(sys.argv[3])
sys.path.insert(0, backend)

from faster_whisper import WhisperModel  # noqa: E402
from services.audio_analyzer import analyze_audio  # noqa: E402
from services.hook_scorer import compute_hook_score  # noqa: E402
from services.visual_analyzer import analyze_visual  # noqa: E402

frames = out / "frames"
frames.mkdir(parents=True, exist_ok=True)
audio = out / "audio.wav"
run = lambda *a: subprocess.run(a, check=True, capture_output=True, text=True).stdout
run("ffmpeg", "-i", video, "-vf", "fps=5", "-q:v", "2", "-y", str(frames / "frame_%05d.jpg"))
run("ffmpeg", "-i", video, "-vn", "-acodec", "pcm_s16le", "-ar", "22050", "-ac", "1", "-y", str(audio))
duration = float(run("ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", video))

segments, _ = WhisperModel("small.en", compute_type="int8").transcribe(str(audio))
transcript = " ".join(s.text.strip() for s in segments)
visual = analyze_visual(str(frames), duration)
sound = analyze_audio(str(audio), duration)
result = compute_hook_score(sound, visual, {"transcript": transcript}, None)
result["opening_seconds"] = {"visual": visual[:3], "audio": sound[:3]}
result["transcript"] = transcript
(out / "score.json").write_text(json.dumps(result, indent=1, default=float), encoding="utf-8")
print(json.dumps(result, indent=1, default=float))
