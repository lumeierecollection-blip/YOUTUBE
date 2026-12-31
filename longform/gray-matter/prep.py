#!/usr/bin/env python3
"""Runner-side asset preparation: BodyParts3D STL -> anatomy.npz (cm, decimated, normals), fonts (woff2 -> ttf), music (CC BY 4.0).
usage: prep.py <build-dir> [--no-music]
BodyParts3D (c) The Database Center for Life Science, CC BY 4.0. Fonts DM Sans / JetBrains Mono (OFL).
Music: Kevin MacLeod (incompetech.com), CC BY 4.0."""
import io, json, os, pathlib, struct, sys, tarfile, urllib.request, zipfile

import numpy as np

REPO = pathlib.Path(__file__).resolve().parents[2]
B = pathlib.Path(sys.argv[1]).resolve()
B.mkdir(parents=True, exist_ok=True)

TARBALL = "https://codeload.github.com/Kevin-Mattheus-Moerman/BodyParts3D/tar.gz/refs/heads/main"
MUSIC = {"deliberate": "Deliberate%20Thought", "mystery": "Comfortable%20Mystery", "echoes": "Echoes%20of%20Time%20v2"}


def ids(*a):
    return ["FMA%s" % i if not str(i).startswith("BP") else i for i in a]


# group -> (files, triangle budget for the whole group)
GROUPS = {
    "skin": (ids(7163), 130000),
    "ribs": (ids(7857, 7882, 7909, 7957, 8066, 8175, 8229, 8283, 8364, 8445, 8531, 8533,
                 7987, 8012, 8039, 8148, 8093, 8202, 8256, 8310, 8391, 8472, 8532, 8534), 90000),
    "cartilage": (ids("BP24", "BP28", 7875, 7886, 7913, 7976, 8005, 8031, 8058, 8070, 8112, 8167, 8194, 8221, 8248, 8275), 20000),
    "sternum": (ids(7487), 5000),
    "clavicle": (ids(13322, 13323), 5000),
    "spine": (ids(12519, 12520, 12521, 12522, 12523, 12524, 12525, 9165, 9187, 9209, 9248, 9922, 9945, 9968, 9991,
                  10014, 10037, 10059, 10081, 13072, 13073, 13074, 13075, 13076), 70000),
    "skull": (ids(52734, 52735, 52788, 52789, 52738, 52739, 52748), 40000),
    "intercostal": (ids(9756), 70000),
    "diaphragm": (ids(13295), 60000),
    "lung_r": (ids(7333, 7337, 7383), 50000),
    "lung_l": (ids(7370, 7371), 35000),
    "airway": (ids(7394, 7409), 40000),
    "larynx": (ids(55099), 4000),
    "heart": (ids(7274), 50000),
    "aorta": (ids(3736, 3768, 3784), 20000),
    "pulm": (ids(66326, 66643), 30000),
    "carotid_r": (ids(3941), 4000),
    "carotid_l": (ids(4058), 4000),
    "spleen": (ids(7196), 10000),
    "medulla": (ids(62004), 16000),
    "pons": (ids(67943), 12000),
    "midbrain": (["FMA61993nsn"], 8000),
    "cerebellum": (ids(67944), 30000),
    "thalamus": (ids(258714, 258716), 8000),
    "insula": (ids(72977, 72978), 20000),
    "cortex": (ids(*[x for n in (72653, 72655, 72661, 72665, 72667, 72669, 72685, 72687, 72689, 72701, 72705, 72717, 72800, 72804, 72975) for x in (n, n + 1)]), 160000),
}


def fetch(url):
    req = urllib.request.Request(url, headers={"User-Agent": "longform-prep/1.0"})
    for k in range(4):
        try:
            return urllib.request.urlopen(req, timeout=600).read()
        except Exception as e:  # noqa: BLE001
            if k == 3:
                raise
            print("retry", url, e)


def stl(b):
    n = struct.unpack("<I", b[80:84])[0]
    a = np.frombuffer(b[84:84 + n * 50], dtype=np.dtype([("n", "<f4", 3), ("v", "<f4", (3, 3)), ("a", "<u2")]))["v"].reshape(-1, 3)
    u, inv = np.unique(a.round(3), axis=0, return_inverse=True)
    return u.astype("f8"), inv.reshape(-1, 3)


def anatomy():
    import fast_simplification
    want = {f for fs, _ in GROUPS.values() for f in fs}
    print("downloading BodyParts3D")
    files = {}
    with tarfile.open(fileobj=io.BytesIO(fetch(TARBALL)), mode="r:gz") as tar:
        for m in tar:
            stem = m.name.rsplit("/", 1)[-1]
            if stem.endswith(".stl") and stem[:-4] in want:
                files[stem[:-4]] = tar.extractfile(m).read()
    missing = sorted(want - set(files))
    print("files", len(files), "missing", missing)
    out, used = {}, {}
    # origin: midline, a point between the lungs (cm). BodyParts3D is mm, z up, front = -y, left = +x.
    lungs = np.concatenate([stl(files[f])[0] for f in GROUPS["lung_r"][0] + GROUPS["lung_l"][0]])
    O = (lungs.min(0) + lungs.max(0)) / 2
    for g, (fs, budget) in GROUPS.items():
        meshes = [stl(files[f]) for f in fs if f in files]
        if not meshes:
            raise SystemExit(f"group {g} has no mesh")
        total = sum(len(t) for _, t in meshes)
        V, F, P, n0 = [], [], [], 0
        for i, (v, t) in enumerate(meshes):
            v = (v - O) / 10.0
            share = max(300, int(budget * len(t) / total))
            if len(t) > share:
                v, t = fast_simplification.simplify(v.astype("f4"), t.astype("i4"), 1 - share / len(t))
                v = v.astype("f8")
            V.append(v); F.append(t + n0); P.append(np.full(len(v), i)); n0 += len(v)
        v, t = np.concatenate(V), np.concatenate(F)
        fn = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]])
        nr = np.zeros_like(v)
        for k in range(3):
            np.add.at(nr, t[:, k], fn)
        nr /= np.linalg.norm(nr, axis=1, keepdims=True) + 1e-12
        out[g + "_v"] = v.astype("f4"); out[g + "_n"] = nr.astype("f4"); out[g + "_f"] = t.astype("i4")
        out[g + "_p"] = np.concatenate(P).astype("i2")
        used[g] = [f for f in fs if f in files]
        print(g, len(v), len(t), v.min(0).round(1), v.max(0).round(1))
    with zipfile.ZipFile(B / "anatomy.npz", "w", zipfile.ZIP_DEFLATED) as z:    # fixed dates: same bytes on every run (chunk cache key)
        for k, a in out.items():
            with z.open(zipfile.ZipInfo(k + ".npy", date_time=(1980, 1, 1, 0, 0, 0)), "w") as fh:
                np.lib.format.write_array(fh, a)
    (B / "anatomy-manifest.json").write_text(json.dumps({"source": TARBALL, "licence": "CC BY 4.0", "origin_mm": O.tolist(), "groups": used, "missing": missing}, indent=1))


def fonts():
    from fontTools.ttLib import TTFont
    d = B / "fonts"
    d.mkdir(exist_ok=True)
    for n in ("DMSans-700", "DMSans-400", "JetBrainsMono-700"):
        f = TTFont(str(REPO / "src/skills/remotion-render/public/fonts" / f"{n}.woff2"), recalcTimestamp=False)
        f.flavor = None
        f.save(str(d / f"{n}.ttf"))
    for n in ("DejaVuSans", "DejaVuSans-Bold"):    # fallback for subscripts and arrows the brand fonts lack
        (d / f"{n}.ttf").write_bytes(pathlib.Path(f"/usr/share/fonts/truetype/dejavu/{n}.ttf").read_bytes())


def music():
    for name, slug in MUSIC.items():
        data = fetch(f"https://incompetech.com/music/royalty-free/mp3-royaltyfree/{slug}.mp3")
        (B / f"music_{name}.mp3").write_bytes(data)
        print("music", name, len(data))


if __name__ == "__main__":
    anatomy()
    fonts()
    if "--no-music" not in sys.argv:
        music()
