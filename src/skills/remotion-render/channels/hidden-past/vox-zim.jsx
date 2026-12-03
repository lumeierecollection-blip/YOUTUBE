// Hidden Past, layered Vox Short: the Zimmermann Telegram. Same board, parts and rules as vox-beats.jsx and vox-hans.jsx: photographs and scans are never zoomed or panned (they slide in and settle),
// maps are drawn from Natural Earth, every picture is several layers entering in turn. Colours are the engine's own K palette.
import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { FONT_FACES } from "../../fonts-loader.js";
import { abs } from "../_shared/parts.jsx";
import { K, Board, Tri, Dot, Sticker, Num, Title, Strip, Cap } from "./vox-beats.jsx";
import { Stamp, KgMap, Slip } from "./vox-hans.jsx";

const credit = (c, k) => c[k] || "";

function Hook({ map }) {
  return (<>
    <Title y={92} size={112} w={940} delay={0}>An offer to Mexico</Title>
    <KgMap geo={map} delay={0} />
    <Stamp x={60} y={1010} w={470} rot={-6} delay={22} size={46}>Texas<br />Arizona<br />New Mexico</Stamp>
    <Strip x={60} y={1450} w={960} delay={34} size={38}>Offered by Germany in 1917</Strip>
    <Tri x={900} y={130} delay={10} rot={12} />
  </>);
}
function Scan({ images, credits }) {
  return (<>
    <Title y={92} size={130} w={940} delay={0}>The telegram</Title>
    <Sticker src={images.nara} x={170} y={330} w={740} h={940} rot={-1.4} from="right" delay={3} fit="contain" tapes={[[-30, -14, -34, 170], [640, 790, -30, 170]]} credit={credit(credits, "nara")} />
    <Strip x={110} y={1330} w={860} delay={14} size={34}>Sent by Arthur Zimmermann</Strip>
    <Strip x={110} y={1430} w={860} delay={28} size={30} bg={K.ink}>Copy received in Mexico</Strip>
    <Dot x={900} y={190} s={60} delay={12} />
  </>);
}
function Room({ images, credits }) {
  return (<>
    <Title y={92} size={150} w={940} delay={0}>Room 40</Title>
    <Sticker src={images.groups} x={560} y={330} w={420} h={960} rot={1.2} from="right" delay={3} fit="contain" tapes={[[100, -16, -8, 130]]} credit={credit(credits, "groups")} />
    <Stamp x={60} y={520} w={470} rot={-5} delay={14} size={46}>Partly decoded<br />the next day</Stamp>
    <Strip x={60} y={1380} w={900} delay={26} size={30} bg={K.ink}>Code groups, handwritten words</Strip>
  </>);
}
function Pub({ images, credits }) {
  return (<>
    <Num x={60} y={80} size={300} delay={0} w={940}>1 March</Num>
    <Sticker src={images.cart} x={130} y={470} w={820} h={880} rot={-1.2} from="left" delay={4} tapes={[[-24, -12, -32, 160], [660, 760, -28, 160]]} credit={credit(credits, "cart")} />
    <Stamp x={540} y={1360} w={470} rot={5} delay={16} size={42}>Wilson<br />publishes it</Stamp>
    <Strip x={60} y={1500} w={780} delay={28} size={30} bg={K.ink}>Cartoon, 17 March 1917</Strip>
  </>);
}
function Admit({ images, credits }) {
  return (<>
    <Num x={60} y={80} size={300} color={K.ink} delay={0} w={940}>3 March</Num>
    <Sticker src={images.zim} x={100} y={420} w={420} h={620} rot={-2} from="top" delay={0} tapes={[[100, -16, -8, 130]]} credit={credit(credits, "zim")} />
    <Stamp x={580} y={470} w={400} rot={6} delay={14} size={44}>It is true</Stamp>
    <Slip text="I cannot deny it. It is true." hl="It is true." x={80} y={1130} w={920} size={46} delay={10} rot={-0.8} />
    <Strip x={80} y={1420} w={860} delay={26} size={32}>Arthur Zimmermann, to an American journalist</Strip>
  </>);
}
function War({ images, credits }) {
  return (<>
    <Num x={60} y={80} size={300} delay={0} w={940}>6 April</Num>
    <Strip x={60} y={440} w={560} delay={6} size={48}>1917</Strip>
    <Sticker src={images.berry} x={140} y={540} w={800} h={750} rot={-1.2} from="right" delay={5} tapes={[[-24, -12, -32, 160], [640, 700, -28, 160]]} credit={credit(credits, "berry")} />
    <Stamp x={470} y={1310} w={520} rot={5} delay={16} size={46}>Congress votes<br />for war</Stamp>
    <Strip x={60} y={1500} w={700} delay={28} size={28} bg={K.ink}>Berryman cartoon, March 1917</Strip>
  </>);
}
function Mex({ map }) {
  return (<>
    <Title y={92} size={112} w={940} delay={0}>Mexico's generals</Title>
    <KgMap geo={map} delay={4} />
    <Stamp x={60} y={1040} w={470} rot={-5} delay={18} size={44}>War<br />unwinnable</Stamp>
    <Strip x={60} y={1450} w={960} delay={30} size={32}>Carranza's military commission</Strip>
  </>);
}
function Answer({ images, credits }) {
  return (<>
    <Title y={80} size={106} w={940}>Signals intelligence</Title>
    <Title y={205} size={106} w={940} color={K.frame} delay={14}>influenced events</Title>
    <Sticker src={images.open} x={200} y={440} w={680} h={800} rot={-2} from="left" delay={2} fit="contain" tapes={[[100, -16, -8, 130]]} credit={credit(credits, "open")} />
    <Strip x={100} y={1330} w={880} delay={10} size={34} bg={K.ink}>One of the earliest times it did</Strip>
  </>);
}
function Outro({ map }) {
  return (<>
    <Title y={92} size={112} w={940} delay={0}>An offer to Mexico</Title>
    <KgMap geo={map} delay={0} />
    <Stamp x={90} y={880} w={900} rot={-4} delay={8} size={86}>More Hidden<br />Past on<br />our channel</Stamp>
    <Strip x={60} y={1450} w={960} delay={16} size={36}>Hidden Past · history, sourced</Strip>
  </>);
}

const BEATS = { hook: Hook, scan: Scan, room: Room, pub: Pub, admit: Admit, war: War, mex: Mex, answer: Answer, outro: Outro };

export function HiddenPastVoxZim({ durationInFrames, scenes, captions, images, credits, map, zoom }) {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: K.frame }}><style>{FONT_FACES}</style>
      <Board f={f} />
      {scenes.map((s) => { const B = BEATS[s.kind]; return B ? <Sequence key={s.id} from={s.from} durationInFrames={s.to - s.from}><AbsoluteFill><B images={images} credits={credits} map={s.kind === "mex" ? zoom : map} /></AbsoluteFill></Sequence> : null; })}
      <Cap captions={captions} />
      <div style={abs(36, 1884, 1008 * (f / durationInFrames), 8, { background: K.ink })} />
    </AbsoluteFill>
  );
}
const base = { fps: 30, width: 1080, height: 1920, durationInFrames: 1140, defaultProps: { durationInFrames: 1140, scenes: [], captions: [], images: {}, credits: {}, map: null, zoom: null } };
export const voxZimCompositions = [{ id: "HiddenPastVoxZim", component: HiddenPastVoxZim, ...base }];
