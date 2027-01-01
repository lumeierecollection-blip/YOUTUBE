// Research probe: fetch the primary pages, keep their text and a phone-width screenshot of the top. Public pages only.
import { chromium } from "playwright"; import fs from "node:fs";
const out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
const urls = JSON.parse(fs.readFileSync(process.argv[3]));
const b = await chromium.launch();
for (const [id, url] of Object.entries(urls)) {
  const sec = url.includes("sec.gov");
  const c = await b.newContext({ viewport: { width: 560, height: 1300 }, deviceScaleFactor: 2, locale: "en-US",
    userAgent: sec ? "research-bot/1.0 contact@example.com" : "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36" });
  const g = await c.newPage();
  try {
    const r = await g.goto(url, { waitUntil: "domcontentloaded", timeout: 120000 }); await g.waitForTimeout(6000);
    const t = await g.evaluate(() => document.body.innerText);
    fs.writeFileSync(`${out}/${id}.txt`, `${r.status()} ${url}\n${await g.title()}\n\n${t}`);
    await g.screenshot({ path: `${out}/${id}.jpg`, type: "jpeg", quality: 70 });
    console.log(id, r.status(), t.length);
  } catch (e) { console.log(id, String(e).slice(0, 200)); }
  await c.close();
}
await b.close();
