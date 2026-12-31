// Page helpers for the "html" engine (classic script: <script src="/_lfshared/runtime/lf.js"></script>).
// window.LF_DATA = {fps,width,height,frames,timing:{duration,paragraphs,chapters,sentences,words},data} is injected by render.py.
// A page calls LF.page({ready, draw(t, frame)}) and must draw everything from t alone (no timers, no CSS animation, no Math.random).
(function () {
  const D = window.LF_DATA || { fps: 30, width: 1920, height: 1080, frames: 1, timing: { duration: 1, paragraphs: [], words: [], sentences: [] }, data: {} };
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const lerp = (a, b, u) => a + (b - a) * u;
  const ease = (u) => { u = clamp(u); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
  const span = (t, a, b) => clamp((t - a) / Math.max(b - a, 1e-6));
  const rand = (seed) => { const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  // camera keys: [{t, x, y, z, r}] -> interpolated (eased) camera at time t
  function camera(keys, t) {
    if (t <= keys[0].t) return keys[0];
    for (let i = 1; i < keys.length; i++) {
      if (t <= keys[i].t) {
        const a = keys[i - 1], b = keys[i], u = ease(span(t, a.t, b.t));
        return { t, x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u), z: lerp(a.z, b.z, u), r: lerp(a.r || 0, b.r || 0, u) };
      }
    }
    return keys[keys.length - 1];
  }
  // 2.5D: apply the camera to a canvas context for a layer at depth d (1 = focal plane, >1 far, <1 near)
  function layer(ctx, cam, d, draw) {
    const s = cam.z / (cam.z + (d - 1));
    ctx.save();
    ctx.translate(D.width / 2, D.height / 2);
    ctx.rotate((cam.r || 0));
    ctx.scale(s * cam.z, s * cam.z);
    ctx.translate(-D.width / 2 - cam.x, -D.height / 2 - cam.y);
    draw(ctx);
    ctx.restore();
  }
  const at = (list, t) => { let r = -1; for (let i = 0; i < list.length; i++) if (list[i].start <= t) r = i; return r; };
  const loadImage = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error("image failed: " + src)); i.src = src; });
  function page({ ready, draw }) {
    window.LF_PAGE = { ready: Promise.resolve(ready), seek: (f) => draw(f / D.fps, f) };
    if (!window.LF_DATA) window.LF_PAGE.ready.then(() => window.LF_PAGE.seek(0));
  }
  window.LF = { D, clamp, lerp, ease, span, rand, camera, layer, at, loadImage, page };
})();
