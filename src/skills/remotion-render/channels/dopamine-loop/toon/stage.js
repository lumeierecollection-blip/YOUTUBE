// Dopamine Loop cartoon stage: draws one shot of a vertical Short at time t (seconds from the shot's start) into a 1080x1920 canvas.
// camera -> set background (parallax) -> back actors (clipped, e.g. people outside a window) -> set mid (chairs) -> actors (depth sorted)
// -> held props -> set front (tables, blankets, desks) -> overlays (memory bubbles) -> soft light (glows in screen blend) -> light grade.
// There is no darkening multiply pass: brightness comes from the painted colours, lamps only add warmth.
import { W, H, clamp, lerp, smooth, easeOut, spring, noise, rgba, hex, curve, rrect, EASE } from "./core.js";
import { drawCharacter } from "./character.js";
import { evalActor } from "./motion.js";
import { SETS, drawSetBg, phone, mug, PAL } from "./sets.js";

function camAt(cam, t) {
  if (!cam || !cam.length) return { x: W / 2, y: H / 2, z: 1 };
  if (t <= cam[0].t) return cam[0];
  for (let i = 1; i < cam.length; i++) { const a = cam[i - 1], b = cam[i]; if (t <= b.t) { const k = (EASE[b.ease] || smooth)((t - a.t) / Math.max(1e-6, b.t - a.t)); return { x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), z: lerp(a.z, b.z, k) }; } }
  return cam[cam.length - 1];
}
/** camera follows an actor's x (street walks): cam: { follow: 'maya', y, z, lead } */
function camFor(shot, t, cast) {
  if (shot.follow) { const a = shot.actors.find((q) => q.id === shot.follow.id); const st = evalActor(a, t); const set = SETS[shot.set]; return { x: st.x + (shot.follow.lead ?? 0), y: shot.follow.y ?? 1080, z: shot.follow.z ?? 1 }; }
  return camAt(shot.cam, t);
}

/** draw the world content of a shot (no grade) with the current transform; returns per-actor info for QA */
export function drawShotWorld(g, env, shot, t, frame, cast, cam) {
  const set = SETS[shot.set]; if (!set) throw new Error("unknown set " + shot.set);
  drawSetBg(g, env, shot.set, cam);
  const st = { ...(shot.state || {}) }, info = [];
  const actors = (shot.actors || []).map((a) => ({ a, s: evalActor(a, t) }));
  const draw = ({ a, s }) => {
    const look = typeof a.look === "string" ? cast[a.look] : a.look;
    if (a.hideBefore != null && t < a.hideBefore) return; if (a.hideAfter != null && t > a.hideAfter) return;
    // contact shadow
    if (!s.pose.noLegs && !a.noShadow) { const sw = (s.sit > 0.5 ? 120 : 80) * s.s; g.save(); g.fillStyle = "rgba(60,40,40,0.16)"; g.beginPath(); g.ellipse(s.x, s.y + 6, sw, sw * 0.16, 0, 0, Math.PI * 2); g.fill(); g.restore(); }
    const r = drawCharacter(g, look, s.pose, { x: s.x, y: s.y, s: s.s, frame });
    // held item at the holding hand
    if (s.hold) { const h = s.holdHand === "L" ? r.handL : r.handR, fc = Math.sign(s.pose.yaw || 1);
      if (s.hold === "phone") phone(g, h[0] + 6 * fc * s.s, h[1] - 18 * s.s, { s: 0.62 * s.s, rot: -0.15 * fc, lit: s.lit, msg: a.msg && t >= (a.msgAt ?? 0) ? 1 : null, t });
      if (s.hold === "mug") mug(g, h[0] + 8 * fc * s.s, h[1] + 30 * s.s, a.mugColor || PAL.white, 0.95 * s.s, 0.6, t); }
    info.push({ id: a.id, x: s.x, y: s.y, stance: s.stance, feet: [r.footL, r.footR], head: r.head, hands: [r.handL, r.handR], sit: s.sit, walk: s.walkW });
  };
  // actors drawn behind the set's mid layer (outside a window, far back in a room), optionally clipped
  for (const it of actors.filter((q) => q.a.layer === "back")) { g.save(); if (it.a.clip) { g.beginPath(); g.rect(...it.a.clip); g.clip(); } draw(it); g.restore(); }
  if (set.mid) set.mid(g, t, st);
  actors.filter((q) => q.a.layer !== "back" && q.a.layer !== "front").sort((p, q) => (p.a.z ?? p.s.y) - (q.a.z ?? q.s.y)).forEach(draw);
  if (set.front) set.front(g, t, st);
  for (const it of actors.filter((q) => q.a.layer === "front")) draw(it);
  return info;
}

/** draw a complete shot (with camera, overlays and grade) to the canvas; returns QA info */
export function drawShot(ctx, env, shot, t, frame, cast) {
  const cam0 = camFor(shot, t, cast), set = SETS[shot.set];
  const hand = shot.handheld ?? 1, dx = noise(frame / 90, 3.1) * 3 * hand, dy = noise(frame / 110, 8.3) * 2.5 * hand;
  const z = Math.max(1, cam0.z), cx = clamp(cam0.x + dx, W / (2 * z), set.w - W / (2 * z)), cy = clamp(cam0.y + dy, H / (2 * z), H - H / (2 * z));
  const cam = { x: cx, y: cy, z };
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
  ctx.fillStyle = "#f6ead2"; ctx.fillRect(0, 0, W, H);
  ctx.setTransform(z, 0, 0, z, W / 2 - cx * z, H / 2 - cy * z);
  const info = drawShotWorld(ctx, env, shot, t, frame, cast, cam);
  for (const p of shot.props || []) drawOverlay(ctx, env, p, t, frame, cast, info);
  // soft light: additive glows from lamps and windows (world space), no darkening
  ctx.save(); ctx.globalCompositeOperation = "screen";
  for (const L of [...(set.glows || []), ...(shot.glows || [])]) { const a = (L.a ?? 0.3) * (shot.glow ?? 1); const gr = ctx.createRadialGradient(L.x, L.y, 0, L.x, L.y, L.r); gr.addColorStop(0, rgba(L.c, a)); gr.addColorStop(0.5, rgba(L.c, a * 0.4)); gr.addColorStop(1, rgba(L.c, 0)); ctx.fillStyle = gr; ctx.fillRect(L.x - L.r, L.y - L.r, L.r * 2, L.r * 2); }
  ctx.restore();
  // light grade in screen space: a gentle tint and a very soft vignette (at most 12 percent at the corners)
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const tint = shot.tint || set.tint;
  ctx.save(); ctx.globalCompositeOperation = "soft-light"; ctx.fillStyle = tint === "night" ? "rgba(120,140,220,0.18)" : tint === "cool" ? "rgba(170,200,230,0.10)" : "rgba(255,214,160,0.14)"; ctx.fillRect(0, 0, W, H); ctx.restore();
  const vg = ctx.createRadialGradient(W / 2, H * 0.45, H * 0.42, W / 2, H * 0.45, H * 0.85); vg.addColorStop(0, "rgba(40,30,40,0)"); vg.addColorStop(1, `rgba(40,30,40,${tint === "night" ? 0.16 : 0.1})`); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  // map QA info to screen coordinates
  const toS = (p) => [W / 2 + (p[0] - cx) * z, H / 2 + (p[1] - cy) * z];
  return info.map((a) => ({ ...a, feetS: a.feet.map(toS), headS: toS(a.head), handsS: a.hands.map(toS), cam }));
}

// ---- overlays
function cloudPath(g, x, y, rx, ry, bumps = 11) {
  const pts = []; for (let i = 0; i < bumps * 2; i++) { const a = (i / (bumps * 2)) * Math.PI * 2, k = i % 2 ? 1.0 : 1.09; pts.push([x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k]); } curve(g, pts, true);
}
function drawOverlay(g, env, p, t, frame, cast, info) {
  const [t0, t1] = p.at || [0, 99]; if (t < t0 || t > t1 + 0.35) return;
  const inK = clamp(spring(t - t0, { duration: 0.55, bounce: 0.22 }), 0, 1.15), outK = t > t1 ? 1 - smooth((t - t1) / 0.35) : 1, k = inK * outK; if (k <= 0.01) return;
  if (p.kind === "memory" || p.kind === "thought") {
    const rx = p.rx * k, ry = p.ry * k;
    // thought dots from the head
    if (p.from) for (let i = 0; i < 3; i++) { const u = (i + 1) / 4, px = lerp(p.from[0], p.x, u), py = lerp(p.from[1], p.y + p.ry * 0.7, u), r = (8 + i * 6) * clamp(k * 1.5 - i * 0.2, 0, 1); if (r > 0.5) { g.save(); g.beginPath(); g.arc(px, py, r, 0, Math.PI * 2); g.fillStyle = "#fffdf6"; g.fill(); g.lineWidth = 3; g.strokeStyle = "#3b2a2a"; g.stroke(); g.restore(); } }
    g.save(); g.shadowColor = "rgba(40,30,50,0.25)"; g.shadowBlur = 24; cloudPath(g, p.x, p.y, rx, ry); g.fillStyle = "#fffdf6"; g.fill(); g.restore();
    if (p.shot) { // a small moving scene inside the bubble
      g.save(); cloudPath(g, p.x, p.y, rx * 0.93, ry * 0.9); g.clip();
      const lt = (p.localT0 ?? 0) + (t - t0) * (p.speed ?? 1), sub = p.shot, cam = camAt(sub.cam, lt), z = cam.z, sw = W / z, sh = H / z;
      const sc = Math.max((rx * 2) / sw, (ry * 2) / sh) * (p.zoom ?? 1); // cover the bubble
      g.translate(p.x, p.y); g.scale(sc, sc); g.translate(-cam.x, -cam.y);
      drawShotWorld(g, env, sub, lt, frame, cast, cam);
      g.restore();
      // memory tint
      g.save(); cloudPath(g, p.x, p.y, rx * 0.93, ry * 0.9); g.clip(); g.globalCompositeOperation = "soft-light"; g.fillStyle = p.tone === "alt" ? "rgba(140,200,255,0.35)" : "rgba(255,200,120,0.45)"; g.fillRect(p.x - rx, p.y - ry, rx * 2, ry * 2); g.restore();
      if (p.label) { g.save(); g.font = "800 38px 'Nunito', sans-serif"; g.textAlign = "center"; g.lineWidth = 8; g.strokeStyle = "#fffdf6"; g.fillStyle = "#3b2a2a"; g.strokeText(p.label, p.x, p.y + ry * 0.78); g.fillText(p.label, p.x, p.y + ry * 0.78); g.restore(); }
    }
    g.save(); cloudPath(g, p.x, p.y, rx, ry); g.lineWidth = 4.5; g.strokeStyle = "#3b2a2a"; g.stroke(); g.restore();
    if (p.cross && t > p.cross) { const u = clamp((t - p.cross) / 0.25); g.save(); g.strokeStyle = "#e0604e"; g.lineWidth = 12; g.lineCap = "round"; g.beginPath(); g.moveTo(p.x - rx * 0.5, p.y - ry * 0.5); g.lineTo(p.x - rx * 0.5 + rx * u, p.y - ry * 0.5 + ry * u); g.stroke(); g.restore(); }
  }
  if (p.kind === "glow") { g.save(); g.globalCompositeOperation = "screen"; const gr = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r); gr.addColorStop(0, rgba(p.c, (p.a ?? 0.4) * k)); gr.addColorStop(1, rgba(p.c, 0)); g.fillStyle = gr; g.fillRect(p.x - p.r, p.y - p.r, p.r * 2, p.r * 2); g.restore(); }
  if (p.kind === "zz") { /* reserved */ }
}
