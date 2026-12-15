/**
 * Sound effects placed on named frames, over the voice-and-music mix. Every effect must come from a file whose licence is recorded in SFX_LICENCE
 * below (the CC0 files in src/skills/remotion-render/public/sfx); an unknown file stops the render, so no unlicensed sound can reach a video.
 * What this does not do: it does not judge whether an effect sounds right. It places each one at the stated time and records where.
 */
import { spawnSync } from "node:child_process";
import { existsSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const SFX_DIR = join(dirname(fileURLToPath(import.meta.url)), "../../src/skills/remotion-render/public/sfx");
const CC0 = "CC0 1.0";
const KENNEY_UI = { licence: CC0, author: "Kenney, Interface Sounds 1.0", proof: "public/sfx/interface-kenney/LICENSE.txt" };
const SFX_LICENCE = {
  "impact.mp3": { licence: CC0, author: "Kenney, Impact Sounds 1.0 (impactSoft_heavy_000, trimmed)", proof: "public/sfx/CREDITS.md" },
  "whoosh.mp3": { licence: CC0, author: "Swishes Sound Pack (swish-9)", proof: "public/sfx/CREDITS.md" },
  "pop.mp3": { licence: CC0, author: "Kenney, Interface Sounds (drop_001)", proof: "public/sfx/CREDITS.md" },
  "lx-whoosh.mp3": { licence: "lumina-sfx library licence: royalty-free in videos, no credit required (github.com/LuminaBench/lumina-sfx LICENSE)", author: "LuminaBench lumina-sfx (low-pass-page-wipe)", proof: "public/sfx/CREDITS.md" },
  "lx-reveal.mp3": { licence: "lumina-sfx library licence: royalty-free in videos, no credit required (github.com/LuminaBench/lumina-sfx LICENSE)", author: "LuminaBench lumina-sfx (clean-title-reveal-with-soft-hit)", proof: "public/sfx/CREDITS.md" },
  "lx-swipe.mp3": { licence: "lumina-sfx library licence: royalty-free in videos, no credit required (github.com/LuminaBench/lumina-sfx LICENSE)", author: "LuminaBench lumina-sfx (silk-swipe-left)", proof: "public/sfx/CREDITS.md" },
  "lx-whip.mp3": { licence: "lumina-sfx library licence: royalty-free in videos, no credit required (github.com/LuminaBench/lumina-sfx LICENSE)", author: "LuminaBench lumina-sfx (silk-whip-cut)", proof: "public/sfx/CREDITS.md" },
  "lx-hit.mp3": { licence: "lumina-sfx library licence: royalty-free in videos, no credit required (github.com/LuminaBench/lumina-sfx LICENSE)", author: "LuminaBench lumina-sfx (energy-shield-block)", proof: "public/sfx/CREDITS.md" },
  "lx-pop.mp3": { licence: "lumina-sfx library licence: royalty-free in videos, no credit required (github.com/LuminaBench/lumina-sfx LICENSE)", author: "LuminaBench lumina-sfx (camera-shutter-button-press)", proof: "public/sfx/CREDITS.md" },
  "reveal.mp3": { licence: CC0, author: "Kenney, Interface Sounds (confirmation_002)", proof: "public/sfx/CREDITS.md" },
  "number-count.mp3": { licence: CC0, author: "Kenney, Interface Sounds (tick_004)", proof: "public/sfx/CREDITS.md" },
  ...Object.fromEntries(["click_001", "confirmation_001", "confirmation_002", "drop_001", "drop_003", "glass_001", "maximize_006", "select_001", "tick_001", "toggle_001"].map((n) => [`interface-kenney/${n}.wav`, KENNEY_UI])),
};

/** events: [{ t_s, file, gain, why }]. Returns { file, manifest }. */
export function mixSfx({ base, events, outDir, total }) {
  for (const e of events) {
    if (!SFX_LICENCE[e.file]) throw new Error(`sound effect "${e.file}" has no recorded licence`);
    if (!existsSync(join(SFX_DIR, e.file))) throw new Error(`sound effect file missing: ${e.file}`);
    if (!(e.t_s >= 0 && e.t_s < total)) throw new Error(`sound effect "${e.file}" at ${e.t_s}s is outside the video (${total}s)`);
  }
  const out = join(outDir, "voice-music-sfx.mp3");
  const inputs = ["-i", base, ...events.flatMap((e) => ["-i", join(SFX_DIR, e.file)])];
  const parts = events.map((e, i) => `[${i + 1}:a]aresample=44100,aformat=channel_layouts=stereo,volume=${e.gain ?? 1},adelay=${Math.round(e.t_s * 1000)}|${Math.round(e.t_s * 1000)}[x${i}]`);
  const mixIn = ["[0:a]", ...events.map((_, i) => `[x${i}]`)].join("");
  const graph = `${parts.join(";")};${mixIn}amix=inputs=${events.length + 1}:duration=first:normalize=0,alimiter=limit=0.95[out]`;
  const r = spawnSync("ffmpeg", ["-y", "-v", "error", ...inputs, "-filter_complex", graph, "-map", "[out]", "-t", total.toFixed(3), "-ar", "44100", "-b:a", "192k", out], { encoding: "utf8" });
  if (r.status !== 0) throw new Error(`sfx mix failed: ${String(r.stderr).split("\n").slice(-4).join(" ").slice(0, 400)}`);
  const manifest = { file: "voice-music-sfx.mp3", base: "voice-and-music.mp3", count: events.length, events: events.map((e) => ({ ...e, t_s: Number(e.t_s.toFixed(3)), ...SFX_LICENCE[e.file] })) };
  writeFileSync(join(outDir, "sfx-manifest.json"), JSON.stringify(manifest, null, 2));
  return { file: out, manifest };
}
