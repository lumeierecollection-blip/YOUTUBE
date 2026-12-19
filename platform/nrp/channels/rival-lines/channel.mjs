import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const HERE = dirname(fileURLToPath(import.meta.url));
const PALETTES = resolve(HERE, "../../../../config/nrp-palettes.json");
const REPO_ID = "andrewRowlinson/mplsoccer";
const PY = process.env.PY || "python3";

export default {
  engines: [REPO_ID],
  mood: "suspense",
  palette: "rival-lines",

  async render({ extra, timing, D, silent, OUT, log, facts }) {
    const ms = extra[REPO_ID];
    const rep = join(OUT, "reports"); mkdirSync(rep, { recursive: true });
    const run = (args, o = {}) => {
      const r = spawnSync(PY, args, { encoding: "utf8", maxBuffer: 1 << 28, ...o });
      if (r.status !== 0) throw new Error(`python ${args.slice(0, 3).join(" ")} failed (${r.status}): ${String(r.stderr || r.stdout).slice(-1500)}`);
      return r;
    };
    // install the pinned clone itself, so the pitch drawn is the pinned commit's code
    const pip = run(["-m", "pip", "install", "--quiet", ms, "matplotlib", "pandas", "scipy", "pillow", "numpy"]);
    const ver = run(["-c", "import mplsoccer, sys; print(mplsoccer.__version__, mplsoccer.__file__)"]).stdout.trim();
    writeFileSync(join(rep, "mplsoccer-install.log"), (pip.stdout + pip.stderr).slice(-3000) + "\n" + ver + "\n");
    log("mplsoccer:", ver);

    const pal = JSON.parse(readFileSync(PALETTES, "utf8"))["rival-lines"];
    const factsF = join(rep, "data-verify.json"), palF = join(rep, "palette.json"), tF = join(rep, "timing.json");
    writeFileSync(palF, JSON.stringify(pal));
    const evF = join(rep, "scene-events-raw.json"), evidF = join(rep, "mplsoccer-evidence.json");
    const t0 = Date.now();
    const r = spawnSync(PY, [join(HERE, "render.py"), "--facts", factsF, "--timing", tF, "--palette", palF, "--duration", String(D), "--out", silent, "--events", evF, "--evidence", evidF], { encoding: "utf8", maxBuffer: 1 << 28 });
    writeFileSync(join(rep, "render.log"), (r.stdout || "") + (r.stderr || ""));
    if (r.status !== 0) throw new Error("render.py failed: " + String(r.stderr || r.stdout).slice(-2000));
    const ev = JSON.parse(readFileSync(evidF, "utf8"));
    const wall = Math.round((Date.now() - t0) / 1000);
    log("render.py ok", wall, "s");
    return {
      events: JSON.parse(readFileSync(evF, "utf8")),
      evidence: { engine: REPO_ID, mplsoccer_version: ver, ...ev, wall_clock_s: wall, data_verify: "reports/data-verify.json", limits: "Positions between logged events are straight-line interpolation. Only the shot freeze-frame places Japan's players." },
    };
  },
};
