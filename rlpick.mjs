// Recon for the Rival Lines run: free-licensed football photos (runner side, the PC is rate limited).
import fs from 'node:fs';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const UA = {'user-agent': 'shorts-research/1.0 (GitHub Actions)'};
fs.mkdirSync('rlpick', {recursive: true});
let n = 0;
for (const q of ['Category:Kylian Mbappé', 'Category:Kylian Mbappé in 2022', 'Category:Kylian Mbappé in 2018', '17 11 2021 Visita Estádio Lusail']) {
  await sleep(4000);
  const r = await fetch('https://commons.wikimedia.org/w/api.php?' + new URLSearchParams({action: 'query', format: 'json', ...(q.startsWith('Category:') ? {generator: 'categorymembers', gcmtitle: q, gcmtype: 'file', gcmlimit: '200'} : {generator: 'search', gsrsearch: q, gsrnamespace: '6', gsrlimit: '25'}), prop: 'imageinfo', iiprop: 'size|url|extmetadata', iiurlwidth: '330'}), {headers: UA});
  const t = await r.text();
  if (t[0] !== '{') { console.log(q, t.slice(0, 80)); continue; }
  console.log('== ' + q);
  let c = 0;
  for (const p of Object.values(JSON.parse(t).query?.pages || {}).sort((a, b) => a.index - b.index)) {
    const i = p.imageinfo?.[0];
    if (!i) continue;
    if (i.width < 900 || !/\.(jpe?g|png)$/i.test(p.title)) continue;
    console.log(`#${n} ${p.title} ${i.width}x${i.height} ${i.extmetadata.LicenseShortName?.value}`);
    if (c++ < 20) {
      const b = await fetch(i.thumburl, {headers: UA}).catch(() => null);
      if (b?.ok) fs.writeFileSync(`rlpick/${String(n).padStart(3, '0')}.jpg`, Buffer.from(await b.arrayBuffer()));
      await sleep(1200);
    }
    n++;
  }
}
