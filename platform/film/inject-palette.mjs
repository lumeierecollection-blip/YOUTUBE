// Usage: node inject-palette.mjs <channel> <index.html>. Replaces the /*PAL*/ block with config/film-palette.json[channel]; exits 1 if missing.
import fs from "node:fs";
const [ch, file] = process.argv.slice(2);
const pal = JSON.parse(fs.readFileSync(new URL("../../config/film-palette.json", import.meta.url), "utf8"))[ch];
if (!pal) { console.error("no film palette for " + ch); process.exit(1); }
const s = fs.readFileSync(file, "utf8");
const re = /\/\*PAL\*\/[\s\S]*?\/\*PAL\*\//;
if (!re.test(s)) { console.error("PAL markers not found"); process.exit(1); }
fs.writeFileSync(file, s.replace(re, "/*PAL*/" + JSON.stringify(pal) + "/*PAL*/"));
console.log("palette injected for " + ch);
