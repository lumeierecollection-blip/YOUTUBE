import React from 'react';
import {Composition} from 'remotion';
import type {Props} from './lib';
import {TopGun} from './topics/TopGun';
import {Gotye} from './topics/Gotye';
import {Cash} from './topics/Cash';
import {Showgirl} from './topics/Showgirl';
import {Reindeer} from './topics/Reindeer';
import {Doja} from './topics/Doja';
import {Kittenz} from './topics/Kittenz';

const C: [string, React.FC<Props>][] = [['TopGun', TopGun], ['Gotye', Gotye], ['Cash', Cash], ['Showgirl', Showgirl], ['Reindeer', Reindeer], ['Doja', Doja], ['Kittenz', Kittenz]];
const empty: Props = {slug: '', duration: 10, voice: '', words: [], sentences: [], media: {}};
export const Root: React.FC = () => (
  <>
    {C.map(([id, comp]) => (
      <Composition key={id} id={id} component={comp} width={1080} height={1920} fps={30} durationInFrames={300} defaultProps={empty}
        calculateMetadata={({props}) => ({durationInFrames: Math.ceil((props as Props).duration * 30)})} />
    ))}
  </>
);
