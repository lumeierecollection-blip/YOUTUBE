"""Simplified galaxy-encounter model made for this film (NOT the simulations of any cited study).
Two Hernquist mass distributions orbit each other with a Chandrasekhar-style friction term; disk stars are massless test
particles (the Toomre & Toomre 1972 idea). Units: kpc, Gyr, solar masses. 1 km/s = 1.0227 kpc/Gyr."""
import math
import numpy as np

G = 4.498e-6
KMS = 1.0227
M1, M2 = 1.3e12, 1.7e12          # Milky Way, Andromeda (round model values)
A_STAR, A_ORBIT, A_HALO = 20.0, 30.0, 70.0
DT = 0.002                        # Gyr
SNAP = 0.02                       # Gyr between stored frames
# transverse speed (km/s) and friction strength, tuned so the toy orbit resembles the published cases: "head" first pass near
# 3.9 Gyr at about 30 kpc; "wide" first pass near 150 kpc and merger near 7.5 Gyr; "miss" uses the DR4 central 181 km/s.
SCEN = {"head": dict(vt=28.0, lnl=0.45), "wide": dict(vt=75.0, lnl=1.4), "miss": dict(vt=181.0, lnl=1.4)}


def _rho(m, r):
    return m * A_HALO / (2 * math.pi * max(r, 5.0) * (r + A_HALO) ** 3)


def orbit(vt, lnl, t_end=10.0, vr=110.0, d0=761.0):
    """Relative orbit of M31 about the Milky Way, then split about the common centre of mass. Returns (t, c1, c2)."""
    r = np.array([d0, 0.0, 0.0])
    v = np.array([-vr * KMS, 0.0, vt * KMS])

    def acc(r, v):
        d = float(np.linalg.norm(r))
        a = -G * (M1 + M2) * r / (max(d, 1e-6) * (d + A_ORBIT) ** 2)
        s = float(np.linalg.norm(v)) + 1e-9
        x = s / (math.sqrt(2) * 150 * KMS)
        f = math.erf(x) - 2 * x / math.sqrt(math.pi) * math.exp(-x * x)
        k = 4 * math.pi * G * G * lnl * (M2 * _rho(M1, d) + M1 * _rho(M2, d)) * f / max(s, 90.0) ** 3
        return a - k * v

    n = int(round(t_end / DT))
    R = np.zeros((n + 1, 3))
    R[0] = r
    a = acc(r, v)
    for i in range(1, n + 1):
        v = v + 0.5 * DT * a
        r = r + DT * v
        a = acc(r, v)
        v = v + 0.5 * DT * a
        R[i] = r
    t = np.arange(n + 1) * DT
    f1, f2 = M2 / (M1 + M2), M1 / (M1 + M2)
    return t, -R * f1, R * f2


def disk(n, seed, scale=4.5, rmax=18.0, incl=0.0, node=0.0, spin=1.0):
    """Initial disk: exponential radius with two loose spiral arms, circular velocities. Local frame -> tilted."""
    rng = np.random.default_rng(seed)
    r = np.clip(rng.gamma(2.0, scale * 0.8, n) + 1.0, 1.5, rmax)
    arm = rng.integers(0, 2, n) * math.pi + 2.4 * np.log(r)
    th = np.where(rng.random(n) < 0.65, arm + rng.normal(0, 0.35, n), rng.random(n) * 2 * math.pi)
    p = np.stack([r * np.cos(th), rng.normal(0, 0.25, n), r * np.sin(th)], 1)
    vc = np.sqrt(G * M1 * r / (r + A_STAR) ** 2) if spin else 0
    v = np.stack([-np.sin(th) * vc * spin, np.zeros(n), np.cos(th) * vc * spin], 1)
    ci, si, cn, sn = math.cos(incl), math.sin(incl), math.cos(node), math.sin(node)
    Rx = np.array([[1, 0, 0], [0, ci, -si], [0, si, ci]])
    Ry = np.array([[cn, 0, sn], [0, 1, 0], [-sn, 0, cn]])
    M = Ry @ Rx
    return (p @ M.T).astype(np.float32), (v @ M.T).astype(np.float32), r


def run(name, n_per=45000, t_end=10.0, verbose=False):
    cfg = SCEN[name]
    t, c1, c2 = orbit(cfg["vt"], cfg["lnl"], t_end)
    p1, v1, r1 = disk(n_per, 1, incl=0.15, spin=1.0)
    p2, v2, r2 = disk(int(n_per * 1.25), 2, scale=5.5, rmax=23.0, incl=1.05, node=0.7, spin=-1.0)
    dv1 = np.gradient(c1, DT, axis=0)
    dv2 = np.gradient(c2, DT, axis=0)
    p = np.concatenate([p1 + c1[0].astype(np.float32), p2 + c2[0].astype(np.float32)])
    v = np.concatenate([v1 + dv1[0].astype(np.float32), v2 + dv2[0].astype(np.float32)])
    n1 = len(p1)

    def accel(p, i):
        out = 0
        for c, m in ((c1[i], M1), (c2[i], M2)):
            d = p - c.astype(np.float32)
            r = np.sqrt(np.einsum("ij,ij->i", d, d)) + 0.5
            out = out - d * (np.float32(G * m) / (r * (r + A_STAR) ** 2))[:, None]
        return out

    every = int(round(SNAP / DT))
    n = len(t) - 1
    S = np.zeros((n // every + 1, len(p), 3), np.float32)
    S[0] = p
    a = accel(p, 0)
    h = np.float32(DT)
    for i in range(1, n + 1):
        v += 0.5 * h * a
        p += h * v
        a = accel(p, i)
        v += 0.5 * h * a
        if i % every == 0:
            S[i // every] = p
    sep = np.linalg.norm(c2 - c1, axis=1)
    return dict(name=name, snaps=S, c1=c1[::every].astype(np.float32), c2=c2[::every].astype(np.float32),
                n1=n1, sep=sep[::every], r=np.concatenate([r1, r2]).astype(np.float32))


def summary(name):
    """First pericentre and merger time of the toy orbit, for the log and the production report."""
    cfg = SCEN[name]
    t, c1, c2 = orbit(cfg["vt"], cfg["lnl"], 14.0)
    d = np.linalg.norm(c2 - c1, axis=1)
    mins = [i for i in range(1, len(d) - 1) if d[i] < d[i - 1] and d[i] <= d[i + 1]]
    merged = next((t[i] for i in range(len(d)) if d[i:].max() < 40), None)
    return dict(scenario=name, vt_kms=cfg["vt"], first_pass_gyr=round(float(t[mins[0]]), 2) if mins else None,
                first_pass_kpc=round(float(d[mins[0]]), 1) if mins else None,
                merged_gyr=None if merged is None else round(float(merged), 2), sep_at_10_gyr_kpc=round(float(d[int(10 / DT)]), 0))


if __name__ == "__main__":
    import json
    print(json.dumps([summary(k) for k in SCEN], indent=1))
