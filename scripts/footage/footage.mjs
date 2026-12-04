#!/usr/bin/env node
/**
 * No-key footage discovery, classification, cutting and register for Rival Lines (works the same on a PC and in GitHub Actions).
 *
 *   node scripts/footage/footage.mjs search  --id RL-S1-g1 --match "Japan v Spain 2022" --subject "Doan goal 48'" --scene RL-S1:s3 --beat "..." --q "japan spain doan goal" [--sources commons,archive,youtube,pixabay]
 *   node scripts/footage/footage.mjs fetch   --id RL-S1-g1 --pick <candidate id> --ss 83.2 --dur 6 [--allow-b]
 *   node scripts/footage/footage.mjs contact --file clip.mp4 --every 2 --out sheet.jpg      (locate an event: frame n is at n*every seconds)
 *
 * Classes (owner decision 2026-12-04):
 *   A  cleared: public domain / CC0 / CC BY(-SA) with the licence read from the source API. Saved under channels/rival-lines/assets/footage/A and may ship, with attribution.
 *   B  internal reference only: publicly viewable, no established redistribution right (standard YouTube licence, uploader-asserted CC on a re-upload, official media with no reuse grant).
 *      Saved ONLY under channels/rival-lines/assets/footage/B (gitignored) and only with --allow-b. Never in an upload-ready video.
 *   C  unavailable or restricted: needs a login, a payment, a cookie, or is blocked. Nothing is bypassed; the reason is recorded.
 * The register is data/rival-lines/footage-register.json. A source that needs a key we do not have (Pixabay with no PIXABAY_API_KEY) is reported as an isolated limitation and the rest continue.
 */
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { searchCommons, normalizeCandidate } from "../rival-lines-assets.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const REG = join(ROOT, "data", "rival-lines", "footage-register.json");
const ASSETS = join(ROOT, "channels", "rival-lines", "assets", "footage");
const UA = "RivalLinesEditorial/1.0 (football documentary asset research; contact via repository owner)";
const arg = (k, d = null) => { const i = process.argv.indexOf(`--${k}`); return i < 0 ? d : (process.argv[i + 1] ?? d); };
const flag = (k) => process.argv.includes(`--${k}`);
const PY = process.env.PYTHON || (spawnSync("python3", ["--version"]).status === 0 ? "python3" : "python");
const OFFICIAL = /^(FIFA|FIFA\+?|UEFA|UEFA\.tv|Premier League|LaLiga|Bundesliga|DFB|Japan Football Association|JFA|AFA|Selección Argentina|Royal Dutch Football Association|KNVB|Oranje|Real Madrid|FC Barcelona|Manchester United|Chelsea FC|Arsenal)$/i;

const loadReg = () => (existsSync(REG) ? JSON.parse(readFileSync(REG, "utf8")) : { schema: 1, note: "Rival Lines footage register. Class A = cleared, B = internal reference only, C = unavailable or restricted.", entries: [] });
const saveReg = (r) => { mkdirSync(dirname(REG), { recursive: true }); writeFileSync(REG, JSON.stringify(r, null, 2) + "\n"); };

/* ---------- sources ---------- */
// Wikimedia asks automated clients to go gently: space the calls and retry 429 and 5xx with a growing wait.
let lastCall = 0;
async function polite(url, opts = {}) {
  for (let attempt = 1; ; attempt++) {
    const wait = Math.max(0, lastCall + 2500 - Date.now());
    if (wait) await new Promise((r) => setTimeout(r, wait));
    lastCall = Date.now();
    const r = await fetch(url, opts);
    if ((r.status !== 429 && r.status < 500) || attempt >= 6) return r;
    await new Promise((res) => setTimeout(res, attempt * 15000));
  }
}
async function srcCommons(q) {
  const out = [];
  for (const kind of ["video", "photo"]) {
    for (const c of await searchCommons({ query: q, mediaKind: kind, count: 12, fetchImpl: polite })) {
      const open = ["public-domain", "creative-commons"].includes(c.rights?.basis);
      out.push({ cid: c.id, source: "Wikimedia Commons", kind: kind === "video" ? "video" : "photo", title: c.title, url: c.source_url, download_url: c.download_url,
        licence: c.license, licence_url: c.license_url, uploader: c.artist, description: c.description.slice(0, 200), class: open ? "A" : "B",
        rights_note: open ? `${c.license}: reuse allowed with credit${/SA/i.test(c.license || "") ? " and share-alike on the work itself" : ""}. Licence read from the Commons API; identity and event match NOT yet verified.` : "No open licence found in Commons metadata." });
    }
  }
  return out;
}
async function srcArchive(q) {
  const u = new URL("https://archive.org/advancedsearch.php");
  u.searchParams.set("q", `(${q}) AND mediatype:(movies) AND (licenseurl:(*creativecommons* OR *publicdomain*))`);
  for (const f of ["identifier", "title", "licenseurl", "creator", "date", "description"]) u.searchParams.append("fl[]", f);
  u.searchParams.set("rows", "10"); u.searchParams.set("output", "json");
  const j = await (await fetch(u, { headers: { "user-agent": UA }, signal: AbortSignal.timeout(25000) })).json();
  return (j.response?.docs || []).map((d) => ({ cid: `archive:${d.identifier}`, source: "Internet Archive", kind: "video", title: d.title, url: `https://archive.org/details/${d.identifier}`, download_url: null,
    licence: d.licenseurl, licence_url: d.licenseurl, uploader: d.creator || null, description: String(d.description || "").replace(/<[^>]+>/g, " ").slice(0, 200),
    class: "B", rights_note: "Licence is uploader-asserted on archive.org; the uploader may not hold the rights. Class B until a person confirms the rights holder." }));
}
function srcYoutube(q) {
  const r = spawnSync(PY, ["-m", "yt_dlp", "--no-warnings", "--skip-download", "--dump-json", `ytsearch6:${q}`], { encoding: "utf8", maxBuffer: 64 << 20 });
  if (r.status !== 0 && !r.stdout) throw new Error(`yt-dlp search failed: ${(r.stderr || "").trim().split("\n").pop()}`);
  return r.stdout.split("\n").filter(Boolean).map((l) => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean).map((d) => {
    const cc = /creative commons/i.test(d.license || "");
    return { cid: `yt:${d.id}`, source: "YouTube", kind: "video", title: d.title, url: d.webpage_url, download_url: d.webpage_url, licence: d.license || "Standard YouTube licence", licence_url: null,
      uploader: d.channel || d.uploader, upload_date: d.upload_date, duration: d.duration, views: d.view_count, chapters: (d.chapters || []).map((c) => ({ t: c.start_time, title: c.title })),
      description: String(d.description || "").slice(0, 200), official: OFFICIAL.test(d.channel || ""), class: d.availability && d.availability !== "public" ? "C" : "B",
      rights_note: d.availability && d.availability !== "public" ? `Not public (${d.availability}).` : cc ? "Labelled Creative Commons by the uploader. Broadcast footage re-uploaded by a third party cannot be licensed by that uploader, so Class B until the rights holder is confirmed." : (OFFICIAL.test(d.channel || "") ? "Official channel, standard YouTube licence: viewable, no reuse grant. Class B." : "Standard YouTube licence, no reuse grant. Class B.") };
  });
}
async function srcPixabay(q) {
  const key = process.env.PIXABAY_API_KEY;
  if (!key) return { limitation: "PIXABAY_API_KEY not set here; Pixabay skipped (all other sources continue)." };
  const j = await (await fetch(`https://pixabay.com/api/videos/?key=${encodeURIComponent(key)}&q=${encodeURIComponent(q)}&per_page=5`, { signal: AbortSignal.timeout(25000) })).json();
  return (j.hits || []).map((h) => ({ cid: `pixabay:${h.id}`, source: "Pixabay", kind: "video", title: h.tags, url: h.pageURL, download_url: h.videos?.medium?.url || null, licence: "Pixabay Content Licence", uploader: h.user,
    description: h.tags, class: "A", generic: true, rights_note: "Pixabay licence allows reuse. GENERIC stock: it cannot illustrate an exact match event, so it is not eligible for event scenes." }));
}

/* ---------- commands ---------- */
async function search() {
  const q = arg("q"), id = arg("id");
  if (!q || !id) throw new Error("search needs --id and --q");
  const want = (arg("sources", "commons,archive,youtube,pixabay")).split(",");
  const limitations = [], cands = [];
  for (const s of want) {
    try {
      const r = s === "commons" ? await srcCommons(q) : s === "archive" ? await srcArchive(q) : s === "youtube" ? srcYoutube(q) : s === "pixabay" ? await srcPixabay(q) : [];
      if (r.limitation) limitations.push(`${s}: ${r.limitation}`); else cands.push(...r);
      console.log(`[${s}] ${r.limitation ? "skipped" : r.length + " candidate(s)"}`);
    } catch (e) { limitations.push(`${s}: ${String(e.message).slice(0, 160)}`); console.log(`[${s}] FAILED: ${String(e.message).slice(0, 120)}`); }
  }
  const reg = loadReg();
  const entry = { id, match: arg("match"), teams: arg("teams"), subject: arg("subject"), intended_scene: arg("scene"), narration: arg("beat"), query: q, searched_at: new Date().toISOString(),
    exact_event_required: !flag("generic-ok"), limitations, candidates: cands, chosen: null, download_status: "not downloaded", final_use_eligible: false };
  reg.entries = reg.entries.filter((e) => e.id !== id).concat(entry);
  saveReg(reg);
  const n = (c) => cands.filter((x) => x.class === c).length;
  console.log(`${id}: ${cands.length} candidates (A ${n("A")}, B ${n("B")}, C ${n("C")}); register -> ${REG}`);
  for (const c of cands.slice(0, 40)) console.log(`  ${c.class} ${c.source.padEnd(17)} ${c.cid.slice(0, 40).padEnd(40)} ${String(c.licence).slice(0, 28).padEnd(28)} ${String(c.title).slice(0, 70)}`);
  if (limitations.length) console.log("LIMITATIONS:\n  " + limitations.join("\n  "));
}

const relPath = (p) => p.replace(/\\/g, "/").replace(ROOT.replace(/\\/g, "/") + "/", "");
function ff(args) { const r = spawnSync("ffmpeg", ["-nostdin", "-v", "error", "-y", ...args], { encoding: "utf8" }); if (r.status !== 0) throw new Error(`ffmpeg: ${r.error?.message || r.stderr}`); }

async function fetchClip() {
  const id = arg("id"), pick = arg("pick"), ss = Number(arg("ss", 0)), dur = Number(arg("dur", 6));
  const reg = loadReg(), e = reg.entries.find((x) => x.id === id);
  if (!e) throw new Error(`no register entry ${id}`);
  const c = e.candidates.find((x) => x.cid === pick);
  if (!c) throw new Error(`candidate ${pick} is not in entry ${id}`);
  if (c.class === "C") { e.download_status = `not attempted: Class C (${c.rights_note})`; saveReg(reg); throw new Error(e.download_status); }
  if (c.class === "B" && !flag("allow-b")) throw new Error("Class B is internal reference only: re-run with --allow-b (saved to the gitignored B folder, never used in an upload-ready video)");
  const dir = join(ASSETS, c.class); mkdirSync(dir, { recursive: true });
  const stem = `${id}-${pick.replace(/[^a-z0-9]+/gi, "_").slice(0, 40)}-${ss}`, tmp = join(dir, `${stem}.src.mp4`), out = join(dir, `${stem}.mp4`);
  if (c.source === "YouTube") {
    const r = spawnSync(PY, ["-m", "yt_dlp", "--no-warnings", "-f", "bv*[height<=720][ext=mp4]/b[height<=720]", "--download-sections", `*${Math.max(0, ss - 2)}-${ss + dur + 2}`, "-o", tmp, c.url], { encoding: "utf8" });
    if (r.status !== 0 || !existsSync(tmp)) {
      const why = (r.stderr || "").trim().split("\n").pop();
      e.download_status = `FAILED, reclassified C: ${why.slice(0, 160)}`; c.class = "C"; c.rights_note = `Blocked from this runner: ${why.slice(0, 160)}. Not bypassed.`; saveReg(reg); throw new Error(e.download_status);
    }
    ff(["-ss", String(Math.min(2, ss)), "-t", String(dur), "-i", tmp, "-vf", "scale=-2:720,fps=30", "-c:v", "libx264", "-crf", "24", "-preset", "veryfast", "-pix_fmt", "yuv420p", "-c:a", "aac", out]);
  } else if (c.kind === "photo") {
    const r = await polite(c.download_url, { headers: { "user-agent": UA } });
    if (!r.ok) throw new Error(`photo download HTTP ${r.status}`);
    const o = join(dir, `${stem}.jpg`); writeFileSync(o, Buffer.from(await r.arrayBuffer()));
    const attribution = `${c.uploader || "unknown author"}, ${c.licence}, Wikimedia Commons (${c.url})`;
    e.chosen = { cid: pick, file: relPath(o), class: c.class, attribution };
    e.assets = (e.assets || []).filter((x) => x.file !== e.chosen.file).concat(e.chosen); e.download_status = `downloaded ${new Date().toISOString()}`; e.final_use_eligible = c.class === "A" && !c.generic; saveReg(reg);
    console.log(`${id}: ${e.chosen.file} (${c.class})`); return;
  } else if (c.download_url) {
    // Commons candidates carry a thumbnail JPG; the original video is behind Special:FilePath.
    const src = c.source === "Wikimedia Commons" ? `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(c.title.replace(/ /g, "_"))}` : c.download_url;
    // Seeking inside a remote webm yields zero frames, so the original is downloaded whole, cut, then removed.
    const whole = join(dir, `${stem}.src.webm`);
    const r = await polite(src, { headers: { "user-agent": UA }, redirect: "follow" });
    if (!r.ok) throw new Error(`video download HTTP ${r.status}`);
    writeFileSync(whole, Buffer.from(await r.arrayBuffer()));
    try { ff(["-ss", String(ss), "-t", String(dur), "-i", whole, "-vf", "scale=-2:720,fps=30", "-c:v", "libx264", "-crf", "24", "-preset", "veryfast", "-pix_fmt", "yuv420p", "-an", out]); } finally { rmSync(whole, { force: true }); }
    if (statSync(out).size < 20000) throw new Error(`cut at ${ss}s produced no video: the clip is probably shorter than that`);
  } else throw new Error("candidate has no direct download URL");
  ff(["-i", out, "-vf", "fps=2,scale=240:-1,tile=6x2", "-frames:v", "1", join(dir, `${stem}.contact.jpg`)]);
  const attribution = c.source === "Wikimedia Commons" ? `${c.uploader || "unknown author"}, ${c.licence}, Wikimedia Commons (${c.url})` : `${c.uploader || ""} via ${c.source} (${c.url}), ${c.licence}`;
  e.chosen = { cid: pick, ss, dur, file: relPath(out), class: c.class, attribution };
  e.assets = (e.assets || []).filter((x) => x.file !== e.chosen.file).concat(e.chosen); e.download_status = `downloaded ${new Date().toISOString()}`;
  e.final_use_eligible = c.class === "A" && !c.generic;
  saveReg(reg);
  console.log(`${id}: ${e.chosen.file} (${c.class}${e.final_use_eligible ? ", final-use eligible" : ", NOT eligible for an upload-ready video"})`);
}

/** List the files of a Commons category (match photos live in per-match categories): footage.mjs category --name "Germany v Japan (2022 FIFA World Cup)" [--out file.json] */
async function category() {
  const name = arg("name"); if (!name) throw new Error("category needs --name");
  const api = "https://commons.wikimedia.org/w/api.php?";
  const find = await (await polite(api + new URLSearchParams({ action: "query", list: "search", srsearch: name, srnamespace: "14", srlimit: "5", format: "json" }), { headers: { "user-agent": UA } })).json();
  const cats = (find.query?.search || []).map((s) => s.title);
  console.log("categories:", cats.join(" | "));
  const title = arg("exact") || cats[0]; if (!title) throw new Error("no category found");
  const mem = await (await polite(api + new URLSearchParams({ action: "query", list: "categorymembers", cmtitle: title, cmtype: "file", cmlimit: "50", format: "json" }), { headers: { "user-agent": UA } })).json();
  const titles = (mem.query?.categorymembers || []).map((m) => m.title);
  const rows = [];
  for (let i = 0; i < titles.length; i += 20) {
    const j = await (await polite(api + new URLSearchParams({ action: "query", format: "json", prop: "imageinfo", iiprop: "url|mime|size|extmetadata", iiurlwidth: "1600", titles: titles.slice(i, i + 20).join("|") }), { headers: { "user-agent": UA } })).json();
    for (const p of Object.values(j.query?.pages || {})) { const n = normalizeCandidate(p); if (n) rows.push(n); }
  }
  console.log(`${title}: ${rows.length} files`);
  for (const x of rows) console.log(`  ${x.kind === "match-footage" ? "VID" : "IMG"} ${x.title.slice(0, 80)} | ${x.license} | ${x.width}x${x.height} | ${(x.artist || "").slice(0, 28)} | ${x.description.slice(0, 90)}`);
  if (arg("out")) writeFileSync(arg("out"), JSON.stringify({ category: title, files: rows }, null, 1));
  if (arg("id")) {
    const reg = loadReg();
    const cands = rows.map((c) => {
      const open = ["public-domain", "creative-commons"].includes(c.rights?.basis);
      return { cid: c.id, source: "Wikimedia Commons", kind: c.kind === "match-footage" ? "video" : "photo", title: c.title, url: c.source_url, download_url: c.download_url, licence: c.license, licence_url: c.license_url, uploader: c.artist,
        description: c.description.slice(0, 200), category: title, class: open ? "A" : "B",
        rights_note: open ? `${c.license}: reuse allowed with credit${/SA/i.test(c.license || "") ? " and share-alike on the work itself" : ""}. Licence read from the Commons API. Category membership is not proof of what the frame shows: identity and moment must be checked by eye before use.` : "No open licence in Commons metadata." };
    });
    reg.entries = reg.entries.filter((e) => e.id !== arg("id")).concat({ id: arg("id"), match: arg("match"), teams: arg("teams"), subject: `Commons category ${title}`, intended_scene: arg("scene"), narration: arg("beat"),
      query: `category:${title}`, searched_at: new Date().toISOString(), exact_event_required: true, limitations: [], candidates: cands, chosen: null, download_status: "not downloaded", final_use_eligible: false });
    saveReg(reg);
    console.log(`${arg("id")}: registered ${cands.length} candidates from ${title}`);
  }
}

function contact() {
  const f = arg("file"), every = Number(arg("every", 2)), out = arg("out", "sheet.jpg");
  ff(["-i", f, "-vf", `fps=1/${every},scale=320:-1,tile=6x5`, "-frames:v", "1", out]);
  console.log(`${out}: frame n (row-major from 0) is at n*${every}s`);
}

const cmd = process.argv[2];
const run = { search, fetch: fetchClip, contact, category }[cmd];
Promise.resolve().then(() => { if (!run) throw new Error("usage: footage.mjs search|fetch|contact|category"); return run(); }).catch((e) => { console.error(e.message); process.exit(1); });
