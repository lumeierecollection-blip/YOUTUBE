// A virtual camera over a large 2D "world". Children are positioned in world pixels; the camera
// is a list of keyframes {at (0..1 of the scene) | cue (words in the narration), x, y, zoom, rot}
// where x,y is the world point held at the centre of the frame.
import React from 'react';
import {AbsoluteFill, Easing, useCurrentFrame, useVideoConfig, interpolate} from 'remotion';

const ease = Easing.bezier(0.45, 0.05, 0.25, 1);

export function cameraAt(keys, frame, dur) {
  const k = keys.map((q) => ({zoom: 1, rot: 0, ...q, f: Math.round((q.at ?? 0) * dur)})).sort((a, b) => a.f - b.f);
  if (frame <= k[0].f) return k[0];
  for (let i = 0; i < k.length - 1; i++) {
    const a = k[i], b = k[i + 1];
    if (frame <= b.f) {
      const t = ease(interpolate(frame, [a.f, Math.max(b.f, a.f + 1)], [0, 1], {extrapolateRight: 'clamp'}));
      const m = (p) => a[p] + (b[p] - a[p]) * t;
      // zoom is interpolated geometrically so a push-in has a constant perceived speed
      return {x: m('x'), y: m('y'), rot: m('rot'), zoom: a.zoom * Math.pow(b.zoom / a.zoom, t)};
    }
  }
  return k[k.length - 1];
}

/** depth: 1 = on the camera plane; <1 = further back (moves less: parallax), >1 = nearer. */
export function Layer({cam, depth = 1, children}) {
  const {width, height} = useVideoConfig();
  const x = width / 2 + (cam.x - width / 2) * depth;
  const y = height / 2 + (cam.y - height / 2) * depth;
  const z = 1 + (cam.zoom - 1) * depth;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, transformOrigin: '0 0',
      transform: `translate(${width / 2}px, ${height / 2}px) rotate(${cam.rot || 0}deg) scale(${z}) translate(${-x}px, ${-y}px)`}}>
      {children}
    </div>
  );
}

export function Camera({keys, dur, background, children}) {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const cam = cameraAt(keys && keys.length ? keys : [{at: 0, x: width / 2, y: height / 2}], frame, dur);
  return (
    <AbsoluteFill style={{background, overflow: 'hidden'}}>
      {typeof children === 'function' ? children(cam) : <Layer cam={cam}>{children}</Layer>}
    </AbsoluteFill>
  );
}
