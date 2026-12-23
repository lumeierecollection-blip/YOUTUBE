// The film: a picture window on top, and a band under it for the claim tag, the source line, the credit and the
// captions. Nothing written ever sits on a picture.
import React from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import {useT} from './lib';
import type {Props, Word} from './lib';
import {Dust, Lamp, Svg, wave} from './kit';
import type {Scene} from './kit';
import {C, F, TAG, VH, W} from './theme';
import {open} from './scenes/open';
import {c1} from './scenes/c1';
import {c2} from './scenes/c2';
import {c3} from './scenes/c3';
import {c4} from './scenes/c4';
import {c5} from './scenes/c5';
import {c6} from './scenes/c6';

const SCENES: Record<string, Scene> = {...open, ...c1, ...c2, ...c3, ...c4, ...c5, ...c6};

const captionChunks = (words: Word[]) => {
  const out: Word[][] = [];
  let cur: Word[] = [];
  for (const w of words) {
    const prev = cur[cur.length - 1];
    const chars = cur.reduce((n, x) => n + x.text.length + 1, 0);
    if (prev && (cur.length >= 8 || chars + w.text.length > 46 || /[.?!:;]["”']?$/.test(prev.text) || (/,$/.test(prev.text) && chars > 20) ||
      w.start - prev.end > 0.35)) {
      out.push(cur);
      cur = [];
    }
    cur.push(w);
  }
  if (cur.length) out.push(cur);
  return out;
};

export const Doc: React.FC<Props> = (p) => {
  const t = useT();
  const shot = p.shots.find((s) => t >= s.start && t < s.end) || p.shots[p.shots.length - 1];
  if (!shot) return <AbsoluteFill style={{background: C.bg}} />;
  const View = SCENES[shot.id];
  if (!View) throw new Error('no scene for shot ' + shot.id);
  const st = t - shot.start;
  const d = shot.end - shot.start;

  const chunks = captionChunks(p.words || []);
  let chunk: Word[] | undefined;
  for (const c of chunks) if (t >= c[0].start - 0.08) chunk = c;
  if (chunk && t > chunk[chunk.length - 1].end + 0.4) chunk = undefined;

  const tag = p.overlays.find((o) => o.kind === 'tag' && t >= o.start && t < o.end);
  const tagStyle = tag ? TAG[(tag as any).tag] : undefined;
  const credit = Array.from(new Set([shot.media, ...((shot.prints as string[]) || [])].filter(Boolean).map((k) => p.media[k as string]?.credit).filter(Boolean))).join(' · ');

  // the camera never quite stops: a slow push through the shot and a slow sway that carries on across cuts
  const push = 0.028 * Math.min(1, st / Math.max(2, d));
  const scale = 1.032 + push + 0.01 * wave(t, 11);
  const tx = 13 * wave(t, 13) , ty = 7 * wave(t, 8.6, 1.3);
  const fade = Math.min(1, st / 0.18);

  return (
    <AbsoluteFill style={{background: C.bg, fontFamily: F.body}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: W, height: VH, overflow: 'hidden'}}>
        <div style={{position: 'absolute', inset: 0, transform: `translate(${tx}px, ${ty}px) scale(${scale})`, opacity: shot.kind === 'chapter' ? fade : 0.35 + 0.65 * fade}}>
          <Svg><Lamp x={960 + 40 * wave(t, 17)} y={250} r={760} t={t} o={0.55} id="room" /></Svg>
          {/* without a per-shot Sequence a clip seeks to srcIn + film time and holds its last frame */}
          <Sequence from={Math.round(shot.start * 30)} layout="none">
            <View p={p} s={shot} t={st} d={d} />
          </Sequence>
          <Svg style={{pointerEvents: 'none'}}><Dust t={t} /></Svg>
        </div>
      </div>
      <div style={{position: 'absolute', left: 0, top: VH, width: W, height: 180, background: C.band, borderTop: `2px solid ${C.stone}`}} />
      <div style={{position: 'absolute', left: 48, top: VH + 12, display: 'flex', alignItems: 'center', gap: 18, maxWidth: 1240}}>
        {tagStyle ? (
          <div style={{fontFamily: F.title, fontWeight: 600, fontSize: 23, letterSpacing: 2, color: C.band, background: tagStyle.color, padding: '2px 12px 3px', whiteSpace: 'nowrap'}}>{tagStyle.label}</div>
        ) : null}
        {shot.label ? <div style={{fontSize: 23, color: C.ink2, whiteSpace: 'nowrap'}}>{shot.label as string}</div> : null}
      </div>
      {credit ? <div style={{position: 'absolute', right: 48, top: VH + 16, fontSize: 20, color: C.ink3, maxWidth: 620, textAlign: 'right', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>{credit}</div> : null}
      {chunk ? (
        <div style={{position: 'absolute', left: 0, right: 0, top: VH + 66, display: 'flex', justifyContent: 'center'}}>
          <div style={{fontWeight: 600, fontSize: 46, color: C.ink, whiteSpace: 'nowrap'}}>
            {chunk.map((w, i) => <span key={i} style={{opacity: t >= w.start - 0.05 ? 1 : 0.42}}>{w.text}{i < chunk!.length - 1 ? ' ' : ''}</span>)}
          </div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
