import React from "react";
import { registerRoot, Composition } from "remotion";
import { Film } from "./Film.jsx";
registerRoot(() => (
  <Composition id="HiddenPast" component={Film} width={1080} height={1920} fps={30} durationInFrames={1000}
    defaultProps={{ words: [], seconds: 33, map: [] }} calculateMetadata={({ props }) => ({ durationInFrames: Math.round(props.seconds * 30) })} />
));
