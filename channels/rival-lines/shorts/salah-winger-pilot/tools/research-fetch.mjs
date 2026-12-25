// Rival Lines Salah pilot, research pass. Runs on a GitHub Actions runner (the planning session's own network cannot reach
// premierleague.com or Wikipedia). It only READS public pages and APIs and writes what it got, raw, so every number in the script
// can be traced to a stored response. Nothing here interprets or fills gaps.
//   node research-fetch.mjs <out-dir>
import fs from "node:fs";
import path from "node:path";

const OUT = path.resolve(process.argv[2] || "research-out");
fs.mkdirSync(path.join(OUT, "raw"), { recursive: true });
fs.mkdirSync(path.join(OUT, "photos"), { recursive: true });
const UA = "RivalLinesResearch/1.0 (GitHub Actions; football statistics research)";
const log = [];
const note = (m) => { console.log(m); log.push(m); };

async function get(url, { headers = {}, as = "text" } = {}) {
  for (let i = 0; i < 3; i++) {
    try {
      const r = await fetch(url, { headers: { "User-Agent": UA, ...headers } });
      const body = as === "buf" ? Buffer.from(await r.arrayBuffer()) : await r.text();
      return { status: r.status, body, url: r.url };
    } catch (e) { if (i === 2) return { status: 0, body: String(e), url }; await new Promise((s) => setTimeout(s, 2000 * (i + 1))); }
  }
}
function save(name, res) {
  const file = path.join(OUT, "raw", name);
  fs.writeFileSync(file, typeof res.body === "string" ? res.body : res.body);
  note(`${res.status} ${res.url} -> raw/${name} (${typeof res.body === "string" ? res.body.length : res.body.length} bytes)`);
  return res;
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const js = (t) => { try { return JSON.parse(t); } catch { return {}; } };
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const PLAYERS = [
  { name: "Mohamed Salah", wiki: "Mohamed_Salah", photos: true },
  { name: "Ryan Giggs", wiki: "Ryan_Giggs", photos: true },
  { name: "Cristiano Ronaldo", wiki: "Cristiano_Ronaldo", photos: true },
  { name: "Thierry Henry", wiki: "Thierry_Henry", photos: true },
  { name: "Eden Hazard", wiki: "Eden_Hazard", photos: true },
  { name: "Raheem Sterling", wiki: "Raheem_Sterling" },
  { name: "Son Heung-min", wiki: "Son_Heung-min" },
  { name: "Riyad Mahrez", wiki: "Riyad_Mahrez" },
  { name: "Sadio Mané", wiki: "Sadio_Mané" },
];

// 1. Premier League official data (pulselive is the API behind premierleague.com).
const PLH = { Origin: "https://www.premierleague.com", Referer: "https://www.premierleague.com/" };
for (const p of PLAYERS) {
  const s = save(`pl-search-${slug(p.name)}.json`, await get(`https://footballapi.pulselive.com/search/PremierLeague/?terms=${encodeURIComponent(p.name)}&type=player&size=5&start=0`, { headers: PLH }));
  let id = null;
  try { const hits = JSON.parse(s.body).hits?.hit || []; id = hits.map((h) => h.response?.id ?? h.id).find((x) => x != null); } catch {}
  if (id != null) id = String(id).replace(/^PLAYER_/, "");
  if (id != null) {
    save(`pl-stats-${slug(p.name)}.json`, await get(`https://footballapi.pulselive.com/football/stats/player/${id}?comps=1`, { headers: PLH }));
    save(`pl-player-${slug(p.name)}.json`, await get(`https://footballapi.pulselive.com/football/players/${id}`, { headers: PLH }));
  } else note(`no PL search id for ${p.name}`);
}
// The current premierleague.com player page for Salah (Opta id 118748), in case it is server-rendered.
save("pl-page-salah-stats.html", await get("https://www.premierleague.com/en/players/118748/mohamed-salah/stats"));
{
  const html = fs.readFileSync(path.join(OUT, "raw", "pl-page-salah-stats.html"), "utf8");
  const urls = [...new Set(html.match(/https?:\/\/[a-z0-9.-]*pulselive[a-z0-9.\/_-]*/gi) || [])];
  fs.writeFileSync(path.join(OUT, "raw", "pl-page-api-hosts.txt"), urls.join("\n") + "\n");
  for (const u of [
    "https://sdp-prem-prod.premier-league-prod.pulselive.com/api/v1/players/118748/stats?competition=8",
    "https://sdp-prem-prod.premier-league-prod.pulselive.com/api/v2/players/118748/stats?competition=8",
    "https://sdp-prem-prod.premier-league-prod.pulselive.com/api/v1/competitions/8/players/118748/stats",
    "https://sdp-prem-prod.premier-league-prod.pulselive.com/api/v2/competitions/8/players/118748/stats",
    "https://footballapi.pulselive.com/football/stats/player/5178?comps=1&compSeasons=",
  ]) save(`pl-try-${slug(u).slice(-60)}.json`, await get(u, { headers: PLH }));
}
save("pl-news-1251148-giggs.html", await get("https://www.premierleague.com/news/1251148"));

// 2. Wikipedia wikitext (cross-check only; the PL figure wins where both exist).
const WK = (t) => `https://en.wikipedia.org/w/index.php?title=${encodeURIComponent(t)}&action=raw`;
for (const p of PLAYERS) save(`wiki-${slug(p.name)}.wikitext`, await get(WK(p.wiki)));
for (const t of ["List_of_Premier_League_records_and_statistics", "Premier_League_Player_of_the_Season", "Premier_League_Golden_Boot", "List_of_Premier_League_players_with_100_or_more_goals", "Premier_League_Playmaker_of_the_Season", "Premier_League_records_and_statistics", "List_of_footballers_with_100_or_more_Premier_League_goals", "List_of_Premier_League_players_with_most_assists"]) save(`wiki-${slug(t)}.wikitext`, await get(WK(t)));

// 3. Wikimedia Commons photo candidates with their licence metadata (decided later, by a person, against the licence rules).
const C = "https://commons.wikimedia.org/w/api.php?format=json&origin=*";
const candidates = {};
for (const p of PLAYERS.filter((x) => x.photos)) {
  const titles = new Set();
  const pi = js((await get(`https://en.wikipedia.org/w/api.php?format=json&action=query&prop=pageimages&piprop=name&titles=${encodeURIComponent(p.wiki)}`)).body);
  for (const pg of Object.values(pi.query?.pages || {})) if (pg.pageimage) titles.add(`File:${pg.pageimage}`);
  for (const q of [p.name, `${p.name} football`, `${p.name} portrait`]) {
    await sleep(400);
    const s = js((await get(`${C}&action=query&list=search&srnamespace=6&srlimit=20&srsearch=${encodeURIComponent(q + " filetype:bitmap")}`)).body);
    for (const h of s.query?.search || []) titles.add(h.title);
  }
  const list = [];
  for (const t of [...titles].slice(0, 40)) {
    await sleep(400);
    const d = js((await get(`${C}&action=query&prop=imageinfo&iiprop=url|extmetadata|mime|size&iiurlwidth=900&titles=${encodeURIComponent(t)}`)).body);
    const pg = Object.values(d.query?.pages || {})[0];
    const ii = pg?.imageinfo?.[0];
    if (!ii) continue;
    const m = ii.extmetadata || {};
    const strip = (v) => (v || "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
    list.push({ title: t, page: ii.descriptionurl, mime: ii.mime, width: ii.width, height: ii.height, full: ii.url, thumb: ii.thumburl,
      licence: strip(m.LicenseShortName?.value), licence_url: strip(m.LicenseUrl?.value), artist: strip(m.Artist?.value), credit: strip(m.Credit?.value),
      date: strip(m.DateTimeOriginal?.value), description: strip(m.ImageDescription?.value).slice(0, 300), restrictions: strip(m.Restrictions?.value), attribution_required: strip(m.AttributionRequired?.value) });
  }
  candidates[p.name] = list;
  // download small previews of the first 24 so a reviewer can look at them
  fs.mkdirSync(path.join(OUT, "photos", slug(p.name)), { recursive: true });
  for (const [i, c] of list.slice(0, 24).entries()) {
    if (!/jpe?g|png/.test(c.mime) || !c.thumb) continue;
    await sleep(300);
    const r = await get(c.thumb, { as: "buf" });
    if (r.status === 200) { c.preview = `photos/${slug(p.name)}/${String(i).padStart(2, "0")}.jpg`; fs.writeFileSync(path.join(OUT, c.preview), r.body); }
  }
  note(`${p.name}: ${list.length} Commons candidates`);
}
fs.writeFileSync(path.join(OUT, "photo-candidates.json"), JSON.stringify(candidates, null, 2));
fs.writeFileSync(path.join(OUT, "fetch-log.txt"), log.join("\n") + "\n");
fs.writeFileSync(path.join(OUT, "fetched-at.txt"), new Date().toISOString() + "\n");
