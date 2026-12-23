// Interprets one shot spec at time t (0..1 of the beat) into a finished 1920x1080 frame:
// camera -> set (cached painted background) -> actors (depth sorted) -> front props -> practical light map -> optional charcoal turn -> paper, glaze, vignette -> a study card if asked.
import { W, H, clamp, keyed, lerp, noise, ease, hash, rng, col, shade, hex, rgb } from "./util.js";
import { SETS, phone, mug, PAL, chair } from "./sets.js";
import { drawPerson, EXPR, ARMS, POSE } from "./person.js";
import { applyLights } from "./light.js";
import { cached, paper, overlay } from "./texture.js";
import { charcoalFrom } from "./charcoal.js";
import { line, open, part, blob, useTexture } from "./ink.js";
import { streaks } from "./texture.js";

const DEF = { x: 960, y: 860, s: 1, facing: 1, headTurn: 0.35, headTilt: 0, nod: 0, gaze: [0.3, 0], talk: 0, stride: 0, tear: 0, ...POSE.stand, ...ARMS.relaxed, ...EXPR.neutral };
/** expand presets in a key: pose, arms, expr names become numbers so keys blend smoothly */
export function resolveKey(k) {
  const o = { ...k };
  if (k.pose) Object.assign(o, POSE[k.pose] || {}); if (k.arms) Object.assign(o, ARMS[k.arms] || {}); if (k.expr) Object.assign(o, EXPR[k.expr] || {});
  if (typeof k.gaze === "string") o.gaze = { down: [0.1, 0.9], up: [0.2, -0.8], side: [0.9, 0], away: [-0.9, 0.1], camera: [-0.2, 0], phone: [0.5, 0.8], ahead: [0.8, 0] }[k.gaze] || [0.3, 0];
  delete o.pose; delete o.arms; delete o.expr; return o;
}
const resolved = new WeakMap();
function keysOf(actor) { if (!resolved.has(actor)) { let prev = {}; resolved.set(actor, actor.keys.map((k) => { const r = { ...prev, ...resolveKey(k), t: k.t ?? 0 }; delete r.talk; if (k.talk !== undefined) r.talk = k.talk; prev = r; return r; })); } return resolved.get(actor); }

let FRAME = null, BG = new Map();
function bgCanvas(env, setName, set, v) {
  const key = setName + JSON.stringify(v.bgVariant || "");
  return cached(env, "bg:" + key, W * 2, H * 2, (g) => { g.scale(2, 2); set.bg(g, env, { light: [-0.5, -0.85], frame: 0, seed: hash(key.length, 3) % 97, w: 2.6 }, v); });
}
/**
 * spec: { set, v (set variant), cam: [{t,x,y,z}], actors: [{ look, keys:[...], hold: 'phone'|'mug' }], props: [...], dark: number | [[t0,t1]...],
 *         card: { at:[t0,t1], kicker, title, line, cite }, word: {at, text}, light: number (overall lamp strength), grade: 'warm'|'cool'|'memory' }
 */
export function drawShot(ctx, spec, t, frame, env, looks = {}) {
  const set = SETS[spec.set]; if (!set) throw new Error("unknown set " + spec.set);
  const v = { ...(spec.v || {}) };
  if (!FRAME) FRAME = env.createCanvas(W, H);
  const g = FRAME.getContext("2d"); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = "source-over";
  // camera, with a slow handheld drift
  const cam = keyed(spec.cam, t, { x: 960, y: 540, z: 1 });
  const dx = noise(frame / 140, 3.3) * 6 * (spec.handheld ?? 1), dy = noise(frame / 160, 7.7) * 4 * (spec.handheld ?? 1);
  const z = Math.max(1, cam.z), cx = clamp(cam.x + dx, W / (2 * z), W - W / (2 * z)), cy = clamp(cam.y + dy, H / (2 * z), H - H / (2 * z));
  g.setTransform(z, 0, 0, z, W / 2 - cx * z, H / 2 - cy * z);
  g.drawImage(bgCanvas(env, spec.set, set, v), 0, 0, W, H);
  const o = { light: set.key, frame, seed: 5, w: 2.6 };
  useTexture(streaks(env, "cloth", { w: 256, h: 256, sx: 0.08, sy: 0.02, amt: 70, seed: 9 }));
  // dynamic variants for lights (phone glow follows a held phone)
  if (set.mid) set.mid(g, env, o, t, frame, v);
  const acts = (spec.actors || []).map((a) => { const st = keyed(keysOf(a), t, DEF); if (st.stride) st.walk = st.x / 150; return { a, st }; }).sort((p, q) => (p.a.z ?? p.st.y) - (q.a.z ?? q.st.y));
  const late = [];
  const drawPhone = (a, st, r, look) => { const S = st.s ?? 1, fc = st.facing ?? 1, hx = st.x + r.hand[0] * S * fc * (look?.height ?? 1), hy = st.y + r.hand[1] * S * (look?.height ?? 1); const lit = st.lit ?? 1; phone(g, hx + 8 * S * fc, hy - 14 * S, o, { lit, s: S * 0.55, rot: 0.2 * fc, frame, msgs: st.msgs || a.msgs || [], typing: st.typing || 0 }); if (lit > 0.05) v.phone = [hx, hy - 20 * S, lit]; };
  for (const { a, st } of acts) {
    const look = typeof a.look === "string" ? looks[a.look] : a.look;
    if (st.hide) continue;
    if (a.seat === "chair" || (a.seat !== "none" && (st.sit ?? 0) > 0.5 && set.chairs)) { g.save(); g.translate(st.x, st.y); g.scale(st.s ?? 1, st.s ?? 1); chair(g, -22 * (st.facing ?? 1), 0, o, PAL.wood2, st.facing ?? 1); g.restore(); }
    if (!(st.noLegs > 0.5) && !st.hideShadow) { const S = st.s ?? 1, sw = (st.sit > 0.5 ? 120 : 70) * S, sy = st.y + 4 * S; const sg = g.createRadialGradient(st.x, sy, 0, st.x, sy, sw); sg.addColorStop(0, "rgba(14,8,6,0.5)"); sg.addColorStop(1, "rgba(14,8,6,0)"); g.save(); g.translate(st.x, sy); g.scale(1, 0.18); g.translate(-st.x, -sy); g.fillStyle = sg; g.fillRect(st.x - sw, sy - sw, sw * 2, sw * 2); g.restore(); }
    const r = drawPerson(g, look || {}, st, { frame, light: set.key });
    if ((a.hold === "phone" || st.holdPhone) && st.noLegs > 0.5 && set.front) { late.push(() => drawPhone(a, st, r, look)); continue; }
    if (a.hold === "phone" || st.holdPhone) { const S = st.s ?? 1, fc = st.facing ?? 1, hx = st.x + r.hand[0] * S * fc * (look?.height ?? 1), hy = st.y + r.hand[1] * S * (look?.height ?? 1); const lit = st.lit ?? 1; phone(g, hx + 8 * S * fc, hy - 14 * S, o, { lit, s: S * 0.55, rot: 0.2 * fc, frame, msgs: st.msgs || a.msgs || [], typing: st.typing || 0 }); if (lit > 0.05) v.phone = [hx, hy - 20 * S, lit]; }
    if (a.hold === "mug") { const S = st.s ?? 1, fc = st.facing ?? 1; mug(g, st.x + r.hand[0] * S * fc + 14 * fc * S, st.y + r.hand[1] * S + 22 * S, o, "#e0d2b6", 0.8, frame); }
  }
  if (set.front) set.front(g, env, o, t, frame, v);
  for (const f of late) f();
  for (const p of spec.props || []) drawProp(g, p, t, frame, o);
  // practical light (world -> screen)
  const toS = (L) => ({ ...L, x: (L.x - cx) * z + W / 2, y: (L.y - cy) * z + H / 2, r: L.r * z, bloom: L.bloom ? L.bloom * z : 0 });
  const lights = set.lights(v).map(toS);
  const strength = spec.light ?? 1;
  g.setTransform(1, 0, 0, 1, 0, 0);
  applyLights(g, env, { ambient: spec.ambient || set.ambient, lights, frame, strength });
  // grade: warm glaze, paper, vignette (art-motion Rembrandt cover layers, toned down)
  const grade = spec.grade || "warm";
  g.save(); g.globalCompositeOperation = "soft-light"; g.fillStyle = grade === "cool" ? "rgba(90,120,150,0.30)" : grade === "memory" ? "rgba(210,160,90,0.42)" : "rgba(200,140,70,0.30)"; g.fillRect(0, 0, W, H); g.restore();
  overlay(g, paper(env), 0, 0, W, H, "overlay", 0.32);
  const vg = g.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.95); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, `rgba(12,6,4,${grade === "memory" ? 0.75 : 0.55})`); g.fillStyle = vg; g.fillRect(0, 0, W, H);
  if (grade === "memory") { g.save(); g.globalCompositeOperation = "saturation"; g.fillStyle = "rgba(128,128,128,0.45)"; g.fillRect(0, 0, W, H); g.restore(); }
  // charcoal turn
  const dark = darkAmount(spec.dark, t);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
  ctx.drawImage(FRAME, 0, 0);
  if (dark > 0.001) { const main = lights.slice().sort((a, b) => (b.a ?? 0.9) * b.r - (a.a ?? 0.9) * a.r)[0]; charcoalFrom(ctx, FRAME, env, { frame, light: main ? [main.x, main.y] : [960, 400], amount: dark }); }
  // a study card (screen space) and a single on-screen word
  if (spec.card) drawCard(ctx, spec.card, t, frame);
  if (spec.word) drawWord(ctx, spec.word, t, dark > 0.5);
}
export function darkAmount(d, t) {
  if (!d) return 0; if (d === true) return 1; if (typeof d === "number") return d;
  let m = 0; for (const [a, b] of d) { const ramp = 0.06; m = Math.max(m, clamp((t - a) / ramp) * clamp((b - t) / ramp)); } return m;
}
function drawProp(g, p, t, frame, o) {
  const at = p.at ? clamp((t - p.at[0]) / 0.04) * clamp((p.at[1] - t) / 0.04) : 1; if (at <= 0) return;
  g.save(); g.globalAlpha = at;
  if (p.kind === "phone") phone(g, p.x, p.y, o, { lit: p.lit ?? 1, s: p.s ?? 1, rot: p.rot ?? 0, msgs: p.msgs || [], typing: p.typing ? 1 : 0, frame });
  if (p.kind === "mug") mug(g, p.x, p.y, o, p.color || "#e0d2b6", p.steam ?? 1, frame);
  if (p.kind === "bubble") { // a thought or memory bubble with a small drawn scene label
    part(g, blob([[p.x - 160, p.y - 70], [p.x + 160, p.y - 80], [p.x + 180, p.y + 60], [p.x - 170, p.y + 70]]), "#e8dcc4", { ...o, shadow: 0.15 });
    g.fillStyle = col([52, 34, 24], 1, 0.9); g.font = "italic 34px 'Playfair Display', serif"; g.textAlign = "center"; g.fillText(p.text || "", p.x, p.y + 10);
  }
  if (p.kind === "rect") part(g, blob([[p.x, p.y], [p.x + p.w, p.y], [p.x + p.w, p.y + p.h], [p.x, p.y + p.h]]), p.color || PAL.cream, o);
  g.restore();
}
function drawCard(ctx, c, t, frame) {
  const [a, b] = c.at || [0.15, 0.85]; const k = clamp((t - a) / 0.05) * clamp((b - t) / 0.05); if (k <= 0) return;
  const x = 110, y = 690 + (1 - ease(k)) * 60, w = 820, h = c.line ? 270 : 200;
  ctx.save(); ctx.globalAlpha = k; ctx.translate(x, y); ctx.rotate(-0.012);
  ctx.fillStyle = "rgba(20,12,8,0.35)"; ctx.fillRect(10, 12, w, h);
  ctx.fillStyle = "#e6d8bb"; ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = "rgba(90,60,40,0.5)"; ctx.lineWidth = 2; ctx.strokeRect(10, 10, w - 20, h - 20);
  ctx.fillStyle = "#7a3b22"; ctx.font = "700 22px 'JetBrains Mono', monospace"; ctx.fillText((c.kicker || "THE RESEARCH").toUpperCase(), 34, 50);
  ctx.fillStyle = "#2a1c14"; ctx.font = "700 36px 'Playfair Display', serif"; wrap(ctx, c.title || "", 34, 98, w - 68, 42);
  if (c.line) { ctx.font = "italic 28px 'Playfair Display', serif"; ctx.fillStyle = "#3a2a1e"; wrap(ctx, c.line, 34, 98 + 46 * Math.ceil(measureLines(ctx, c.title, w - 68, "700 36px 'Playfair Display', serif")), w - 68, 34); }
  ctx.fillStyle = "#5a4636"; ctx.font = "400 20px 'JetBrains Mono', monospace"; ctx.fillText(c.cite || "", 34, h - 28);
  ctx.restore();
}
function measureLines(ctx, text, maxW, font) { const f = ctx.font; ctx.font = font; let n = 1, lineW = 0; for (const wd of String(text).split(" ")) { const ww = ctx.measureText(wd + " ").width; if (lineW + ww > maxW) { n++; lineW = ww; } else lineW += ww; } ctx.font = f; return n; }
function wrap(ctx, text, x, y, maxW, lh) { let lineS = "", yy = y; for (const wd of String(text).split(" ")) { const test = lineS + wd + " "; if (ctx.measureText(test).width > maxW && lineS) { ctx.fillText(lineS.trim(), x, yy); lineS = wd + " "; yy += lh; } else lineS = test; } ctx.fillText(lineS.trim(), x, yy); }
function drawWord(ctx, wd, t, onDark) {
  const [a, b] = wd.at || [0.2, 0.8]; const k = clamp((t - a) / 0.05) * clamp((b - t) / 0.05); if (k <= 0) return;
  ctx.save(); ctx.globalAlpha = k; ctx.textAlign = "center"; ctx.font = `italic ${wd.size || 64}px 'Playfair Display', serif`;
  ctx.fillStyle = onDark ? "rgba(244,241,234,0.95)" : "rgba(245,236,214,0.95)"; ctx.shadowColor = "rgba(0,0,0,0.6)"; ctx.shadowBlur = 18;
  ctx.fillText(wd.text, wd.x ?? 960, wd.y ?? 160); ctx.restore();
}
