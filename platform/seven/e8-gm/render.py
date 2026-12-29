#!/usr/bin/env python3
"""render.py --npz parts.npz --out dir --part i/n [--scale 1 --spp 32 --step 1 --times 1.0,2.0]"""
import argparse, json, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, world as W, shots as S
from bpy_extras.object_utils import world_to_camera_view as w2c
a = argparse.ArgumentParser(); a.add_argument("--npz"); a.add_argument("--out"); a.add_argument("--part", default="0/1"); a.add_argument("--scale", type=float, default=1); a.add_argument("--spp", type=int, default=32); a.add_argument("--step", type=int, default=1); a.add_argument("--times"); A = a.parse_args()
os.makedirs(A.out, exist_ok=True); W.build(A.npz, scale=A.scale, spp=A.spp); sc = bpy.context.scene; r = sc.render
cost = {"A": 1, "B": 1, "C": 1.3, "D": 1.7, "E": 1.5, "F": .8, "G": 1.8, "H": .8, "I": .8, "J": 1}
if A.times: fr = [round(float(q) * S.FPS) for q in A.times.split(",")]
else:
    fr = list(range(0, S.NF, A.step)); i, n = map(int, A.part.split("/")); w = [cost[S.shot(f / S.FPS)[0]] for f in fr]; tot = sum(w); c = 0; keep = []
    for f, q in zip(fr, w):
        if int(min(n - 1, c / tot * n)) == i: keep.append(f)
        c += q
    fr = keep
cam = W.OBJ["cam"]; cam.rotation_mode = "QUATERNION"; anch = {}; mov = [cam, W.OBJ["eyeL"], W.OBJ["eyeR"], W.OBJ["h_sec"]]
print("frames", fr[0], fr[-1], len(fr), flush=True)
for f in fr:
    for ly in S.layers(f / S.FPS):
        t0 = time.time(); same = S.shot(f / S.FPS)[0]; prev = None
        for o in mov: o.animation_data_clear()
        cam.data.animation_data_clear()
        for k in (-1, 1, 0):
            t = min(max((f + k) / S.FPS, 0), S.TOTAL - 1e-3); t = f / S.FPS if S.shot(t)[0] != same else t
            p = S.state(t, ly)
            if prev is not None and cam.rotation_quaternion.dot(prev) < 0: cam.rotation_quaternion.negate()
            prev = cam.rotation_quaternion.copy()
            cam.keyframe_insert("location", frame=100 + k); cam.keyframe_insert("rotation_quaternion", frame=100 + k)
            for o in mov[1:]: o.keyframe_insert("rotation_euler", frame=100 + k)
        W.flush()
        for o in mov:
            for ac in ([o.animation_data.action] if o.animation_data else []):
                for lay in ac.layers:
                    for st in lay.strips:
                        for cb in st.channelbags:
                            for fc in cb.fcurves:
                                fc.extrapolation = "LINEAR"
                                for kp in fc.keyframe_points: kp.interpolation = "LINEAR"
        r.use_motion_blur = True; r.motion_blur_shutter = p["shutter"]; r.motion_blur_position = "CENTER"; sc.cycles.samples = int(A.spp * p["spp"]); sc.cycles.seed = f
        r.resolution_x, r.resolution_y = (1080, 1920) if ly == "full" else (1080, 960)
        r.image_settings.file_format = "JPEG"; r.image_settings.quality = 97
        sc.frame_set(100); r.filepath = os.path.join(A.out, f"{f:05d}_{ly}.jpg"); bpy.ops.render.render(write_still=True)
        anch[f"{f}_{ly}"] = {n: [round(q, 4) for q in w2c(sc, cam, v)] for n, v in S.ANCH.items()}
        print(f, ly, same, round(time.time() - t0, 1), flush=True)
json.dump(anch, open(os.path.join(A.out, f"anchors_{fr[0]:05d}.json"), "w"))
