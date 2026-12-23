#!/usr/bin/env node
/** Builds the YouTube title, description and tags for the Leopold II episode, under YouTube's 5,000-character description limit
 *  (make-meta.mjs's text runs to about 8,600 characters and leaves out the cut-out portraits). Keeps: the blurb, the chapters from the render's
 *  own metadata, every source with its URL, a credit for every picture shown (with its file page where the licence needs attribution), the
 *  map credits, the music and sound credits. Usage: node platform/longform/v2/leopold/upload-text.mjs <render's episode-meta.json>  -> JSON on stdout */
import { readFileSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../../..");
const { EPISODE: e, SOURCES: S } = await import("../episodes/hidden-past-leopold.mjs");
const meta = JSON.parse(readFileSync(process.argv[2], "utf8"));
let chapters = meta.description.split("\n").filter((l) => /^\d+:\d\d /.test(l));
// with the render log as a second argument, chapter times come from where each part actually starts in the mix (make-meta estimates them)
if (process.argv[3]) { const log = JSON.parse(readFileSync(process.argv[3], "utf8")); const fmt = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`;
  const starts = (log.sfx || []).filter((x) => x.why?.startsWith("new part: ")).map((x) => [x.at + 0.1, x.why.slice(10)]);
  if (starts.length === chapters.length - 1) chapters = [chapters[0], ...starts.map(([t, p]) => `${fmt(t)} ${p.charAt(0).toUpperCase()}${p.slice(1)}`)]; }
const att = JSON.parse(readFileSync(join(ROOT, "src/skills/remotion-render/public/lf2/hidden-past/ATTRIBUTIONS.json"), "utf8"));
const epSrc = readFileSync(join(ROOT, "platform/longform/v2/episodes/hidden-past-leopold.mjs"), "utf8");
const used = [...new Set([...epSrc.matchAll(/lp-[a-z0-9-]+/g)].map((m) => m[0].replace(/-cutout$/, "")))].filter((id) => att[id]);
const needsLink = (l) => /BY/i.test(l);   // CC BY and CC BY-SA need attribution with a link; public domain and CC0 are credited by name
const who = (a) => (a.author || a.credit_line.split(",")[0] || "Unknown").replace(/Unknown author Unknown author|Anonymous Unknown author/, "Unknown author").trim() || "Unknown author";
const linked = used.filter((id) => needsLink(att[id].licence)).map((id) => `${att[id].claim || id}: ${who(att[id])}, ${att[id].licence} (${att[id].source_url})`);
const NAME = { "lp-leopold-nadar": "Leopold II portrait", "lp-leopold-bust": "Leopold II portrait", "lp-nsala": "Nsala of Wala, 1904", "lp-map-1877": "Congo basin map, 1877",
  "lp-leopold-young": "Leopold as a young man", "lp-stanley": "Henry Morton Stanley", "lp-williams": "George Washington Williams", "lp-berlin-engraving": "Berlin Conference engraving",
  "lp-reveillon-1884": "Le Frondeur cartoon, 1884", "lp-map-revenue": "Revenue divisions map", "lp-rubber-lusambo": "Collecting rubber, Lusambo", "lp-harris-group": "The Harrises with a group in the Congo",
  "lp-morel": "E. D. Morel", "lp-casement": "Roger Casement", "lp-gould-1906": "Gould cartoon, 1906", "lp-punch-coils": "'In the Rubber Coils', Punch, 1906", "lp-antwerp-1909": "Antwerp, 6 June 1909",
  "lp-proclamation-1908": "Annexation proclamation, 1908", "lp-funeral-1909": "Funeral of Leopold II, 1909", "lp-tervuren-museum": "AfricaMuseum, Tervuren", "lp-tervuren-1897": "Tervuren exhibition guide, 1897", "lp-tervuren-bust": "Bust of Leopold II, Tervuren" };
const plain = used.filter((id) => !needsLink(att[id].licence)).map((id) => { if (!NAME[id]) throw new Error(`no short name for ${id}`); return `${NAME[id]} (${who(att[id]).replace(/, publisher$/, "").replace(/\.$/, "")}${/CC0/i.test(att[id].licence) ? ", CC0" : ""})`; });
const lib = Object.fromEntries(JSON.parse(readFileSync(join(ROOT, "config/longform-audio-library.json"), "utf8")).assets.map((a) => [a.slot, a]));
const music = lib[e.sound.bed];
const SHORT = { CAS: "Roger Casement, report (Africa No. 1, 1904) and Further Correspondence (Cd. 2097, 1904)", COM: "Commission of Enquiry report (1905; English translation 1906)",
  MOR04: "E. D. Morel, King Leopold's Rule in Africa (1904)", WIL: "George Washington Williams, Open Letter to Leopold II (1890), BlackPast transcription",
  TW: "Mark Twain, King Leopold's Soliloquy (1905)", DIPLO: "German Federal Foreign Office, Political Archive: General Act of the Berlin Conference (1885)",
  NYRB: "Jean-Luc Vellut and Adam Hochschild, New York Review of Books, 12 Jan 2006", NPR: "NPR, 30 June 2020", EURO: "Euronews, 30 June 2020", CNN: "CNN, 30 June 2020" };
const src = Object.entries(S).filter(([k]) => SHORT[k]).map(([k, s]) => `- ${SHORT[k]}: ${s.url}`);
if (src.length !== Object.keys(SHORT).length) throw new Error("a source key is missing");
const description = [
  ...e.blurb, "",
  "Chapters:", ...chapters, "",
  "Sources:", ...src,
  "- Wikipedia articles were used only to find sources, never as the only source for a claim.",
  "- Areas: our calculation from Natural Earth outlines (modern borders). Coordinates: Wikipedia API.", "",
  "Pictures (Wikimedia Commons, credited on screen):", ...linked, `Public domain unless marked CC0: ${plain.join("; ")}.`,
  "Portrait cut-outs are made from these same photographs.", "",
  "Maps: Natural Earth (public domain), modern borders. Satellite: Sentinel-2 cloudless by EOX (CC BY 4.0), contains modified Copernicus Sentinel data.",
  `Music: "Heart of Nowhere" by Kevin MacLeod (incompetech.com), licensed under Creative Commons: By Attribution 3.0, https://creativecommons.org/licenses/by/3.0/ (${music.source_page})`,
  `Sound effects (CC0, freesound.org): ${["SFX_WHOOSH", "SFX_PAPER"].map((k) => `"${lib[k].title}" by ${lib[k].creator}`).join("; ")}.`, "",
  "#HiddenPast #History #CongoFreeState",
].join("\n");
const tags = ["Leopold II", "Congo Free State", "Belgian Congo", "King Leopold's Ghost", "Roger Casement", "E. D. Morel", "Casement Report", "rubber", "colonialism", "history documentary", "African history", "Belgium"];
if (description.length > 5000) { console.error(description); console.error(`description is ${description.length} characters, over YouTube's 5,000`); process.exit(1); }
if (/[<>]/.test(description)) { console.error("description contains < or >, which YouTube rejects"); process.exit(1); }
console.log(JSON.stringify({ title: e.title, description, tags, chars: description.length }, null, 1));
