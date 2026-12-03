// Pre-render layout check for AI Tested InsiderForce-style plans (data/ai-tested/shorts-v5/if/plans/<id>.mjs).
// usage: node scripts/layout-validate-if.mjs <id>
// Canvas is the design canvas of IF.tsx (608x1080, scaled to 1080x1920). Text widths are ESTIMATED (Inter Tight, ~0.5em per
// glyph); cards, icons and counters use their declared boxes. Rule IDs: LYV-12..16 (CHECK-REGISTER section 3.23).
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const id = process.argv[2];
const v5 = path.resolve(import.meta.dirname, "..", "data", "ai-tested", "shorts-v5");
const { parseVtt } = await import(pathToFileURL(path.join(v5, "plan-lib.mjs")).href);
const T = parseVtt(fs.readFileSync(path.join(v5, "if", "audio", `${id}.vtt`), "utf8")).map((c) => c.start);
const plan = (await import(pathToFileURL(path.join(v5, "if", "plans", `${id}.mjs`)).href)).default(T);

const W = 608, H = 1080, MARGIN = 24, MIN_SZ = 40;
const out = [];
const rec = (rule, sev, k, msg) => out.push({ rule, sev, scene: k + 1, msg });
const box = (x0, y0, x1, y1, what) => ({ x0, y0, x1, y1, what });
const hit = (a, b) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;

const textBox = (line, sz, wt) => {
  const text = line.words.map((x) => x.w).join(" ");
  const size = Math.max(...line.words.map((x) => x.sz ?? sz));
  const k = wt >= 700 ? 0.53 : 0.5;
  const width = line.words.reduce((s, x) => s + (x.w.length * (x.sz ?? sz) * ((x.wt ?? wt) >= 700 ? 0.53 : 0.5)), 0) + (line.words.length - 1) * size * 0.26;
  // visible glyph extent (cap top to baseline), not the CSS line box: IF.tsx places the line box at y - 0.62 * size
  const top = line.y - size * 0.45, bottom = line.y + size * 0.3;
  return { text, size, width, box: box((W - width) / 2, top, (W + width) / 2, bottom, `text "${text}"`) };
};

const files = new Set();
plan.scenes.forEach((sc, k) => {
  const boxes = [], texts = [];
  for (const el of sc.els) {
    if (el.k === "lines") for (const ln of el.lines) {
      const tb = textBox(ln, ln.sz ?? 40, ln.wt ?? 500);
      boxes.push({ ...tb.box, kind: "text" }); texts.push(tb.text);
      if (tb.size < MIN_SZ) rec("LYV-14", "FAIL", k, `${tb.box.what} size ${tb.size} < ${MIN_SZ}`);
      if (tb.width > W - 2 * MARGIN) rec("LYV-13", "FAIL", k, `${tb.box.what} width ~${Math.round(tb.width)} > ${W - 2 * MARGIN}`);
    } else if (el.k === "card" || el.k === "cut") {
      const cx = el.x ?? W / 2;
      boxes.push({ ...box(cx - el.w / 2, el.y - el.h / 2, cx + el.w / 2, el.y + el.h / 2, `${el.k} ${path.basename(el.img)}`), kind: el.k });
      if (el.img) files.add(el.img);
    } else if (el.k === "count") {
      const sz = el.sz ?? 112, wdt = String(el.to).length * sz * 0.6;
      boxes.push({ ...box((W - wdt) / 2, el.y - sz * 0.36, (W + wdt) / 2, el.y + sz * 0.36, `count ${el.to}`), kind: "count" });
    } else if (el.k === "mark") {
      boxes.push({ ...box(W / 2 - 90, el.y - 90, W / 2 + 90, el.y + 90, "mark"), kind: "mark" });
    }
  }
  for (const b of boxes) {
    if (b.x0 < 0 || b.x1 > W || b.y0 < 0 || b.y1 > H) rec("LYV-12", "FAIL", k, `${b.what} outside canvas (${Math.round(b.x0)},${Math.round(b.y0)},${Math.round(b.x1)},${Math.round(b.y1)})`);
    else if (b.y0 < 20 || b.y1 > H - 120) rec("LYV-12", "WARN", k, `${b.what} inside platform UI margin (top 20 / bottom 120): y ${Math.round(b.y0)}-${Math.round(b.y1)}`);
  }
  for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
    const a = boxes[i], b = boxes[j];
    if (a.kind === "text" && b.kind === "text" && Math.abs(a.y0 - b.y0) < 1 && a.what === b.what) continue;
    if (hit(a, b)) rec("LYV-15", "FAIL", k, `${a.what} overlaps ${b.what}`);
  }
  const dup = texts.filter((t, i) => t.length > 3 && texts.indexOf(t) !== i);
  if (dup.length) rec("LYV-16", "FAIL", k, `duplicate text ${JSON.stringify(dup)}`);
});

const root = path.join(v5, "assets");
for (const f of files) if (!fs.existsSync(path.join(root, f))) rec("LYV-16", "FAIL", 0, `missing asset ${f}`);

const fails = out.filter((o) => o.sev === "FAIL").length;
for (const o of out) console.log(`${o.sev} ${o.rule} scene ${o.scene}: ${o.msg}`);
console.log(`IF ${id}: ${plan.scenes.length} scenes, ${fails} FAIL, ${out.length - fails} WARN. Text widths estimated; no pixel check.`);
process.exit(fails ? 1 : 0);
