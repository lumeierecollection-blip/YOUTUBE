import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { runFixedShort } from "../../production/fixed-short.mjs";
import { commonsAsset, dataUri } from "../../production/commons.mjs";
import { audioPlan, blueprint, claims, metadata, researchMarkdown, retentionMarkdown, scenes, sentences, shortSentences, sources, targetSeconds, topic } from "./episodes/pheasant-island-20261230.mjs";

const here = dirname(fileURLToPath(import.meta.url));

export default async function preview({ key, runId, tools }) {
  process.env.TTS_PROVIDER = "edge";
  const assetDir = join(tools.outDir, "assets");
  const [photo, map] = await Promise.all([
    commonsAsset({ title: "File:Irun - Isla de los Faisanes sobre el río Bisasoa 02.jpg", dir: assetDir, id: "pheasant-island-photo", role: "contemporary island photograph; shown without pan or zoom", kind: "authentic" }),
    commonsAsset({ title: "File:Plan de l'Isle de la Conférence (actuelle Ile des Faisans) - btv1b10568016r.jpg", dir: assetDir, id: "pheasant-island-plan-19c", role: "nineteenth-century lithographic plan; not represented as a 1659 document", kind: "authentic" })
  ]);
  const assetEntries = [photo.entry, map.entry];
  const images = { photo: await dataUri(photo.file), plan: await dataUri(map.file) };
  const credits = { photo: photo.entry.credit_line, plan: map.entry.credit_line };

  tools.write("research.md", researchMarkdown);
  tools.write("retention-review.md", retentionMarkdown);
  tools.write("retention-review.json", { status: "qualitative_pre_render_complete", predictor: "No suitable quantitative pre-render audience predictor used; no curve or score claimed", review_file: "retention-review.md" });
  tools.write("assets.json", { note: "Commons API metadata and reuse licences verified; the external image preview returned HTTP 429, so visual relevance must be checked from the remote render artifact before approval. If the actual content is unsuitable, replace it with the original schematic and continue; no robot-policy bypass was attempted.", assets: assetEntries });
  tools.write("audio-plan.json", audioPlan);
  tools.write("claims.json", claims);
  tools.write("sources.json", { retrieved: "2026-12-30", sources });
  tools.write("story-outline.md", `# ${topic}\n\nCentral question: ${blueprint.central_question}\n\nThesis: ${blueprint.thesis}\n\nConclusion: ${blueprint.conclusion}\n`);
  tools.write("scene-plan-enriched.json", { channel: key, production_run: runId, format: "short", target_seconds: targetSeconds, scenes });

  const result = await runFixedShort({
    key, runId, tools,
    spec: {
      topic, claims, sources, sentences, scenes,
      compositionId: "HiddenPastPheasantShort",
      edgeVoice: "en-GB-RyanNeural",
      metadata,
      music: { mood: "editorial", level: 0.12 },
      minSeconds: 20,
      maxSeconds: 30,
      refit: () => ({ sentences: shortSentences, scenes }),
      makeProps: ({ timeline }) => ({ images, credits, captionChunks: timeline.captions, sourceLine: "FRENCH MINISTRY · WIKIMEDIA COMMONS" })
    }
  });

  tools.write("audio-review.json", {
    status: "UNVERIFIED_PENDING_HUMAN_LISTENING",
    voice: result.narration.engine,
    narration_seconds: result.narration.seconds,
    wpm: result.narration.wpm,
    playback_speed: result.narration.playback_speed,
    stems: ["voice-track.mp3", "music.wav", "voice-and-music.mp3"],
    music: audioPlan.music,
    sfx: audioPlan.sfx,
    note: "Human listening and visual approval are still required before any private upload."
  });
  tools.write("production-record.json", {
    video_id: "HP-SHORT-20261230-PHEASANT",
    topic,
    script_status: "complete",
    scene_plan_status: "complete",
    retention_assessment: "qualitative, revised and reassessed pre-render",
    asset_status: "CC0 photo + Public-domain 19th-century plan rechecked by Commons API helper; originals manifest in assets.json",
    render_status: "complete if this run succeeds",
    qa_status: result.qa.pass ? "technical_pass" : "technical_fail",
    human_visual_review: "pending",
    human_audio_review: "pending",
    upload_status: "not uploaded; private-only after gates pass"
  });
  if (!result.qa.pass) throw new Error(`technical QA failed: ${JSON.stringify(result.qa.failures)}`);
}
