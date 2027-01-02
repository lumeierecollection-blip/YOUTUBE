// Shared long-form runtime. A channel's src/entry.jsx calls registerChannel({components, Thumbnail}).
import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Composition, Sequence, registerRoot, staticFile, useCurrentFrame, interpolate, delayRender, continueRender, Easing} from 'remotion';

export * from './camera.jsx';
export * from './primitives.jsx';

function Fonts({fonts = [], assets}) {
  const [handle] = useState(() => delayRender('fonts'));
  useEffect(() => {
    Promise.all(fonts.map(async (f) => {
      const a = assets[f.asset];
      if (!a) throw new Error(`font asset missing: ${f.asset}`);
      const face = new FontFace(f.family, `url(${staticFile(a.file)})`, {weight: f.weight || '400', style: f.style || 'normal'});
      document.fonts.add(await face.load());
    })).then(() => continueRender(handle));
  }, []);
  return null;
}

function Enter({type, frames, children}) {
  const f = useCurrentFrame();
  const t = interpolate(f, [0, frames || 1], [0, 1], {extrapolateRight: 'clamp', easing: Easing.bezier(0.5, 0, 0.2, 1)});
  let style = {};
  if (frames && type === 'fade') style = {opacity: t};
  if (frames && type === 'push-left') style = {transform: `translateX(${(1 - t) * 100}%)`};
  if (frames && type === 'push-up') style = {transform: `translateY(${(1 - t) * 100}%)`};
  if (frames && type === 'wipe') style = {clipPath: `inset(0 ${(1 - t) * 100}% 0 0)`};
  if (frames && type === 'iris') style = {clipPath: `circle(${t * 75}% at 50% 50%)`};
  if (frames && type === 'dip') style = {opacity: t < 0.5 ? 0 : (t - 0.5) * 2};
  return <AbsoluteFill style={style}>{children}</AbsoluteFill>;
}

export function registerChannel({components, Thumbnail}) {
  const resolve = (assets) => Object.fromEntries(Object.entries(assets || {}).map(([k, a]) => [k, {...a, src: staticFile(a.file)}]));

  const Video = ({timeline}) => {
    const assets = resolve(timeline.assets);
    return (
      <AbsoluteFill style={{background: timeline.theme.bg || '#000'}}>
        <Fonts fonts={timeline.theme.fonts} assets={timeline.assets} />
        {timeline.scenes.map((s, i) => {
          const C = components[s.component];
          if (!C) throw new Error(`unknown component ${s.component} (scene ${s.id})`);
          const tr = i ? s.transitionFrames : 0;
          const next = timeline.scenes[i + 1];
          const hold = next ? next.transitionFrames : 0; // stay underneath the incoming scene
          return (
            <Sequence key={s.id} from={s.from - tr} durationInFrames={s.frames + tr + hold} name={`${s.id} ${s.component}`}>
              <Enter type={s.transition?.type} frames={tr}>
                <C scene={s} p={s.props || {}} dur={s.frames + tr + hold} cue={(k) => (s.cueFrames?.[k] ?? 0) + tr}
                  assets={assets} a={(k) => { if (!assets[k]) throw new Error(`scene ${s.id}: no asset ${k}`); return assets[k]; }}
                  theme={timeline.theme} camera={(s.camera?.keyframes || [])} />
              </Enter>
            </Sequence>
          );
        })}
      </AbsoluteFill>
    );
  };

  const Thumb = ({timeline}) => (
    <AbsoluteFill>
      <Fonts fonts={timeline.theme.fonts} assets={timeline.assets} />
      {Thumbnail ? <Thumbnail assets={resolve(timeline.assets)} theme={timeline.theme} /> : null}
    </AbsoluteFill>
  );

  const empty = {frames: 30, fps: 30, theme: {}, assets: {}, scenes: []};
  registerRoot(() => (
    <>
      <Composition id="LongForm" component={Video} width={1920} height={1080} fps={30} durationInFrames={30}
        defaultProps={{timeline: empty}} calculateMetadata={({props}) => ({durationInFrames: props.timeline.frames})} />
      <Composition id="Thumbnail" component={Thumb} width={1280} height={720} fps={30} durationInFrames={1} defaultProps={{timeline: empty}} />
    </>
  ));
}
