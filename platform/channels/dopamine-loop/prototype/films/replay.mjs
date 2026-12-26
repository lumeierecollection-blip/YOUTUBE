// "The Conversation You Keep Replaying" (Dopamine Loop Short 1 of 5). Bedroom at night; the conversation plays on the wall above the bed
// like a projection, the same three drawings looping with a rewind between, then more copies on the ceiling. The claim shot is the memory
// itself, from behind the lead's shoulder: the friend is warm and laughing. The ending turns the projection round: their side of it.
import { W, H, PAL, rgba, glow, createCanvas, shape } from "../art/kit.mjs";
import { drawRoom, GEO } from "../art/room.mjs";
import { drawFigure } from "../art/figure.mjs";
import { CAFE, paintCafe, paintCafeTable } from "../art/sets.mjs";
import { step, flick, loop, toScreen, applyCam, gradeLayer, canvas, plate, drawPlate, describer } from "../engine.mjs";
const SEAT = { x: GEO.seat[0], y: GEO.seat[1] - 90, s: 1.05 };
const WIDE = { x: 540, y: 990, z: 1.04 };
const FRIEND_COL = { hoodie: "#a8613f", hoodieDark: "#7a4430", pants: "#33343a", skin: "#a87b5c", hair: "#241a16" };
// the conversation as three drawings of the friend: talking, a pause, a laugh. Cold = the replayed version (unsure, looking away);
// warm = how it went for them.
const FRIEND = { cold: [{ smile: 0.1, look: 0.2, headTurn: 0.1 }, { smile: -0.2, look: 0.45, headTurn: 0.45, headTilt: 0.4 }, { smile: 0, look: 0.6, headTurn: 0.3, headDrop: 0.3 }],
  warm: [{ smile: 0.5, look: 0.15, headTurn: 0 }, { smile: 0.9, look: 0.05, headTilt: -0.3 }, { smile: 1.2, look: 0.0, headDrop: -0.3, headTilt: 0.2 }] };
const CARDS = [[250, 600, 750, 881], [70, 150, 420, 347], [640, 120, 1010, 328], [330, 380, 700, 588], [790, 450, 1040, 590]];
export const SHOTS = {
  awake: { cam: WIDE, at: SEAT, pose: (t, c) => ({ look: 0.05, headDrop: 0, headTilt: 0.35, phoneOn: 0, phoneY: 40, blink: t > 1.3 && t < 1.45 ? 1 : 0, breath: Math.round(Math.sin(t * 1.3)) }),
    sym: (t, c) => ({ cards: [step(t, c.ended - 0.3, 0.6, 3)], phase: [loop(t, 1.5, 3)], warm: 0, rew: 0 }) },
  loop: { cam: { x: 500, y: 860, z: 1.5 }, at: SEAT, pose: (t, c) => ({ look: 0.05, headDrop: 0, headTilt: 0.35 - 0.1 * flick(t, c.again, 0.8), phoneOn: 0, phoneY: 40, blink: t > 2.2 && t < 2.35 ? 1 : 0 }),
    sym: (t, c) => { const P = 1.1; return { cards: [1], phase: [loop(t, P, 3)], warm: 0, rew: (t % P) > P - 0.2 ? 1 : 0 }; } },
  multiply: { cam: WIDE, at: SEAT, pose: (t, c) => ({ look: 0.1, headDrop: 0.15, headTilt: 0.2, s: 1 - 0.12 * step(t, c.common, 1.2, 2), phoneOn: 0, phoneY: 40, shoulders: 0.6 }),
    sym: (t, c) => ({ cards: CARDS.map((_, i) => (i === 0 ? 1 : step(t, c.start + i * 0.45, 0.3, 2))), phase: CARDS.map((_, i) => loop(t + i * 0.37, 1.1 + i * 0.13, 3)), warm: 0, rew: 0 }) },
  cafe: { cam: { x: 540, y: 1100, z: 1.0 }, at: { ...CAFE.lead, stance: "seat", back: true, colors: null }, pose: (t, c) => ({ headTilt: 0.1 * flick(t, c.laugh, 1.2), shoulders: -0.3 * flick(t, c.laugh, 1.2) }),
    sym: (t, c) => { const k = step(t, c.laugh - 0.3, 0.9, 3); return { friend: k < 0.34 ? 0 : k < 0.67 ? 1 : 2, warm: 1 }; } },
  both: { cam: { x: 520, y: 900, z: 1.32 }, at: SEAT, pose: (t, c) => { const u = step(t, c.theirs, 0.8, 3); return { look: 0.05, headDrop: 0, headTilt: 0.3 - 0.3 * u, smile: 0.35 * step(t, c.theirs + 1.0, 0.6, 2), phoneOn: 0, phoneY: 40, shoulders: -0.4 * u, blink: t > c.theirs + 1.8 && t < c.theirs + 1.95 ? 1 : 0 }; },
    sym: (t, c) => { const w = step(t, c.theirs - 0.1, 0.9, 3); return { cards: [1], phase: [w > 0 ? 2 : loop(t, 1.2, 3)], warm: w, rew: w > 0 && w < 1 ? 1 : 0 }; }, calm: true },
};
export const describe = describer(SHOTS);
export const LAYERS = ["bg", "back", "char", "light"], SOFT = [], BLUR = { back: 1 };
const dark = (d) => (d.shotId === "cafe" ? 0.12 : d.calm ? 0.44 - 0.1 * (d.sym.warm || 0) : 0.5 + ((d.sym.cards || []).filter((v) => v > 0).length - 1) * 0.035);
// the memory as a picture: the cafe, the friend in one of three drawings, the table, the lead's back; cold versions are grey and blue
const CARD_CACHE = new Map();
function memory(phase, warm, full = false) {
  const key = phase + "|" + warm + "|" + full; if (CARD_CACHE.has(key)) return CARD_CACHE.get(key);
  const cv = createCanvas(W, H), c = cv.getContext("2d"); c.drawImage(plate("cafe", paintCafe), 0, 0, W, H);
  const fr = (warm >= 0.5 ? FRIEND.warm : FRIEND.cold)[phase];
  drawFigure(c, { ...CAFE.friend, stance: "seat", holds: "cup", cupCol: "#b9c4c9", phoneOn: 0, colors: FRIEND_COL, boil: phase, ...fr }, { lit: 0 });
  paintCafeTable(c, warm);
  if (!full) drawFigure(c, { ...CAFE.lead, stance: "seat", back: true, boil: 1 }, { lit: 0 });
  if (warm < 1) { c.save(); c.globalCompositeOperation = "saturation"; c.fillStyle = rgba("#808080", 1 - warm * 0.9); c.fillRect(0, 0, W, H);
    c.globalCompositeOperation = "multiply"; c.fillStyle = rgba("#7b8ba0", 0.55 * (1 - warm)); c.fillRect(0, 0, W, H); c.restore(); }
  CARD_CACHE.set(key, cv); return cv;
}
// one projected card on the walls: the cafe cropped to a wide frame, a pale edge, a rewind tear when rew
function card(c, r, a, phase, warm, rew, boil) {
  const [x0, y0, x1, y1] = r, w = x1 - x0, h = y1 - y0, src = memory(phase, warm), sx = 80, sy = 770, sw = 960, sh = 540;
  c.save(); c.globalAlpha = a * (0.55 + 0.3 * warm); glow(c, (x0 + x1) / 2, (y0 + y1) / 2, w * 0.8, warm > 0.5 ? "#ffcf8a" : "#9fb0c2", 0.12);
  if (!rew) c.drawImage(src, sx, sy, sw, sh, x0, y0, w, h);
  else for (let i = 0; i < 6; i++) { const off = ((i * 37 + boil * 11) % 5 - 2) * w * 0.03; c.drawImage(src, sx, sy + i * sh / 6, sw, sh / 6, x0 + off, y0 + i * h / 6, w, h / 6 + 1); }
  c.globalAlpha = a * 0.7; c.strokeStyle = rgba("#dfe7ee", 0.55); c.lineWidth = 2; c.strokeRect(x0, y0, w, h);
  if (rew) { c.fillStyle = rgba("#eef2f5", 0.35); for (let i = 0; i < 3; i++) c.fillRect(x0, y0 + h * (0.2 + 0.27 * ((i + boil) % 3)), w, 2.5); }
  c.restore();
}
export function drawLayer(layer, d) {
  const [cv, c] = canvas(), cam = d.cam, k = dark(d), s = d.sym;
  if (d.shotId === "cafe") {
    if (layer === "bg") { drawPlate(c, cam, plate("cafe", paintCafe)); gradeLayer(c, k, "#2a1d16"); return cv; }
    if (layer === "back") { c.save(); applyCam(c, cam); drawFigure(c, { ...CAFE.friend, stance: "seat", holds: "cup", cupCol: "#b9c4c9", phoneOn: 0, colors: FRIEND_COL, boil: d.symBoil, ...FRIEND.warm[s.friend] }, { lit: 0 }); paintCafeTable(c, 1); c.restore(); gradeLayer(c, k * 0.8, "#2a1d16"); return cv; }
    if (layer === "char") { c.save(); applyCam(c, cam); drawFigure(c, d.pose, { lit: 0 }); const L = CAFE.lead; // the chair back over the lead's lower back and legs
      shape(c, [[L.x - 190, L.y - 60], [L.x + 190, L.y - 60], [L.x + 200, H + 200], [L.x - 200, H + 200]], "#4a3324", { w: 3.4, boil: 80, tension: 0.05 });
      shape(c, [[L.x - 200, L.y - 110], [L.x + 200, L.y - 110], [L.x + 200, L.y - 50], [L.x - 200, L.y - 50]], "#6b4a35", { w: 3.4, boil: 81, tension: 0.05 });
      c.restore(); gradeLayer(c, 0.32, "#1c1612"); return cv; }
    const p = toScreen(cam, [560, 640]); glow(c, p[0], p[1], 600, "#ffcf8a", 0.1); return cv;
  }
  if (layer === "bg") { drawRoom(c, cam); gradeLayer(c, k); return cv; }
  if (layer === "back") { c.save(); applyCam(c, cam); (s.cards || []).forEach((a, i) => a > 0 && card(c, CARDS[i], a, s.phase[i] ?? 0, s.warm, s.rew, d.symBoil + i)); c.restore(); return cv; }
  if (layer === "char") { c.save(); applyCam(c, cam); drawFigure(c, d.pose); c.restore(); gradeLayer(c, k * 0.85 + 0.2 * (1 - (d.pose.phoneOn ?? 1)) - 0.08 * (s.cards?.[0] || 0)); return cv; }
  if (layer === "light") {
    const face = toScreen(cam, [d.pose.x, d.pose.y - 270 * d.pose.s]), on = s.cards?.[0] || 0;
    if (on) glow(c, face[0], face[1], 150 * cam.z, s.warm > 0.5 ? "#ffcf8a" : "#9fb0c2", 0.1 + 0.06 * s.warm);
    const w = toScreen(cam, [70, 860]); glow(c, w[0], w[1], 170 * cam.z, PAL.sodium, d.calm ? 0.12 : 0.07);
    if (d.calm && s.warm) { const m = toScreen(cam, [500, 740]); glow(c, m[0], m[1], 420 * cam.z, "#ffcf8a", 0.08 * s.warm); }
    return cv;
  }
  throw new Error("layer " + layer);
}
export function keyOf(layer, d) {
  const s = d.sym, k = dark(d).toFixed(3);
  if (layer === "bg") return d.shotId + "|" + k;
  if (layer === "back") return d.shotId === "cafe" ? JSON.stringify([s.friend, d.symBoil]) : !(s.cards || []).some((v) => v > 0) ? "empty" : JSON.stringify([d.shotId, s, d.symBoil]);
  if (layer === "char") return JSON.stringify([d.shotId, d.pose, d.shotId === "cafe" ? 0 : k, s.cards?.[0] || 0]);
  return JSON.stringify([d.shotId, d.calm, s.warm > 0.5, (s.cards?.[0] || 0) > 0, d.pose?.s, d.shotId === "cafe" ? 0 : 1]);
}
