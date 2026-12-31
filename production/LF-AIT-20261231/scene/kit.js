// Drawing kit: paper/ink editorial boards, framed photo prints, source-document pages, charts, quotes and the money map.
// Everything is a function of time; nothing uses timers or Math.random.
(function () {
  const C = { ink: '#14161a', ink2: '#1d2026', paper: '#efebe2', card: '#fbf9f4', mute: '#6d675c', line: '#cfc8ba',
    green: '#1f7a55', green2: '#57c08d', amber: '#b86e12', amber2: '#f0a43c', red: '#b23a2e', blue: '#2c5c8a', hi: 'rgba(255,214,64,.55)' };
  const { clamp, lerp, ease, span } = LF;
  const M = { img: {}, docs: {} };
  let ctx;
  const out = (u) => 1 - Math.pow(1 - clamp(u), 3);
  const pop = (t, a, d = 0.6) => out(span(t, a, a + d));

  const serif = (s, w = 600, it) => `${it ? 'italic ' : ''}${w} ${s}px ${it ? 'SerifI' : 'Serif'}, serif`;
  const sans = (s, w = 500) => `${w} ${s}px Sans, sans-serif`;

  function wrap(text, font, width) {
    ctx.font = font;
    const lines = [];
    let cur = '';
    for (const w of String(text).split(' ')) {
      const tryl = cur ? cur + ' ' + w : w;
      if (ctx.measureText(tryl).width > width && cur) { lines.push(cur); cur = w; } else cur = tryl;
    }
    if (cur) lines.push(cur);
    return lines;
  }
  function text(str, x, y, o = {}) {
    ctx.save();
    ctx.globalAlpha *= o.a === undefined ? 1 : o.a;
    ctx.font = o.font || sans(32);
    ctx.fillStyle = o.color || C.ink;
    ctx.textAlign = o.align || 'left';
    ctx.textBaseline = 'alphabetic';
    if (o.spacing) ctx.letterSpacing = o.spacing + 'px';
    const lines = o.width ? wrap(str, ctx.font, o.width) : [str];
    const lh = o.lh || parseInt(ctx.font.match(/(\d+)px/)[1], 10) * 1.22;
    lines.forEach((l, i) => ctx.fillText(l, x, y + i * lh));
    ctx.restore();
    return lines.length * lh;
  }
  function rrect(x, y, w, h, r, fill, stroke, lw = 2) {
    ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
  }
  function shadow(fn, blur = 40, dy = 18, a = 0.28) {
    ctx.save(); ctx.shadowColor = `rgba(0,0,0,${a})`; ctx.shadowBlur = blur; ctx.shadowOffsetY = dy; fn(); ctx.restore();
  }

  // ---- camera: a slow, always moving push and drift; depth < 1 moves more (nearer), > 1 less (farther) ----
  function camAt(shot, t) {
    const u = span(t, shot.t0 - 0.5, shot.t1 + 0.5);
    const k = shot.cam || [{ x: -36, y: 12, z: 1.0 }, { x: 36, y: -12, z: 1.08 }];
    const e = lerp(u, ease(u), 0.35);
    return { x: lerp(k[0].x, k[1].x, e), y: lerp(k[0].y, k[1].y, e), z: lerp(k[0].z, k[1].z, e) };
  }
  function layer(cam, depth, fn) {
    ctx.save();
    const z = 1 + (cam.z - 1) / depth;
    ctx.translate(960, 540); ctx.scale(z, z); ctx.translate(-960 - cam.x / depth, -540 - cam.y / depth);
    fn(); ctx.restore();
  }

  // ---- backgrounds ----
  function bg(dark, cam) {
    ctx.fillStyle = dark ? C.ink : C.paper; ctx.fillRect(0, 0, 1920, 1080);
    layer(cam, 2.4, () => {
      ctx.strokeStyle = dark ? 'rgba(255,255,255,.075)' : 'rgba(30,25,15,.09)';
      ctx.lineWidth = 2;
      for (let x = -240; x <= 2160; x += 120) { ctx.beginPath(); ctx.moveTo(x, -200); ctx.lineTo(x, 1280); ctx.stroke(); }
      for (let y = -120; y <= 1200; y += 120) { ctx.beginPath(); ctx.moveTo(-300, y); ctx.lineTo(2220, y); ctx.stroke(); }
    });
  }

  // ---- photograph as a framed print inside a layout (the camera moves through the layout, not into the photo) ----
  function print(key, x, y, w, h, o = {}) {
    const im = M.img[key];
    ctx.save();
    ctx.translate(x + w / 2, y + h / 2); ctx.rotate((o.rot || 0) * Math.PI / 180); ctx.translate(-w / 2, -h / 2);
    shadow(() => rrect(-14, -14, w + 28, h + (o.cap ? 78 : 28), 4, C.card));
    if (im) {
      const s = Math.max(w / im.width, h / im.height);
      const sw = w / s, sh = h / s;
      const fx = o.fx === undefined ? 0.5 : o.fx, fy = o.fy === undefined ? 0.35 : o.fy;
      ctx.drawImage(im, (im.width - sw) * fx, (im.height - sh) * fy, sw, sh, 0, 0, w, h);
    } else rrect(0, 0, w, h, 2, '#b9b2a4');
    if (o.cap) {
      text(o.cap, 4, h + 34, { font: sans(23, 600), color: C.ink });
      const m = M.meta && M.meta[key];
      if (m) text(`Photo: ${m.creator.slice(0, 46)} · ${m.licence} · Wikimedia Commons`, 4, h + 58, { font: sans(15, 500), color: C.mute });
    }
    ctx.restore();
  }

  function tag(label, x, y, color = C.ink, a = 1) {
    ctx.save(); ctx.globalAlpha *= a; ctx.font = sans(22, 700); ctx.letterSpacing = '2px';
    const w = ctx.measureText(label).width + 32;
    rrect(x, y, w, 42, 4, color); ctx.fillStyle = '#fff'; ctx.textBaseline = 'middle'; ctx.fillText(label, x + 16, y + 22);
    ctx.restore();
    return w;
  }
  function source(label, dark) {
    ctx.save(); ctx.font = sans(21, 500);
    const w = ctx.measureText('Source: ' + label).width + 40;
    rrect(1920 - w - 40, 1012, w, 42, 4, dark ? 'rgba(0,0,0,.72)' : 'rgba(251,249,244,.94)');
    ctx.fillStyle = dark ? '#e8e3d8' : C.ink; ctx.textBaseline = 'middle'; ctx.fillText('Source: ' + label, 1920 - w - 20, 1034);
    ctx.restore();
  }

  // ---- a captured source page lying on the desk; the camera travels to the quoted line, which is then highlighted ----
  function docPage(key, t, shot, o = {}) {
    const d = M.docs[key], im = M.img['doc_' + key];
    const u = span(t, shot.t0 - 0.4, shot.t1);
    if (!d || !im) return false;
    const rects = Object.values(d.rects).flat();
    const pw = o.pw || 1220, s = pw / im.width;
    let fx = im.width / 2, fy = Math.min(im.height / 2, 500 / s);
    if (rects.length) {
      const first = o.needle !== undefined ? (Object.values(d.rects)[o.needle] || rects) : rects;
      fx = first.reduce((a, r) => a + r[0] + r[2] / 2, 0) / first.length;
      fy = first.reduce((a, r) => a + r[1] + r[3] / 2, 0) / first.length;
    }
    const e = ease(span(u, 0.02, 0.55));
    const z = lerp(0.94, o.zoom || 1.42, e) + 0.1 * u;
    const startY = Math.max(fy * s - 160, 520);
    const cy = lerp(startY, fy * s, e) + 14 * u, cx = lerp(pw / 2, pw / 2 + (fx * s - pw / 2) * (o.follow === undefined ? 0.8 : o.follow), e) - 30 * (1 - u);
    const tx = o.left ? 1250 : 960;
    ctx.save();
    ctx.translate(tx, 540); ctx.rotate(lerp(-1.1, -0.2, u) * Math.PI / 180); ctx.scale(z, z); ctx.translate(-cx, -cy);
    shadow(() => rrect(0, 0, pw, im.height * s, 2, '#fff'), 60, 26, 0.5);
    ctx.drawImage(im, 0, 0, pw, im.height * s);
    const hu = span(t, o.hiAt || shot.t0 + 1.0, (o.hiAt || shot.t0 + 1.0) + 1.6);
    let total = rects.reduce((a, r) => a + r[2], 0) * hu;
    ctx.globalCompositeOperation = 'multiply';
    for (const r of rects) {
      const w = clamp(total, 0, r[2]); total -= r[2];
      if (w > 0) { ctx.fillStyle = 'rgba(255,212,40,.62)'; ctx.fillRect(r[0] * s - 3, r[1] * s - 2, w * s + 6, r[3] * s + 4); }
    }
    ctx.restore();
    return true;
  }

  // ---- charts ----
  function bars(o, t, shot) {
    const { x, y, w, h, items } = o;
    const max = o.max || Math.max(...items.map((i) => Math.abs(i.v)));
    const gap = 70, bw = Math.min(280, (w - gap * (items.length - 1)) / items.length);
    const tot = bw * items.length + gap * (items.length - 1), x0 = x + (w - tot) / 2;
    ctx.fillStyle = C.ink; ctx.fillRect(x, y + h, w, 3);
    items.forEach((it, i) => {
      const u = out(span(t, shot.t0 + 0.3 + i * 0.7, shot.t0 + 2.0 + i * 0.7));
      const bh = Math.max(4, (Math.abs(it.v) / max) * h * u);
      const bx = x0 + i * (bw + gap);
      shadow(() => rrect(bx, y + h - bh, bw, bh, 3, it.color || C.green), 18, 8, 0.18);
      const val = (it.v < 0 ? '−' : '') + (it.pre || '') + (Math.abs(it.v) * u).toFixed(it.dp || 0) + (it.suf || '');
      text(val, bx + bw / 2, y + h - bh - 22, { font: serif(62, 700), align: 'center', color: o.textColor || C.ink });
      text(it.label, bx + bw / 2, y + h + 46, { font: sans(27, 600), align: 'center', width: bw + 50, color: o.textColor || C.ink });
    });
  }

  function bigNumber(o, t, shot) {
    const u = out(span(t, shot.t0 + 0.15, shot.t0 + 1.8));
    const val = (o.pre || '') + (o.v * u).toFixed(o.dp || 0) + (o.suf || '');
    text(val, o.x, o.y, { font: serif(o.size || 250, 700), color: o.color || C.green, align: o.align || 'left' });
    const lx = o.align === 'center' ? o.x : o.x + 8;
    ctx.fillStyle = o.color || C.green;
    const rw = 560 * out(span(t, shot.t0 + 0.6, shot.t0 + 2.4));
    ctx.fillRect(o.align === 'center' ? lx - rw / 2 : lx, o.y + 34, rw, 8);
    text(o.label, lx, o.y + 108, { font: sans(42, 600), width: o.width || 1100, align: o.align || 'left', color: o.textColor || C.ink, a: pop(t, shot.t0 + 0.7) });
  }

  // ---- quote, revealed in step with the narration ----
  function quote(o, t, shot) {
    const words = o.q.split(' ');
    const from = o.from || shot.t0 + 0.3, dur = o.dur || Math.min(shot.t1 - from - 0.8, words.length * 0.36);
    const size = o.size || 74;
    const lines = wrap(o.q, serif(size, 600, true), o.width);
    let n = 0;
    ctx.save(); ctx.font = serif(size, 600, true); ctx.textBaseline = 'alphabetic';
    text('“', o.x - 70, o.y + 30, { font: serif(180, 700), color: o.accent || C.green });
    lines.forEach((l, i) => {
      let x = o.x;
      for (const w of l.split(' ')) {
        const a = span(t, from + (n / words.length) * dur, from + (n / words.length) * dur + 0.35);
        ctx.font = serif(size, 600, true); ctx.globalAlpha = 0.12 + 0.88 * a; ctx.fillStyle = o.color || C.ink;
        ctx.fillText(w, x, o.y + i * size * 1.28 + (1 - a) * 10);
        x += ctx.measureText(w + ' ').width; n++;
      }
    });
    ctx.restore();
    const by = o.y + lines.length * size * 1.28 + 14;
    ctx.fillStyle = o.accent || C.green; ctx.fillRect(o.x, by - 30, 90 * pop(t, from + 0.4, 1.4), 6);
    text(o.who, o.x, by + 24, { font: sans(32, 700), color: o.color || C.ink });
    text(o.where, o.x, by + 66, { font: sans(26, 500), color: o.color ? '#bdb6a8' : C.mute });
  }

  // ---- money map ----
  const N = {
    nvidia: [960, 520, 'Nvidia', 'sells the chips', C.green], openai: [1600, 300, 'OpenAI', 'AI lab', C.ink], anthropic: [1600, 760, 'Anthropic', 'AI lab', C.ink],
    sb: [1600, 530, 'SB Energy', 'builds the Ohio campus', C.blue], neo: [320, 760, 'Cloud providers', 'rent out Nvidia chips', C.blue],
    lenders: [320, 520, 'Lenders', 'fund the build', C.mute], amd: [320, 250, 'AMD', 'chip designer', C.red], oracle: [960, 130, 'Oracle', 'cloud builder', C.blue],
    google: [960, 930, 'Google · Amazon', 'investors and suppliers', C.blue],
  };
  // edge: [from, to, label, colour, curve]
  const E = {
    invest: ['nvidia', 'openai', 'invests $30B', C.green, -60], chips: ['openai', 'nvidia', 'buys systems', C.ink, -60],
    anth: ['nvidia', 'anthropic', 'up to $10B', C.green, 50], anthchips: ['anthropic', 'nvidia', 'buys compute', C.ink, 50],
    guar: ['nvidia', 'sb', 'guarantee ≤ $105B', C.amber, 0], lease: ['openai', 'sb', 'pays 20-year lease', C.ink, 70],
    stake: ['nvidia', 'sb', '$1.5B stake', C.green, 90], cloud: ['nvidia', 'neo', '$32B capacity commitments', C.amber, 0],
    lend: ['lenders', 'neo', 'finance', C.mute, 0], floor: ['nvidia', 'lenders', 'minimum revenue guarantee', C.amber, -40],
    amdw: ['amd', 'openai', 'warrant: up to 160M shares', C.red, 210], orc: ['openai', 'oracle', 'reported $300B+ deal', C.ink, -90],
    goog: ['google', 'anthropic', 'invest and supply', C.blue, 40], q: ['openai', 'nvidia', 'the same money?', C.red, 230],
  };
  function flow(edges, t, shot, o = {}) {
    const nodes = new Set(['nvidia']);
    edges.forEach((k) => { nodes.add(E[k][0]); nodes.add(E[k][1]); });
    edges.forEach((k, i) => {
      const [a, b, label, col, curve] = E[k];
      const A = N[a], B = N[b];
      const dx = B[0] - A[0], dy = B[1] - A[1], len = Math.hypot(dx, dy);
      const mx = (A[0] + B[0]) / 2 - (dy / len) * curve, my = (A[1] + B[1]) / 2 + (dx / len) * curve;
      const u = o.instant && i < o.instant ? 1 : ease(span(t, shot.t0 + 0.2 + (i - (o.instant || 0)) * (o.step || 1.1), shot.t0 + 1.4 + (i - (o.instant || 0)) * (o.step || 1.1)));
      if (u <= 0) return;
      ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 7; ctx.setLineDash([18, 12]); ctx.lineDashOffset = -t * 70;
      ctx.beginPath(); ctx.moveTo(A[0], A[1]);
      const at = (s) => [(1 - s) * (1 - s) * A[0] + 2 * (1 - s) * s * mx + s * s * B[0], (1 - s) * (1 - s) * A[1] + 2 * (1 - s) * s * my + s * s * B[1]];
      for (let s = 0; s <= u; s += 0.02) { const p = at(s); ctx.lineTo(p[0], p[1]); }
      ctx.stroke(); ctx.setLineDash([]);
      for (let j = 0; j < 3; j++) { const p = at((t * 0.28 + j / 3) % 1 * u); ctx.beginPath(); ctx.fillStyle = col; ctx.arc(p[0], p[1], 11, 0, 7); ctx.fill(); }
      ctx.restore();
    });
    nodes.forEach((k) => {
      const [x, y, name, sub, col] = N[k];
      const w = k === 'nvidia' ? 360 : 340, h = k === 'nvidia' ? 150 : 124;
      shadow(() => rrect(x - w / 2, y - h / 2, w, h, 10, C.card), 30, 12, 0.22);
      ctx.fillStyle = col; ctx.fillRect(x - w / 2, y - h / 2, 12, h);
      text(name, x + 6, y + 2, { font: serif(k === 'nvidia' ? 56 : 40, 700), align: 'center' });
      text(sub, x + 6, y + 40, { font: sans(22, 500), align: 'center', color: C.mute });
    });
    edges.forEach((k, i) => {
      const [a, b, label, col, curve] = E[k];
      const A = N[a], B = N[b];
      const dx = B[0] - A[0], dy = B[1] - A[1], len = Math.hypot(dx, dy);
      const mx = (A[0] + B[0]) / 2 - (dy / len) * curve * 0.5, my = (A[1] + B[1]) / 2 + (dx / len) * curve * 0.5;
      const al = o.instant && i < o.instant ? 1 : pop(t, shot.t0 + 0.9 + (i - (o.instant || 0)) * (o.step || 1.1));
      if (al <= 0) return;
      ctx.save(); ctx.globalAlpha = al; ctx.font = sans(26, 700);
      const w = ctx.measureText(label).width + 30;
      rrect(mx - w / 2, my - 24, w, 48, 24, C.card, col, 3);
      ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(label, mx, my + 2);
      ctx.restore();
    });
  }

  function rows(list, x, y, w, t, shot, o = {}) {
    const step = o.step || Math.max(0.8, (shot.t1 - shot.t0 - 1.5) / list.length);
    list.forEach((r, i) => {
      const a = pop(t, shot.t0 + 0.3 + i * step);
      if (a <= 0) return;
      const yy = y + i * (o.h || 170);
      ctx.save(); ctx.globalAlpha = a; ctx.translate((1 - a) * 60, 0);
      shadow(() => rrect(x, yy, w, (o.h || 170) - 26, 8, C.card), 24, 10, 0.18);
      ctx.fillStyle = r[2] || C.green; ctx.fillRect(x, yy, 12, (o.h || 170) - 26);
      text(r[0], x + 44, yy + 62, { font: serif(44, 700) });
      text(r[1], x + 44, yy + 112, { font: sans(27, 500), color: C.mute, width: w - 80 });
      ctx.restore();
    });
  }

  function timeline(points, y, t, shot) {
    const x0 = 320, x1 = 1600;
    const u = ease(span(t, shot.t0 + 0.2, shot.t0 + 2.6));
    ctx.fillStyle = C.ink; ctx.fillRect(x0, y, (x1 - x0) * u, 6);
    points.forEach((p, i) => {
      const x = x0 + (i / (points.length - 1)) * (x1 - x0);
      const a = pop(t, shot.t0 + 0.4 + i * Math.max(0.8, (shot.t1 - shot.t0 - 2) / points.length));
      if (a <= 0) return;
      ctx.save(); ctx.globalAlpha = a;
      ctx.beginPath(); ctx.arc(x, y + 3, 18 * a, 0, 7); ctx.fillStyle = p[2] || C.green; ctx.fill();
      text(p[0], x, y - 50, { font: sans(32, 700), align: 'center' });
      text(p[1], x, y + 78, { font: serif(36, 600), align: 'center', width: 360 });
      ctx.restore();
    });
  }

  function chapterChip(title, t, t0) {
    const a = span(t, t0 + 0.2, t0 + 0.7) * (1 - span(t, t0 + 3.6, t0 + 4.2));
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha = a; ctx.translate(-40 * (1 - a), 0);
    ctx.font = serif(34, 700); const w = ctx.measureText(title).width + 64;
    rrect(40, 996, w, 58, 4, C.ink); ctx.fillStyle = C.green2; ctx.fillRect(40, 996, 10, 58);
    ctx.fillStyle = '#fff'; ctx.textBaseline = 'middle'; ctx.fillText(title, 74, 1027);
    ctx.restore();
  }

  async function load() {
    for (const [n, f, d] of [['Serif', 'serif.ttf', {}], ['SerifI', 'serif-italic.ttf', {}], ['Sans', 'sans.ttf', {}]]) {
      const face = new FontFace(n, `url(../build/fonts/${f})`, { weight: '100 900' });
      await face.load(); document.fonts.add(face);
    }
    const media = await (await fetch('../build/media.json')).json();
    M.meta = media.img; M.docs = media.docs;
    for (const [k, v] of Object.entries(media.img)) M.img[k] = await LF.loadImage('../build/' + v.file);
    for (const [k, v] of Object.entries(media.docs)) M.img['doc_' + k] = await LF.loadImage('../build/' + v.file);
    ctx = document.getElementById('c').getContext('2d');
    ctx.imageSmoothingQuality = 'high';
    setCtx(ctx);
  }
  const setCtx = (c) => { ctx = c; K.ctx = c; };

  const K = { C, M, load, setCtx,pop, out, serif, sans, text, rrect, shadow, camAt, layer, bg, print, tag, source, docPage, bars, bigNumber, quote, flow, rows, timeline, chapterChip };
  window.K = K;
})();
