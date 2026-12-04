// The Last Clause motion kit: easing, keyframes, a shared-world camera with parallax layers, word-time lookup and in-composition transitions.
// Everything animates from the frame number (useCurrentFrame / interpolate); no CSS transitions. Colours are never defined here: they arrive as the `t` prop.
import React, { createContext, useContext } from "react";
import { Easing, interpolate } from "remotion";

export const E = {
  out: Easing.bezier(0.16, 1, 0.3, 1),
  inOut: Easing.bezier(0.65, 0, 0.35, 1),
  soft: Easing.bezier(0.45, 0, 0.2, 1),
  in: Easing.bezier(0.5, 0, 0.75, 0),
  back: Easing.bezier(0.34, 1.56, 0.64, 1),
  lin: (x) => x,
};
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };
export const prog = (f, a, b, ease = E.inOut) => (b <= a ? (f >= b ? 1 : 0) : interpolate(f, [a, b], [0, 1], { ...clamp, easing: ease }));
export const mix = (a, b, p) => a + (b - a) * p;

/** Keyframes: [[frame, value], [frame, value, ease]...]. The ease belongs to the segment that ENDS at that key. */
export function kf(f, keys) {
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    if (f <= keys[i][0]) { const [f0, v0] = keys[i - 1], [f1, v1, ease = E.inOut] = keys[i]; return mix(v0, v1, prog(f, f0, f1, ease)); }
  }
  return keys[keys.length - 1][1];
}

/** Camera state that puts world point T at the centre of a W x H frame at zoom z. Interpolate x, y and z separately. */
export const aim = (T, z, W, H) => ({ x: z * (T.x - W / 2), y: z * (T.y - H / 2), z });
export const camAt = (f, keys, W, H) => ({
  x: kf(f, keys.map(([k, c, e]) => [k, c.x, e])), y: kf(f, keys.map(([k, c, e]) => [k, c.y, e])), z: kf(f, keys.map(([k, c, e]) => [k, c.z, e])), W, H,
});

const CamCtx = createContext({ x: 0, y: 0, z: 1, W: 1920, H: 1080 });
export const Stage = ({ cam, children }) => <CamCtx.Provider value={cam}><div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>{children}</div></CamCtx.Provider>;
/** A full-frame layer that follows the camera by coefficient p (0 = fixed to the screen, 1 = fixed to the world, above 1 = nearer than the world). */
export const Layer = ({ p = 1, children, style }) => {
  const c = useContext(CamCtx), z = 1 + (c.z - 1) * p;
  return <div style={{ position: "absolute", inset: 0, transform: `translate(${-c.x * p}px, ${-c.y * p}px) scale(${z})`, transformOrigin: `${c.W / 2}px ${c.H / 2}px`, ...style }}>{children}</div>;
};

export { norm, flatWords, findWord } from "./cues.mjs";

/**
 * Draws one scene together with the transition that brings it in and the one that takes it out. The incoming scene's first `L` frames and the outgoing
 * scene's last `L` frames cover the same window, so the two move as one designed transition.
 * kinds: whip (both slide, with motion blur), iris (incoming grows from a circle at `iris`, outgoing dims), cut (none).
 */
export function Trans({ f, dur, L, inKind = "cut", outKind = "cut", iris = { x: 960, y: 540 }, W, H, children }) {
  let tx = 0, blur = 0, clip, dim = 0, sc = 1;
  const inP = inKind === "cut" ? 1 : prog(f, 0, L, E.inOut), outP = outKind === "cut" ? 0 : prog(f, dur - L, dur, E.inOut);
  if (inKind === "whip" && inP < 1) { tx += (1 - inP) * W; blur = Math.max(blur, 30 * Math.sin(Math.PI * inP)); }
  if (outKind === "whip" && outP > 0) { tx -= outP * W; blur = Math.max(blur, 30 * Math.sin(Math.PI * outP)); }
  if (inKind === "iris" && inP < 1) clip = `circle(${mix(22, Math.hypot(W, H), inP)}px at ${iris.x}px ${iris.y}px)`;
  if (outKind === "iris" && outP > 0) { dim = 0.55 * outP; sc = 1 - 0.05 * outP; }
  return (
    <div style={{ position: "absolute", inset: 0, transform: `translateX(${tx}px) scale(${sc})`, clipPath: clip, filter: blur > 0.5 || dim ? `blur(${blur}px) brightness(${1 - dim})` : undefined, willChange: "transform" }}>{children}</div>
  );
}
