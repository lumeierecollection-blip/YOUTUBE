#!/usr/bin/env python3
"""BodyParts3D STL (mm) -> one compact npz in cm, origin midway between the eyeball centres (front = -y, left = +x, up = +z).
BodyParts3D, (c) The Database Center for Life Science licensed under CC Attribution 4.0 International.
usage: prep.py <stl-dir> <out.npz>"""
import sys, struct, numpy as np
S, OUT = sys.argv[1:3]
O = np.array([-0.65, -158.1, 1527.3])
PARTS = {  # name: FMA file
 "skin": "FMA7163", "hair": "FMA70751", "brows": "FMA71098", "cerebellum": "FMA67944", "pons": "FMA67943", "medulla": "FMA62004",
 "midbrain": "FMA61993nsn", "chiasm": "FMA62045", "opticR": "FMA50875", "opticL": "FMA50878", "tractR": "FMA62382", "tractL": "FMA67936",
 "scR": "FMA73422", "scL": "FMA73423", "lgnR": "FMA73303", "lgnL": "FMA73304", "thalR": "FMA258714", "thalL": "FMA258716", "orbital": "BP51",
 "splL": "BP49", "splR": "BP50"}
for n, r, l in [("sfg", 72653, 72654), ("mfg", 72655, 72656), ("pre", 72661, 72662), ("post", 72665, 72666), ("smg", 72667, 72668), ("ang", 72669, 72670),
                ("mtg", 72685, 72686), ("itg", 72687, 72688), ("fus", 72689, 72690), ("asg", 72701, 72702), ("phg", 72705, 72706), ("cing", 72717, 72718),
                ("stga", 72800, 72801), ("stgp", 72804, 72805), ("occ", 72975, 72976), ("ins", 72977, 72978)]:
    PARTS[n + "R"] = f"FMA{r}"; PARTS[n + "L"] = f"FMA{l}"
def stl(f):
    b = open(f"{S}/{f}.stl", "rb").read(); n = struct.unpack("<I", b[80:84])[0]
    a = np.frombuffer(b[84:84 + n * 50], dtype=np.dtype([("n", "<f4", 3), ("v", "<f4", (3, 3)), ("a", "<u2")]))["v"].reshape(-1, 3)
    u, inv = np.unique(a.round(3), axis=0, return_inverse=True); return u, inv.reshape(-1, 3)
out = {}
for k, f in PARTS.items():
    v, t = stl(f); v = (v - O) / 10
    if k == "skin":
        zc = v[t].mean(1); t = t[(zc[:, 2] > -34) & (np.abs(zc[:, 0]) < 26)]
    used, inv = np.unique(t, return_inverse=True); v = v[used]; t = inv.reshape(-1, 3)
    t = t[(t[:, 0] != t[:, 1]) & (t[:, 1] != t[:, 2]) & (t[:, 0] != t[:, 2])]
    out[k + "_v"] = v.astype("f4"); out[k + "_f"] = t.astype("i4"); print(k, len(v), len(t))
np.savez_compressed(OUT, **out)
