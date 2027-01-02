// The Anima brain (side view) from the repo's Gray Matter figure library (branch seven/dl-gm-library), drawn once to a PNG
// with the positions of its named parts. usage: make-brain.mjs BUNDLE.mjs OUTDIR
import fs from "node:fs"; import puppeteer from "puppeteer-core";
const B = await import(process.cwd() + "/" + process.argv[2]); const out = process.argv[3];
const C = { ev: (v) => (typeof v === "number" ? v : 0), cue: () => 0 };
const R = B.FIGURES.brain.views.side({ x: 40, y: 40, w: 920, h: 760 }, 0, {}, C);
const css = `${B.ISO_CSS || ""}${B.EXTRA_CSS || ""}`;
const b = await puppeteer.launch({ executablePath: process.env.CHROME, args: ["--no-sandbox"] }); const g = await b.newPage();
await g.setViewport({ width: 1000, height: 840 });
await g.setContent(`<style>html,body{margin:0;background:transparent}${css}</style><body class="iso" data-theme="light">${B.wrap(R.svg, 1000, 840)}</body>`);
await g.screenshot({ path: `${out}/anima-brain.png`, omitBackground: true });
fs.writeFileSync(`${out}/anima-brain.json`, JSON.stringify(R.anchor)); console.log(JSON.stringify(R.anchor)); await b.close();
