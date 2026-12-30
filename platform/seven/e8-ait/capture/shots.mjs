// Production captures. Real pages in Chromium; the reveal is a real mouse drag photographed step by step. Only change to a page: author names blurred, cookie bar hidden,
// third-party news photo and adverts hidden.
import { chromium } from "playwright"; import fs from "node:fs";
const out = process.argv[2]; fs.mkdirSync(out, { recursive: true }); const D = 3, W = 440; const J = {};
const b = await chromium.launch();
const open = async (url, css = "", w = W) => { const c = await b.newContext({ viewport: { width: w, height: 1300 }, deviceScaleFactor: D, locale: "en-US" }); const g = await c.newPage();
  await g.goto(url, { waitUntil: "domcontentloaded", timeout: 90000 }); await g.waitForTimeout(4500); if (css || url.includes("arxiv.org")) await g.addStyleTag({ content: ".ltx_authors{filter:blur(7px)}" + css }); /* only where a page needs it: some sites forbid injected styles */ await g.waitForTimeout(500); return g; };
const white = (g) => g.evaluate(() => { const L = [...document.querySelectorAll("span")].filter((e) => getComputedStyle(e).color === "rgb(255, 255, 255)" && e.innerText?.trim().length > 30 && e.closest("article,.ltx_page_main"));
  const top = L.filter((e) => !L.some((o) => o !== e && o.contains(e))); if (!top.length) return null; top.sort((a, b) => b.innerText.length - a.innerText.length); const e = top[0];
  const R = document.createRange(); R.selectNodeContents(e); const m = {}; for (const q of R.getClientRects()) { if (q.width < 2) continue; const k = Math.round((q.y + scrollY) / 6); const o = m[k] || (m[k] = [1e9, 1e9, 0, 0]); o[0] = Math.min(o[0], q.x); o[1] = Math.min(o[1], q.y + scrollY); o[2] = Math.max(o[2], q.right); o[3] = Math.max(o[3], q.bottom + scrollY); }
  // one box per printed line: small glyph boxes inside a line are merged into it
  const out = []; for (const l of Object.values(m).sort((a, b) => a[1] - b[1])) { const p = out.at(-1); if (p && l[1] < p[3] - 6) { p[0] = Math.min(p[0], l[0]); p[1] = Math.min(p[1], l[1]); p[2] = Math.max(p[2], l[2]); p[3] = Math.max(p[3], l[3]); } else out.push(l); } return out; });
// hero
{ const g = await open("https://arxiv.org/html/2505.16211v1", "html,body{overflow-x:hidden!important}"); const L = await white(g); const y0 = Math.max(0, L[0][1] - 420); await g.setViewportSize({ width: W, height: 1500 }); await g.evaluate((y) => scrollTo(0, y), y0); await g.waitForTimeout(700);
  const L2 = await white(g); const y = await g.evaluate(() => scrollY); const loc = L2.map((l) => [l[0], l[1] - y, l[2], l[3] - y].map((v) => +v.toFixed(1)));
  await g.mouse.move(5, 5); await g.screenshot({ path: `${out}/hero.png` });
  const box = { x: 0, y: Math.floor(loc[0][1] - 10), width: W, height: Math.ceil(loc.at(-1)[3] - loc[0][1] + 20) }; J.hero = { lines: loc, box, frames: 0, at: [] };
  await g.mouse.move(loc[0][0] + 1, loc[0][1] + 6); await g.mouse.down(); let n = 0;
  for (const l of loc) for (let k = 1; k <= 4; k++) { const x = l[0] + (l[2] - l[0] - 1) * k / 4; await g.mouse.move(x, (l[1] + l[3]) / 2); await g.screenshot({ path: `${out}/sel-${String(n).padStart(3, "0")}.jpg`, type: "jpeg", quality: 90, clip: box }); J.hero.at.push([+x.toFixed(1), +((l[1] + l[3]) / 2).toFixed(1)]); n++; }
  J.hero.frames = n; await g.screenshot({ path: `${out}/hero-sel.png` }); await g.mouse.up(); }
if (process.env.ONLY === "hero") { fs.writeFileSync(`${out}/hero.json`, JSON.stringify(J.hero)); console.log(JSON.stringify(J.hero).slice(0, 1500)); await b.close(); process.exit(0); }
// wall
J.wall = [];
for (const id of "2506.13901v1 2505.11718v1 2506.01324v1 2406.17241v3 2408.13940v3 2506.03074v1 2502.19918v2 2505.15075v1 2506.00418v1 2407.16803v3 2505.16211v1".split(" ")) try {
  const g = await open(`https://arxiv.org/html/${id}`); const L = await white(g); await g.evaluate((y) => scrollTo(0, y - 260), L[0][1]); await g.waitForTimeout(500); const y = await g.evaluate(() => scrollY); const M = await white(g), a = M[0], z = M.at(-1);
  await g.mouse.move(a[0] + 1, (a[1] + a[3]) / 2 - y); await g.mouse.down(); await g.mouse.move(z[2] - 1, (z[1] + z[3]) / 2 - y, { steps: 12 }); await g.mouse.up(); await g.screenshot({ path: `${out}/w-${id}.jpg`, type: "jpeg", quality: 85, clip: { x: 0, y: 0, width: W, height: 640 } });
  J.wall.push({ id, y: M.map((l) => l[1] - y) }); await g.context().close(); } catch (e) { console.log(id, String(e).slice(0, 200)); }
// sources
const find = (g, F) => g.evaluate((F) => { const w = document.createTreeWalker(document.body, 4); let all = "", m = []; while (w.nextNode()) { const n = w.currentNode; if (/^(SCRIPT|STYLE|NOSCRIPT)$/.test(n.parentElement.tagName)) continue; m.push([all.length, n]); all += n.data; }
  const s = all.replace(/[\u00a0\n]/g, " "); return Object.fromEntries(F.map((q) => { const k = s.indexOf(q); if (k < 0) return [q, null]; const at = (i) => { let j = m.length - 1; while (m[j][0] > i) j--; return [m[j][1], i - m[j][0]]; }; const R = document.createRange(); R.setStart(...at(k)); const e = at(k + q.length - 1); R.setEnd(e[0], e[1] + 1);
    return [q, [...R.getClientRects()].filter((z) => z.width > 1).map((z) => [z.x, z.y + scrollY, z.width, z.height].map((v) => +v.toFixed(1)))]; })); }, F);
for (const [id, url, css, F, w, h] of [
  ["icml", "https://blog.icml.cc/2026/03/18/on-violations-of-llm-review-policies/", "", ["On Violations of LLM Review Policies", "we desk-rejected 497 papers", "497", "506 unique reviewers", "instructions, visible only to an LLM", "two selected phrases", "explicitly agreed to not use LLMs"], 560, 4600],
  ["tc", "https://techcrunch.com/2025/07/06/researchers-seek-to-influence-peer-review-with-hidden-ai-prompts/", "figure,img,iframe,[class*=ad-]{display:none!important}", ["Researchers seek to influence peer review with hidden AI prompts", "it found 17 papers", "17 papers"], 560, 2200],
  ["icmlhome", "https://icml.cc/Conferences/2026", "[class*=cookie],[id*=cookie]{display:none!important}", ["ICML 2026"], 620, 1300]]) try {
  const g = await open(url, css, w); J[id] = { w, find: await find(g, F) }; await g.screenshot({ path: `${out}/${id}.png`, fullPage: true, clip: { x: 0, y: 0, width: w, height: Math.min(h, await g.evaluate(() => document.documentElement.scrollHeight)) } }); } catch (e) { console.log(id, String(e).slice(0, 300)); }
fs.writeFileSync(`${out}/shots.json`, JSON.stringify(J, null, 1)); console.log(JSON.stringify(J).slice(0, 3000)); await b.close();
