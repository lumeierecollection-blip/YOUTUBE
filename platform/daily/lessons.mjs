/**
 * Pure functions: turn the metrics of up to three published Shorts into DERIVED lessons. The output is committed to a PUBLIC repo,
 * so it carries only comparisons and words, never a view count, percentage or second-by-second curve.
 */
export const BANDS = ["opening (first 3 s)", "bridge (to 30%)", "body (30-80%)", "close (last 20%)"];
const bandOf = (t, dur) => (t * dur <= 3 ? 0 : t <= 0.3 ? 1 : t <= 0.8 ? 2 : 3);
const at = (curve, x) => curve.reduce((b, p) => (Math.abs(p[0] - x) < Math.abs(b[0] - x) ? p : b))[1];

/** Where the single steepest fall sits, how much of the start is left at 3 s, at the middle and at the end. */
export function shape(curve, duration) {
  if (!curve || curve.length < 10 || !duration) return null;
  let worst = { drop: 0, x: 0 };
  for (let i = 1; i < curve.length; i++) { const d = curve[i - 1][1] - curve[i][1]; if (d > worst.drop) worst = { drop: d, x: curve[i - 1][0] }; }
  const start = curve[0][1] || 1;
  return { at3: at(curve, Math.min(1, 3 / duration)) / start, mid: at(curve, 0.5) / start, end: at(curve, 1) / start, dropBand: bandOf(worst.x, duration) };
}

/** Signals compared between the videos. `get` returns undefined when the value was not available: it is then not judged. */
const SIGNALS = [
  ["opening retention", "held the opening", "lost more viewers in the opening", (v) => v.shape?.at3],
  ["retention to the middle", "held viewers to the middle", "lost more viewers by the middle", (v) => v.shape?.mid],
  ["retention to the end", "was watched to the end more", "was watched to the end less", (v) => v.shape?.end],
  ["share of length watched", "had a higher share of its length watched", "had a lower share of its length watched", (v) => v.avp],
  ["likes", "earned more likes per view", "earned fewer likes per view", (v) => rate(v.likes, v.views)],
  ["comments", "drew more comments per view", "drew fewer comments per view", (v) => rate(v.comments, v.views)],
  ["shares", "was shared more per view", "was shared less per view", (v) => rate(v.shares, v.views)],
  ["subscribers gained", "brought more subscribers per view", "brought fewer subscribers per view", (v) => rate(v.subs, v.views)],
  ["views", "reached more people", "reached fewer people", (v) => v.views],
];
function rate(n, views) { return n == null || !views ? undefined : n / views; }
const MIN_AGE_DAYS = 3; // a younger Short has not finished being shown, so it is listed but not compared
const MARGIN = 0.1; // two values within 10% of each other are a tie, not a lesson

/** videos: newest first, at most 3. Returns {videos:[{id,title,published,ageDays,strengths,weaknesses,...}], repeated:{...}, confidence} */
export function derive(videos, today = new Date()) {
  const vs = videos.slice(0, 3).map((v) => ({ ...v, shape: shape(v.curve, v.duration), strengths: [], weaknesses: [] }));
  const unavailable = new Set(["viewed versus swiped (not offered by the API)"]);
  const ripe = vs.filter((v) => (today - new Date(v.published)) / 864e5 >= MIN_AGE_DAYS);
  for (const [name, good, bad, get] of SIGNALS) {
    const have = ripe.filter((v) => get(v) != null);
    if (have.length < ripe.length) unavailable.add(`${name}${have.length ? " (some videos)" : ""}`);
    if (have.length < 2) continue;
    const vals = have.map(get), hi = Math.max(...vals), lo = Math.min(...vals);
    if (hi <= 0 || (hi - lo) / hi < MARGIN) continue;
    have.find((v) => get(v) === hi).strengths.push(good);
    have.find((v) => get(v) === lo).weaknesses.push(bad);
  }
  const shaped = ripe.filter((v) => v.shape);
  const counts = {}; for (const v of shaped) counts[v.shape.dropBand] = (counts[v.shape.dropBand] || 0) + 1;
  const shared = Object.entries(counts).find(([, n]) => n >= 2);
  const confidence = shaped.length === 3 ? "medium (three retention curves)" : shaped.length === 2 ? "low (two retention curves)" : ripe.length >= 2 ? "very low (counts only or one curve)" : "none (nothing to compare)";
  return {
    compared: ripe.length,
    listed: vs.length,
    confidence,
    sharedDropOff: shared ? BANDS[shared[0]] : null,
    unavailable: [...unavailable].sort(),
    videos: vs.map((v) => ({
      id: v.id, title: v.title, published: v.published, ageDays: Math.max(0, Math.round((today - new Date(v.published)) / 864e5)),
      steepestDrop: v.shape ? BANDS[v.shape.dropBand] : null, mainTraffic: v.traffic || null, strengths: v.strengths, weaknesses: v.weaknesses,
    })),
  };
}

export function markdown(channel, d, date) {
  const L = [`# Current lessons: ${channel}`, "", `Updated ${date}. Listed ${d.listed} published Short(s), compared ${d.compared} (three days or older). Confidence: ${d.confidence}.`,
    "Read this before picking a topic or writing. These are comparisons between this channel's own videos, not predictions.", ""];
  if (d.listed === 0) return [...L, "No published Short yet, so there is nothing to learn from. Private videos have no audience.", ""].join("\n");
  L.push(`Shared drop-off point: ${d.sharedDropOff || "none found"}.`, "");
  for (const v of d.videos) {
    L.push(`## ${v.title}`, `${v.id}, published ${v.published}, ${v.ageDays} day(s) old${v.ageDays < 3 ? " (too new to judge fully)" : ""}.`,
      `- Steepest drop: ${v.steepestDrop || "no curve yet"}. Main traffic source: ${v.mainTraffic || "unavailable"}.`,
      `- Stronger than the others: ${v.strengths.join("; ") || "nothing clear"}.`, `- Weaker: ${v.weaknesses.join("; ") || "nothing clear"}.`, "");
  }
  L.push(`Not available: ${d.unavailable.join("; ")}.`, "");
  return L.join("\n");
}
