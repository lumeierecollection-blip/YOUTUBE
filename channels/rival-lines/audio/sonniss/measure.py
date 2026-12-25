"""Measure sound-effect files locally (no AI service: the Sonniss licence forbids AI/ML training, and no file leaves the runner).
usage: python measure.py <audio-dir> <out.json> [spectrogram-dir]
Per file: duration, channels, sample rate, onset (first 5 ms window within 30 dB of the loudest), peak (loudest window), attack
(peak - onset), tail (peak until 40 dB down), integrated loudness and true-ish peak (ffmpeg ebur128), spectral centroid and the
share of energy below 150 Hz (low hits) and above 6 kHz (air/whoosh). These numbers place a sound on its frame: an impact lands its
onset on the frame the graphic lands; a whoosh lands its peak on the motion's fastest frame."""
import json, os, re, subprocess, sys
import numpy as np

src, out = sys.argv[1], sys.argv[2]
spec_dir = sys.argv[3] if len(sys.argv) > 3 else None
SR = 48000


def decode(p):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32)


def probe(p):
    j = json.loads(subprocess.run(["ffprobe", "-v", "error", "-show_streams", "-of", "json", p], capture_output=True, check=True).stdout)
    s = j["streams"][0]
    return {"channels": s.get("channels"), "sample_rate": int(s.get("sample_rate", 0)), "codec": s.get("codec_name"), "bits": s.get("bits_per_raw_sample") or s.get("bits_per_sample")}


def loud(p):
    e = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", p, "-af", "ebur128=peak=true:framelog=quiet", "-f", "null", "-"], capture_output=True, text=True).stderr
    i = re.findall(r"I:\s+(-?[\d.]+) LUFS", e); tp = re.findall(r"Peak:\s+(-?[\d.]+) dBFS", e)
    return (float(i[-1]) if i else None), (float(tp[-1]) if tp else None)


res = {}
for f in sorted(os.listdir(src)):
    if not f.lower().endswith((".wav", ".flac", ".aif", ".aiff", ".mp3", ".ogg")):
        continue
    p = os.path.join(src, f)
    x = decode(p)
    if not len(x):
        continue
    win = int(0.005 * SR)
    n = len(x) // win
    env = np.sqrt(np.mean(x[: n * win].reshape(n, win) ** 2, axis=1) + 1e-12)
    db = 20 * np.log10(env)
    pk = int(np.argmax(db))
    on = int(np.argmax(db > db[pk] - 30))
    after = np.where(db[pk:] < db[pk] - 40)[0]
    tail = (after[0] if len(after) else n - pk) * 0.005
    spec = np.abs(np.fft.rfft(x * np.hanning(len(x)))) ** 2 if len(x) < SR * 30 else np.abs(np.fft.rfft(x[: SR * 30])) ** 2
    freqs = np.fft.rfftfreq(len(x) if len(x) < SR * 30 else SR * 30, 1 / SR)
    tot = spec.sum() + 1e-12
    i_lufs, tp = loud(p)
    rid = os.path.splitext(f)[0]
    res[rid] = {"file": f, **probe(p), "duration_ms": round(len(x) / SR * 1000), "onset_ms": on * 5, "peak_ms": pk * 5, "attack_ms": (pk - on) * 5,
                "tail_ms": round(tail * 1000), "peak_dbfs": round(float(20 * np.log10(np.max(np.abs(x)) + 1e-12)), 1), "lufs": i_lufs, "true_peak_dbtp": tp,
                "centroid_hz": round(float((freqs * spec).sum() / tot)), "low_share": round(float(spec[freqs < 150].sum() / tot), 3), "air_share": round(float(spec[freqs > 6000].sum() / tot), 3)}
    if spec_dir:
        os.makedirs(spec_dir, exist_ok=True)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", p, "-lavfi", f"showspectrumpic=s=640x240:legend=0,drawtext=text='{rid}':fontcolor=white:x=8:y=8:fontsize=18", os.path.join(spec_dir, rid + ".png")], check=False)
    print(rid, res[rid]["duration_ms"], "ms onset", res[rid]["onset_ms"], "peak", res[rid]["peak_ms"], "lufs", i_lufs)
json.dump(res, open(out, "w"), indent=1)
