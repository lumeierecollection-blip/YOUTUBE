import React from 'react';
import {Composition, registerRoot, staticFile, continueRender, delayRender} from 'remotion';
import {Film, TOTAL} from './Film.jsx';

const load = async () => {
  const names = ['results', 'credits', 'rects'];
  const data = await Promise.all(names.map(n => fetch(staticFile(n + '.json')).then(r => r.json())));
  return {props: Object.fromEntries(names.map((n, i) => [n, data[i]]))};
};

const Root = () => (
  <Composition id="AITested" component={Film} width={1080} height={1920} fps={30} durationInFrames={TOTAL}
    defaultProps={{results: null, credits: null, rects: null}} calculateMetadata={load} />
);
registerRoot(Root);
