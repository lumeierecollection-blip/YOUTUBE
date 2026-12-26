/**
 * Local preview only (no browser): rasterise frames of bundle.mjs with resvg, CSS variables resolved to Anima's light
 * theme. The real capture is Chromium on the runner (capture.mjs). Usage:
 *   node preview-local.mjs <bundle.mjs> <timeline.json> <outdir> <resvg-module-dir> t1 t2 ... | thumb:wide thumb:vertical
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
const [bundle, tl, out, resvgDir, ...times] = process.argv.slice(2);
const B = await import(pathToFileURL(bundle).href);
const { Resvg } = createRequire(resvgDir + "/")("@resvg/resvg-js");
const T = JSON.parse(readFileSync(tl, "utf8"));
mkdirSync(out, { recursive: true });
const css = B.ISO_CSS + B.EXTRA_CSS;
const light = css.match(/\.iso\[data-theme="light"\]\{([^}]*)\}/)[1];
const dark = css.match(/\.iso\{([^}]*)\}/)[1];
const vars = {};
for (const block of [dark, light]) for (const m of block.matchAll(/--([\w-]+):([^;]+);/g)) vars[m[1]] = m[2].trim();
let flat = css.replace(/\.iso(\[data-theme="light"\])?\{[^}]*\}/g, "");
for (let k = 0; k < 3; k++) flat = flat.replace(/var\(--([\w-]+)\)/g, (_, n) => vars[n] ?? "#000");
flat = flat.replace(/filter:blur\([^)]*\);?/g, "").replace(/transform:[^;}]*;?/g, "");
for (const t of times) {
  let svg = t.startsWith("thumb:") ? B.frameSvg(0, T, { thumb: t.slice(6) }) : B.frameSvg(Number(t), T);
  svg = svg.replace(/(<svg[^>]*>)/, `$1<style>${flat}</style>`).replace(/'DM Sans','Inter',sans-serif/g, "Inter").replace(/'JetBrains Mono','DejaVu Sans Mono',monospace/g, "DejaVu Sans Mono");
  const png = new Resvg(svg, { font: { loadSystemFonts: true, defaultFontFamily: "Inter" }, fitTo: { mode: "width", value: 540 } }).render().asPng();
  const name = `${out}/f-${t.replace(":", "-")}.png`;
  writeFileSync(name, png);
  console.log(name);
}
