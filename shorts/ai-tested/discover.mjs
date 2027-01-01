// Recon only: list free-licensed Commons candidates and screenshot the official pages.
import {chromium} from 'playwright';
import fs from 'node:fs';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const UA = 'shorts-research/1.0 (GitHub Actions)';
const queries = ['Sundar Pichai 2023', 'Sam Altman portrait', 'Douglas Adams portrait', 'server room rack aisle', 'data center corridor servers',
  'Googleplex building Mountain View', 'Google Bay View campus', 'OpenAI San Francisco office building', 'raffle drum tickets', 'lottery drum balls',
  'library bookshelves aisle', 'Google 2015 logo svg', 'OpenAI logo svg', 'university reading room'];
fs.mkdirSync('recon', {recursive: true});
for (const q of queries) {
  const u = 'https://commons.wikimedia.org/w/api.php?' + new URLSearchParams({action: 'query', format: 'json', generator: 'search',
    gsrsearch: q + (q.includes('svg') ? '' : ' filetype:bitmap'), gsrnamespace: '6', gsrlimit: '10', prop: 'imageinfo', iiprop: 'extmetadata|size|url', iiurlwidth: '320'});
  console.log('== ' + q);
  let j;
  try { j = await (await fetch(u, {headers: {'user-agent': UA}})).json(); } catch (e) { console.log('search failed', e.message.slice(0, 60)); await sleep(20000); continue; }
  let n = 0;
  for (const p of Object.values(j.query?.pages || {}).sort((a, b) => a.index - b.index)) {
    const i = p.imageinfo[0];
    console.log(`${p.title}\t${i.width}x${i.height}\t${i.extmetadata.LicenseShortName?.value}`);
    if (n++ < 6) {
      const b = await fetch(i.thumburl, {headers: {'user-agent': UA}}).catch(() => null);
      if (b?.ok) fs.writeFileSync(`recon/${q.split(' ').slice(0, 2).join('_')}_${n}.jpg`, Buffer.from(await b.arrayBuffer()));
      await sleep(900);
    }
  }
  await sleep(2000);
}
const pages = {
  g35: 'https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-3-6-flash-3-5-flash-lite-3-5-flash-cyber/',
  g38: 'https://blog.google/innovation-and-ai/models-and-research/gemini-models/3-8-flash-and-3-8-flash-cyber/',
  oai: 'https://openai.com/index/introducing-gpt-oss/',
  hf: 'https://huggingface.co/openai/gpt-oss-120b',
  arxiv: 'https://arxiv.org/abs/2502.19965',
  run: 'https://github.com/lumeierecollection-blip/YOUTUBE/actions/runs/53070888121',
  code: 'https://github.com/lumeierecollection-blip/YOUTUBE/blob/claude/ait-test/ait-test/run.mjs',
};
const b = await chromium.launch();
for (const [k, url] of Object.entries(pages)) {
  const p = await b.newPage({viewport: {width: 540, height: 960}, colorScheme: 'light'});
  try {
    const r = await p.goto(url, {waitUntil: 'domcontentloaded', timeout: 45000});
    await sleep(5000);
    console.log('PAGE', k, r.status(), await p.title());
    await p.screenshot({path: `recon/page_${k}.jpg`, quality: 80, type: 'jpeg'});
  } catch (e) { console.log('PAGE', k, 'failed', e.message.slice(0, 100)); }
  await p.close();
}
await b.close();
