export const TITLE = "Rival Lines: 12 seconds, Belgium's last attack against Japan (2018 World Cup)";

export const SCENE_PLAN = [
  { id: "hook", visual: "full pitch in a dark broadcast frame; a big 12 lands, Honda's corner arcs into Courtois's six-yard box and the stopwatch arms at 0.00", camera: "wide pitch, then push toward the Belgium goal as the corner arrives", engine: "mplsoccer VerticalPitch draw, scatter (ball, players) and comet lines (corner flight)" },
  { id: "level", visual: "a goal timeline for the second half: Haraguchi 48', Inui 52', Vertonghen 69', Fellaini 73'; a pulsing 93:32 marker for the catch", camera: "pitch stays under the panel and eases in; the panel is the subject", engine: "mplsoccer pitch under a matplotlib overlay built from the verified goal events" },
  { id: "keeper", visual: "Courtois carries, then passes to De Bruyne; receipt rings and name tags appear at the logged locations; the stopwatch runs", camera: "follow the ball up the left-centre", engine: "mplsoccer comet lines for the carry and pass, scatter for ball and players" },
  { id: "carry", visual: "De Bruyne's carry up the middle, then the pass wide right to Meunier, stopwatch near 10 seconds", camera: "follow the ball, slightly wider so the carry reads", engine: "mplsoccer comet lines and scatter" },
  { id: "finish", visual: "Meunier's low cross, a labelled dashed '?' for the Lukaku dummy (Wikipedia, not in the event data), Chadli's shot in slow motion with the goal-mouth cone, Japan's defenders from the freeze frame, goal flash", camera: "tight on the box, then slow-motion on the shot", engine: "mplsoccer pitch markings, scatter (freeze frame), lines (shot)" },
  { id: "cta", visual: "pull back to the full pitch with the whole chain as a trail; 11.76 seconds, 3 passes, 2 carries, 1 shot; 'first since 1966' with its source", camera: "pull-back to the full pitch", engine: "mplsoccer pitch and lines" },
];

export const INTEGRATION = {
  invocation: "`node platform/nrp/run-channel.mjs rival-lines --out <dir>` clones andrewRowlinson/mplsoccer at the pinned commit, `pip install`s that clone (plus matplotlib, pandas, scipy, pillow, numpy), recomputes every number from the pinned StatsBomb event file (`verify()`), then runs `render.py`, which draws every frame with mplsoccer's `VerticalPitch(pitch_type='statsbomb')` and pipes the frames to ffmpeg.",
  produced: "- reports/mplsoccer-install.log: install of the pinned clone and the version string.\n- reports/data-verify.json: the recomputed event times, locations, recipients, xG and goal list the picture uses.\n- reports/mplsoccer-evidence.json: frame count, axis orientation probed from the drawn pitch, count of mplsoccer scatter and comet-line calls, and the video-time to data-time anchors.\n- reports/render.log: render.py output.",
  scenes: "All six. The pitch, its markings, the ball, the players, the carry and pass trails and the shot freeze-frame are mplsoccer draw, scatter and lines calls on every frame. The camera, the HUD (scorebug, stopwatch, timeline, captions) are plain matplotlib around it.",
  inVideo: "contact-sheet.png is sampled from the final MP4. Each frame's pitch lines and markers are mplsoccer output; reports/mplsoccer-evidence.json counts the calls.",
  licence: "mplsoccer is MIT. StatsBomb Open Data requires crediting StatsBomb and using their logo from the StatsBomb media pack. The credit text is on screen; the logo is NOT included here and must be added before any publication. This is a stated blocker for upload. Wikipedia text is CC BY-SA; only short facts are paraphrased.",
  limits: "- StatsBomb logs events, not tracking. Between logged events the ball and the carrier are interpolated in straight lines, and the slow-motion shot is an interpolation between two logged points.\n- Players are drawn only from the moment the data places them. Japan's defenders appear once, at the shot, from the freeze frame; the other outfield players are not drawn.\n- The event data logs the first ball as a ground pass; Wikipedia calls it a long throw. The video says 'found' and draws no flight arc.\n- The Lukaku dummy is from Wikipedia and is marked as not in the event data.\n- xG 0.26 is a StatsBomb model estimate.\n- The match clock follows StatsBomb's elapsed minute, so it can differ from the broadcast clock.",
  notUsed: "explainer-video, remotion and the remotion skills (mplsoccer was the engine for this channel).",
};

export const IDENTITY = {
  palette: "near-black blue #070B10, panel #0C131B, pitch green #0F2420, Belgium red #D8382F, Japan blue #3E6FD0, ball ivory #F4F1E8, trail amber #F2B84B, model teal #7EE0C8 (config/nrp-palettes.json, key rival-lines)",
  type: "DejaVu Sans Bold for names and captions, DejaVu Sans Mono for the clock, scoreline and stopwatch; uppercase tracked labels",
  composition: "scorebug at the top, big stopwatch under it, pitch in the middle with a ball-following camera, event timeline strip and captions underneath",
  animation: "comet trails that grow with the ball, pulse rings where a player is first logged, a stopwatch that speeds and slows with the data clock, goal flash",
  camera: "wide for the corner, a push toward the Belgium goal, follow-the-ball, a tight box view, a slow-motion shot, a pull-back to the whole pitch",
  transitions: "no cuts: the camera and the data clock move; the goal-timeline panel fades over the pitch and out",
  sound: "ball strikes on each pass and shot, crowd swell into the shot, net and impact on the goal, stopwatch ticks, whooshes on camera moves, suspense bed",
  thumbnail: "the full pitch with the amber chain from the catch to the goal and a big 11.76",
  different: "the only one of the eight that is a live data-driven pitch with a stopwatch; the others are a map, a planet, a product screen, a magazine layout, a brain, a subjective sequence",
};

export const SOUND = "Palette `rival-lines` in lib/sfx.py: numpy synthesis, no samples. kick on each pass and the shot, crowd swell building into the shot, net and impact on the goal, ticks on stopwatch seconds, whoosh on each camera move, riser into the shot. Music from platform/production/music.py in the `suspense` mood with hits at scene starts. Voice is Kokoro bm_george with years as words. Mix: voice, music ducked by the voice, SFX, then loudnorm to -18 LUFS.";

export const QA_NOTES = "Pending first render review.";

export const SCORE = { parts: { "Real engine execution and evidence": 0, "Motion in every scene": 0, "Visual quality and legibility": 0, "Factual grounding and honest labelling": 0, "Sound design and mix": 0, "Deliverable completeness": 0 }, note: "Placeholder until the render has been reviewed." };
