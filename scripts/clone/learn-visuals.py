"""Per-shot visual measurements for one reference video, run after shots.py (needs src/<id>.mp4 and shots/<id>/shots.json).
For each shot: OCR word-area ratio, grayscale entropy, motion inside the shot, mean luma and saturation, and a class:
text_only (words over a flat frame), graphic (low entropy, little text), imagery (photo or footage detail). Writes data/clone/learned/<id>.json
and shots/<id>/keyframes/<n>.jpg (full-size keyframe per shot, class prefixed). Measurements only: the class is a heuristic, not a verdict."""
import sys, json, subprocess, os, math
import numpy as np
from PIL import Image
import pytesseract
vid = sys.argv[1]; src = f'src/{vid}.mp4'; out = f'shots/{vid}'
S = json.load(open(f'{out}/shots.json')); os.makedirs(out + '/keyframes', exist_ok=True); os.makedirs('data/clone/learned', exist_ok=True)
def grab(t, path):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{t:.2f}', '-i', src, '-frames:v', '1', '-vf', 'scale=960:-2', path])
    return Image.open(path).convert('RGB')
def entropy(g):
    h = np.bincount(np.asarray(g).ravel(), minlength=256).astype(float); h = h[h > 0] / h.sum(); return float(-(h * np.log2(h)).sum())
rows = []
for s in S['shots']:
    a, L = s['start'], s['len']; mid = a + L / 2; p = f"{out}/keyframes/tmp.jpg"
    im = grab(mid, p); g = im.convert('L'); W, H = im.size
    d = pytesseract.image_to_data(g, output_type=pytesseract.Output.DICT)
    area = sum(d['width'][i] * d['height'][i] for i in range(len(d['text'])) if d['text'][i].strip() and float(d['conf'][i]) > 60) / (W * H)
    ent = entropy(g); hsv = np.asarray(im.convert('HSV')); sat = float(hsv[..., 1].mean()) / 255; luma = float(np.asarray(g).mean()) / 255
    mot = 0.0
    if L > 0.8:
        g1 = np.asarray(grab(a + 0.2, p).convert('L').resize((240, 135)), float); g2 = np.asarray(grab(a + L - 0.2, p).convert('L').resize((240, 135)), float); mot = float(np.abs(g1 - g2).mean()) / 255
    cls = 'text_only' if area > 0.04 and ent < 5.2 else ('graphic' if ent < 5.2 else 'imagery')
    im.save(f"{out}/keyframes/{s['n']:04d}-{cls}.jpg", quality=80)
    rows.append({'n': s['n'], 'start': a, 'len': L, 'text_area': round(area, 4), 'entropy': round(ent, 2), 'motion': round(mot, 4), 'luma': round(luma, 3), 'sat': round(sat, 3), 'class': cls})
os.remove(f'{out}/keyframes/tmp.jpg')
n = len(rows); tot = sum(r['len'] for r in rows) or 1
agg = {k: round(sum(r['len'] for r in rows if r['class'] == k) / tot, 3) for k in ('text_only', 'graphic', 'imagery')}
json.dump({'id': vid, 'duration': S['duration'], 'shots': n, 'share_of_runtime': agg, 'static_share': round(sum(r['len'] for r in rows if r['motion'] < 0.01) / tot, 3), 'rows': rows}, open(f'data/clone/learned/{vid}.json', 'w'))
print(vid, 'shots', n, 'runtime share', agg)
