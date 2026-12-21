#!/usr/bin/env python3
"""Finish one betrayed Short (copied from Doom Short v4's finish.py; v4's copy is unchanged). Finish the render for upload without touching its picture: quiet, rights-cleared background music under
the existing mix (voice + sound effects), a loudness pass, an audio check, and a thumbnail.

The user's suggested track (YouTube hFScrq_7oE4, "Broken C Music | No Copyright") states no licence that can be checked
and YouTube refuses automated downloads, so it is not used. In its place: "Suspense and Tension-stem-10-30sec" by
3minutetunes (Jamendo, CC BY 3.0), from the repository's own sound library (config/longform-audio-library.json, slot
MUSIC_SUSPENSE_STEM); its licence is read again from Openverse at run time. The dark piano track in the same library is
the fallback. Attribution goes in the description.

Usage: finish.py RENDER_DIR OUT_DIR"""
import json, os, re, subprocess, sys, time, urllib.request

RD, OUT = sys.argv[1], sys.argv[2]
os.makedirs(OUT, exist_ok=True)
UA = {"User-Agent": "NewReferenceProduction/1.0 (https://github.com/lumeierecollection-blip/YOUTUBE; fact-checked Shorts)"}
HERE = os.path.dirname(os.path.abspath(__file__))
LIB = json.load(open(os.path.join(HERE, "../../../../config/longform-audio-library.json")))
SLOTS = ["MUSIC_SUSPENSE_STEM", "MUSIC_ATMOS_DARK"]
report = {"music_candidates": []}


def get(url, binary=False):
    for i in range(4):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60) as r:
                b = r.read(); return b if binary else json.loads(b)
        except Exception as e:
            print("retry", url[:80], e); time.sleep(5 * (i + 1))
    return None


def sh(*a):
    p = subprocess.run(list(a), capture_output=True, text=True)
    if p.returncode != 0: raise SystemExit(f"{a[0]} failed: {p.stderr[-500:]}")
    return p


def dur(f):
    return float(sh("ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f).stdout)


src = next(os.path.join(RD, f) for f in os.listdir(RD) if f.endswith("-short.mp4"))
D = dur(src)
music = None
for slot in SLOTS:
    a = next(x for x in LIB["assets"] if x["slot"] == slot)
    ov = get(f"https://api.openverse.org/v1/audio/{a['openverse_id']}/")
    lic = (ov or {}).get("license"); ver = (ov or {}).get("license_version")
    row = dict(slot=slot, title=a["title"], creator=a["creator"], library_licence=a["license"], openverse_licence=f"{lic} {ver}" if ov else "openverse not reachable", page=a["source_page"])
    report["music_candidates"].append(row)
    licence_ok = (lic in ("by", "cc0", "pdm")) if ov else a["license"].split()[0] in ("by", "cc0")
    if not licence_ok: row["refused"] = "licence not CC BY / CC0 / PD"; continue
    raw = os.path.join(OUT, "music-src.mp3")
    b = get(a["download_url"], binary=True)
    if not b or len(b) < 50000: row["refused"] = "download failed"; continue
    open(raw, "wb").write(b)
    row["licence_checked_at_openverse"] = bool(ov); music = dict(a, file=raw, licence=f"CC BY {ver or '3.0'}" if (lic or 'by') == "by" else lic); break
if not music: raise SystemExit("no rights-cleared music track could be fetched")

# Music bed: fitted to the video, faded, set well below the voice, and ducked further whenever the narration speaks.
bed = os.path.join(OUT, "music-bed.wav")
fade_out = max(0.1, D - 1.6)
sh("ffmpeg", "-y", "-v", "error", "-stream_loop", "-1", "-i", music["file"], "-t", f"{D:.3f}", "-af",
   f"aresample=44100,aformat=channel_layouts=stereo,highpass=f=60,lowpass=f=12000,loudnorm=I=-30:TP=-6:LRA=7,afade=t=in:st=0:d=0.8,afade=t=out:st={fade_out:.3f}:d=1.6", bed)
final = os.path.join(OUT, "episode.mp4")
fc = ("[0:a]aresample=44100,aformat=channel_layouts=stereo,asplit=2[main][key];"
      "[1:a][key]sidechaincompress=threshold=0.02:ratio=5:attack=15:release=350:makeup=1[ducked];"
      "[main][ducked]amix=inputs=2:normalize=0:weights=1 1,loudnorm=I=-16:TP=-1.5:LRA=9[a]")
sh("ffmpeg", "-y", "-v", "error", "-i", src, "-i", bed, "-filter_complex", fc, "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "44100", "-movflags", "+faststart", final)

# Checks: picture untouched (stream copy), loudness, music level against the voice, and no words beyond the script.
vh = lambda f: sh("ffmpeg", "-v", "error", "-i", f, "-map", "0:v", "-f", "md5", "-").stdout.strip()
report["picture_identical_to_render"] = vh(src) == vh(final)
ln = sh("ffmpeg", "-i", final, "-af", "loudnorm=print_format=json", "-f", "null", "-").stderr
j = json.loads(ln[ln.rindex("{"):ln.rindex("}") + 1]); report["loudness"] = {"integrated_lufs": float(j["input_i"]), "true_peak_dbtp": float(j["input_tp"])}
timing = json.load(open(os.path.join(RD, "reports/timing.json")))


def level(f, t0, t1):
    o = subprocess.run(["ffmpeg", "-v", "info", "-ss", f"{t0:.2f}", "-t", f"{max(0.05, t1 - t0):.2f}", "-i", f, "-af", "volumedetect", "-f", "null", "-"], capture_output=True, text=True).stderr
    m = re.search(r"mean_volume: (-?[0-9.]+)", o); return float(m.group(1)) if m else None


# music under speech, measured on the ducked bed alone (same gain as in the mix), against the voice in the final mix
duck = os.path.join(OUT, "ducked-bed.wav")
sh("ffmpeg", "-y", "-v", "error", "-i", src, "-i", bed, "-filter_complex", "[0:a]aresample=44100,aformat=channel_layouts=stereo[k];[1:a][k]sidechaincompress=threshold=0.02:ratio=5:attack=15:release=350:makeup=1[d]", "-map", "[d]", duck)
s0 = timing["sentences"][min(3, len(timing["sentences"]) - 1)]
report["voice_mean_db_in_sentence_4"] = level(src, s0["start"], s0["end"])
report["music_mean_db_in_sentence_4"] = level(duck, s0["start"], s0["end"])
report["music_below_voice_db"] = round(report["voice_mean_db_in_sentence_4"] - report["music_mean_db_in_sentence_4"], 1)
from faster_whisper import WhisperModel
segs, _ = WhisperModel("small.en", device="cpu", compute_type="int8").transcribe(final, language="en", vad_filter=True, beam_size=5)
report["final_transcript"] = " ".join(s.text.strip() for s in segs)
script_words = set(re.sub(r"[^a-z ]", " ", " ".join(s["text"] for s in timing["sentences"]).lower()).split()) | {"2022", "2023", "2024", "2025", "2026", "dr", "ac", "dc"}
heard = re.sub(r"[^a-z0-9 ]", " ", report["final_transcript"].lower()).split()
report["words_not_in_script"] = [w for w in heard if w not in script_words]
report["music"] = {k: music[k] for k in ("title", "creator", "licence", "source_page", "openverse_id")}
for f in (music["file"], duck): os.remove(f)
json.dump(report, open(os.path.join(OUT, "finish-report.json"), "w"), indent=1)
print(json.dumps(report, indent=1))
