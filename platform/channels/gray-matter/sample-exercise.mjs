/**
 * Second Gray Matter sample: exercise and the hippocampus. Hand-planned, marked provisional, like sample.mjs.
 * Every excerpt below is copied from a response fetched on GitHub Actions (workflow gm-fetch-sources.yml) and
 * kept under sources/exercise/; preview.mjs refuses to run if any excerpt is missing from its fetched file.
 * Limits stated plainly: the Erickson trial abstract does not name the exercise (walking) or its dose, so the
 * video names neither; Vaynman's abstract says "animals", so the video says animals, not rats.
 */
export const PROVISIONAL = "hand-planned sample, not from the script engine";

const EPMC = "https://www.ebi.ac.uk/europepmc/webservices/rest/search";
const SRC = {
  erickson: { source_id: "erickson2011", file: "sources/exercise/erickson-search.raw", url: `${EPMC}?query=DOI:10.1073/pnas.1015950108&format=json&resultType=core`, published: "2011-02-15", doi: "10.1073/pnas.1015950108", title: "Exercise training increases size of hippocampus and improves memory", journal: "Proceedings of the National Academy of Sciences of the United States of America", licence: "abstract only, facts only" },
  anand: { source_id: "anand2012", file: "sources/exercise/anand-search.raw", url: `${EPMC}?query=PMCID:PMC3548359&format=json&resultType=core`, published: "2012-10-01", doi: "10.4103/0972-2327.104323", title: "Hippocampus in health and disease: An overview", journal: "Annals of Indian Academy of Neurology", licence: "CC BY-NC-SA, facts only, no text or figure reused" },
  stranahan: { source_id: "stranahan2007", file: "sources/exercise/stranahan-search.raw", url: `${EPMC}?query=TITLE:%22Running%20induces%20widespread%20structural%20alterations%22&format=json&resultType=core`, published: "2007", doi: "10.1002/hipo.20348", title: "Running induces widespread structural alterations in the hippocampus and entorhinal cortex", journal: "Hippocampus", licence: "abstract only, facts only" },
  vaynman: { source_id: "vaynman2004", file: "sources/exercise/vaynman-search.raw", url: `${EPMC}?query=TITLE:%22Hippocampal%20BDNF%20mediates%20the%20efficacy%20of%20exercise%22&format=json&resultType=core`, published: "2004", doi: "10.1111/j.1460-9568.2004.03720.x", title: "Hippocampal BDNF mediates the efficacy of exercise on synaptic plasticity and cognition", journal: "The European Journal of Neuroscience", licence: "abstract only, facts only" },
  spines: { source_id: "star2024", file: "sources/exercise/spines-search.raw", url: `${EPMC}?query=ABSTRACT:%22dendritic%20spines%20are%22%20AND%20ABSTRACT:%22protrusions%22%20AND%20ABSTRACT:%22excitatory%22%20AND%20SRC:MED%20AND%20OPEN_ACCESS:y&format=json&resultType=core&pageSize=8`, published: "2024", doi: "10.1016/j.xpro.2023.102829", title: "Assessing protein distribution and dendritic spine morphology relationships using structured illumination microscopy in cultured neurons", journal: "STAR Protocols", licence: "CC BY-NC-ND, one definition sentence quoted as a claim record only" },
};

const claim = (claim_id, source, claimText, excerpt, confidence, editorial_status, context, contradictory_evidence = []) => ({
  claim_id, claim: claimText, source_id: source.source_id, source_url: source.url, published: source.published, excerpt, confidence, context, contradictory_evidence, editorial_status,
});

export const claims = [
  claim("C1", SRC.erickson, "In a randomized controlled trial of older adults, aerobic exercise training increased the size of the anterior hippocampus.", "Here we show, in a randomized controlled trial with 120 older adults, that aerobic exercise training increases the size of the anterior hippocampus, leading to improvements in spatial memory.", "medium", "causation", "One trial, 120 older adults. Read from the abstract only. Comment letters on the paper were published in PNAS and Movement Disorders; they were not read for this sample."),
  claim("C2", SRC.anand, "The hippocampus lies deep in the temporal lobe and has a major role in learning and memory.", "Hippocampus is a complex brain structure embedded deep into temporal lobe. It has a major role in learning and memory.", "high", "established_fact", "Review article. Placement on screen comes from the Gray's Anatomy plate, not from this sentence."),
  claim("C3", SRC.erickson, "In that trial, exercise training increased hippocampal volume by 2%.", "Exercise training increased hippocampal volume by 2%, effectively reversing age-related loss in volume by 1 to 2 y.", "medium", "causation", "Older adults, one trial."),
  claim("C4", SRC.erickson, "In the same trial, hippocampal volume declined in the control group.", "Hippocampal volume declined in the control group, but higher preintervention fitness partially attenuated the decline, suggesting that fitness protects against volume loss.", "medium", "causation", "The abstract does not say what the control group did, so the video calls it the control group."),
  claim("C5", SRC.stranahan, "In adult rats, long-term voluntary running increased dendritic spine density in the hippocampus.", "we show that long-term voluntary running increases the density of dendritic spines in the entorhinal cortex and hippocampus of adult rats.", "high", "causation", "Rats, one study, Golgi impregnation and DiI."),
  claim("C6", SRC.stranahan, "Running rats had higher spine density in CA1 pyramidal neurons.", "Exercise was associated with increased dendritic spine density not only in granule neurons of the dentate gyrus, but also in CA1 pyramidal neurons, and in layer III pyramidal neurons of the entorhinal cortex.", "high", "causation", "Rats, one study. The figure draws three new spines; that is not the measured amount."),
  claim("C7", SRC.spines, "Dendritic spines are protrusions on dendrites that form the receiving side of excitatory connections.", "Dendritic spines are protrusions on dendrites forming the postsynaptic aspect of excitatory connections within the brain.", "high", "established_fact", "Definition from the abstract of a methods paper."),
  claim("C8", SRC.vaynman, "In animals, blocking BDNF in the hippocampus during exercise removed the learning and recall benefit of exercise.", "By inhibiting BDNF action we blocked the benefit of exercise on cognitive function, such that the learning and recall abilities of exercising animals receiving the BDNF blocker were reduced to sedentary control levels.", "high", "causation", "Animals in a water maze, one study. The blocker (TrkB-IgG) mimics the BDNF receptor and binds BDNF."),
  claim("C9", SRC.vaynman, "BDNF is a molecule important for synaptic plasticity, learning and memory.", "brain-derived neurotrophic factor (BDNF), a molecule important for synaptic plasticity and learning and memory", "high", "established_fact", "Definition given in the study abstract."),
  claim("C10", SRC.vaynman, "The blocker was a receptor mimic that binds BDNF.", "A specific immunoadhesin chimera (TrkB-IgG), that mimics the BDNF receptor, TrkB, to selectively bind BDNF molecules, was used to block BDNF in the hippocampus during a 1-week voluntary exercise period.", "high", "established_fact", "Method of the same study."),
  claim("C11", SRC.erickson, "In the human trial, more hippocampal growth went with higher blood BDNF.", "We also demonstrate that increased hippocampal volume is associated with greater serum levels of BDNF, a mediator of neurogenesis in the dentate gyrus.", "medium", "correlation", "An association inside one trial. It does not show BDNF caused the growth."),
  claim("C12", SRC.vaynman, "The BDNF-blocking result comes from animals, so it does not establish that the same mechanism drives the growth seen in people.", "By inhibiting BDNF action we blocked the benefit of exercise on cognitive function, such that the learning and recall abilities of exercising animals receiving the BDNF blocker were reduced to sedentary control levels.", "high", "hypothesis", "A limit on what this evidence shows. It is not a claim that no human work exists."),
];

// 48 words: the November sample read 48 words in 28.2 s on Gemini Rasalgethi; the 63-word December text read 35 s and failed.
export const sentences = [
  { sentence_id: "s1", beat_id: "b1", text: "Exercise can make part of your brain bigger.", role: "Opens on the everyday habit and the measured change.", claim_ids: ["C1"], link_from_previous: "none", on_screen_text: "Aerobic exercise" },
  { sentence_id: "s2", beat_id: "b2", text: "It's the hippocampus, which helps form memories.", role: "Names the region and what it does.", claim_ids: ["C2"], link_from_previous: "explanation", on_screen_text: "Hippocampus" },
  { sentence_id: "s3", beat_id: "b3", text: "In one trial, it grew two percent in older adults.", role: "Human evidence from a randomized trial.", claim_ids: ["C3", "C4"], link_from_previous: "evidence", on_screen_text: "Volume up 2%" },
  { sentence_id: "s4", beat_id: "b4", text: "In rats, running added dendritic spines.", role: "Moves to the cellular level.", claim_ids: ["C5", "C6", "C7"], link_from_previous: "explanation", on_screen_text: "Dendritic spine" },
  { sentence_id: "s5", beat_id: "b5", text: "Blocking BDNF erased exercise's learning boost in animals.", role: "The causal test, in animals.", claim_ids: ["C8", "C9", "C10"], link_from_previous: "cause", on_screen_text: "BDNF blocked" },
  { sentence_id: "s6", beat_id: "b6", text: "In people, the BDNF link is only a correlation.", role: "Payoff and the limit of the evidence.", claim_ids: ["C11", "C12"], link_from_previous: "contradiction", on_screen_text: "Correlation only" },
];

export const blueprint = {
  central_question: "What physically changes in the brain when you exercise?",
  thesis: "In older adults, aerobic exercise grew the hippocampus in a randomized trial. In animals, running adds dendritic spines and its learning benefit depends on BDNF. In people, BDNF is so far only associated with the growth.",
  why_it_matters: "Most people are told exercise is good for the brain without being shown what changes.",
  viewer_start: "Knows exercise is supposed to be good for the brain.",
  viewer_end: "Can name the hippocampus, knows what a dendritic spine and BDNF are, and can say which results are human, which are animal, and which are only correlations.",
  key_evidence: ["C1", "C3", "C5", "C8", "C11"],
  beats: [
    { beat_id: "b1", role: "opening", purpose: "Ties the everyday habit to a measured change in the brain.", claim_ids: ["C1"], link_from_previous: "none" },
    { beat_id: "b2", role: "context", purpose: "Shows which part of the brain changed.", claim_ids: ["C2"], link_from_previous: "explanation" },
    { beat_id: "b3", role: "development", purpose: "The human trial: exercise group against the control group.", claim_ids: ["C3", "C4"], link_from_previous: "evidence" },
    { beat_id: "b4", role: "development", purpose: "Cellular change in rats.", claim_ids: ["C5", "C6", "C7"], link_from_previous: "explanation" },
    { beat_id: "b5", role: "payoff", purpose: "The test that makes BDNF necessary for the benefit, in animals.", claim_ids: ["C8", "C9", "C10"], link_from_previous: "cause" },
    { beat_id: "b6", role: "ending", purpose: "What is and is not shown in people.", claim_ids: ["C11", "C12"], link_from_previous: "contradiction" },
  ],
  questions_raised: [{ question: "What would make a brain region bigger?", raised_in: "b1", answered_in: "b4" }, { question: "Is it the same in people?", raised_in: "b5", answered_in: "b6" }],
  conclusion: "Aerobic exercise grew the hippocampus in one trial of older adults. The spine and BDNF mechanism is shown in animals; in people BDNF is only associated with the growth.",
};

const assetPlate = { id: "gray739-emphasizing-hippocampus", origin: "Gray's Anatomy (1918), Henry Vandyke Carter, hippocampus emphasis by a Wikimedia Commons editor", licence: "Public domain", source_url: "https://commons.wikimedia.org/wiki/File:Gray739-emphasizing-hippocampus.png" };
const assetLateral = { id: "gray726", origin: "Gray's Anatomy (1918), Henry Vandyke Carter", licence: "Public domain", source_url: "https://commons.wikimedia.org/wiki/File:Gray726.png" };
const assetAnima = (id) => ({ id, origin: "Generated at run time with the Anima kit at the pinned commit (kit/branch.mjs, kit/blob.mjs)", licence: "MIT", source_url: "https://github.com/Garinmckayl/anima" });
const assetSchematic = { id: "bdnf-signal-schematic", origin: "Drawn for this channel in compositions.jsx (circles and rectangles), not from a source figure", licence: "Own work", source_url: "https://github.com/lumeierecollection-blip/youtube" };

export const scenePlan = [
  { sentence: "s1", treatment: "everyday-to-biology", main_point: "Aerobic exercise is an everyday habit with a measured effect on the brain.", visual_objective: "See a workout (stopwatch, beating heart), memory being written, then the brain inside the head with the temporal lobe picked out.", on_screen_text: ["Aerobic exercise", "Memory", "Temporal lobe"], transition: "Push in on the temporal lobe, then dissolve to the dissection.", assets: [assetLateral], data: { kicker: "EVERYDAY", title: "Exercise and your brain", status: "causation", statusDetail: "Randomized trial, older adults", everyday: { mode: "exercise", clockLabel: "Workout", leftLabel: "Aerobic exercise", notesLabel: "Memory", notesGain: true }, caption_note: "Head and brain placement is schematic", labels: { structure: "Temporal lobe", function_or_process: "Aerobic exercise and memory" } } },
  { sentence: "s2", treatment: "region-highlight", main_point: "The hippocampus sits deep in the temporal lobe and helps form memories.", visual_objective: "Locate the hippocampus on a real dissection and learn its name and job.", on_screen_text: ["Hippocampus", "Deep in the temporal lobe", "Helps form new memories", "Left hemisphere, opened from the side"], transition: "Cut to the two groups.", assets: [assetPlate], data: { kicker: "BRAIN REGION", title: "The part that grew", status: "established_fact", statusDetail: "Anatomy and function", region: { name: "Hippocampus", where: "Deep in the temporal lobe", does: "Helps form new memories", view: "Left hemisphere, opened from the side", credit: "Gray's Anatomy, 1918. Public domain." } } },
  { sentence: "s3", treatment: "activity-compare", main_point: "In a randomized trial of older adults, exercise grew the hippocampus 2% while the control group's declined.", visual_objective: "Compare the hippocampus in the control group and the exercise group, with the direction of change named.", on_screen_text: ["Control group", "Aerobic exercise group", "Volume declined", "Volume up 2%", "Glow is illustrative, not scan data"], transition: "Cut into the cell.", assets: [assetPlate], data: { kicker: "HUMAN TRIAL", title: "120 older adults", status: "causation", statusDetail: "Randomized trial, one study", rows: [{ label: "Control group", value: "Volume declined", level: 0.25 }, { label: "Aerobic exercise group", value: "Volume up 2%", level: 1 }], note: "Glow is illustrative, not scan data", labels: { structure: "Hippocampus", function_or_process: "Volume change, two groups" } } },
  { sentence: "s4", treatment: "neuron-to-spines", main_point: "In rats, running increased dendritic spine density on CA1 pyramidal neurons.", visual_objective: "See a CA1 neuron, a magnified dendrite, what a spine and synapse are, and new spines growing.", on_screen_text: ["Pyramidal neuron", "Hippocampal area CA1", "Dendritic spine", "Synapse", "More spines after running"], transition: "Cut to the BDNF test.", assets: [assetAnima("ca1-neuron"), assetAnima("dendrite-synapse")], data: { kicker: "PROCESS: SYNAPSE", title: "Inside the hippocampus", status: "causation", statusDetail: "Measured in rats, one study", change: "gain", neuronTitle: "Pyramidal neuron", neuronRegion: "Hippocampal area CA1", result: "More spines after running", scaleNote: "Schematic. Not to scale. Gain not drawn to the measured amount.", labels: { structure: "Pyramidal neuron, Hippocampal area CA1; dendritic spine; presynaptic terminal; receptors", function_or_process: "Synapse: more spines after running" } } },
  { sentence: "s5", treatment: "mechanism-rescue", main_point: "Blocking BDNF in the hippocampus removed exercise's learning benefit in animals.", visual_objective: "See BDNF reaching its receptors during exercise, and a receptor decoy catching it, with the learning outcome of each.", on_screen_text: ["BDNF: a molecule for learning and memory", "Exercise", "Exercise + BDNF blocked", "Learned faster", "Benefit gone"], transition: "Cut to the evidence ledger.", assets: [assetSchematic], data: { kicker: "PROCESS: CAUSAL TEST", title: "Block the growth signal", status: "causation", statusDetail: "Animals only, one study", mode: "signal", moleculeHeadline: "BDNF: a molecule for learning and memory", scaleNote: "Schematic, not to scale", moleculeLabel: "BDNF", receptorLabel: "TrkB receptor", blockerLabel: "Decoy receptor catches BDNF", panels: [{ label: "Exercise", outcome: "Learned faster", blocked: false }, { label: "Exercise + BDNF blocked", outcome: "Benefit gone", blocked: true }], labels: { structure: "BDNF and TrkB receptors", function_or_process: "Blocking BDNF removes the learning benefit of exercise" } } },
  { sentence: "s6", treatment: "evidence-ledger", main_point: "The growth is shown in people; spines and BDNF's role are shown in animals; in people BDNF is only associated.", visual_objective: "See spines appear, then read what is established, causal, associated, and uncertain.", on_screen_text: ["Running: more spines (rats)", "Established", "Causal test", "Association", "Uncertain"], transition: "End.", assets: [assetAnima("dendrite-bare")], data: { kicker: "WHAT IS KNOWN", title: "Evidence so far", recoveryLabel: "Running: more spines (rats)", labels: { structure: "Dendritic spines", function_or_process: "Running: more spines (rats)" }, ledger: [
    { status: "causation", head: "Exercise grew the hippocampus", sub: "One trial, 120 older adults." },
    { status: "causation", head: "BDNF needed for the learning boost", sub: "Animals only, one study." },
    { status: "correlation", head: "More growth, more blood BDNF", sub: "People, same trial. Not proof of cause." },
    { status: "hypothesis", head: "Does BDNF drive the growth in people?", sub: "Not shown by this evidence." },
  ] } },
];

export const scriptPackage = {
  provisional: PROVISIONAL,
  channel: "gray-matter",
  topic: "What aerobic exercise does to the hippocampus",
  format: "short",
  target_seconds: 28,
  blueprint,
  hook_options: [
    { text: "Exercise can make part of your brain bigger.", family: "plain consequence", honest: true },
    { text: "Exercise grows your brain.", family: "direct claim", honest: false, note: "Rejected: states as fact about every viewer what one trial showed in older adults." },
  ],
  selected_hook: "Exercise can make part of your brain bigger.",
  sentences,
  payoff: "In animals, blocking BDNF erased the learning benefit of exercise.",
  ending: "In people, the BDNF link is only a correlation.",
  cta: null,
  sources: Object.values(SRC).map(({ file, ...s }) => s),
  claims,
  quality_report: { provisional: PROVISIONAL, checks: "Every sentence carries claim_ids. Every claim excerpt is checked against the fetched file in sources/exercise before rendering." },
};

/** Files the excerpts must be found in, by source_id. */
export const sourceFiles = Object.fromEntries(Object.values(SRC).map((s) => [s.source_id, s.file]));

export const seo = {
  title: "Exercise Can Make Part of Your Brain Bigger",
  description: [
    "In a randomized trial of 120 older adults, aerobic exercise grew the hippocampus, the brain region that helps form memories, by 2%, while the control group's declined. In rats, running added dendritic spines on hippocampal neurons, and in animals, blocking the molecule BDNF erased exercise's learning benefit. In people, BDNF is so far only linked to the growth.",
    "",
    "Sources:",
    "Erickson et al. 2011, PNAS. doi:10.1073/pnas.1015950108",
    "Stranahan, Khalil and Gould 2007, Hippocampus. doi:10.1002/hipo.20348",
    "Vaynman, Ying and Gomez-Pinilla 2004, European Journal of Neuroscience. doi:10.1111/j.1460-9568.2004.03720.x",
    "Anand and Dhikav 2012, Annals of Indian Academy of Neurology. doi:10.4103/0972-2327.104323",
    "Brain plates: Gray's Anatomy (1918), public domain, via Wikimedia Commons.",
    "Narration is generated speech.",
    "",
    "#neuroscience #brain #exercise #shorts",
  ].join("\n"),
};
