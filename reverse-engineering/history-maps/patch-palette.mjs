// Usage: node patch-palette.mjs <style> <demo/index.html>. Recolours the demo from config/map-palette.json; exits 1 if a key did not match (no silent no-op).
import fs from "node:fs";
const [style, file] = process.argv.slice(2);
const pal = JSON.parse(fs.readFileSync(new URL("../../config/map-palette.json", import.meta.url), "utf8"))[style];
if (!pal) { console.error("no palette for " + style); process.exit(1); }
let s = fs.readFileSync(file, "utf8"), n = 0;
const m = s.match(/const C = \{[\s\S]*?\};/);
if (!m) { console.error("const C block not found"); process.exit(1); }
let block = m[0];
for (const [k, v] of Object.entries(pal.const_C)) {
  const re = new RegExp("(\\b" + k + ':\\s*")#[0-9A-Fa-f]{6}(")');
  if (!re.test(block)) { console.error("key not in C: " + k); process.exit(1); }
  block = block.replace(re, `$1${v}$2`); n++;
}
s = s.replace(m[0], block);
for (const [a, b] of Object.entries(pal.replace_hex || {})) {
  if (!s.includes(a)) { console.error("hex not found: " + a); process.exit(1); }
  s = s.split(a).join(b); n++;
}
fs.writeFileSync(file, s); console.log("patched " + n + " colours in " + file);
