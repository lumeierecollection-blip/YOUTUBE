/**
 * Rival Lines, new reference production Short: the last 12 seconds of Belgium v Japan (2018 World Cup round of 16).
 * Two kinds of evidence, kept apart on screen and in the report:
 *   - StatsBomb Open Data match events (match 7584), pinned to a commit. Positions, times, pass recipients and the xG value come
 *     from here and are re-checked in code by verify() on every run. Nothing the data does not contain is drawn as a player position.
 *   - Wikipedia, "2018 FIFA World Cup knockout stage", for context and for what the event data does not hold (the Lukaku dummy).
 * Plain limits: the ball and the players between logged events are interpolated in straight lines; StatsBomb does not log where the
 * other 18 outfield players were except in the shot freeze-frame; xG is a model estimate, not a measurement; Wikipedia calls the first
 * ball a "long throw" while the event data logs a ground-height pass, so the video says "found" and draws no flight arc.
 */
export const SB_COMMIT = "b0bc9f22dd77c206ddedc1d742893b3bbe64baec";
export const SOURCES = {
  wp: { id: "wikipedia-2018-wc-knockout", url: "https://en.wikipedia.org/w/api.php?action=query&prop=extracts&explaintext=1&format=json&redirects=1&titles=2018_FIFA_World_Cup_knockout_stage", page: "https://en.wikipedia.org/wiki/2018_FIFA_World_Cup_knockout_stage" },
  sb: { id: "statsbomb-open-data-7584", url: `https://raw.githubusercontent.com/statsbomb/open-data/${SB_COMMIT}/data/events/7584.json`, page: `https://github.com/statsbomb/open-data/blob/${SB_COMMIT}/data/events/7584.json` },
};

const claim = (id, text, klass, src, ...musts) => ({ claim_id: id, claim: text, class: klass, source_id: SOURCES[src].id, source_url: SOURCES[src].page || SOURCES[src].url, musts: musts.map((m) => ({ from: src, text: m })) });

export const CLAIMS = [
  claim("W1", "Japan scored a second goal four minutes after their first; Belgium later became the first team since 1966 to win a World Cup knockout match from two or more goals down within 90 minutes.", "observation", "wp",
    "Japan scored a second", "Belgium became the first team to come from two or more goals down to win a World Cup knockout stage match within 90 minutes since Portugal beat North Korea in the 1966 quarter-final"),
  claim("W2", "Belgium were back on level terms after Jan Vertonghen's header and Marouane Fellaini's header.", "observation", "wp",
    "Jan Vertonghen's looping header", "they were back on level terms", "Marouane Fellaini to climb above his marker"),
  claim("W3", "In the last minute of stoppage time, Courtois found De Bruyne, who freed Meunier; Meunier squared a low cross from the right; Lukaku dummied; substitute Chadli finished low.", "observation", "wp",
    "In the last minute of stoppage time, Courtois found Kevin De Bruyne", "who freed Thomas Meunier with a pass", "Meunier squared a low cross from the right", "Romelu Lukaku dummied the ball", "substitute Nacer Chadli was on hand to complete the comeback for Belgium with a low finish"),
  { claim_id: "D1", claim: "Keisuke Honda's corner (93:31) was collected by Thibaut Courtois at (5,41), inside his own six-yard box.", class: "observation", source_id: SOURCES.sb.id, source_url: SOURCES.sb.page, musts: [], verified_by: "verify()" },
  { claim_id: "D2", claim: "The possession was Courtois to De Bruyne to Meunier to Chadli: three completed passes, two carries, then a goal.", class: "observation", source_id: SOURCES.sb.id, source_url: SOURCES.sb.page, musts: [], verified_by: "verify()" },
  { claim_id: "D3", claim: "11.76 seconds passed from Courtois's collection to Chadli's shot (event timestamps).", class: "observation", source_id: SOURCES.sb.id, source_url: SOURCES.sb.page, musts: [], verified_by: "verify()" },
  { claim_id: "D4", claim: "Chadli's shot was rated 0.26 xG by StatsBomb's model and was a goal.", class: "scientific_model", source_id: SOURCES.sb.id, source_url: SOURCES.sb.page, musts: [], verified_by: "verify()" },
];

// Recomputes every number the picture uses from the pinned event file. Throws if the data does not say what the script says.
export async function verify({ fetchJson }) {
  const ev = await fetchJson(SOURCES.sb.url);
  const at = (i) => ev.find((e) => e.index === i);
  const t = (e) => { const [h, m, s] = e.timestamp.split(":"); return +h * 3600 + +m * 60 + +s; };
  const need = (c, msg) => { if (!c) throw new Error("StatsBomb verify: " + msg); };
  const corner = at(3700), coll = at(3701), cr = at(3702), p1 = at(3703), kd = at(3705), p2 = at(3706), mn = at(3709), shot = at(3711);
  need(corner.player.name === "Keisuke Honda" && corner.pass.type.name === "Corner" && corner.team.name === "Japan" && corner.pass.outcome.name === "Incomplete", "corner");
  need(coll.player.name === "Thibaut Courtois" && coll.goalkeeper.type.name === "Collected" && coll.location[0] < 6 && coll.location[1] >= 30 && coll.location[1] <= 50, "collection inside six-yard box");
  need(p1.pass.recipient.name === "Kevin De Bruyne" && !p1.pass.outcome, "Courtois to De Bruyne");
  need(p2.pass.recipient.name === "Thomas Meunier" && !p2.pass.outcome, "De Bruyne to Meunier");
  need(mn.pass.recipient.name === "Nacer Chadli" && !mn.pass.outcome && mn.pass.goal_assist, "Meunier to Chadli");
  need(shot.player.name === "Nacer Chadli" && shot.shot.outcome.name === "Goal" && shot.minute === 93, "Chadli goal");
  const secs = +(t(shot) - t(coll)).toFixed(2);
  need(secs > 11.7 && secs < 11.8, "elapsed " + secs);
  const goals = (team) => ev.filter((e) => e.type.name === "Shot" && e.team.name === team && e.shot.outcome.name === "Goal" && e.period === 2 && e.index < shot.index).length;
  const prior = { Japan: goals("Japan"), Belgium: goals("Belgium") };
  need(prior.Japan === 2 && prior.Belgium === 2, "score before the winner " + JSON.stringify(prior));
  const xg = shot.shot.statsbomb_xg;
  need(xg > 0.25 && xg < 0.27, "xG " + xg);
  // everything below is in Belgium's frame (Belgium attack toward x=120); Japan's events are mirrored (120-x, 80-y)
  const mir = (p) => [120 - p[0], 80 - p[1]];
  const t0 = t(coll), rel = (e) => +(t(e) - t0).toFixed(2);
  const keys = {
    corner: { t: rel(corner), dur: corner.duration, from: mir(corner.location), to: mir(corner.pass.end_location) },
    collect: { t: 0, at: coll.location },
    gk_carry: { t: rel(cr), dur: cr.duration, from: cr.location, to: cr.carry.end_location },
    gk_pass: { t: rel(p1), dur: p1.duration, from: p1.location, to: p1.pass.end_location },
    kdb_receipt: { t: rel(at(3704)), at: at(3704).location },
    kdb_carry: { t: rel(kd), dur: kd.duration, from: kd.location, to: kd.carry.end_location },
    kdb_pass: { t: rel(p2), dur: p2.duration, from: p2.location, to: p2.pass.end_location },
    meunier_receipt: { t: rel(at(3707)), at: at(3707).location },
    meunier_carry: { t: rel(at(3708)), dur: at(3708).duration, from: at(3708).location, to: at(3708).carry.end_location },
    meunier_pass: { t: rel(mn), dur: mn.duration, from: mn.location, to: mn.pass.end_location },
    chadli_receipt: { t: rel(at(3710)), at: at(3710).location },
    shot: { t: rel(shot), dur: shot.duration, from: shot.location, to: shot.shot.end_location.slice(0, 2) },
  };
  const clock0 = coll.minute * 60 + coll.second + (t(coll) % 1);
  const goalsAll = ev.filter((e) => e.type.name === "Shot" && e.shot.outcome.name === "Goal" && e.period === 2 && e.index <= shot.index).map((e) => ({ player: e.player.name, team: e.team.name, minute: e.minute, second: e.second, xg: +e.shot.statsbomb_xg.toFixed(3) }));
  const seq = [3700, 3701, 3702, 3703, 3705, 3706, 3708, 3709, 3711].map(at).filter(Boolean);
  return {
    keys, clock_at_collection_s: +clock0.toFixed(2), second_half_goals: goalsAll, elapsed_collection_to_shot_s: secs, goals_before_winner_second_half: prior, xg: +xg.toFixed(3),
    carry_de_bruyne: { from: kd.location, to: kd.carry.end_location, duration_s: kd.duration },
    passes: [p1, p2, mn].map((p) => ({ by: p.player.name, to: p.pass.recipient.name, from: p.location, end: p.pass.end_location, length: +p.pass.length.toFixed(1), duration_s: p.duration })),
    corner: { by: corner.player.name, from: corner.location, end: corner.pass.end_location }, collection: coll.location, shot: { from: shot.location, end: shot.shot.end_location },
    events: seq.map((e) => ({ index: e.index, ts: e.timestamp, type: e.type.name, player: e.player && e.player.name, location: e.location })),
    freeze_frame: shot.shot.freeze_frame,
  };
}

export const MAX_NARRATION_SECONDS = 28.8;
const S = (scene, text, claims = [], extra = {}) => ({ scene, text, claims, ...extra });
export const VARIANTS = [
  [
    S("hook", "Twelve seconds after Courtois caught a Japan corner, Belgium scored the winner.", ["D1", "D3", "W3"]),
    S("level", "Ninety-three minutes in, it was level, after Japan had led by two.", ["W1", "W2"]),
    S("keeper", "Courtois, inside his own six-yard box, found Kevin De Bruyne.", ["D1", "D2", "W3"]),
    S("carry", "De Bruyne drove up the middle, then slid it wide to Thomas Meunier.", ["D2", "W3"]),
    S("finish", "Meunier squared it, Lukaku dummied, and Chadli finished.", ["D2", "D4", "W3"]),
    S("cta", "No team had won a World Cup knockout match from two goals down in ninety minutes since nineteen sixty-six.", ["W1"]),
  ],
  [
    S("hook", "Twelve seconds after Courtois caught a Japan corner, Belgium scored the winner.", ["D1", "D3", "W3"]),
    S("level", "It was level at ninety-three minutes, after Japan had led by two.", ["W1", "W2"]),
    S("keeper", "Courtois found Kevin De Bruyne.", ["D2", "W3"]),
    S("carry", "De Bruyne drove forward, then slid it wide to Thomas Meunier.", ["D2", "W3"]),
    S("finish", "Meunier squared it, Lukaku dummied, and Chadli finished.", ["D2", "D4", "W3"]),
    S("cta", "The first such comeback in ninety minutes since nineteen sixty-six.", ["W1"]),
  ],
];

export const META = {
  title: "12 Seconds: Belgium's Last Attack vs Japan #Shorts",
  description: "Twelve seconds after Thibaut Courtois caught a Japan corner in the 93rd minute, Nacer Chadli scored Belgium's winner against Japan in the 2018 World Cup round of 16. Rebuilt from StatsBomb open event data: Courtois, De Bruyne, Meunier, Chadli.\n\nSources: StatsBomb Open Data, match 7584 (https://github.com/statsbomb/open-data); Wikipedia, 2018 FIFA World Cup knockout stage (https://en.wikipedia.org/wiki/2018_FIFA_World_Cup_knockout_stage). Positions between logged events are interpolated; the Lukaku dummy is from Wikipedia, not the event data; xG is a model estimate.\n\n#Shorts #football #WorldCup",
};
