import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {Film, TOTAL} from './Film';

const Root: React.FC = () => <Composition id="Film" component={Film} durationInFrames={Math.round(TOTAL * 30)} fps={30} width={1080} height={1920} />;
registerRoot(Root);
