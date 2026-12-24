#!/usr/bin/env node
/**
 * Prepare one silent Short for rendering.
 *   node platform/daily-shorts/prep.mjs <spec.json> <remotion-dir>
 * Writes <remotion-dir>/public/props.json and the photos it needs into <remotion-dir>/public/img/, plus credits.json
 * and meta.json (title, description with sources and photo credits, tags) next to them.
 *
 * Photos: each beat may ask for one by
 *   {"wiki": "Article title"}   the article's lead image on English Wikipedia
 *   {"commons": "File:Name.jpg"} an exact Commons file
 *   {"search": "words"}         the first Commons search hit with a free licence
 *   {"nasa": "words"}           the first NASA Image Library hit (NASA media are generally not copyrighted)
 * A Commons file is used only if its licence is public domain, CC0, CC BY or CC BY-SA; its author and licence go on screen
 * and in the description. If no acceptable photo is found the beat falls back to a text card and the miss is recorded
 * (credits.json "missing"), never filled with an unrelated picture.
 * Timing: a silent Short is read, not heard, so each beat is held for its words at about 2.8 words a second plus a settle.
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const [specPath, rdir] = process.argv.slice(2);
const spec = JSON.parse(readFileSync(specPath, "utf8"));
const pub = join(rdir, "public"); mkdirSync(join(pub, "img"), { recursive: true });
const UA = { "user-agent": "daily-shorts-render/1.0 (GitHub Actions; contact via repository issues)" };
const FPS = 30;
const OK_LICENSE = /^(public domain|pd|cc0|cc[- ]by(-sa)?( \d\.\d)?|cc by(-sa)? \d\.\d|attribution)/i;
const strip = (h) => String(h || "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
const j = async (url) => { const r = await fetch(url, { headers: UA, signal: AbortSignal.timeout(30000) }); if (!r.ok) throw new Error(`HTTP ${r.status} ${url}`); return r.json(); };
const C = "https://commons.wikimedia.org/w/api.php?format=json&origin=*";

async function commonsInfo(title) {
  const d = await j(`${C}&action=query&prop=imageinfo&iiprop=url|extmetadata|mime&iiurlwidth=1600&titles=${encodeURIComponent(title)}`);
  const p = Object.values(d.query?.pages || {})[0];
  const ii = p?.imageinfo?.[0]; if (!ii) return null;
  const m = ii.extmetadata || {};
  const lic = strip(m.LicenseShortName?.value);
  if (!/image\/(jpeg|png|webp)/.test(ii.mime || "")) return { reject: `mime ${ii.mime}` };
  if (!OK_LICENSE.test(lic)) return { reject: `licence "${lic}"` };
  let artist = strip(m.Artist?.value);
  if (!artist || /^unknown/i.test(artist)) artist = "Unknown author";
  artist = artist.slice(0, 60);
  return { url: ii.thumburl || ii.url, page: ii.descriptionurl, licence: lic, author: artist, title };
}
async function resolve(req) {
  if (req.commons) return commonsInfo(req.commons);
  if (req.wiki) {
    const d = await j(`https://en.wikipedia.org/w/api.php?format=json&origin=*&action=query&prop=pageimages&piprop=name&titles=${encodeURIComponent(req.wiki)}`);
    const name = Object.values(d.query?.pages || {})[0]?.pageimage;
    return name ? commonsInfo(`File:${name}`) : null;
  }
  if (req.search) {
    const d = await j(`${C}&action=query&list=search&srnamespace=6&srlimit=15&srsearch=${encodeURIComponent(req.search)}`);
    for (const h of d.query?.search || []) { const i = await commonsInfo(h.title); if (i && !i.reject) return i; }
    return null;
  }
  if (req.nasa) {
    const d = await j(`https://images-api.nasa.gov/search?media_type=image&q=${encodeURIComponent(req.nasa)}`);
    const it = d.collection?.items?.[req.pick || 0]; if (!it) return null;
    const meta = it.data?.[0] || {};
    const links = await j(it.href); const big = links.find((u) => /~large\.jpg$/.test(u)) || links.find((u) => /~orig\.jpg$/.test(u)) || links.find((u) => /\.jpg$/.test(u));
    return big ? { url: big.replace(/^http:/, "https:"), page: `https://images.nasa.gov/details/${meta.nasa_id}`, licence: "NASA media, not copyrighted", author: meta.center ? `NASA ${meta.center}` : "NASA", title: meta.title } : null;
  }
  return null;
}

const credits = [], missing = [];
let n = 0;
async function photo(req) {
  if (!req) return null;
  try {
    const i = await resolve(req);
    if (!i || i.reject) { missing.push({ req, why: i?.reject || "not found" }); return null; }
    const r = await fetch(i.url, { headers: UA, signal: AbortSignal.timeout(60000) });
    if (!r.ok) { missing.push({ req, why: `download HTTP ${r.status}` }); return null; }
    const file = `img/${++n}.${/\.png/i.test(i.url) ? "png" : "jpg"}`;
    writeFileSync(join(pub, file), Buffer.from(await r.arrayBuffer()));
    credits.push({ file, ...i });
    const short = i.licence.startsWith("NASA") ? i.author : `${i.author} / ${i.licence}`;
    return { file, credit: `Photo: ${short}`, focus: req.focus };
  } catch (e) { missing.push({ req, why: String(e.message).slice(0, 160) }); return null; }
}

const words = (s) => String(s || "").split(/\s+/).filter(Boolean).length;
const hold = (w, min = 2.0) => Math.round(Math.max(min, w / 3.1 + 0.9) * FPS);
const beats = [];
for (const b of spec.beats) {
  const out = { ...b };
  if (b.photo) out.image = await photo(b.photo);
  if (b.left) out.left = { label: b.left.label, highlight: b.left.highlight, image: await photo(b.left.photo) };
  if (b.right) out.right = { label: b.right.label, highlight: b.right.highlight, image: await photo(b.right.photo) };
  delete out.photo;
  const w = words(b.kicker) * 0.5 + words(b.line) + (b.lines || []).reduce((a, l) => a + words(l), 0) + words(b.label) + (b.value ? 1.5 : 0)
    + (b.items || []).reduce((a, l) => a + words(l) + 1.5, 0) + words(b.left?.label) + words(b.right?.label);
  out.frames = b.seconds ? Math.round(b.seconds * FPS) : hold(w, b.type === "hook" ? 2.4 : 2.2);
  beats.push(out);
}
const themes = JSON.parse(readFileSync(new URL("./themes.json", import.meta.url), "utf8"));
const props = { channel: spec.channel_name, theme: typeof spec.theme === "string" ? themes[spec.theme] : spec.theme, beats };
writeFileSync(join(pub, "props.json"), JSON.stringify(props, null, 2));
const seconds = beats.reduce((a, b) => a + b.frames, 0) / FPS;

const creditLines = credits.map((c) => `- ${c.title.replace(/^File:/, "")}: ${c.author}, ${c.licence} (${c.page})`);
const description = [spec.description, "", "Sources:", ...spec.sources.map((s) => `- ${s}`), ...(credits.length ? ["", "Images:", ...creditLines] : []), "", "No sound on purpose: read along.", "", (spec.hashtags || []).join(" ")].join("\n");
writeFileSync(join(rdir, "meta.json"), JSON.stringify({ title: spec.title, description, tags: spec.tags || [], seconds }, null, 2));
writeFileSync(join(rdir, "credits.json"), JSON.stringify({ credits, missing }, null, 2));
console.log(`prepared ${spec.id}: ${beats.length} beats, ${seconds.toFixed(1)} s, ${credits.length} photos, ${missing.length} missing`);
