// Renders the beats of a Dopamine Loop long-form episode with the film renderer, several beats at a time (one Node process each).
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, renameSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const HERE = dirname(fileURLToPath(import.meta.url));
export async function renderFilmBeats({ ep, slug, beats, OUT, BDIR, STILLS, FPS, log, dur }) {
  const JOBS = join(OUT, "film-jobs"); mkdirSync(JOBS, { recursive: true });
  const conc = Number(process.env.FILM_CONC || process.env.CONC || 4);
  // continuous frame phase across the episode so blinks and line boil don't restart at every cut
  let acc = 0; const base = {}; for (const b of ep.beats) { base[b.id] = Math.round(acc * FPS); acc += (b._len || b.vo.split(/\s+/).length / 2.6); }
  const queue = beats.slice(), running = new Set();
  const one = (b) => new Promise((ok) => {
    const final = join(BDIR, `${b.id}.mp4`);
    if (!STILLS && existsSync(final) && Math.abs(dur(final) - b._len) < 0.3) { console.log("beat cached", b.id); return ok(); }
    const tmp = join(BDIR, `${b.id}.tmp.mp4`), jf = join(JOBS, `${b.id}.json`), t0 = Date.now();
    const job = STILLS ? { slug, beat: b.id, seconds: b._len, fps: FPS, frameBase: base[b.id], stills: b.stills || [0.2, 0.55, 0.9], stillsDir: join(OUT, "stills") } : { slug, beat: b.id, seconds: b._len, out: tmp, fps: FPS, frameBase: base[b.id] };
    writeFileSync(jf, JSON.stringify(job));
    const p = spawn("node", [join(HERE, "render-film.mjs"), jf], { stdio: "inherit" });
    p.on("close", (code) => {
      if (code === 0 && !STILLS) { renameSync(tmp, final); log.beats.push({ id: b.id, set: b.scene.set, seconds: +b._len.toFixed(2), render_s: +((Date.now() - t0) / 1000).toFixed(1), renderer: "film (Node canvas)" }); }
      if (code !== 0) log.notes.push(`film beat ${b.id} failed (exit ${code})`);
      ok();
    });
  });
  await new Promise((done) => {
    const next = () => { while (running.size < conc && queue.length) { const b = queue.shift(); const pr = one(b).then(() => { running.delete(pr); next(); }); running.add(pr); } if (!running.size && !queue.length) done(); };
    next();
  });
}
