// Hidden Past landscape long-form: "Why Thailand and Cambodia Keep Fighting Over a 1,000-Year-Old Temple" (Preah Vihear).
// Topic and shape from RealLifeLore's long-forms ("Why The Taliban Are Begging The US To Come Back"): one place, the hidden history
// that explains today's fighting. Built to the channel audit (reverse-engineering/channel-audit/report/FINDINGS-2026-12-15.md on
// claude/remaster-2026-12): long joined sentences (RealLifeLore 25-29 words), about 166 words a minute, master near -16.7 LUFS.
// Every claim's text must be found in the fetched Wikipedia page (Preah Vihear Temple) or nothing renders; the closing line and the
// question carry no claim and are marked editorial. One continuous satellite camera, RealLifeLore frame (HiddenPastSatLong).
import { spawnSync } from "node:child_process";
import { readFileSync, renameSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { runFixedShort } from "../../production/fixed-short.mjs";
import { GEO_PROPS, PALETTE } from "./sat-stories.mjs";
import { SOUND, CREDIT, pageText, squash, channel } from "./sat-short-preview.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const FLAGS = JSON.parse(readFileSync(join(here, "../../../data/geo/phase-b/hp-flags-asia.json"), "utf8")).flags;
const SRC = { id: "wiki-preah-vihear", url: "https://en.wikipedia.org/wiki/Preah_Vihear_Temple", api: "Preah Vihear Temple" };
const C = PALETTE.overlay;
const T = [104.6803, 14.3883], BKK = [100.5018, 13.7563], PNH = [104.9282, 11.5564];
const TH = (at, t) => ({ k: "label", at, text: "Thailand", kind: "country", t }), KH = (at, t) => ({ k: "label", at, text: "Cambodia", kind: "country", t });
const tag = (text, t = 0.5, dy = 60) => ({ k: "label", at: T, text, kind: "zone", dy, t });
const ED = (editorial) => ({ allow_no_claim: true, editorial });

// [scene index, sentence, claim id, verbatim texts the page must contain]
const LINES = [
  [0, "High on a five hundred and twenty-five metre cliff, right on the border between Thailand and Cambodia, sits a temple that the two countries have fought over again and again.", "P1", ["on top of a 525-metre (1,722 ft) cliff in the Dângrêk Mountains"]],
  [1, "The strange part is that the treaty which drew this border should have put the temple in Thailand, and yet an international court decided that it belongs to Cambodia.", "P2", ["which placed nearly the entirety of the temple on Thailand's side", "the ICJ ruled 9 to 3 that the temple belonged to Cambodia"]],
  [2, "It was built by the Khmer Empire as a Hindu temple, most of it during the reigns of the kings Suryavarman the First and Suryavarman the Second, and over time it became a Buddhist temple.", "P3", ["built by the Khmer Empire as a Hindu temple", "Over time, it became a Buddhist temple"]],
  [3, "In 1904, Siam and the French colonial authorities ruling Cambodia agreed to draw their border along the watershed line of the Dângrêk mountains, which placed nearly the entire temple on Thailand's side.", "P4", ["In 1904, Siam and the French colonial authorities ruling Cambodia formed a joint commission to demarcate their mutual border to largely follow the watershed line of the Dângrêk mountain range"]],
  [4, "But in 1907, after survey work, French officers drew up a map of the border, and the version Cambodia used, published in 1908, showed the temple on the Cambodian side.", "P5", ["In 1907, after survey work, French officers drew up a map to show the border's location", "which showed the temple on Cambodian territory"]],
  [5, "For more than five decades the Siamese and later Thai authorities did not object to that map, not even when a French colonial official received the Siamese prince Damrong at the temple itself in 1930.", "P6", ["in over the five decades after the map was drawn, the Siamese/Thai authorities had not objected", "received the Siamese scholar and government figure Prince Damrong at the temple in 1930"]],
  [6, "When French troops withdrew from Cambodia in 1954, Thai forces occupied the temple to enforce their claim, and in 1959 Cambodia asked the International Court of Justice to rule on it.", "P7", ["Following the withdrawal of French troops from Cambodia in 1954, Thai forces occupied the temple to enforce their claim", "in 1959 asked the ICJ to rule"]],
  [7, "Diplomatic relations were severed, and threats of force were voiced by both governments.", "P8", ["Diplomatic relations were severed, and threats of force were voiced by both governments"]],
  [8, "On the fifteenth of June 1962, the court ruled nine to three that the temple belonged to Cambodia, and that Thailand was obliged to withdraw all the troops it had stationed there.", "P9", ["On 15 June 1962, the ICJ ruled 9 to 3 that the temple belonged to Cambodia, that Thailand was obliged to withdraw all troops stationed there"]],
  [9, "The reasoning came down to an old legal principle, that he who is silent is taken to agree, because Thailand had stayed silent about the map for all those years.", "P10", ["he who is silent is taken to agree"]],
  [9, "One of the judges, the Australian Sir Percy Spender, wrote a scathing dissent for the minority.", "P11", ["Australian judge Sir Percy Spender wrote a scathing dissent for the minority"]],
  [10, "On the eighth of July 2008, the temple was added to the World Heritage list despite several protests from Thailand, because the map implied Cambodian ownership of disputed land next to it.", "P12", ["On 8 July 2008, the World Heritage Committee decided to add Prasat Preah Vihear", "despite several protests from Thailand, since the map implied Cambodian ownership of disputed land next to the temple"]],
  [11, "A military clash followed in October 2008, and in February 2011, while Thai officials were in Cambodia negotiating the dispute, the two armies clashed again, with injuries and deaths on both sides.", "P13", ["One such military clash occurred in October 2008", "when Thai officials were in Cambodia negotiating the dispute, Thai and Cambodian troops clashed, resulting in injuries and deaths on both sides"]],
  [12, "In November 2013 the court ruled again, this time that the land next to the temple on its east and west sides also belongs to Cambodia, and that any Thai security forces there should leave.", "P14", ["The ICJ ruled on 11 November 2013 that the land adjacent to the temple on the east and west", "and that any Thai security forces still in that area should leave"]],
  [13, "Then, during the 2025 border conflict, Cambodia's Ministry of Culture said Thai attacks had damaged five hundred and sixty-two sections of the temple complex, while the Thai government said it was targeting Cambodian military assets inside it.", "P15", ["the Cambodian Ministry of Culture and Fine Arts said the temple suffered substantial damage from Thai attacks, with 562 sections of the complex affected", "the Thai government has said that it was targeting Cambodian military assets within the temple"]],
];
const SCENES = [
  { cam: { at: [102.9, 13.2], z: 5.7 }, tag: "Thailand and Cambodia", overlays: [TH([101.6, 15.4], 0.3), KH([104.6, 12.6], 0.6), { k: "point", at: T, color: C.zone, pulse: true, t: 0.9 }, { k: "label", at: BKK, text: "Bangkok", kind: "place", t: 1.2 }, { k: "label", at: PNH, text: "Phnom Penh", kind: "place", t: 1.4 }] },
  { cam: { at: T, z: 12.2 }, tag: "The treaty vs the court", overlays: [{ k: "point", at: T, color: C.zone, pulse: true, t: 0.1 }, TH([T[0], T[1] + 0.07], 0.4), KH([T[0], T[1] - 0.07], 0.8), tag("Preah Vihear Temple", 0.2)] },
  { cam: { at: T, z: 16.2 }, tag: "Built by the Khmer Empire", overlays: [tag("Khmer Empire, Hindu temple", 0.4)] },
  { cam: { at: [T[0] - 0.15, T[1] + 0.03], z: 10.4 }, tag: "1904: the watershed line", overlays: [{ k: "label", at: [T[0] - 0.35, T[1] + 0.02], text: "Dângrêk Mountains", kind: "place", t: 0.5 }, tag("Watershed: Thailand's side", 1.2, 70)] },
  { cam: { at: T, z: 13.4 }, tag: "1907: the French map", overlays: [tag("1907 map: Cambodia's side", 0.5)] },
  { cam: { at: T, z: 15.0 }, tag: "Five decades of silence", overlays: [tag("1930: Prince Damrong's visit", 0.6)] },
  { cam: { at: T, z: 12.6 }, tag: "1954: Thai troops", overlays: [tag("Thai forces occupy, 1954", 0.5), TH([T[0], T[1] + 0.06], 0.9)] },
  { cam: { at: [102.9, 13.2], z: 6.2 }, tag: "Relations cut", overlays: [{ k: "label", at: BKK, text: "Bangkok", kind: "place", t: 0.3 }, { k: "label", at: PNH, text: "Phnom Penh", kind: "place", t: 0.5 }, { k: "point", at: T, color: C.zone, pulse: true, t: 0.7 }] },
  { cam: { at: T, z: 14.2 }, tag: "1962: the court", stat: { t: 0.6, color: C.zone, rows: [{ value: "9-3", label: "ICJ vote, 15 June 1962" }], source: "Source: Wikipedia, Preah Vihear Temple" }, overlays: [KH([T[0], T[1] - 0.03], 0.4)] },
  { cam: { at: T, z: 15.4 }, tag: "Silence means consent", overlays: [tag("He who is silent is taken to agree", 0.5)] },
  { cam: { at: T, z: 16.0 }, tag: "World Heritage, 2008", overlays: [tag("World Heritage Site, 2008", 0.5)] },
  { cam: { at: T, z: 12.8 }, tag: "2008 and 2011", overlays: [tag("Clashes: 2008, 2011", 0.5), TH([T[0], T[1] + 0.06], 0.8), KH([T[0], T[1] - 0.06], 1.0)] },
  { cam: { at: T, z: 13.8 }, tag: "2013: east and west", overlays: [{ k: "label", at: [T[0] - 0.02, T[1]], text: "West: Cambodia", kind: "zone", t: 0.5 }, { k: "label", at: [T[0] + 0.02, T[1]], text: "East: Cambodia", kind: "zone", t: 0.9 }] },
  { cam: { at: T, z: 16.4 }, tag: "2025: the damage", stat: { t: 0.8, color: C.zone, rows: [{ value: "562", label: "sections damaged (Cambodia's ministry)" }], source: "Source: Wikipedia, Preah Vihear Temple" }, overlays: [] },
  { cam: { at: [102.9, 13.2], z: 5.9 }, tag: "Map or mountains?", overlays: [TH([101.6, 15.4], 0.3), KH([104.6, 12.6], 0.5), { k: "point", at: T, color: C.zone, pulse: true, t: 0.7 }] },
].map((s, i) => ({ kind: i === 0 ? "hook" : "beat", objective: s.tag, background: "satellite imagery", ...s }));

export default async function pvLong({ key, runId, tools }) {
  const page = await pageText(SRC);
  const checked = LINES.flatMap(([, , id, musts]) => musts.map((m) => ({ claim_id: id, text: m, found: page.includes(squash(m)) })));
  tools.write("claim-check.json", { page: SRC.url, checked });
  const missing = checked.filter((c) => !c.found);
  if (missing.length) throw new Error(`claim text not found in the fetched page: ${missing.map((m) => `${m.claim_id}: "${m.text}"`).join(" | ")}`);
  tools.stage("research_complete", "ok", { claims: LINES.length });
  const claims = LINES.map(([, text, id]) => ({ claim_id: id, claim: text, source_id: SRC.id, source_url: SRC.url }));
  const sentences = LINES.map(([scene, text, id]) => ({ text, scene, claim_ids: [id] }));
  sentences.push({ text: "So a temple built a thousand years ago now sits on a cliff where a map, a long silence and two court rulings decided which country it belongs to.", scene: 14, claim_ids: [], ...ED("conclusion restating the checked facts above") });
  sentences.push({ text: "Should a border follow the mountains, or the map?", scene: 14, claim_ids: [], ...ED("question to the viewer, not a factual claim") });
  const makeProps = async () => ({ geo: GEO_PROPS, credit: CREDIT, sourceTag: "Source: Wikipedia, Preah Vihear Temple (fetched and checked when this video was made).", locator: { flagData: FLAGS }, palette: PALETTE });
  const meta = {
    title: "Why Thailand and Cambodia Keep Fighting Over a 1,000-Year-Old Temple",
    description: `Preah Vihear sits on a 525-metre cliff on the border between Thailand and Cambodia. The 1904 treaty's watershed line placed nearly all of it on Thailand's side, yet a 1907 French map put it in Cambodia, and in 1962 the International Court of Justice ruled 9 to 3 for Cambodia, because Thailand had not objected to the map for five decades.\n\nSource: Wikipedia, Preah Vihear Temple (fetched and checked when this video was made). Imagery: Sentinel-2 by EOX (CC BY 4.0). Flags: Wikimedia Commons (public domain).\n\nMusic: ${SOUND.music.credit}.\n\n#history #geography #borders`,
    tags: ["preah vihear", "thailand cambodia", "thailand cambodia border", "border dispute", "icj", "khmer empire", "history", "geography", "maps", "hidden past"],
  };
  const style = "Measured, curious and explanatory, like a RealLifeLore narrator walking through a map, about 166 words a minute, long flowing sentences, short natural pauses between them";
  const spec = { topic: "Why Thailand and Cambodia keep fighting over Preah Vihear", claims, sources: [{ source_id: SRC.id, url: SRC.url, published: "2026-12-15" }], sentences, scenes: SCENES, compositionId: "HiddenPastSatLong", size: { width: Math.round(1920 * (Number(process.env.PREVIEW_SCALE) || 1)), height: Math.round(1080 * (Number(process.env.PREVIEW_SCALE) || 1)) }, music: SOUND.music, sfxFor: SOUND.sfxFor, edgeVoice: channel.voice.tts, style, metadata: meta, minSeconds: 150, maxSeconds: 540, makeProps };
  const result = await runFixedShort({ key, runId, tools, spec });
  // RealLifeLore long-forms measure -16.3 to -17.2 LUFS (channel audit): master at -16.7
  const ff = (args) => spawnSync("ffmpeg", args, { encoding: "utf8", maxBuffer: 1 << 26 });
  const tmp = result.video.replace(/\.mp4$/, ".norm.mp4");
  const r = ff(["-y", "-v", "error", "-i", result.video, "-c:v", "copy", "-af", "loudnorm=I=-16.7:TP=-1.5:LRA=7", "-ar", "48000", "-c:a", "aac", "-b:a", "192k", tmp]);
  if (r.status !== 0) throw new Error(`loudnorm failed: ${String(r.stderr).slice(-300)}`);
  renameSync(tmp, result.video);
  tools.write("quality-report.json", { format: "hidden_past_satellite_long_preah_vihear", technical: result.qa });
  return result;
}
