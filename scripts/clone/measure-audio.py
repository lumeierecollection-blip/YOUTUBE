"""Sound measurements of one of our renders. Usage: measure-audio.py <video.mp4> <name> [episode.mjs]
Measured: integrated loudness, loudness range, true peak, silences, loudness per 5 s (shows ducking and swells), sharp-onset events per minute (candidate SFX
hits; music notes also count), and the episode module's own sound settings and sfx mentions. Voice, music and SFX cannot be separated from the mixed file,
so levels per layer are NOT measured. Writes data/clone/alignment/<name>.audio.json."""
import sys, subprocess, re, json
import numpy as np, librosa
src, name = sys.argv[1:3]
mjs = sys.argv[3] if len(sys.argv) > 3 else None
e = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', src, '-vn', '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
tail = e[e.rfind('Summary:'):]
def g(p):
    m = re.search(p, tail)
    return float(m.group(1)) if m else None
res = {'name': name, 'integrated_lufs': g(r'I:\s+(-?[\d.]+) LUFS'), 'loudness_range_lu': g(r'LRA:\s+(-?[\d.]+) LU'), 'true_peak_dbfs': g(r'Peak:\s+(-?[\d.]+) dBFS')}
s = subprocess.run(['ffmpeg', '-hide_banner', '-i', src, '-vn', '-af', 'silencedetect=noise=-45dB:d=0.35', '-f', 'null', '-'], capture_output=True, text=True).stderr
res['silences'] = [[round(float(a) - float(d), 2), round(float(d), 2)] for a, d in re.findall(r'silence_end: ([\d.]+) \| silence_duration: ([\d.]+)', s)]
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-vn', '-ac', '1', '-ar', '22050', '_ma.wav'], check=True)
y, sr = librosa.load('_ma.wav', sr=22050, mono=True)
hop = sr * 5
res['loudness_db_per_5s'] = [round(float(20 * np.log10(np.sqrt(np.mean(y[i:i + hop] ** 2)) + 1e-9)), 1) for i in range(0, len(y) - hop, hop)]
on = librosa.onset.onset_detect(y=y, sr=sr, units='time', backtrack=False, delta=0.25, wait=8)
res['onsets_per_min'] = round(len(on) / (len(y) / sr / 60), 1)
res['onset_times_first_60s'] = [round(float(t), 1) for t in on if t < 60]
if mjs:
    t = open(mjs, encoding='utf8').read()
    m = re.search(r'sound:\s*\{[^}]*\}', t)
    res['module_sound'] = m.group(0) if m else None
    res['module_sfx_mentions'] = len(re.findall(r'sfx|whoosh|riser|impact', t, re.I))
json.dump(res, open(f'data/clone/alignment/{name}.audio.json', 'w'))
print(json.dumps({k: v for k, v in res.items() if k not in ('loudness_db_per_5s', 'onset_times_first_60s', 'silences')}))
