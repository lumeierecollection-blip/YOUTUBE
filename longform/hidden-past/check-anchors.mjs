// offline check: every anchor in the plan matches a word of the script
import fs from "node:fs";
const { default: plan } = await import("./plan.mjs");
const script = JSON.parse(fs.readFileSync(new URL("../../production/LF-HP-20261231/script.json", import.meta.url)));
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9']/g, ""), bad = [];
const check = (a) => {
  const m = /^(p\d\d)(?::([^+\-#]+))?(?:#(\d+))?([+-][\d.]+)?$/.exec(a), p = m && script.paragraphs.find((x) => x.id === m[1]);
  if (!p) return bad.push(a);
  if (m[2] && !/^\d*\.\d+$/.test(m[2])) { const hits = p.text.split(/\s+/).filter((w) => norm(w).startsWith(norm(m[2]))); if (!hits[(+m[3] || 1) - 1]) bad.push(a); }
};
const pos = (a) => { const m = /^(p\d\d)(?::([^+\-#]+))?(?:#(\d+))?([+-][\d.]+)?$/.exec(a); const p = script.paragraphs.find((x) => x.id === m[1]); let i = 0; if (m[2]) { let n = 0; i = p.text.split(/\s+/).findIndex((w) => norm(w).startsWith(norm(m[2])) && ++n === (+m[3] || 1)); } return +m[1].slice(1) * 1000 + i; };
for (const s of plan) { check(s.start); s.cam.forEach((c) => check(c.at)); s.els.forEach((e) => { if (e.at) check(e.at); }); let last = 0; for (const c of s.cam.slice(1)) { if (!bad.includes(c.at)) { if (pos(c.at) < last) bad.push("camera order " + s.id + " " + c.at); last = pos(c.at); } } }
console.log(bad.length ? bad.join("\n") : "all anchors ok"); process.exit(bad.length ? 1 : 0);
