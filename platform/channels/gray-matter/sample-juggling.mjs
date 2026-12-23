/** Story Short: learning to juggle changed older brains. One fetched abstract (Boyke et al. 2008) plus the hippocampus review. */
import { DRAWN, PLATES, SRC, claim, story } from "./story-common.mjs";

const S = SRC;
const claims = [
  claim("J1", S.boyke2008, "Older adults learned three-ball cascade juggling, but less proficiently than 20-year-olds.", "We observed that elderly persons were able to learn three-ball cascade juggling, but with less proficiency compared with 20-year-old adolescents.", "high", "established_fact", "One study. The abstract gives no group sizes."),
  claim("J2", S.boyke2008, "Grey matter changes linked to learning the skill appeared in area hMT/V5, the middle temporal area of the visual cortex.", "Similar to the young group, gray-matter changes in the older brain related to skill acquisition were observed in area hMT/V5 (middle temporal area of the visual cortex).", "medium", "correlation", "Structural MRI, one study. The marker on screen is an approximate location."),
  claim("J3", S.boyke2008, "Older adults who learned to juggle showed temporary grey matter increases in the left hippocampus and in the nucleus accumbens on both sides.", "In addition, elderly volunteers who learned to juggle showed transient increases in gray matter in the hippocampus on the left side and in the nucleus accumbens bilaterally.", "medium", "correlation", "Structural MRI, one study."),
  claim("J4", S.boyke2008, "Earlier work suggested learning brings a temporary, selective grey matter increase in young adults.", "It has been suggested that learning is associated with a transient and highly selective increase in brain gray matter in healthy young volunteers.", "medium", "correlation", "Refers to the same group's earlier study of young adults, which was not read here."),
  claim("J5", S.anand2012, "The hippocampus lies deep in the temporal lobe and has a major role in learning and memory.", "Hippocampus is a complex brain structure embedded deep into temporal lobe. It has a major role in learning and memory.", "high", "established_fact", "Review article."),
];

const sentences = [
  { sentence_id: "s1", beat_id: "b1", text: "Older adults learned to juggle three balls.", role: "Opens on the skill being learned.", claim_ids: ["J1"], link_from_previous: "none", on_screen_text: "Three-ball cascade" },
  { sentence_id: "s2", beat_id: "b2", text: "They were less skilled than twenty-year-olds.", role: "Sets the honest baseline.", claim_ids: ["J1"], link_from_previous: "contradiction", on_screen_text: "20-year-olds / Older adults" },
  { sentence_id: "s3", beat_id: "b3", text: "Grey matter changed in a visual area.", role: "First brain change, located.", claim_ids: ["J2"], link_from_previous: "evidence", on_screen_text: "hMT/V5" },
  { sentence_id: "s4", beat_id: "b4", text: "The hippocampus, which helps form memories, grew too.", role: "Second change.", claim_ids: ["J3", "J5"], link_from_previous: "evidence", on_screen_text: "Hippocampus" },
  { sentence_id: "s5", beat_id: "b5", text: "So did the nucleus accumbens, on both sides.", role: "Third change.", claim_ids: ["J3"], link_from_previous: "evidence", on_screen_text: "Nucleus accumbens" },
  { sentence_id: "s6", beat_id: "b6", text: "But those increases were temporary, as in younger learners.", role: "Payoff and limit.", claim_ids: ["J3", "J4"], link_from_previous: "contradiction", on_screen_text: "Temporary" },
];

const blueprint = {
  central_question: "Can an older brain still change its structure when it learns?",
  thesis: "Older adults who learned to juggle showed grey matter changes in a visual motion area, the left hippocampus and the nucleus accumbens, and the increases were temporary.",
  why_it_matters: "People assume the ageing brain cannot change much.",
  viewer_start: "Thinks brain structure is fixed in later life.",
  viewer_end: "Knows three areas changed in one study and that the changes were temporary.",
  key_evidence: ["J1", "J2", "J3"],
  beats: sentences.map((s, i) => ({ beat_id: s.beat_id, role: ["opening", "context", "development", "development", "payoff", "ending"][i], purpose: s.role, claim_ids: s.claim_ids, link_from_previous: s.link_from_previous })),
  questions_raised: [{ question: "Did learning change their brains?", raised_in: "b2", answered_in: "b3" }, { question: "Do the changes last?", raised_in: "b5", answered_in: "b6" }],
  conclusion: "In one study, learning to juggle went with temporary grey matter increases in older adults.",
};

const scenePlan = [
  { sentence: "s1", treatment: "juggle-arc", main_point: "Older adults learned a new motor skill.", visual_objective: "Watch the three-ball cascade being juggled.", on_screen_text: ["Three-ball cascade", "Older adults", "New skill"], transition: "Cut.", assets: [DRAWN], data: { kicker: "NEW SKILL", title: "Learning to juggle", status: "established_fact", statusDetail: "Observed, one study", skillLabel: "Three-ball cascade", chips: ["Older adults", "New skill"], labels: { structure: "Hands and visual tracking", function_or_process: "Learning three-ball juggling" } } },
  { sentence: "s2", treatment: "skill-bars", main_point: "They became less proficient than 20-year-olds.", visual_objective: "Compare skill reached by 20-year-olds and older adults.", on_screen_text: ["20-year-olds", "Older adults"], transition: "Cut to the brain.", assets: [DRAWN], data: { kicker: "SKILL REACHED", title: "Slower, but learning", status: "established_fact", statusDetail: "Compared in the study", bars: [{ label: "20-year-olds", level: 0.92 }, { label: "Older adults", level: 0.6 }], punch: "But their brains still changed.", note: "Bar lengths illustrative. The study reports less proficiency.", labels: { structure: "Skill level", function_or_process: "Proficiency by age group" } } },
  { sentence: "s3", treatment: "lobe-locate", main_point: "Grey matter changed in area hMT/V5 of the visual cortex.", visual_objective: "Locate hMT/V5 on the side of the brain.", on_screen_text: ["Area hMT/V5", "Middle temporal area of the visual cortex"], transition: "Cut deeper.", assets: [PLATES.gray728.asset], data: { kicker: "BRAIN REGION", title: "A visual area", status: "correlation", statusDetail: "Change linked to learning", plate: "gray728", marker: [392, 210], name: "Area hMT/V5", where: "Middle temporal area of the visual cortex", credit: "Marker approximate. Gray's Anatomy, 1918. Public domain.", labels: { structure: "Area hMT/V5", function_or_process: "Grey matter change with learning" } } },
  { sentence: "s4", treatment: "hippocampus-grow", main_point: "The left hippocampus showed a temporary grey matter increase.", visual_objective: "See the hippocampus highlighted and growing.", on_screen_text: ["Hippocampus", "Helps form new memories", "+ grey matter", "Left side"], transition: "Cut.", assets: [PLATES.gray739.asset], data: { kicker: "DEEPER", title: "A memory structure", status: "correlation", statusDetail: "Structural MRI, one study", plate: "gray739", name: "Hippocampus", does: "Helps form new memories", side: "Left side, temporary", credit: "Gray's Anatomy, 1918. Public domain.", labels: { structure: "Hippocampus (left)", function_or_process: "Temporary grey matter increase" } } },
  { sentence: "s5", treatment: "both-sides", main_point: "The nucleus accumbens increased on both sides.", visual_objective: "See the nucleus accumbens marked in both hemispheres.", on_screen_text: ["Nucleus accumbens", "Both sides", "Left", "Right"], transition: "Cut to the timeline.", assets: [DRAWN], data: { kicker: "DEEPER STILL", title: "Both hemispheres", status: "correlation", statusDetail: "Structural MRI, one study", name: "Nucleus accumbens", sub: "Grey matter up on both sides", note: "Schematic view from the front. Positions approximate.", labels: { structure: "Nucleus accumbens (both sides)", function_or_process: "Temporary grey matter increase" } } },
  { sentence: "s6", treatment: "grey-timeline", main_point: "The increases were temporary, as earlier work suggested in young adults.", visual_objective: "Follow grey matter rising while learning, then falling back.", on_screen_text: ["Before", "After learning", "Later", "Temporary"], transition: "End.", assets: [PLATES.gray728.asset], data: { kicker: "OVER TIME", title: "Up, then back", status: "correlation", statusDetail: "Temporary, older and younger learners", plate: "gray728", axisLabel: "Grey matter in those areas", points: [{ label: "Before", sub: "Starting point" }, { label: "After learning", sub: "Increase" }, { label: "Later", sub: "Faded" }], note: "Line shape illustrative. The study reports transient increases.", labels: { structure: "hMT/V5, hippocampus, nucleus accumbens", function_or_process: "Increase, then decrease" } } },
];

const sample = story({
  topic: "Learning to juggle and the older brain", sources: [S.boyke2008, S.anand2012], claims, sentences, blueprint, scenePlan, plates: ["gray728", "gray739"],
  hook: "Older adults learned to juggle three balls.", rejectedHook: { text: "Juggling makes your brain grow.", note: "Rejected: one study, the increases were temporary, and it was older adults." },
  payoff: "Grey matter changed in a visual area, the hippocampus and the nucleus accumbens.", ending: "But those increases were temporary, as in younger learners.",
  seo: { title: "Learning to Juggle Changed Older Brains", description: "Older adults learned the three-ball cascade. They were less skilled than 20-year-olds, but grey matter changed in a visual area (hMT/V5), the left hippocampus and the nucleus accumbens on both sides. Those increases were temporary, as earlier work suggested in younger learners.", tags: "#neuroscience #brain #learning #shorts" },
});
export const { kind, PROVISIONAL, plates, sourceFiles, scriptPackage, seo } = sample;
export { claims, sentences, blueprint, scenePlan };
