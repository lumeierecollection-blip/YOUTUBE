import React from "react";
import { registerRoot, Still } from "remotion";
import { SCENES, Frame } from "./Frames.jsx";
registerRoot(() => <>{SCENES.map((_, i) => <Still key={i} id={"hp" + (i + 1)} component={Frame} width={1080} height={1920} defaultProps={{ i, map: [] }} />)}</>);
