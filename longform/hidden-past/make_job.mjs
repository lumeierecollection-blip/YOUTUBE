// node make_job.mjs TIMING.json : writes job.json, with the effect cues taken from the same plan as the picture.
import fs from "node:fs";
const { default: plan } = await import("./plan.mjs");
const J = new URL("../../production/LF-HP-20261231/", import.meta.url);
const sfx = [];
if (process.argv[2]) {
  const T = JSON.parse(fs.readFileSync(process.argv[2]));
  const norm = (s) => s.toLowerCase().replace(/[^a-z0-9']/g, "");
  const at = (a) => {
    const m = /^(p\d\d)(?::([^+\-#]+))?(?:#(\d+))?([+-][\d.]+)?$/.exec(a), i = +m[1].slice(1) - 1, p = T.paragraphs[i];
    let t = p.start;
    if (m[2] !== undefined) t = /^\d*\.\d+$/.test(m[2]) ? p.start + +m[2] * (p.end - p.start) : T.words.filter((w) => w.paragraph === i && norm(w.text).startsWith(norm(m[2])))[(+m[3] || 1) - 1].start;
    return t + (m[4] ? +m[4] : 0);
  };
  const cues = [];
  plan.forEach((s, i) => {
    if (i) cues.push({ t: at(s.start) - .35 - .28, k: "whoosh", why: "board change to " + s.id });
    s.cam.slice(1).forEach((c) => cues.push({ t: at(c.at), k: "move", why: "camera travel on board " + s.id }));
    s.els.forEach((e) => {
      if (e.at === undefined) return;
      const k = e.sfx || { img: "paper", stamp: "stamp", circle: "pencil", arrow: "pencil", line: "pencil", hl: "marker", chip: "click", bar: "rise" }[e.type] || (e.anim === "type" ? "type" : null);
      if (k && k !== "none") cues.push({ t: at(e.at), k, why: `${e.type} ${e.k || e.kind || (e.text || "").replace(/\s+/g, " ").slice(0, 40)} on board ${s.id}` });
    });
  });
  const gain = { whoosh: -5, move: -16, paper: -11, stamp: -3, pencil: -14, marker: -14, click: -12, rise: -16, type: -13, impact: 0 };
  const last = {};
  for (const c of cues.sort((a, b) => a.t - b.t)) {
    if (c.t - (last[c.k] ?? -9) < .15) continue;
    last[c.k] = c.t;
    sfx.push({ at: Math.max(0, +c.t.toFixed(3)), file: c.k === "impact" ? "repo:platform/longform/v2/audio/sfx/SFX_IMPACT.mp3" : `build/sfx/${c.k}.wav`, gain_db: gain[c.k], why: c.why });
  }
}
const job = {
  id: "lf-hidden-past", channel: "hidden-past", fps: 30, width: 1920, height: 1080, chunk_frames: 1500, lead_s: 0.45, tail_s: 5,
  narration: "narration.txt",
  voice: { name: "Sadaltager", style: "Read this as a calm, intelligent documentary narrator, warm and curious, measured pace:", gap_s: 0.7, chapter_gap_s: 1.5 },
  engine: { type: "html", page: "scene/index.html", workers: 2 },
  prepare: "python longform/hidden-past/prepare.py",
  hash_paths: ["repo:longform/hidden-past"],
  audio: { target_lufs: -16.8, bed_db_under_voice: 9, duck_db: 3,
    music: [{ file: "build/bed.wav", from: "start", to: "end", credit: "Kevin MacLeod, 'On the Passing of Time' and 'Winter Reflections', CC BY 3.0, via Wikimedia Commons" }], sfx },
  thumbnail: { page: "thumb.html" },
};
fs.writeFileSync(new URL("job.json", J), JSON.stringify(job, null, 1));
console.log("sfx cues", sfx.length);
