import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import Ajv from "ajv";
import { runFixedShort } from "../../production/fixed-short.mjs";
import { audioPlan, blueprint, claims, hookOptions, makeScriptPackage, metadata, retentionMarkdown, researchMarkdown, scenes, sentences, shortSentences, sources, targetSeconds, topic, visualAssets } from "./episodes/gemini-skills-20261230.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "../../..");
const contracts = join(root, "platform/contracts");

function validatePackage(pkg) {
  const ajv = new Ajv({ allErrors: true, strict: false });
  const claimSchema = JSON.parse(readFileSync(join(contracts, "claim-record.schema.json"), "utf8"));
  const blueprintSchema = JSON.parse(readFileSync(join(contracts, "story-blueprint.schema.json"), "utf8"));
  const packageSchema = JSON.parse(readFileSync(join(contracts, "script-package.schema.json"), "utf8"));
  ajv.addSchema(claimSchema, "claim-record.schema.json");
  ajv.addSchema(blueprintSchema, "story-blueprint.schema.json");
  const validate = ajv.compile(packageSchema);
  if (!validate(pkg)) throw new Error(`script-package schema failed: ${JSON.stringify(validate.errors)}`);
}

export default async function preview({ key, runId, tools }) {
  // Prevent the workflow's optional model keys from being used for narration or script generation.
  process.env.TTS_PROVIDER = "edge";
  tools.write("research.md", researchMarkdown);
  tools.write("retention-review.md", retentionMarkdown);
  tools.write("assets.json", { note: "All visuals are original code-rendered diagrams; no external image assets.", assets: visualAssets });
  tools.write("audio-plan.json", audioPlan);
  tools.write("claims.json", claims);
  tools.write("sources.json", { retrieved: "2026-12-30", sources });
  tools.write("story-outline.md", `# ${topic}\n\nCentral question: ${blueprint.central_question}\n\nThesis: ${blueprint.thesis}\n\nConclusion: ${blueprint.conclusion}\n`);

  let finalSentences = sentences;
  const shorter = () => {
    finalSentences = shortSentences;
    return { sentences: finalSentences, scenes };
  };
  const initialPackage = makeScriptPackage(finalSentences, 27);
  validatePackage(initialPackage);

  const result = await runFixedShort({
    key, runId, tools,
    spec: {
      topic, claims, sources, sentences: finalSentences, scenes,
      compositionId: "AiTestedShort",
      edgeVoice: "en-US-AndrewNeural",
      style: null,
      metadata,
      music: { mood: "editorial", level: 0.18 },
      minSeconds: 20,
      maxSeconds: 30,
      refit: shorter,
      makeProps: ({ timeline }) => ({
        captionChunks: timeline.captions,
        pageUrl: "chrome://skills (documentation context only; no live capture)",
        pageHost: "Chrome for Developers",
        sourceLine: "SOURCES: GOOGLE CHROME HELP + CHROME DEVELOPERS",
        sourceQuote: "For each request, Gemini sees only the name and description of your skills."
      })
    }
  });

  const pkg = makeScriptPackage(finalSentences, result.narration.seconds);
  validatePackage(pkg);
  tools.write("script-package.json", pkg);
  tools.write("script-final.md", finalSentences.map((s) => s.text).join("\n"));
  tools.write("script-quality-report.json", pkg.quality_report);

  const plan = {
    channel: key,
    production_run: runId,
    format: "short",
    scenes: result.timeline.scenes.map((t, i) => {
      const sourceScene = scenes[i];
      const sceneSentences = finalSentences.filter((s) => s.scene === i);
      return {
        scene_id: t.id,
        narration: sceneSentences.map((s) => s.text).join(" "),
        main_point: sourceScene.main_point,
        visual_objective: sourceScene.visual_objective,
        treatment: sourceScene.treatment,
        background: sourceScene.background,
        skill: sourceScene.skill,
        assets: sourceScene.assets,
        animation: sourceScene.animation,
        on_screen_text: sourceScene.on_screen_text,
        claim_ids: [...new Set(sceneSentences.flatMap((s) => s.claim_ids))],
        data_sources: sourceScene.data_sources,
        transition: sourceScene.transition,
        start_s: t.start_s,
        end_s: t.end_s,
        duration_s: Number((t.end_s - t.start_s).toFixed(2)),
        camera_movement: sourceScene.animation,
        audio: { music: audioPlan.music, sfx: audioPlan.sfx },
        emotional_information_purpose: sourceScene.objective,
        render_component: "AiTestedSkillsShort"
      };
    })
  };
  const sceneSchema = JSON.parse(readFileSync(join(contracts, "scene-plan.schema.json"), "utf8"));
  const validatePlan = new Ajv({ allErrors: true, strict: false }).compile(sceneSchema);
  if (!validatePlan(plan)) throw new Error(`scene-plan schema failed: ${JSON.stringify(validatePlan.errors)}`);
  tools.write("scene-plan.json", plan);
  tools.write("retention-review.json", { status: "qualitative_pre_render_complete", predictor: "No suitable pre-render quantitative predictor used; no simulated curve or audience score claimed", review_file: "retention-review.md" });
  tools.write("audio-review.json", {
    status: "UNVERIFIED_PENDING_HUMAN_LISTENING",
    voice: result.narration.engine,
    narration_seconds: result.narration.seconds,
    wpm: result.narration.wpm,
    playback_speed: result.narration.playback_speed,
    stems: ["voice-track.mp3", "music.wav", "voice-and-music.mp3"],
    music: audioPlan.music,
    sfx: audioPlan.sfx,
    note: "Automated checks do not constitute human listening approval. Private upload remains blocked until a person listens to the final MP4 and stems."
  });
  tools.write("production-record.json", {
    video_id: "AIT-SHORT-20261230",
    topic,
    script_status: "complete",
    scene_plan_status: "complete",
    retention_assessment: "qualitative, revised and reassessed before render",
    assets: "original diagrams only; no screenshots or third-party visuals",
    render_status: "complete if this run succeeds",
    qa_status: result.qa.pass ? "technical_pass" : "technical_fail",
    visual_approval: "pending separate review",
    audio_approval: "pending human listening review",
    upload_status: "not uploaded"
  });
  if (!result.qa.pass) throw new Error(`technical QA failed: ${JSON.stringify(result.qa.failures)}`);
}