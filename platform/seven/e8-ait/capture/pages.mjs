// Real page captures: public pages opened in Chromium, screenshotted, phrases located from the live DOM. Pixels are not altered.
import { chromium } from "playwright"; import fs from "node:fs";
const out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
const P = JSON.parse(fs.readFileSync(process.argv[3], "utf8"));
const b = await chromium.launch(); const log = [];
for (const p of P) {
  const c = await b.newContext({ viewport: { width: p.w || 820, height: 1400 }, deviceScaleFactor: 2.5, locale: "en-US", userAgent: "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36" });
  const g = await c.newPage(); const r = { id: p.id, url: p.url };
  try {
    const x = await g.goto(p.url, { waitUntil: "domcontentloaded", timeout: 60000 }); await g.waitForTimeout(5000);
    r.status = x?.status(); r.title = await g.title(); r.final = g.url();
    for (const s of p.click || []) await g.locator(s).first().click({ timeout: 3000 }).catch(() => {});
    if (p.hide) await g.addStyleTag({ content: p.hide + "{display:none!important}" });
    await g.waitForTimeout(500);
    r.find = await g.evaluate((L) => L.map((q) => { const w = document.createTreeWalker(document.body, 4); let all = "", m = [];
      while (w.nextNode()) { const n = w.currentNode; if (/^(SCRIPT|STYLE|NOSCRIPT)$/.test(n.parentElement.tagName)) continue; m.push([all.length, n]); all += n.data; }
      const norm = all.replace(/[\u00a0\n]/g, " "); const k = norm.toLowerCase().indexOf(q.toLowerCase()); if (k < 0) return { q, found: false };
      const at = (i) => { let j = m.length - 1; while (m[j][0] > i) j--; return [m[j][1], i - m[j][0]]; };
      const R = document.createRange(); R.setStart(...at(k)); const e = at(k + q.length - 1); R.setEnd(e[0], e[1] + 1);
      return { q, found: true, text: all.slice(k, k + q.length), rects: [...R.getClientRects()].map((z) => [z.x + scrollX, z.y + scrollY, z.width, z.height].map((v) => +v.toFixed(1))) }; }), p.find || []);
    r.height = await g.evaluate(() => document.documentElement.scrollHeight);
    await g.screenshot({ path: `${out}/${p.id}.png`, clip: { x: 0, y: 0, width: p.w || 820, height: Math.min(r.height, p.maxh || 3000) }, fullPage: true });
    fs.writeFileSync(`${out}/${p.id}.txt`, await g.evaluate(() => document.body.innerText));
  } catch (e) { r.error = String(e).slice(0, 300); }
  log.push(r); console.log(JSON.stringify(r).slice(0, 1500)); await c.close();
}
fs.writeFileSync(`${out}/pages.json`, JSON.stringify(log, null, 1)); await b.close();
