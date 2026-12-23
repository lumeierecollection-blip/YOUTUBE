// One station per shot: what lies on the sheet at that point of the story. A station is a 1920x900 patch; the caption
// band sits below the camera's window, so no words can cross a picture. `t` is seconds from the shot's start.
import React from 'react';
import {useVideoConfig} from 'remotion';
import type {Props, Shot} from './lib';
import {Boxed, Card, col, EASE, fit, GREEN, INK, Kicker, Lay, Marked, media, mix, money, Photo, ramp, RED, SANS, SERIF, SOFT, VIOLET, WHO} from './paper';

export type StationProps = {p: Props; s: Shot; t: number; age: number}; // age: seconds since the station was first laid

/** the clip second a shot shows at its own time t */
export const srcAt = (s: Shot, t: number) => (s.in || 0) + (s.rate || 1) * Math.max(0, t);

export const picturePrint = (p: Props, s: Shot) => {
  const side = Boolean(s.caption);
  const box = side ? {x: 70, y: 40, bw: 1390, bh: 820} : {x: 140, y: 30, bw: 1640, bh: 840};
  const size = fit(media(p, s.media), box.bw - 28, box.bh - 28);
  const cx = box.x + box.bw / 2, cy = box.y + box.bh / 2;
  return {...size, cx, cy, box};
};

const Picture: React.FC<StationProps> = ({p, s, t, age}) => {
  const pr = picturePrint(p, s);
  // the slow move happens inside the print's white border, so the sheet never pushes a print or its label out of frame
  const from = s.from || [0.5, 0.5, 1.0];
  const to = s.to || [from[0], from[1], from[2] * 1.05];
  const hold = s.hold || [0.1, 0.05];
  const len = s.end - s.start;
  const k = ramp(t, len * hold[0], len * (1 - hold[1]), EASE);
  const crop = [0, 1, 2].map((i) => mix(from[i], to[i], k));
  return (
    <>
      <Lay t={age} at={0} x={pr.cx - pr.w / 2 - 14} y={pr.cy - pr.h / 2 - 14}>
        <Photo p={p} k={s.media} w={pr.w} h={pr.h} src={srcAt(s, t)} crop={crop} />
      </Lay>
      {s.caption ? (
        <Lay t={t} at={0.35} x={1500} y={560} w={360} h={270}>
          <Card style={{padding: '30px 30px', borderTop: `8px solid ${INK}`}}>
            <div style={{fontFamily: SERIF, fontWeight: 900, fontSize: 46, lineHeight: 1.05, color: INK}}>{s.caption}</div>
            {s.captionSub ? <div style={{fontFamily: SANS, fontWeight: 500, fontSize: 30, lineHeight: 1.2, color: SOFT, marginTop: 14}}>{s.captionSub}</div> : null}
          </Card>
        </Lay>
      ) : null}
    </>
  );
};

const Title: React.FC<StationProps> = ({p, s, t}) => (
  <>
    <Boxed p={p} k={s.media} t={t} x={1040} y={60} bw={820} bh={780} rot={1.2} />
    <Lay t={t} at={0.15} x={80} y={150} w={920} h={600}>
      <Card style={{padding: '60px 56px'}}>
        <div style={{fontFamily: SERIF, fontWeight: 900, fontSize: 150, lineHeight: 0.98, color: INK}}>
          From <span style={{color: VIOLET}}>Kang</span><br />to <span style={{color: GREEN}}>Doom</span>
        </div>
        <div style={{height: 6, width: 160 * ramp(t, 0.5, 1.4), background: INK, margin: '40px 0 30px'}} />
        <Kicker size={32}>{s.subtitle}</Kicker>
      </Card>
    </Lay>
  </>
);

const Chapter: React.FC<StationProps> = ({p, s, t}) => (
  <>
    <Boxed p={p} k={s.media} t={t} x={960} y={90} bw={900} bh={720} rot={1} src={srcAt(s, t)} />
    <Lay t={t} at={0.1} x={90} y={220} w={820} h={460}>
      <Card style={{padding: '56px 56px', borderLeft: `14px solid ${INK}`}}>
        <Kicker size={36}>Chapter {s.number}</Kicker>
        <div style={{fontFamily: SERIF, fontWeight: 900, fontSize: 112, lineHeight: 1.02, color: INK, marginTop: 24}}>{s.title}</div>
      </Card>
    </Lay>
  </>
);

const Statement: React.FC<StationProps> = ({p, s, t}) => {
  const pic: string | undefined = s.media || s.print;
  const big = Math.min(s.size || 108, pic ? 100 : 120);
  const lines = s.lines as any[];
  const atOf = (i: number) => (lines[i].at >= 0.3 ? lines[i].at : -0.45 + i * 0.25);
  // while the narration has not reached the first line, the print is shown large and centred instead of beside a blank card
  const land = lines[0].at || atOf(Math.max(0, lines.findIndex((l) => !l.small))) - 0.35;
  const wait = Boolean(pic) && land > 1.2;
  const move = wait ? ramp(t, land - 0.6, land, EASE) : 1;
  return (
    <>
      {pic ? (
        <Boxed p={p} k={pic} t={t} x={mix(360, 1070, move)} y={mix(40, 90, move)} bw={mix(1200, 800, move)} bh={mix(820, 720, move)} rot={0.9 * move}
          src={srcAt(s, t)} crop={[0.5, 0.5, 1 + Math.min(0.05, 0.006 * t)]} />
      ) : null}
      <Lay t={t} at={wait ? land + 0.05 : 0} x={pic ? 80 : 260} y={110} w={pic ? 940 : 1400} h={680}>
        <Card style={{padding: '50px 60px', display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
          {lines.map((l, i) => {
            const at = atOf(i);
            const k = ramp(t, at, at + 0.45);
            return (
              <div key={i} style={{opacity: k, transform: `translateY(${(1 - k) * 22}px)`, margin: l.small ? '8px 0 12px' : '6px 0'}}>
                {l.small ? <Kicker color={col(l.color, SOFT)} size={32}>{l.text}</Kicker> : (
                  <div style={{fontFamily: SERIF, fontWeight: 900, fontSize: big, lineHeight: 1.1, color: col(l.color)}}>{l.text}</div>
                )}
              </div>
            );
          })}
        </Card>
      </Lay>
    </>
  );
};

const Slate: React.FC<StationProps> = ({p, s, t}) => (
  <>
    {s.print ? <Boxed p={p} k={s.print} t={t} x={1340} y={200} bw={530} bh={500} rot={1.4} /> : null}
    <Lay t={t} at={0} x={80} y={60} w={1220} h={780}>
      <Card style={{padding: '44px 56px', position: 'relative'}}>
        <Kicker>{s.kicker}</Kicker>
        <div style={{fontFamily: SERIF, fontWeight: 900, fontSize: 56, color: INK, margin: '14px 0 26px'}}>{s.heading}</div>
        {(s.rows as any[]).map((r, i) => {
          const at = 0.35 + i * (s.step || 0.35);
          const k = ramp(t, at, at + 0.4);
          const strike = r.strikeAt !== undefined ? ramp(t, r.strikeAt, r.strikeAt + 0.5) : 0;
          const next = r.newTitle ? ramp(t, r.newAt, r.newAt + 0.45) : 0;
          return (
            <div key={i} style={{opacity: k, borderTop: '3px solid rgba(14,15,18,.14)', padding: '22px 0'}}>
              <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 30}}>
                <div style={{position: 'relative', fontFamily: SERIF, fontWeight: 700, fontSize: 48, color: r.key ? VIOLET : INK, opacity: 1 - 0.45 * strike}}>
                  {r.title}
                  <div style={{position: 'absolute', left: 0, top: '54%', height: 7, width: `${strike * 100}%`, background: RED}} />
                </div>
                <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 34, color: SOFT, whiteSpace: 'nowrap'}}>{r.date}</div>
              </div>
              {r.newTitle ? (
                <div style={{fontFamily: SERIF, fontWeight: 900, fontSize: 60, color: GREEN, opacity: next, height: 80 * next, overflow: 'hidden', marginTop: 8 * next}}>{r.newTitle}</div>
              ) : null}
            </div>
          );
        })}
        {s.source ? <div style={{position: 'absolute', left: 56, bottom: 26, fontFamily: SANS, fontSize: 26, color: SOFT}}>{s.source}</div> : null}
      </Card>
    </Lay>
  </>
);

const Record: React.FC<StationProps> = ({p, s, t}) => (
  <>
    {s.print ? <Boxed p={p} k={s.print} t={t} x={1350} y={180} bw={520} bh={540} rot={1.2} /> : null}
    <Lay t={t} at={0} x={70} y={40} w={1240} h={820}>
      <Card style={{padding: '40px 52px', position: 'relative'}}>
        <div style={{fontFamily: SERIF, fontWeight: 900, fontSize: 54, color: INK, marginBottom: 22}}>{s.heading}</div>
        {(s.items as any[]).map((it, i) => {
          const at = it.at || 0.4;
          const k = ramp(t, at, at + 0.45);
          return (
            // the dates stand faintly from the start, so the card never reads as empty while it waits for a row
            <div key={i} style={{display: 'flex', gap: 30, borderTop: '3px solid rgba(14,15,18,.14)', padding: '18px 0'}}>
              <div style={{width: 210, flexShrink: 0, fontFamily: SANS, fontWeight: 700, fontSize: 34, color: col(it.color, SOFT), opacity: 0.3 + 0.7 * k}}>{it.date}</div>
              <div style={{fontFamily: SANS, fontWeight: 500, fontSize: 38, lineHeight: 1.18, color: col(it.color), opacity: k, transform: `translateX(${(1 - k) * 30}px)`}}>{it.text}</div>
            </div>
          );
        })}
        {s.source ? <div style={{position: 'absolute', left: 52, bottom: 22, fontFamily: SANS, fontSize: 25, color: SOFT}}>{s.source}</div> : null}
      </Card>
    </Lay>
  </>
);

const Bars: React.FC<StationProps> = ({p, s, t}) => {
  const bars = s.bars as any[];
  const max = s.max || Math.max(...bars.map((b) => b.value)) * 1.08;
  return (
    <>
      {s.print ? <Boxed p={p} k={s.print} t={t} x={1350} y={210} bw={520} bh={480} rot={1.1} /> : null}
      <Lay t={t} at={0} x={70} y={50} w={1240} h={800}>
        <Card style={{padding: '40px 54px', position: 'relative'}}>
          <div style={{fontFamily: SERIF, fontWeight: 900, fontSize: 56, color: INK}}>{s.heading}</div>
          {s.subheading ? <Kicker size={28}>{s.subheading}</Kicker> : null}
          {s.horizontal ? (
            <div style={{marginTop: 34}}>
              {bars.map((b, i) => {
                const at = b.at || 0.4 + i * 0.35;
                const k = ramp(t, at, at + 0.9);
                return (
                  <div key={i} style={{marginBottom: 30}}>
                    <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 34, color: INK, marginBottom: 8}}>{b.label}</div>
                    <div style={{display: 'flex', alignItems: 'center', gap: 20}}>
                      <div style={{height: 64, width: 860 * (b.value / max) * k, background: col(b.color, '#6E675A')}} />
                      <div style={{fontFamily: SERIF, fontWeight: 900, fontSize: 50, color: col(b.color), opacity: k}}>{b.valueText || money(b.value)}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div style={{position: 'absolute', left: 54, right: 54, bottom: 90, height: 530, display: 'flex', alignItems: 'flex-end', justifyContent: 'space-around', borderBottom: `4px solid ${INK}`}}>
              {bars.map((b, i) => {
                const at = b.at || 0.4 + i * 0.35;
                const k = ramp(t, at, at + 0.9);
                return (
                  <div key={i} style={{width: 300, textAlign: 'center', position: 'relative'}}>
                    <div style={{fontFamily: SERIF, fontWeight: 900, fontSize: 56, color: col(b.color), opacity: k}}>{b.valueText || money(b.value)}</div>
                    <div style={{height: 430 * (b.value / max) * k, width: 220, margin: '0 auto', background: col(b.color, '#6E675A')}} />
                    <div style={{position: 'absolute', top: '100%', left: -30, right: -30, paddingTop: 10, fontFamily: SANS, fontWeight: 700, fontSize: 30, lineHeight: 1.1, color: INK}}>
                      {b.label} <span style={{color: SOFT}}>{b.note}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
          {s.source ? <div style={{position: 'absolute', left: 54, bottom: 14, fontFamily: SANS, fontSize: 24, color: SOFT}}>{s.source}</div> : null}
        </Card>
      </Lay>
    </>
  );
};

const Drop: React.FC<StationProps> = ({p, s, t}) => {
  const dropAt = s.dropAt ?? 1.5;
  const a = ramp(t, 0.3, 1.1), b = ramp(t, dropAt - 0.2, dropAt + 0.7);
  // `pct` is the source's own figure where the rounded dollar values would compute a different one
  const pct = s.pct ?? Math.round((1 - s.b.value / s.a.value) * 100);
  return (
    <>
      {s.print ? <Boxed p={p} k={s.print} t={t} x={1350} y={210} bw={520} bh={480} rot={1.1} /> : null}
      <Lay t={t} at={0} x={70} y={50} w={1240} h={800}>
        <Card style={{padding: '40px 54px', position: 'relative'}}>
          <div style={{fontFamily: SERIF, fontWeight: 900, fontSize: 56, color: INK}}>{s.heading}</div>
          <Kicker size={28}>{s.subheading}</Kicker>
          <div style={{position: 'absolute', left: 80, bottom: 150, height: 470, display: 'flex', alignItems: 'flex-end', gap: 80}}>
            {[{d: s.a, k: a, c: VIOLET}, {d: s.b, k: b, c: RED}].map(({d, k, c}, i) => (
              <div key={i} style={{width: 240, textAlign: 'center'}}>
                <div style={{fontFamily: SERIF, fontWeight: 900, fontSize: 54, color: c, opacity: k}}>{money(d.value)}</div>
                <div style={{height: 370 * (d.value / s.a.value) * k, background: c}} />
                <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 30, color: INK, marginTop: 8}}>{d.label}</div>
              </div>
            ))}
          </div>
          <div style={{position: 'absolute', right: 70, top: 250, fontFamily: SERIF, fontWeight: 900, fontSize: 190, color: RED, opacity: b}}>-{Math.round(pct * b)}%</div>
          <div style={{position: 'absolute', left: 54, right: 54, bottom: 56, fontFamily: SANS, fontWeight: 500, fontSize: 32, color: INK, opacity: b}}>{s.note}</div>
          {s.source ? <div style={{position: 'absolute', left: 54, bottom: 16, fontFamily: SANS, fontSize: 24, color: SOFT}}>{s.source}</div> : null}
        </Card>
      </Lay>
    </>
  );
};

const bare = (w: string) => w.toLowerCase().replace(/[^a-z0-9]/g, '');

/** when each word of a quotation is spoken (seconds from shot start), found in the narration in order */
export const spokenAt = (p: Props, s: Shot, words: string[]) => {
  const said = (p.words || []).filter((w) => w.end > s.start - 0.2 && w.start < s.end + 0.2);
  const out: (number | null)[] = [];
  let j = 0, last: number | null = null;
  for (const w of words) {
    let hit = -1;
    for (let i = j; i < Math.min(said.length, j + 8); i++) if (bare(said[i].text) === bare(w)) { hit = i; break; }
    if (hit >= 0) { last = said[hit].start - s.start; j = hit + 1; }
    out.push(last);
  }
  const first = out.find((x) => x !== null) ?? null;
  return out.map((x) => x ?? first);
};

const Quote: React.FC<StationProps> = ({p, s, t}) => {
  const {fps} = useVideoConfig();
  const frame = Math.round(t * fps);
  const lines = s.lines as any[];
  const chars = lines.reduce((n, l) => n + l.text.length, 0);
  const size = Math.min(s.size || 66, chars > 170 ? 50 : chars > 110 ? 58 : 72);
  const all: string[] = lines.flatMap((l) => l.text.split(' '));
  const at = spokenAt(p, s, all);
  let n = 0;
  return (
    <>
      <Boxed p={p} k={s.media} t={t} x={70} y={90} bw={640} bh={720} rot={-0.8} />
      <Lay t={t} at={0.15} x={760} y={80} w={1090} h={740}>
        <Card style={{padding: '54px 60px', display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
          <div style={{fontFamily: SERIF, fontWeight: 900, fontSize: 150, lineHeight: 0.7, color: GREEN, height: 80}}>“</div>
          {lines.map((l, i) => {
            const words = l.text.split(' ');
            const a = at.slice(n, n + words.length);
            n += words.length;
            const k = i === 0 ? 1 : ramp(t, (l.at || 0) - 0.3, (l.at || 0) + 0.1);
            return (
              <div key={i} style={{fontFamily: SERIF, fontWeight: 700, fontSize: size, lineHeight: 1.28, color: INK, marginBottom: 22, opacity: k}}>
                <Marked words={words} at={a} frame={frame} />
              </div>
            );
          })}
          <div style={{marginTop: 26, borderTop: `4px solid ${INK}`, paddingTop: 20}}>
            <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 40, color: INK}}>{s.who}</div>
            <div style={{fontFamily: SANS, fontWeight: 500, fontSize: 30, color: SOFT}}>{s.where}</div>
          </div>
        </Card>
      </Lay>
    </>
  );
};

const Headline: React.FC<StationProps> = ({p, s, t}) => {
  const {fps} = useVideoConfig();
  const words: string[] = s.text.split(' ');
  const [a, b] = s.highlight || [-1, -1];
  const start = s.highlightAt ?? 1.2;
  const at = words.map((_, i) => (i >= a && i <= b ? start + (i - a) * 0.22 : null));
  return (
    <>
      {s.print ? <Boxed p={p} k={s.print} t={t} x={1350} y={180} bw={520} bh={540} rot={1.3} /> : null}
      <Lay t={t} at={0} x={80} y={110} w={1210} h={680} rot={-0.4}>
        <Card style={{padding: '44px 64px'}}>
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', borderBottom: `5px double ${INK}`, paddingBottom: 16}}>
            <div style={{fontFamily: SERIF, fontWeight: 900, fontSize: 60, color: INK}}>{s.outlet}</div>
            <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 30, color: SOFT}}>{s.date}</div>
          </div>
          <div style={{fontFamily: SERIF, fontWeight: 900, fontSize: 60, lineHeight: 1.3, color: INK, marginTop: 36}}>
            <Marked words={words} at={at} frame={Math.round(t * fps)} />
          </div>
        </Card>
      </Lay>
    </>
  );
};

const Compare: React.FC<StationProps> = ({p, s, t}) => (
  <>
    {[s.left, s.right].map((side: any, n: number) => {
      const x = n ? 1000 : 80;
      const color = n ? GREEN : VIOLET;
      return (
        <React.Fragment key={n}>
          <Boxed p={p} k={side.media} t={t} at={n * 0.2} x={x} y={20} bw={840} bh={450} rot={n ? 0.7 : -0.7} />
          <Lay t={t} at={0.2 + n * 0.2} x={x} y={500} w={840} h={360}>
            <Card style={{padding: '24px 40px', borderTop: `10px solid ${color}`}}>
              <div style={{fontFamily: SERIF, fontWeight: 900, fontSize: 64, color}}>{side.name}</div>
              {side.rows.map((r: any, i: number) => {
                const at = r.at || 0.5;
                return (
                  <div key={i} style={{marginTop: 14}}>
                    <Kicker size={24}>{r.label}</Kicker>
                    <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 38, color: INK, opacity: ramp(t, at, at + 0.4)}}>{r.value}</div>
                  </div>
                );
              })}
            </Card>
          </Lay>
        </React.Fragment>
      );
    })}
    {s.source ? <div style={{position: 'absolute', left: 80, top: 868, fontFamily: SANS, fontSize: 24, color: SOFT}}>{s.source}</div> : null}
  </>
);

const Timeline: React.FC<StationProps> = ({p, s, t}) => {
  const ev = s.events as any[];
  const x = (i: number) => (ev.length === 1 ? 960 : 210 + (1500 * i) / (ev.length - 1));
  const at = (e: any, i: number) => e.at || 0.3 + i * 0.4;
  const prints: string[] = s.prints || [];
  return (
    <>
      {prints.map((k, i) => (
        <Boxed key={k} p={p} k={k} t={t} at={i * 0.25} x={prints.length === 1 ? 640 : 230 + i * 800} y={20} bw={660} bh={310} rot={i ? 0.8 : -0.8} />
      ))}
      <svg width={1920} height={900} style={{position: 'absolute', left: 0, top: 0}}>
        <line x1={110} y1={610} x2={1810} y2={610} stroke="rgba(14,15,18,.22)" strokeWidth={6} />
        {ev.map((e, i) => (i ? (
          <line key={i} x1={x(i - 1)} y1={610} x2={mix(x(i - 1), x(i), ramp(t, at(e, i) - 0.35, at(e, i)))} y2={610} stroke={WHO[e.who] || INK} strokeWidth={10}
            opacity={ramp(t, at(e, i) - 0.35, at(e, i) - 0.3)} />
        ) : null))}
      </svg>
      {ev.map((e, i) => {
        const up = ev.length > 5 ? i % 2 === 0 : (e.up ?? i % 2 === 0); // long timelines alternate, or cards collide
        const k = ramp(t, at(e, i), at(e, i) + 0.35);
        const color = WHO[e.who] || INK;
        return (
          <React.Fragment key={i}>
            <div style={{position: 'absolute', left: x(i) - 19, top: 591, width: 38, height: 38, borderRadius: 19, background: color, border: '6px solid #FBF9F4', boxSizing: 'border-box', transform: `scale(${k})`}} />
            <div style={{position: 'absolute', left: x(i) - 2, top: up ? 560 : 629, width: 4, height: 42, background: color, opacity: k}} />
            <Lay t={t} at={at(e, i)} x={x(i) - 150} y={up ? 370 : 670} w={300} h={190}>
              <Card style={{padding: '16px 18px', textAlign: 'center', borderTop: `7px solid ${color}`}}>
                <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 30, color}}>{e.sub}</div>
                <div style={{fontFamily: SERIF, fontWeight: 700, fontSize: 30, lineHeight: 1.12, color: INK, marginTop: 6}}>{e.label}</div>
              </Card>
            </Lay>
          </React.Fragment>
        );
      })}
    </>
  );
};

export const STATIONS: Record<string, React.FC<StationProps>> = {
  picture: Picture, title: Title, chapter: Chapter, statement: Statement, slate: Slate, record: Record,
  bars: Bars, drop: Drop, quote: Quote, headline: Headline, compare: Compare, timeline: Timeline,
};

/** every picture a shot puts on the sheet, with its credit */
export const credits = (p: Props, s: Shot): string[] => {
  const keys: string[] = [s.media, s.print, ...(s.prints || []), s.left?.media, s.right?.media].filter(Boolean);
  return keys.map((k) => (k === s.media && typeof s.credit === 'string' ? s.credit : media(p, k).credit));
};
