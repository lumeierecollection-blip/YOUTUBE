// Real screenshots of public pages, plus the real paper pages with the quoted sentence located by its words.
import {chromium} from 'playwright';
import {execSync} from 'node:child_process';
import fs from 'node:fs';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const rects = {};
const repo = 'https://github.com/lumeierecollection-blip/YOUTUBE';
const pages = {
  g35: 'https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-3-6-flash-3-5-flash-lite-3-5-flash-cyber/',
  hf: 'https://huggingface.co/openai/gpt-oss-120b',
  arxiv: 'https://arxiv.org/abs/2502.19965',
  run: repo + '/actions/runs/53070888121',
  code: repo + '/blob/claude/ait-test/ait-test/run.mjs',
};
const b = await chromium.launch();
for (const [k, url] of Object.entries(pages)) {
  const p = await b.newPage({viewport: {width: k === 'code' ? 1000 : 540, height: 960}, deviceScaleFactor: 2, colorScheme: 'light'});
  const r = await p.goto(url, {waitUntil: 'domcontentloaded', timeout: 60000});
  await sleep(6000);
  if (r.status() !== 200) throw new Error(k + ' ' + r.status());
  const find = {g35: 'h1', hf: 'h1', arxiv: 'h1.title', run: 'h3', code: '#LC1'}[k];
  const el = p.locator(find).first();
  const box = await el.boundingBox().catch(() => null);
  await p.screenshot({path: `public/shot_${k}.png`, fullPage: false});
  rects[k] = box && {x: box.x * 2, y: box.y * 2, w: box.width * 2, h: box.height * 2};
  console.log(k, JSON.stringify(rects[k]), await p.title());
  await p.close();
}
await b.close();

// Paper: Coronado-Blazquez 2025, CC BY 4.0.
const pdf = await fetch('https://arxiv.org/pdf/2502.19965', {headers: {'user-agent': 'shorts-research/1.0'}});
fs.writeFileSync('paper.pdf', Buffer.from(await pdf.arrayBuffer()));
execSync('pdftotext -bbox-layout paper.pdf paper.xml');
const xml = fs.readFileSync('paper.xml', 'utf8');
const sheets = [...xml.matchAll(/<page width="([\d.]+)" height="([\d.]+)">([\s\S]*?)<\/page>/g)];
const text = s => [...s.matchAll(/<word [^>]*>([^<]*)<\/word>/g)].map(m => m[1]).join(' ');
const pageNo = sheets.findIndex(s => /coinciding/.test(s[3])) + 1;
const lines = [...sheets[pageNo - 1][3].matchAll(/<line xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">([\s\S]*?)<\/line>/g)]
  .map(m => ({x0: +m[1], y0: +m[2], x1: +m[3], y1: +m[4], t: text(m[5])}));
const a = lines.findIndex(l => /GPT-3\.5 Turbo, it|In the case of GPT/.test(l.t));
const z = lines.findIndex((l, i) => i >= a && /GPT-4o-mini\./.test(l.t));
if (a < 0 || z < 0) throw new Error('quote not found on page ' + pageNo);
const scale = 220 / 72;
rects.paper = {page: pageNo, w: +sheets[pageNo - 1][1] * scale, h: +sheets[pageNo - 1][2] * scale,
  lines: lines.slice(a, z + 1).map(l => ({x: l.x0 * scale, y: l.y0 * scale, w: (l.x1 - l.x0) * scale, h: (l.y1 - l.y0) * scale, t: l.t}))};
console.log('quote page', pageNo, rects.paper.lines.map(l => l.t).join(' / '));
const figNo = sheets.findIndex(s => /Figure 7: Distributions/.test(text(s[3]))) + 1;
execSync(`pdftoppm -r 220 -png -singlefile -f ${pageNo} -l ${pageNo} paper.pdf public/paper_quote`);
execSync(`pdftoppm -r 220 -png -singlefile -f ${figNo} -l ${figNo} paper.pdf public/paper_fig7`);
console.log('figure 7 page', figNo);
fs.writeFileSync('public/rects.json', JSON.stringify(rects, null, 1));
