#!/usr/bin/env node
// Character sheet for the prototype (issue #22): the person in the poses the film uses, drawn by the same code as the film, on a
// neutral ground, with the palette. Front views only (the film never turns the person). Usage: sheets.mjs <out-dir>
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { createCanvas } from "@napi-rs/canvas";
import { drawFigure } from "./art/figure.mjs";
import { PAL } from "./art/kit.mjs";
const out = process.argv[2]; mkdirSync(out, { recursive: true });
const cell = (fn) => { const cv = createCanvas(540, 720), c = cv.getContext("2d"); c.fillStyle = "#b9b6ae"; c.fillRect(0, 0, 540, 720); fn(c); return cv; };
const full = [["Scrolling, absorbed", { look: 1, headDrop: 0.6, thumb: 0.5 }], ["Head dropped, shoulders up", { look: 1, headDrop: 0.9, shoulders: 1 }],
  ["Phone lowered, screen off", { look: 0.5, headDrop: 0.3, phoneY: 70, phoneOn: 0 }], ["Looking up at the room", { look: 0, headDrop: 0, headTurn: -0.25, phoneY: 70, phoneOn: 0 }]];
full.forEach(([name, p], i) => writeFileSync(join(out, `pose-${i + 1}.png`), cell((c) => drawFigure(c, { x: 270, y: 560, s: 1.25, ...p }, { lit: 0.8 })).toBuffer("image/png")));
const faces = [["Absorbed", { look: 1, headDrop: 0.5 }], ["Tired, half-closed", { look: 1, blink: 0.6, headDrop: 0.7 }], ["Flat", { look: 0.5, headDrop: 0.2 }],
  ["Quiet recognition", { look: 0, headTurn: -0.25 }], ["Eyes closed", { look: 0.2, blink: 1 }]];
faces.forEach(([name, p], i) => writeFileSync(join(out, `face-${i + 1}.png`), cell((c) => { c.translate(270, 360); c.scale(3.2, 3.2); c.translate(0, 270); drawFigure(c, { x: 0, y: 0, s: 1, phoneOn: 0.6, ...p }, { lit: 0.6 }); }).toBuffer("image/png")));
const sw = createCanvas(1080, 160), s = sw.getContext("2d"); Object.entries(PAL).slice(0, 18).forEach(([k, v], i) => { s.fillStyle = v; s.fillRect(10 + i * 59, 20, 52, 120); });
writeFileSync(join(out, "palette.png"), sw.toBuffer("image/png"));
writeFileSync(join(out, "labels.json"), JSON.stringify({ poses: full.map((x) => x[0]), faces: faces.map((x) => x[0]) }));
console.log("sheets ok");
