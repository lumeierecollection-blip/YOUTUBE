import React from "react";
import { registerRoot, Composition } from "remotion";
import { Film } from "./Film.jsx";
registerRoot(() => (
  <Composition id="LastClause" component={Film} width={1080} height={1920} fps={30} durationInFrames={900}
    defaultProps={{ words: [], seconds: 30 }} calculateMetadata={({ props }) => ({ durationInFrames: Math.round(props.seconds * 30) })} />
));
