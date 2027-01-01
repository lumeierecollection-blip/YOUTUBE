"""Sound: voice, one licensed track that follows the story, and effects placed on picture events (times from the film's own cues).
usage: mix.py HF_DIR CUES.json VIDEO.mp4 OUT.mp4"""
import json, pathlib, re, subprocess, sys
import numpy as np
SR = 48000; A = pathlib.Path(__file__).resolve().parent.parent / "audio"; hf, C, vid, out = pathlib.Path(sys.argv[1]), json.load(open(sys.argv[2])), sys.argv[3], sys.argv[4]
def rd(p, ss=0, t=None, rate=1.0):
    a = ["ffmpeg", "-v", "error", "-ss", str(ss), "-i", str(p)] + (["-t", str(t)] if t else []) + ["-af", f"asetrate={int(48000*rate)},aresample=48000" if rate != 1 else "anull", "-ar", str(SR), "-ac", "1", "-f", "f32le", "-"]
    if rate != 1: a[a.index("-af") + 1] = f"aresample=48000,asetrate={int(48000 * rate)},aresample=48000"
    return np.frombuffer(subprocess.check_output(a), np.float32).astype(np.float64).copy()
v = np.fromfile(hf / "stems/voice.f32", np.float32).astype(np.float64); n = len(v); T = n / SR; t = np.arange(n) / SR
def ma(q, k):   # centred moving mean
    c = np.concatenate([[0], np.cumsum(np.pad(q, (k // 2, k - k // 2 - 1), mode="edge"))]); return np.maximum((c[k:] - c[:-k]) / k, 0)
db = lambda x: 10 ** (x / 20); rms = lambda x: np.sqrt(np.mean(x ** 2))
act = v[np.abs(v) > .01]; v *= db(-19) / rms(act)
m = rd(A / "cipher-excerpt.mp3")[:n]; m = np.pad(m, (0, n - len(m)))
lev = np.sqrt(ma(m ** 2, SR)) + 1e-5
goal = np.interp(t, [0, 3, 9, C["t4"], C["t5"], C["t7"], T - 2, T], [-35, -34, -32, -29, -31, -28, -30, -34]); m *= db(goal) / np.median(lev) * (np.median(lev) / lev) ** .75  # follows the wanted arc, keeps most of its own movement
env = np.sqrt(ma(v ** 2, SR // 8)); m *= 1 - .38 * np.clip(env / db(-24), 0, 1)
m *= np.clip(t / .25, 0, 1) * np.clip((T - t) / .25, 0, 1)
s = np.zeros(n); log = []
def put(name, at, peak, ss=0, d=None, rate=1.0, fade=.03):
    y = rd(A / name, ss, d, rate); th = np.abs(y).max() * .06; i0 = int(np.argmax(np.abs(y) > th)); y = y[i0:]; y *= db(peak) / np.abs(y).max(); f = min(len(y), int(fade * SR)); y[-f:] *= np.linspace(1, 0, f)
    i = int(at * SR); y = y[:max(0, n - i)]; s[i:i + len(y)] += y; log.append({"t": round(at, 2), "file": name, "peak_db": peak})
WH, PA, IM, CL = "351256_2247456.mp3", "344433_3278936.mp3", "430978_8698658.mp3", "347544_5662401.mp3"
put(IM, C["walked"], -10, d=1.6, fade=.8)
for c in ("t2", "t3", "t4", "t4b", "t5", "t7", "t7b"): put(WH, C[c] - .3, -21, d=1.1, fade=.5)       # the camera moves down the page
for c in ("dec", "weak"): put("click_001.wav", C[c], -15)
for k in ("hyd", "carb"): put(PA, C[k] - .25, -14, d=.6, fade=.2); put("pluck_001.wav", C[k], -15)
for c in ("t6", "t8"): put(PA, C[c] - .1, -15, d=.5, fade=.2)
put("confirmation_001.wav", C["breach"] - .2, -17); put(IM, C["said"] - .2, -11, d=1.2, fade=.6)
x = v + m + s; pk = np.abs(x).max(); x = np.tanh(x / .9) * .9 if pk > .9 else x
(hf / "stems/mix.f32").write_bytes(x.astype(np.float32).tobytes()); raw = ["-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", str(hf / "stems/mix.f32")]
e = subprocess.run(["ffmpeg", "-hide_banner", *raw, "-af", "loudnorm=I=-18:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr; j = json.loads(re.findall(r"\{[^{}]*input_i[^{}]*\}", e)[-1])
af = f"loudnorm=I=-18:TP=-1.5:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", vid, *raw, "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-af", af, "-ar", "48000", "-ac", "2", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", out], check=True)
sp = env > db(-30); L = lambda q, k: round(20 * np.log10(rms(q[k]) + 1e-9), 1)
json.dump({"voice_rms_db_while_speaking": L(v, sp), "music_rms_db_while_speaking": L(m, sp), "sfx": log}, open(pathlib.Path(out).with_suffix(".mix.json"), "w"), indent=1); print(L(v, sp), L(m, sp))
