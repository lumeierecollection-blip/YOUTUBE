import React from "react";
import { Composition, staticFile } from "remotion";
import { Short, ShortProps } from "./Short";

const FPS = 30;
export const Root: React.FC = () => (
  <Composition
    id="SilentShort"
    component={Short as any}
    width={1080}
    height={1920}
    fps={FPS}
    durationInFrames={600}
    defaultProps={{} as ShortProps}
    calculateMetadata={async ({ props }) => {
      // props.json is written by prep.mjs; durations are already in frames.
      const p: ShortProps = (props as any)?.beats ? (props as any) : await (await fetch(staticFile("props.json"))).json();
      return { durationInFrames: p.beats.reduce((a, b) => a + b.frames, 0), props: p };
    }}
  />
);
