// frames of Anima's own reward-pathway figure (MIT), dark theme, on a virtual clock
import { chromium } from "playwright";
import { resolve } from "node:path";
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1400, height: 1200 }, deviceScaleFactor: 2, colorScheme: "dark" });
await p.clock.install();
await p.goto("file://" + resolve(process.argv[2], "examples/reward-addiction/reward-addiction.html"));
await p.evaluate(() => document.documentElement.setAttribute("data-theme", "dark"));
const svg = p.locator("svg:has(.ra-orient)").first();
await p.clock.runFor(1200); await svg.screenshot({ path: "public/anima_rest.png" });
await p.evaluate(() => window.__ra.fire()); await p.clock.runFor(2900); await svg.screenshot({ path: "public/anima_cue.png" });
await b.close();
