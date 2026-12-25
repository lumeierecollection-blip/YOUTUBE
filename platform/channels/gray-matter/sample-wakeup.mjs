/**
 * Story Short, Dec 25: why you say "I'm up" and drift back off (sleep inertia).
 * Topic picked from a public YouTube read that day: sleep Shorts led the niche (5.0M, 4.7M and 1.0M views
 * in the month, including one on telling your mom you're coming and going back to sleep); see research/2026-12-25-*.
 * Script built to the repo's script-writer rules (every line traced to a fetched source) and the Shorts
 * beat sheet (hook in frame one, confirmation, payoff, a usable ending). Excerpts are in sources/round3.
 */
import { DRAWN, PLATES, SRC, claim, story } from "./story-common.mjs";

const S = SRC;
const claims = [
  claim("W1", S.balkin2002, "Waking up brings back consciousness quickly, but alertness returns more slowly, 20 to 30 minutes later.", "Awakening from sleep entails rapid re-establishment of consciousness followed by the relatively slow (20-30 min later) re-establishment of alertness", "medium", "correlation", "One PET study, awakenings from stage 2 sleep."),
  claim("W2", S.trotti2017, "Some features of sleep persist after the point of awakening.", "Although the precise substrate of sleep inertia is unknown, electroencephalographic, evoked potential, and neuroimaging studies suggest the persistence of some features of sleep beyond the point of awakening.", "medium", "correlation", "Review."),
  claim("W3", S.balkin2002, "On waking, blood flow returned first in deep central regions such as the brainstem and thalamus.", "Cerebral blood flow (CBF) was most rapidly re-established in centrencephalic regions (e.g. brainstem and thalamus), suggesting that the reactivation of these regions underlies the re-establishment of conscious awareness.", "medium", "correlation", "One PET study. Region outlines on screen are approximate."),
  claim("W4", S.balkin2002, "Over the next 15 minutes awake, blood flow rose mainly in the front of the cortex.", "Across the ensuing 15 min of wakefulness, further increases in CBF were evident primarily in anterior cortical regions, suggesting that the dissipation of sleep inertia effects (post-awakening performance and alertness deficits) is effected by reactivation of these regions.", "medium", "correlation", "One PET study."),
  claim("W5", S.hilditch2019, "Sleep inertia, the grogginess on waking, comes with significant drops in cognitive performance that fade with time awake.", "Sleep inertia, or the grogginess felt upon awakening, is associated with significant cognitive performance decrements that dissipate as time awake increases.", "high", "established_fact", "Review of laboratory and real-world studies."),
  claim("W6", S.vallat2019, "Five minutes after waking from a nap, people did worse on a subtraction task.", "Our results showed impaired performance at the DST at awakening and an intrusion of sleep-specific features (spectral power and functional connectivity) into wakefulness brain activity", "medium", "correlation", "34 participants; descending subtraction task 5 and 25 minutes after a 45-minute nap."),
  claim("W7", S.tassi2000, "Waking abruptly from slow-wave (deep) sleep produces more sleep inertia than waking from lighter sleep.", "Abrupt awakening during a slow wave sleep (SWS) episode produces more sleep inertia than awakening in stage 1 or 2, REM sleep being intermediate.", "high", "established_fact", "Review."),
  claim("W8", S.vallat2019, "Waking from deep (N3) sleep caused the strongest brain changes.", "Awakening in N3 (deep) sleep induced the most robust changes and was characterized by a global loss of brain functional segregation between task-positive (dorsal attention, salience, sensorimotor) and task-negative (default mode) networks.", "medium", "correlation", "One study."),
  claim("W9", S.tassi2000, "Without major sleep loss, sleep inertia rarely lasts more than 30 minutes, though studies range from 1 minute to 4 hours.", "Depending on the studies, it can last from 1 min to 4 h. However, in the absence of major sleep deprivation, the duration of sleep inertia rarely exceeds 30 min.", "high", "established_fact", "Review."),
];

const sentences = [
  { sentence_id: "s1", beat_id: "b1", text: "Your brain doesn't wake up all at once.", role: "0-2 s hook: states the surprise on frame one.", claim_ids: ["W1", "W2"], link_from_previous: "none", on_screen_text: "I'm up!" },
  { sentence_id: "s2", beat_id: "b2", text: "The brainstem and thalamus switch on first.", role: "2-5 s confirmation: shows it.", claim_ids: ["W3"], link_from_previous: "explanation", on_screen_text: "Brainstem / Thalamus" },
  { sentence_id: "s3", beat_id: "b3", text: "The front of your brain takes about fifteen more minutes.", role: "Payoff step 1.", claim_ids: ["W4"], link_from_previous: "explanation", on_screen_text: "15 min" },
  { sentence_id: "s4", beat_id: "b4", text: "Until then, you're groggy and worse at tasks.", role: "Payoff step 2: what it means for you.", claim_ids: ["W5", "W6"], link_from_previous: "cause", on_screen_text: "5 min vs 25 min" },
  { sentence_id: "s5", beat_id: "b5", text: "It's worse if you wake from deep sleep.", role: "Payoff step 3.", claim_ids: ["W7", "W8"], link_from_previous: "evidence", on_screen_text: "Deep sleep" },
  { sentence_id: "s6", beat_id: "b6", text: "It usually fades within half an hour.", role: "Usable ending.", claim_ids: ["W9"], link_from_previous: "contradiction", on_screen_text: "Under 30 min" },
];

const blueprint = {
  central_question: "Why do you say you're up and then fall back asleep?",
  thesis: "Waking happens in stages: deep regions come back first, the front of the brain about 15 minutes later, and until then you are groggy, more so after deep sleep; it usually fades within 30 minutes.",
  why_it_matters: "Almost everyone has said 'I'm coming' and gone back to sleep.",
  viewer_start: "Thinks waking up is like a switch.",
  viewer_end: "Knows the order the brain wakes in, why the first minutes are foggy, and how long it usually lasts.",
  key_evidence: ["W3", "W4", "W5", "W7", "W9"],
  beats: sentences.map((s, i) => ({ beat_id: s.beat_id, role: ["opening", "context", "development", "development", "payoff", "ending"][i], purpose: s.role, claim_ids: s.claim_ids, link_from_previous: s.link_from_previous })),
  questions_raised: [{ question: "Which part wakes first?", raised_in: "b1", answered_in: "b2" }, { question: "How long does the fog last?", raised_in: "b4", answered_in: "b6" }],
  conclusion: "The brain wakes bottom-up and front-last; grogginess usually clears within half an hour.",
};

const scenePlan = [
  { sentence: "s1", treatment: "alarm-wake", main_point: "You can be awake before your brain is fully awake.", visual_objective: "Alarm rings, 'I'm up!', then the eyes close again.", on_screen_text: ["I'm up!", "6:30", "Z z Z"], transition: "Cut into the brain.", assets: [DRAWN], data: { kicker: "WAKING UP", title: "Your brain wakes up in stages", status: "correlation", statusDetail: "Brain imaging studies", clock: "6:30", saying: "I'm up!", note: "Schematic figure.", labels: { structure: "Whole brain on waking", function_or_process: "Consciousness returns before alertness" } } },
  { sentence: "s2", treatment: "wake-order", main_point: "Blood flow returns first to the brainstem and thalamus.", visual_objective: "See the brainstem and thalamus light up while the rest of the brain stays dim.", on_screen_text: ["Thalamus", "Brainstem", "These come back first"], transition: "Hold the plate.", assets: [PLATES.gray720.asset], data: { kicker: "FIRST TO WAKE", title: "Deep regions first", status: "correlation", statusDetail: "One PET study", plate: "gray720", thalamus: [292, 246, 30, 22], punch: "These come back first", note: "Outlines approximate. Gray's Anatomy, 1918. Public domain.", labels: { structure: "Brainstem and thalamus", function_or_process: "Blood flow returns first on waking" } } },
  { sentence: "s3", treatment: "front-timer", main_point: "The front of the cortex comes back over the next 15 minutes.", visual_objective: "Watch the front of the brain light up as a clock runs to 15 minutes.", on_screen_text: ["Front of the brain", "15 min"], transition: "Cut.", assets: [PLATES.gray720.asset], data: { kicker: "LAST TO WAKE", title: "The front catches up", status: "correlation", statusDetail: "One PET study", plate: "gray720", minutes: 15, punch: "Front of the brain: about 15 more minutes", note: "Glow illustrative. Outline approximate.", labels: { structure: "Front of the cortex", function_or_process: "Blood flow rises over 15 minutes awake" } } },
  { sentence: "s4", treatment: "groggy-test", main_point: "Right after waking, performance is worse.", visual_objective: "Compare a subtraction run 5 minutes and 25 minutes after waking.", on_screen_text: ["Count down by 7 from 100", "5 min after waking", "25 min after waking"], transition: "Cut.", assets: [DRAWN], data: { kicker: "THE FOG", title: "Worse at simple tasks", status: "established_fact", statusDetail: "Lab and real-world studies", task: "Count down by 7 from 100", rows: [{ label: "5 min after waking", slow: true, verdict: "More mistakes", steps: [{ v: "93" }, { v: "86" }, { v: "80", wrong: true }, { v: "72", wrong: true }] }, { label: "25 min after waking", verdict: "Back on track", steps: [{ v: "93" }, { v: "86" }, { v: "79" }, { v: "72" }, { v: "65" }] }], note: "Numbers illustrative. One study used this kind of subtraction task.", labels: { structure: "Front of the cortex", function_or_process: "Task performance after waking" } } },
  { sentence: "s5", treatment: "sleep-depth", main_point: "Waking from deep sleep makes the grogginess worse.", visual_objective: "See a night of sleep stages, a wake-up from light and from deep sleep, and grogginess for each.", on_screen_text: ["Woken from light sleep", "Woken from deep sleep", "Grogginess"], transition: "Cut.", assets: [DRAWN], data: { kicker: "TIMING MATTERS", title: "Deep sleep hits harder", status: "established_fact", statusDetail: "Review of studies", stages: [0, 1, 2, 3, 3, 2, 1, 2, 3, 2, 1, 1, 2, 1, 0], lightAt: 11, deepAt: 8, note: "Sleep chart and bars illustrative.", labels: { structure: "Sleep stages", function_or_process: "Grogginess by stage at waking" } } },
  { sentence: "s6", treatment: "fade-clock", main_point: "Without major sleep loss, it rarely lasts over 30 minutes.", visual_objective: "Watch a 30-minute clock run as the fog clears.", on_screen_text: ["30 min", "Clearer"], transition: "End.", assets: [DRAWN], data: { kicker: "THE GOOD NEWS", title: "It passes", status: "established_fact", statusDetail: "Review of studies", punch: "Usually gone within 30 minutes", note: "Studies range from 1 minute to 4 hours. Longer after big sleep loss.", labels: { structure: "Whole brain", function_or_process: "Grogginess fades within about 30 minutes" } } },
];

const sample = story({
  topic: "Why you say you're up and fall back asleep (sleep inertia)", sources: [S.balkin2002, S.trotti2017, S.hilditch2019, S.vallat2019, S.tassi2000], claims, sentences, blueprint, scenePlan, plates: ["gray720"],
  hook: "Your brain doesn't wake up all at once.", rejectedHook: { text: "This is why you can never get up in the morning.", note: "Rejected: promises a cause for every viewer that the evidence does not give." },
  payoff: "The front of your brain takes about fifteen more minutes.", ending: "It usually fades within half an hour.",
  seo: { title: "Why You Say \"I'm Up\" and Fall Back Asleep", description: "Your brain doesn't wake up all at once. In a brain-scan study, blood flow came back first in the brainstem and thalamus, and the front of the brain took about 15 more minutes. Until then you're groggy and worse at simple tasks, more so if you wake from deep sleep. Without major sleep loss, it rarely lasts more than 30 minutes.", tags: "#sleep #brain #neuroscience #shorts" },
});
export const { kind, PROVISIONAL, plates, sourceFiles, scriptPackage, seo } = sample;
export { claims, sentences, blueprint, scenePlan };
