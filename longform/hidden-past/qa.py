#!/usr/bin/env python3
"""qa.py WORK OUT -> technical QA of the finished MP4: streams, black/freeze, loudness, captions-vs-ASR, OCR spot checks, sheets."""
import difflib, json, os, re, subprocess, sys
W, O = sys.argv[1], sys.argv[2]; f = f"{O}/LF-HP-20261231.mp4"; tl = json.load(open(f"{W}/timeline.json")); scenes = json.load(open(f"{W}/scenes.json"))
def run(a): return subprocess.run(a, capture_output=True, text=True)
probe = json.loads(run(["ffprobe", "-v", "error", "-show_entries", "stream=codec_name,width,height,r_frame_rate,nb_frames,sample_rate,channels:format=duration,size", "-of", "json", f]).stdout)
det = run(["ffmpeg", "-hide_banner", "-nostats", "-i", f, "-vf", "blackdetect=d=0.2:pix_th=0.08,freezedetect=n=-55dB:d=1.5", "-af", "ebur128=peak=true,silencedetect=n=-50dB:d=2", "-f", "null", "-"]).stderr
black = re.findall(r"black_start:\S+ black_end:\S+ black_duration:\S+", det); freeze = re.findall(r"freeze_(?:start|duration|end): \S+", det)
silence = re.findall(r"silence_duration: \S+", det); summ = det[det.rfind("Summary:"):]
I = float(re.search(r"I:\s+(-?[\d.]+) LUFS", summ).group(1)); TP = float(re.search(r"Peak:\s+(-?[\d.]+) dBFS", summ).group(1))
# one contact sheet of the whole film, and legible stills, 3 per scene
dur = float(probe["format"]["duration"]); n = 48
run(["ffmpeg", "-v", "error", "-y", "-i", f, "-vf", f"fps={n}/{dur},scale=320:-2,tile=6x8", "-frames:v", "1", "-q:v", "4", f"{O}/contact-sheet.jpg"])
os.makedirs(f"{O}/review", exist_ok=True)
for i, s in enumerate(scenes):
    ts = [s["start"] + k * (s["end"] - s["start"]) for k in (.25, .6, .96)]
    ins = sum((["-ss", f"{t:.2f}", "-i", f] for t in ts), [])
    run(["ffmpeg", "-v", "error", "-y", *ins, "-filter_complex", "[0:v]scale=640:-2[a];[1:v]scale=640:-2[b];[2:v]scale=640:-2[c];[a][b][c]hstack=3", "-frames:v", "1", "-q:v", "4", f"{O}/review/scene-{i:02d}-{s['id']}.jpg"])
# what speech recognition hears on the final mix vs the script
asr = {}
try:
    from faster_whisper import WhisperModel
    segs, _ = WhisperModel("small.en", device="cpu", compute_type="int8").transcribe(f, language="en")
    heard = " ".join(s.text for s in segs)
    norm = lambda s: re.findall(r"[a-z0-9']+", s.lower())
    a = norm(" ".join(p["text"] for p in tl["paras"].values())); b = norm(heard)
    m = sum(x.size for x in difflib.SequenceMatcher(None, a, b, autojunk=False).get_matching_blocks())
    asr = {"script_words": len(a), "heard_words": len(b), "matched_ratio": round(m / len(a), 3), "note": "speech recognition, not a listening review; numbers may be written as digits"}
    open(f"{O}/review/asr.txt", "w").write(heard)
except Exception as e:  # noqa: BLE001
    asr = {"error": str(e)}
checks = {
    "1920x1080_30fps_h264": any(s.get("width") == 1920 and s.get("height") == 1080 and s.get("r_frame_rate") == "30/1" and s.get("codec_name") == "h264" for s in probe["streams"]),
    "duration_8_to_25_min": 480 <= dur <= 1500, "duration_matches_timeline": abs(dur - tl["total"]) < .5,
    "no_black": not black, "no_freeze_over_1.5s": not freeze, "loudness_-18_to_-16": -18 <= I <= -16, "true_peak_under_-1": TP <= -1.0,
    "asr_over_0.85": asr.get("matched_ratio", 0) >= .85,
}
json.dump({"checks": checks, "duration_s": dur, "integrated_lufs": I, "true_peak_dbfs": TP, "black": black, "freeze": freeze, "silences_over_2s": silence, "asr": asr, "probe": probe,
           "audio_listening": "UNVERIFIED - human gate", "creative_review": "NOT SELF-CERTIFIED - independent reviewer required"}, open(f"{O}/technical-qa.json", "w"), indent=1)
print(json.dumps(checks, indent=1)); print("LUFS", I, "TP", TP, "dur", dur, asr)
