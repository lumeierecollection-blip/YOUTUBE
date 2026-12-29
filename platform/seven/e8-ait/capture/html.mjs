// arXiv's own HTML version of the preprints: find text the page paints in white, and photograph it before and after a real mouse selection.
import { chromium } from "playwright"; import fs from "node:fs";
const out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
const ids = "2506.13901v1 2505.11718v1 2506.01324v1 2406.17241v3 2408.13940v3 2506.03074v1 2502.19918v2 2505.15075v1 2506.00418v1 2407.16803v3 2506.11111v1 2505.16211v1".split(" ");
const b = await chromium.launch(); const log = [];
for (const id of ids) {
  const c = await b.newContext({ viewport: { width: 900, height: 1500 }, deviceScaleFactor: 2 }); const g = await c.newPage(); const r = { id };
  try {
    const x = await g.goto(`https://arxiv.org/html/${id}`, { waitUntil: "domcontentloaded", timeout: 60000 }); r.status = x.status(); await g.waitForTimeout(2500);
    r.white = await g.evaluate(() => [...document.querySelectorAll("span,p,div,text")].filter((e) => getComputedStyle(e).color === "rgb(255, 255, 255)" && e.innerText?.trim().length > 30 && e.closest("article,.ltx_page_main")).slice(0, 6).map((e) => { const q = e.getBoundingClientRect(); return { tag: e.tagName, cls: e.className, n: e.innerText.length, fs: getComputedStyle(e).fontSize, box: [q.x, q.y + scrollY, q.width, q.height].map(Math.round) }; }));
    if (r.white.length) { const w = r.white[r.white.length - 1].box; await g.evaluate((y) => scrollTo(0, y - 700), w[1]); await g.waitForTimeout(600);
      const y = await g.evaluate(() => scrollY); await g.screenshot({ path: `${out}/${id}-a.png` });
      await g.mouse.move(w[0] + 1, w[1] - y + 4); await g.mouse.down(); await g.mouse.move(w[0] + w[2] - 2, w[1] - y + w[3] - 4, { steps: 20 }); await g.screenshot({ path: `${out}/${id}-b.png` }); await g.mouse.up();
      r.selected = (await g.evaluate(() => getSelection().toString())).length; }
  } catch (e) { r.error = String(e).slice(0, 200); }
  log.push(r); console.log(JSON.stringify(r)); await c.close();
}
fs.writeFileSync(`${out}/html.json`, JSON.stringify(log, null, 1)); await b.close();
