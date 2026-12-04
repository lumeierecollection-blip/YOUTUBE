import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { similarity, SB, FOOT_NOTE } from "./_common.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const ep = async (slug) => (await import(pathToFileURL(join(ROOT, "platform/longform/v2/episodes", `rival-lines-${slug}.mjs`)).href));
const stories = async () => (await import(pathToFileURL(join(ROOT, "platform/channels/rival-lines/tactic-stories.mjs")).href)).STORIES;

const VIS = {
  number: "One counted number alone on the dark board, counter runs up",
  scorecard: "Scoreline card with minute and scorers",
  photo: "Credited licensed photograph with one callout",
  formation: "Both starting XIs as dots on the dark 3D pitch, formations labelled",
  sequence: "The real move replayed from StatsBomb 360 freeze-frames on the pitch (a RECREATION, labelled), one callout on the key frame",
  shots: "Shot map, circle size = expected goals",
  bars: "Head-to-head stat bars",
  timeline: "Minute-by-minute timeline with goals and substitutions",
  sub: "Half-time change: shape shown before and after on the board",
};
const NONE = "none: data board only";
const beatsOf = (E, foot) => E.beats.map((b) => ({ id: b.id, part: b.part, vo: b.vo, visual: VIS[b.scene.type] || b.scene.type, footage: foot[b.id] || NONE }));

const clip = (what, src) => `CLIP (exact event only): ${what}. Candidate: ${src}. Timestamp not yet located. Fallback: the labelled recreation on the board`;

const COMMON_MOTION = [
  "Dark textured tactical board (reference 0:37 to 2:20): pieces slide, lines draw, glows pulse; the camera on the board is static or a slow tilt.",
  "Hard cuts only between board and footage, landing on the first word of a sentence. No dissolves, no wipes except the two transitions already specified in the episode file.",
  "On footage: a spotlight ring and a floating name tag on the player named, appearing as the name is spoken (reference 1:38 to 2:20).",
  "Every recreation carries an on-screen label RECREATION so it can never be mistaken for broadcast footage.",
];
const COMMON_AUDIO = [
  "Voice: British-sounding calm analytical delivery at about 2.7 words per second, short pauses on tactical points (reference model analysis; not human listening).",
  "Bed: low-key chill-hop/lo-fi, ducked under the voice for the whole video, about -23 LUFS integrated like the reference. The episode files currently name MUSIC_HISTORY_DOC; that is a documentary bed and must be swapped for a chill-hop bed before the full render. Track not yet chosen.",
  "SFX: counter ticks and one low impact on the hook number and the scoreline card only; none in the explanation body (reference: SFX at the hook, none after).",
  "Transition sounds: none except a soft whoosh on the two named transitions. Voice/music balance and final loudness are untested until the full render is listened to. No listening QA has been done.",
];
const REHOOKS_LONG = [
  "R02 to R03: the scoreline card ends on 'one pattern that stands out' to open the loop that the middle beats close.",
  "Each board-then-footage unit ends with a counted callout, so the viewer gets a new number about every 25 s.",
  "Second half gives the contrast beat (what changed after the break) before the numbers table.",
];
const SEO_HASH = "#football #tactics #WorldCup2022 #RivalLines";

export async function packages() {
  const A = await ep("argentina-saudi"), G = await ep("germany-japan"), ST = await stories();
  const out = [];

  out.push({
    id: "RL-L1-argentina-saudi", channel: "rival-lines", format: "Long form (target 6 min)",
    title: A.EPISODE.title,
    topic: "Argentina 1-2 Saudi Arabia, 2022 World Cup Group C, 22 Nov 2022, Lusail Stadium: ten Argentina passes ended offside, seven of them in the first half.",
    question: "How did Argentina, unbeaten in 36 matches, take 15 shots, have 10 passes end offside and still lose?",
    viewer: "Football fans who watch tactical breakdowns (Football Made Simple style) and remember the match.",
    promise: "One counted number, one tactical line, and the exact moments that show it, with the limits of the data stated.",
    dupcheck: "Not in data/topic-log.json for Rival Lines, not in data/uploaded/*.json, not in config/upload-approval.json. Existing episode file platform/longform/v2/episodes/rival-lines-argentina-saudi.mjs is this video's own draft (batch reservation).",
    reference: { id: "N8PZt_9_adI", title: "Football Made Simple, Flick's Barcelona Tactics Are Crazy", timestamps: [
      ["0:00 to 0:06", "numeric hook ('168 GOALS') with a counter, cut with a score card"],
      ["0:29 to 0:31", "'Coming up' tactical preview board"],
      ["0:37 to 0:56", "board explaining the concept, no footage"],
      ["0:57 to 1:05", "board then footage of the same idea"],
      ["1:38 to 1:45, 1:53 to 1:58, 2:07 to 2:11", "annotated match footage with player rings and name tags"],
      ["2:21 to 2:30", "board fades to a results table (ending)"],
    ] },
    formula: "Counted number first; question; concept on the dark board; matching evidence next; one callout per scene; table ending with honest limits.",
    differences: "Football Made Simple profiles a coach's system; this video tests one claim in one match with event data. The reference runs 11 min; this runs about 5 to 6 min. Not a copy: narration, numbers, boards and examples are our own.",
    why: [
      "Analytics (reports/analytics, 2 Dec 2026): Rival Lines has no usable YouTube data (invalid_grant), so selection rests on the earlier topic brief and on the reference channel's proven format, not on our own numbers. Stated as a hypothesis.",
      "Other channels' data: concrete counted-number titles are the only pattern with documented lift in our own history (see reports/analytics/claude-production-briefs/).",
      "A reference channel that scores the same kind of tactical claim: Football Made Simple (683 s, measured).",
      "Obtainable assets: StatsBomb events and 360 frames for this match are already cached, so every figure is checkable.",
    ],
    sources: [
      SB,
      { id: "WIKI", title: "Wikipedia: Argentina v Saudi Arabia (2022 FIFA World Cup)", url: "https://en.wikipedia.org/wiki/Argentina_v_Saudi_Arabia_(2022_FIFA_World_Cup)", status: "fetched; secondary summary", use: "date, stadium, scorers, 36-match run, three first-half goals ruled out, coach" },
      { id: "PHOTO", title: "Wikimedia Commons photographs (CC BY / CC BY-SA)", url: "https://commons.wikimedia.org/", status: "licences and credits in public/lf2/rival-lines/ATTRIBUTIONS.json", use: "two credited stills" },
    ],
    limits: "360 frames hold only players inside the broadcast camera and carry no identities; the drawn offside line is the deepest VISIBLE defender; 'Pass Offside' counts passes whose receiver was flagged, which includes the passes behind the three disallowed goals; expected goals is StatsBomb's model; one match.",
    hook: A.EPISODE.beats[0].vo,
    beats: beatsOf(A.EPISODE, {
      R02: clip("Messi's penalty in the 10th minute, then Al Shehri 48' and Al Dawsari 53', 2 to 3 s each, shown only while the scorer is named", "FIFA official highlights spLV1gF0fkI (128 s, FIFA channel)"),
      R05: clip("the 24th-minute Argentina attack that ends with the receiver flagged offside", "FIFA official uploads A0epghfDeJY (550 s) or spLV1gF0fkI; not confirmed to contain this moment"),
      R06: clip("the 35th-minute Messi pass with the receiver flagged offside", "same; not confirmed to contain this moment"),
      R09: clip("Saudi Arabia's first shot and goal, Al Shehri 48'", "FIFA official highlights spLV1gF0fkI"),
      R10: clip("Al Dawsari's goal 53', eight seconds after the blocked shot", "FIFA official highlights spLV1gF0fkI"),
    }),
    motion: COMMON_MOTION, audio: COMMON_AUDIO, rehooks: REHOOKS_LONG,
    payoff: "R14: the two honest limits and the answer: the offside line explains Argentina's first half (one goal from five shots) but not Saudi Arabia's two goals; one match, a model, not a measurement.",
    cta: "Comment question only, no 'like and subscribe' in the first 30 s: 'Was it the line or the finishing? Tell us your minute.' Final beat names the channel once.",
    seo: {
      title: "Argentina Had 10 Offsides. Saudi Arabia Won 2-1.",
      description: "Argentina lost 2-1 to Saudi Arabia at the 2022 World Cup after taking 15 shots and having 10 passes end offside, seven of them in the first half. We rebuilt the match from StatsBomb open event and 360 data: the offside line, both Saudi goals, and what the numbers do not show.\n\nData: StatsBomb Open Data (https://github.com/statsbomb/open-data). Match context: Wikipedia, Argentina v Saudi Arabia (2022 FIFA World Cup). Photographs via Wikimedia Commons, credits on screen. Expected goals is a model; the drawn offside line marks the deepest visible defender.\n\n" + SEO_HASH,
      hashtags: SEO_HASH, tags: "Argentina vs Saudi Arabia, World Cup 2022, offside, football tactics, Messi, StatsBomb, high line, Hervé Renard",
    },
    thumbnail: "Table-style thumbnail from the episode file: huge '10 OFFSIDES' with 'Argentina lost 2-1', the red offside line on the pitch behind it (thumb1-offsides); alternate '7 in 45' (thumb2-line). Colour comes from the channel palette in config.",
    assets: [
      { name: "StatsBomb events/360, match 3857300", for: "all boards", src: SB.url, rights: "open data, attribution to StatsBomb required (on screen and in description)", fallback: "n/a" },
      { name: "Match clips (5 exact events)", for: "R02, R05, R06, R09, R10", src: "FIFA official channel uploads (candidates, unconfirmed timestamps)", rights: FOOT_NOTE, fallback: "labelled recreation from 360 frames (already built)" },
      { name: "Saudi squad photo, Messi photo", for: "R03, R14", src: "Wikimedia Commons, see ATTRIBUTIONS.json", rights: "CC BY / CC BY-SA, credit on screen", fallback: "board" },
    ],
    similarity: similarity([
      [8, "Same promise shape: one tactical claim made concrete with a counted figure. Reference profiles a system; ours tests one claim."],
      [12, "Number-first hook and scoreline card match the reference. Loses points: the reference opens with 25 s of highlights; ours cannot until clips are cleared."],
      [12, "Concept board then evidence then summary table follows the reference; the episode has a second-half contrast the reference does not."],
      [6, "Reference averages one change every 9.5 s; the episode beats are 20 to 30 s. Must be split into board+clip pairs of 8 to 12 s in the full build. Not done."],
      [8, "Board assets exist and are strong; footage that matches the exact events is not acquired, so the board-footage alternation is not yet there."],
      [9, "Every number sits on the picture it counts; limits stated on screen."],
      [4, "Dark pitch, sliding pieces, ring and tag specified; footage rings not built yet."],
      [3, "Bed and SFX policy specified, track not chosen, nothing listened to."],
      [4, "Table ending and honest limits; reference ends cut-off, so we keep our own."],
      [7, "Counted-number title and table thumbnail follow the reference packaging; no CTR data for the channel."],
    ], "As prepared: 73 of 100, below the 85 target. What gets it to 85 or more: acquired exact-event clips (+7), beats split to the reference pace (+3), a chosen chill-hop bed (+2). Without cleared footage the honest ceiling is about 80."),
    blockers: [
      "No exact-event footage acquired or rights-cleared for the 24', 35', 48', 53' and 10' events; vault clips (data/vault/mc-*) show other matches and are not allowed under the exact-event rule.",
      "GitHub runners cannot fetch YouTube (blocked in an earlier run), so clips would have to be fetched locally and stored as ciphertext in the media vault; the owner has not set the clip key for this and has not cleared these clips.",
      "Beats are longer than the reference pace; the full build needs board+clip sub-beats.",
      "Chill-hop bed not chosen; episode still names the documentary bed.",
    ],
    render: "Estimate from the existing long-form pipeline (voice, 20 shards, finish): not measured for this episode. Target under 20 minutes. Earlier episodes from the same pipeline have not been timed in this phase, so the figure is unproven.",
  });

  out.push({
    id: "RL-L2-germany-japan", channel: "rival-lines", format: "Long form (target 6 min)",
    title: G.EPISODE.title,
    topic: "Germany 1-2 Japan, 2022 World Cup Group E, 23 Nov 2022, Khalifa International Stadium: Japan took one shot in the first half, then changed to a back three and took eleven.",
    question: "What changed at half-time that took Japan from one shot to eleven against Hansi Flick's Germany?",
    viewer: "Football fans of tactical analysis; direct link to the reference's Flick theme.",
    promise: "A half-time shape change shown on the board with the numbers and both goals, and an honest account of what the data cannot explain.",
    dupcheck: "Not in data/topic-log.json, data/uploaded or config/upload-approval.json. Episode draft: platform/longform/v2/episodes/rival-lines-germany-japan.mjs (batch reservation).",
    reference: { id: "N8PZt_9_adI", title: "Football Made Simple, Flick's Barcelona Tactics Are Crazy", timestamps: [
      ["0:00 to 0:06", "counted number hook with score card"],
      ["0:57 to 1:05", "high-press scheme on the board, then a Flick clip"],
      ["1:06 to 1:37", "build-up mechanics on the board"],
      ["1:38 to 1:58", "annotated footage with tracking rings"],
      ["2:21 to 2:30", "board to results table"],
    ] },
    formula: "Counted number first; the board shows the shape; footage shows the same shape in play; callout per scene; results table; honest limits.",
    differences: "Reference explains Flick's Barcelona; this explains Flick's Germany losing to a half-time change. Event data replaces a coach's description. About 4 to 6 min against 11 min.",
    why: [
      "No Rival Lines analytics exist (invalid_grant); the choice is a hypothesis: the reference's own subject (Flick) is the strongest audience link we can make.",
      "StatsBomb events and 360 for match 3857284 are cached, giving checkable half-by-half numbers.",
    ],
    sources: [
      SB,
      { id: "ESPN", title: "ESPN match report: Germany 1-2 Japan, 23 Nov 2022", url: "https://www.espn.com/soccer/report/_/gameId/633797", status: "fetched; secondary", use: "date, stadium, scorers, coaches; lists Doan's goal at 76' (our clock shows 75': StatsBomb elapsed minute plus one)" },
      { id: "PHOTO", title: "Wikimedia Commons photograph of the stadium (2009)", url: "https://commons.wikimedia.org/", status: "credit on screen; captioned as 2009", use: "R03" },
    ],
    limits: "The data shows Japan's shots going from one to eleven when they changed shape and that the second half was close; it does not show why. Expected goals is a model; pressures are event counts; one match.",
    hook: G.EPISODE.beats[0].vo,
    beats: beatsOf(G.EPISODE, {
      R06: clip("Japan's half-time change in play: Kubo off, Tomiyasu on, back three visible on the next attack", "FIFA official highlights fXVWZS76QyE (128 s) or 7AnsXinGmGI (704 s)"),
      R09: clip("Minamino's saved shot and Doan's goal 1.3 s later (75' on our clock, 76' ESPN)", "fXVWZS76QyE"),
      R10: clip("Itakura's pass, Asano's carry and goal (83')", "fXVWZS76QyE"),
      R11: clip("a Germany second-half shot saved or off the post (Gnabry or Hofmann)", "fXVWZS76QyE or 7AnsXinGmGI; not confirmed"),
    }),
    motion: COMMON_MOTION, audio: COMMON_AUDIO, rehooks: REHOOKS_LONG,
    payoff: "R14: fourteen first-half shots against one did not decide it; the shape change is a correlation in the data, not a proven cause.",
    cta: "Comment question: 'Was the back three the reason, or Germany's finishing? Tell us.' Channel named once in the last beat.",
    seo: {
      title: "Japan Had 1 Shot at Half-Time. They Beat Germany 2-1.",
      description: "Germany took 14 first-half shots against Japan's one at the 2022 World Cup, then lost 2-1. At half-time Japan changed to a back three and took 11 shots. We rebuilt the match from StatsBomb open event and 360 data: the shape change, both goals and what the data cannot tell us.\n\nData: StatsBomb Open Data (https://github.com/statsbomb/open-data). Match report: ESPN. Stadium photograph via Wikimedia Commons (taken in 2009). Expected goals is a model.\n\n" + SEO_HASH,
      hashtags: SEO_HASH, tags: "Germany vs Japan, World Cup 2022, Hansi Flick, Hajime Moriyasu, back three, football tactics, StatsBomb, 3-4-3",
    },
    thumbnail: "Table thumbnail: huge '1 SHOT' with 'Japan beat Germany 2-1' over the half-time board (episode thumbs). Palette from config.",
    assets: [
      { name: "StatsBomb events/360, match 3857284", for: "all boards", src: SB.url, rights: "open data, attribution required", fallback: "n/a" },
      { name: "Match clips (4 exact events)", for: "R06, R09, R10, R11", src: "FIFA official uploads (candidates, unconfirmed timestamps)", rights: FOOT_NOTE, fallback: "labelled recreation" },
      { name: "Khalifa International Stadium photo (2009)", for: "R03", src: "Wikimedia Commons", rights: "per ATTRIBUTIONS.json", fallback: "board" },
    ],
    similarity: similarity([
      [9, "Flick link and counted-number promise align with the reference."],
      [12, "Counted-number hook and scorecard match; no highlight montage without clips."],
      [12, "Shape (board) then play (footage) then table matches the reference arc."],
      [6, "Beats longer than the reference 9.5 s cadence; needs sub-beats."],
      [8, "Boards strong; exact-event clips not acquired."],
      [9, "Stats sit on the exact picture; limits stated."],
      [4, "Same board motion; footage rings not built."],
      [3, "Policy set, track not chosen, nothing listened to."],
      [4, "Ends on the table and limits."],
      [7, "Same packaging pattern; no CTR data."],
    ], "As prepared: 74 of 100, below the 85 target; path to 85 is the same three fixes as RL-L1 (clips, sub-beats, bed)."),
    blockers: [
      "No exact-event footage acquired or cleared.",
      "ESPN 76' vs our 75' clock difference is handled in captions; keep it.",
      "Same pace and bed issues as RL-L1.",
    ],
    render: "Not measured for this episode; target under 20 minutes; unproven.",
  });

  const SHORT_AUDIO = [
    "Voice: fast clear male delivery at about 3.5 words per second (reference model analysis).",
    "Bed: driving electronic beat under the voice; edit points land on the beat; about -16 to -22 LUFS (references measured -21.7 and -15.0).",
    "SFX: one pop on the score reveal, optional; none otherwise (references disagree).",
    "Nothing has been listened to; no listening QA claimed.",
  ];
  const SHORT_MOTION = [
    "Persistent dark board in the lower half, evidence clip or number in the upper half (reference split-screen); hard cuts only.",
    "Word-synced uppercase captions in the lower third.",
    "Pieces slide and lines draw on the board in step with the sentence.",
  ];

  const mkShort = (key, meta) => {
    const s = ST[key];
    const beats = s.slots.map((sl, i) => ({ id: sl.id, part: s.scenes[sl.scene].kind, vo: sl.variants[0].text, visual: s.scenes[sl.scene].objective, footage: meta.foot[sl.id] || NONE }));
    return { beats, s };
  };

  {
    const { beats, s } = mkShort("japan-spain", { foot: {
      g2: clip("Japan's two goals in the 48th and 51st minutes (2 min 26 s apart), 2 s each", "FIFA official highlights 91eoGiLSCgY (128 s)"),
    } });
    out.push({
      id: "RL-S1-japan-spain", wps: 3.0, channel: "rival-lines", format: "Short (31.0 s, measured from the preview)",
      title: s.metadata.title,
      topic: s.topic,
      question: s.blueprint.central_question,
      viewer: "Fans who share match-stat Shorts and the reference's tactical explainers.",
      promise: "Result and the two numbers that look impossible together in the first 3 seconds.",
      dupcheck: "Not in topic log or uploads. Story module exists (tactic-stories.mjs, built from StatsBomb 3857255, asserts every number).",
      reference: { id: "hobQPdmazx0", title: "Pep Breaks Down Tuchel in 38s (alt fJNdfptwWho)", timestamps: [
        ["0:00 to 0:05", "fast hook: footage then score card"], ["0:08 to 0:16", "full-screen board"], ["0:16 to 0:36", "split: clip on top, board below"], ["0:36 to 0:37", "closing cutout card"],
      ] },
      formula: "Result card in the first 3 s, board in the lower half, clip on top, word-synced captions, close on one restating card.",
      differences: "Reference uses a manager's interview audio; ours uses our own narration. No spoken CTA in the reference, so none here either.",
      why: ["No Rival Lines analytics; a number that contradicts the result (253 vs 1,093 passes, Japan won) is the strongest first-3-second claim and every figure is asserted from the data.", "Shorts swipe-away data is unavailable from the YouTube API; the choice is a hypothesis."],
      sources: [SB, { id: "SB-J", title: "StatsBomb Open Data events, match 3857255", url: s.sources[0].url, status: "fetched in build(); numbers asserted", use: "passes, shots, goals, minutes" }],
      limits: "Attempted passes are a possession proxy, not possession; expected goals is a model; clock shown is the event minute plus one.",
      hook: beats[0].vo, beats,
      motion: SHORT_MOTION, audio: SHORT_AUDIO,
      rehooks: ["Second 8: 'Spain also took twelve shots to Japan's six' deepens the contradiction.", "Second 20: the 2 min 26 s window between the two goals."],
      payoff: "Two closing lines: 'Spain had the passes. Japan won the match.'",
      cta: "On-screen question only: 'Passes or chances: which wins matches?'",
      seo: { title: s.metadata.title, description: s.metadata.description + "\n\nData: StatsBomb Open Data (https://github.com/statsbomb/open-data).\n\n#Shorts #WorldCup #football #RivalLines", hashtags: "#Shorts #WorldCup #football #RivalLines", tags: s.metadata.tags.join(", ") },
      thumbnail: "Shorts frame one is the thumbnail: 'JAPAN 2-1 SPAIN' with 253 and 1,093 as the two counted numbers.",
      assets: [
        { name: "StatsBomb events", for: "all boards", src: SB.url, rights: "attribution required", fallback: "n/a" },
        { name: "Goal clips (two)", for: "g2", src: "FIFA official 91eoGiLSCgY (candidate)", rights: FOOT_NOTE, fallback: "board only" },
      ],
      similarity: similarity([
        [8, "Single counted contradiction as the promise, like the reference's one-claim topic."],
        [12, "Result and counted numbers on frame one; the reference opens on footage."],
        [11, "One claim, three supports, a close; the reference is a single argument."],
        [7, "Cuts every 5 to 8 s; reference Short is 3 long segments."],
        [8, "Board built; no top-half clip yet."],
        [9, "Each number on its own card."],
        [4, "Board motion good; split layout not built for this story."],
        [3, "Audio plan only."],
        [4, "Closing card restates."],
        [8, "Counted-number title."],
      ], "As prepared: 74 of 100, below 85. Reaching 85 needs the split layout with a top-half clip (+8) and a chosen beat bed (+2)."),
      blockers: ["Split-screen (clip over board) layout does not exist for RivalTactic; only the full-board layout exists.", "Exact goal clips not acquired.", "No bed or SFX in the preview; the voice has not been listened to.", "Script 'not reviewed by the engine critic'."],
      render: "MISSES the under-5-minute Short target: the preview job ran 17.5 minutes in Actions (07:30:51 to 07:48:17 UTC, run 47289797867). Not split into stages; cause undiagnosed.",
      preview: { run: "https://github.com/lumeierecollection-blip/YOUTUBE/actions/runs/47289797867 (branch preview/rival-lines-japan-spain)", facts: [
        "Duration 30.96 s (limit 25 to 40 s); 1080x1920, 30 fps; 0 black segments, 0 frozen segments; engine QA pass.",
        "Narration gemini Rasalgethi, 30.4 s, 139.9 wpm, never sped up. Five scenes: result and pass counters, pass bars, shot map sized by xG, minute-by-minute timeline, two-line thesis.",
        "ALL GRAPHIC: no match footage and no split-screen layout; the reference Short is split-screen clip over board.",
        "Stills check: the contact sheet caught the pass bars mid count-up (Spain 883); frames at 13.2 s show 1,093 and '19% of the passes', matching the narration and the stored data.",
        "Attribution to StatsBomb Open Data is on screen in every scene.",
      ], after: 72, why: "The design-stage score before the preview was 74; audio is voice only (3 down to 2) and no footage layer exists, so the score does not rise." },
    });
  }

  {
    const { beats, s } = mkShort("netherlands-argentina", { foot: {
      weg: clip("Weghorst's goal in the 83rd minute (and the added-time goal), 2 s each", "FIFA official 0i-gsQJg7jc (128 s)"),
    } });
    out.push({
      id: "RL-S2-netherlands-argentina", wps: 3.0, channel: "rival-lines", format: "Short (31.3 s, measured from the preview)",
      title: s.metadata.title,
      topic: s.topic,
      question: s.blueprint.central_question,
      viewer: "Fans of tactical comeback explanations.",
      promise: "One shot in 82 minutes, then a shape change and two goals: shown on the board.",
      dupcheck: "Not in topic log or uploads. Story module exists in tactic-stories.mjs (StatsBomb 3869321, numbers asserted).",
      reference: { id: "fJNdfptwWho", title: "Why Inverted Fullbacks Are Magic (alt hobQPdmazx0)", timestamps: [
        ["0:00 to 0:04", "split-screen hook"], ["0:04 to 0:25", "board explanation with icons sliding"], ["0:35 to 0:38", "full-screen match footage as evidence"], ["0:54 to 0:56", "summary text over a closing shot"],
      ] },
      formula: "Hook split-screen, board explains the shape change, one evidence clip, restating close.",
      differences: "Own narration; free-kick possession finding is ours, from event data.",
      why: ["No Rival Lines analytics; a late tactical change is the reference Short's exact theme.", "All numbers asserted from StatsBomb in build()."],
      sources: [SB, { id: "SB-N", title: "StatsBomb Open Data events, match 3869321", url: s.sources[0].url, status: "fetched in build(); numbers asserted", use: "shots, shifts, goals, xG" }],
      limits: "Expected goals is a model; shootout excluded from xG; clock is event minute plus one.",
      hook: beats[0].vo, beats,
      motion: SHORT_MOTION, audio: SHORT_AUDIO,
      rehooks: ["Second 8: the first shape change.", "Second 18: Weghorst's two shots, two goals.", "Second 26: six of seven shots from free kicks."],
      payoff: "'The Netherlands scored twice. Argentina won on penalties.'",
      cta: "On-screen question only: 'Was it tactics or luck?'",
      seo: { title: s.metadata.title, description: s.metadata.description + "\n\nData: StatsBomb Open Data (https://github.com/statsbomb/open-data).\n\n#Shorts #WorldCup #football #RivalLines", hashtags: "#Shorts #WorldCup #football #RivalLines", tags: s.metadata.tags.join(", ") },
      thumbnail: "Frame one: 'NETHERLANDS 2-2 ARGENTINA' with '1 vs 7 shots in 82 minutes'.",
      assets: [
        { name: "StatsBomb events", for: "all boards", src: SB.url, rights: "attribution required", fallback: "n/a" },
        { name: "Weghorst goal clips", for: "weg", src: "FIFA official 0i-gsQJg7jc (candidate)", rights: FOOT_NOTE, fallback: "board only" },
      ],
      similarity: similarity([
        [8, "One tactical claim in the reference's late-change theme."],
        [12, "Counted contradiction on frame one."],
        [11, "Hook, shape change, goals, close."],
        [7, "Cut rhythm slower than the split-screen reference."],
        [8, "Board and shape rows built; no clip layer."],
        [9, "Numbers on the picture."],
        [4, "Board motion fine."],
        [3, "Audio plan only."],
        [4, "Close restates."],
        [8, "Counted-number title."],
      ], "As prepared: 74 of 100, below 85; same path as RL-S1."),
      blockers: ["Split layout not built; no clips acquired, so the Short is all graphic.", "No bed or SFX in the preview; the voice has not been listened to.", "Script 'not reviewed by the engine critic'."],
      render: "MISSES the under-5-minute Short target: the preview job ran 11.5 minutes in Actions (07:30:48 to 07:42:19 UTC, run 47289791080). Not split into stages; cause undiagnosed.",
      preview: { run: "https://github.com/lumeierecollection-blip/YOUTUBE/actions/runs/47289791080 (branch preview/rival-lines-netherlands-argentina)", facts: [
        "Duration 31.3 s (limit 25 to 40 s); 1080x1920, 30 fps; 0 black segments, 0 frozen segments; engine QA pass. Four scenes.",
        "Narration gemini Rasalgethi, 142.3 wpm, never sped up.",
        "ALL GRAPHIC: no match footage and no split-screen layout.",
        "Frames were viewed in an earlier pass of this session and nothing was recorded as overlapping or clipped.",
      ], after: 72, why: "The design-stage score before the preview was 74; same reasons as RL-S1." },
    });
  }
  return out;
}
