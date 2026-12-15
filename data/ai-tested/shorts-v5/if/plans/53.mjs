// Short 53: HyperFrames (github.com/heygen-com/hyperframes), HeyGen's free, open-source framework that renders HTML to MP4 for coding agents.
// Topic chosen from the reference channel: InsiderForce's Shorts are single free tools for Claude Code ("Your Claude Code Agent Can Now Control
// Every App on Your Computer for Free", "3 Free Claude Code Plugins That..."; REFERENCE-TOPICS-2026-12-14.md on claude/remaster-2026-12).
// Script order follows DIAGNOSIS-2026-12-15.md: the second fact (it's free, 105k stars) lands by second 6, a new visual every scene.
// Facts: facts/53.facts.json, all from the repo's own README and GitHub API record fetched 2026-12-15 (data/ai-tested/tests/raw/hyperframes-*).
// Every scene has its own real visual: the project's own logo, hero still and example stills from its README, and cards drawn by
// tests/make-cards-53.py from the fetched data.
import { helpers } from "./_h.mjs";
export default function build(T) {
  const { w, run, sfxAt, whoosh, click, finish } = helpers(T);
  const R = "v7/53/raw/";
  const N = { sz: 42, wt: 500 }, BO = { sz: 60, wt: 700 }, XL = { sz: 86, wt: 800 };
  const b = (i, text, o = BO) => w(i, text, o);
  const scenes = [
    { i: 0, grid: true, els: [
      { k: "lines", lines: [
        { y: 70, ...XL, words: run(0, ["Claude", "Code"], XL) },
        { y: 165, ...N, words: run(2, ["can", "now", "edit", "your", "videos."]) },
      ] },
      { k: "card", img: R + "hero.png", y: 520, w: 600, h: 338, t: T[0] },
    ] },
    { i: 7, els: [
      { k: "lines", lines: [{ y: 200, ...N, words: run(7, ["It's", "called"]) }] },
      { k: "card", img: R + "logo-light.svg", y: 420, w: 560, h: 85, t: T[9] },
      { k: "lines", lines: [{ y: 640, ...XL, words: [b(9, "HyperFrames,", XL)] }] },
    ] },
    { i: 10, grid: true, els: [
      { k: "lines", lines: [
        { y: 80, ...BO, words: run(10, ["free", "and", "open", "source"]) },
        { y: 160, ...N, words: run(14, ["from", "HeyGen,"]) },
      ] },
      { k: "card", img: R + "repo-card.png", y: 470, w: 580, h: 250, t: T[19] },
      { k: "lines", lines: [
        { y: 700, ...N, words: run(16, ["with", "over", "a"]) },
        { y: 780, ...BO, words: run(19, ["hundred", "thousand", "stars"]) },
        { y: 860, ...N, words: run(22, ["on", "GitHub."]) },
      ] },
    ] },
    { i: 24, els: [
      { k: "lines", lines: [{ y: 100, ...BO, words: run(24, ["You", "write", "HTML,"]) }] },
      { k: "card", img: R + "explainer.png", y: 440, w: 560, h: 314, t: T[27] },
      { k: "lines", lines: [
        { y: 700, ...BO, words: run(27, ["and", "it", "renders", "an", "MP4,"]) },
        { y: 790, ...N, words: run(32, ["the", "same", "every", "time."]) },
      ] },
    ] },
    { i: 36, grid: true, els: [
      { k: "lines", lines: [{ y: 90, ...BO, words: run(36, ["Captions,", "charts,"]) }] },
      { k: "card", img: R + "captions.png", y: 330, w: 420, h: 237, t: T[36] },
      { k: "card", img: R + "newspaper.png", y: 610, w: 420, h: 236, t: T[38] },
      { k: "lines", lines: [{ y: 850, ...BO, words: run(38, ["map", "animations."]) }] },
    ] },
    { i: 40, els: [
      { k: "lines", lines: [
        { y: 100, ...BO, words: run(40, ["One", "command"]) },
        { y: 180, ...N, words: run(42, ["gives", "your", "agent", "the", "skills,"]) },
      ] },
      { k: "card", img: R + "command-card.png", y: 500, w: 600, h: 260, t: T[41] },
    ] },
    { i: 47, grid: true, els: [
      { k: "lines", lines: [{ y: 150, ...N, words: run(47, ["and", "it", "works", "with"]) }] },
      { k: "card", img: R + "agents-chips.png", y: 420, w: 580, h: 120, t: T[51] },
      { k: "lines", lines: [{ y: 620, ...BO, words: run(51, ["Codex", "and", "Cursor", "too."]) }] },
    ] },
    { i: 55, grid: true, els: [
      { k: "card", img: R + "logo-light.svg", y: 300, w: 480, h: 73, t: T[55] },
      { k: "lines", lines: [
        { y: 560, ...BO, words: run(55, ["What", "would", "you"]) },
        { y: 650, ...XL, words: run(58, ["make", "first?"], XL) },
      ] },
    ] },
    { i: 60, grid: true, els: [
      { k: "mark", y: 280, t: T[60] },
      { k: "lines", lines: [
        { y: 480, ...N, words: [w(60, "Follow")] },
        { y: 580, ...XL, words: run(61, ["AI", "Tested."], XL) },
      ] },
    ] },
  ];
  const sfx = [
    sfxAt(0.08, "sfx2/boom_hit.mp3", 0.3, 1.2),
    ...[7, 10, 24, 36, 40, 47, 55, 60].map((i) => whoosh(i)),
    click(19), click(41), click(51),
    sfxAt(T[9] - 0.05, "sfx2/chime.mp3", 0.12, 1.0),
  ];
  return { ...finish(scenes, sfx), loop: false };
}
