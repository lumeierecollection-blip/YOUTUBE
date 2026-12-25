// Pilot A sets: each is a static background (drawn once per shot and cached), front props that sit over the characters, and a light
// (key direction, shadow tint, rim colour, line weight) shared by every character in the shot so all surfaces are lit from one side.
// Muted, distinguishable palette; slightly atmospheric (haze, soft light pools, gentle vignette) but kept bright enough to read on a phone.
import { mixC, shade, smoothPath, P } from "./core.mjs";
const W = 1080, H = 1920;
const lin = (id, x1, y1, x2, y2, stops) => `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join("")}</linearGradient>`;
const rad = (id, cx, cy, r, stops, extra = "") => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}" gradientUnits="userSpaceOnUse"${extra}>${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join("")}</radialGradient>`;
const svg = (defs, body, w = W, h = H) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs>${defs}<filter id="bl4"><feGaussianBlur stdDeviation="4"/></filter><filter id="bl10" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="10"/></filter><filter id="bl24" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="24"/></filter></defs>${body}</svg>`;
const LN = "#3b2e2c";
const ol = (w = 2.2, c = LN) => `stroke="${c}" stroke-width="${w}" stroke-linejoin="round"`;
const vignette = (k = 0.18, c = "#1d1830") => `<rect width="${W}" height="${H}" fill="url(#vig)"/>` ;
const vigDef = (k = 0.2, c = "#1d1830") => rad("vig", W / 2, H * 0.48, H * 0.72, [[0.55, c, 0], [1, c, k]]);
const grainDef = `<filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="7"/><feColorMatrix type="matrix" values="0 0 0 0 0.5  0 0 0 0 0.45  0 0 0 0 0.42  0 0 0 0.07 0"/></filter>`;
const grain = `<rect width="${W}" height="${H}" filter="url(#grain)"/>`;

// ---------- bedroom at night (moonlight through blinds, a phone-glow and a clock)
function bedroom({ lamp = false } = {}) {
  const wall = lamp ? "#8b8aa8" : "#7d82a6", wall2 = lamp ? "#9c94a6" : "#8c90b2";
  let d = lin("wallg", 0, 0, 0, 1, [[0, shade(wall, -0.08)], [1, wall2]]) + rad("moon", 760, 380, 900, [[0, "#d6e0f5", 0.55], [1, "#d6e0f5", 0]]) + rad("lampg", 930, 1250, 760, [[0, "#ffd8a0", lamp ? 0.6 : 0], [1, "#ffd8a0", 0]]) + vigDef(0.22, "#20203a") + grainDef;
  let b = `<rect width="${W}" height="${H}" fill="url(#wallg)"/>`;
  // window with blinds (top right), moonlight
  b += `<rect x="560" y="120" width="440" height="560" fill="#5d6c96" ${ol(3)}/><rect x="578" y="138" width="404" height="524" fill="#a8b8dc"/>`;
  for (let i = 0; i < 13; i++) b += `<rect x="578" y="${144 + i * 40}" width="404" height="24" fill="#e3e6f0" opacity="0.9"/><line x1="578" y1="${168 + i * 40}" x2="982" y2="${168 + i * 40}" stroke="#8e94ac" stroke-width="2"/>`;
  b += `<rect x="560" y="120" width="440" height="560" fill="url(#moon)"/>`;
  // light bands from the blinds across the wall
  for (let i = 0; i < 6; i++) b += `<path d="M${560 - i * 10} ${720 + i * 62}L${120 - i * 30} ${980 + i * 70}L${120 - i * 30} ${1010 + i * 70}L${560 - i * 10} ${746 + i * 62}Z" fill="#dfe6fa" opacity="${lamp ? 0.08 : 0.16}"/>`;
  // picture frame, shelf
  b += `<rect x="110" y="300" width="250" height="190" fill="#6f7697" ${ol(2.4)}/><rect x="128" y="318" width="214" height="154" fill="#9aa7b8"/><path d="M128 472 L200 400 L250 440 L300 380 L342 430 L342 472Z" fill="#7c8a8e"/>`;
  b += `<rect x="90" y="640" width="330" height="22" rx="4" fill="#6c6080" ${ol(2)}/><rect x="120" y="580" width="34" height="60" fill="#c2a46a" ${ol(1.6)}/><rect x="160" y="592" width="26" height="48" fill="#8d6b5b" ${ol(1.6)}/><path d="M330 640 q 10 -70 40 -80 q 6 40 -10 80Z" fill="#6f8a66" ${ol(1.6)}/>`;
  if (lamp) b += `<rect width="${W}" height="${H}" fill="url(#lampg)"/>`;
  b += `<rect width="${W}" height="${H}" fill="url(#moon)" opacity="0.35"/>`;
  return { defs: d, body: b };
}
// ---------- the bed (front prop) for the lying shot: mattress, pillow, duvet over the body
export function bedNight() { // seen from above: she lies on her back, the moonlight from the blinds falls across the bed in bands
  let d = lin("sheet", 0, 0, 1, 1, [[0, "#c3c8dc"], [1, "#a9afcb"]]) + lin("duv", 0, 0, 0.3, 1, [[0, "#9aa4cc"], [1, "#7680aa"]]) + vigDef(0.24, "#1e1e3a") + grainDef;
  let b = `<rect width="${W}" height="${H}" fill="url(#sheet)"/>`;
  b += `<path d="M0 300 Q 400 360 1080 250 M0 1700 Q 500 1640 1080 1760" fill="none" stroke="#9aa0bd" stroke-width="3" opacity="0.6"/>`;
  b += `<rect x="-20" y="-20" width="1120" height="150" fill="#4f4866" ${ol(3)}/>`; // headboard edge
  b += `<path d="M150 260 Q 160 150 520 150 Q 900 150 920 270 Q 940 520 540 540 Q 170 545 150 420Z" fill="#e3e5ef" ${ol(2.8)}/><path d="M200 300 Q 520 270 880 300" fill="none" stroke="#b0b6cc" stroke-width="2.4"/>`; // pillow
  // nightstand top in the corner: the clock reads 1:04, the phone lies face down
  b += `<path d="M880 -20 L1100 -20 L1100 330 L880 330Z" fill="#6a5e7e" ${ol(3)}/><rect x="916" y="150" width="150" height="80" rx="12" fill="#3a3346" ${ol(2.6)}/><text x="991" y="205" font-family="DejaVu Sans Mono, monospace" font-size="44" font-weight="700" fill="#f0a66a" text-anchor="middle">1:04</text><rect x="930" y="40" width="62" height="96" rx="9" fill="#26232c" ${ol(2.2)}/>`;
  const duvet = () => `<path d="M-20 1110 C 200 1060 420 1130 620 1100 C 820 1070 960 1120 1100 1090 L1100 1960 L-20 1960Z" fill="url(#duv)" ${ol(3)}/><path d="M-20 1110 C 200 1060 420 1130 620 1100 C 820 1070 960 1120 1100 1090 L1100 1160 C 900 1180 700 1150 520 1170 C 330 1190 140 1150 -20 1180Z" fill="#e6e8f1" opacity="0.9"/><path d="M120 1400 Q 420 1330 900 1420 M60 1700 Q 500 1600 1060 1680" fill="none" stroke="#6b74a0" stroke-width="2.6" opacity="0.6"/>`;
  // moonlight bands across the bed (over everything, so they fall on her too)
  let bands = ""; for (let i = 0; i < 5; i++) bands += `<path d="M${-200 + i * 190} 1960 L${260 + i * 190} -40 L${330 + i * 190} -40 L${-130 + i * 190} 1960Z" fill="#e6ecff" opacity="0.11"/>`;
  return { defs: d, body: b, front: () => duvet(),
    fx: bands + `<rect width="${W}" height="${H}" fill="#2a2d5a" opacity="0.1"/>` + `<rect width="${W}" height="${H}" fill="url(#vig)"/>` + grain,
    light: { dir: [-0.6, 0.8], key: 0.9, shadowTint: "#3a3f78", rim: "#e4ecff", line: "#2c2632" } };
}
export function bedEdge() {
  const { defs, body } = bedroom({ lamp: true });
  let b = body;
  // floor, rug, bed along the bottom-left, nightstand with a lamp on the right
  b += `<path d="M0 1500 L1080 1500 L1080 1920 L0 1920Z" fill="#7c6a6e"/><path d="M0 1500 L1080 1500" ${ol(2)}/>`;
  b += `<ellipse cx="560" cy="1770" rx="520" ry="110" fill="#a37d6c" opacity="0.7"/>`;
  b += `<rect x="-40" y="1060" width="760" height="70" rx="10" fill="#585071" ${ol(3)}/>`; // headboard top behind
  b += `<rect x="-40" y="1130" width="760" height="190" fill="#c7cbe0" ${ol(2.6)}/><path d="M-40 1290 Q 300 1270 720 1300 L720 1520 L-40 1520Z" fill="#9aa2c6" ${ol(2.6)}/><path d="M-40 1520 L720 1520 L720 1560 L-40 1560Z" fill="#4e4661" ${ol(2.4)}/>`;
  b += `<path d="M20 1160 Q 160 1110 300 1150 Q 320 1240 180 1250 Q 40 1250 20 1200Z" fill="#e3e5ef" ${ol(2.4)}/>`; // pillow
  b += `<rect x="800" y="1290" width="250" height="230" fill="#6b5a6a" ${ol(2.6)}/><rect x="790" y="1270" width="270" height="26" fill="#87748a" ${ol(2.4)}/>`;
  b += `<rect x="895" y="1200" width="16" height="74" fill="#3e3640"/><path d="M850 1210 L956 1210 L930 1110 L876 1110Z" fill="#f1d3a2" ${ol(2.4)}/>`;
  b += `<rect x="830" y="1248" width="60" height="22" rx="5" fill="#2b2733" ${ol(1.8)}/>`;
  return { defs, body: b, front: () => "",
    fx: `<rect width="${W}" height="${H}" fill="url(#lampg)" opacity="0.45"/>` + `<rect width="${W}" height="${H}" fill="url(#vig)"/>` + grain,
    light: { dir: [-0.8, 0.6], key: 1, shadowTint: "#4a3f78", rim: "#ffe2b0", line: "#2e2530" } };
}
// ---------- cafe interior, afternoon (window behind, warm side light)
function cafeRoom(cam = "two") {
  let d = lin("cw", 0, 0, 0, 1, [[0, "#cdb79c"], [1, "#b79e84"]]) + lin("sky", 0, 0, 0, 1, [[0, "#cfe0e6"], [1, "#f3e3c4"]]) + rad("sun", 260, 600, 900, [[0, "#fff0cf", 0.55], [1, "#fff0cf", 0]]) + vigDef(0.16, "#3a2a24") + grainDef;
  let b = `<rect width="${W}" height="${H}" fill="url(#cw)"/>`;
  // big window across the back with the street outside (soft)
  b += `<rect x="40" y="380" width="1000" height="760" fill="url(#sky)" ${ol(3)}/>`;
  b += `<g filter="url(#bl4)" opacity="0.9"><rect x="60" y="640" width="260" height="420" fill="#c99a86"/><rect x="340" y="560" width="300" height="500" fill="#b8a98f"/><rect x="660" y="700" width="360" height="360" fill="#9fae9c"/>${[100, 180, 400, 480, 560, 720, 820, 920].map((x, i) => `<rect x="${x}" y="${i % 2 ? 640 : 720}" width="40" height="60" fill="#e9e2d2"/>`).join("")}<rect x="40" y="1000" width="1000" height="140" fill="#a7a39a"/><ellipse cx="800" cy="720" rx="150" ry="130" fill="#7f9a6a"/></g>`;
  b += `<rect x="40" y="380" width="1000" height="760" fill="url(#sun)"/>`;
  b += `<path d="M540 380 L540 1140 M40 760 L1040 760" stroke="#5b463c" stroke-width="12"/><rect x="40" y="380" width="1000" height="760" fill="none" stroke="#5b463c" stroke-width="16"/>`;
  b += `<rect x="0" y="1140" width="1080" height="40" fill="#8a6a54" ${ol(2.4)}/>`; // sill
  // pendant lamps and a plant
  b += `<path d="M300 0 L300 220 M780 0 L780 180" stroke="#3a2e2c" stroke-width="3"/><path d="M250 260 Q 300 200 350 260Z" fill="#2f4a46" ${ol(2.4)}/><path d="M730 220 Q 780 160 830 220Z" fill="#2f4a46" ${ol(2.4)}/><ellipse cx="300" cy="262" rx="22" ry="8" fill="#fff1cc"/><ellipse cx="780" cy="222" rx="22" ry="8" fill="#fff1cc"/>`;
  b += `<path d="M960 1140 L1060 1140 L1050 1060 L970 1060Z" fill="#b86a4e" ${ol(2)}/><path d="M1010 1060 q -60 -90 -40 -170 q 30 60 40 170 q 10 -110 50 -150 q 0 90 -50 150Z" fill="#6f8f5e" ${ol(2)}/>`;
  b += `<rect x="0" y="1180" width="1080" height="740" fill="#9a7a62"/>`;
  return { d, b };
}
export function cafe(cam, tableY = 1380) {
  const { d, b } = cafeRoom(cam);
  const table = cam === "two" ? `<path d="M40 ${tableY} L1040 ${tableY} L1060 ${tableY + 48} L20 ${tableY + 48}Z" fill="#c9a57e" ${ol(3)}/><path d="M20 ${tableY + 48} L1060 ${tableY + 48} L1060 ${tableY + 70} L20 ${tableY + 70}Z" fill="#8f6a4c" ${ol(2.4)}/><rect x="500" y="${tableY + 70}" width="80" height="600" fill="#5c4436" ${ol(2.4)}/>` : `<path d="M-20 ${tableY - 70} L1100 ${tableY - 70} L1100 ${tableY + 60} L-20 ${tableY + 60}Z" fill="#d3b089" ${ol(3)}/><path d="M-20 ${tableY - 50} L1100 ${tableY - 50}" stroke="#e6cba6" stroke-width="4" opacity="0.7"/><path d="M-20 ${tableY + 60} L1100 ${tableY + 60} L1100 1960 L-20 1960Z" fill="#8f6a4c" ${ol(3)}/><path d="M-20 ${tableY + 60} L1100 ${tableY + 60} L1100 ${tableY + 160} L-20 ${tableY + 160}Z" fill="#5e4535" opacity="0.35"/>`;
  const mugs = cam === "two" ? `<g transform="translate(0 ${tableY - 1330})"><path d="M612 1270 L668 1270 L664 1332 L616 1332Z" fill="#e8e2d6" ${ol(2.4)}/><path d="M668 1284 q 22 4 16 22 q -6 14 -18 10" fill="none" ${ol(4)}/><ellipse cx="640" cy="1272" rx="28" ry="7" fill="#7a5034" ${ol(2)}/></g>` : "";
  return { defs: d, body: b, front: () => table + mugs, fx: `<rect width="${W}" height="${H}" fill="#ffd9a0" opacity="0.07"/>` + `<rect width="${W}" height="${H}" fill="url(#vig)"/>` + grain,
    light: { dir: [0.78, 0.62], key: 1.05, shadowTint: "#6a4a6a", rim: "#fff2d2", line: "#3a2a26" } };
}
// ---------- street (long strip for the walk, plus fixed framings): morning or afternoon light
export const STREET_W = 4200;
export function streetStrip(time = "morning") {
  const sky = time === "morning" ? [["0", "#b9cfe0"], ["1", "#f2dcc0"]] : [["0", "#c3d3dc"], ["1", "#f3d6b0"]];
  let d = lin("ssky", 0, 0, 0, 1, sky) + lin("walkg", 0, 0, 0, 1, [[0, "#c9bba6"], [1, "#b2a28e"]]) + lin("roadg", 0, 0, 0, 1, [[0, "#7d7f86"], [1, "#6b6c72"]]) + grainDef;
  let far = `<rect width="${STREET_W}" height="${H}" fill="url(#ssky)"/>`;
  // far skyline (hazy)
  far += `<g opacity="0.55">${Array.from({ length: 26 }, (_, i) => { const x = i * 170, h = 300 + ((i * 97) % 220); return `<rect x="${x}" y="${900 - h}" width="150" height="${h + 200}" fill="${mixC("#9fb0c2", "#c7b9a8", (i % 3) / 3)}"/>`; }).join("")}</g>`;
  // shopfronts
  const cols = ["#c98e74", "#a9b39a", "#d7c3a1", "#8fa2b0", "#c7a2a0", "#b8a07c"];
  for (let i = 0; i < 12; i++) { const x = i * 360, c = cols[i % cols.length], top = 520 + ((i * 53) % 90);
    far += `<rect x="${x}" y="${top}" width="352" height="${1290 - top}" fill="${c}" ${ol(2.4)}/>`;
    for (let r = 0; r < 2; r++) for (let q = 0; q < 3; q++) far += `<rect x="${x + 36 + q * 100}" y="${top + 50 + r * 150}" width="70" height="100" fill="#e6e0d2" ${ol(1.8)}/><rect x="${x + 36 + q * 100}" y="${top + 50 + r * 150}" width="70" height="40" fill="#cfd9e0" opacity="0.6"/>`;
    // shop window + awning + door at street level
    far += `<rect x="${x + 24}" y="1020" width="220" height="250" fill="#bcc9cc" ${ol(2.4)}/><rect x="${x + 24}" y="1020" width="220" height="250" fill="#ffffff" opacity="0.18"/><rect x="${x + 262}" y="1040" width="70" height="230" fill="${shade(c, -0.35)}" ${ol(2.4)}/>`;
    far += `<path d="M${x + 14} 1000 L${x + 342} 1000 L${x + 330} 950 L${x + 26} 950Z" fill="${["#6d7f6a", "#8a5a4e", "#4f6378"][i % 3]}" ${ol(2.4)}/>`;
    for (let s = 0; s < 8; s++) far += `<path d="M${x + 26 + s * 40} 1000 l20 0 l-6 22 l-14 0Z" fill="#efe6d4" opacity="0.8"/>`;
  }
  // the cafe front (at x 600) gets its sign
  far += `<rect x="380" y="900" width="280" height="44" rx="6" fill="#3c4a46" ${ol(2)}/><text x="520" y="932" font-family="DejaVu Serif, serif" font-size="30" fill="#efe3c8" text-anchor="middle">corner café</text>`;
  // pavement and road
  far += `<rect x="0" y="1270" width="${STREET_W}" height="400" fill="url(#walkg)"/>${Array.from({ length: 30 }, (_, i) => `<path d="M${i * 150} 1270 L${i * 150 - 80} 1670" stroke="#9d8f7c" stroke-width="2" opacity="0.6"/>`).join("")}`;
  far += `<rect x="0" y="1650" width="${STREET_W}" height="30" fill="#d8cfc0" ${ol(2)}/><rect x="0" y="1680" width="${STREET_W}" height="240" fill="url(#roadg)"/>`;
  // crossing near the end of the walk (x 3300..3700): zebra stripes, signal pole
  for (let i = 0; i < 7; i++) far += `<rect x="${3420 + i * 60}" y="1690" width="36" height="230" fill="#e9e6de" opacity="0.9"/>`;
  return { defs: d, far };
}
export function streetNear(time = "morning") { // trees, lamp posts and the crossing signal, drawn over the background, under the characters
  let s = "";
  for (let i = 0; i < 9; i++) { const x = 200 + i * 470; s += `<rect x="${x - 10}" y="760" width="20" height="560" fill="#5b4a3e" ${ol(2)}/><g><ellipse cx="${x}" cy="720" rx="150" ry="170" fill="#7c9466" ${ol(2.4)}/><ellipse cx="${x - 50}" cy="660" rx="80" ry="70" fill="#93aa77"/><ellipse cx="${x + 60}" cy="760" rx="70" ry="60" fill="#6a8457"/></g><ellipse cx="${x}" cy="1330" rx="60" ry="12" fill="#5d5046" opacity="0.35"/>`; }
  s += `<rect x="3360" y="900" width="18" height="420" fill="#4a4d52" ${ol(2)}/><rect x="3330" y="880" width="78" height="120" rx="10" fill="#3b3e44" ${ol(2.4)}/>`;
  return s;
}
export function streetLight(time) { return time === "morning" ? { dir: [0.72, 0.69], key: 1.05, shadowTint: "#5a5a8a", rim: "#fff1d6", line: "#33282a" } : { dir: [0.8, 0.6], key: 1.05, shadowTint: "#6a4a6a", rim: "#ffe9c4", line: "#33282a" }; }
// ---------- Theo's kitchen, morning
export function kitchen() {
  let d = lin("kw", 0, 0, 0, 1, [[0, "#d9d2c0"], [1, "#c9bea8"]]) + rad("kwin", 300, 640, 760, [[0, "#fff6dc", 0.6], [1, "#fff6dc", 0]]) + vigDef(0.15, "#2a2a2a") + grainDef;
  let b = `<rect width="${W}" height="${H}" fill="url(#kw)"/>`;
  b += `<rect x="90" y="300" width="470" height="620" fill="#d7e6ee" ${ol(3)}/><path d="M325 300 L325 920 M90 610 L560 610" stroke="#f2ede3" stroke-width="14"/><rect x="90" y="300" width="470" height="620" fill="none" stroke="#f2ede3" stroke-width="18"/>`;
  b += `<g opacity="0.7"><ellipse cx="200" cy="520" rx="90" ry="70" fill="#9cb38a"/><rect x="360" y="420" width="160" height="180" fill="#c7b7a0"/></g>`;
  b += `<rect x="620" y="300" width="420" height="300" fill="#a9bba8" ${ol(2.6)}/><path d="M830 300 L830 600" ${ol(2.4)}/><circle cx="810" cy="450" r="7" fill="#6a5a4a"/><circle cx="850" cy="450" r="7" fill="#6a5a4a"/>`; // cabinets
  b += `<rect x="0" y="0" width="${W}" height="${H}" fill="url(#kwin)"/>`;
  const counter = `<rect x="0" y="1180" width="1080" height="40" fill="#e9e2d2" ${ol(2.6)}/><rect x="0" y="1220" width="1080" height="700" fill="#9ab0a2" ${ol(2.4)}/>${[0, 270, 540, 810].map((x) => `<rect x="${x + 16}" y="1250" width="238" height="300" rx="6" fill="none" ${ol(2)}/>`).join("")}<rect x="760" y="1080" width="120" height="100" rx="12" fill="#c4c0b8" ${ol(2.4)}/><path d="M880 1110 q 30 10 0 40" fill="none" ${ol(3)}/><path d="M130 1180 q 0 -60 60 -60 q 60 0 60 60Z" fill="#b8745a" ${ol(2.2)}/><ellipse cx="400" cy="1176" rx="50" ry="8" fill="#6a5a4a" opacity="0.25"/><path d="M372 1130 L428 1130 L424 1178 L376 1178Z" fill="#e7dccb" ${ol(2.4)}/>`;
  return { defs: d, body: b, front: () => counter, fx: `<rect width="${W}" height="${H}" fill="url(#vig)"/>` + grain, light: { dir: [0.75, 0.66], key: 1.05, shadowTint: "#5a5a7a", rim: "#fff6e0", line: "#33292a" } };
}
export { svg, vigDef, grainDef, grain, lin, rad, ol };
