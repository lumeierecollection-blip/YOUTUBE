export const WEIGHTS = {
  "Topic angle and promise": 10, "Hook architecture": 15, "Narrative progression": 15, "Scene pacing": 10, "Visual sequence and assets": 15,
  "Evidence placement": 10, "Motion and composition": 5, "Audio and transitions": 5, "Payoff and ending": 5, "Packaging": 10,
};

// scores: ten [score, why] pairs in the order of WEIGHTS. Scores are of the design as specified in this package, before any preview has been checked.
export function similarity(scores, note) {
  const keys = Object.keys(WEIGHTS);
  const out = {};
  keys.forEach((k, i) => {
    if (scores[i][0] > WEIGHTS[k]) throw new Error(`${k}: ${scores[i][0]} exceeds weight ${WEIGHTS[k]}`);
    out[k] = scores[i];
  });
  return { weights: WEIGHTS, scores: out, note };
}

export const SB = { id: "SB", title: "StatsBomb Open Data (events, lineups, 360 freeze-frames)", url: "https://github.com/statsbomb/open-data", status: "fetched and cached under data/longform/rival/; free for public use with attribution to StatsBomb", use: "every count, minute, xG value and position" };

export const FOOT_NOTE = "Footage status for every Rival Lines clip: only Class A clips (open licence read from the source, credited on screen) may appear in an upload-ready video. Class B clips (broadcaster highlights on YouTube) are fetched only on the owner PC into a gitignored folder and used only in local design previews; they are never committed, never in an artifact and never in an upload. Class C sources are recorded as blocked and never bypassed. No key is needed: CLIP_KEY is no longer part of the plan. See data/rival-lines/footage-register.json and docs/batch-2026-12/phase-b/RL-COVERAGE.md.";
