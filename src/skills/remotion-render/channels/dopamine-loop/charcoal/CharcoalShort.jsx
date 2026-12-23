// Dopamine Loop, charcoal identity: every frame is drawn on a <canvas> by the scratchboard stage (stage.js) from the story's staging
// (stagings.js), on the narration's own timeline. Scenes hand over with an iris that opens from the new scene's light.
import React, { useEffect, useMemo, useRef } from "react";
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame } from "remotion";
import { FONT_FACES } from "../../../fonts-loader.js";
import { handLine } from "./engine.js";
import { renderScene, track, ease } from "./stage.js";
import { STAGINGS } from "./stagings.js";

const W = 1080, H = 1920, IRIS = 10;
const mk = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
let fontsReady = null;
const loadFonts = () => fontsReady || (fontsReady = Promise.all(['700 100px "Playfair Display"', 'italic 400 60px "Playfair Display"', '700 30px "Cormorant Garamond"', '400 40px "Noto Serif"', '700 40px "Noto Serif"', '600 25px "JetBrains Mono"', '400 24px "JetBrains Mono"'].map((f) => document.fonts.load(f))).catch(() => null));

export function DopamineCharcoalShort({ durationInFrames, scenes, captions, staging, storyScenes }) {
  const frame = useCurrentFrame(), ref = useRef(null);
  const handle = useMemo(() => delayRender(`charcoal ${frame}`), [frame]);
  const specs = useMemo(() => STAGINGS[staging]({ scenes: storyScenes }), [staging, storyScenes]);
  useEffect(() => {
    let live = true;
    loadFonts().then(() => {
      if (!live) return;
      const env = { createCanvas: mk, Path2D: window.Path2D };
      const ctx = ref.current.getContext("2d");
      if (!scenes.length) { ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, H); continueRender(handle); return; }
      const i = Math.max(0, scenes.findIndex((s) => frame >= s.from && frame < s.to));
      const s = scenes[i], dur = s.to - s.from, spec = { durationFrames: dur, ...specs[i] };
      const t = (frame - s.from) / dur;
      if (i > 0 && frame - s.from < IRIS) {
        // the previous scene holds while the new one opens from its light
        const p = scenes[i - 1], prev = mk(W, H), cur = mk(W, H);
        renderScene(prev.getContext("2d"), { durationFrames: p.to - p.from, ...specs[i - 1] }, 1, frame, env);
        renderScene(cur.getContext("2d"), spec, t, frame, env);
        const u = ease((frame - s.from + 1) / IRIS), c = track(spec.light.pos, 0), r = 40 + u * 1500;
        ctx.drawImage(prev, 0, 0);
        ctx.save(); ctx.beginPath(); ctx.arc(c[0], c[1], r, 0, Math.PI * 2); ctx.clip(); ctx.drawImage(cur, 0, 0); ctx.restore();
        const ring = []; for (let k = 0; k <= 48; k++) { const a = (k / 48) * Math.PI * 2; ring.push(c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r); }
        handLine(ctx, ring, { width: 3, alpha: 0.8 * (1 - u), passes: 3, jitter: 6, seed: 3, frame, boil: 1 });
      } else renderScene(ctx, spec, t, frame, env);
      continueRender(handle);
    });
    return () => { live = false; };
  }, [frame]);
  const cap = captions.find((c) => frame >= c.from && frame < c.to);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <style>{FONT_FACES}</style>
      <canvas ref={ref} width={W} height={H} style={{ position: "absolute", left: 0, top: 0, width: W, height: H }} />
      <div style={{ position: "absolute", left: 0, top: 96, width: W, textAlign: "center", fontFamily: '"Cormorant Garamond", serif', fontWeight: 700, fontSize: 28, letterSpacing: "0.42em", color: "rgba(244,241,234,0.55)" }}>DOPAMINE LOOP</div>
      {cap && (
        <div style={{ position: "absolute", left: 70, top: 1600, width: W - 140, textAlign: "center", fontFamily: '"Noto Serif", serif', fontWeight: 700, fontSize: 56, lineHeight: 1.2, color: "rgb(244,241,234)", textShadow: "0 0 18px #000, 0 0 6px #000, 0 2px 2px #000" }}>
          {(cap.words || [{ text: cap.text, from: cap.from }]).map((w, k) => <span key={k} style={{ opacity: frame >= w.from ? 1 : 0.28 }}>{w.text}{" "}</span>)}
        </div>
      )}
    </AbsoluteFill>
  );
}

export const charcoalCompositions = [{ id: "DopamineCharcoalShort", component: DopamineCharcoalShort, durationInFrames: 870, fps: 30, width: W, height: H, defaultProps: { durationInFrames: 870, scenes: [], captions: [], staging: "quiet-room", storyScenes: [] } }];
