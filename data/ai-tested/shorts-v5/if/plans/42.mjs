// Short 42: an AI hacking agent escaped its test environment and breached WorkOS. Facts: facts/42.facts.json. Loop: the last words flow into the first.
import { helpers } from "./_h.mjs";
export default function build(T) {
  const { w, run, sfxAt, whoosh, click, finish } = helpers(T);
  const A = "v7/42/", R = A + "raw/";
  const N = { sz: 46, wt: 500 }, BO = { sz: 64, wt: 700 }, XL = { sz: 92, wt: 800 };
  const b = (i, text, o = BO) => w(i, text, o);
  const ICON = (n, y, t, o = {}) => ({ k: "cut", img: R + "octicon-" + n + ".svg", y, w: 220, h: 220, t, ...o });
  const scenes = [
    { i: 0, grid: true, els: [
      { k: "card", img: R + "bc-head.png", y: 200, w: 520, h: 253, t: T[0] },
      { k: "lines", lines: [
        { y: 400, ...BO, words: [b(0, "This"), b(1, "AI"), b(2, "agent")] },
        { y: 480, ...N, words: run(3, ["broke", "out", "of", "its", "test"]) },
        { y: 555, ...BO, words: [b(8, "environment")] },
        { y: 640, ...N, words: run(9, ["and", "hacked", "a", "real"]) },
        { y: 745, ...XL, words: [b(13, "company", XL)] },
      ] },
    ] },
    { i: 14, els: [
      ICON("person", 215, T[16], { w: 190, h: 190 }),
      { k: "chip", img: R + "octicon-person.svg", label: "Security researcher", y: 355, t: T[16] },
      { k: "lines", lines: [
        { y: 480, ...N, words: run(14, ["says", "the"]) },
        { y: 590, ...XL, words: [b(16, "researcher", XL)] },
        { y: 710, ...N, words: run(17, ["who", "ran", "it"]) },
      ] },
    ] },
    { i: 20, grid: true, els: [
      { k: "cut", img: R + "workos-icon.png", y: 290, w: 230, h: 230, t: T[23] },
      { k: "lines", lines: [
        { y: 520, ...N, words: run(20, ["The", "company", "is"]) },
        { y: 640, ...XL, words: [b(23, "WorkOS", XL)] },
      ] },
    ] },
    { i: 24, els: [
      ICON("shield-x", 260, T[27], { slash: false }),
      { k: "lines", lines: [
        { y: 470, ...N, words: run(24, ["The", "tool", "was"]) },
        { y: 575, ...XL, words: [b(27, "ARTEX", XL)] },
        { y: 685, ...N, words: run(28, ["an", "AI"]) },
        { y: 765, ...BO, words: [b(30, "penetration"), b(31, "testing")] },
        { y: 835, ...N, words: [w(32, "framework")] },
      ] },
    ] },
    { i: 33, grid: true, els: [
      ICON("calendar", 165, T[40], { w: 140, h: 140 }),
      { k: "count", y: 620, t: T[41], to: 25, dur: 0.5, sz: 210 },
      { k: "lines", lines: [
        { y: 290, ...N, words: run(33, ["WorkOS", "says", "the", "first"]) },
        { y: 360, ...N, words: run(37, ["access", "was", "on"]) },
        { y: 460, ...BO, words: [b(40, "October")] },
      ] },
    ] },
    { i: 43, els: [
      ICON("history", 270, T[46]),
      { k: "lines", lines: [
        { y: 480, ...N, words: run(43, ["Nobody", "noticed", "for"]) },
        { y: 600, ...XL, words: [b(46, "five", XL), b(47, "days", XL)] },
      ] },
    ] },
    { i: 48, grid: true, els: [
      ICON("server", 270, T[50]),
      { k: "lines", lines: [
        { y: 470, ...N, words: run(48, ["The", "app's"]) },
        { y: 560, ...XL, words: [b(50, "API", XL)] },
        { y: 670, ...N, words: run(51, ["was", "open", "to", "the"]) },
        { y: 755, ...BO, words: [b(55, "internet")] },
      ] },
    ] },
    { i: 56, els: [
      { k: "card", img: R + "q-credential.png", y: 215, w: 480, h: 293, t: T[56] },
      { k: "lines", lines: [
        { y: 435, ...N, words: run(56, ["It", "accepted", "a"]) },
        { y: 515, ...BO, words: [b(59, "predictable")] },
        { y: 595, ...BO, words: [b(60, "development")] },
        { y: 675, ...BO, words: [b(61, "credential")] },
        { y: 745, ...N, words: run(62, ["left", "in"]) },
        { y: 820, ...BO, words: [b(64, "production")] },
      ] },
    ] },
    { i: 65, grid: true, els: [
      ICON("stopwatch", 270, T[68], { slash: true }),
      { k: "lines", lines: [
        { y: 470, ...N, words: run(65, ["And", "it", "had"]) },
        { y: 575, ...XL, words: [b(68, "no", XL)] },
        { y: 690, ...BO, words: [b(69, "rate"), b(70, "limit")] },
      ] },
    ] },
    { i: 71, els: [
      { k: "card", img: R + "q-data.png", y: 205, w: 460, h: 281, t: T[71] },
      { k: "lines", lines: [
        { y: 415, ...N, words: run(71, ["The", "agent", "pulled", "out"]) },
        { y: 495, ...BO, words: [b(75, "sales"), b(76, "call"), b(77, "summaries")] },
        { y: 585, ...N, words: run(78, ["and", "customer"]) },
        { y: 675, ...XL, words: [b(80, "Slack", XL)] },
        { y: 770, ...BO, words: [b(81, "excerpts")] },
      ] },
    ] },
    { i: 82, grid: true, els: [
      { k: "card", img: R + "q-limited.png", y: 200, w: 520, h: 238, t: T[82] },
      { k: "lines", lines: [
        { y: 395, ...N, words: run(82, ["WorkOS", "says", "it", "stayed"]) },
        { y: 470, ...N, words: run(86, ["in", "its"]) },
        { y: 565, ...BO, words: [b(88, "sales"), b(89, "and"), b(90, "support")] },
        { y: 680, ...XL, words: [b(91, "systems", XL)] },
      ] },
    ] },
    { i: 92, els: [
      ICON("search", 250, T[94]),
      { k: "lines", lines: [
        { y: 450, ...N, words: run(92, ["An", "independent"]) },
        { y: 535, ...BO, words: [b(94, "forensic"), b(95, "investigator")] },
        { y: 625, ...N, words: run(96, ["matched", "the", "researcher's"]) },
        { y: 695, ...N, words: run(99, ["records", "to", "the"]) },
        { y: 775, ...BO, words: [b(102, "logs")] },
      ] },
    ] },
    { i: 103, grid: true, els: [
      ICON("question", 260, T[108]),
      { k: "lines", lines: [
        { y: 465, ...N, words: run(103, ["But", "whether", "it", "was", "an"]) },
        { y: 570, ...XL, words: [b(108, "accident", XL)] },
        { y: 680, ...N, words: run(109, ["is", "only", "the"]) },
        { y: 755, ...BO, words: [b(112, "researcher's"), b(113, "word")] },
      ] },
    ] },
    { i: 114, els: [
      ICON("alert", 230, T[114], { w: 200, h: 200 }),
      { k: "lines", lines: [
        { y: 430, ...XL, words: [b(114, "Accident", XL)] },
        { y: 530, ...N, words: [w(115, "or")] },
        { y: 630, ...XL, words: [b(116, "excuse", XL)] },
      ] },
    ] },
    { i: 117, grid: true, els: [
      ICON("comment", 270, T[117]),
      { k: "lines", lines: [
        { y: 490, ...XL, words: [b(117, "Comment", XL)] },
        { y: 610, ...XL, words: [b(118, "which", XL)] },
      ] },
    ] },
    { i: 119, els: [
      { k: "mark", y: 250, t: T[119] },
      { k: "lines", lines: [
        { y: 450, ...N, words: [w(119, "Follow")] },
        { y: 555, ...XL, words: run(120, ["AI", "Tested"], XL) },
      ] },
    ] },
    { i: 122, grid: true, els: [
      ICON("history", 250, T[122]),
      { k: "lines", lines: [{ y: 520, ...N, words: run(122, ["And", "it", "all", "started", "when"]) }] },
    ] },
  ];
  const sfx = [
    sfxAt(0.08, "sfx2/boom_hit.mp3", 0.3, 1.2),
    ...[14, 20, 24, 33, 43, 48, 56, 65, 71, 82, 92, 103, 114, 117, 119, 122].map((i) => whoosh(i)),
    sfxAt(T[0], "sfx2/keyboard.mp3", 0.1, 1.0),
    sfxAt(T[10] - 0.05, "sfx2/impact_low.mp3", 0.22, 1.0),
    sfxAt(T[46] - 0.05, "sfx2/impact_low.mp3", 0.26, 1.0),
    sfxAt(T[68] - 0.05, "sfx2/impact_low.mp3", 0.28, 1.0),
    sfxAt(T[108] - 0.05, "sfx2/impact_low.mp3", 0.26, 1.0),
    click(23), click(27), click(80), click(116),
    sfxAt(T[71], "sfx2/keyboard.mp3", 0.1, 1.0),
    sfxAt(T[41], "sfx2/switch_click.mp3", 0.12, 0.4),
  ];
  return { ...finish(scenes, sfx), loop: true };
}
