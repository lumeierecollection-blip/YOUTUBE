"""Local, low-memory analysis of the Moon reference videos kept in C:/Users/user/moon-work/dl (third-party, never committed, never uploaded).
Usage: ref-local-analyze.py <video id> [...]. One video at a time, streamed through ffmpeg. Writes output/ref-local/<id>.json (derived numbers) and
output/ref-local/<id>/*.jpg (learning stills). Resumable: skips ids that already have a json.
SOUND (mixed file only; voice, music and SFX are NOT separated): loudness, range, peak, silences, level per second, swells and dips of 6 dB or more,
and sound events found as spectral-flux peaks, labelled impact (low band leads), click (short, high band) or whoosh_like (a 0.3 to 2 s high-band rise and fall);
the share of events landing within -0.1 to +0.25 s of a scene cut, against the share expected by chance. Labels are heuristics from the spectrum, not listening.
MOTION (streamed at 4 fps, 192x108 gray): per step label cut, change (dissolve, animation or content change), zoom_in, zoom_out, pan, static, from frame
difference, phase-correlation shift and a scale test. Shares are of runtime. Steps are 0.25 s, so fast moves shorter than that are not resolved."""
import sys, os, re, json, subprocess, glob
import numpy as np
from scipy.signal import find_peaks
from scipy.ndimage import affine_transform, uniform_filter1d
ROOT = 'C:/Users/user/YOUTUBE'; DL = 'C:/Users/user/moon-work/dl'; OUT = f'{ROOT}/output/ref-local'
SR = 16000; N = 512; HOP = 256; FPS = 4; W, H = 192, 108
def names():
    m = {}
    for f in glob.glob(f'{ROOT}/docs/moon-study/transcripts/*.txt'):
        t = open(f, encoding='utf8').readline()
        r = re.search(r'for (\S+) \(', t)
        if r:
            m[r[1]] = os.path.basename(f)[:-4]
    return m
def ffm(args):
    return subprocess.run(['ffmpeg', '-hide_banner', '-nostats'] + args, capture_output=True, text=True).stderr
def sound(path, cuts):
    e = ffm(['-i', path, '-vn', '-af', 'ebur128=peak=true', '-f', 'null', '-'])
    t = e[e.rfind('Summary:'):]
    g = lambda p: (float(re.search(p, t)[1]) if re.search(p, t) else None)
    res = {'integrated_lufs': g(r'I:\s+(-?[\d.]+) LUFS'), 'loudness_range_lu': g(r'LRA:\s+(-?[\d.]+) LU'), 'true_peak_dbfs': g(r'Peak:\s+(-?[\d.]+) dBFS')}
    s = ffm(['-i', path, '-vn', '-af', 'silencedetect=noise=-45dB:d=0.35', '-f', 'null', '-'])
    res['silences'] = [[round(float(a) - float(d), 2), round(float(d), 2)] for a, d in re.findall(r'silence_end: ([\d.]+) \| silence_duration: ([\d.]+)', s)]
    p = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-vn', '-ac', '1', '-ar', str(SR), '-f', 's16le', '-'], capture_output=True)
    x = np.frombuffer(p.stdout, np.int16).astype(np.float32) / 32768
    del p
    dur = len(x) / SR
    sec = int(dur)
    lvl = 20 * np.log10(np.sqrt((x[:sec * SR].reshape(sec, SR) ** 2).mean(1)) + 1e-9)
    res['duration_s'] = round(dur, 1)
    res['level_db_per_s_percentiles'] = {q: round(float(np.percentile(lvl, q)), 1) for q in (5, 25, 50, 75, 95)}
    l2 = uniform_filter1d(lvl, 2)
    d = l2[2:] - l2[:-2]
    res['swells_6db'] = [int(i) for i in np.where(d >= 6)[0][:400]]
    res['dips_6db'] = [int(i) for i in np.where(d <= -6)[0][:400]]
    win = np.hanning(N).astype(np.float32)
    nfr = 1 + (len(x) - N) // HOP
    fr = np.arange(nfr)
    freqs = np.fft.rfftfreq(N, 1 / SR)
    lo = (freqs >= 40) & (freqs < 250)
    hi = (freqs >= 3400) & (freqs < 8000)
    mid = (freqs >= 250) & (freqs < 3400)
    B = np.zeros((3, nfr), np.float32)
    flux = np.zeros(nfr, np.float32)
    prev = None
    for a in range(0, nfr, 4000):
        idx = fr[a:a + 4000]
        seg = np.stack([x[i * HOP:i * HOP + N] * win for i in idx])
        M = np.abs(np.fft.rfft(seg, axis=1)) + 1e-7
        for k, mk in enumerate((lo, mid, hi)):
            B[k, a:a + len(idx)] = 20 * np.log10(M[:, mk].mean(1))
        L = np.log(M[:, freqs >= 150])
        d2 = np.diff(L, axis=0, prepend=(L[:1] if prev is None else prev[None]))
        flux[a:a + len(idx)] = np.maximum(d2, 0).sum(1)
        prev = L[-1]
    del x
    thr = flux.mean() + 4 * flux.std()
    pk, _ = find_peaks(flux, height=thr, distance=int(0.15 * SR / HOP))
    ev = []
    for i in pk:
        j = min(i + 3, nfr - 1)
        ld, hd = B[0, j] - B[0, max(i - 8, 0)], B[2, j] - B[2, max(i - 8, 0)]
        lab = 'impact' if B[0, j] - B[2, j] > 6 and ld > 6 else ('click' if hd > 8 and ld < 4 else 'other')
        ev.append({'t': round(i * HOP / SR, 2), 'label': lab, 'rise_db': round(float(max(ld, hd)), 1)})
    hs = uniform_filter1d(B[2], 6)
    wp, pr = find_peaks(hs, prominence=8, width=(int(0.3 * SR / HOP), int(2.0 * SR / HOP)))
    wh = [{'t': round(i * HOP / SR, 2), 'label': 'whoosh_like', 'rise_db': round(float(p), 1)} for i, p in zip(wp, pr['prominences']) if B[0, i] - B[2, i] < 10]
    allev = sorted(ev + wh, key=lambda e: e['t'])
    res['events'] = allev
    res['events_per_min'] = round(len(allev) / (dur / 60), 1)
    res['events_by_label'] = {k: sum(e['label'] == k for e in allev) for k in ('impact', 'click', 'whoosh_like', 'other')}
    if cuts:
        c = np.array(cuts)
        on = sum(np.any((c >= e['t'] - 0.25) & (c <= e['t'] + 0.1)) for e in allev)
        chance = float(min(1, len(c) * 0.35 / dur))
        res['events_on_cut_share'] = round(on / max(1, len(allev)), 3)
        res['events_on_cut_chance'] = round(chance, 3)
    return res, dur
def motion(path):
    cmd = ['ffmpeg', '-v', 'error', '-threads', '2', '-i', path, '-an', '-vf', f'fps={FPS},scale={W}:{H},format=gray', '-f', 'rawvideo', '-']
    pr = subprocess.Popen(cmd, stdout=subprocess.PIPE, bufsize=W * H * 8)
    win = np.outer(np.hanning(H), np.hanning(W)).astype(np.float32)
    cy, cx = (H - 1) / 2, (W - 1) / 2
    steps = []
    prev = None
    while True:
        b = pr.stdout.read(W * H)
        if len(b) < W * H:
            break
        f = np.frombuffer(b, np.uint8).astype(np.float32).reshape(H, W)
        if prev is not None:
            mad = float(np.abs(f - prev).mean())
            lab, sh, zs = 'static', 0.0, 1.0
            if mad > 22:
                lab = 'cut'
            elif mad > 0.8:
                A, Bf = np.fft.rfft2(prev * win), np.fft.rfft2(f * win)
                R = A * np.conj(Bf)
                R /= np.abs(R) + 1e-6
                r = np.fft.irfft2(R, s=(H, W))
                dy, dx = np.unravel_index(r.argmax(), r.shape)
                dy = dy - H if dy > H / 2 else dy
                dx = dx - W if dx > W / 2 else dx
                sh = float(np.hypot(dx, dy))
                m1 = float(((prev - f) ** 2).mean())
                best, bs = m1, 1.0
                for s in (1.03, 0.97):
                    q = affine_transform(prev, [[1 / s, 0], [0, 1 / s]], offset=[cy - cy / s, cx - cx / s], order=1, mode='nearest')
                    m = float(((q - f) ** 2).mean())
                    if m < best * 0.85:
                        best, bs = m, s
                if bs > 1:
                    lab, zs = 'zoom_in', bs
                elif bs < 1:
                    lab, zs = 'zoom_out', bs
                elif sh >= 1.0:
                    lab = 'pan'
                else:
                    lab = 'change'
            steps.append((lab, round(mad, 2), round(sh, 1)))
        prev = f
    pr.wait()
    n = len(steps)
    lab = [s[0] for s in steps]
    shares = {k: round(lab.count(k) / n, 3) for k in ('static', 'pan', 'zoom_in', 'zoom_out', 'change', 'cut')}
    runs = []
    i = 0
    while i < n:
        j = i
        while j + 1 < n and lab[j + 1] == lab[i]:
            j += 1
        runs.append([round(i / FPS, 2), round((j - i + 1) / FPS, 2), lab[i]])
        i = j + 1
    cutt = [round(i / FPS, 2) for i, l in enumerate(lab) if l == 'cut']
    return {'steps': n, 'motion_share_of_runtime': shares, 'runs_first_90s': [r for r in runs if r[0] < 90], 'cut_steps_per_min': round(len(cutt) / (n / FPS / 60), 1),
            'longest_runs': {k: sorted([r for r in runs if r[2] == k], key=lambda r: -r[1])[:4] for k in ('zoom_in', 'zoom_out', 'pan', 'change', 'static')}}
def stills(path, vid, res, mo):
    d = f'{OUT}/{vid}'
    os.makedirs(d, exist_ok=True)
    pick = []
    for e in sorted(res['events'], key=lambda e: -e['rise_db'])[:3]:
        pick.append((e['t'] + 0.05, 'sfx-' + e['label']))
    for k in ('zoom_in', 'pan', 'change'):
        for r in mo['longest_runs'][k][:1]:
            pick.append((r[0] + r[1] / 2, 'motion-' + k))
    for r in mo['longest_runs']['static'][:1]:
        pick.append((r[0] + r[1] / 2, 'hold-static'))
    for t, lab in pick:
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{t:.2f}', '-i', path, '-frames:v', '1', '-vf', 'scale=640:-2', '-q:v', '5',
                        f"{d}/{int(t // 60):02d}m{t % 60:05.2f}s-{lab}.jpg"])
os.makedirs(OUT, exist_ok=True)
nm = names()
for vid in sys.argv[1:]:
    if os.path.exists(f'{OUT}/{vid}.json'):
        print('skip', vid)
        continue
    path = f'{DL}/{vid}.mp4'
    cf = f"{ROOT}/docs/moon-study/scenes/{nm.get(vid, '')}-scene-cuts.txt"
    cuts = []
    if os.path.exists(cf):
        for ln in open(cf, encoding='utf8'):
            try:
                cuts.append(float(ln.strip()))
            except ValueError:
                pass
    res, dur = sound(path, cuts)
    mo = motion(path)
    stills(path, vid, res, mo)
    json.dump({'id': vid, 'name': nm.get(vid), 'sound': res, 'motion': mo}, open(f'{OUT}/{vid}.json', 'w'))
    print('done', vid, nm.get(vid), round(dur), res['events_per_min'], mo['motion_share_of_runtime'], flush=True)
