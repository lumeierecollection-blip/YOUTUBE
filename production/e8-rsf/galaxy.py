"""A simplified galaxy encounter (restricted N-body: two softened mass centres, stars as massless test particles, a drag term
for the dark-matter friction that makes a merger). It is an illustration, not a prediction. Also the point renderer."""
import math
import numpy as np
M = (1.0, 1.3); SOFT = 0.9
def disc(n, seed, tilt_x, tilt_y, mass, rmax, centre):
    rng = np.random.default_rng(seed); nb = n // 6
    r = np.concatenate([np.abs(rng.normal(0, .42, nb)), np.clip(rng.gamma(2.2, rmax / 5.5, n - nb), .25, rmax)])
    arm = rng.integers(0, 2, n) * math.pi
    ph = np.where(np.arange(n) < nb, rng.uniform(0, 2 * math.pi, n), arm + 1.9 * np.log(r + .3) * 1.6 + rng.normal(0, .34, n))
    p = np.stack([r * np.cos(ph), r * np.sin(ph), rng.normal(0, .07, n) * (1 + 3 * (np.arange(n) < nb))], 1)
    v = np.sqrt(mass * r ** 2 / (r ** 2 + SOFT ** 2) ** 1.5)[:, None] * np.stack([-np.sin(ph), np.cos(ph), np.zeros(n)], 1)
    a, b = math.radians(tilt_x), math.radians(tilt_y)
    Rx = np.array([[1, 0, 0], [0, math.cos(a), -math.sin(a)], [0, math.sin(a), math.cos(a)]]); Ry = np.array([[math.cos(b), 0, math.sin(b)], [0, 1, 0], [-math.sin(b), 0, math.cos(b)]])
    R = Ry @ Rx
    return p @ R.T + centre[0], v @ R.T + centre[1], r

def simulate(side, friction, steps=900, dt=.055, n=(9000, 12000)):
    c = np.array([[-2.6, 0, -5.4], [2.0, 0, 4.2]], float)
    d = c[0] - c[1]; d /= np.linalg.norm(d); perp = np.array([d[2], 0, -d[0]])
    w = .20 * np.array([-d, d]) + side * np.array([perp * M[1], -perp * M[0]]) / sum(M)
    w[0] = -d * .20 * M[1] / sum(M) * 1.6 + perp * side * M[1] / sum(M); w[1] = d * .20 * M[0] / sum(M) * 1.6 - perp * side * M[0] / sum(M)
    P, V, rad, cen = [], [], [], c.copy()
    for k, (nk, tx, ty, rmax) in enumerate(((n[0], 62, 18, 3.0), (n[1], 38, -34, 3.7))):
        p, v, r = disc(nk, 3 + k, tx, ty, M[k], rmax, (c[k], w[k])); P.append(p); V.append(v); rad.append(r)
    P, V = np.concatenate(P), np.concatenate(V); cv = w.copy(); frames = np.empty((steps, len(P), 3), np.float32); C = np.empty((steps, 2, 3))
    for s in range(steps):
        frames[s] = P; C[s] = cen
        for _ in range(2):
            h = dt / 2
            rel = cen[1] - cen[0]; q = (rel @ rel + 2.0) ** 1.5; vr = cv[1] - cv[0]; drag = friction * math.exp(-(rel @ rel) / 9.0)
            cv[0] += h * (M[1] * rel / q + drag * vr * M[1] / sum(M)); cv[1] += h * (-M[0] * rel / q - drag * vr * M[0] / sum(M)); cen = cen + h * cv
            for k in range(2):
                dp = cen[k] - P; q2 = (np.einsum("ij,ij->i", dp, dp) + SOFT ** 2) ** 1.5; V += h * M[k] * dp / q2[:, None]
            P = P + h * V
    return frames, C, np.concatenate(rad), n[0]

COL = (np.array([.55, .72, 1.0]), np.array([1.0, .80, .55]))
def look(pos, tgt, fov, size):
    w, h = size; f = tgt - pos; f /= np.linalg.norm(f); r = np.cross(f, [0, 0, 1.]); r /= np.linalg.norm(r); u = np.cross(r, f); k = (h / 2) / math.tan(math.radians(fov) / 2)
    def proj(p):
        d = p - pos; z = d @ f; return np.stack([w / 2 + k * (d @ r) / z, h / 2 - k * (d @ u) / z, z], -1)
    return proj

def splat(cv2, sim, s, proj, size, gain=1.0):
    """additive points with a soft glow; returns float BGR h x w x 3"""
    frames, C, rad, n0 = sim; w, h = size
    i = int(max(0, min(len(frames) - 2, s))); a = max(0, min(1, s - i)); P = frames[i] * (1 - a) + frames[i + 1] * a
    q = proj(P); x, y, z = q[:, 0], q[:, 1], q[:, 2]; ok = (z > 1) & (x >= 0) & (x < w - 1) & (y >= 0) & (y < h - 1)
    img = np.zeros((h, w, 3), np.float32)
    lum = (.30 + .70 * np.exp(-rad / 1.1)) * gain; warm = np.exp(-rad / .55)[:, None]
    col = np.where(np.arange(len(P))[:, None] < n0, COL[0], COL[1]); col = col * (1 - warm) + np.array([1.0, .93, .80]) * warm
    c = (col[:, ::-1] * lum[:, None]).astype(np.float32)[ok]
    xi, yi = x[ok].astype(int), y[ok].astype(int); fx, fy = (x[ok] - xi)[:, None], (y[ok] - yi)[:, None]
    for dx, dy, wt in ((0, 0, (1 - fx) * (1 - fy)), (1, 0, fx * (1 - fy)), (0, 1, (1 - fx) * fy), (1, 1, fx * fy)):
        np.add.at(img, (yi + dy, xi + dx), c * wt.astype(np.float32))
    core = img * .62
    glow = cv2.GaussianBlur(img, (0, 0), 3) * 1.6 + cv2.GaussianBlur(img, (0, 0), 14) * 2.2
    return 1 - np.exp(-(core + glow) * 1.15)

def sky_texture(cv2, size=1024):
    """the galaxy as the sky would show it if the faint outer disc were bright enough to see: long axis horizontal, 3.2 x 1 degrees"""
    rng = np.random.default_rng(5); n = 260000; r = np.clip(rng.gamma(2.0, .17, n), 0, 1.0)
    ph = rng.integers(0, 2, n) * math.pi + 3.2 * np.log(r + .12) + rng.normal(0, .55, n)
    x, y = r * np.cos(ph), r * np.sin(ph) * .31
    nb = 60000; br = np.abs(rng.normal(0, .075, nb)); bp = rng.uniform(0, 6.283, nb)
    x = np.concatenate([x, br * np.cos(bp)]); y = np.concatenate([y, br * np.sin(bp) * .62])
    img = np.zeros((size, size), np.float32)
    xi = np.clip(((x * .48 + .5) * size).astype(int), 0, size - 1); yi = np.clip(((y * .48 + .5) * size).astype(int), 0, size - 1)
    np.add.at(img, (yi, xi), 1.0)
    img = cv2.GaussianBlur(img, (0, 0), 2.2) * .085 + cv2.GaussianBlur(img, (0, 0), 14) * .10
    yy, xx = np.mgrid[0:size, 0:size]; dx, dy = (xx / size - .5) / .48, (yy / size - .5) / .48
    core = np.exp(-((dx / .13) ** 2 + (dy / .085) ** 2)).astype(np.float32)
    lane = 1 - .45 * np.exp(-((dy - .085 * np.sqrt(np.clip(1 - (dx / .8) ** 2, 0, 1))) / .022) ** 2) * (np.abs(dx) < .75)
    v = np.clip((1 - np.exp(-img * 1.4)) * lane + core * .9, 0, 1)
    warm = np.clip(core * 1.4, 0, 1)[..., None]
    rgb = v[..., None] * (np.array([.74, .82, 1.0]) * (1 - warm) + np.array([1.0, .88, .66]) * warm)
    return np.dstack([rgb, np.ones((size, size))]).astype(np.float32)[::-1]
