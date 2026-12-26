/**
 * Story Short, Dec 26: where your brain's energy goes. Built in Gray Matter's own story pipeline with the owner's
 * chosen system for this channel, Anima (pinned in channel.json): the synapse and neuron in scenes 2-6 are Anima-kit
 * geometry (figures.mjs), moved by Remotion. Every excerpt is copied from a file under sources/round4 (fetched on
 * GitHub Actions, run 51925366114).
 */
import { DRAWN, SRC, claim, story } from "./story-common.mjs";

const S = SRC;
export const anima = true;
const ANIMA = { id: "anima-kit", origin: "Neuron and synapse geometry built with the Anima kit (github.com/Garinmckayl/anima, MIT) in figures.mjs; schematic, not to scale", licence: "MIT (kit); own work (figure)", source_url: "https://github.com/Garinmckayl/anima" };
const claims = [
  claim("E1", S.smithsonian, "The brain makes up about 2% of body weight.", "your brain makes up about 2% of your body weight", "high", "established_fact", "Museum education page."),
  claim("E2", S.smithsonian, "The brain uses about 20-25% of the body's energy for its basic activity.", "uses about 20-25% of your body’s total energy, just for its basic activity", "high", "established_fact", "Museum education page; figure widely cited."),
  claim("E3", S.harris2012, "Most brain energy is used on synaptic transmission.", "Most brain energy is used on synaptic transmission", "high", "established_fact", "Review in Neuron."),
  claim("E4", S.howarth2012, "In a model of the cerebral cortex, half of the signalling energy goes to postsynaptic glutamate receptors.", "In cerebral cortex, most signaling energy (50%) is used on postsynaptic glutamate receptors", "medium", "hypothesis", "Model estimate for cortical grey matter; the cerebellum splits differently (22% on receptors)."),
  claim("E5", S.howarth2012, "In the same model, 21% of signalling energy goes to action potentials.", "21% is used on action potentials", "medium", "hypothesis", "Model estimate."),
  claim("E6", S.howarth2012, "In the same model, 20% goes to resting potentials.", "20% on resting potentials", "medium", "hypothesis", "Model estimate."),
  claim("E7", S.howarth2012, "In the same model, 5% goes to presynaptic transmitter release.", "5% on presynaptic transmitter release", "medium", "hypothesis", "Model estimate; transmitter recycling is a further 4%."),
];

const sentences = [
  { sentence_id: "s1", beat_id: "b1", text: "Your brain is two percent of your body but uses about twenty percent of its energy.", role: "0-3 s hook: the mismatch on frame one.", claim_ids: ["E1", "E2"], link_from_previous: "none", on_screen_text: "2% / 20%" },
  { sentence_id: "s2", beat_id: "b2", text: "Most of it goes on synapses, where neurons talk.", role: "Confirmation: where it goes.", claim_ids: ["E3"], link_from_previous: "explanation", on_screen_text: "Synapse" },
  { sentence_id: "s3", beat_id: "b3", text: "In the cortex, half the signalling energy goes to receptors on the receiving side.", role: "Payoff step 1: the biggest bill.", claim_ids: ["E4"], link_from_previous: "explanation", on_screen_text: "50%" },
  { sentence_id: "s4", beat_id: "b4", text: "Firing the signal takes about a fifth.", role: "Payoff step 2.", claim_ids: ["E5"], link_from_previous: "evidence", on_screen_text: "21%" },
  { sentence_id: "s5", beat_id: "b5", text: "Staying ready at rest takes another fifth.", role: "Payoff step 3.", claim_ids: ["E6"], link_from_previous: "evidence", on_screen_text: "20%" },
  { sentence_id: "s6", beat_id: "b6", text: "Releasing the message costs just five percent.", role: "Ending: the surprise that sending is cheap.", claim_ids: ["E7"], link_from_previous: "contradiction", on_screen_text: "5%" },
];

const blueprint = {
  central_question: "Where does your brain's energy actually go?",
  thesis: "The brain uses about a fifth of the body's energy, mostly on synapses; in a cortex model half the signalling energy goes to receptors on the receiving side, while releasing the message costs about 5%.",
  why_it_matters: "Everyone has heard the brain is hungry; few know what it spends the energy on.",
  viewer_start: "Knows the brain uses a lot of energy.",
  viewer_end: "Knows most goes on synapses, and that receiving a signal costs far more than sending it in the cortex model.",
  key_evidence: ["E2", "E3", "E4", "E7"],
  beats: sentences.map((s, i) => ({ beat_id: s.beat_id, role: ["opening", "context", "development", "development", "payoff", "ending"][i], purpose: s.role, claim_ids: s.claim_ids, link_from_previous: s.link_from_previous })),
  questions_raised: [{ question: "Where does the energy go?", raised_in: "b1", answered_in: "b2" }, { question: "Which part of signalling costs most?", raised_in: "b2", answered_in: "b3" }],
  conclusion: "Receiving the signal is the brain's biggest energy bill in the cortex model; releasing it is one of the smallest.",
};

const BUDGET = [
  { key: "receptors", label: "Receptors (receiving)", share: 50 },
  { key: "axon", label: "Firing the signal", share: 21 },
  { key: "rest", label: "Staying ready at rest", share: 20 },
  { key: "release", label: "Releasing the message", share: 5 },
  { key: "recycle", label: "Recycling it", share: 4 },
];
const budgetScene = (sentence, focus, title, kicker, main, objective, labels) => ({
  sentence, treatment: "energy-synapse", main_point: main, visual_objective: objective, on_screen_text: [BUDGET.find((b) => b.key === focus).label, `${BUDGET.find((b) => b.key === focus).share}%`], transition: "Hold the synapse; the budget bar fills on.", assets: [ANIMA],
  data: { kicker, title, status: "hypothesis", statusDetail: "Energy model of the cortex, 2012", focus, budget: BUDGET, note: "Schematic synapse, not to scale. Shares from one model of cortical grey matter.", labels },
});

const scenePlan = [
  { sentence: "s1", treatment: "energy-share", main_point: "A small organ uses a large share of the body's energy.", visual_objective: "Two bars: brain weight 2%, brain energy 20-25%.", on_screen_text: ["Body weight", "2%", "Energy", "20-25%"], transition: "Zoom into a neuron.", assets: [DRAWN], data: { kicker: "THE HUNGRY ORGAN", title: "2% of you, 20% of your energy", status: "established_fact", statusDetail: "Smithsonian Human Origins", weight: 2, energy: [20, 25], note: "Bars drawn to the stated shares.", labels: { structure: "Whole brain", function_or_process: "Share of body weight and of energy use" } } },
  { sentence: "s2", treatment: "energy-neuron", main_point: "Most brain energy goes on synaptic transmission.", visual_objective: "An Anima neuron, then the magnified synapse where it passes the signal on.", on_screen_text: ["Neuron", "Synapse"], transition: "Hold the synapse.", assets: [ANIMA], data: { kicker: "WHERE IT GOES", title: "Mostly synapses", status: "established_fact", statusDetail: "Review in Neuron, 2012", note: "Schematic neuron and synapse, not to scale.", labels: { structure: "Neuron and synapse", function_or_process: "Synaptic transmission uses most brain energy" } } },
  budgetScene("s3", "receptors", "Receiving costs most", "THE BIGGEST BILL", "Half the signalling energy goes to receptors on the receiving side.", "Receptors on the spine glow; the budget bar fills to 50%.", { structure: "Postsynaptic receptors", function_or_process: "50% of signalling energy (model)" }),
  budgetScene("s4", "axon", "Firing the signal", "SECOND", "Action potentials take about a fifth.", "A pulse runs down the axon; the bar adds 21%.", { structure: "Axon", function_or_process: "21% of signalling energy (model)" }),
  budgetScene("s5", "rest", "Staying ready", "THIRD", "Resting potentials take another fifth.", "The membranes hold a steady glow; the bar adds 20%.", { structure: "Neuron membranes at rest", function_or_process: "20% of signalling energy (model)" }),
  budgetScene("s6", "release", "Sending is cheap", "THE SURPRISE", "Releasing the transmitter costs about 5%.", "Vesicles release into the cleft; the bar adds a thin 5% slice.", { structure: "Presynaptic terminal and vesicles", function_or_process: "5% of signalling energy (model)" }),
];

const sample = story({
  topic: "Where your brain's energy goes (cortical energy budget)", sources: [S.smithsonian, S.harris2012, S.howarth2012], claims, sentences, blueprint, scenePlan, plates: [],
  hook: "Your brain is two percent of your body but uses about twenty percent of its energy.", rejectedHook: { text: "Thinking hard burns a huge number of calories.", note: "Rejected: the sources do not say extra thinking adds much energy use." },
  payoff: "In the cortex, half the signalling energy goes to receptors on the receiving side.", ending: "Releasing the message costs just five percent.",
  seo: { title: "Your Brain Is 2% of You. Here's Where Its Energy Goes", description: "Your brain is about 2% of your body weight but uses about 20-25% of your energy. Most of it goes on synapses. In one energy model of the cortex, half the signalling energy goes to receptors on the receiving side, about a fifth to firing signals, a fifth to staying ready at rest, and just 5% to releasing the message. The synapse in this video is a schematic drawn with the Anima kit.", tags: "#brain #neuroscience #energy #shorts" },
});
export const { kind, PROVISIONAL, plates, sourceFiles, scriptPackage, seo } = sample;
export { claims, sentences, blueprint, scenePlan };
