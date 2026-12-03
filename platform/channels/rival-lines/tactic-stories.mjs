/**
 * Rival Lines tactic Shorts: one match and one measurable claim each, every number computed from StatsBomb Open Data events by build().
 * build() throws if a number the narration quotes differs from the data. Written directly, NOT reviewed by the script engine's critic.
 * Limits stated plainly: attempted passes are a possession proxy, not possession; expected goals is StatsBomb's model; event locations are
 * where events were recorded; the clock on screen is the event minute plus one (StatsBomb counts elapsed minutes), which can differ from
 * broadcast clocks by a minute; formation shapes are StatsBomb's recorded tactical record drawn as schematic rows, not positions.
 */
import assert from "node:assert/strict";

const BASE = "https://raw.githubusercontent.com/statsbomb/open-data/master/data/";
export const LOGO = "https://raw.githubusercontent.com/statsbomb/open-data/master/img/SB%20-%20Icon%20Lockup%20-%20Colour%20positive.png";
const clock = (e) => e.minute + 1;
const sbSource = (id) => ({ source_id: "statsbomb", url: `https://github.com/statsbomb/open-data/blob/master/data/events/${id}.json`, published: "2026-11-10", title: `StatsBomb Open Data, FIFA World Cup 2022 events (match ${id})`, licence: "StatsBomb Open Data terms: credit StatsBomb and show their logo" });
const claim = (source, claim_id, text, excerpt, context) => ({ claim_id, claim: text, source_id: source.source_id, source_url: source.url, published: source.published, excerpt, confidence: "high", context, contradictory_evidence: [], editorial_status: "measured_statistic" });
const V = (text, claim_ids) => ({ text, claim_ids });
const shotsOf = (ev, team, max = 4) => ev.filter((e) => e.type.name === "Shot" && e.team.name === team && e.period < max + 1 && e.period <= max).map((e) => ({ team, x: e.location[0], y: e.location[1], xg: e.shot.statsbomb_xg, goal: e.shot.outcome.name === "Goal", minute: e.minute, clock: clock(e), period: e.period, pattern: e.play_pattern.name, player: e.player.name, outcome: e.shot.outcome.name }));
const attempted = (ev, team, maxPeriod = 4) => ev.filter((e) => e.type.name === "Pass" && e.team.name === team && e.period <= maxPeriod).length;
const sum = (a, k) => a.reduce((n, s) => n + s[k], 0);
const r2 = (n) => Math.round(n * 100) / 100;

async function sb(path, cache, fs, join) {
  const f = join(cache, path.replace(/\//g, "_"));
  if (fs.existsSync(f)) return JSON.parse(fs.readFileSync(f, "utf8"));
  let last;
  for (let i = 0; i < 4; i++) { try { const r = await fetch(BASE + path, { headers: { "User-Agent": "RivalLines/1.0 (football analysis; StatsBomb open data)" } }); if (!r.ok) throw new Error(`${r.status}`); const j = await r.json(); fs.mkdirSync(cache, { recursive: true }); fs.writeFileSync(f, JSON.stringify(j)); return j; } catch (e) { last = e; } }
  throw new Error(`could not fetch ${path}: ${last}`);
}
export async function loadMatch(id, cache) {
  const fs = await import("node:fs"), { join } = await import("node:path");
  const matches = await sb("matches/43/106.json", cache, fs, join);
  return { events: await sb(`events/${id}.json`, cache, fs, join), match: matches.find((x) => x.match_id === id) };
}
const dateLabel = (d) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

// ── Japan 2-1 Spain, Group E, 1 December 2022 ───────────────────────────────────────────────────────────────────────────────────────────
const JS_ID = 3857255, JS = sbSource(JS_ID);
const japanSpain = {
  key: "japan-spain", matchId: JS_ID, sources: [JS],
  topic: "Japan 2-1 Spain, 2022 World Cup: 253 passes against 1,093, and two goals in under three minutes",
  claims: [
    claim(JS, "J1", "Japan attempted 253 passes and Spain 1,093 in the match, so Japan made about 19 percent of the passes.", "Pass events, periods 1-2: Japan 253, Spain 1093; Japan share 18.8%", "Counted from the recorded Pass events. Attempted passes are a possession proxy, not possession."),
    claim(JS, "J2", "Japan beat Spain 2-1 on 1 December 2022 in Group E of the World Cup.", "match 3857255: Japan 2, Spain 1, 2022-12-01, Group Stage", "StatsBomb match record."),
    claim(JS, "J3", "Spain took 12 shots and Japan 6.", "Shot events: Spain 12, Japan 6", "Counted from the recorded Shot events."),
    claim(JS, "J4", "Spain scored in the 12th minute, through Morata.", "Shot, period 1 minute 11, outcome Goal, Morata", "StatsBomb counts elapsed minutes; the clock shown is the event minute plus one."),
    claim(JS, "J5", "Japan scored in the 48th and the 51st minute, 2 minutes 26 seconds apart.", "Goals: period 2 minute 47 second 48 (Doan) and minute 50 second 14 (Tanaka)", "Event times 47:48 and 50:14, so 146 seconds apart."),
    claim(JS, "J6", "Spain's next shot after Japan's second goal came in the 74th minute, and none of Spain's last seven shots went in.", "Spain shots after 50:14: first at period 2 minute 73 second 12; seven shots from there, none a goal", "Counted from the recorded Shot events."),
  ],
  slots: [
    { id: "hook", scene: 0, variants: [V("Japan against Spain, 2022: Japan attempted two hundred and fifty-three passes, and Spain one thousand and ninety-three.", ["J1"]), V("Japan attempted two hundred and fifty-three passes to Spain's one thousand and ninety-three.", ["J1"])] },
    { id: "result", scene: 0, variants: [V("Japan won, two-one.", ["J2"])] },
    { id: "share", scene: 1, optional: true, variants: [V("That is about nineteen percent of the passes in the match.", ["J1"])] },
    { id: "shots", scene: 2, variants: [V("Spain also took twelve shots to Japan's six.", ["J3"]), V("Spain took twelve shots to Japan's six.", ["J3"])] },
    { id: "g1", scene: 3, variants: [V("Spain scored in the twelfth minute.", ["J4"])] },
    { id: "g2", scene: 3, variants: [V("Japan scored in the forty-eighth and the fifty-first.", ["J5"])] },
    { id: "next", scene: 3, variants: [V("Spain's next shot came in the seventy-fourth minute.", ["J6"]), V("Spain's next shot came in the seventy-fourth.", ["J6"])] },
    { id: "none", scene: 3, optional: true, variants: [V("None of Spain's last seven shots went in.", ["J6"])] },
    { id: "c1", scene: 4, variants: [V("Spain had the passes.", ["J1"])] },
    { id: "c2", scene: 4, variants: [V("Japan won the match.", ["J2"])] },
  ],
  scenes: [
    { kind: "hook", treatment: "scoreboard-and-pass-counters", objective: "Show the result and the pass attempts of each team as two counted numbers", background: "dark tactics board" },
    { kind: "bars", treatment: "pass-attempt-bars", objective: "Compare attempted passes as two bars and state Japan's share", background: "dark tactics board" },
    { kind: "shotmap", treatment: "shot-map-sized-by-xg", objective: "Place every shot of both teams on one half pitch, sized by expected goals, with the goals marked by minute", background: "pitch" },
    { kind: "timeline", treatment: "goal-and-shot-timeline", objective: "Place the three goals and Spain's shots on a minute axis and mark the two-goal window", background: "dark tactics board" },
    { kind: "close", treatment: "two-line-thesis", objective: "Close on who had the passes and who won", background: "dark tactics board" },
  ],
  blueprint: { central_question: "What does a match look like when one side has 81 percent of the passes and still loses?", thesis: "Japan made 19 percent of the passes, scored twice in under three minutes, and Spain's next shot after that came 23 minutes later.", why_it_matters: "Pass counts describe who held the ball, not who created the result.", structure: ["result and pass counts", "pass share", "shots", "goal timeline", "thesis"] },
  metadata: {
    title: "Japan 2-1 Spain: 253 passes vs 1,093",
    description: "Japan made 253 passes to Spain's 1,093 at the 2022 World Cup and still won 2-1. StatsBomb's event data: Spain scored in the 12th minute, Japan scored in the 48th and the 51st, and Spain's next shot came in the 74th. Attempted passes are a possession proxy and expected goals is a model; both are computed from recorded events, not tracking data.\n\n#Shorts #Football #WorldCup #Japan #Spain #RivalLines\n\nData: StatsBomb Open Data (https://github.com/statsbomb/open-data). StatsBomb logo shown as required by their terms.",
    tags: ["Japan vs Spain", "World Cup 2022", "football tactics", "shot map", "StatsBomb", "Japan", "Spain", "pass count"],
  },
  build({ events: ev, match }) {
    const [A, B] = ["Japan", "Spain"], sh = { [A]: shotsOf(ev, A), [B]: shotsOf(ev, B) }, pa = { [A]: attempted(ev, A), [B]: attempted(ev, B) };
    assert.deepEqual([match.home_score, match.away_score, match.match_date], [2, 1, "2022-12-01"]);
    assert.deepEqual(pa, { Japan: 253, Spain: 1093 });
    assert.equal(Math.round((100 * pa[A]) / (pa[A] + pa[B])), 19);
    assert.deepEqual([sh[A].length, sh[B].length], [6, 12]);
    const goals = (t) => sh[t].filter((s) => s.goal);
    assert.deepEqual(goals(B).map((s) => [s.player.slice(0, 5), s.clock]), [["Álvar", 12]]);
    assert.deepEqual(goals(A).map((s) => s.clock), [48, 51]);
    const tg = goals(A).map((s) => ev.find((e) => e.type.name === "Shot" && e.player.name === s.player && e.minute === s.minute));
    assert.equal(Math.round((tg[1].minute * 60 + tg[1].second - (tg[0].minute * 60 + tg[0].second))), 146);
    const after = sh[B].filter((s) => s.period === 2 && s.minute >= 50);
    assert.equal(after.length, 7); assert.equal(after[0].clock, 74); assert.ok(after.every((s) => !s.goal));
    const xg = { [A]: r2(sum(sh[A], "xg")), [B]: r2(sum(sh[B], "xg")) };
    const events = [...sh[B].map((s) => ({ team: B, minute: s.clock, goal: s.goal, clock: s.clock, cue: s.goal ? "^twelfth" : s.minute === 73 ? "^seventy" : "^zzz" })), ...goals(A).map((s) => ({ team: A, minute: s.clock, goal: true, clock: s.clock, cue: s.clock === 48 ? "^forty" : "^fifty" }))];
    return {
      teams: [A, B], colors: { Japan: "#6EC1F2", Spain: "#FF5A4F" }, score: { [A]: 2, [B]: 1 }, stage: "Group E", competition: "FIFA World Cup 2022", dateLabel: dateLabel(match.match_date),
      hook: { title: ["Japan 2–1", "Spain"], values: pa, label: "Attempted passes" },
      bars: { kicker: "Whole match", title: ["Attempted", "passes"], values: pa, note: "Japan: 19% of the passes" },
      shotmap: { kicker: "Every shot, both teams", title: ["Shots"], shots: [...sh[A], ...sh[B]], counts: { [A]: 6, [B]: 12 }, xg },
      timeline: { kicker: "Goals and Spain's shots", title: ["Minute by", "minute"], max: 96, ticks: [0, 15, 30, 45, 60, 75, 90], window: [48, 51], windowCue: "^forty", events, facts: [{ text: "Japan: two goals, 2 min 26 s apart", team: A, cue: "^forty" }, { text: "Spain's next shot: 74'", team: B, cue: "^next|^seventy" }, { text: "Spain's last 7 shots: 0 goals", cue: "^none|^None" }] },
      close: { first: { team: B, lines: ["had the", "passes."] }, second: { team: A, lines: ["won the", "match."] } },
      stats: { passes: pa, shots: { [A]: 6, [B]: 12 }, xg },
    };
  },
};

// ── Netherlands 2-2 Argentina, quarter-final, 9 December 2022 (Argentina won the shootout 4-3) ──────────────────────────────────────────
const NA_ID = 3869321, NA = sbSource(NA_ID);
const netherlandsArgentina = {
  key: "netherlands-argentina", matchId: NA_ID, sources: [NA],
  topic: "Netherlands 2-2 Argentina, 2022 World Cup quarter-final: one shot in 82 minutes, then two goals",
  claims: [
    claim(NA, "N1", "The quarter-final finished 2-2 after extra time and Argentina won the penalty shootout 4-3.", "score 2-2 after periods 1-4; shootout events: Argentina 4 goals, Netherlands 3 goals", "Counted from the recorded Shot events, period 5 for the shootout."),
    claim(NA, "N2", "Before the 83rd minute the Netherlands had one shot and Argentina had seven.", "Shots before period 2 minute 82 second 17: Netherlands 1 (minute 23), Argentina 7", "Counted from the recorded Shot events. Shootout excluded."),
    claim(NA, "N3", "The Netherlands changed shape in the 65th minute, from a back three to 4-2-3-1, and again in the 79th, to 4-4-2.", "Tactical Shift: period 2 minute 64 formation 4231; period 2 minute 78 formation 442; started 3412", "StatsBomb's recorded tactical shifts; the clock shown is the event minute plus one."),
    claim(NA, "N4", "Wout Weghorst came on in the 78th minute and scored the Netherlands' goals in the 83rd minute and in added time at the end of normal time, from his only two shots.", "Substitution period 2 minute 77; Weghorst shots: period 2 minute 82 and period 2 minute 100, both Goal", "Event minute 100 of period 2 is beyond the 90 minutes of normal time, so it is added time."),
    claim(NA, "N5", "Six of the Netherlands' seven shots came from possessions that began with a free kick, including both goals.", "Shot play_pattern From Free Kick: 6 of 7; both goals included", "StatsBomb's play pattern records how the possession started."),
    claim(NA, "N6", "Over the whole match StatsBomb's expected-goals model gave Argentina 1.94 and the Netherlands 0.57, from 14 shots to 7.", "sum of statsbomb_xg over periods 1-4: Argentina 1.94, Netherlands 0.57; shots 14 and 7", "Expected goals is a model."),
  ],
  slots: [
    { id: "hook", scene: 0, variants: [V("Netherlands against Argentina, 2022: in the first eighty-two minutes, the Netherlands took one shot to Argentina's seven.", ["N2"]), V("In eighty-two minutes, the Netherlands took one shot to Argentina's seven.", ["N2"])] },
    { id: "result", scene: 0, variants: [V("It finished two-all.", ["N1"])] },
    { id: "shape1", scene: 1, variants: [V("In the sixty-fifth minute the Netherlands left their back three for a four-two-three-one.", ["N3"]), V("The Netherlands left their back three in the sixty-fifth minute.", ["N3"])] },
    { id: "shape2", scene: 1, variants: [V("In the seventy-ninth they moved to a four-four-two.", ["N3"])] },
    { id: "weg", scene: 2, variants: [V("Wout Weghorst came on in the seventy-eighth minute and scored with his first shot in the eighty-third.", ["N4"]), V("Weghorst scored with his first shot, in the eighty-third minute.", ["N4"])] },
    { id: "weg2", scene: 2, variants: [V("His second shot went in during added time.", ["N4"])] },
    { id: "fk", scene: 2, optional: true, variants: [V("Six of the Netherlands' seven shots came from possessions that began with a free kick.", ["N5"])] },
    { id: "xg", scene: 3, optional: true, variants: [V("Expected goals still favoured Argentina: one point nine to nought point six.", ["N6"])] },
    { id: "c1", scene: 4, variants: [V("The Netherlands scored twice.", ["N4"])] },
    { id: "c2", scene: 4, variants: [V("Argentina won on penalties.", ["N1"])] },
  ],
  scenes: [
    { kind: "hook", treatment: "scoreboard-and-shot-counters", objective: "Show the 2-2 result and the shots each team took in the first 82 minutes as two counted numbers", background: "dark tactics board" },
    { kind: "shapes", treatment: "formation-rows-by-minute", objective: "Show the Netherlands' recorded starting shape and its two tactical shifts as schematic rows", background: "dark tactics board" },
    { kind: "timeline", treatment: "goal-and-shot-timeline", objective: "Place all seven Dutch shots and the four goals on a minute axis and mark the free-kick possessions", background: "dark tactics board" },
    { kind: "bars", treatment: "expected-goals-bars", objective: "Compare total expected goals as two bars", background: "dark tactics board" },
    { kind: "close", treatment: "two-line-thesis", objective: "Close on the two Dutch goals and the shootout", background: "dark tactics board" },
  ],
  blueprint: { central_question: "How did a team with one shot in 82 minutes finish level after extra time?", thesis: "The Netherlands changed shape twice after the 64th minute and then scored twice from free-kick possessions; Argentina still won on penalties.", why_it_matters: "A late tactical change and set-piece possessions can undo a lead that the shot count says was safe.", structure: ["result and shot counts", "two shape changes", "Weghorst and the free kicks", "expected goals", "thesis"] },
  metadata: {
    title: "Netherlands 2-2 Argentina: 1 shot in 82 minutes",
    description: "At the 2022 World Cup quarter-final the Netherlands had one shot in the first 82 minutes and Argentina seven. Then the Netherlands changed shape twice, Wout Weghorst scored from his first and second shots, and six of seven Dutch shots came from free-kick possessions. Argentina won the shootout 4-3. Computed from StatsBomb recorded events; expected goals is a model and the shapes are schematic.\n\n#Shorts #Football #WorldCup #Netherlands #Argentina #RivalLines\n\nData: StatsBomb Open Data (https://github.com/statsbomb/open-data). StatsBomb logo shown as required by their terms.",
    tags: ["Netherlands vs Argentina", "World Cup 2022", "football tactics", "Weghorst", "formation", "StatsBomb", "free kicks", "quarter-final"],
  },
  build({ events: ev, match }) {
    const [A, B] = ["Netherlands", "Argentina"], sh = { [A]: shotsOf(ev, A), [B]: shotsOf(ev, B) };
    assert.deepEqual([match.home_score, match.away_score, match.match_date], [2, 2, "2022-12-09"]);
    const so = ev.filter((e) => e.period === 5 && e.type.name === "Shot"), pen = (t) => so.filter((e) => e.team.name === t && e.shot.outcome.name === "Goal").length;
    assert.deepEqual([pen(A), pen(B)], [3, 4]);
    const cut = (s) => s.period === 1 || s.minute < 82 || (s.minute === 82 && false);
    assert.deepEqual([sh[A].filter(cut).length, sh[B].filter(cut).length], [1, 7]);
    assert.equal(sh[A].find((s) => !cut(s)).clock, 83);
    assert.deepEqual([sh[A].length, sh[B].length], [7, 14]);
    const xg = { [A]: r2(sum(sh[A], "xg")), [B]: r2(sum(sh[B], "xg")) };
    assert.deepEqual(xg, { Netherlands: 0.57, Argentina: 1.94 });
    const w = sh[A].filter((s) => s.player.startsWith("Wout Weghorst"));
    assert.ok(w.length === 2 && w.every((s) => s.goal) && w[0].clock === 83 && w[1].period === 2 && w[1].minute > 90);
    assert.equal(sh[A].filter((s) => s.pattern === "From Free Kick").length, 6);
    assert.ok(w.every((s) => s.pattern === "From Free Kick"));
    const shifts = ev.filter((e) => e.type.name === "Tactical Shift" && e.team.name === A && e.minute > 45).map((e) => [e.minute + 1, String(e.tactics.formation)]);
    assert.deepEqual(shifts, [[65, "4231"], [79, "442"]]);
    const start = String(ev.find((e) => e.type.name === "Starting XI" && e.team.name === A).tactics.formation);
    assert.equal(start, "3412");
    const sub = ev.find((e) => e.type.name === "Substitution" && e.team.name === A && e.substitution.replacement.name === "Wout Weghorst");
    assert.equal(sub.minute + 1, 78);
    const argGoals = sh[B].filter((s) => s.goal); assert.deepEqual(argGoals.map((s) => s.clock), [35, 73]);
    const events = [...sh[A].map((s) => ({ team: A, minute: s.clock, goal: s.goal, clock: s.clock, cue: s.goal ? (s.clock === 83 ? "^eighty-third|^Weghorst" : "^added") : "^zzz" })), ...argGoals.map((s) => ({ team: B, minute: s.clock, goal: true, clock: s.clock, cue: "^zzz" }))];
    return {
      teams: [A, B], colors: { Netherlands: "#FF9A3D", Argentina: "#6EC1F2" }, score: { [A]: 2, [B]: 2 }, pens: { [A]: 3, [B]: 4 }, stage: "Quarter-final", competition: "FIFA World Cup 2022", dateLabel: dateLabel(match.match_date),
      hook: { title: ["Netherlands", "2–2 Argentina"], values: { [A]: 1, [B]: 7 }, label: "Shots in the first 82 minutes" },
      bars: { kicker: "Whole match, shootout excluded", title: ["Expected", "goals"], values: xg, decimals: 2, note: "StatsBomb's model, not a count" },
      shotmap: null,
      shapes: { kicker: "Netherlands, recorded shape", title: ["Two shape", "changes"], team: A, steps: [{ code: "3412", clock: 1, cue: "^left|^In" }, { code: "4231", clock: 65, cue: "^sixty|^left" }, { code: "442", clock: 79, cue: "^seventy|^In the seventy" }] },
      timeline: { kicker: "Netherlands' shots and the goals", title: ["Goals,", "minute by minute"], max: 121, ticks: [0, 30, 60, 90, 120], window: [83, 101], windowCue: "^Wout|^Weghorst", events, facts: [{ text: "Weghorst: 2 shots, 2 goals", team: A, cue: "^His|^second|^Wout|^Weghorst" }, { text: "6 of 7 Dutch shots: free-kick possessions", team: A, cue: "^Six" }] },
      close: { first: { team: A, lines: ["scored twice."] }, second: { team: B, lines: ["won on", "penalties."] } },
      stats: { shots: { [A]: 7, [B]: 14 }, xg, shootout: { [A]: 3, [B]: 4 } },
    };
  },
};

export const STORIES = { "japan-spain": japanSpain, "netherlands-argentina": netherlandsArgentina };
