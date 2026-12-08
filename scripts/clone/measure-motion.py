"""Measure our own render: shot cuts (ffmpeg scene > 0.3 on a 320 px downscale, the same method as the reference scene-cut lists), then per shot the
camera motion (Farneback optical flow at 4 fps on 192x108 gray: mean pan vector and zoom divergence) and a visual class (OCR word area + entropy).
Usage: measure-motion.py <video.mp4> <name>. Writes <name>.cuts.txt and <name>.motion.json. Camera labels are heuristic: static, pan, zoom_in, zoom_out, drift."""
import sys, subprocess, re, json
import numpy as np, cv2, pytesseract
from PIL import Image
src, name = sys.argv[1:3]
r = subprocess.run(['ffmpeg', '-hide_banner', '-i', src, '-an', '-vf', "scale=320:-2,select='gt(scene,0.3)',showinfo", '-f', 'null', '-'], capture_output=True, text=True)
cuts = [float(x) for x in re.findall(r'pts_time:([\d.]+)', r.stderr)]
open(f'{name}.cuts.txt', 'w').write('\n'.join(str(c) for c in cuts))
dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', src], capture_output=True, text=True).stdout)
bounds = [0.0] + cuts + [dur]
def frames(a, b):
    p = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{a:.2f}', '-t', f'{max(b - a, 0.25):.2f}', '-i', src, '-vf', 'fps=4,scale=192:108,format=gray', '-f', 'rawvideo', '-'], capture_output=True)
    n = len(p.stdout) // (192 * 108)
    return np.frombuffer(p.stdout[:n * 192 * 108], np.uint8).reshape(n, 108, 192)
yy, xx = np.mgrid[0:108, 0:192]
xx = xx - 96
yy = yy - 54
out = []
for i in range(len(bounds) - 1):
    a, b = bounds[i], bounds[i + 1]
    if b - a < 0.12:
        continue
    F = frames(a + 0.05, b - 0.05)
    pan = np.zeros(2)
    div = 0.0
    mag = 0.0
    k = 0
    for j in range(len(F) - 1):
        fl = cv2.calcOpticalFlowFarneback(F[j], F[j + 1], None, 0.5, 2, 15, 2, 5, 1.1, 0)
        pan += fl.reshape(-1, 2).mean(0)
        div += float(((xx * fl[..., 0] + yy * fl[..., 1]) / (xx ** 2 + yy ** 2 + 1)).mean())
        mag += float(np.hypot(fl[..., 0], fl[..., 1]).mean())
        k += 1
    k = max(k, 1)
    pan /= k
    div /= k
    mag /= k
    speed = mag * 4
    cam = 'static' if mag < 0.05 else ('zoom_in' if div > 0.004 else 'zoom_out' if div < -0.004 else 'pan' if np.hypot(*pan) > 0.6 * mag else 'drift')
    mid = (a + b) / 2
    im = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{mid:.2f}', '-i', src, '-frames:v', '1', '-vf', 'scale=960:-2', '-f', 'image2pipe', '-vcodec', 'png', '-'], capture_output=True).stdout
    g = cv2.imdecode(np.frombuffer(im, np.uint8), cv2.IMREAD_GRAYSCALE)
    H, W = g.shape
    d = pytesseract.image_to_data(Image.fromarray(g), output_type=pytesseract.Output.DICT)
    area = sum(d['width'][q] * d['height'][q] for q in range(len(d['text'])) if d['text'][q].strip() and float(d['conf'][q]) > 60) / (W * H)
    h = np.bincount(g.ravel(), minlength=256).astype(float)
    h = h[h > 0] / h.sum()
    ent = float(-(h * np.log2(h)).sum())
    cls = 'text_only' if area > 0.04 and ent < 5.2 else ('graphic' if ent < 5.2 else 'imagery')
    out.append({'start': round(a, 2), 'len': round(b - a, 2), 'camera': cam, 'speed_px_s': round(speed, 2), 'class': cls, 'text_area': round(area, 3)})
json.dump({'name': name, 'shots': out}, open(f'{name}.motion.json', 'w'))
print(name, len(out), 'shots')
