"""Version B: rig each player's painted layers with image2live2d and render the puppet frame by frame on CPU.

usage:
  python live2d_frames.py poses  <assets-dir> <player> <out-dir>              # pose sheet: rest, turns, blink, tilt, smile
  python live2d_frames.py frames <assets-dir> <player> <timeline.json> <out-dir> [fps]

image2live2d (Apache-2.0, github.com/Wzhang3912/image2live2d) builds the rig (meshes, keyforms, head/body groups) from
{order}_{role}.png layers; frames are drawn with its own offline renderer (image2live2d.preview.render_pose), a software
piecewise-affine warp. Cubism's proprietary runtime is not used. Frames are only rendered while the player can be on screen.
"""
import json, math, os, sys

from PIL import Image

from image2live2d.core import decompose, mesh as meshmod
from image2live2d.core.rig import author_rig, select_template
from image2live2d.pipeline import _lift_occluded_accessories, _safe_landmarks
from image2live2d.preview import render_pose, _head_ids, _grouped_offsets, _angles, _rot_about
import numpy as np
import cv2

mode, assets, pid = sys.argv[1], sys.argv[2], sys.argv[3]
layer_dir = os.path.join(assets, pid, "B-layers")
stack = decompose.from_layer_dir(layer_dir)
meshes = meshmod.build_meshes(stack)
_lift_occluded_accessories(stack, meshes)
auth = author_rig(stack, meshes, select_template(stack), landmarks=_safe_landmarks(stack))
params = auth.parameters
ids = {p.id: (p.min, p.max) for p in params}
N = Image.open(os.path.join(assets, pid, "C-cutout.png")).width


def clamp(k, v):
    lo, hi = ids.get(k, (v, v))
    return max(lo, min(hi, v))


def settings(yaw=0.0, pitch=0.0, roll=0.0, smile=0.0, eye=1.0, breath=0.0):
    s = {"ParamAngleX": 12 * yaw, "ParamAngleY": 12 * pitch, "ParamAngleZ": 1.2 * roll, "ParamBodyAngleX": 4 * yaw,
         "ParamBodyAngleZ": 0.6 * roll, "ParamEyeLOpen": eye, "ParamEyeROpen": eye, "ParamBreath": breath, "ParamMouthForm": smile}
    return {k: clamp(k, v) for k, v in s.items() if k in ids}


_TEX = {}


def fast_pose(s, res):
    """The same deformation as image2live2d.preview.render_pose (its own vertex maths: group rotations + keyform offsets),
    rasterised with OpenCV instead of PIL: about 50x faster, so a 35 s Short is practical on a CPU runner. Each layer is
    drawn into its own buffer (no seams between triangles of one layer) and composited in draw order."""
    from image2live2d.backends.nijilive.puppet import _HEAD_ROT, _BODY_ROT
    mbp = {m.part_id: m for m in meshes}
    drawn = [(L, mbp[L.id]) for L in stack.layers if L.id in mbp]
    head_ids = _head_ids(drawn)
    body_ids = {L.id for L, _ in drawn if L.id not in head_ids}
    all_pts = np.array([v for _, m in drawn for v in m.vertices], dtype=float)
    feet = ((all_pts[:, 0].min() + all_pts[:, 0].max()) / 2.0, all_pts[:, 1].min())
    hpts = np.array([v for L, m in drawn if L.id in head_ids for v in m.vertices], dtype=float)
    hpiv = ((hpts[:, 0].min() + hpts[:, 0].max()) / 2.0, hpts[:, 1].min()) if len(hpts) else feet
    hr = _angles(params, s, _HEAD_ROT); br = _angles(params, s, _BODY_ROT)
    offs = _grouped_offsets(params, s, head_ids, body_ids)
    canvas = np.zeros((res, res, 4), np.float32)
    for layer in sorted(stack.layers, key=lambda L: L.draw_order):
        m = mbp.get(layer.id)
        if m is None:
            continue
        if layer.id not in _TEX:
            t = cv2.imread(str(layer.texture_path), cv2.IMREAD_UNCHANGED)
            t = cv2.cvtColor(t, cv2.COLOR_BGRA2RGBA).astype(np.float32) / 255.0
            t[..., :3] *= t[..., 3:4]  # premultiplied
            _TEX[layer.id] = t
        tex = _TEX[layer.id]; th, tw = tex.shape[:2]
        v = np.array(m.vertices, dtype=float)
        d = offs.get(layer.id)
        if d is not None and len(d) == len(v):
            v = v + d
        if layer.id in head_ids:
            v = _rot_about(v, hpiv, *hr); v = _rot_about(v, feet, *br)
        elif layer.id in body_ids:
            v = _rot_about(v, feet, *br)
        dst = np.column_stack([v[:, 0] * res, (1 - v[:, 1]) * res]).astype(np.float32)
        src = (np.array(m.uvs, dtype=float) * [tw, th]).astype(np.float32)
        buf = np.zeros((res, res, 4), np.float32)
        for tri in m.triangles:
            dt = dst[list(tri)]; st = src[list(tri)]
            x0, y0 = np.floor(dt.min(0)).astype(int) - 1; x1, y1 = np.ceil(dt.max(0)).astype(int) + 1
            x0, y0 = max(0, x0), max(0, y0); x1, y1 = min(res, x1), min(res, y1)
            if x1 - x0 < 1 or y1 - y0 < 1:
                continue
            M = cv2.getAffineTransform(st, (dt - [x0, y0]).astype(np.float32))
            patch = cv2.warpAffine(tex, M, (x1 - x0, y1 - y0), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=(0, 0, 0, 0))
            mask = np.zeros((y1 - y0, x1 - x0), np.uint8)
            cv2.fillConvexPoly(mask, np.round((dt - [x0, y0]) * 4).astype(np.int32), 1, lineType=cv2.LINE_8, shift=2)
            mask = cv2.dilate(mask, np.ones((2, 2), np.uint8))
            region = buf[y0:y1, x0:x1]
            region[mask > 0] = patch[mask > 0]
        a = buf[..., 3:4]
        canvas = buf + canvas * (1 - a)
    out = canvas.copy()
    al = np.clip(out[..., 3:4], 1e-6, 1)
    out[..., :3] = np.where(out[..., 3:4] > 0, out[..., :3] / al, 0)
    return Image.fromarray(np.clip(out * 255, 0, 255).astype(np.uint8), "RGBA")


def frame(s):
    return fast_pose(s, N) if os.environ.get("SLOW_RENDER") != "1" else render_pose(stack, meshes, params, s, res=N)


if mode == "poses":
    out = sys.argv[4]; os.makedirs(out, exist_ok=True)
    poses = [("rest", {}), ("turn-left", {"yaw": -1}), ("turn-right", {"yaw": 1}), ("chin-up", {"pitch": 1}),
             ("tilt", {"roll": 6}), ("blink", {"eye": 0.0}), ("smile", {"smile": 1.0}), ("breath", {"breath": 1.0})]
    tiles = []
    for name, kw in poses:
        im = frame(settings(**kw)); im.save(os.path.join(out, f"B-pose-{name}.png")); tiles.append((name, im))
    w = 360; sheet = Image.new("RGBA", (w * 4, w * 2 + 40), (236, 231, 219, 255))
    from PIL import ImageDraw
    for i, (name, im) in enumerate(tiles):
        x, y = (i % 4) * w, (i // 4) * (w + 20)
        sheet.alpha_composite(im.resize((w, w)), (x, y + 20)); ImageDraw.Draw(sheet).text((x + 8, y + 4), name, fill=(31, 29, 26, 255))
    sheet.convert("RGB").save(os.path.join(out, "B-poses.jpg"), quality=90)
    json.dump({"params": sorted(ids), "layers": [L.id for L in stack.layers], "qa": str(getattr(auth, "report", ""))[:2000]}, open(os.path.join(out, "B-rig.json"), "w"), indent=1)
    print(pid, "rig params:", len(ids), "layers:", [L.id for L in stack.layers])
    sys.exit(0)

timeline = json.load(open(sys.argv[4])); out = sys.argv[5]; fps = int(sys.argv[6]) if len(sys.argv) > 6 else 30
os.makedirs(out, exist_ok=True)
keys = timeline["performance"][pid]
win = timeline["onscreen"][pid]  # [[t0, t1], ...] seconds the player may be visible


def ease(a, b, u):
    u = max(0.0, min(1.0, u)); u = u * u * (3 - 2 * u)
    return a + (b - a) * u


def perf_at(t):
    if t <= keys[0]["t"]:
        k = keys[0]; return {n: k[n] for n in ("yaw", "pitch", "roll", "smile")}
    for a, b in zip(keys, keys[1:]):
        if t <= b["t"]:
            span = max(0.35, min(0.7, b["t"] - a["t"]))  # move over at most 0.7 s, then hold
            u = (t - (b["t"] - span)) / span
            return {n: ease(a[n], b[n], u) for n in ("yaw", "pitch", "roll", "smile")}
    k = keys[-1]; return {n: k[n] for n in ("yaw", "pitch", "roll", "smile")}


seed = sum(ord(c) for c in pid)
blinks, t = [], 0.6 + (seed % 7) * 0.13
while t < timeline["duration"] + 2:
    blinks.append(t); t += 2.4 + ((seed * 31 + len(blinks) * 17) % 23) / 10.0


def eye_at(t):
    for b in blinks:
        if b <= t <= b + 0.16:
            u = (t - b) / 0.16; return abs(1 - 2 * u) ** 0.8
    return 1.0


total = int(math.ceil((timeline["duration"] + 1.2) * fps))
todo = [f for f in range(total) if any(a - 0.5 <= f / fps <= b + 0.5 for a, b in win)]
if os.environ.get("ONLY_T"):  # local preview: just the frames for these seconds
    want = {round(float(x) * fps) for x in os.environ["ONLY_T"].split(",")}
    todo = [f for f in todo if f in want]


def one(f):
    t = f / fps
    p = perf_at(t)
    s = settings(yaw=p["yaw"], pitch=p["pitch"], roll=p["roll"] + 0.6 * math.sin(t * 2 * math.pi / 4.2 + seed),
                 smile=p["smile"], eye=eye_at(t), breath=0.5 + 0.5 * math.sin(t * 2 * math.pi / 3.6 + seed))
    # WebP with alpha at 1040 px: the puppet is never shown larger than ~1060 px, and 2,500 PNGs would be ~1.5 GB
    frame(s).resize((1040, 1040), Image.LANCZOS).save(os.path.join(out, f"f{f:05d}.webp"), quality=90, method=4)
    return f


import multiprocessing as mpc
with mpc.get_context("fork").Pool(int(os.environ.get("WORKERS", os.cpu_count() or 2))) as pool:
    done = sum(1 for _ in pool.imap_unordered(one, todo, chunksize=8))
json.dump({"fps": fps, "frames": todo}, open(os.path.join(out, "frames.json"), "w"))
print(f"{pid}: {done} frames of {total}")
