/* HF scene library runtime core (issue #43). Loaded by the compiled index.html after GSAP and data.js (window.HFP).
   Every time on screen comes from data.js: build.py has already turned the plan's anchors (spoken words, beats, scene
   boundaries) into seconds. Scenes are registered per theme with HF.def(type, fn); a plan is a list of scene objects. */
(function () {
  const D = window.HFP, HF = (window.HF = { D });
  HF.W = D.layout.w; HF.H = D.layout.h; HF.T = D.total; HF.L = D.layout;
  HF.tl = gsap.timeline({ paused: true });
  HF.store = {};
  HF.scenes = {};
  HF.def = (type, fn) => { HF.scenes[type] = fn; };
  HF.$ = (h) => { const t = document.createElement("template"); t.innerHTML = h.trim(); return t.content.firstChild; };
  HF.add = (parent, h) => { const el = HF.$(h); (typeof parent === "string" ? document.getElementById(parent) : parent).appendChild(el); return el; };
  HF.union = (bs, pad = 0) => { const x0 = Math.min(...bs.map(b => b.x)) - pad, y0 = Math.min(...bs.map(b => b.y)) - pad;
    const x1 = Math.max(...bs.map(b => b.x + b.w)) + pad, y1 = Math.max(...bs.map(b => b.y + b.h)) + pad; return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }; };
  HF.lines = (bs) => { const m = {}; bs.forEach(b => (m[b.line] = m[b.line] || []).push(b)); return Object.values(m).sort((a, b) => a[0].y - b[0].y); };
  HF.median = (a) => { const s = [...a].sort((p, q) => p - q); return s[Math.floor(s.length / 2)]; };
  HF.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  HF.letters = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
  HF.esc = (s) => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  // Phrase references: "name", "name[0]", "name[-1]" (one box), "name[1:]" (slice). Boxes are in page pixels at the doc's render zoom.
  HF.phrase = (ref) => {
    const m = /^([^\[]+)(?:\[(-?\d*)(?::(-?\d*))?\])?$/.exec(ref); const p = D.phrases[m[1]];
    if (!p) throw new Error("unknown phrase " + ref);
    let bs = p.boxes.map(b => ({ ...b }));
    if (m[2] !== undefined && m[3] === undefined && m[2] !== "") { const i = +m[2]; bs = [bs[i < 0 ? bs.length + i : i]]; }
    else if (m[3] !== undefined || (m[2] === "" && ref.includes(":"))) bs = bs.slice(m[2] ? +m[2] : 0, m[3] ? +m[3] : undefined);
    return Object.assign(bs, { doc: p.doc, page: p.page, key: p.doc + ":" + p.page });
  };
  HF.pageOf = (key) => { const [doc, page] = key.split(":"); return Object.assign({ doc, page: +page, key }, D.docs[doc].pages[page]); };
  // Word-timed highlight: spread [t0, t1] across boxes in reading order, by letters (the highlighter's speed). With sync,
  // given words are pinned to given times and the rest interpolated (e.g. "four" on the spoken "four").
  HF.timed = (bs, t0, t1, sync) => {
    const L = bs.map(b => Math.max(1, HF.letters(b.text).length)); const tot = L.reduce((a, b) => a + b, 0);
    let xs = [0, tot], ts = [t0, t1];
    if (sync && sync.length) {
      const off = []; let acc = 0; L.forEach(n => { off.push(acc); acc += n; });
      const anc = [];
      sync.forEach(([w, t]) => { const j = bs.findIndex(b => HF.letters(b.text).startsWith(HF.letters(w))); if (j >= 0) anc.push([off[j], t]); });
      anc.push([tot, t1]); if (!anc.some(a => a[0] === 0)) anc.unshift([0, t0]);
      anc.sort((a, b) => a[0] - b[0]); xs = anc.map(a => a[0]); ts = anc.map(a => a[1]);
    }
    const interp = (x) => { for (let i = 1; i < xs.length; i++) if (x <= xs[i]) return ts[i - 1] + (ts[i] - ts[i - 1]) * (x - xs[i - 1]) / ((xs[i] - xs[i - 1]) || 1); return ts[ts.length - 1]; };
    let acc = 0; const out = bs.map((b, i) => { const r = { ...b, t0: +interp(acc).toFixed(3) }; acc += L[i]; r.t1 = +interp(acc).toFixed(3); return r; });
    return Object.assign(out, { doc: bs.doc, page: bs.page, key: bs.key });
  };
  HF.wordsIn = (t0, t1) => D.words.filter(w => w.start >= t0 - 1e-3 && w.end <= t1 + 1e-3);
  HF.fmt = (tpl, vars) => String(tpl).replace(/\{(\w+)\}/g, (_, k) => (vars[k] != null ? vars[k] : "{" + k + "}"));
  HF.run = () => {
    const th = HF.theme; th.init();
    D.scenes.forEach((s, i) => { const f = HF.scenes[s.type]; if (!f) throw new Error(`scene type ${s.type} is not available in theme ${th.name}`); f(s, i, D.scenes); });
    if (th.finish) th.finish();
    HF.tl.set({}, {}, HF.T);
    window.__timelines = window.__timelines || {};
    window.__timelines.main = HF.tl;
    HF.tl.seek(0);
  };
})();
