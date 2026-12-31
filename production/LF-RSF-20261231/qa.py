"""Technical QA of the finished file. It measures; it does not judge the creative work and it cannot listen.
    python qa.py FILM.mp4 TIMELINE OUT_DIR"""
import json
import os
import re
import subprocess
import sys
import difflib

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import film

mp4, tl_file, out = sys.argv[1:4]
os.makedirs(out, exist_ok=True)
film.TL = json.load(open(tl_file))
sch = film.schedule()


def run(*a):
    return subprocess.run(a, capture_output=True, text=True)


probe = json.loads(run("ffprobe", "-v", "error", "-show_entries", "format=duration,size,bit_rate:stream=codec_type,codec_name,width,height,r_frame_rate,nb_frames,duration,sample_rate,channels", "-of", "json", mp4).stdout)
det = run("ffmpeg", "-hide_banner", "-nostats", "-i", mp4, "-vf", "blackdetect=d=0.2:pix_th=0.06,freezedetect=n=0.0008:d=1.0", "-af", "ebur128=peak=true", "-f", "null", "-").stderr
black = re.findall(r"black_start:([\d.]+) black_end:([\d.]+)", det)
freeze_s = re.findall(r"freeze_start: ([\d.]+)", det)
freeze_d = re.findall(r"freeze_duration: ([\d.]+)", det)
I = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", det)[-1])
peak = float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", det)[-1])
silence = run("ffmpeg", "-hide_banner", "-nostats", "-i", mp4, "-vn", "-af", "silencedetect=n=-50dB:d=2", "-f", "null", "-").stderr
sil = re.findall(r"silence_start: ([\d.]+)", silence)

# decode errors
dec_err = run("ffmpeg", "-v", "error", "-i", mp4, "-f", "null", "-").stderr.strip()

# speech recognition of the final mix against the script (checks the words are intelligible to a machine; not a listening test)
asr = {}
try:
    from faster_whisper import WhisperModel
    seg, _ = WhisperModel("small.en", device="cpu", compute_type="int8").transcribe(mp4, language="en", beam_size=1)
    heard = " ".join(s.text for s in seg)
    norm = lambda s: re.sub(r"[^a-z0-9 ]", " ", s.lower().replace("-", " ")).split()
    a, b = norm(" ".join(p["text"] for p in film.TL["paragraphs"])), norm(heard)
    sm = difflib.SequenceMatcher(a=a, b=b, autojunk=False)
    matched = sum(m.size for m in sm.get_matching_blocks())
    diffs = [dict(script=" ".join(a[i1:i2]), heard=" ".join(b[j1:j2])) for op, i1, i2, j1, j2 in sm.get_opcodes() if op != "equal"]
    asr = dict(script_words=len(a), heard_words=len(b), matched=matched, ratio=round(matched / len(a), 4), differences=diffs)
except Exception as e:  # noqa: BLE001
    asr = dict(error=str(e))

# slideshow checks (same measure as longform/shared/tools/qa.py): 160x90 grey at 2 samples a second
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", mp4, "-vf", "fps=2,scale=160:90,format=gray", "-f", "rawvideo", "-"], capture_output=True, check=True).stdout
frames = np.frombuffer(raw, np.uint8).reshape(-1, 90, 160).astype(np.float32)
delta = np.abs(np.diff(frames, axis=0))
static = (delta.mean((1, 2)) < 0.6) & ((delta > 6).mean((1, 2)) < 0.01)
runs, i = [], 0
while i < len(static):
    j = i
    while j < len(static) and static[j]:
        j += 1
    if j > i:
        runs.append(dict(start=i / 2, seconds=(j - i) / 2))
    i = j + 1
motion = dict(static_fraction=round(float(static.mean()), 3), longest_static_s=max([r_["seconds"] for r_ in runs], default=0),
              static_runs_over_4s=[r_ for r_ in runs if r_["seconds"] >= 4])

# one frame per shot and a contact sheet of them
os.makedirs(f"{out}/shots", exist_ok=True)
for s in sch:
    t = s["t0"] + (s["t1"] - s["t0"]) * 0.72
    run("ffmpeg", "-v", "error", "-y", "-ss", f"{t:.3f}", "-i", mp4, "-frames:v", "1", "-vf", "scale=640:-2", "-q:v", "4", f"{out}/shots/{s['id']}.jpg")
ids = [s["id"] for s in sch]
for k in range(0, len(ids), 18):
    group = ids[k:k + 18]
    args = ["ffmpeg", "-v", "error", "-y"]
    for i in group:
        args += ["-i", f"{out}/shots/{i}.jpg"]
    n = len(group)
    fc = "".join(f"[{j}]scale=480:270,drawtext=text='{i}':x=8:y=8:fontsize=22:fontcolor=yellow:box=1:boxcolor=black@0.6[v{j}];" for j, i in enumerate(group))
    fc += "".join(f"[v{j}]" for j in range(n)) + f"concat=n={n}:v=1:a=0,tile=3x{(n + 2) // 3}"
    r = run(*args, "-filter_complex", fc, "-frames:v", "1", "-q:v", "4", f"{out}/contact-sheet-{k // 18 + 1}.jpg")
    if r.returncode:
        print(r.stderr[-800:])

# OCR: can the big on-screen text be read, and does any frame show an error or a missing glyph
ocr = {}
for s in sch:
    r = run("tesseract", f"{out}/shots/{s['id']}.jpg", "stdout", "--psm", "11")
    ocr[s["id"]] = " ".join(w for w in r.stdout.split() if len(w) > 2)[:400]

v = next(s for s in probe["streams"] if s["codec_type"] == "video")
au = next(s for s in probe["streams"] if s["codec_type"] == "audio")
dur = float(probe["format"]["duration"])
freezes = [dict(start=float(a_), seconds=float(b_)) for a_, b_ in zip(freeze_s, freeze_d)]
checks = {
    "duration_8_to_25_min": 480 <= dur <= 1500,
    "video_1920x1080_30fps_h264": v["width"] == 1920 and v["height"] == 1080 and v["r_frame_rate"] == "30/1" and v["codec_name"] == "h264",
    "frame_count_matches_timeline": abs(int(v["nb_frames"]) - round(film.TL["total"] * 30)) <= 1,
    "audio_aac_stereo_48k": au["codec_name"] == "aac" and au["channels"] == 2 and au["sample_rate"] == "48000",
    "av_length_within_0.1s": abs(float(v["duration"]) - float(au["duration"])) < 0.1,
    "no_black_segments": not black,
    "no_freeze_over_3s": not any(f["seconds"] > 3 for f in freezes),
    "loudness_-18_to_-16_LUFS": -18.0 <= I <= -16.0,
    "true_peak_below_-1_dBFS": peak <= -1.0,
    "no_silence_over_2s": not sil,
    "decodes_without_errors": not dec_err,
    "asr_match_at_least_0.90": asr.get("ratio", 0) >= 0.90,
    "static_time_at_most_30pct": motion["static_fraction"] <= 0.30,
    "no_static_run_over_6s": motion["longest_static_s"] <= 6,
}
json.dump(dict(checks=checks, passed=sum(checks.values()), of=len(checks), duration_s=dur, size_bytes=int(probe["format"]["size"]), integrated_lufs=I,
               true_peak_dbfs=peak, motion=motion, black=black, freezes=freezes, silences=sil, decode_errors=dec_err[:500], probe=probe, asr=asr, ocr=ocr,
               audio_listening="UNVERIFIED (human gate)", creative_review="NOT DONE (independent reviewer)"),
          open(f"{out}/technical-qa.json", "w"), indent=1)
print(json.dumps(dict(checks=checks, lufs=I, peak=peak, dur=dur, freezes=freezes, black=black, asr=asr.get("ratio"))))
