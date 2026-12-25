// Scene: the bedroom at night (overhead on the bed for P1, wide on the bed edge for P4). Moonlight through blinds, a lamp for P4.
import { W, H, wash, rgba, dark, light, rngFor, block, pencil, hatchArea, vignette, glow, rectP, polyP, pathSmooth } from "./common.mjs";
const INK = "#2d2534";
export const lightNight = { dir: [-0.6, 0.8], ink: INK, shadow: "#3a3f78", warm: "#e4ecff" };
export const lightLamp = { dir: [-0.8, 0.6], ink: INK, shadow: "#4a3f78", warm: "#ffe2b0" };
export function overheadBg(c) {
  wash(c, rectP(0, 0, W, H), "#b6bcd3", "bedsheet", { bbox: [0, 0, W, H], bloom: 0.2 });
  for (let i = 0; i < 5; i++) pencil(c, [[0, 280 + i * 330], [W * 0.4, 300 + i * 330 + 20], [W, 260 + i * 330]], INK, 1.4, 0.25);
  block(c, -20, -20, 1120, 150, "#4f4866", "headboard", INK);
  c.save(); pathSmooth(c, [[150, 260], [520, 150], [920, 270], [540, 540]], true, 0.8); c.restore();
  wash(c, (x) => pathSmooth(x, [[160, 250], [380, 160], [700, 160], [910, 260], [880, 500], [540, 545], [190, 520], [150, 400]], true, 0.5), "#e1e3ec", "pillow", { bbox: [150, 150, 920, 545], bloom: 0.1 });
  c.strokeStyle = rgba(INK, 0.8); c.lineWidth = 2.6; pathSmooth(c, [[160, 250], [380, 160], [700, 160], [910, 260], [880, 500], [540, 545], [190, 520], [150, 400]], true, 0.5); c.stroke();
  block(c, 880, -20, 220, 350, "#6a5e7e", "nightstand", INK); block(c, 916, 150, 150, 80, "#3a3346", "clock", INK);
  c.fillStyle = "#f0a66a"; c.font = "700 44px DejaVu Sans Mono"; c.textAlign = "center"; c.fillText("1:04", 991, 205); block(c, 930, 40, 62, 96, "#26232c", "phone", INK);
}
export function duvet(c) {
  const top = [[-20, 1110], [200, 1075], [420, 1120], [620, 1100], [820, 1075], [960, 1112], [1100, 1090]];
  const path = (x) => { x.beginPath(); x.moveTo(...top[0]); for (const p of top.slice(1)) x.lineTo(...p); x.lineTo(1100, 1960); x.lineTo(-20, 1960); x.closePath(); };
  wash(c, path, "#8790bb", "duvet", { bbox: [0, 1060, W, H], bloom: 0.22 }); hatchArea(c, (x) => { x.beginPath(); x.rect(0, 1500, W, 420); }, INK, 9, 0.12);
  c.strokeStyle = rgba(INK, 0.85); c.lineWidth = 3; c.beginPath(); c.moveTo(...top[0]); for (const p of top.slice(1)) c.lineTo(...p); c.stroke();
  wash(c, (x) => { x.beginPath(); x.moveTo(-20, 1110); for (const p of top.slice(1)) x.lineTo(...p); x.lineTo(1100, 1160); x.lineTo(-20, 1170); x.closePath(); }, "#e3e5ef", "fold", { bbox: [0, 1070, W, 1170], bloom: 0.08 });
  for (const yy of [1400, 1690]) pencil(c, [[80, yy], [500, yy - 60], [1040, yy + 10]], INK, 1.6, 0.35);
}
export function overheadFx(c) { for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(-200 + i * 190, 1960); c.lineTo(260 + i * 190, -40); c.lineTo(330 + i * 190, -40); c.lineTo(-130 + i * 190, 1960); c.closePath(); c.fillStyle = "rgba(230,236,255,0.11)"; c.fill(); } c.fillStyle = "rgba(42,45,90,0.10)"; c.fillRect(0, 0, W, H); vignette(c, 0.24, "#1e1e3a"); }
export function edgeBg(c) {
  wash(c, rectP(0, 0, W, H), "#8f8ca8", "wall", { bbox: [0, 0, W, H], bloom: 0.18 });
  block(c, 560, 120, 440, 560, "#a8b8dc", "window", INK); for (let i = 0; i < 13; i++) { c.fillStyle = "rgba(230,233,242,0.9)"; c.fillRect(578, 144 + i * 40, 404, 24); pencil(c, [[578, 168 + i * 40], [982, 168 + i * 40]], INK, 1.2, 0.35); }
  block(c, 110, 300, 250, 190, "#9aa7b8", "frame", INK); pencil(c, [[128, 470], [200, 400], [250, 440], [300, 380], [342, 430]], INK, 2, 0.5);
  wash(c, rectP(0, 1500, W, 420), "#7c6a6e", "floor", { bbox: [0, 1500, W, H] }); hatchArea(c, rectP(0, 1500, W, 420), INK, 10, 0.12);
  c.save(); c.beginPath(); c.ellipse(560, 1790, 520, 110, 0, 0, 7); c.fillStyle = "rgba(163,125,108,0.6)"; c.fill(); c.restore();
  block(c, -40, 1060, 760, 70, "#585071", "hb", INK); block(c, -40, 1130, 760, 190, "#c7cbe0", "mattress", INK); block(c, -40, 1290, 760, 230, "#9aa2c6", "bedside", INK); block(c, -40, 1520, 760, 40, "#4e4661", "base", INK);
  wash(c, (x) => pathSmooth(x, [[20, 1160], [160, 1110], [300, 1150], [180, 1250], [20, 1200]], true, 0.5), "#e3e5ef", "pil2", { bbox: [20, 1110, 300, 1250] });
  block(c, 800, 1290, 250, 230, "#6b5a6a", "stand", INK); block(c, 790, 1270, 270, 26, "#87748a", "standtop", INK);
  c.fillStyle = "#3e3640"; c.fillRect(895, 1200, 16, 74); wash(c, polyP([[850, 1210], [956, 1210], [930, 1110], [876, 1110]]), "#f1d3a2", "shade", { bbox: [850, 1110, 956, 1210] });
  glow(c, 905, 1180, 700, "#ffd8a0", 0.45);
}
export function edgeFx(c) { glow(c, 905, 1180, 900, "#ffd8a0", 0.12); vignette(c, 0.22, "#20203a"); }
