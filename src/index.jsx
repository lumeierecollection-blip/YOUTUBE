import React from "react";
import { registerRoot, Composition } from "remotion";
import { Film } from "./lib.jsx";
const ctx = require.context("./channels", false, /\.jsx$/);
const CHANNELS = Object.fromEntries(ctx.keys().map((k) => [k.replace(/^\.\/|\.jsx$/g, ""), ctx(k).default]));
const Any = (p) => <Film {...p} def={CHANNELS[p.channel]} />;
registerRoot(() => (
  <Composition id="Film" component={Any} width={1080} height={1920} fps={30} durationInFrames={900}
    defaultProps={{ channel: "hp", words: [], cuts: [0], seconds: 30, data: {} }} calculateMetadata={({ props }) => ({ durationInFrames: Math.round(props.seconds * 30) })} />
));
