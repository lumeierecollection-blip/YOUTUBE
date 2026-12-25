// The visual events of the Rival Lines Short that may carry a sound, computed from the narration timeline.
// ONE source of truth (issue #29): RivalShort.tsx reads these start times and durations for the animations themselves, and the
// sound plan (channels/rival-lines/scripts/sfx-plan.mjs) places each effect from the same entry. Move an animation here and its sound
// moves with it; nothing else holds a time for it. Plain JS so both the Remotion bundle and Node import it.
//
// Each event: { id, scene, kind, t, dur, ease, anchor, box, role, priority, seq? }
//   t, dur     seconds; the animation starts at t and runs dur (the component uses exactly these)
//   ease       the easing the component uses: easeOut | easeInOut | backOut | step
//   anchor     which moment the sound locks to: "start" (first visible frame), "fastest" (peak speed of the easing),
//              "land" (the element arrives: 90% of an easeOut, first crossing of full size for backOut, end of easeInOut)
//   box        [x, y, w, h] screen region where the motion happens (for the sync report's motion check)
//   role       which sound role may play (sfx-rules.json), or null for a deliberate silence
//   seq        for staggered groups: offsets (s) of each element after t (one sound per element, treated as one event)

export const FPS = 30;
const norm = (w) => String(w).toLowerCase().replace(/[’']/g, "'").replace(/[^a-z0-9']/g, "");

export function timelineCue(tl) {
  const beat = (b) => tl.beats.find((x) => x.id === b) ?? { t0: 0, t1: 0 };
  const cue = (b, w, nth = 1, dt = 0) => {
    const bb = beat(b);
    if (!w) return bb.t0 + dt;
    const hits = tl.words.filter((x) => x.beat === b && (norm(x.w) === norm(w) || norm(x.w).startsWith(norm(w))));
    return (hits[nth - 1]?.t0 ?? bb.t0) + dt;
  };
  return { beat, cue };
}

// fraction of dur at which each anchor falls, per easing
const BACK_C = 1.6;
export function anchorOffset(ev) {
  const d = ev.dur || 0;
  if (ev.anchor === "start" || ev.ease === "step") return 0;
  if (ev.anchor === "fastest") return ev.ease === "easeInOut" ? d * 0.5 : ev.ease === "backOut" ? 0 : d * 0.12;
  // land
  if (ev.ease === "easeOut") return d * (1 - Math.cbrt(0.1)); // 90% of the travel
  if (ev.ease === "backOut") return d * (1 / (BACK_C + 1)); // first time it reaches full size
  if (ev.ease === "easeInOut") return d * 0.85;
  return d;
}
const snap = (t, fps) => Math.round(t * fps) / fps;

export function buildEvents(tl, fps = FPS) {
  const { beat, cue } = timelineCue(tl);
  const G = beat("goals").t0, B = beat("boots").t0, P = beat("peak").t0, GG = beat("giggs").t0, V = beat("verdict").t0, CL = beat("close").t0;
  const E = [
    { id: "hook.salah", scene: "hook", kind: "cutout-settle", t: 0, dur: 0.45, ease: "easeInOut", anchor: "fastest", box: [0, 240, 620, 1060], role: null, why: "on screen from frame 0, small settle under the first word: silent" },
    { id: "hook.193", scene: "hook", kind: "stat", t: cue("hook", "193", 1, -0.35), dur: 0.6, ease: "easeOut", anchor: "start", box: [500, 400, 520, 260], role: "accent", priority: 4 },
    { id: "hook.left", scene: "hook", kind: "label", t: cue("hook", "left"), dur: 0.35, ease: "backOut", anchor: "land", box: [560, 740, 480, 80], role: null, why: "ordinary label" },
    { id: "hook.band", scene: "hook", kind: "title", t: cue("hook", "best", 1, -0.1), dur: 0.4, ease: "easeOut", anchor: "land", box: [0, 1110, 1080, 150], role: "impact", priority: 5 },
    { id: "goals.regroup", scene: "goals", kind: "layout", t: G - 0.05, dur: 0.5, ease: "easeInOut", anchor: "fastest", box: [0, 300, 1080, 1000], role: "move", priority: 3, note: "Salah steps back as Giggs comes in: one layered move" },
    { id: "goals.ronaldo", scene: "goals", kind: "cutout-enter", t: cue("goals", "Ronaldo", 1, -0.25), dur: 0.5, ease: "easeInOut", anchor: "fastest", box: [560, 360, 520, 640], role: "enter", priority: 3 },
    { id: "boots.regroup", scene: "boots", kind: "layout", t: B - 0.05, dur: 0.45, ease: "easeInOut", anchor: "fastest", box: [0, 240, 1080, 1060], role: null, why: "the boot drops start straight after; one sound per moment" },
    { id: "boots.drops", scene: "boots", kind: "icons", t: cue("boots", "Four", 1, -0.1), dur: 0.3, ease: "backOut", anchor: "land", seq: [0, 0.14, 0.28, 0.42], box: [600, 380, 420, 330], role: "tick", priority: 2, note: "four Golden Boots counted in" },
    { id: "boots.rank", scene: "boots", kind: "card", t: cue("boots", "Nobody", 1, -0.1), dur: 0.4, ease: "easeOut", anchor: "land", box: [570, 770, 460, 250], role: null, why: "ordinary card; the boots carried this beat" },
    { id: "peak.regroup", scene: "peak", kind: "layout", t: P - 0.05, dur: 0.5, ease: "easeInOut", anchor: "fastest", box: [0, 300, 1080, 820], role: "move", priority: 3, note: "split screen opens and the centre line draws" },
    { id: "peak.31", scene: "peak", kind: "stat", t: cue("peak", "31", 1, -0.2), dur: 0.35, ease: "backOut", anchor: "land", box: [535, 1110, 400, 180], role: null, why: "the comparison lands on 32" },
    { id: "peak.32", scene: "peak", kind: "stat", t: cue("peak", "32", 1, -0.2), dur: 0.35, ease: "backOut", anchor: "land", box: [85, 1110, 400, 180], role: "accent", priority: 4 },
    { id: "peak.47", scene: "peak", kind: "card", t: cue("peak", "47", 1, -0.3), dur: 0.4, ease: "easeOut", anchor: "fastest", box: [40, 860, 1000, 420], role: "reveal", priority: 3 },
    { id: "peak.record", scene: "peak", kind: "conclusion", t: cue("peak", "record", 1, -0.25), dur: 0.35, ease: "backOut", anchor: "land", box: [560, 770, 470, 112], role: "impact", priority: 5 },
    { id: "giggs.regroup", scene: "giggs", kind: "layout", t: GG - 0.05, dur: 0.5, ease: "easeInOut", anchor: "fastest", box: [0, 300, 1080, 1000], role: "move", priority: 3 },
    { id: "giggs.162", scene: "giggs", kind: "stat", t: cue("giggs", "162", 1, -0.3), dur: 0.6, ease: "easeOut", anchor: "start", box: [50, 372, 560, 240], role: "accent", priority: 4 },
    { id: "giggs.bars", scene: "giggs", kind: "draw", t: cue("giggs", "most", 1, 0.1), dur: 0.65, ease: "easeOut", anchor: "start", box: [136, 714, 420, 122], role: "draw", priority: 1, note: "two assist bars draw (second starts 0.15 s later)" },
    { id: "giggs.titles", scene: "giggs", kind: "icons", t: cue("giggs", "13", 1, -0.2), dur: 0.25, ease: "backOut", anchor: "land", box: [60, 984, 400, 110], role: null, why: "13 small pips: a sound each would be noise" },
    { id: "verdict.regroup", scene: "verdict", kind: "layout", t: V - 0.1, dur: 0.5, ease: "easeInOut", anchor: "fastest", box: [0, 300, 1080, 1000], role: null, why: "the three verdict cards carry this beat, one click each" },
    { id: "verdict.giggs", scene: "verdict", kind: "card", t: cue("verdict", "Giggs", 1, -0.15), dur: 0.35, ease: "backOut", anchor: "land", box: [382, 272, 316, 112], role: "click", priority: 2 },
    { id: "verdict.ronaldo", scene: "verdict", kind: "card", t: cue("verdict", "Ronaldo", 1, -0.15), dur: 0.35, ease: "backOut", anchor: "land", box: [717, 272, 316, 112], role: "click", priority: 2 },
    { id: "verdict.salah", scene: "verdict", kind: "card", t: cue("verdict", "Salah", 1, -0.15), dur: 0.35, ease: "backOut", anchor: "land", box: [47, 272, 316, 112], role: "click", priority: 2 },
    { id: "close.band", scene: "close", kind: "title", t: CL - 0.05, dur: 0.4, ease: "easeOut", anchor: "land", box: [0, 1090, 1080, 190], role: "riser", priority: 5, note: "the riser's peak lands as the question band arrives" },
  ];
  for (const e of E) {
    e.t = +e.t.toFixed(3);
    const offs = e.seq || [0];
    e.anchors = offs.map((o) => +snap(e.t + o + anchorOffset(e), fps).toFixed(4));
    e.anchor_frames = e.anchors.map((a) => Math.round(a * fps));
    e.end = +(e.t + (e.seq ? e.seq[e.seq.length - 1] : 0) + e.dur).toFixed(3);
  }
  return E;
}

export function eventMap(tl, fps = FPS) {
  const list = buildEvents(tl, fps);
  const byId = Object.fromEntries(list.map((e) => [e.id, e]));
  const get = (id) => { const e = byId[id]; if (!e) throw new Error(`no event ${id}`); return e; };
  return { list, get, t: (id) => get(id).t, dur: (id) => get(id).dur };
}
