/**
 * Bundle the Anima kit (pinned clone) + scene.mjs into
 *   <out>/heart.html  : standalone page, window.seek(t) draws frame t, window.thumb(kind) draws a thumbnail
 *   <out>/bundle.mjs  : the same code as an ES module for Node (local previews, QC)
 * Usage: node build-page.mjs --anima <anima-dir> --timeline <timeline.json> --out <dir> [--fonts <dir>]
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; };
const ANIMA = resolve(arg("anima"));
const OUT = resolve(arg("out", "out"));
const TL = arg("timeline");
const FONTS = arg("fonts", resolve(HERE, "../../../../src/skills/remotion-render/public/fonts"));
mkdirSync(OUT, { recursive: true });

const strip = (src) => src.replace(/^import [^;]+;\s*$/gm, "").replace(/^export (?=(async )?function|const|let|class)/gm, "");
const kit = strip(readFileSync(join(ANIMA, "kit/iso-kit.mjs"), "utf8"));
const blob = strip(readFileSync(join(ANIMA, "kit/blob.mjs"), "utf8"));
const scene = strip(readFileSync(join(HERE, "scene.mjs"), "utf8"));
const code = `${kit}\n${blob}\n${scene}\n`;
writeFileSync(join(OUT, "bundle.mjs"), `${code}\nexport { frameSvg, heartModel, keyTimes, sceneAt, captionChunks, ISO_CSS, EXTRA_CSS, W, H };\n`);

if (TL) {
  const T = JSON.parse(readFileSync(TL, "utf8"));
  const font = (file, fam, weight) => existsSync(join(FONTS, file)) ? `@font-face{font-family:'${fam}';font-weight:${weight};src:url(data:font/woff2;base64,${readFileSync(join(FONTS, file)).toString("base64")}) format('woff2')}` : "";
  const fonts = font("DMSans-400.woff2", "DM Sans", 400) + font("DMSans-700.woff2", "DM Sans", 700) + font("JetBrainsMono-700.woff2", "JetBrains Mono", 700);
  const css = `${fonts}html,body{margin:0;padding:0;background:#FBFBFA;overflow:hidden}#stage{width:1080px;height:1920px}#stage.wide{width:1280px;height:720px}`;
  // ISO_CSS and BIO_CSS come from the kit itself (inlined below and injected at load)
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Gray Matter GM-S1: why your heart goes lub-dub (Anima figure)</title><style>${css}</style></head>
<body class="iso" data-theme="light"><div id="stage"></div>
<script type="module">
${code.replace(/<\/script/gi, "<\\/script")}
const T = ${JSON.stringify(T)};
const CH = captionChunks(T);
const st = document.createElement("style"); st.textContent = ISO_CSS + EXTRA_CSS; document.head.appendChild(st);
const stage = document.getElementById("stage");
window.TOTAL = T.total;
window.seek = (t) => { stage.className = ""; stage.innerHTML = frameSvg(t, T, { chunks: CH }); return heartModel(t, T).phase; };
window.thumb = (kind) => { stage.className = kind === "wide" ? "wide" : ""; stage.innerHTML = frameSvg(0, T, { thumb: kind }); };
window.textBoxes = () => [...document.querySelectorAll("[data-text]")].map((e) => { const r = e.getBoundingClientRect(); return { id: e.getAttribute("data-text"), x: r.x, y: r.y, w: r.width, h: r.height }; });
window.seek(0);
document.fonts.ready.then(() => { window.READY = true; });
</script></body></html>`;
  writeFileSync(join(OUT, "heart.html"), html);
  console.log(`wrote ${join(OUT, "heart.html")} (${(html.length / 1024).toFixed(0)} KB), total ${T.total.toFixed(2)} s`);
}
console.log(`wrote ${join(OUT, "bundle.mjs")}`);
