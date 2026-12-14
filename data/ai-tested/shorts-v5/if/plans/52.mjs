// Short 52: magpie (github.com/yetone/magpie), an open-source app that pools every AI plan you pay for so any coding agent can use it.
// Topic chosen from the reference channel, not our own testing lane: InsiderForce's Shorts are single free/open tools and repos
// ("Free GitHub Repo That Could End Your AI API Bill Forever", "Cursor, Codex, and Claude Code Have a Price Tag - This Free Platform...";
// docs/channel-studies/REFERENCE-TOPICS-2026-12-14.md on claude/remaster-2026-12). Facts: facts/52.facts.json, all from the repo's
// own README and the GitHub API record fetched 2026-12-14 (data/ai-tested/tests/raw/magpie-*). Every scene has its own real visual:
// the product's own screenshots and diagram from its README, and cards drawn by tests/make-cards-52.py from the fetched data.
import { helpers } from "./_h.mjs";
export default function build(T) {
  const { w, run, sfxAt, whoosh, click, finish } = helpers(T);
  const R = "v7/52/raw/";
  const N = { sz: 42, wt: 500 }, BO = { sz: 60, wt: 700 }, XL = { sz: 86, wt: 800 };
  const b = (i, text, o = BO) => w(i, text, o);
  const scenes = [
    { i: 0, grid: true, els: [
      { k: "lines", lines: [
        { y: 70, ...XL, words: run(0, ["Claude", "Code"], XL) },
        { y: 165, ...N, words: run(2, ["on", "your", "ChatGPT", "plan."]) },
      ] },
      { k: "card", img: R + "panel-light.png", y: 470, w: 400, h: 427, t: T[0] },
      { k: "lines", lines: [{ y: 790, ...BO, words: run(6, ["Codex", "on", "your"]) }, { y: 865, ...BO, words: run(9, ["Claude", "plan."]) }] },
    ] },
    { i: 11, els: [
      { k: "card", img: R + "icon-256.png", y: 200, w: 170, h: 170, t: T[11] },
      { k: "lines", lines: [
        { y: 360, ...N, words: run(11, ["It's", "called"]) },
        { y: 450, ...XL, words: [b(13, "magpie", XL)] },
      ] },
      { k: "card", img: R + "repo-card.png", y: 680, w: 500, h: 216, t: T[16] },
    ] },
    { i: 24, grid: true, els: [
      { k: "lines", lines: [
        { y: 80, ...N, words: run(24, ["Every", "plan", "you", "pay", "for"]) },
        { y: 160, ...BO, words: run(29, ["goes", "into", "one", "pool"]) },
      ] },
      { k: "card", img: R + "agents-crop.png", y: 440, w: 500, h: 302, t: T[29] },
      { k: "lines", lines: [
        { y: 720, ...BO, words: run(33, ["and", "every", "agent"]) },
        { y: 800, ...N, words: run(36, ["can", "use", "all", "of", "them."]) },
      ] },
    ] },
    { i: 41, els: [
      { k: "lines", lines: [{ y: 120, ...N, words: run(41, ["When", "one", "plan", "runs", "out,"]) }] },
      { k: "card", img: R + "architecture.svg", y: 420, w: 600, h: 221, t: T[41] },
      { k: "lines", lines: [{ y: 690, ...BO, words: run(46, ["the", "next", "one"]) }, { y: 770, ...BO, words: run(49, ["takes", "over."]) }] },
    ] },
    { i: 51, grid: true, els: [
      { k: "lines", lines: [
        { y: 70, ...N, words: run(51, ["It", "works", "with", "over", "a"]) },
        { y: 150, ...BO, words: run(56, ["hundred", "agents."]) },
      ] },
      { k: "card", img: R + "agents-chips.png", y: 520, w: 540, h: 516, t: T[56] },
    ] },
    { i: 58, els: [
      { k: "lines", lines: [
        { y: 90, ...N, words: run(58, ["And", "once", "you", "switch", "it", "on,"]) },
        { y: 170, ...BO, words: run(64, ["it", "hides", "your", "keys"]) },
      ] },
      { k: "card", img: R + "privacy-quote.png", y: 430, w: 540, h: 235, t: T[64] },
      { k: "lines", lines: [
        { y: 700, ...N, words: run(68, ["and", "passwords", "before", "a"]) },
        { y: 770, ...N, words: run(72, ["prompt", "leaves", "your", "computer."]) },
      ] },
    ] },
    { i: 76, grid: true, els: [
      { k: "card", img: R + "icon-256.png", y: 330, w: 240, h: 240, t: T[76] },
      { k: "lines", lines: [
        { y: 600, ...BO, words: run(76, ["Which", "plan", "would", "you"]) },
        { y: 690, ...XL, words: run(80, ["pool", "first?"], XL) },
      ] },
    ] },
    { i: 82, grid: true, els: [
      { k: "mark", y: 280, t: T[82] },
      { k: "lines", lines: [
        { y: 480, ...N, words: [w(82, "Follow")] },
        { y: 580, ...XL, words: run(83, ["AI", "Tested"], XL) },
      ] },
    ] },
  ];
  const sfx = [
    sfxAt(0.08, "sfx2/boom_hit.mp3", 0.3, 1.2),
    ...[11, 24, 41, 51, 58, 76, 82].map((i) => whoosh(i)),
    click(16), click(56), click(64),
    sfxAt(T[13] - 0.05, "sfx2/chime.mp3", 0.12, 1.0),
  ];
  return { ...finish(scenes, sfx), loop: false };
}
