// Recon round 2: candidates from Commons categories (people are only taken from their own category).
import fs from 'node:fs';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const UA = 'shorts-research/1.0 (GitHub Actions)';
const cats = ['Sundar Pichai', 'Sam Altman', 'Server rooms', 'Server racks', 'Data centers', 'Googleplex', 'Google Bay View', 'Google logos'];
fs.mkdirSync('recon', {recursive: true});
async function api(params) {
  for (let i = 0; i < 4; i++) {
    const r = await fetch('https://commons.wikimedia.org/w/api.php?' + new URLSearchParams({action: 'query', format: 'json', ...params}), {headers: {'user-agent': UA}});
    const t = await r.text();
    if (t[0] === '{') return JSON.parse(t);
    await sleep(20000);
  }
  return {};
}
for (const c of cats) {
  const j = await api({generator: 'categorymembers', gcmtitle: 'Category:' + c, gcmtype: 'file', gcmlimit: '40', prop: 'imageinfo', iiprop: 'extmetadata|size|url', iiurlwidth: '330'});
  console.log('== ' + c);
  let n = 0;
  for (const p of Object.values(j.query?.pages || {})) {
    const i = p.imageinfo?.[0];
    if (!i || i.width < 900 || !/\.(jpe?g|png|svg)$/i.test(p.title)) continue;
    console.log(`${p.title}\t${i.width}x${i.height}\t${i.extmetadata.LicenseShortName?.value}`);
    if (n < 12) {
      const b = await fetch(i.thumburl, {headers: {'user-agent': UA}}).catch(() => null);
      if (b?.ok) fs.writeFileSync(`recon/${c.replaceAll(' ', '_')}_${String(n).padStart(2, '0')}.jpg`, Buffer.from(await b.arrayBuffer()));
      n++;
      await sleep(900);
    }
  }
  await sleep(2000);
}
