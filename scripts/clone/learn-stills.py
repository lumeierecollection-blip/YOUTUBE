"""Classify the committed Moon study stills (docs/moon-study/stills/<video>/*.jpg) with the same heuristic as learn-visuals.py: OCR word area plus
grayscale entropy -> text_only / graphic / imagery. No video download. Stills were hand-picked moments, not a uniform sample, so shares are by
still count and describe the sampled frames only. Writes data/clone/visual-learnings-stills.json and one class-sorted sheet per video in sheets/."""
import glob, json, os, sys
import numpy as np
from PIL import Image, ImageDraw
import pytesseract
def entropy(g):
    h = np.bincount(np.asarray(g).ravel(), minlength=256).astype(float); h = h[h > 0] / h.sum(); return float(-(h * np.log2(h)).sum())
os.makedirs('sheets', exist_ok=True); out = {'note': 'Heuristic classes over hand-picked stills, share by still count, not runtime. Check the sheets by eye.', 'videos': []}
tot = {'text_only': 0, 'graphic': 0, 'imagery': 0}
for d in sorted(glob.glob('docs/moon-study/stills/*/')):
    name = os.path.basename(d.rstrip('/')); rows = []
    for f in sorted(glob.glob(d + '*.jpg')):
        im = Image.open(f).convert('RGB'); im.thumbnail((960, 540)); g = im.convert('L'); W, H = im.size
        dd = pytesseract.image_to_data(g, output_type=pytesseract.Output.DICT)
        area = sum(dd['width'][i] * dd['height'][i] for i in range(len(dd['text'])) if dd['text'][i].strip() and float(dd['conf'][i]) > 60) / (W * H)
        ent = entropy(g); cls = 'text_only' if area > 0.04 and ent < 5.2 else ('graphic' if ent < 5.2 else 'imagery')
        rows.append({'file': os.path.basename(f), 'text_area': round(area, 4), 'entropy': round(ent, 2), 'class': cls})
    n = len(rows); c = {k: sum(r['class'] == k for r in rows) for k in tot}
    for k in tot: tot[k] += c[k]
    out['videos'].append({'video': name, 'stills': n, 'count': c, 'share': {k: round(c[k] / n, 3) for k in c}, 'rows': rows})
    order = sorted(rows, key=lambda r: r['class']); cols = 8; tw, th = 240, 150
    sheet = Image.new('RGB', (cols * tw, ((n + cols - 1) // cols) * (th + 14)), 'black'); dr = ImageDraw.Draw(sheet)
    for i, r in enumerate(order):
        x, y = (i % cols) * tw, (i // cols) * (th + 14); t = Image.open(d + r['file']).convert('RGB'); t.thumbnail((tw, th)); sheet.paste(t, (x, y)); dr.text((x + 2, y + th), r['class'], fill=(255, 255, 0))
    sheet.save(f'sheets/{name}.jpg', quality=80)
N = sum(tot.values()); out['pooled_share_by_still_count'] = {k: round(v / N, 3) for k, v in tot.items()}; out['stills'] = N
json.dump(out, open('data/clone/visual-learnings-stills.json', 'w'), indent=1); print(out['pooled_share_by_still_count'], N)
