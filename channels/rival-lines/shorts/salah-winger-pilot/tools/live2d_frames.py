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
from image2live2d.preview import render_pose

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
    s = {"ParamAngleX": 16 * yaw, "ParamAngleY": 12 * pitch, "ParamAngleZ": 1.2 * roll, "ParamBodyAngleX": 4 * yaw,
         "ParamBodyAngleZ": 0.6 * roll, "ParamEyeLOpen": eye, "ParamEyeROpen": eye, "ParamBreath": breath, "ParamMouthForm": smile}
    return {k: clamp(k, v) for k, v in s.items() if k in ids}


def frame(s):
    return render_pose(stack, meshes, params, s, res=N)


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
done = 0
for f in range(total):
    t = f / fps
    if not any(a - 0.5 <= t <= b + 0.5 for a, b in win):
        continue
    p = perf_at(t)
    s = settings(yaw=p["yaw"], pitch=p["pitch"], roll=p["roll"] + 0.6 * math.sin(t * 2 * math.pi / 4.2 + seed),
                 smile=p["smile"], eye=eye_at(t), breath=0.5 + 0.5 * math.sin(t * 2 * math.pi / 3.6 + seed))
    frame(s).save(os.path.join(out, f"f{f:05d}.png"), compress_level=3)
    done += 1
print(f"{pid}: {done} frames of {total}")
