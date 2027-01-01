import React from 'react';
import {Composition, registerRoot, staticFile} from 'remotion';
import {Film} from './Film.jsx';

const load = async () => {
  const names = ['results', 'credits', 'rects', 'people', 'timing'];
  const data = await Promise.all(names.map(n => fetch(staticFile(n + '.json')).then(r => r.json())));
  const props = Object.fromEntries(names.map((n, i) => [n, data[i]]));
  return {props, durationInFrames: props.timing.frames};
};

const Root = () => (
  <Composition id="AITested" component={Film} width={1080} height={1920} fps={30} durationInFrames={300}
    defaultProps={{results: null, credits: null, rects: null, people: null, timing: null}} calculateMetadata={load} />
);
registerRoot(Root);
