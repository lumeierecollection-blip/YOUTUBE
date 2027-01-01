// Free-licensed photos and marks from Wikimedia Commons, by exact title. Writes public/ and credits.json.
import fs from 'node:fs';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const UA = 'shorts-research/1.0 (GitHub Actions)';
const want = {
  aisle: 'A view of the server room at The National Archives.jpg',
  blue: 'BalticServers data center.jpg',
  cern: 'CERN Computer Center 09.jpg',
  campus: 'Google Campus3.jpg',
  library: 'Pahrump, Nevada - Pahrump Community Library, aisle of books.jpg',
  bingo: 'Bingo balls in bingo drum.jpg',
  pichai: 'Meet Google CEO Sundar Pichai @Hanoi, Vietnam (23551631719).jpg',
  altman: '“Sam Altman” by Village Global (Cropped).jpg',
  adams: 'Douglas adams portrait cropped.jpg',
  google: 'Google 2015 logo.svg',
  openai: 'OpenAI logo 2025 (wordmark).svg',
};
fs.mkdirSync('public', {recursive: true});
const credits = {};
const strip = s => (s || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
for (const [key, title] of Object.entries(want)) {
  const u = 'https://commons.wikimedia.org/w/api.php?' + new URLSearchParams({action: 'query', format: 'json', titles: 'File:' + title,
    prop: 'imageinfo', iiprop: 'extmetadata|url', iiurlwidth: '2400'});
  let info;
  for (let i = 0; i < 5 && !info; i++) {
    const t = await (await fetch(u, {headers: {'user-agent': UA}})).text();
    if (t[0] === '{') info = Object.values(JSON.parse(t).query.pages)[0].imageinfo?.[0] ?? null;
    if (info === null) throw new Error('no such file: ' + title);
    if (!info) await sleep(20000);
  }
  const svg = title.endsWith('.svg');
  const src = svg ? info.url : info.thumburl;
  let res;
  for (let i = 0; i < 5; i++) { res = await fetch(src, {headers: {'user-agent': UA}}); if (res.ok) break; await sleep(20000); }
  if (!res.ok) throw new Error(res.status + ' ' + title);
  fs.writeFileSync(`public/${key}.${svg ? 'svg' : 'jpg'}`, Buffer.from(await res.arrayBuffer()));
  const m = info.extmetadata;
  credits[key] = {title, author: strip(m.Artist?.value), licence: m.LicenseShortName?.value, page: info.descriptionurl};
  console.log(key, credits[key].author, '|', credits[key].licence);
  await sleep(1500);
}
fs.writeFileSync('public/credits.json', JSON.stringify(credits, null, 1));
fs.copyFileSync('results.json', 'public/results.json');
