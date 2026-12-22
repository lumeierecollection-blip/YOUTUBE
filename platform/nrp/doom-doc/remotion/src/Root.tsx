import React from 'react';
import {Composition} from 'remotion';
import {Doc} from './Doc';
import {Thumb} from './Thumb';
import type {Props} from './lib';
import {FPS, H, W} from './theme';

const empty: Props = {duration: 10, shots: [], overlays: [], media: {}, base: 'doc'};
export const Root: React.FC = () => (
  <>
  <Composition id="Doc" component={Doc} width={W} height={H} fps={FPS} durationInFrames={300} defaultProps={empty}
    calculateMetadata={({props}) => ({durationInFrames: Math.ceil((props as Props).duration * FPS)})} />
  <Composition id="Thumb" component={Thumb as any} width={1280} height={720} fps={FPS} durationInFrames={1} defaultProps={empty} />
  </>
);
