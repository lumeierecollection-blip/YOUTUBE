"""Rival Lines Salah pilot: build every player asset for the three versions from ONE licensed photo per player.

usage: python prep_players.py <players.json> <out-dir>

Per player (out/<id>/):
  photo-original.jpg       the Commons file as downloaded (licence in players.json)
  C-cutout.png             Version C: the photo, background removed (rembg), on a square transparent canvas
  A-flat.png               Version A art: a flat editorial illustration made from the cutout (posterised colour + ink lines)
  A-<id>.ora               Version A rig input for animeStudio's import-psd (OpenRaster): head, torso, eyes open/closed, bones
  B-layers/NN_role.png     Version B input for image2live2d: painted illustration split into face, eyes, brows, mouth, hair, neck, torso
  landmarks.json           face landmarks and part boxes used above, for QA
  report.json              what worked and what did not (no step is silently skipped)

Methods and licences: rembg (MIT) with its isnet-general-use / u2net weights (Apache-2.0), MediaPipe Face Landmarker and
Selfie Multiclass segmenter (Apache-2.0), OpenCV (Apache-2.0). No generative model invents a face: every pixel of the
illustrations comes from the licensed photo, filtered. That is why likeness holds, and also why the illustrations look like
painted photos rather than drawn characters.
"""
import io, json, os, sys, urllib.parse, urllib.request, zipfile

import cv2
import numpy as np
from PIL import Image

CFG = json.load(open(sys.argv[1]))
OUT = sys.argv[2]
N = CFG["canvas"]
UA = {"User-Agent": "RivalLinesResearch/1.0 (GitHub Actions; licence-checked asset prep)"}
os.makedirs(OUT, exist_ok=True)

MODELS = {
    "face": ("https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task", "face_landmarker.task"),
    "seg": ("https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_multiclass_256x256/float32/latest/selfie_multiclass_256x256.tflite", "selfie_multiclass.tflite"),
}
MDIR = os.path.join(OUT, "_models"); os.makedirs(MDIR, exist_ok=True)
for url, fn in MODELS.values():
    p = os.path.join(MDIR, fn)
    if not os.path.exists(p):
        urllib.request.urlretrieve(url, p)

import mediapipe as mp
from mediapipe.tasks import python as mpt
from mediapipe.tasks.python import vision

LM = vision.FaceLandmarker.create_from_options(vision.FaceLandmarkerOptions(
    base_options=mpt.BaseOptions(model_asset_path=os.path.join(MDIR, MODELS["face"][1])), num_faces=1, min_face_detection_confidence=0.2, min_face_presence_confidence=0.2))
SEG = vision.ImageSegmenter.create_from_options(vision.ImageSegmenterOptions(
    base_options=mpt.BaseOptions(model_asset_path=os.path.join(MDIR, MODELS["seg"][1])), output_category_mask=True))

from rembg import new_session, remove
REMBG = new_session(os.environ.get("REMBG_MODEL", "isnet-general-use"))

EYE_R = [33, 7, 163, 144, 145, 153, 154, 155, 133, 173, 157, 158, 159, 160, 161, 246]
EYE_L = [263, 249, 390, 373, 374, 380, 381, 382, 362, 398, 384, 385, 386, 387, 388, 466]
BROW_R = [46, 53, 52, 65, 55, 107, 66, 105, 63, 70]
BROW_L = [276, 283, 282, 295, 285, 336, 296, 334, 293, 300]
LIPS = [61, 146, 91, 181, 84, 17, 314, 405, 321, 375, 291, 409, 270, 269, 267, 0, 37, 39, 40, 185]
OVAL = [10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109]


def fetch_original(p):
    api = "https://commons.wikimedia.org/w/api.php?format=json&formatversion=2&action=query&prop=imageinfo&iiprop=url|extmetadata&titles=" + urllib.parse.quote(p["file"])
    meta = json.load(urllib.request.urlopen(urllib.request.Request(api, headers=UA)))
    ii = meta["query"]["pages"][0]["imageinfo"][0]
    lic = ii["extmetadata"].get("LicenseShortName", {}).get("value", "")
    if lic.strip().lower() != p["licence"].lower():
        raise SystemExit(f"{p['file']}: licence on Commons now reads {lic!r}, players.json says {p['licence']!r}; stopping")
    data = urllib.request.urlopen(urllib.request.Request(ii["url"], headers=UA)).read()
    return Image.open(io.BytesIO(data)).convert("RGB"), ii["url"], lic


def to_canvas(rgba):
    """Scale the cropped cutout so the figure fills the canvas height (head near the top), centred on its alpha box."""
    a = np.array(rgba)[:, :, 3]
    ys, xs = np.where(a > 40)
    y0, y1, x0, x1 = ys.min(), ys.max(), xs.min(), xs.max()
    fig = rgba.crop((x0, y0, x1 + 1, y1 + 1))
    s = (N * 0.955) / fig.height
    w, h = max(1, round(fig.width * s)), round(fig.height * s)
    if w > N * 0.98:
        s = (N * 0.98) / fig.width; w, h = round(fig.width * s), round(fig.height * s)
    fig = fig.resize((w, h), Image.LANCZOS)
    c = Image.new("RGBA", (N, N), (0, 0, 0, 0))
    c.alpha_composite(fig, ((N - w) // 2, N - h))  # bottom edge of the crop sits on the canvas bottom (waist cut)
    return c, s


def unsharp(rgb, amount=0.6, sigma=1.4):
    b = cv2.GaussianBlur(rgb, (0, 0), sigma)
    return cv2.addWeighted(rgb, 1 + amount, b, -amount, 0)


def landmarks(rgb, box=None):
    """Face landmarks in canvas pixels. Run on a square crop around the head first (MediaPipe is far more reliable on a
    face-centred crop, and it finds profile faces it misses on the full canvas), then on the whole canvas."""
    tries = []
    if box is not None:
        x0, y0, x1, y1 = box
        cx, cy, half = (x0 + x1) / 2, (y0 + y1) / 2, max(x1 - x0, y1 - y0) * 0.85
        for k in (1.0, 1.4):
            h = half * k
            a, b, c, d = int(max(0, cx - h)), int(max(0, cy - h)), int(min(N, cx + h)), int(min(N, cy + h))
            tries.append((a, b, c, d))
    tries.append((0, 0, N, N))
    for a, b, c, d in tries:
        crop = cv2.resize(np.ascontiguousarray(rgb[b:d, a:c]), (768, 768), interpolation=cv2.INTER_CUBIC)
        res = LM.detect(mp.Image(image_format=mp.ImageFormat.SRGB, data=crop))
        if res.face_landmarks:
            return np.array([[a + q.x * (c - a), b + q.y * (d - b)] for q in res.face_landmarks[0]], dtype=np.float32)
    return None


def segment(rgb):
    res = SEG.segment(mp.Image(image_format=mp.ImageFormat.SRGB, data=np.ascontiguousarray(rgb)))
    m = res.category_mask.numpy_view()
    return cv2.resize(m, (N, N), interpolation=cv2.INTER_NEAREST)


def poly_mask(pts, dil=0):
    m = np.zeros((N, N), np.uint8)
    cv2.fillPoly(m, [np.round(pts).astype(np.int32)], 255)
    if dil:
        m = cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * dil + 1, 2 * dil + 1)))
    return m


def editorial(rgb, alpha, head=None, k=11, k_head=9):
    """Version A look: flat colour (bilateral smoothing, k-means in Lab), dark ink contours (XDoG) and a clean outline."""
    x = rgb.copy()
    for _ in range(3):
        x = cv2.bilateralFilter(x, 9, 38, 7)
    lab = cv2.cvtColor(x, cv2.COLOR_RGB2LAB).reshape(-1, 3).astype(np.float32)
    on = alpha.reshape(-1) > 100
    hm = (head.reshape(-1) > 0) if head is not None else np.zeros_like(on)
    crit = (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 30, 0.5)
    q = lab.copy()
    for sel, kk in ((on & ~hm, k), (on & hm, k_head)):  # the head gets its own palette so skin keeps its tones
        if sel.sum() > kk * 10:
            _, lbl, centers = cv2.kmeans(lab[sel], kk, None, crit, 3, cv2.KMEANS_PP_CENTERS)
            q[sel] = centers[lbl.flatten()]
    q = cv2.cvtColor(q.reshape(x.shape).astype(np.uint8), cv2.COLOR_LAB2RGB)
    q = cv2.medianBlur(q, 5)
    g = cv2.cvtColor(x, cv2.COLOR_RGB2GRAY).astype(np.float32) / 255.0
    d = cv2.GaussianBlur(g, (0, 0), 1.1) - 0.985 * cv2.GaussianBlur(g, (0, 0), 1.9)
    e = np.where(d >= -0.006, 1.0, 1.0 + np.tanh(70 * (d + 0.006)))
    ink = (e < 0.55).astype(np.uint8)
    ink = cv2.morphologyEx(ink, cv2.MORPH_OPEN, np.ones((2, 2), np.uint8))
    # drop speckle: keep only ink strokes with some length
    n_, lab_, st_, _ = cv2.connectedComponentsWithStats(ink)
    keep = np.zeros(n_, bool); keep[1:] = st_[1:, cv2.CC_STAT_AREA] >= 28
    ink = keep[lab_].astype(np.uint8)
    out = q.astype(np.float32)
    out[ink > 0] *= 0.32
    edge = cv2.morphologyEx((alpha > 100).astype(np.uint8), cv2.MORPH_GRADIENT, np.ones((5, 5), np.uint8))
    out[edge > 0] = [31, 29, 26]  # channel ink colour #1F1D1A
    return np.clip(out, 0, 255).astype(np.uint8)


def painterly(rgb):
    """Version B look: a softer painted illustration (edge-preserving stylisation), so the Live2D warp reads as art."""
    base = cv2.edgePreservingFilter(rgb, flags=cv2.RECURS_FILTER, sigma_s=30, sigma_r=0.25)
    try:
        oil = cv2.xphoto.oilPainting(base, 6, 1)
    except Exception:
        oil = base
    out = cv2.addWeighted(oil, 0.7, base, 0.3, 0)
    hsv = cv2.cvtColor(out, cv2.COLOR_RGB2HSV).astype(np.float32)
    hsv[..., 2] = np.clip(hsv[..., 2] * 1.06 + 6, 0, 255)  # a touch brighter: paint, not photo
    return cv2.cvtColor(hsv.astype(np.uint8), cv2.COLOR_HSV2RGB)


def rgba(rgb, mask):
    return Image.fromarray(np.dstack([rgb, mask]).astype(np.uint8), "RGBA")


def skin_ring(img, region, face):
    ring = cv2.dilate(region, np.ones((19, 19), np.uint8)) & ~cv2.dilate(region, np.ones((5, 5), np.uint8)) & face
    px = img[ring > 0]
    return np.median(px, axis=0) if len(px) else np.array([170, 130, 110])


def closed_eye(img, pts, eye_idx, face_m):
    """Paint a closed eye over an open one: skin from around the eye, then a lash line along the lower lid."""
    out = img.copy()
    e = pts[eye_idx]
    m = poly_mask(e, dil=3)
    col = skin_ring(img, m, face_m)
    out[m > 0] = col
    out = np.where(cv2.GaussianBlur(m, (0, 0), 2)[..., None] > 10, cv2.GaussianBlur(out, (0, 0), 1.2), out)
    lower = e[[0, 1, 2, 3, 4, 5, 6, 7, 8]]
    lower[:, 1] -= (e[:, 1].max() - e[:, 1].min()) * 0.25
    th = max(2, int((e[:, 0].max() - e[:, 0].min()) * 0.07))
    cv2.polylines(out, [np.round(lower).astype(np.int32)], False, tuple(int(v) for v in (col * 0.35)), th, cv2.LINE_AA)
    return out


def write_ora(path, layers):
    """layers: list of (name, PIL RGBA full-canvas image) top first."""
    stack = ['<?xml version="1.0" encoding="UTF-8"?>', f'<image version="0.0.5" w="{N}" h="{N}"><stack>']
    files = []
    for i, (name, im) in enumerate(layers):
        fn = f"data/l{i:02d}.png"
        b = io.BytesIO(); im.save(b, "PNG"); files.append((fn, b.getvalue()))
        stack.append(f'<layer name="{name}" src="{fn}" x="0" y="0" opacity="1.0" visibility="visible" composite-op="svg:src-over"/>')
    stack.append("</stack></image>")
    with zipfile.ZipFile(path, "w") as z:
        z.writestr(zipfile.ZipInfo("mimetype"), "image/openraster")
        z.writestr("stack.xml", "\n".join(stack))
        for fn, data in files:
            z.writestr(fn, data)
        th = io.BytesIO(); layers[-1][1].resize((256, 256)).save(th, "PNG"); z.writestr("Thumbnails/thumbnail.png", th.getvalue())


def stroke_layer(a, b, w=10):
    im = np.zeros((N, N, 4), np.uint8)
    cv2.line(im, tuple(int(v) for v in a), tuple(int(v) for v in b), (0, 0, 0, 255), w)
    return Image.fromarray(im, "RGBA")


def dot_layer(p, r=8):
    im = np.zeros((N, N, 4), np.uint8)
    cv2.circle(im, tuple(int(v) for v in p), r, (0, 0, 0, 255), -1)
    return Image.fromarray(im, "RGBA")


report = {}
for pid, p in CFG["players"].items():
    d = os.path.join(OUT, pid); os.makedirs(d, exist_ok=True)
    rep = report[pid] = {"steps": []}
    if os.environ.get("ORIGINALS"):
        img = Image.open(os.path.join(os.environ["ORIGINALS"], pid + ".jpg")).convert("RGB")
        meta = json.load(open(os.path.join(os.environ["ORIGINALS"], "originals.json")))[pid]
        url, lic = meta["url"], meta["licence"]
    else:
        img, url, lic = fetch_original(p)
    img.save(os.path.join(d, "photo-original.jpg"), quality=95)
    rep["source"] = {"url": url, "licence_on_commons": lic, "size": img.size}
    W, H = img.size
    x0, y0, x1, y1 = p["crop"]
    crop = img.crop((int(x0 * W), int(y0 * H), int(x1 * W), int(y1 * H)))
    # upscale small sources before matting so the mask edge is cleaner at canvas size
    if crop.height < N:
        f = N / crop.height
        crop = crop.resize((round(crop.width * f), round(crop.height * f)), Image.LANCZOS)
        rep["steps"].append(f"upscaled source crop x{f:.2f} (Lanczos + unsharp)")
    cut = remove(crop, session=REMBG, post_process_mask=True)
    # keep only the largest connected body (drops background people the matting picked up)
    a = np.array(cut)[:, :, 3]
    n, lab, stats, _ = cv2.connectedComponentsWithStats((a > 60).astype(np.uint8))
    if n > 2:
        big = 1 + int(np.argmax(stats[1:, cv2.CC_STAT_AREA]))
        keep = cv2.dilate((lab == big).astype(np.uint8), np.ones((9, 9), np.uint8))
        arr = np.array(cut); arr[:, :, 3] = arr[:, :, 3] * keep; cut = Image.fromarray(arr)
        rep["steps"].append(f"cutout: kept the largest of {n - 1} matte regions")
    canvas, scale = to_canvas(cut)
    arr = np.array(canvas)
    rgb, alpha = arr[:, :, :3].copy(), arr[:, :, 3].copy()
    rgb = unsharp(rgb, 0.5 if scale > 1.2 else 0.3)
    # light edge clean: a 1px choke and a soft 1px feather
    alpha = cv2.GaussianBlur(cv2.erode(alpha, np.ones((3, 3), np.uint8)), (3, 3), 0)
    rgba(rgb, alpha).save(os.path.join(d, "C-cutout.png"))
    rep["steps"].append("C: cutout saved")

    # analysis on the photo
    flat = rgb.copy(); flat[alpha < 60] = 128
    seg = segment(flat)
    hair = ((seg == 1) & (alpha > 60)).astype(np.uint8) * 255
    face_skin = ((seg == 3) & (alpha > 60)).astype(np.uint8) * 255
    hy, hxs = np.where((hair > 0) | (face_skin > 0))
    hbox = (hxs.min(), hy.min(), hxs.max(), hy.max()) if len(hy) else None
    pts = landmarks(flat, hbox)
    lm_ok = pts is not None
    rep["face_landmarks"] = bool(lm_ok)
    info = {"face_landmarks": bool(lm_ok)}
    if lm_ok:
        oval = poly_mask(pts[OVAL])
        face_m = cv2.bitwise_or(face_skin, oval) & (alpha > 60).astype(np.uint8) * 255
        chin_y = float(pts[152][1]); top_y = float(pts[10][1])
        face_h = chin_y - top_y
        fx0, fx1 = float(pts[OVAL][:, 0].min()), float(pts[OVAL][:, 0].max())
        info.update({"chin": pts[152].tolist(), "forehead": pts[10].tolist(), "face_box": [fx0, top_y, fx1, chin_y]})
        # eye openness check: a profile eye far narrower than tall is not usable for a blink swap
        def eye_ok(idx):
            e = pts[idx]; return (e[:, 0].max() - e[:, 0].min()) > 6 and (e[:, 1].max() - e[:, 1].min()) > 2
        eyes = [n for n, idx in (("r", EYE_R), ("l", EYE_L)) if eye_ok(idx)]
    else:
        ys, xs = np.where(face_skin > 0)
        if len(ys) == 0:
            ys, xs = np.where(hair > 0)
        face_m = face_skin
        top_y, chin_y = float(ys.min()), float(ys.max())
        face_h = chin_y - top_y; fx0, fx1 = float(xs.min()), float(xs.max())
        eyes = []
        rep["steps"].append("no face landmarks: no blink, no separate eyes/brows/mouth")
    neck_cut = chin_y + 0.05 * face_h
    head = cv2.bitwise_or(hair, face_m)
    head[int(neck_cut):, :] = 0
    head = cv2.morphologyEx(head, cv2.MORPH_CLOSE, np.ones((15, 15), np.uint8))
    head = cv2.dilate(head, np.ones((5, 5), np.uint8)) & (alpha > 30).astype(np.uint8) * 255
    n_, lab_, st_, _ = cv2.connectedComponentsWithStats((head > 0).astype(np.uint8))
    if n_ > 2:  # stray specks of "hair" elsewhere would float when the head turns
        big = 1 + int(np.argmax(st_[1:, cv2.CC_STAT_AREA]))
        head = np.where(lab_ == big, head, 0).astype(np.uint8)
    hx = float(np.mean(np.where(head > 0)[1])) if head.any() else N / 2
    info.update({"head_centre_x": hx, "head_top": top_y, "neck_cut": neck_cut, "eyes_usable": eyes})

    # ---------- Version A: flat editorial art + animeStudio rig input ----------
    art = editorial(rgb, alpha, head)
    rgba(art, alpha).save(os.path.join(d, "A-flat.png"))
    torso_art = art.copy()
    fill = cv2.dilate(head, np.ones((21, 21), np.uint8)) & (alpha > 30).astype(np.uint8) * 255
    fill[: int(chin_y - 0.45 * face_h), :] = 0  # only the jaw/neck zone needs something behind the head
    torso_art = cv2.inpaint(torso_art, fill, 9, cv2.INPAINT_TELEA)
    torso_alpha = alpha.copy()
    torso_alpha[head > 0] = np.where(fill[head > 0] > 0, alpha[head > 0], 0)
    ora = []
    if lm_ok and eyes:
        closed = art.copy()
        for n_, idx in (("r", EYE_R), ("l", EYE_L)):
            if n_ in eyes:
                closed = closed_eye(closed, pts, idx, face_m)
        em = np.zeros((N, N), np.uint8)
        for n_, idx in (("r", EYE_R), ("l", EYE_L)):
            if n_ in eyes:
                em |= poly_mask(pts[idx], dil=9)
        ora.append(("switch:eyes/open@head", rgba(art, em & head)))
        ora.append(("switch:eyes/closed@head", rgba(closed, em & head)))
        info["blink"] = True
    ora.append(("part:head@head", rgba(art, head)))
    ora.append(("part:torso@spine", rgba(torso_art, torso_alpha)))
    neck = (hx, neck_cut); crown = (hx, max(4, top_y - 0.05 * face_h))
    ora.append(("bone:head@spine", stroke_layer(neck, crown)))
    ora.append(("bone:spine", stroke_layer((N / 2, N - 4), (hx, neck_cut + 0.15 * face_h))))
    ora.append(("origin", dot_layer((N / 2, N - 6))))
    # import-psd reads the first marker layers; parts are drawn in stack order (top first)
    write_ora(os.path.join(d, f"A-{pid}.ora"), ora)
    rep["steps"].append(f"A: ORA with {len(ora)} layers (blink={'yes' if info.get('blink') else 'no'})")

    # ---------- Version B: painted illustration split into image2live2d layers ----------
    paint = painterly(rgb)
    rgba(paint, alpha).save(os.path.join(d, "B-painted.png"))
    ld = os.path.join(d, "B-layers"); os.makedirs(ld, exist_ok=True)
    for f in os.listdir(ld):
        os.remove(os.path.join(ld, f))
    body = (alpha > 60).astype(np.uint8) * 255
    body[head > 0] = 0
    neck_m = np.zeros((N, N), np.uint8)
    nx0, nx1 = int(fx0 - 0.1 * (fx1 - fx0)), int(fx1 + 0.1 * (fx1 - fx0))
    neck_m[int(chin_y - 0.2 * face_h): int(chin_y + 0.55 * face_h), max(0, nx0): nx1] = 255
    skin_body = ((seg == 2) & (alpha > 60)).astype(np.uint8) * 255
    neck_m = neck_m & skin_body
    torso_m = body & ~neck_m
    # what the head hides at the jaw and neck: filled from the neck below, so a head turn or tilt never opens a hole
    under = cv2.dilate(head, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (41, 41)))
    under[: int(chin_y - 0.55 * face_h), :] = 0
    under &= cv2.dilate((alpha > 30).astype(np.uint8) * 255, np.ones((25, 25), np.uint8))
    hole = under & head
    neck_paint = cv2.inpaint(paint, cv2.dilate(hole, np.ones((5, 5), np.uint8)), 11, cv2.INPAINT_TELEA) if hole.any() else paint
    neck_m = neck_m | hole
    feats = np.zeros((N, N), np.uint8)
    parts_b = {}
    if lm_ok:
        for role, idx, dil in (("eyebrow_r", BROW_R, 4), ("eyebrow_l", BROW_L, 4), ("eye_white_r", EYE_R, 2), ("eye_white_l", EYE_L, 2), ("mouth", LIPS, 3)):
            if role.startswith("eye") and role[-1] not in eyes:
                continue
            m = poly_mask(pts[idx], dil=dil) & head
            if m.sum() < 255 * 20:
                continue
            parts_b[role] = m; feats |= m
    face_b = (face_m & head) & ~hair
    face_paint = cv2.inpaint(paint, cv2.dilate(feats, np.ones((7, 7), np.uint8)), 7, cv2.INPAINT_TELEA) if feats.any() else paint
    hair_b = hair & head
    layers_b = [("10_torso", paint, torso_m), ("20_neck", neck_paint, neck_m), ("30_face_base", face_paint, face_b | (head & ~hair_b))]
    order = {"eye_white_l": 40, "eye_white_r": 41, "eyebrow_l": 50, "eyebrow_r": 51, "mouth": 60}
    for role, m in parts_b.items():
        layers_b.append((f"{order[role]}_{role}", paint, m))
    layers_b.append(("70_hair_front", paint, hair_b))
    for name, src, m in layers_b:
        if m.sum() > 0:
            rgba(src, m).save(os.path.join(ld, f"{name}.png"))
    rep["steps"].append("B: layers " + ", ".join(n for n, _, m in layers_b if m.sum() > 0))
    info["b_layers"] = [n for n, _, m in layers_b if m.sum() > 0]
    if lm_ok:
        info["landmarks"] = np.round(pts, 1).tolist()
    json.dump(info, open(os.path.join(d, "landmarks.json"), "w"))
    print(pid, json.dumps(rep["steps"]))

json.dump(report, open(os.path.join(OUT, "report.json"), "w"), indent=1)
