// The real page: Google's post about the incident, as Chromium renders it. Only change: cookie bar hidden; tall window. Writes blog.jpg and the on-page rectangles of the quoted words.
import { chromium } from "playwright"; import fs from "node:fs";
const out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
const URL_ = "https://blog.google/innovation-and-ai/technology/safety-security/unauthorized-exfiltration-testing-environment/";
const Q = ["Unauthorized exfiltration from a testing environment", "Dec 29, 2026", "On December 24 and 25, 2026", "a vulnerability involving an employee credential", "obtain copies of code", "Gemini 4 Hydrogen and Gemini 4 Carbon",
  "no signs of model tampering, insider involvement, or unauthorized access to customer, user, or training data", "a number of attempts to access, distill, or exfiltrate code of AI models from Google and other AI companies", "identify the attacker", "blocked the attacker\u2019s access", "We have seen no indication that the perpetrator accessed our other models", "working with law enforcement"];
const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 560, height: 1300 }, deviceScaleFactor: 3, locale: "en-US" }); const g = await c.newPage();
await g.goto(URL_, { waitUntil: "domcontentloaded", timeout: 90000 }); await g.waitForTimeout(6000);
await g.addStyleTag({ content: "[class*=cookie],[id*=cookie]{display:none!important}" });
await g.setViewportSize({ width: 560, height: 2000 }); await g.waitForTimeout(2500);
const J = await g.evaluate((F) => { const w = document.createTreeWalker(document.body, 4); let all = "", m = []; while (w.nextNode()) { const n = w.currentNode; if (/^(SCRIPT|STYLE|NOSCRIPT)$/.test(n.parentElement.tagName)) continue; m.push([all.length, n]); all += n.data; }
  const s = all.replace(/[\u00a0\n]/g, " ");
  return Object.fromEntries(F.map((q) => { let k = s.indexOf(q); while (k >= 0) { const at = (i) => { let j = m.length - 1; while (m[j][0] > i) j--; return [m[j][1], i - m[j][0]]; }; const R = document.createRange(); R.setStart(...at(k)); const e = at(k + q.length - 1); R.setEnd(e[0], e[1] + 1);
    const r = [...R.getClientRects()].filter((z) => z.width > 1).map((z) => [z.x, z.y + scrollY, z.width, z.height].map((v) => +v.toFixed(1))); if (r.length) return [q, r]; k = s.indexOf(q, k + 1); } return [q, null]; })); }, Q);
const missing = Q.filter((q) => !J[q]); if (missing.length) { console.log("MISSING", missing); process.exit(1); }
const H = Math.ceil(Math.max(...Object.values(J).flat().map((r) => r[1] + r[3])) + 700);
await g.setViewportSize({ width: 560, height: H }); await g.waitForTimeout(1500);
await g.screenshot({ path: `${out}/blog.jpg`, type: "jpeg", quality: 92, clip: { x: 0, y: 0, width: 560, height: H } });
fs.writeFileSync(`${out}/shots.json`, JSON.stringify({ url: URL_, w: 560, h: H, find: J }, null, 1)); console.log(H, Object.keys(J).length); await b.close();
