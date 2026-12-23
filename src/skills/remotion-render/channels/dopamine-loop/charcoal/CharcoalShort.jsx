// Dopamine Loop, charcoal identity, as a Remotion composition: each frame is drawn on a <canvas> by the shared frame module (frame.js),
// the same code the production frame renderer (platform/channels/dopamine-loop/charcoal/render-frames.mjs) runs in Node. Use this for
// Studio previews; production renders go through the Node path because headless Chrome drew these frames far too slowly (see there).
import React, { useEffect, useMemo, useRef } from "react";
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame } from "remotion";
import { FONT_FACES } from "../../../fonts-loader.js";
import { drawFrame, W, H } from "./frame.js";
import { STAGINGS } from "./stagings.js";

const mk = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
let fontsReady = null;
const loadFonts = () => fontsReady || (fontsReady = Promise.all(['700 100px "Playfair Display"', 'italic 400 60px "Playfair Display"', '700 30px "Cormorant Garamond"', '400 40px "Noto Serif"', '700 40px "Noto Serif"', '600 25px "JetBrains Mono"', '400 24px "JetBrains Mono"'].map((f) => document.fonts.load(f))).catch(() => null));

export function DopamineCharcoalShort({ scenes, captions, staging, storyScenes }) {
  const frame = useCurrentFrame(), ref = useRef(null);
  const handle = useMemo(() => delayRender(`charcoal ${frame}`), [frame]);
  const specs = useMemo(() => STAGINGS[staging]({ scenes: storyScenes }), [staging, storyScenes]);
  useEffect(() => {
    let live = true;
    loadFonts().then(() => {
      if (!live) return;
      const ctx = ref.current.getContext("2d");
      if (!scenes.length) { ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, H); }
      else drawFrame(ctx, { scenes, captions, specs, frame, env: { createCanvas: mk, Path2D: window.Path2D } });
      continueRender(handle);
    });
    return () => { live = false; };
  }, [frame]);
  return (<AbsoluteFill style={{ background: "#000" }}><style>{FONT_FACES}</style><canvas ref={ref} width={W} height={H} style={{ position: "absolute", left: 0, top: 0, width: W, height: H }} /></AbsoluteFill>);
}

export const charcoalCompositions = [{ id: "DopamineCharcoalShort", component: DopamineCharcoalShort, durationInFrames: 870, fps: 30, width: W, height: H, defaultProps: { durationInFrames: 870, scenes: [], captions: [], staging: "quiet-room", storyScenes: [] } }];
