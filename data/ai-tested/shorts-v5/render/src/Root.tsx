import React from "react";
import { Composition, CalculateMetadataFunction } from "remotion";
import { IFShort } from "./IF";

const calcIF: CalculateMetadataFunction<any> = async ({ props }) => ({ durationInFrames: Math.max(30, Math.ceil(((props.audioDurationSec || 30) + (props.plan?.loop ? 0 : 0.5)) * 30)), props });

// landscape long-forms: the same design canvas, drawn at its native size in the middle of a 1920x1080 frame
const LONG_IDS = ["L1", "L2"];
const IDS = ["25", "22", "24", "31", "32", "33", "40", "41", "42", "43", "50", "51", "52", "53", "54"];

export const RemotionRoot: React.FC = () => (
  <>
    {IDS.map((id) => (
      <Composition key={id} id={`IF-${id}`} component={IFShort as any} durationInFrames={30 * 30} fps={30} width={1080} height={1920}
        defaultProps={{ plan: { scenes: [{ t0: 0, t1: 99, els: [] }], sfx: [], watermark: "AI Tested" }, audioSrc: `if/${id}.mp3`, audioDurationSec: 30 } as any}
        calculateMetadata={calcIF} />
    ))}
    {LONG_IDS.map((id) => (
      <Composition key={id} id={`IF-${id}`} component={IFShort as any} durationInFrames={30 * 120} fps={30} width={1920} height={1080}
        defaultProps={{ plan: { scenes: [{ t0: 0, t1: 999, els: [] }], sfx: [], watermark: "AI Tested" }, audioSrc: `if/${id}.mp3`, audioDurationSec: 120 } as any}
        calculateMetadata={calcIF} />
    ))}
  </>
);
