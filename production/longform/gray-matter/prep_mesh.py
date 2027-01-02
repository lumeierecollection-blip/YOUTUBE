#!/usr/bin/env python3
"""BodyParts3D STL -> one compact decimated mesh file (assets-local/body.bin). Run locally once; the output is committed.
Source: https://github.com/Kevin-Mattheus-Moerman/BodyParts3D (mirror of DBCLS BodyParts3D).
Credit: BodyParts3D, (c) The Database Center for Life Science licensed under CC Attribution 4.0 International.
Changes made: selected structures, decimated, quantised to 0.1 mm, axes rotated to y-up.
usage: prep_mesh.py <BodyParts3D_data dir> <out.bin>      (needs numpy, fast-simplification)
Format: uint32 header length, JSON header, then per part int16 positions (0.1 mm) and uint16/uint32 indices, 4-byte aligned."""
import csv, json, os, struct, sys
import numpy as np, fast_simplification

D, OUT = sys.argv[1:3]
children = {}
for fn in ("composite_parts.txt", "conventional_part_of.txt"):
    for row in csv.reader(open(os.path.join(D, fn)), delimiter="\t"):
        if len(row) >= 3:
            children.setdefault((fn, row[0]), []).append(row[2])


def files(i, seen=None):
    """STL files that make up a structure: itself, else its primitives (composite list first)."""
    for f in (f"{i}.stl", f"{i}nsn.stl"):
        if os.path.exists(os.path.join(D, "stl", f)):
            return [f]
    seen = set() if seen is None else seen
    seen.add(i)
    for fn in ("composite_parts.txt", "conventional_part_of.txt"):
        out = [f for c in children.get((fn, i), []) if c not in seen for f in files(c, seen)]
        if out:
            return out
    return []


# name: (ids, target triangles)
PARTS = {
    "skin": (["FMA7163"], 26000), "lungR": (["FMA7309"], 7000), "lungL": (["FMA7310"], 6000), "diaphragm": (["FMA13295"], 9000),
    "heart": (["FMA7274"], 12000), "trachea": (["FMA7394"], 2500), "spleen": (["FMA7196"], 3000), "liver": (["FMA7197"], 5000),
    "kidneys": (["FMA7204", "FMA7205"], 3000), "stomach": (["FMA7148"], 3000), "cerebrum": (["FMA61817"], 22000),
    "cerebellum": (["FMA67944"], 4000), "pons": (["FMA67943"], 1500), "medulla": (["FMA62004"], 2000),
    "carotidR": (["FMA3941"], 900), "carotidL": (["FMA4058"], 900), "aorta": (["FMA3736", "FMA3768", "FMA3786", "FMA3784"], 3000),
    "venacava": (["FMA4720", "FMA10951"], 1500), "pulmart": (["FMA66326"], 3000), "ribs": (["FMA7480"], 22000),
    "spine": (["FMA13478"], 14000),
}


def stl(path):
    b = open(path, "rb").read()
    n = struct.unpack("<I", b[80:84])[0]
    a = np.frombuffer(b[84:84 + n * 50], dtype=np.dtype([("n", "<f4", 3), ("v", "<f4", (3, 3)), ("a", "<u2")]))["v"].reshape(-1, 3)
    u, inv = np.unique(a.round(2), axis=0, return_inverse=True)
    return u.astype("f4"), inv.reshape(-1, 3).astype("i4")


header, blobs, offset = {"unit_mm": 0.1, "parts": {}}, [], 0


def add(buf):
    global offset
    buf += b"\0" * (-len(buf) % 4)
    blobs.append(buf)
    at = offset
    offset += len(buf)
    return at


for name, (ids, target) in PARTS.items():
    fs = sorted({f for i in ids for f in files(i)})
    if not fs:
        print("MISSING", name, ids)
        continue
    V, F, base = [], [], 0
    for f in fs:
        v, t = stl(os.path.join(D, "stl", f))
        V.append(v)
        F.append(t + base)
        base += len(v)
    v, t = np.concatenate(V), np.concatenate(F)
    for agg in (5,):
        if len(t) > target * 1.15:
            v, t = fast_simplification.simplify(v, t, 1 - target / len(t), agg=agg)
    if len(t) > target * 2.5:  # open or non-manifold shells resist edge collapse: cluster vertices on a grid instead
        for cell in (3, 4, 5, 6, 8, 10):
            key, inv = np.unique(np.floor(v / cell).astype("i4"), axis=0, return_inverse=True)
            inv = inv.ravel()
            nv = np.zeros((len(key), 3), "f8")
            np.add.at(nv, inv, v)
            nv /= np.bincount(inv)[:, None]
            nt = inv[t]
            nt = nt[(nt[:, 0] != nt[:, 1]) & (nt[:, 1] != nt[:, 2]) & (nt[:, 0] != nt[:, 2])]
            if len(nt) <= target * 1.3:
                break
        v, t = nv.astype("f4"), nt
    # BodyParts3D: +x = body's left, -y = front, +z = up  ->  three.js: x = left, y = up, z = front
    v = np.stack([v[:, 0], v[:, 2], -v[:, 1]], 1)
    q = np.clip(np.round(v * 10), -32767, 32767).astype("<i2")
    idx = t.astype("<u2") if len(v) < 65536 else t.astype("<u4")
    lo, hi = v.min(0), v.max(0)
    header["parts"][name] = {"v": add(q.tobytes()), "nv": len(v), "i": add(idx.tobytes()), "ni": idx.size, "ib": idx.dtype.itemsize,
                             "min": [round(float(x), 1) for x in lo], "max": [round(float(x), 1) for x in hi], "source_files": len(fs)}
    print(f"{name:11s} files {len(fs):3d} tris {len(t):6d} min {lo.round()} max {hi.round()}")

h = json.dumps(header).encode()
h += b" " * (-(len(h) + 4) % 4)
open(OUT, "wb").write(struct.pack("<I", len(h)) + h + b"".join(blobs))
print("wrote", OUT, os.path.getsize(OUT))
