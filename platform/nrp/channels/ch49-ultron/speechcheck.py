"""v3 audio check, run after the render: proves what is (and is not) in the sound.
1. Transcribes the final MP4 with faster-whisper (word timestamps) and lists every word heard outside the narrator's
   sentence windows from reports/timing.json (anything there would be a voice that is not the narrator).
2. Transcribes the SFX stem on its own: with the narration removed, no words should be found at all.
3. Measures the music stem: it must be digital silence (this version has no music).
Writes reports/audio-check.json and exits non-zero if any check fails."""
import json, subprocess, sys, os
out_dir = sys.argv[1]
mp4 = [os.path.join(out_dir, f) for f in os.listdir(out_dir) if f.endswith("-short.mp4")][0]
A, R = os.path.join(out_dir, "audio"), os.path.join(out_dir, "reports")
timing = json.load(open(os.path.join(R, "timing.json")))
from faster_whisper import WhisperModel
model = WhisperModel("small.en", device="cpu", compute_type="int8")

def words(path):
    segs, _ = model.transcribe(path, language="en", word_timestamps=True, vad_filter=True, condition_on_previous_text=False)
    ws = []
    for s in segs:
        if s.no_speech_prob > 0.6: continue
        for w in (s.words or []): ws.append({"w": w.word.strip(), "start": round(w.start, 2), "end": round(w.end, 2), "p": round(w.probability, 2)})
    return ws

wins = [(s["start"] - 0.35, s["end"] + 0.35) for s in timing["sentences"]]
final = words(mp4)
outside = [w for w in final if not any(a <= (w["start"] + w["end"]) / 2 <= b for a, b in wins)]
sfx_words = words(os.path.join(A, "stem-sfx.wav")) if os.path.exists(os.path.join(A, "stem-sfx.wav")) else None
vd = subprocess.run(["ffmpeg", "-v", "info", "-i", os.path.join(A, "stem-music.wav"), "-af", "volumedetect", "-f", "null", "-"], capture_output=True, text=True).stderr
mx = [l for l in vd.splitlines() if "max_volume" in l]
music_max = float(mx[0].split(":")[1].strip().split()[0]) if mx else None
script = " ".join(s["text"] for s in timing["sentences"])
rep = {
    "final_transcript": " ".join(w["w"] for w in final), "script": script,
    "words_outside_narration_windows": outside,
    "sfx_stem_words": sfx_words,
    "music_stem_max_volume_db": music_max,
    "pass": {"no_other_voice": len(outside) == 0, "sfx_has_no_speech": sfx_words is not None and len(sfx_words) == 0, "no_music": music_max is not None and music_max <= -90},
}
json.dump(rep, open(os.path.join(R, "audio-check.json"), "w"), indent=2)
print(json.dumps(rep["pass"]), "| outside:", [w["w"] for w in outside], "| sfx words:", [w["w"] for w in (sfx_words or [])], "| music max", music_max)
sys.exit(0 if all(rep["pass"].values()) else 3)
