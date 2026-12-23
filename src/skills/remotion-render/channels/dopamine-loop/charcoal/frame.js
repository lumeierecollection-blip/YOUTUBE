// One finished frame of a charcoal Short: the scene at this moment (with the iris hand-over between scenes), the channel mark and the
// captions. Shared by the Remotion composition (CharcoalShort.jsx) and the Node frame renderer (render-frames.mjs), so both draw the same.
import { handLine, CHALK } from "./engine.js";
import { renderScene, track, ease, wrapText } from "./stage.js";

export const W = 1080, H = 1920, IRIS = 10;

export function drawFrame(ctx, { scenes, captions, specs, frame, env }) {
  const i = Math.max(0, scenes.findIndex((s) => frame >= s.from && frame < s.to));
  const s = scenes[i], dur = s.to - s.from, spec = { durationFrames: dur, ...specs[i] }, t = (frame - s.from) / dur;
  if (i > 0 && frame - s.from < IRIS) {
    // the previous scene holds while the new one opens out of its own light
    const p = scenes[i - 1], prev = env.createCanvas(W, H), cur = env.createCanvas(W, H);
    renderScene(prev.getContext("2d"), { durationFrames: p.to - p.from, ...specs[i - 1] }, 1, frame, env);
    renderScene(cur.getContext("2d"), spec, t, frame, env);
    const u = ease((frame - s.from + 1) / IRIS), c = track(spec.light.pos, 0), r = 40 + u * 1500;
    ctx.drawImage(prev, 0, 0);
    ctx.save(); ctx.beginPath(); ctx.arc(c[0], c[1], r, 0, Math.PI * 2); ctx.clip(); ctx.drawImage(cur, 0, 0); ctx.restore();
    const ring = []; for (let k = 0; k <= 48; k++) { const a = (k / 48) * Math.PI * 2; ring.push(c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r); }
    handLine(ctx, ring, { width: 3, alpha: 0.8 * (1 - u), passes: 3, jitter: 6, seed: 3, frame, boil: 1 });
  } else renderScene(ctx, spec, t, frame, env);
  overlay(ctx, captions, frame);
}

/** The channel mark and the spoken words, a few at a time, each word brightening as it is said. */
function overlay(ctx, captions, frame) {
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.textAlign = "center";
  ctx.font = `700 28px "Cormorant Garamond", serif`; if ("letterSpacing" in ctx) ctx.letterSpacing = "0.42em";
  ctx.fillStyle = `rgba(${CHALK.join(",")},0.55)`; ctx.fillText("DOPAMINE LOOP", W / 2 + 6, 124);
  if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";
  const cap = captions.find((c) => frame >= c.from && frame < c.to);
  if (cap) {
    const words = cap.words || [{ text: cap.text, from: cap.from }];
    ctx.font = `700 56px "Noto Serif", serif`;
    // lay the words out once, then draw each with its own brightness
    const lines = [[]]; let wline = 0; const space = ctx.measureText(" ").width;
    for (const w of words) { const ww = ctx.measureText(w.text).width; if (wline + ww > W - 160 && lines.at(-1).length) { lines.push([]); wline = 0; } lines.at(-1).push({ ...w, ww }); wline += ww + space; }
    const y0 = 1650 - (lines.length - 1) * 34;
    ctx.textAlign = "left"; ctx.shadowColor = "rgba(0,0,0,1)";
    lines.forEach((line, li) => {
      const total = line.reduce((a, w) => a + w.ww, 0) + space * (line.length - 1); let x = (W - total) / 2;
      for (const w of line) {
        const a = frame >= w.from ? 1 : 0.62;
        for (const blur of [22, 8]) { ctx.shadowBlur = blur; ctx.fillStyle = `rgba(${CHALK.join(",")},${a})`; ctx.fillText(w.text, x, y0 + li * 68); }
        x += w.ww + space;
      }
    });
  }
  ctx.restore();
}
