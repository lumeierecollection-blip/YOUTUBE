import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { buildProject, readTokens } from "./build-project.mjs";

const REPO_ID = "Cele-san/vox-style-animation";
const HF_VERSION = "0.10.52";

// Court & Spotlight, format chosen: VOX-style explainer. The picture is rendered by HyperFrames (npm package hyperframes, Apache-2.0)
// from a project laid out the way the pinned vox-style-animation starter lays it out; this file only builds that project and renders it.
export default {
  engines: [REPO_ID],
  mood: "editorial",
  palette: "court-and-spotlight",

  async render({ extra, timing, D, silent, sh, OUT, log }) {
    const eng = extra[REPO_ID];
    const rep = join(OUT, "reports"); mkdirSync(rep, { recursive: true });
    const proj = join(rep, "hyperframes-project");
    mkdirSync(join(proj, "compositions"), { recursive: true });

    const starter = join(eng, "skills/vox-style-animation/assets/starter");
    for (const f of ["hyperframes.json"]) cpSync(join(starter, f), join(proj, f));
    const tokens = readTokens(eng);
    const built = buildProject({ timing, D, T: tokens });
    writeFileSync(join(proj, "index.html"), built.index);
    writeFileSync(join(proj, "meta.json"), JSON.stringify(built.meta, null, 2));
    for (const [id, c] of Object.entries(built.comps)) writeFileSync(join(proj, "compositions", id + ".html"), c.html);
    log("HyperFrames project written:", JSON.stringify(built.evidence.scenes));

    const env = { ...process.env, DO_NOT_TRACK: "1", HYPERFRAMES_TELEMETRY: "off", HYPERFRAMES_NO_TELEMETRY: "1" };
    if (process.env.CHROME_PATH) env.HYPERFRAMES_BROWSER_PATH = process.env.CHROME_PATH;
    const win = process.platform === "win32";
    const run = (args, timeout) => spawnSync("npx", ["--yes", `hyperframes@${HF_VERSION}`, ...args], { cwd: proj, env, encoding: "utf8", shell: win, maxBuffer: 1 << 28, timeout });

    const ver = run(["--version"], 300000);
    writeFileSync(join(rep, "hyperframes-version.txt"), `${ver.stdout}\n${ver.stderr}\nstatus ${ver.status}\n`);
    log("hyperframes version:", (ver.stdout || "").trim().slice(-40), "status", ver.status);
    const lint = run(["lint"], 300000);
    writeFileSync(join(rep, "hyperframes-lint.log"), `${lint.stdout}\n${lint.stderr}\nstatus ${lint.status}\n`);
    log("hyperframes lint status", lint.status);

    const raw = join(rep, "hyperframes-render.mp4");
    const t0 = Date.now();
    const r = run(["render", "--output", raw, "--fps", "30", "--quality", "high"], 55 * 60 * 1000);
    writeFileSync(join(rep, "hyperframes-render.log"), `${r.stdout}\n${r.stderr}\nstatus ${r.status}\n`);
    if (r.status !== 0 || !existsSync(raw)) {
      throw new Error("hyperframes render failed (" + r.status + "): " + String((r.stderr || "") + (r.stdout || "")).slice(-1500));
    }
    const renderS = Math.round((Date.now() - t0) / 1000);
    const info = JSON.parse(sh("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=codec_name,width,height,r_frame_rate,nb_frames:format=duration", "-of", "json", raw]).stdout);
    log("hyperframes render:", JSON.stringify(info), renderS, "s");

    sh("ffmpeg", ["-y", "-v", "error", "-i", raw, "-vf", `scale=1080:1920:flags=lanczos,fps=30,tpad=stop_mode=clone:stop_duration=3,trim=duration=${D},setpts=PTS-STARTPTS`, "-an", "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-pix_fmt", "yuv420p", "-t", String(D), silent]);

    const files = readdirSync(join(proj, "compositions"));
    return {
      events: built.events.sort((a, b) => a.t - b.t),
      evidence: {
        engine: REPO_ID,
        runner: `hyperframes@${HF_VERSION} (npm, Apache-2.0), npx hyperframes render`,
        what_ran: "A HyperFrames project (index.html root plus one <template> sub-composition per scene with a paused GSAP timeline, as in the vox-style-animation starter) was rendered by `npx hyperframes render` in headless Chrome. Palette read from the engine's brand-tokens.css.",
        tokens,
        scenes: built.evidence.scenes,
        sceneTimes: built.sceneTimes,
        hyperframes_render: { ...info.streams[0], duration_s: +info.format.duration, wall_clock_s: renderS },
        project_dir: "reports/hyperframes-project",
        compositions: files,
        logs: ["reports/hyperframes-version.txt", "reports/hyperframes-lint.log", "reports/hyperframes-render.log"],
        limits: "Every illustration is drawn in HTML and CSS; no photographs, footage or logos are used, and the on-screen footer says so. The bars in the last scene show 'about the same' and carry no data.",
      },
    };
  },
};
