// Scene: Theo's kitchen, morning light from the window, the counter in front of him.
import { W, H, wash, rgba, block, pencil, hatchArea, vignette, glow, rectP } from "./common.mjs";
const INK = "#33292a";
export const lightKitchen = { dir: [0.75, 0.66], ink: INK, shadow: "#5a5a7a", warm: "#fff6e0" };
export function bg(c) {
  wash(c, rectP(0, 0, W, H), "#d6cfbd", "kwall", { bbox: [0, 0, W, H] });
  block(c, 90, 300, 470, 620, "#d7e6ee", "kwin", INK); glow(c, 200, 520, 110, "#9cb38a", 0.6); c.strokeStyle = "#f2ede3"; c.lineWidth = 14; c.beginPath(); c.moveTo(325, 300); c.lineTo(325, 920); c.moveTo(90, 610); c.lineTo(560, 610); c.stroke();
  block(c, 620, 300, 420, 300, "#a9bba8", "cab", INK); pencil(c, [[830, 300], [830, 600]], INK, 2.4, 0.8); glow(c, 300, 640, 760, "#fff6dc", 0.55);
}
export function counter(c) {
  block(c, 0, 1180, 1080, 40, "#e9e2d2", "ctop", INK); block(c, 0, 1220, 1080, 700, "#9ab0a2", "cdoors", INK); for (const x of [0, 270, 540, 810]) { c.strokeStyle = "rgba(51,41,42,0.6)"; c.lineWidth = 2; c.strokeRect(x + 16, 1250, 238, 300); }
  hatchArea(c, rectP(0, 1220, W, 90), INK, 8, 0.2); block(c, 760, 1080, 120, 100, "#c4c0b8", "kettle", INK); block(c, 376, 1130, 52, 48, "#e7dccb", "kmug", INK);
}
export function fx(c) { vignette(c, 0.15, "#2a2a2a"); }
