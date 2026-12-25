// Scene: the street (afternoon outside the café for P2, morning walk and crossing for P5-P7). Painted as one long strip; the camera slides on it.
import { W, H, wash, rgba, dark, light, mixC, rngFor, block, pencil, hatchArea, vignette, glow, rectP, polyP } from "./common.mjs";
const INK = "#33282a";
export const STRIP_W = 4200;
export const lightStreet = (time) => time === "morning" ? { dir: [0.72, 0.69], ink: INK, shadow: "#5a5a8a", warm: "#fff1d6" } : { dir: [0.8, 0.6], ink: INK, shadow: "#6a4a6a", warm: "#ffe9c4" };
export function strip(c, time) {
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, time === "morning" ? "#bcd0de" : "#c6d4db"); g.addColorStop(1, time === "morning" ? "#f1dcc2" : "#f2d6b2"); c.fillStyle = g; c.fillRect(0, 0, STRIP_W, H);
  const r = rngFor("clouds"); for (let i = 0; i < 14; i++) { const x = r() * STRIP_W, y = 80 + r() * 300; glow(c, x, y, 120 + r() * 120, "#ffffff", 0.35); }
  for (let i = 0; i < 26; i++) { const x = i * 170, h = 300 + ((i * 97) % 220); c.fillStyle = rgba(mixC("#9fb0c2", "#c7b9a8", (i % 3) / 3), 0.5); c.fillRect(x, 900 - h, 150, h + 200); }
  const cols = ["#c98e74", "#a9b39a", "#d7c3a1", "#8fa2b0", "#c7a2a0", "#b8a07c"];
  for (let i = 0; i < 12; i++) { const x = i * 360, col = cols[i % 6], top = 520 + ((i * 53) % 90);
    block(c, x, top, 352, 1290 - top, col, "shop" + i, INK, 0.8); hatchArea(c, rectP(x + 300, top, 52, 1290 - top), INK, 7, 0.18);
    for (let rr = 0; rr < 2; rr++) for (let q = 0; q < 3; q++) block(c, x + 36 + q * 100, top + 50 + rr * 150, 70, 100, "#e6e0d2", `w${i}${rr}${q}`, INK, 0.5);
    block(c, x + 24, 1020, 220, 250, "#c2cdd0", "sw" + i, INK, 0.8); block(c, x + 262, 1040, 70, 230, dark(col, 0.35), "door" + i, INK, 0.8);
    wash(c, polyP([[x + 14, 1000], [x + 342, 1000], [x + 330, 950], [x + 26, 950]]), ["#6d7f6a", "#8a5a4e", "#4f6378"][i % 3], "awn" + i, { bbox: [x + 14, 950, x + 342, 1000] });
    for (let s = 0; s < 8; s++) { c.fillStyle = "rgba(239,230,212,0.8)"; c.beginPath(); c.moveTo(x + 26 + s * 40, 1000); c.lineTo(x + 46 + s * 40, 1000); c.lineTo(x + 40 + s * 40, 1022); c.lineTo(x + 32 + s * 40, 1022); c.fill(); } }
  block(c, 380, 900, 280, 44, "#3c4a46", "sign", INK); c.fillStyle = "#efe3c8"; c.font = "30px DejaVu Serif"; c.textAlign = "center"; c.fillText("corner café", 520, 932);
  wash(c, rectP(0, 1270, STRIP_W, 400), "#c4b6a1", "pave", { bbox: [0, 1270, STRIP_W, 1670] }); for (let i = 0; i < 30; i++) pencil(c, [[i * 150, 1270], [i * 150 - 80, 1670]], INK, 1.5, 0.3);
  block(c, 0, 1650, STRIP_W, 30, "#d8cfc0", "kerb", INK); wash(c, rectP(0, 1680, STRIP_W, 240), "#74767d", "road", { bbox: [0, 1680, STRIP_W, H] });
  for (let i = 0; i < 7; i++) { c.fillStyle = "rgba(233,230,222,0.9)"; c.fillRect(3420 + i * 60, 1690, 36, 230); }
  for (let i = 0; i < 9; i++) { const x = 200 + i * 470; block(c, x - 10, 760, 20, 560, "#5b4a3e", "trunk" + i, INK); for (const [dx, dy, rx, ry, col] of [[0, -40, 150, 170, "#7c9466"], [-50, -100, 80, 70, "#93aa77"], [60, 0, 70, 60, "#6a8457"]]) { c.save(); c.beginPath(); c.ellipse(x + dx, 760 + dy, rx, ry, 0, 0, 7); c.fillStyle = col; c.fill(); c.clip(); hatchArea(c, rectP(x + dx, 760 + dy - ry, rx, ry * 2), INK, 8, 0.15); c.restore(); }
    c.beginPath(); c.ellipse(x, 720, 150, 170, 0, 0, 7); c.strokeStyle = rgba(INK, 0.7); c.lineWidth = 2.2; c.stroke(); c.beginPath(); c.ellipse(x, 1330, 60, 12, 0, 0, 7); c.fillStyle = "rgba(93,80,70,0.3)"; c.fill(); }
  block(c, 3360, 900, 18, 420, "#4a4d52", "pole", INK); block(c, 3330, 880, 78, 120, "#3b3e44", "signal", INK);
}
export function fx(c, time, close) { c.fillStyle = time === "morning" ? "rgba(255,226,184,0.06)" : "rgba(255,207,154,0.08)"; c.fillRect(0, 0, W, H); vignette(c, close ? 0.2 : 0.14, "#2a2430"); }
