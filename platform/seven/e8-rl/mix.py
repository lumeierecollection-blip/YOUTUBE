"""rl.mp4: narration plus a CC0 whoosh on the listed camera moves; no music, no ambience. rl-voice-only.mp4: the same picture, narration only."""
import sys, json, subprocess, re, pathlib
raw, voice, out, whoosh = map(pathlib.Path, sys.argv[1:5]); out.mkdir(parents=True, exist_ok=True)
sh = lambda c: subprocess.run(c, check=True, capture_output=True, text=True)
def ln(src, dst):
    m = json.loads(re.findall(r"\{[^{}]*input_i[^{}]*\}", subprocess.run(["ffmpeg", "-nostats", "-hide_banner", "-i", str(src), "-af", "loudnorm=I=-18:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr)[-1])
    sh(["ffmpeg", "-v", "error", "-y", "-i", str(src), "-af", f"loudnorm=I=-18:TP=-1.5:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true,alimiter=limit=0.8:level=false", "-ar", "48000", "-ac", "2", str(dst)])
T = float(sh(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(raw)]).stdout)
mux = lambda a, o: sh(["ffmpeg", "-v", "error", "-y", "-i", str(raw), "-i", str(a), "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-af", "apad", "-t", f"{T}", "-movflags", "+faststart", str(o)])
ln(voice, out / "v.wav"); mux(out / "v.wav", out / "rl.mp4")
ev = [t for _, t in json.load(open(raw.with_suffix(".events.json")))["ev"]]; n = len(ev)
if whoosh.exists():  # effect peak held about 9 dB under the voice, short (0.7 s), one per listed move
    pk = lambda f: float(re.search(r"max_volume: (-?[\d.]+)", subprocess.run(["ffmpeg", "-i", str(f), "-af", "volumedetect", "-f", "null", "-"], capture_output=True, text=True).stderr)[1])
    g = pk(out / "v.wav") - 9 - pk(whoosh); f = f"[1:a]aformat=sample_rates=48000:channel_layouts=stereo,silenceremove=start_periods=1:start_threshold=-45dB,atrim=0:0.75,afade=t=out:st=0.5:d=0.25,volume={g:.1f}dB,asplit={n}" + "".join(f"[s{i}]" for i in range(n)) + ";" + ";".join(f"[s{i}]adelay={max(0, int(t * 1000))}:all=1[d{i}]" for i, t in enumerate(ev)) + ";[0:a]" + "".join(f"[d{i}]" for i in range(n)) + f"amix=inputs={n + 1}:normalize=0:duration=longest[a]"
    (out / "rl.mp4").rename(out / "rl-voice-only.mp4")
    sh(["ffmpeg", "-v", "error", "-y", "-i", str(out / "v.wav"), "-i", str(whoosh), "-filter_complex", f, "-map", "[a]", str(out / "m.wav")]); ln(out / "m.wav", out / "a.wav"); mux(out / "a.wav", out / "rl.mp4")
lv = {}
for p in out.glob("*.mp4"):
    t = subprocess.run(["ffmpeg", "-nostats", "-i", str(p), "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr; t = t[t.rfind("Summary"):]; lv[p.name] = {"lufs": float(re.search(r"I:\s+(-?[\d.]+)", t)[1]), "tp": float(re.search(r"Peak:\s+(-?[\d.]+)", t)[1])}
(out / "levels.json").write_text(json.dumps({"levels": lv, "effect_times": ev}, indent=1)); print(lv)
