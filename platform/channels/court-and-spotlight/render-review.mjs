// Review evidence for a rendered Last Clause Short, made on the runner: consecutive-frame sheets at 6 fps over the whole video, a 30 fps sheet around every
// transition, and single full-size frames on chosen cue frames. Then the MP4 itself is committed to a renders branch, because the Actions artifact cannot be
// downloaded from every reviewing machine. Nothing here uploads anywhere outside this repository.
import { execFileSync, spawnSync } from "node:child_process";
import { copyFileSync, cpSync, existsSync, mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const ff = (args) => execFileSync("ffmpeg", ["-y", "-v", "error", ...args]);

export function reviewFrames({ video, timeline, outDir, cueFrames = {} }) {
  const dir = join(outDir, "review"); mkdirSync(dir, { recursive: true });
  // 6 fps, 18 frames per sheet (3 seconds a sheet), small enough to publish
  ff(["-i", video, "-vf", "fps=6,scale=240:-1,tile=6x3:padding=4:color=0x222222", "-q:v", "4", join(dir, "playback-6fps-%02d.jpg")]);
  // every frame from 8 before to 8 after each scene boundary
  timeline.scenes.slice(1).forEach((s, i) => {
    const t0 = Math.max(0, s.start_s - 8 / 30);
    ff(["-ss", t0.toFixed(3), "-i", video, "-vf", "trim=end_frame=16,scale=240:-1,tile=8x2:padding=4:color=0x222222", "-frames:v", "1", "-update", "1", "-q:v", "4", join(dir, `transition-${i + 1}-${i + 2}.jpg`)]);
  });
  for (const [name, frame] of Object.entries(cueFrames)) ff(["-ss", (frame / 30).toFixed(3), "-i", video, "-frames:v", "1", "-update", "1", "-q:v", "3", "-vf", "scale=540:-1", join(dir, `cue-${name}.jpg`)]);
  ff(["-ss", "0", "-i", video, "-frames:v", "1", "-update", "1", "-q:v", "2", join(dir, "frame-one.jpg")]);
  return dir;
}

/** Commits the MP4 (and its review folder) to `branch` under `path`. Uses the checkout's own credentials; returns the commit or an error string. */
export function publishRender({ video, branch, path, extra = [] }) {
  const g = (cwd, args) => spawnSync("git", ["-C", cwd, ...args], { encoding: "utf8" });
  const repo = process.env.GITHUB_WORKSPACE;
  if (!repo || !process.env.GITHUB_ACTIONS) return { skipped: "not on Actions" };
  const wt = mkdtempSync(join(tmpdir(), "renders-"));
  const has = g(repo, ["ls-remote", "--exit-code", "--heads", "origin", branch]).status === 0;
  if (has) { g(repo, ["fetch", "--depth=1", "origin", `+refs/heads/${branch}:refs/remotes/origin/${branch}`]); g(repo, ["worktree", "add", "-f", wt, `origin/${branch}`]); }
  else { g(repo, ["worktree", "add", "-f", "--detach", wt]); g(wt, ["checkout", "--orphan", branch]); g(wt, ["rm", "-rf", "--cached", "."]); spawnSync("bash", ["-c", `cd "${wt}" && find . -mindepth 1 -maxdepth 1 ! -name .git -exec rm -rf {} +`]); writeFileSync(join(wt, "README.md"), "Rendered review copies of The Last Clause Shorts. Not uploaded anywhere. Delete freely.\n"); }
  mkdirSync(join(wt, path), { recursive: true });
  copyFileSync(video, join(wt, path, "short.mp4"));
  for (const [src, name] of extra) if (existsSync(src)) cpSync(src, join(wt, path, name), { recursive: true });
  g(wt, ["add", "-A"]);
  const c = g(wt, ["-c", "user.name=github-actions", "-c", "user.email=github-actions@users.noreply.github.com", "commit", "-q", "-m", `Review render ${path}`]);
  const p = g(wt, ["push", "origin", `HEAD:refs/heads/${branch}`]);
  const sha = g(wt, ["rev-parse", "HEAD"]).stdout.trim();
  g(repo, ["worktree", "remove", "--force", wt]);
  return p.status === 0 ? { branch, path, commit: sha } : { error: String(p.stderr || c.stderr).slice(-300) };
}
