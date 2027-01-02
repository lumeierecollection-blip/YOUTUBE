// Screenshots the sentence each claim rests on, from the company's own page, and records where it is.
const {chromium} = require('playwright'), fs = require('fs');
const O = 'https://openai.com/index/', A = 'https://www.anthropic.com/news/', N = 'https://nvidianews.nvidia.com/news/';
const SHOTS = [
  // openai.com shows a bot check to automated browsers, so its sentences are typeset as quotations instead
  ['d-anth', A + 'microsoft-nvidia-anthropic-announce-strategic-partnerships', 'purchase $30 billion of Azure'],
  ['d-aws', A + 'anthropic-amazon-compute', 'more than $100 billion over the next ten years'],
  ['d-fin', N + 'nvidia-partners-with-apollo-blackrock-blackstone-brookfield-goldman-sachs-and-kkr-to-establish-ai-compute-infrastructure-financing-platforms-to-mobilize-over-500-billion-of-third-party-capital', 'independent compute financing platforms'],
];
(async () => {
  const b = await chromium.launch({executablePath: '/opt/pw-browsers/chromium', proxy: {server: process.env.HTTPS_PROXY}});
  const meta = {};
  for (const [id, url, phrase] of SHOTS) {
    const p = await b.newPage({viewport: {width: 1100, height: 900}, deviceScaleFactor: 2});
    try {
      await p.goto(url, {waitUntil: 'domcontentloaded', timeout: 60000});
      await p.waitForTimeout(4000);
      await p.addStyleTag({content: 'img, picture, video, iframe { display: none !important; }'});
      const r = await p.evaluate((ph) => {
        const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        const nodes = []; let all = '';
        for (let n; (n = walk.nextNode());) { if (n.parentElement.closest('script,style,title')) continue; nodes.push([n, all.length]); all += n.nodeValue; }
        const norm = (s) => s.replace(/\u00a0/g, ' ');
        const i = norm(all).indexOf(ph); if (i < 0) return null;
        const at = (pos) => { let k = nodes.length - 1; while (nodes[k][1] > pos) k--; return [nodes[k][0], pos - nodes[k][1]]; };
        const rg = document.createRange(); rg.setStart(...at(i)); rg.setEnd(...at(i + ph.length));
        rg.startContainer.parentElement.scrollIntoView({block: 'center'});
        // hide fixed overlays (cookie banners, sticky headers) so only the page text is captured
        for (const e of document.querySelectorAll('body *')) { const s = getComputedStyle(e).position; if (s === 'fixed' || s === 'sticky') e.style.display = 'none'; }
        return [...rg.getClientRects()].map((q) => [q.x, q.y, q.width, q.height]);
      }, phrase);
      if (!r) { console.log(id, 'PHRASE NOT FOUND', (await p.title())); continue; }
      await p.waitForTimeout(800);
      const [x0, x1] = id === 'd-fin' ? [0, 0.66] : [0.17, 0.82]; // text column only (drops the press-contact sidebar)
      await p.screenshot({path: `local/doc/${id}.png`, clip: {x: x0 * 1100, y: 0, width: (x1 - x0) * 1100, height: 900}});
      meta[id] = {url, phrase, size: [Math.round((x1 - x0) * 2200), 1800], rects: r.map(([x, y, w, h]) => [(x / 1100 - x0) / (x1 - x0), y / 900, w / 1100 / (x1 - x0), h / 900])};
      console.log(id, 'ok', r.length);
    } catch (e) { console.log(id, 'FAIL', e.message.split('\n')[0]); }
    await p.close();
  }
  fs.writeFileSync('research/captures.json', JSON.stringify(meta, null, 1));
  await b.close();
})();
