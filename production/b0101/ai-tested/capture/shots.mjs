// The real page: Wikipedia's article on Alexandr Wang. Changes: footnote marks removed, some sections and the 'supports a ban' sentences left out, the slur masked; tall window. Writes blog.jpg and the on-page rectangles of the quoted words.
import { chromium } from "playwright"; import fs from "node:fs";
const out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
const URL_ = "https://en.wikipedia.org/wiki/Alexandr_Wang?useskin=minerva";
const Q = ["American entrepreneur", "chief AI officer of Meta Platforms", "New York Times obtained a recording", "from a private event", "AI is definitely going to be better at building businesses than humans", "we should not be okay with a handover of society to AI", "It was totally dumb and wrong", "provocative scenarios"];
const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 420, height: 1300 }, deviceScaleFactor: 3, locale: "en-US" }); const g = await c.newPage();
await g.goto(URL_, { waitUntil: "domcontentloaded", timeout: 90000 }); await g.waitForTimeout(6000);
await g.addStyleTag({ content: "[class*=cookie],[id*=cookie]{display:none!important}" });
await g.evaluate(() => { document.querySelectorAll("[hidden]").forEach((e) => e.removeAttribute("hidden")); document.querySelectorAll("sup.reference, .mw-editsection, .infobox, figure, .ambox, .navbox, .reflist, .banner-container, #siteNotice, .page-actions-menu").forEach((e) => e.remove());
  const root = document.querySelector("#mw-content-text .mw-parser-output"); let keep = true; const drop = [];
  for (const el of root.querySelectorAll("h2, h3, p, section, ul")) if (/^H[23]$/.test(el.tagName)) { const t = el.textContent.trim(); const h = el.closest(".mw-heading") || el; const sec = h.nextElementSibling; if (/Early life|Scale AI|Personal life|References|External/.test(t)) { drop.push(h); if (sec && sec.tagName === "SECTION") drop.push(sec); else { let n = sec; while (n && !n.matches("h2, h3, .mw-heading")) { drop.push(n); n = n.nextElementSibling; } } } }
  drop.forEach((e) => e.remove());
  for (const p of root.querySelectorAll("p")) { const a = p.textContent.indexOf("He supports"); if (a < 0) continue; const b = p.textContent.indexOf("The New York Times", a);
    const at = (i) => { const t = document.createTreeWalker(p, 4); let n, k = 0; while ((n = t.nextNode())) { if (k + n.data.length >= i) return [n, i - k]; k += n.data.length; } };
    const R = document.createRange(); R.setStart(...at(a)); R.setEnd(...at(b < 0 ? p.textContent.length : b)); R.deleteContents(); } const w = document.createTreeWalker(document.body, 4); while (w.nextNode()) w.currentNode.data = w.currentNode.data.replace(/retards?/gi, "r\u2014\u2014"); });
await g.setViewportSize({ width: 420, height: 2000 }); await g.waitForTimeout(2500);
const J = await g.evaluate((F) => { const w = document.createTreeWalker(document.body, 4); let all = "", m = []; while (w.nextNode()) { const n = w.currentNode; if (/^(SCRIPT|STYLE|NOSCRIPT)$/.test(n.parentElement.tagName)) continue; m.push([all.length, n]); all += n.data; }
  const s = all.replace(/[\u00a0\n]/g, " ");
  return Object.fromEntries(F.map((q) => { let k = s.indexOf(q); while (k >= 0) { const at = (i) => { let j = m.length - 1; while (m[j][0] > i) j--; return [m[j][1], i - m[j][0]]; }; const R = document.createRange(); R.setStart(...at(k)); const e = at(k + q.length - 1); R.setEnd(e[0], e[1] + 1);
    const r = [...R.getClientRects()].filter((z) => z.width > 1).map((z) => [z.x, z.y + scrollY, z.width, z.height].map((v) => +v.toFixed(1))); if (r.length) return [q, r]; k = s.indexOf(q, k + 1); } return [q, null]; })); }, Q);
const missing = Q.filter((q) => !J[q]); if (missing.length) { console.log("MISSING", missing); process.exit(1); }
const H = Math.ceil(Math.max(...Object.values(J).flat().map((r) => r[1] + r[3])) + 700);
await g.setViewportSize({ width: 420, height: H }); await g.waitForTimeout(1500);
await g.screenshot({ path: `${out}/blog.jpg`, type: "jpeg", quality: 92, clip: { x: 0, y: 0, width: 420, height: H } });
fs.writeFileSync(`${out}/shots.json`, JSON.stringify({ url: URL_, w: 420, h: H, find: J }, null, 1)); console.log(H, Object.keys(J).length); await b.close();
