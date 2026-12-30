export const topic = "Gemini in Chrome's saved Skills: the page/request relevance check and the first selection gate";
export const title = "What Does Gemini Check Before It Uses a Chrome Skill?";
export const targetSeconds = 27;

export const sources = [
  { source_id: "G1", url: "https://blog.google/products-and-platforms/products/chrome/gemini-chrome-skills-update/", published: "2026-12-10", title: "Gemini in Chrome Skills update", origin: "Google primary product announcement" },
  { source_id: "G2", url: "https://developer.chrome.com/blog/skills-in-gemini-in-chrome", published: "2026-11-17", title: "Build and import agent skills in Gemini in Chrome", origin: "Chrome for Developers documentation; CC BY 4.0 per page" },
  { source_id: "G3", url: "https://support.google.com/chrome/answer/16988996?hl=en&co=GENIE.Platform=Desktop", published: null, title: "Customize your Gemini in Chrome experience", origin: "Google Chrome Help" }
];

export const claims = [
  { claim_id: "A1", claim: "Automatic Skills use depends on relevance to the current page and the user's request.", source_id: "G1", source_url: sources[0].url, published: "2026-12-10", excerpt: "when they're relevant to the page you're viewing and what you're trying to get done", confidence: "high", editorial_status: "documented_not_run", context: "The public documentation describes the feature; no account-specific live test was performed." },
  { claim_id: "A2", claim: "A user can invoke a skill manually and disable automatic use for an individual skill.", source_id: "G3", source_url: sources[2].url, published: null, excerpt: "You can still run that skill yourself at any time by typing slash (/) and the name. To turn off automatic use for a skill: open the skill and turn off Activate during relevant chats.", confidence: "high", editorial_status: "documented_not_run", context: "Documentation fact; no live Chrome interaction is claimed." },
  { claim_id: "A3", claim: "The first selection stage reads a skill's name and description; if it fits, Gemini reads the full SKILL.md instructions.", source_id: "G2", source_url: sources[1].url, published: "2026-11-17", excerpt: "For each request, Gemini sees only the name and description of your skills, and uses them to decide whether one fits. If a skill fits, Gemini reads the full SKILL.md file.", confidence: "high", editorial_status: "documented_not_run", context: "Quoted from Chrome Developers documentation." },
  { claim_id: "A4", claim: "Reference files are opened only when the skill instructions call for them.", source_id: "G2", source_url: sources[1].url, published: "2026-11-17", excerpt: "Gemini opens a reference file only when the instructions call for it.", confidence: "high", editorial_status: "documented_not_run", context: "Quoted from Chrome Developers documentation." },
  { claim_id: "A5", claim: "The automatic Skills experience is rolling out gradually and may not be available to every user yet.", source_id: "G3", source_url: sources[2].url, published: null, excerpt: "Updates to skills in Gemini in Chrome are rolling out over time, so the new experience may not be available to you yet.", confidence: "high", editorial_status: "documented_not_run", context: "No account or regional availability is inferred." },
  { claim_id: "I1", claim: "The description is the first gate, not a guarantee that the skill will run.", source_id: "G2", source_url: sources[1].url, published: "2026-11-17", excerpt: "The description is all Gemini sees when it decides whether to use a skill.", confidence: "high", editorial_status: "interpretation", context: "Editorial inference from the documented filter; no selection accuracy, success rate, or performance statistic is claimed." }
];

export const sentences = [
  { sentence_id: "s1", beat_id: "b1", role: "hook", link_from_previous: "none", text: "No slash is required: Chrome is rolling out automatic Skills—but Gemini decides when one fits.", on_screen_text: "AUTO-USE IS ROLLING OUT", claim_ids: ["A1", "A5"], scene: 0 },
  { sentence_id: "s2", beat_id: "b2", role: "context", link_from_previous: "explanation", text: "The page and request both matter.", on_screen_text: "PAGE + REQUEST", claim_ids: ["A1"], scene: 1 },
  { sentence_id: "s3", beat_id: "b2", role: "user_control", link_from_previous: "consequence", text: "You can still run one manually or turn auto-use off per skill.", on_screen_text: "MANUAL USE · PER-SKILL CONTROL", claim_ids: ["A2"], scene: 1 },
  { sentence_id: "s4", beat_id: "b3", role: "mechanism", link_from_previous: "evidence", text: "Chrome's docs say Gemini checks a skill's name and description first; if it fits, it reads the full instructions.", on_screen_text: "NAME + DESCRIPTION → FIT? → FULL INSTRUCTIONS", claim_ids: ["A3"], scene: 2 },
  { sentence_id: "s5", beat_id: "b4", role: "payoff", link_from_previous: "qualification", text: "References open only when those instructions call for them. That's a gate—not a guarantee the skill will run.", on_screen_text: "REFERENCES WHEN CALLED · GATE ≠ GUARANTEE", claim_ids: ["A4", "I1"], scene: 3 }
];

export const shortSentences = [
  sentences[0], sentences[1], sentences[2],
  { ...sentences[3], text: "Gemini first checks the name and description. If it fits, it reads the full instructions." },
  { ...sentences[4], text: "References open only when called for. Fit is not a guarantee." }
];

export const scenes = [
  {
    kind: "skills-hook", treatment: "skills-hook", objective: "Show page and request feeding a relevance gate; the diagram is original and explicitly illustrative, not a Chrome UI or live demonstration.",
    main_point: "Automatic skill selection depends on fit to page and request.", visual_objective: "Viewer sees two inputs converge on a conditional relevance gate.",
    background: "white", skill: "motion-graphics", assets: [{ id: "original-page-request-gate", origin: "original_render", licence: "Original code-rendered diagram; no third-party visual asset." }],
    animation: "Two labelled nodes rise; connector draws left-to-right; a single dot travels toward FIT?; restrained 1.04 push into the decision node.",
    on_screen_text: ["PAGE", "REQUEST", "FIT?", "DOCUMENTED FLOW · NOT A LIVE TEST"], claim_ids: ["A1", "A5"], data_sources: [sources[0].url, sources[2].url],
    transition: "Six-frame fade through white; repeat the teal gate node at the same position in the next scene."
  },
  {
    kind: "skills-controls", treatment: "skills-controls", objective: "Explain that automatic use is optional and manual invocation remains available.",
    main_point: "Users can invoke skills manually or disable automatic use per skill.", visual_objective: "Two original editorial panels distinguish manual use from per-skill auto-use control without impersonating Chrome controls.",
    background: "white", skill: "motion-graphics", assets: [{ id: "original-manual-auto-panels", origin: "original_render", licence: "Original code-rendered diagram; no third-party visual asset." }],
    animation: "Track camera from MANUAL / to AUTO-USE PER SKILL; highlight only one panel at a time; labels say ILLUSTRATIVE, NOT CHROME UI.",
    on_screen_text: ["MANUAL: / OR +", "AUTO-USE: PER SKILL", "ILLUSTRATIVE LABELS · NOT CHROME UI"], claim_ids: ["A2"], data_sources: [sources[2].url],
    transition: "Six-frame fade; the manual slash stroke becomes the numbered process line."
  },
  {
    kind: "skills-filter", treatment: "skills-filter", objective: "Show the documented sequence: name and description first, full instructions after a fit, references only when called for.",
    main_point: "The first gate sees the skill name and description, not the full instruction file.", visual_objective: "A moving, numbered process diagram and a source-quoted phrase make the order explicit.",
    background: "white", skill: "article-highlights + motion-graphics", assets: [{ id: "original-skill-selection-flow", origin: "original_render", licence: "Original code-rendered process diagram; source wording attributed on-screen." }],
    animation: "Draw the connector and marker underline left-to-right; reveal steps 1, 2, 3 in narration order; move the camera down the vertical process stack.",
    on_screen_text: ["1 NAME + DESCRIPTION", "2 RELEVANCE CHECK", "3 FULL SKILL.MD", "REFERENCES ONLY IF INSTRUCTIONS CALL"], claim_ids: ["A3", "A4"], data_sources: [sources[1].url],
    transition: "Six-frame fade; retain the teal FIT? node as the final visual anchor."
  },
  {
    kind: "skills-close", treatment: "skills-close", objective: "Pay off the first-gate question without implying that an eligible skill is guaranteed to activate.",
    main_point: "Relevance is the selection gate, not a success guarantee.", visual_objective: "Conditional branches show that the documentation describes a decision, not a measured activation outcome.",
    background: "white", skill: "motion-graphics", assets: [{ id: "original-conditional-gate", origin: "original_render", licence: "Original code-rendered diagram; no third-party visual asset." }],
    animation: "Pull back from FIT? to both possible branches, then settle back on NAME + DESCRIPTION for a visual loop; no success screen or fabricated result.",
    on_screen_text: ["FIRST GATE ≠ GUARANTEE", "NO LIVE TEST OR SELECTION RATE CLAIMED"], claim_ids: ["I1"], data_sources: [sources[1].url],
    transition: "Hold the final conditional gate for the last beat; soft return to the opening teal node."
  }
];

export const blueprint = {
  central_question: "What does Gemini in Chrome check before it uses a saved Skill?",
  thesis: "Automatic selection is relevance-based and begins with the skill's name and description; a fit is not a promise of activation.",
  why_it_matters: "It separates documented behavior from a live test or an invented accuracy claim.",
  viewer_start: "Has heard Chrome Skills may be used automatically.",
  viewer_end: "Knows the page/request context, manual controls, first selection gate, and that no activation guarantee is documented.",
  key_evidence: ["A1", "A2", "A3", "A4", "A5", "I1"],
  beats: [
    { beat_id: "b1", role: "opening", purpose: "State the rollout and conditional selection hook.", claim_ids: ["A1", "A5"], link_from_previous: "none" },
    { beat_id: "b2", role: "context", purpose: "Add the page/request context and preserve manual/user controls.", claim_ids: ["A1", "A2"], link_from_previous: "explanation" },
    { beat_id: "b3", role: "development", purpose: "Explain the name/description gate, instructions and conditional references.", claim_ids: ["A3", "A4"], link_from_previous: "evidence" },
    { beat_id: "b4", role: "ending", purpose: "Close on the difference between relevance and guaranteed use.", claim_ids: ["I1"], link_from_previous: "qualification" }
  ],
  questions_raised: [{ question: "What does Gemini see first?", raised_in: "b1", answered_in: "b3" }],
  conclusion: "The description is the first gate, not a guarantee that the skill will run."
};

export const hookOptions = [
  { text: sentences[0].text, family: "Y10 Shorts 3-second hook: specific change + caveat", honest: true },
  { text: "What does Gemini check before it reads a saved Chrome Skill?", family: "question-and-contract", honest: true },
  { text: "Chrome's automatic Skills start with two fields—not the full instruction file.", family: "reveal-the-mechanism", honest: true }
];

export const metadata = {
  title,
  description: "Chrome is gradually rolling out automatic Skills in Gemini in Chrome. This documentation-based Short explains how page/request relevance, manual controls, the name-and-description gate, and reference files work. No live feature test, account-specific availability, selection accuracy, or performance statistic is claimed.\n\nSources:\n- Google, Gemini in Chrome Skills update: https://blog.google/products-and-platforms/products/chrome/gemini-chrome-skills-update/\n- Chrome for Developers, Milica Mihajlija, CC BY 4.0: https://developer.chrome.com/blog/skills-in-gemini-in-chrome\n- Google Chrome Help: https://support.google.com/chrome/answer/16988996?hl=en&co=GENIE.Platform=Desktop\n\n#AITested #Gemini #ChromeSkills",
  tags: ["AI Tested", "Gemini in Chrome", "Chrome Skills", "AI tools", "browser AI"],
  upload_status: "not_uploaded; human visual and audio approval required",
  privacy_when_uploaded: "private only"
};

export const researchMarkdown = `# Gemini in Chrome saved Skills — research record\n\nRetrieval: 2026-12-30. Topic check: distinct from the repo's earlier AI letter-count experiment, Uber-crash Short, and ICML prompt-injection draft. This is the user's requested existing topic; no topic substitution.\n\n## Central question\nWhat does Gemini in Chrome inspect before it selects a saved Skill, and does a match guarantee use?\n\n## Verified facts\n- [A1] Google describes automatic Skills as relevant to both the active page and what the user wants to do. [G1][G3]\n- [A2] Users can manually select a Skill with slash/plus and turn automatic use off for an individual Skill. [G3]\n- [A3] Chrome Developers says the first selection stage sees only each Skill's name and description; if one fits, Gemini reads the full SKILL.md. [G2]\n- [A4] Reference files are opened only when the Skill instructions call for them. [G2]\n- [A5] Rollout is gradual; availability is not confirmed for any account or region in this production. [G2][G3]\n- [I1] “First gate, not a guarantee” is an editorial inference from the documented selection process; there is no selection-accuracy or success-rate statistic in this Short. [G2]\n\n## Hook and risks\nChosen hook: “No slash is required: Chrome is rolling out automatic Skills—but Gemini decides when one fits.” The next beat says manual invocation remains available, avoiding the false impression that slash invocation was removed.\nRisk: the feature may not be available to every viewer yet; the rollout qualifier stays in the hook/description.\n\n## Visual opportunities and asset record\nOriginal white-background diagrams only: page + request to relevance gate; manual versus per-skill control; numbered name/description → fit → instructions → references-if-called flow. No screenshots or live account capture. These are code-rendered illustrative graphics, clearly marked “not Chrome UI”; no third-party visual media or external asset licences are used.\n\n## S... [truncated]

export const retentionMarkdown = `# Pre-render retention review — AI Tested / Gemini Chrome Skills\n\nTool check: HOOks is not a suitable pre-render predictor for this planned script/visual package; its inspected path requires a rendered video/retention curve. No simulated curve or audience metric is used. This is a qualitative review only.\n\n## Assessment 1 — script and hook\n- Frame-one promise: Chrome automatic Skills are rolling out; the uncertainty is whether one fits.
- Risk: “No slash is required” could imply manual invocation was removed. The next beat explicitly preserves manual selection and per-skill control.
- Progression: rollout and conditional gate → user controls → documented name/description filter → conditional references and non-guarantee payoff.
- Density: the mechanism is the densest line; keep it in its own scene and do not add a live-test claim.\n\n## Assessment 1 — visual plan\n- S1: page/request nodes converge on FIT?; original motion graphic, not product UI.
- S2: manually chosen Skill versus per-skill auto-use; labels are explanatory, not interface screenshots.
- S3: name/description → fit → full instructions → references-if-called, with staged marker and camera movement.
- S4: conditional branch and first-gate payoff, with no fake success state.
- Weak risk: scene 3 is information-dense; reveal one node per narration clause and keep the lower subtitle band clear.\n\n## Revision and Assessment 2\n- Retained the manual-control clarification while shortening the opening and keeping the rollout caveat.
- Added the references-only-when-called distinction to the last beat and to the diagram.
- Made every scene support one spoken function, use a distinct visual stage, and keep the diagram's distinction between a relevance match and actual use.
- Reassessment: hook is specific, the first stage is explained in plain language, user controls are explicit, the payoff avoids an activation guarantee, and the final visual loops back to FIT? without implying measured success. No quantitative retention score or audience curve is claimed.\n\nGate: qualitative pre-render review complete. Render only via the existing channel-preview workflow; human visual/audio approval remains pending after render.\n`;

export const audioPlan = {
  provider: "existing Edge TTS route; TTS_PROVIDER=edge; no paid API or account-specific cloud TTS",
  voice: "en-US-AndrewNeural",
  direction: "clear, natural tech-journalism delivery; no robotic emphasis or exaggerated reveal",
  music: { generator: "platform/production/music.py", mood: "editorial", level: 0.18, third_party_material: "none", stem: "music.wav" },
  sfx: { status: "not_added", reason: "The existing fixed-short route has no separate SFX stem; this explanatory diagram has no discrete event that warrants a synthetic hit." },
  stems: ["voice-track.mp3", "music.wav", "voice-and-music.mp3"],
  human_review: "pending; do not mark audio verified and do not upload until an actual person listens to the final MP4 and stems"
};

export const visualAssets = scenes.flatMap((scene) => scene.assets);

export function makeScriptPackage(finalSentences, measuredSeconds) {
  const final = finalSentences.map((s, i) => ({
    sentence_id: s.sentence_id,
    beat_id: s.beat_id,
    text: s.text,
    role: s.role,
    claim_ids: s.claim_ids,
    link_from_previous: s.link_from_previous,
    on_screen_text: s.on_screen_text,
    scene: s.scene
  }));
  return {
    channel: "ai-tested", topic, format: "short", target_seconds: targetSeconds,
    blueprint, hook_options: hookOptions, selected_hook: final[0].text,
    sentences: final,
    payoff: "The description is the first gate, not a guarantee of activation.",
    ending: "The selection decision remains conditional; no live test is claimed.",
    cta: null,
    sources: sources.map(({ source_id, url, published }) => ({ source_id, url, published })),
    claims,
    duration_estimate_s: measuredSeconds,
    quality_report: { approved_by: "not reviewed by the independent engine critic", written_by: "hand-planned from retrieved official documentation", independent_provider: false, retention_review: "qualitative only; no audience prediction" }
  };
}