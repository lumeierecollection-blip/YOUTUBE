/* Deterministic 2.5D stage: render(t) draws the frame at time t. No CSS animations; everything is a function of t.
   World coordinates: origin = frame centre at camera scale 1. Depth d > 0 is farther (moves less), d < 0 nearer. */
(() => {
const D = window.DATA, root = document.getElementById("stage");
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = u => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
const out3 = u => 1 - Math.pow(1 - u, 3);
const back = u => { const c = 1.6; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); };
const lerp = (a, b, u) => a + (b - a) * u;
const el = (tag, cls, parent) => { const e = document.createElement(tag); if (cls) e.className = cls; if (parent) parent.appendChild(e); return e; };
const SVG = "http://www.w3.org/2000/svg";
const svg = (tag, attrs, parent) => { const e = document.createElementNS(SVG, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; };
const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

function geom(e) { // world box of an element (for camera focus)
  const a = e.asset && D.assets[e.asset];
  const w = e.w || 600, h = e.h || (a ? w * a.h / a.w : 100);
  return { x: e.x || 0, y: e.top !== undefined ? e.top + h / 2 : e.y || 0, w, h };
}

function build(e, layer) {
  const box = el("div", "el " + e.t, layer), g = geom(e), R = { e, box, g, parts: {} };
  if (e.t === "page" || e.t === "img") {
    const a = D.assets[e.asset];
    box.style.width = g.w + "px"; box.style.height = g.h + "px";
    if (e.frame) box.classList.add("f-" + e.frame);
    const im = el("img", "", box); im.src = "../build/" + a.file;
    if (e.gray) im.style.filter = "grayscale(1) contrast(1.08)";
    if (e.dark) im.style.filter = `grayscale(1) brightness(${e.dark})`;
    if (e.t === "page") {
      R.marks = (e.marks || []).map(([name, at, dur]) => (a.marks[name] || []).map((r, i) => {
        const m = el("div", "mark " + (e.ink || ""), box);
        const pad = r[3] * g.h * .12;
        m.style.left = r[0] * g.w - pad + "px"; m.style.top = r[1] * g.h - pad + "px";
        m.style.height = r[3] * g.h + pad * 2 + "px";
        return { m, w: r[2] * g.w + pad * 2, at: at + i * (dur || .8) * .75, dur: (dur || .8) * .75 };
      })).flat();
    }
    if (e.cap) el("div", "cap", box).textContent = e.cap;
    if (e.t === "img" && a.kind === "image") el("div", "credit", box).textContent = `${a.author || "Unknown"} / ${a.licence} / Wikimedia Commons`;
  } else if (e.t === "text") {
    box.classList.add(e.font || "head");
    Object.assign(box.style, { fontSize: (e.size || 64) + "px", color: e.color || "#f4efe4", textAlign: e.align || "center", whiteSpace: "pre" });
    if (e.bg) { box.style.background = e.bg; box.style.padding = ".22em .5em"; box.style.boxShadow = "0 18px 50px rgba(0,0,0,.45)"; }
    if (e.lh) box.style.lineHeight = e.lh;
    R.span = el("span", "", box); R.rest = el("span", "ghost", box);
    R.span.textContent = e.text;
  } else if (e.t === "num") {
    box.classList.add("head");
    Object.assign(box.style, { fontSize: (e.size || 180) + "px", color: e.color || "#ffd23f", whiteSpace: "pre" });
  } else if (e.t === "stamp") {
    box.textContent = e.text; box.style.fontSize = (e.size || 70) + "px";
    box.style.color = box.style.borderColor = e.color || "#e8483b";
    if (e.bg) box.style.background = e.bg;
  } else if (e.t === "rect" || e.t === "node") {
    box.style.width = g.w + "px"; box.style.height = (e.h || 140) + "px"; R.g.h = e.h || 140;
    box.style.background = e.fill || "transparent";
    box.style.border = `${e.sw === undefined ? 4 : e.sw}px solid ${e.stroke || "#f4efe4"}`;
    if (e.t === "node") {
      const l = el("div", "nl head", box); l.textContent = e.label; l.style.fontSize = (e.size || 40) + "px"; l.style.color = e.color || "#f4efe4";
      if (e.sub) { const s = el("div", "ns sans", box); s.textContent = e.sub; s.style.color = e.color || "#c9c2b4"; }
      R.strike = el("div", "strike", box);
    }
  } else if (e.t === "arrow") {
    const [x0, y0, x1, y1] = e.pts, minx = Math.min(x0, x1) - 40, miny = Math.min(y0, y1) - 40;
    const W = Math.abs(x1 - x0) + 80, H = Math.abs(y1 - y0) + 80;
    R.g = { x: minx + W / 2, y: miny + H / 2, w: W, h: H };
    const s = svg("svg", { width: W, height: H }, box), len = Math.hypot(x1 - x0, y1 - y0);
    const c = e.color || "#e8483b", sw = e.sw || 8;
    R.line = svg("line", { x1: x0 - minx, y1: y0 - miny, x2: x1 - minx, y2: y1 - miny, stroke: c, "stroke-width": sw, "stroke-linecap": "round", "stroke-dasharray": `${len} ${len}` }, s);
    R.len = len;
    if (!e.nohead) {
      const an = Math.atan2(y1 - y0, x1 - x0), hx = x1 - minx, hy = y1 - miny, L = sw * 3.2;
      R.head = svg("path", { d: `M${hx - L * Math.cos(an - .5)},${hy - L * Math.sin(an - .5)} L${hx},${hy} L${hx - L * Math.cos(an + .5)},${hy - L * Math.sin(an + .5)}`, fill: "none", stroke: c, "stroke-width": sw, "stroke-linecap": "round" }, s);
    }
  } else if (e.t === "dots") {
    const cols = e.cols, rows = Math.ceil(e.n / cols), gap = e.gap || 30, r = e.r || 9;
    const W = cols * gap, H = rows * gap; R.g = { x: e.x || 0, y: e.y || 0, w: W, h: H };
    const c = el("canvas", "", box); c.width = W; c.height = H; R.ctx = c.getContext("2d"); R.r = r; R.gap = gap; R.key = "";
  }
  return R;
}

function drawDots(R, t) {
  const e = R.e, ctx = R.ctx, ap = e.appear ? clamp((t - e.appear[0]) / e.appear[1]) : 1;
  const states = (e.states || []).filter(s => t >= s.at);
  const key = ap.toFixed(3) + states.map(s => clamp((t - s.at) / (s.dur || .8)).toFixed(3)).join();
  if (key === R.key) return; R.key = key;
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  for (let i = 0; i < e.n; i++) {
    if (rnd(i) > ap && ap < 1) continue;
    let col = e.color || "#8d877c", rad = R.r;
    for (const s of states) {
      const u = clamp((t - s.at) / (s.dur || .8));
      if (i >= s.from && i < s.to && rnd(i + 7) <= u) { col = s.color; rad = R.r * (s.grow || 1); }
    }
    ctx.fillStyle = col; ctx.beginPath();
    ctx.arc((i % e.cols) * R.gap + R.gap / 2, Math.floor(i / e.cols) * R.gap + R.gap / 2, rad, 0, 7); ctx.fill();
  }
}

function drawEl(R, t, sc) {
  const e = R.e, tin = e.in === undefined ? sc.at : e.in;
  const dur = e.idur || .7;
  let u = clamp((t - tin) / dur), op = t < tin ? 0 : 1, dx = 0, dy = 0, s = 1, rot = e.rot || 0;
  const k = out3(u), en = e.enter || (e.t === "stamp" ? "stamp" : "rise");
  if (en === "rise") { dy = (1 - k) * 70; op *= k; }
  else if (en === "fade") op *= u;
  else if (en === "left") { dx = -(1 - k) * 500; op *= clamp(u * 3); }
  else if (en === "right") { dx = (1 - k) * 500; op *= clamp(u * 3); }
  else if (en === "drop") { dy = -(1 - k) * 420; rot += (1 - k) * 9; op *= clamp(u * 3); }
  else if (en === "pop") { s = lerp(.6, 1, back(u)); op *= clamp(u * 3); }
  else if (en === "stamp") { const v = clamp((t - tin) / .22); s = lerp(2.4, 1, v * v); op *= clamp(v * 2); }
  if (e.out !== undefined && t > e.out) { const v = clamp((t - e.out) / .45); op *= 1 - v; dy -= v * 40; }
  let ox = 0, oy = 0, oscale = 1, color = null;
  for (const st of e.set || []) {
    if (t < st.at) continue;
    const v = ease(clamp((t - st.at) / (st.dur || .7)));
    if (st.x !== undefined) ox = lerp(ox, st.x - (e.x || 0), v);
    if (st.y !== undefined) oy = lerp(oy, st.y - (e.y || 0), v);
    if (st.scale !== undefined) oscale = lerp(oscale, st.scale, v);
    if (st.opacity !== undefined) op *= lerp(1, st.opacity, v);
    if (st.rot !== undefined) rot = lerp(rot, st.rot, v);
    if (st.color && v > .5) color = st.color;
    if (st.strike !== undefined && R.strike) R.striked = [st.at, v];
  }
  const g = R.g;
  R.box.style.display = op <= 0.001 ? "none" : "";
  if (op <= 0.001) return;
  R.box.style.opacity = op;
  R.box.style.left = g.x + ox + dx + "px"; R.box.style.top = g.y + oy + dy + "px";
  R.box.style.transform = `translate(-50%,-50%) rotate(${rot}deg) scale(${s * oscale})`;
  if (e.t === "page") for (const m of R.marks) m.m.style.width = m.w * ease(clamp((t - m.at) / m.dur)) + "px";
  else if (e.t === "text") {
    if (e.type !== undefined) {
      const n = Math.floor(clamp((t - e.type) / (e.tdur || e.text.length * .035)) * e.text.length);
      R.span.textContent = e.text.slice(0, n); R.rest.textContent = e.text.slice(n);
    }
    R.box.style.color = color || e.color || "#f4efe4";
  } else if (e.t === "num") {
    const v = out3(clamp((t - tin) / (e.dur || 1.4))), n = lerp(e.from || 0, e.to, v);
    R.box.textContent = (e.prefix || "") + n.toLocaleString("en-US", { minimumFractionDigits: e.dec || 0, maximumFractionDigits: e.dec || 0 }) + (e.suffix || "");
    if (color) R.box.style.color = color;
  } else if (e.t === "node" || e.t === "rect") {
    R.box.style.borderColor = color || e.stroke || "#f4efe4";
    if (R.strike) R.strike.style.width = R.striked ? R.striked[1] * 112 + "%" : "0";
    if (R.striked && t < R.striked[0]) R.strike.style.width = "0";
  } else if (e.t === "arrow") {
    const v = ease(clamp((t - tin) / (e.dur || .8)));
    R.line.setAttribute("stroke-dashoffset", R.len * (1 - v));
    if (R.head) R.head.style.opacity = v > .97 ? 1 : 0;
  } else if (e.t === "dots") drawDots(R, t);
}

// ---------- scenes ----------
const scenes = D.scenes.map(sc => {
  const div = el("div", "scene bg-" + (sc.bg || "ink"), root);
  el("div", "backdrop", div);
  const world = el("div", "world", div), layers = new Map(), fixed = el("div", "fix", div);
  const els = sc.els.map(e => {
    if (e.fix) return build(e, fixed);
    const d = e.d || 0;
    if (!layers.has(d)) { const l = el("div", "layer", world); l.style.zIndex = 1000 - Math.round(d); layers.set(d, l); }
    const R = build(e, layers.get(d));
    if (e.d > 500) R.box.style.filter = "blur(3px)";
    return R;
  });
  const byId = {}; els.forEach(R => { if (R.e.id) byId[R.e.id] = R; });
  // camera keys: resolve focus targets
  const keys = (sc.cam || [{ at: sc.at, x: 0, y: 0, s: 1 }]).map(c => {
    const k = { at: c.at === undefined ? sc.at : c.at, dur: c.dur === undefined ? 1.6 : c.dur, x: c.x || 0, y: c.y || 0, s: c.s || 1, r: c.r || 0, rx: c.rx || 0, ry: c.ry || 0 };
    if (c.on) {
      const [id, mark] = c.on.split("."), R = byId[id];
      if (!R) throw new Error(`${sc.id}: camera target ${c.on}`);
      let x = R.g.x, y = R.g.y;
      if (mark) {
        const rects = D.assets[R.e.asset].marks[mark];
        if (rects) {
          const x0 = Math.min(...rects.map(r => r[0])), x1 = Math.max(...rects.map(r => r[0] + r[2]));
          const y0 = Math.min(...rects.map(r => r[1])), y1 = Math.max(...rects.map(r => r[1] + r[3]));
          const rx = ((x0 + x1) / 2 - .5) * R.g.w, ry = ((y0 + y1) / 2 - .5) * R.g.h, a = (R.e.rot || 0) * Math.PI / 180;
          x += rx * Math.cos(a) - ry * Math.sin(a); y += rx * Math.sin(a) + ry * Math.cos(a);
          // never zoom so far that the highlighted words leave the frame
          k.s = Math.min(k.s, 1600 / Math.max(1, (x1 - x0) * R.g.w));
        }
      }
      k.x = x + (c.dx || 0); k.y = y + (c.dy || 0);
    }
    return k;
  });
  return { sc, div, world, layers, els, keys };
});

function camera(S, t) {
  let c = { ...S.keys[0] };
  for (let i = 1; i < S.keys.length; i++) {
    const k = S.keys[i];
    if (t < k.at) break;
    const v = ease(clamp((t - k.at) / k.dur));
    for (const p of ["x", "y", "r", "rx", "ry"]) c[p] = lerp(c[p], k[p], v);
    c.s = Math.exp(lerp(Math.log(c.s), Math.log(k.s), v));
  }
  const life = t - S.sc.at; // slow operated-camera drift so a held composition still breathes in depth
  c.s *= 1 + .007 * life;
  c.x += Math.sin(life * .42 + S.sc.at) * 24; c.y += Math.cos(life * .33 + S.sc.at) * 15;
  return c;
}

const hud = { chap: document.getElementById("chap"), chip: document.getElementById("chip"), src: document.getElementById("src"),
  spine: document.getElementById("spine"), grain: document.getElementById("grain"), wipe: document.getElementById("wipe") };
const YEARS = [1925, 1984, 1991, 2011, 2013, 2015, 2017, 2018, 2020, 2022];
const ticks = YEARS.map(y => { const d = el("div", "yr mono", hud.spine); d.textContent = y; return d; });

const draw = t => {
  const T = .5; let cur = 0;
  for (let i = 0; i < scenes.length; i++) if (t >= scenes[i].sc.at) cur = i;
  scenes.forEach((S, i) => {
    const prev = i === cur - 1 && t < scenes[cur].sc.at + T;
    const on = i === cur || prev;
    S.div.style.display = on ? "" : "none";
    if (!on) return;
    let dx = 0, dy = 0, sc = 1, op = 1, blur = 0;
    const tr = scenes[cur].sc.trans || "push", u = ease(clamp((t - scenes[cur].sc.at) / T));
    if (cur > 0 && u < 1) {
      if (i === cur) {
        if (tr === "push") { dx = (1 - u) * 1920; } else if (tr === "up") { dy = (1 - u) * 1080; }
        else if (tr === "zoom") { sc = lerp(1.35, 1, u); op = u; } else if (tr === "wipe") { op = t - S.sc.at > T / 2 ? 1 : 0; }
        else if (tr === "fade") { op = u; }
      } else {
        if (tr === "push") { dx = -u * 700; } else if (tr === "up") { dy = -u * 400; } else if (tr === "zoom") { sc = lerp(1, .85, u); }
      }
    }
    S.div.style.zIndex = i === cur ? 2 : 1;
    S.div.style.opacity = op;
    S.div.style.transform = `translate(${dx}px,${dy}px) scale(${sc})`;
    const c = camera(S, t);
    S.world.style.transform = `perspective(2200px) rotateX(${c.rx}deg) rotateY(${c.ry}deg) rotate(${c.r}deg)`;
    for (const [d, l] of S.layers) {
      const k = 1000 / (1000 + d), s = 1 + (c.s - 1) * k;
      l.style.transform = `translate(960px,540px) scale(${s}) translate(${-c.x * k}px,${-c.y * k}px)`;
    }
    S.els.forEach(R => drawEl(R, t, S.sc));
  });
  const sc = scenes[cur].sc;
  const w = scenes[cur].sc.trans === "wipe" && cur > 0 ? clamp((t - sc.at) / T) : 1;
  hud.wipe.style.display = w < 1 ? "" : "none";
  hud.wipe.style.transform = `translateX(${lerp(-2300, 2300, w)}px) skewX(-12deg)`;
  hud.chap.textContent = sc.chapter || "";
  const st = D.status.filter(s => t >= s.s && t < s.e)[0];
  hud.chip.style.display = st ? "" : "none";
  if (st) { hud.chip.textContent = st.label; hud.chip.className = "mono chip-" + st.kind; }
  hud.src.textContent = sc.source || "";
  hud.spine.style.display = sc.year ? "" : "none";
  ticks.forEach((d, i) => d.classList.toggle("on", YEARS[i] === sc.year));
  hud.grain.style.transform = `translate(${-rnd(Math.floor(t * 15)) * 200}px,${-rnd(Math.floor(t * 15) + 3) * 200}px)`;
};

const ready = (async () => {
  await document.fonts.ready;
  await Promise.all([...document.images].map(i => i.complete ? 0 : new Promise((r, j) => { i.onload = r; i.onerror = () => j(new Error("image " + i.src)); })));
  return true;
})();
LF.page({ ready, draw });
})();
