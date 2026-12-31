"""CPU 3D engine for the film: perspective camera, additive particle splats, lit textured spheres, image planes in space,
vector lines and type. numpy + OpenCV + Pillow only."""
import math
import os
import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

W, H = 1920, 1080
FPS = 30
HERE = os.path.dirname(os.path.abspath(__file__))
cv2.setNumThreads(1)


def ss(x, a=0.0, b=1.0):
    t = min(1.0, max(0.0, (x - a) / (b - a))) if b != a else float(x >= a)
    return t * t * (3 - 2 * t)


def lerp(a, b, t):
    return a + (b - a) * t


def vec(*a):
    return np.array(a, np.float32)


class Cam:
    def __init__(self, eye, target, fov=50.0, roll=0.0):
        self.eye = np.asarray(eye, np.float32)
        f = np.asarray(target, np.float32) - self.eye
        f = f / np.linalg.norm(f)
        up = vec(0, 1, 0) if abs(f[1]) < 0.999 else vec(0, 0, 1)
        r = np.cross(f, up)
        r = r / np.linalg.norm(r)
        u = np.cross(r, f)
        c, s = math.cos(roll), math.sin(roll)
        self.M = np.stack([r * c + u * s, u * c - r * s, f]).astype(np.float32)
        self.f = W / 2 / math.tan(math.radians(fov) / 2)

    def project(self, p):
        q = (np.asarray(p, np.float32).reshape(-1, 3) - self.eye) @ self.M.T
        z = q[:, 2]
        zz = np.where(z > 1e-3, z, 1e-3)
        return W / 2 + self.f * q[:, 0] / zz, H / 2 - self.f * q[:, 1] / zz, z


def splat(buf, x, y, col):
    """Bilinear additive splat of points (x, y) with per-point rgb `col` into buf (h, w, 3)."""
    h, w = buf.shape[:2]
    ok = (x >= 0) & (x < w - 1.001) & (y >= 0) & (y < h - 1.001)
    if not ok.any():
        return
    x, y, col = x[ok], y[ok], col[ok]
    ix, iy = x.astype(np.int32), y.astype(np.int32)
    fx, fy = x - ix, y - iy
    base = iy * w + ix
    idx = np.concatenate([base, base + 1, base + w, base + w + 1])
    wt = np.concatenate([(1 - fx) * (1 - fy), fx * (1 - fy), (1 - fx) * fy, fx * fy])
    for c in range(3):
        cc = col[:, c]
        buf[..., c] += np.bincount(idx, weights=wt * np.concatenate([cc, cc, cc, cc]), minlength=h * w).reshape(h, w).astype(np.float32)


def stars_shell(n=14000, seed=7, radius=(2500, 9000)):
    rng = np.random.default_rng(seed)
    d = rng.normal(0, 1, (n, 3))
    # a denser band so the sky has structure
    d[: n // 2, 1] *= 0.18
    d /= np.linalg.norm(d, axis=1)[:, None]
    p = (d * rng.uniform(*radius, n)[:, None]).astype(np.float32)
    lum = (rng.pareto(2.2, n) * 0.11 + 0.03).clip(0, 1.6)
    tint = np.array([[0.75, 0.83, 1.0], [1.0, 0.95, 0.88], [1.0, 0.82, 0.65]])[rng.choice(3, n, p=[0.45, 0.4, 0.15])]
    return p, (tint * lum[:, None]).astype(np.float32)


_BAND_AXIS = np.float32([0.32, 0.92, -0.22]) / np.linalg.norm([0.32, 0.92, -0.22])


def _band_tex():
    rng = np.random.default_rng(91)
    t = np.zeros((512, 1024), np.float32)
    for cells, amp in ((8, 0.55), (24, 0.3), (72, 0.15)):
        t += cv2.resize(rng.random((cells // 2 + 1, cells + 1)).astype(np.float32), (1024, 512), interpolation=cv2.INTER_CUBIC) * amp
    return np.clip(t - 0.22, 0, 1) * 0.17


_BAND = _band_tex()


class Frame:
    """One HDR frame: far stars -> glows -> particles -> (tonemap) -> overlays."""

    def __init__(self, cam):
        self.cam = cam
        self.sharp = np.zeros((H, W, 3), np.float32)
        self.soft = np.zeros((H // 4, W // 4, 3), np.float32)

    def sky(self, stars, gain=1.0):
        p, c = stars
        # stars stay at infinity: rotate only
        q = p @ self.cam.M.T
        k = q[:, 2] > 1
        x = W / 2 + self.cam.f * q[k, 0] / q[k, 2]
        y = H / 2 - self.cam.f * q[k, 1] / q[k, 2]
        splat(self.sharp, x, y, c[k] * gain)

    def band(self, gain=1.0):
        h, w = self.soft.shape[:2]
        xx, yy = np.meshgrid((np.arange(w, dtype=np.float32) * 4 - W / 2) / self.cam.f, (H / 2 - np.arange(h, dtype=np.float32) * 4) / self.cam.f)
        d = np.stack([xx, yy, np.ones_like(xx)], -1) @ self.cam.M
        d /= np.linalg.norm(d, axis=-1, keepdims=True)
        n = _BAND_AXIS
        lat = np.arcsin(np.clip(d @ n, -1, 1))
        u = ((np.arctan2(d[..., 2], d[..., 0]) / (2 * math.pi)) % 1.0 * 1023).astype(np.float32)
        v = (np.clip(lat / 1.6 + 0.5, 0, 1) * 511).astype(np.float32)
        tex = cv2.remap(_BAND, u, v, cv2.INTER_LINEAR, borderMode=cv2.BORDER_WRAP)
        lum = tex * (np.exp(-(lat / 0.34) ** 2) * 0.9 + 0.1)
        self.soft += (lum * gain)[..., None] * np.float32([0.60, 0.66, 1.0])

    def particles(self, pos, col, ref, gain=1.0, soft_every=5, soft_gain=1.0, fall=1.2):
        x, y, z = self.cam.project(pos)
        k = z > ref * 0.03
        x, y, z, col = x[k], y[k], z[k], col[k]
        a = np.clip((ref / z) ** fall, 0.02, 3.0).astype(np.float32)[:, None] * gain
        splat(self.sharp, x, y, col * a)
        splat(self.soft, x[::soft_every] / 4, y[::soft_every] / 4, col[::soft_every] * a[::soft_every] * soft_gain * soft_every * 0.22)

    def glow(self, p, radius, color, power=1.0, core=True):
        """A soft round light at world point p with world radius."""
        x, y, z = self.cam.project(p)
        if z[0] <= radius * 0.2:
            return
        r = self.cam.f * radius / z[0] / 4
        cx, cy = x[0] / 4, y[0] / 4
        R = int(min(r * 3, 900)) + 2
        h, w = self.soft.shape[:2]
        x0, x1, y0, y1 = max(0, int(cx) - R), min(w, int(cx) + R), max(0, int(cy) - R), min(h, int(cy) + R)
        if x1 <= x0 or y1 <= y0:
            return
        yy, xx = np.mgrid[y0:y1, x0:x1].astype(np.float32)
        d2 = ((xx - cx) ** 2 + (yy - cy) ** 2) / max(r * r, 0.5)
        g = np.exp(-d2) * 0.8 + (np.exp(-d2 * 12) * 1.5 if core else 0)
        self.soft[y0:y1, x0:x1] += g[..., None] * np.asarray(color, np.float32) * power

    def hdr(self, exposure=1.0):
        soft = cv2.GaussianBlur(self.soft, (0, 0), 2.2)
        wide = cv2.GaussianBlur(cv2.resize(self.soft, (W // 16, H // 16), interpolation=cv2.INTER_AREA), (0, 0), 3)
        out = self.sharp + cv2.resize(soft, (W, H), interpolation=cv2.INTER_LINEAR) + cv2.resize(wide, (W, H), interpolation=cv2.INTER_LINEAR) * 0.7
        small = cv2.resize(self.sharp, (W // 4, H // 4), interpolation=cv2.INTER_AREA)
        out += cv2.resize(cv2.GaussianBlur(small, (0, 0), 3), (W, H), interpolation=cv2.INTER_LINEAR) * 0.9
        out = 1.0 - np.exp(-out * exposure)
        return out


_YY, _XX = np.mgrid[0:H, 0:W].astype(np.float32)
VIGNETTE = (1.0 - 0.33 * (((_XX - W / 2) / (W / 2)) ** 2 + ((_YY - H / 2) / (H / 2)) ** 2) ** 1.3).clip(0.45, 1)[..., None].astype(np.float32)
del _XX, _YY
_GRAIN = np.random.default_rng(3).normal(0, 1.4 / 255, (H + 64, W + 64, 1)).astype(np.float32)
SPACE = np.array([4, 6, 13], np.float32) / 255


def finish(img, n):
    img = img + SPACE * (1 - img)
    img = img * VIGNETTE
    ox, oy = (n * 37) % 64, (n * 53) % 64
    img = img + _GRAIN[oy:oy + H, ox:ox + W]
    img = 0.075 + np.clip(img, 0, 1) * (1 - 0.075)   # deep-space floor: empty sky is dark blue-grey, never pure black
    return (np.clip(img, 0, 1) * 255 + 0.5).astype(np.uint8)


# ---- textured sphere -------------------------------------------------------------------------------
def sphere(img, cam, center, radius, tex, light=None, spin=0.0, emissive=False, atmo=None):
    x, y, z = cam.project(center)
    if z[0] <= radius:
        return
    R = cam.f * radius / math.sqrt(z[0] ** 2 - radius ** 2)
    cx, cy = float(x[0]), float(y[0])
    x0, x1, y0, y1 = max(0, int(cx - R * 1.9)), min(W, int(cx + R * 1.9) + 1), max(0, int(cy - R * 1.9)), min(H, int(cy + R * 1.9) + 1)
    if x1 <= x0 or y1 <= y0:
        return
    yy, xx = np.mgrid[y0:y1, x0:x1].astype(np.float32)
    nx, ny = (xx - cx) / R, (cy - yy) / R
    rr = nx * nx + ny * ny
    nz = np.sqrt(np.clip(1 - rr, 0, 1))
    view = np.stack([nx, ny, -nz], -1)          # camera space normal
    world = view @ cam.M                          # M rows are camera axes
    lat = np.arcsin(np.clip(world[..., 1], -1, 1))
    lon = spin - np.arctan2(world[..., 2], world[..., 0])
    th, tw = tex.shape[:2]
    u = ((lon / (2 * math.pi)) % 1.0 * (tw - 1)).astype(np.float32)
    v = ((0.5 - lat / math.pi) * (th - 1)).astype(np.float32)
    col = cv2.remap(tex, u, v, cv2.INTER_LINEAR, borderMode=cv2.BORDER_WRAP).astype(np.float32) / 255.0
    if not emissive:
        L = np.asarray(light, np.float32)
        L = L / np.linalg.norm(L)
        lam = np.clip(world @ L, 0, 1)
        col = col * (0.035 + 1.15 * lam[..., None])
    else:
        col = col * (0.55 + 0.75 * nz[..., None])
    edge = np.clip((1 - np.sqrt(rr)) * R / 1.5, 0, 1)[..., None]
    roi = img[y0:y1, x0:x1]
    roi[:] = roi * (1 - edge) + np.clip(col, 0, 1) * edge
    if atmo is not None:
        d = np.sqrt(rr)
        halo = np.exp(-np.clip(d - 1, 0, None) / (0.09 if not emissive else 0.16)) * (d > 0.985)
        roi += (halo[..., None] * np.asarray(atmo, np.float32) * 0.75).astype(np.float32)


# ---- image plane in space ---------------------------------------------------------------------------
def card(img, cam, pic, center, width, yaw=0.0, pitch=0.0, alpha=1.0, border=True):
    """Draw picture `pic` (uint8 rgb) on a plane of world width `width` centred at `center`."""
    h, w = pic.shape[:2]
    hw, hh = width / 2, width * h / w / 2
    cy_, sy_, cp, sp = math.cos(yaw), math.sin(yaw), math.cos(pitch), math.sin(pitch)
    right = vec(-cy_, 0, -sy_)
    up = vec(sy_ * sp, cp, -cy_ * sp)
    c = np.asarray(center, np.float32)
    corners = np.stack([c - right * hw + up * hh, c + right * hw + up * hh, c + right * hw - up * hh, c - right * hw - up * hh])
    x, y, z = cam.project(corners)
    if (z <= 0.1).any():
        return None
    dst = np.stack([x, y], 1).astype(np.float32)
    src = np.array([[0, 0], [w, 0], [w, h], [0, h]], np.float32)
    bw = max(1.0, (x.max() - x.min()))
    if bw < w * 0.6:    # pre-filter so a large photo does not alias when small
        s = max(bw / w * 1.4, 0.05)
        pic = cv2.resize(pic, None, fx=s, fy=s, interpolation=cv2.INTER_AREA)
        src *= s
    Hm = cv2.getPerspectiveTransform(src, dst)
    x0, y0 = max(0, int(x.min()) - 40), max(0, int(y.min()) - 40)
    x1, y1 = min(W, int(x.max()) + 40), min(H, int(y.max()) + 40)
    if x1 - x0 < 2 or y1 - y0 < 2:
        return None
    T = np.array([[1, 0, -x0], [0, 1, -y0], [0, 0, 1]], np.float64)
    warped = cv2.warpPerspective(pic, T @ Hm, (x1 - x0, y1 - y0), flags=cv2.INTER_LINEAR)
    mask = cv2.warpPerspective(np.full(pic.shape[:2], 255, np.uint8), T @ Hm, (x1 - x0, y1 - y0), flags=cv2.INTER_LINEAR)
    m = (mask.astype(np.float32) / 255.0 * alpha)[..., None]
    shadow = cv2.GaussianBlur(mask.astype(np.float32) / 255.0, (0, 0), 14)[..., None] * 0.55 * alpha
    roi = img[y0:y1, x0:x1]
    roi *= 1 - shadow
    roi[:] = roi * (1 - m) + warped.astype(np.float32) / 255.0 * m
    if border:
        lay = np.zeros(roi.shape[:2], np.uint8)
        cv2.polylines(lay, [(dst - [x0, y0]).astype(np.int32)], True, 255, 2, cv2.LINE_AA)
        a = (lay.astype(np.float32) / 255.0 * 0.55 * alpha)[..., None]
        roi[:] = roi * (1 - a) + a * np.float32([0.95, 0.94, 0.9])
    return dst


# ---- vector lines ----------------------------------------------------------------------------------
def rgb(h):
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


TEXT, DIM, AMBER, CYAN, CORAL, VIOLET = "#f4f1e8", "#aab1c2", "#ffc24d", "#7fd6ff", "#ff7a6b", "#c9a6ff"
STATUS = {"obs": ("OBSERVED", CYAN), "model": ("SCIENTIFIC MODEL", AMBER), "hypo": ("HYPOTHETICAL", CORAL),
          "art": ("ARTISTIC INTERPRETATION", VIOLET), "diag": ("DIAGRAM", DIM)}


class Draw:
    """Antialiased overlay on the tone-mapped frame: lines, dots and Pillow text, composited at the end."""

    def __init__(self):
        self.im = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        self.d = ImageDraw.Draw(self.im)
        self.lines = []
        self.bg = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        self.bgd = ImageDraw.Draw(self.bg)

    def line(self, pts, color, width=2, alpha=1.0, glow=True):
        pts = np.asarray(pts, np.float32)
        if len(pts) > 1 and alpha > 0.01:
            self.lines.append((pts, color, width, alpha, glow))

    def line3(self, cam, pts, color, width=2, alpha=1.0, glow=True):
        x, y, z = cam.project(pts)
        ok = z > 0.1
        run = []
        for i in range(len(x)):
            if ok[i] and abs(x[i]) < 9000 and abs(y[i]) < 9000:
                run.append((x[i], y[i]))
            else:
                self.line(run, color, width, alpha, glow)
                run = []
        self.line(run, color, width, alpha, glow)

    def arrow(self, a, b, color, width=5, alpha=1.0, grow=1.0):
        a, b = np.float32(a), np.float32(b)
        b = a + (b - a) * grow
        v = b - a
        L = float(np.linalg.norm(v))
        if L < 2:
            return
        v /= L
        n = np.float32([-v[1], v[0]])
        head = min(26.0, L * 0.5)
        self.line([a, b - v * head * 0.5], color, width, alpha)
        self.d.polygon([tuple(b), tuple(b - v * head + n * head * 0.55), tuple(b - v * head - n * head * 0.55)], fill=rgb(color) + (int(255 * alpha),))

    def dot(self, p, r, color, alpha=1.0, outline=None):
        if alpha <= 0.01:
            return
        x, y = float(p[0]), float(p[1])
        if not (-200 < x < W + 200 and -200 < y < H + 200):
            return
        self.d.ellipse([x - r, y - r, x + r, y + r], fill=None if outline else rgb(color) + (int(255 * alpha),),
                       outline=rgb(color) + (int(255 * alpha),) if outline else None, width=outline or 0)

    def panel(self, box, color, alpha=1.0, radius=10):
        if alpha > 0.01:
            self.bgd.rounded_rectangle(box, radius=radius, fill=rgb(color) + (int(255 * alpha),))

    def rect(self, box, color, alpha=1.0, radius=10, outline=None):
        if alpha <= 0.01:
            return
        c = rgb(color) + (int(255 * alpha),)
        self.d.rounded_rectangle(box, radius=radius, fill=None if outline else c, outline=c if outline else None, width=outline or 0)

    def text(self, xy, s, size, color=TEXT, alpha=1.0, font="SG7", anchor="la", track=0, shadow=True):
        if alpha <= 0.01 or not s:
            return
        f = fnt(font, size)
        x, y = float(xy[0]), float(xy[1])
        if track:
            total = sum(f.getlength(ch) + track for ch in s) - track
            if anchor[0] == "m":
                x -= total / 2
            elif anchor[0] == "r":
                x -= total
            for ch in s:
                self.text((x, y), ch, size, color, alpha, font, "l" + anchor[1], 0, shadow)
                x += f.getlength(ch) + track
            return
        if shadow:
            self.d.text((x + 2, y + 3), s, font=f, fill=(0, 0, 0, int(170 * alpha)), anchor=anchor)
        self.d.text((x, y), s, font=f, fill=rgb(color) + (int(255 * alpha),), anchor=anchor)

    def composite(self, img):
        box = self.bg.getbbox()
        if box:
            x0, y0, x1, y1 = box
            s = np.asarray(self.bg)[y0:y1, x0:x1].astype(np.float32) / 255.0
            img[y0:y1, x0:x1] = img[y0:y1, x0:x1] * (1 - s[..., 3:]) + s[..., :3] * s[..., 3:]
        if self.lines:
            lay = np.zeros((H, W, 3), np.float32)
            a = np.zeros((H, W), np.float32)
            glow = np.zeros((H, W, 3), np.float32)
            for pts, color, width, alpha, g in self.lines:
                pad = width + 4
                x0, y0 = (np.floor(pts.min(0)) - pad).astype(int)
                x1, y1 = (np.ceil(pts.max(0)) + pad).astype(int)
                x0, y0, x1, y1 = max(0, x0), max(0, y0), min(W, x1), min(H, y1)
                if x1 <= x0 or y1 <= y0:
                    continue
                m = np.zeros((y1 - y0, x1 - x0), np.uint8)
                cv2.polylines(m, [((pts - [x0, y0]) * 8).astype(np.int32)], False, 255, int(width), cv2.LINE_AA, 3)
                m = m.astype(np.float32) / 255.0 * alpha
                c = np.float32(rgb(color)) / 255.0
                lay[y0:y1, x0:x1] = lay[y0:y1, x0:x1] * (1 - m[..., None]) + c * m[..., None]
                a[y0:y1, x0:x1] = a[y0:y1, x0:x1] * (1 - m) + m
                if g:
                    glow[y0:y1, x0:x1] += c * m[..., None]
            small = cv2.GaussianBlur(cv2.resize(glow, (W // 4, H // 4), interpolation=cv2.INTER_AREA), (0, 0), 3)
            img = img + cv2.resize(small, (W, H)) * 0.9
            img = img * (1 - a[..., None]) + lay
        o = np.asarray(self.im)
        box = self.im.getbbox()
        if box:
            x0, y0, x1, y1 = box
            s = o[y0:y1, x0:x1].astype(np.float32) / 255.0
            al = s[..., 3:]
            img[y0:y1, x0:x1] = img[y0:y1, x0:x1] * (1 - al) + s[..., :3] * al
        return img


_FONTS = {}


def fnt(name, size):
    k = (name, int(size))
    if k not in _FONTS:
        _FONTS[k] = ImageFont.truetype(os.path.join(os.environ.get("FONT_DIR", os.path.join(HERE, "..", "e8-rsf", "fonts")), name + ".ttf"), int(size))
    return _FONTS[k]
