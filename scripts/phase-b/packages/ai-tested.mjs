import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { similarity } from "./_common.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const D = JSON.parse(readFileSync(join(ROOT, "data/longform/ai-tested/consistency-2026-12.json"), "utf8"));
const RUN_URL = "https://github.com/lumeierecollection-blip/YOUTUBE/actions/runs/47221594144";

const need = (c, m) => { if (!c) throw new Error(`ai-tested package: ${m}`); };
const model = (prefix) => { const m = D.models.find((x) => x.model.startsWith(prefix)); need(m, `model ${prefix}`); return m; };
const Q = (m, id) => { const q = m.questions.find((x) => x.id === id); need(q, `${m.model}/${id}`); return q; };
const g120 = model("openai/gpt-oss-120b"), g20 = model("openai/gpt-oss-20b"), qwen = model("qwen/qwen3.8-27b"), allam = model("allam-2-7b");
const tot = (m) => m.questions.reduce((n, q) => n + q.correct, 0);
const cnt = (q, v) => q.answers.filter((a) => a.got === v).length;
const distinct = (q) => new Set(q.answers.map((a) => a.got)).size;

// every figure in the Short narration, asserted from the stored run
const wd = [g120, g20, qwen, allam].map((m) => Q(m, "weekday").correct);
need(wd.join() === "10,8,2,0", `weekday ${wd}`);
need(D.runs === 10 && Q(g120, "weekday").truth === "thursday", "ten asks, truth thursday");
need(distinct(Q(qwen, "weekday")) === 5, "qwen five distinct weekday answers");
need(cnt(Q(allam, "weekday"), "sunday") === 8 && cnt(Q(allam, "weekday"), "saturday") === 2, "allam sunday 8, saturday 2");
need(g120.questions.length === 7 && tot(g120) === 70, "g120 70 of 70");
need(tot(qwen) === 29 && tot(allam) === 6, `qwen ${tot(qwen)} allam ${tot(allam)}`);

const VIS = {
  chat: "Real prompt and the stored reply as a chat panel, white editorial layout",
  compare: "Side-by-side results for the four models, counted right answers",
  flow: "Flat diagram of the test: one question, ten asks, four models",
  grid: "Grid of the ten stored replies per model, wrong ones marked",
  terminal: "Light-theme results table (no dark green terminal)",
  verdict: "Verdict card with the run's own limits on screen",
};

export async function packages() {
  const E = (await import(pathToFileURL(join(ROOT, "platform/longform/v2/episodes/ai-tested-consistency.mjs")).href)).EPISODE;
  const out = [];

  out.push({
    id: "AT-L1-consistency", channel: "ai-tested", format: "Long form (target 5 min; the draft is shorter, see blockers)",
    title: E.title,
    topic: "A measured test: four Groq-hosted chat models were asked seven fact questions ten times each. Only one gave the same right answer every time.",
    question: "If you ask an AI the same question ten times, do you get the same answer?",
    viewer: "People who use chatbots for facts and want an evidence-led test, not a hype review.",
    promise: "The real prompt, the real replies and a counted result per question, with the limits of the test stated.",
    dupcheck: "Not in data/topic-log.json or uploads; this batch's own draft platform/longform/v2/episodes/ai-tested-consistency.mjs; the data file is the artifact of GitHub Actions run 47221594144.",
    reference: { id: "h5zkzon0gM4", title: "AI Search, AI is reverse engineering everything (869 s)", timestamps: [
      ["0:00 to 0:20", "fast mashup montage hook"], ["0:20 to 4:00", "real website and benchmark captures with cursor movement"], ["4:00 to 5:00", "flat custom diagram for the explanation (a cake vs source code analogy)"], ["ending", "gameplay and a GitHub repo as evidence"],
    ] },
    formula: "Result and the real thing first, real captures as evidence, flat diagrams for explanation, light editorial design, a bed under a ~3.3 words per second voice.",
    differences: "Reference reports other people's tools; this is our own measured test. No montage hook (we have no third-party footage), so the hook is the real prompt and the real replies.",
    why: [
      "Analytics: the Dec 2 AI Tested report shows the channel's own results are small-sample; the one tested pattern that carried over is 'a result with a number in the first line' (hypothesis, no invented metrics).",
      "Evidence is our own run, fully re-checkable: the module refuses to load if a narrated figure does not match the stored JSON.",
      "Reference format: AI Search puts the real thing on screen first.",
    ],
    sources: [
      { id: "RUN", title: "AI Tested consistency run: 7 questions x 10 asks x 4 models (GitHub Actions)", url: RUN_URL, status: "our own run, 2026-12-03, raw replies kept in data/longform/ai-tested/consistency-2026-12.json", use: "every number" },
    ],
    limits: "Four models on Groq only; one run; default sampling settings (temperature not set); the harness extracts the first number or word from a reply, which mis-scored Allam's kilometre question (scored from raw replies instead, and shown on screen). A sample, not a ranking.",
    hook: E.beats[0].vo,
    beats: E.beats.map((b) => ({ id: b.id, part: b.part, vo: b.vo, visual: VIS[b.scene.type] || b.scene.type, footage: "Our own run's stored replies, shown as stored. A real capture of the GitHub Actions run page (RUN_URL) is NOT yet taken." })),
    motion: [
      "Clean white editorial layout: strong headline hierarchy, one number per scene, no purple gradient, no dark green terminal.",
      "Real prompt and real reply typed in as stored; wrong replies marked in red, correct in green, with the ten replies shown, not summarised.",
      "Cuts on the beat of the bed at sentence starts; floating labels enter by quick fades (reference).",
      "No decorative card where a real capture can be shown.",
    ],
    audio: [
      "Voice: en-US-AndrewNeural (config), energetic, about 3.3 words per second (reference ~3.2 to 3.5, model analysis).",
      "Bed: lo-fi/hip-hop bed ducked under the voice (reference). The episode uses its own bed setting; track not chosen.",
      "SFX: none for UI actions in the body (reference); optional short tick when the counted number appears.",
      "No listening QA has been done.",
    ],
    rehooks: ["After each question the next one is teased by its result ('the next one is worse').", "The verdict reopens with the limit, then the comment question."],
    payoff: "C10: only one model gave the same right answer ten of ten on every question; the verdict states the run's limits.",
    cta: "Comment question only: 'What should we test it on next?'",
    seo: {
      title: "We Asked 4 AI Models the Same Question 10 Times",
      description: "We asked four chat models the same seven questions ten times each. One was right every time. The others changed their answer from one try to the next.\n\nThe run is public: " + RUN_URL + ". Models were hosted on Groq with default settings; this is a small test, not a ranking.\n\n#AI #ChatGPT #LLM #AITested",
      hashtags: "#AI #LLM #AITested", tags: "AI test, LLM consistency, GPT-OSS, Qwen, Allam, Groq, AI accuracy",
    },
    thumbnail: "White editorial thumbnail with the real result: '10 / 10 vs 0 / 10' over a stored reply. No green terminal.",
    assets: [
      { name: "Stored replies (consistency-2026-12.json)", for: "all chat, grid and compare beats", src: RUN_URL, rights: "our own data", fallback: "n/a" },
      { name: "Capture of the GitHub Actions run page", for: "evidence beat (not yet planned in the episode)", src: RUN_URL, rights: "our own page", fallback: "stored replies only" },
      { name: "Model provider pages (Groq model list)", for: "optional context beat", src: "console.groq.com", rights: "screenshot of a public page, credit on screen; not captured", fallback: "omit" },
    ],
    similarity: similarity([
      [8, "Result-first evidence promise, our own test rather than a news item."],
      [8, "Opens on the real prompt and reply; no montage because there is no footage to montage."],
      [11, "Question, counted result, verdict; the reference explains a trend, ours tests a claim."],
      [6, "Reference changes every 5.3 s; our beats are 20 to 30 s. Needs sub-beats."],
      [9, "Real replies on screen; no real third-party site captures."],
      [9, "Every number from the run, limits on screen."],
      [4, "Light editorial layout in place."],
      [3, "No SFX policy fits, nothing listened to."],
      [4, "Verdict with limits."],
      [7, "Number-in-title packaging; no CTR data."],
    ], "As prepared: 69 of 100, below 85. The draft runs 440 words, about 2.5 to 3 minutes against the 5 minute target and the 14 minute reference, so pace and length are the biggest gaps."),
    blockers: [
      "Draft is 440 words (about 2.3 min at 3.3 wps), not 5 min: either add a captured explanation section or state the shorter length.",
      "The 'AI long re-render' run 47240205476 from an earlier phase was never inspected.",
      "A failing tests workflow was seen on lfr/ai-tested-consistency; cause not diagnosed in this phase.",
      "No real third-party captures taken; capturing public pages needs a browser step (not run here).",
      "Light terminal scene is committed (2320a808e) but not yet shown in a rendered frame in this phase.",
    ],
    render: "Not measured in this phase. Target under 20 minutes; the earlier consistency render's duration was not recorded here.",
  });

  const SHORT_BEATS = [
    { part: "hook", vo: "We asked four AI models what day of the week 4 July 2019 was, ten times each.", visual: "The real question as a chat prompt, four model names below; the date is the headline" },
    { part: "result", vo: "GPT-OSS 120B was right ten times. GPT-OSS 20B, eight. Qwen, two. Allam, none.", visual: "Four bars filling to 10, 8, 2, 0 as spoken, correct answer THURSDAY shown once" },
    { part: "proof", vo: "Qwen gave five different answers across its ten tries.", visual: "Ten stored replies from Qwen appear as a list, the five distinct weekdays highlighted" },
    { part: "proof", vo: "Allam said Sunday eight times and Saturday twice.", visual: "Allam's ten replies as chips: eight SUNDAY, two SATURDAY" },
    { part: "payoff", vo: "Over seven questions, the 120B model scored seventy out of seventy. Qwen got twenty-nine. Allam got six.", visual: "Results table in the light theme: three totals" },
    { part: "limit", vo: "That is one run, ten tries, default settings, models hosted on Groq. A sample, not a ranking.", visual: "Small 'THE LIMITS' card with the same facts, plus the run link text" },
    { part: "cta", vo: "What should we ask next?", visual: "Question card over the final table" },
  ];
  const words = SHORT_BEATS.reduce((n, b) => n + b.vo.split(/\s+/).length, 0), est = words / 3.3;
  need(est >= 25 && est <= 40, `short est ${est.toFixed(1)} s`);

  out.push({
    id: "AT-S1-same-question", wps: 3.3, channel: "ai-tested", format: `Short (about ${Math.round(est)} s est.)`,
    title: "Same Question, 10 Times: One AI Got It Right 10 Times, One Never",
    topic: "The weekday question from our consistency run: four models, ten asks each, results 10, 8, 2 and 0 right.",
    question: "Does an AI give the same answer when you ask the same question again?",
    viewer: "Chatbot users who share surprising test results.",
    promise: "The spread (10 right versus 0 right) in the first 3 seconds, then the proof.",
    dupcheck: "Not in the topic log or uploads; uses a different cut of the same run as AT-L1, so it is part of the same story and should publish after, not before, the long.",
    reference: { id: "g3Mh8Hws-jo", title: "InsiderForce Claude Code setup (106 s; ours is 25 to 40 s)", timestamps: [
      ["0:00 to 0:06", "person on camera with text overlay"], ["0:06 to 0:50", "rapid real captures, bounce-in labels"], ["end", "feature list and spoken call to action"],
    ] },
    formula: "Hook stated on frame one, real captures in rapid sequence with pop-in labels, driving bed, whoosh and pop SFX on entrances, spoken CTA.",
    differences: "Reference opens on a person on camera; we have no on-camera person, so frame one is the real prompt and the headline. Reference is 106 s; ours is 25 to 40 s per the Short rule. Evidence is our own run, not a product demo.",
    why: ["Hypothesis: a counted spread in the title (10 vs 0) is the only AI Tested pattern with documented lift, per the analytics briefs; no invented metrics.", "Every figure is asserted against the stored JSON when this package is built."],
    sources: [{ id: "RUN", title: "AI Tested consistency run (GitHub Actions 47221594144)", url: RUN_URL, status: "our own run, 2026-12-03", use: "every number" }],
    limits: "One run, ten asks, four models on Groq, default settings; weekday truth Thursday per the file; a sample, not a ranking.",
    hook: SHORT_BEATS[0].vo,
    beats: SHORT_BEATS.map((b, i) => ({ id: `S${String(i + 1).padStart(2, "0")}`, ...b, footage: "Stored replies from the run, shown as stored; a capture of the run page is not yet taken" })),
    motion: [
      "White editorial layout; each number enters with a quick bounce, one element per sentence.",
      "Cuts on the beat, every 3 to 5 s; word-synced captions in the lower third.",
      "Real stored replies only; nothing typed that the run did not produce.",
    ],
    audio: [
      "Voice: en-US-AndrewNeural, about 3.3 to 3.5 words per second.",
      "Bed: rhythmic electronic beat that drives the cuts; the reference also uses a whoosh on text entry and a pop on icons; use a soft whoosh on the bars and a pop on the totals.",
      "Nothing has been listened to.",
    ],
    rehooks: ["Second 8: Qwen's five different answers.", "Second 16: Allam's Sunday-or-Saturday pattern."],
    payoff: "The 70 of 70 versus 6 of 70 totals, then the limits.",
    cta: "Spoken question: 'What should we ask next?' on screen and in the voice, like the reference's spoken ending.",
    seo: { title: "Same Question, 10 Times: One AI Always Right, One Never #Shorts", description: "We asked four AI models the same weekday question ten times each. The results were 10, 8, 2 and 0 right answers. One run, default settings, models on Groq: a sample, not a ranking.\n\nRun: " + RUN_URL + "\n\n#Shorts #AI #LLM #AITested", hashtags: "#Shorts #AI #LLM #AITested", tags: "AI test, LLM consistency, GPT-OSS, Qwen, Allam" },
    thumbnail: "Frame one is the thumbnail: 'ASKED 10 TIMES: 10 RIGHT vs 0 RIGHT'.",
    assets: [
      { name: "Stored replies", for: "all beats", src: RUN_URL, rights: "our own data", fallback: "n/a" },
      { name: "Capture of run page", for: "optional beat 6", src: RUN_URL, rights: "our own page", fallback: "limits card only" },
    ],
    similarity: similarity([
      [8, "Shared promise type: counted evidence on frame one."],
      [11, "Result stated on frame one; the reference uses a person-on-camera hook we cannot match."],
      [11, "Hook, spread, proof, limit, question."],
      [8, "3 to 5 s cuts, like the reference's 2 to 4 s."],
      [9, "Real replies, no product capture."],
      [9, "Counted from the run; limit on screen."],
      [4, "Bounce-in entries specified."],
      [4, "Whoosh and pop plan matches the reference model analysis; nothing listened to."],
      [4, "Question close."],
      [7, "Counted-spread title; no CTR data."],
    ], "As prepared: 75 of 100, below 85. A product-style capture and a faster beat-driven build could reach about 82 to 85; the person-on-camera hook cannot be matched."),
    blockers: [
      "No AI Tested Short spec for this story exists; platform/shorts-sx/specs/ai-tested-air-canada.mjs is the closest and must be adapted.",
      "Short cap config says max_shorts_seconds 30; the Phase B rule is 25 to 40 s, so the cap must be raised for this render.",
      "Duration is an estimate from word count.",
    ],
    render: "Target under 5 minutes; not measured.",
  });
  return out;
}
