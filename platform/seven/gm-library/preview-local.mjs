/**
 * Local preview only (no browser): rasterise frames of bundle.mjs with resvg, CSS variables resolved to Anima's light theme.
 * The real capture is Chromium on the runner (capture.mjs). Usage:
 *   node preview-local.mjs <bundle.mjs> <plan.json> <timeline.json> <outdir> <resvg-module-dir> [--sheet cols] t1 t2 ... | thumb:wide thumb:vertical
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
const args = process.argv.slice(2);
const [bundle, planF, tl, out, resvgDir] = args;
let times = args.slice(5), cols = 0;
if (times[0] === "--sheet") { cols = +times[1]; times = times.slice(2); }
const B = await import(pathToFileURL(bundle).href);
const { Resvg } = createRequire(resvgDir + "/")("@resvg/resvg-js");
const T = JSON.parse(readFileSync(tl, "utf8")), PLAN = JSON.parse(readFileSync(planF, "utf8"));
mkdirSync(out, { recursive: true });
const css = B.ISO_CSS + B.EXTRA_CSS;
const light = css.match(/\.iso\[data-theme="light"\]\{([^}]*)\}/)[1];
const dark = css.match(/\.iso\{([^}]*)\}/)[1];
const vars = {};
for (const block of [dark, light]) for (const m of block.matchAll(/--([\w-]+):([^;]+);/g)) vars[m[1]] = m[2].trim();
let flat = css.replace(/\.iso(\[data-theme="light"\])?\{[^}]*\}/g, "");
for (let k = 0; k < 3; k++) flat = flat.replace(/var\(--([\w-]+)\)/g, (_, n) => vars[n] ?? "#000");
flat = flat.replace(/filter:blur\([^)]*\);?/g, "").replace(/transform:[^;}]*;?/g, "");
const pngs = [];
for (const t of times) {
  let svg = t.startsWith("thumb:") ? B.frameSvg(0, T, PLAN, { thumb: t.slice(6) }) : B.frameSvg(Number(t), T, PLAN);
  svg = svg.replace(/(<svg[^>]*>)/, `$1<style>${flat}</style>`).replace(/'DM Sans','Inter',sans-serif/g, "Inter").replace(/'JetBrains Mono','DejaVu Sans Mono',monospace/g, "DejaVu Sans Mono");
  const png = new Resvg(svg, { font: { loadSystemFonts: true, defaultFontFamily: "Inter" }, fitTo: { mode: "width", value: cols ? 360 : 540 } }).render().asPng();
  const name = `${out}/f-${t.replace(":", "-")}.png`;
  writeFileSync(name, png); pngs.push(name);
}
console.log(pngs.join("\n"));
