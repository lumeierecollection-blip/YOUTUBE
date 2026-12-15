// Hidden Past landscape long-form (owner 2026-12-15: "new long and short forms for everything"). Built from the satellite Short stories because
// those are the channel's winners (Llivia 1,244 views, Point Roberts 1,175, Diomede 672) and the long-forms on other themes lose (23-296;
// docs/channel-studies/DIAGNOSIS-2026-12-15.md on claude/remaster-2026-12). One continuous camera in RealLifeLore's frame, the stories in order,
// a wide Europe view between them. Every story's claims are checked against its own fetched page exactly as the Shorts do; the only lines
// without a claim are the opening framing, the numbered transitions and the closing question, each marked editorial.
import { spawnSync } from "node:child_process";
import { renameSync } from "node:fs";
import { runFixedShort } from "../../production/fixed-short.mjs";
import { GEO_PROPS, PALETTE, STORIES } from "./sat-stories.mjs";
import { SOUND, CREDIT, pageText, squash, channel } from "./sat-short-preview.mjs";

const ORDER = ["jungholz", "kleinwalsertal", "busingen", "campione", "llivia", "baarle"];
const NUM = ["One", "Two", "Three", "Four", "Five", "Six"];
const PLACE = { jungholz: "Jungholz, in Austria", kleinwalsertal: "the Kleinwalsertal, also in Austria", busingen: "Büsingen, in Germany", campione: "Campione d'Italia, in Italy", llivia: "Llívia, in Spain", baarle: "Baarle, on the border of Belgium and the Netherlands" };
const ED = (editorial) => ({ allow_no_claim: true, editorial });
const STYLE = "Brisk, curious and conversational, like a YouTube geography explainer pointing at a map, about 185 words a minute, short natural pauses between sentences";

export default async function satLong({ key, runId, tools }) {
  // 1. Every claim of every story must be found in its fetched page, or nothing renders.
  const checked = [], missing = [], claims = [], sources = [];
  for (const k of ORDER) {
    const S = STORIES[k], pages = {};
    for (const [sk, s] of Object.entries(S.sources)) pages[sk] = await pageText(s);
    for (const c of S.claims) for (const m of c.musts) { const found = pages[m.from].includes(squash(m.text)); checked.push({ story: k, claim_id: c.claim_id, text: m.text, found }); if (!found) missing.push(`${k}/${c.claim_id}: "${m.text}"`); }
    for (const { musts, ...c } of S.claims) claims.push({ ...c, claim_id: `${k}-${c.claim_id}` });
    for (const s of Object.values(S.sources)) sources.push({ source_id: s.id, url: s.url, published: "2026-12-04" });
  }
  tools.write("claim-check.json", { checked });
  if (missing.length) throw new Error(`claim text not found in the fetched pages: ${missing.join(" | ")}`);
  tools.stage("research_complete", "ok", { claims: claims.length });

  // 2. Script and scenes: the opening, then each story (its longest wording of every line, its own question dropped), joined by a wide view.
  const scenes = [], sentences = [];
  const wide = (at, z, objective, tag) => ({ kind: "flight", objective, background: "satellite imagery", cam: { at, z }, tag, overlays: [] });
  scenes.push(wide([9.2, 47.6], 5.2, "Europe from above; the six places marked as the camera settles", "Six places"));
  sentences.push({ text: "Here are six places in Europe you can only reach by road through another country.", scene: 0, claim_ids: [], ...ED("framing of the six stories that follow; each story's own claims are checked") });
  ORDER.forEach((k, n) => {
    const S = STORIES[k], first = S.scenes[0];
    if (n > 0) {
      scenes.push(wide(first.cam.at, 7.2, `Fly out over Europe and in toward ${k}`, `Number ${n + 1}`));
      sentences.push({ text: `Number ${NUM[n].toLowerCase()}: ${PLACE[k]}.`, scene: scenes.length - 1, claim_ids: [], ...ED("transition naming the next place") });
    } else sentences.push({ text: `Number one: ${PLACE[k]}.`, scene: 0, claim_ids: [], ...ED("transition naming the first place") });
    const base = scenes.length;
    S.scenes.forEach((sc) => scenes.push(sc));
    for (const sl of S.slots) {
      if (sl.allow_no_claim) continue;                                        // the Short's own closing question
      const v = sl.variants[0];
      sentences.push({ text: typeof v === "string" ? v : v.text, scene: base + sl.scene, claim_ids: ((typeof v === "string" ? sl.claim_ids : v.claim_ids) || []).map((id) => `${k}-${id}`) });
    }
  });
  scenes.push(wide([9.2, 47.6], 5.0, "Pull back over Europe for the question", "Which one?"));
  sentences.push({ text: "So which of these six would you visit first?", scene: scenes.length - 1, claim_ids: [], ...ED("question to the viewer, not a factual claim") });
  sentences.push({ text: "Tell me in the comments.", scene: scenes.length - 1, claim_ids: [], ...ED("call to comment, not a factual claim") });
  // drop scenes no sentence points at, renumber
  const used = [...new Set(sentences.map((s) => s.scene))].sort((a, b) => a - b), map = new Map(used.map((o, i) => [o, i]));
  const finalScenes = used.map((o) => scenes[o]), finalSentences = sentences.map((s) => ({ ...s, scene: map.get(s.scene) }));
  tools.write("script-fit.json", { stories: ORDER, sentences: finalSentences.length, words: finalSentences.map((s) => s.text).join(" ").split(/\s+/).length });

  const flagData = Object.assign({}, ...ORDER.map((k) => STORIES[k].locator?.flagData || {}));
  const makeProps = async () => ({ geo: GEO_PROPS, credit: CREDIT, sourceTag: "Sources: Wikipedia articles on each place, fetched and checked before rendering. Roads shown are computed routes.", locator: { flagData }, palette: PALETTE });
  const meta = {
    title: "6 Places in Europe You Can Only Reach Through Another Country",
    description: `Six places in Europe whose only road home runs through a foreign country: Jungholz and the Kleinwalsertal (Austria), Büsingen (Germany), Campione d'Italia (Italy), Llívia (Spain) and Baarle (Belgium and the Netherlands).\n\nEvery fact is from the Wikipedia article on each place, fetched and checked when this video was made.\n\nMusic: ${SOUND.music.credit}.\n\n#geography #borders #maps`,
    tags: ["geography", "borders", "enclaves", "exclaves", "europe", "maps", "jungholz", "kleinwalsertal", "busingen", "campione d'italia", "llivia", "baarle"],
  };
  const spec = { topic: "Six places in Europe you can only reach through another country", claims, sources: [...new Map(sources.map((s) => [s.url, s])).values()], sentences: finalSentences, scenes: finalScenes, compositionId: "HiddenPastSatLong", size: { width: Math.round(1920 * (Number(process.env.PREVIEW_SCALE) || 1)), height: Math.round(1080 * (Number(process.env.PREVIEW_SCALE) || 1)) }, music: SOUND.music, sfxFor: SOUND.sfxFor, edgeVoice: channel.voice.tts, style: STYLE, metadata: meta, minSeconds: 120, maxSeconds: 480, makeProps };
  const result = await runFixedShort({ key, runId, tools, spec });

  // Loudness: about -14 LUFS like the Shorts, audio only, video copied.
  const ff = (args) => spawnSync("ffmpeg", args, { encoding: "utf8", maxBuffer: 1 << 26 });
  const tmp = result.video.replace(/\.mp4$/, ".norm.mp4");
  const r = ff(["-y", "-v", "error", "-i", result.video, "-c:v", "copy", "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "48000", "-c:a", "aac", "-b:a", "192k", tmp]);
  if (r.status !== 0) throw new Error(`loudnorm failed: ${String(r.stderr).slice(-300)}`);
  renameSync(tmp, result.video);
  tools.write("quality-report.json", { format: "hidden_past_satellite_long_six_places", technical: result.qa });
  return result;
}
