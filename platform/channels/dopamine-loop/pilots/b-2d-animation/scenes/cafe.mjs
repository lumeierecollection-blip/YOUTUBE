// Scene: the café, afternoon: a window onto the street behind, warm side light, a table in front.
import { W, H, wash, rgba, dark, block, pencil, hatchArea, vignette, glow, rectP, polyP, pathSmooth } from "./common.mjs";
const INK = "#35262a";
export const lightCafe = { dir: [0.78, 0.62], ink: INK, shadow: "#6a4a6a", warm: "#fff2d2" };
export function bg(c) {
  wash(c, rectP(0, 0, W, H), "#cbb498", "cwall", { bbox: [0, 0, W, H] });
  wash(c, rectP(40, 380, 1000, 760), "#e6dfcc", "sky", { bbox: [40, 380, 1040, 1140], bloom: 0.25 });
  // the street outside, faint (far: light ink)
  for (const [x, y, w, h, col] of [[60, 640, 260, 420, "#d3ad9a"], [340, 560, 300, 500, "#c9bda4"], [660, 700, 360, 360, "#b4c0ae"]]) { wash(c, rectP(x, y, w, h), col, "out" + x, { bbox: [x, y, x + w, y + h], bloom: 0.1 }); c.strokeStyle = rgba(INK, 0.25); c.lineWidth = 1; c.strokeRect(x, y, w, h); for (let i = 0; i < 3; i++) { c.strokeStyle = rgba(INK, 0.2); c.strokeRect(x + 30 + i * 80, y + 50, 40, 60); } }
  glow(c, 800, 720, 160, "#8fa77a", 0.55); glow(c, 260, 600, 700, "#fff0cf", 0.45);
  c.strokeStyle = "#5b463c"; c.lineWidth = 12; c.beginPath(); c.moveTo(540, 380); c.lineTo(540, 1140); c.moveTo(40, 760); c.lineTo(1040, 760); c.stroke(); c.lineWidth = 16; c.strokeRect(40, 380, 1000, 760);
  block(c, 0, 1140, 1080, 40, "#8a6a54", "sill", INK);
  pencil(c, [[300, 0], [300, 220]], INK, 3, 0.8); pencil(c, [[780, 0], [780, 180]], INK, 3, 0.8);
  for (const [x, y] of [[300, 260], [780, 220]]) { wash(c, (q) => { q.beginPath(); q.moveTo(x - 50, y); q.quadraticCurveTo(x, y - 60, x + 50, y); q.closePath(); }, "#2f4a46", "lamp" + x, { bbox: [x - 50, y - 60, x + 50, y] }); glow(c, x, y + 10, 90, "#fff1cc", 0.5); }
  wash(c, polyP([[960, 1140], [1060, 1140], [1050, 1060], [970, 1060]]), "#b86a4e", "pot", { bbox: [960, 1060, 1060, 1140] }); for (const a of [-0.5, 0, 0.4]) pencil(c, [[1010, 1060], [1010 + Math.sin(a) * 90, 1060 - Math.cos(a) * 150]], "#4d6e45", 7, 0.9);
  wash(c, rectP(0, 1180, 1080, 740), "#9a7a62", "cfloor", { bbox: [0, 1180, W, H] }); hatchArea(c, rectP(0, 1180, 1080, 740), INK, 11, 0.1);
}
export function table(c, y, two) {
  if (two) { wash(c, polyP([[40, y], [1040, y], [1060, y + 48], [20, y + 48]]), "#c9a57e", "ttop", { bbox: [20, y, 1060, y + 48] }); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(20, y, 1040, 48);
    block(c, 20, y + 48, 1040, 22, "#8f6a4c", "tedge", INK); block(c, 500, y + 70, 80, 600, "#5c4436", "tleg", INK);
    const mx = 612, my = y - 60; wash(c, polyP([[mx, my], [mx + 56, my], [mx + 52, my + 62], [mx + 4, my + 62]]), "#e8e2d6", "mug", { bbox: [mx, my, mx + 56, my + 62] }); c.strokeStyle = INK; c.lineWidth = 2.4; c.strokeRect(mx + 2, my, 52, 62); }
  else { wash(c, rectP(-20, y - 70, 1120, 130), "#d3b089", "ttop2", { bbox: [0, y - 70, W, y + 60] }); pencil(c, [[-20, y - 70], [1100, y - 70]], INK, 3, 0.9); block(c, -20, y + 60, 1120, 1000, "#8f6a4c", "tfront", INK); hatchArea(c, rectP(0, y + 60, W, 200), INK, 8, 0.2); }
}
export function fx(c) { c.fillStyle = "rgba(255,217,160,0.07)"; c.fillRect(0, 0, W, H); vignette(c, 0.16, "#3a2a24"); }
