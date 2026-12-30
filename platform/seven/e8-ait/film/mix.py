"""Sound: voice, one licensed track that builds and drops out for a beat before "trap", and effects placed on picture events (times from the film's own cues).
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
goal = np.interp(t, [0, 3, 9, C["trap"], C["trap"] + 1, C["t8"], T - 2, T], [-35, -34, -32, -31, -28, -26.5, -30, -34]); m *= db(goal) / np.median(lev) * (np.median(lev) / lev) ** .75  # follows the wanted arc, keeps most of its own movement
env = np.sqrt(ma(v ** 2, SR // 8)); m *= 1 - .38 * np.clip(env / db(-24), 0, 1)
hole = np.interp(t, [C["trap"] - .5, C["trap"] - .32, C["trap"] - .04, C["trap"] + .02], [1, .04, .04, 1]); m *= hole * np.clip(t / .25, 0, 1) * np.clip((T - t) / .25, 0, 1)
s = np.zeros(n); log = []
def put(name, at, peak, ss=0, d=None, rate=1.0, fade=.03):
    y = rd(A / name, ss, d, rate); th = np.abs(y).max() * .06; i0 = int(np.argmax(np.abs(y) > th)); y = y[i0:]; y *= db(peak) / np.abs(y).max(); f = min(len(y), int(fade * SR)); y[-f:] *= np.linspace(1, 0, f)
    i = int(at * SR); y = y[:max(0, n - i)]; s[i:i + len(y)] += y; log.append({"t": round(at, 2), "file": name, "peak_db": peak})
WH, PA, IM, CL = "351256_2247456.mp3", "344433_3278936.mp3", "430978_8698658.mp3", "347544_5662401.mp3"
put(CL, C["order"] + .06, -13, d=.12)                                            # mouse down
for k in range(C["lines"]): put("tick_004.wav", C["d0"] + (C["d1"] - C["d0"]) * (k + .3) / C["lines"], -21, rate=1 + k * .025)   # one tick per selected line
put(IM, C["d1"] + .02, -15, d=1.4, fade=.7)                                      # the whole order is readable
put(WH, C["t3"] - .2, -20, d=1.3, fade=.5)                                       # the text lifts off the page
for k in range(6): put(PA, C["t4"] - .2 + k * .19, -19, ss=.6 + k * 1.7, d=.17)     # pages passing
put("click_001.wav", C["sev"] + .25, -16)                                        # 17 marked
put(IM, C["trap"], -8, d=1.8, fade=.9); put("drop_001.wav", C["trap"], -15, rate=.6)
for k in range(7): put("tick_002.wav", C["sub"] + k * (C["use"] - C["sub"] - .05) / 7, -16, rate=.8 + k * .08)                    # an order found in each sheet
put("pluck_001.wav", C["two"], -14); put("pluck_001.wav", C["phr"], -13, rate=1.2)
for k in range(26): put("tick_004.wav", C["w0"] + (C["w1"] - C["w0"]) * k / 26, -25 + k * .25, rate=.8 + k * .02)
put(IM, C["caught"] + .05, -12, d=1.0, fade=.5)
put(PA, C["thr"] - .35, -15, ss=8, d=1.6, fade=.6); put(IM, C["thr"] + .25, -13, d=1.4, fade=.7)
put(CL, T - .16, -15, d=.12)                                                     # the click that starts it again
x = v + m + s; pk = np.abs(x).max(); x = np.tanh(x / .9) * .9 if pk > .9 else x
(hf / "stems/mix.f32").write_bytes(x.astype(np.float32).tobytes()); raw = ["-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", str(hf / "stems/mix.f32")]
e = subprocess.run(["ffmpeg", "-hide_banner", *raw, "-af", "loudnorm=I=-18:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr; j = json.loads(re.findall(r"\{[^{}]*input_i[^{}]*\}", e)[-1])
af = f"loudnorm=I=-18:TP=-1.5:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", vid, *raw, "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-af", af, "-ar", "48000", "-ac", "2", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", out], check=True)
sp = env > db(-30); L = lambda q, k: round(20 * np.log10(rms(q[k]) + 1e-9), 1)
json.dump({"voice_rms_db_while_speaking": L(v, sp), "music_rms_db_while_speaking": L(m, sp), "sfx": log}, open(pathlib.Path(out).with_suffix(".mix.json"), "w"), indent=1); print(L(v, sp), L(m, sp))
