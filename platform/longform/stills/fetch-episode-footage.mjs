#!/usr/bin/env node
/**
 * Brings an episode's externally-held match clips into the working tree for a stills run: node platform/longform/stills/fetch-episode-footage.mjs <episode-slug>
 * Source: footage-source.json (commit + directory + expected file names). The files are checked out of that commit at run time and un-staged; nothing is added, committed or pushed.
 * An episode with no entry needs nothing and exits 0. A listed file that is missing after the checkout is an error: a stills run would otherwise 404 on it mid-render.
 */
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
export const SOURCES = JSON.parse(readFileSync(join(here, "footage-source.json"), "utf8"));
export const sourceFor = (slug) => (slug && slug[0] !== "_" ? SOURCES[slug] || null : null);

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const slug = process.argv[2], src = sourceFor(slug);
  if (!src) { console.log(`no external footage listed for "${slug || ""}"`); process.exit(0); }
  if (src.youtube) {
    // Run-time fetch of an owner-chosen broadcast highlight, cut to short clips used transformatively (under data, charts and commentary). Nothing is committed or pushed.
    const { id, clips } = src.youtube, tmp = join(process.env.RUNNER_TEMP || "/tmp", `yt-${id}.mp4`), dir = src.dir || "src/skills/remotion-render/public/lf2/footage";
    mkdirSync(dir, { recursive: true });
    const dl = spawnSync("python3", ["-m", "yt_dlp", "-f", "bv*[height<=720][ext=mp4]/b[height<=720]", "-o", tmp, `https://www.youtube.com/watch?v=${id}`], { stdio: "inherit" });
    if (dl.status !== 0 || !existsSync(tmp)) {
      // YouTube refuses datacentre IPs ("Sign in to confirm you're not a bot"). No cookies or client tricks are used to get round that. The render proceeds WITHOUT the cut-ins and says so; the episode must then not be described as having match footage.
      console.log(`::warning::yt-dlp could not fetch ${id}; rendering WITHOUT the ${clips.length} match cut-ins (cutaways whose file is missing are dropped by render-episode)`);
      process.exit(0);
    }
    for (const c of clips) {
      const r = spawnSync("ffmpeg", ["-nostdin", "-v", "error", "-y", "-ss", String(c.ss), "-t", String(c.dur), "-i", tmp, "-an", "-vf", "scale=1280:720,fps=30", "-c:v", "libx264", "-crf", "27", "-preset", "veryfast", "-pix_fmt", "yuv420p", join(dir, `${c.name}.mp4`)], { stdio: "inherit" });
      if (r.status !== 0) { console.error(`ffmpeg failed on ${c.name}`); process.exit(1); }
    }
    console.log(`${clips.length} clips cut from ${id} into ${dir} (run time only; not staged, not committed)`);
    process.exit(0);
  }
  const git = (...a) => { const r = spawnSync("git", a, { stdio: "inherit" }); if (r.status !== 0) { console.error(`git ${a.join(" ")} failed`); process.exit(r.status || 1); } };
  git("fetch", "--depth=1", "origin", src.commit);
  git("checkout", "FETCH_HEAD", "--", src.dir);
  git("reset", "-q", "HEAD", "--", src.dir);
  const missing = src.files.filter((f) => !existsSync(join(src.dir, f)));
  if (missing.length) { console.error(`missing after checkout of ${src.commit}: ${missing.join(", ")}`); process.exit(1); }
  console.log(`${src.files.length} clips for ${slug} in ${src.dir} (from ${src.commit.slice(0, 8)}; not staged, not committed)`);
}
