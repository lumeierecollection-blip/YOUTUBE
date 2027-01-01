// Hidden Past: Vox-style treatment + one shared camera (.agents/skills/cinematic-camera).
// Photographs and documents are never scaled or pushed in: the camera travels across them and zooms only on the map.
// The one fixed tighter framing on the typed order is a hold. One accent colour. No glow.
import React from "react";
import { AbsoluteFill, Audio, Img, Easing, interpolate, staticFile, useCurrentFrame } from "remotion";

const FPS = 30, ACC = "#b3261e", INK = "#1d1a16", PAPER = "#e9e1cf";
const SERIF = "'EB Garamond', 'DejaVu Serif', Georgia, serif", SANS = "'DejaVu Sans', Arial, sans-serif";
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };
const ease = Easing.inOut(Easing.cubic);

/** start time (s) of a phrase in the spoken words; throws so a wrong cue fails the render instead of drifting */
function cue(words, phrase) {
  const p = phrase.split(" ").map(norm), n = words.map((w) => norm(w.text));
  for (let i = 0; i <= n.length - p.length; i++) if (p.every((q, j) => n[i + j] === q)) return words[i].start;
  throw new Error("cue not found: " + phrase);
}
const useAt = () => { const f = useCurrentFrame(); return (t, dur = 0.5) => interpolate(f / FPS, [t, t + dur], [0, 1], { ...clamp, easing: ease }); };

const At = ({ x, y, w, h, children, style }) => <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, ...style }}>{children}</div>;
const Label = ({ x, y, size, color = INK, p = 1, font = SERIF, children, w = 1000, weight = 700 }) => (
  <At x={x} y={y + (1 - p) * 30} w={w} h={size * 1.4} style={{ textAlign: "center", fontFamily: font, fontWeight: weight, fontSize: size, color, opacity: p, lineHeight: 1.3 }}>{children}</At>
);
const Svg = ({ children }) => <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width="1" height="1">{children}</svg>;
const Stroke = ({ d, p, width = 7, color = ACC }) => <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" pathLength="1" strokeDasharray="1" strokeDashoffset={1 - p} opacity={p > 0 ? 1 : 0} />;

/** a crop of PS-630. The crop starts below the letterhead, so the emblem is never in frame. */
const Crop = ({ x, y, w, sx, sy, sw, sh, children }) => {
  const k = w / sw, h = sh * k;
  return (
    <At x={x} y={y} w={w} h={h} style={{ background: "#f3efe4", boxShadow: "0 22px 44px rgba(30,20,10,.38)" }}>
      <div style={{ position: "relative", width: w, height: h, overflow: "hidden" }}>
        <Img src={staticFile("order.jpg")} style={{ position: "absolute", width: 1920 * k, left: -sx * k, top: -sy * k, filter: "sepia(.18) contrast(1.06)" }} />
        {children && children(
          (ox, oy, ow, oh, p) => <div key={ox} style={{ position: "absolute", left: (ox - sx) * k, top: (oy - sy) * k, width: ow * k * p, height: oh * k, background: ACC, opacity: 0.28, mixBlendMode: "multiply" }} />,
          (ox, oy) => `${(ox - sx) * k} ${(oy - sy) * k}`, w, h)}
      </div>
    </At>
  );
};
/** one grade for every photograph: desaturated, vignette, printed dots, drop shadow. It never moves or scales. */
const Photo = ({ x, y, w, h, src, pos = "50% 50%" }) => (
  <At x={x} y={y} w={w} h={h} style={{ boxShadow: "0 26px 50px rgba(30,20,10,.45)", overflow: "hidden" }}>
    <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, filter: "grayscale(1) sepia(.22) contrast(1.08)" }} />
    <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(0,0,0,.28) 1.4px, transparent 1.8px)", backgroundSize: "7px 7px", mixBlendMode: "multiply" }} />
    <AbsoluteFill style={{ boxShadow: "inset 0 0 130px rgba(0,0,0,.6)" }} />
  </At>
);

// map: equirectangular projection of Natural Earth outlines (modern borders)
const LON0 = 14, LAT0 = 51, KX = 125, KY = KX / Math.cos((51 * Math.PI) / 180), MAP = { x: 1700, y: 3900 };
const geo = (lon, lat) => [MAP.x + (lon - LON0) * KX, MAP.y - (lat - LAT0) * KY];
const SITES = [["Grafeneck", 9.43, 48.4], ["Brandenburg", 12.56, 52.41], ["Hartheim", 14.12, 48.28], ["Sonnenstein", 13.95, 50.96], ["Bernburg", 11.73, 51.8], ["Hadamar", 8.05, 50.45]];
const CAMPS = [["Belzec", 23.46, 50.37], ["Sobibor", 23.59, 51.45], ["Treblinka", 22.05, 52.63]];

export const Film = ({ words, seconds, map }) => {
  const f = useCurrentFrame(), t = f / FPS, at = useAt();
  if (!words.length) return null;
  const c = {
    protect: cue(words, "To protect"), doctors: cue(words, "Doctors could"), law: cue(words, "and the law"), back: cue(words, "And he backdated"), oct: cue(words, "He signed in"), sep: cue(words, "September the"),
    targets: cue(words, "The targets"), by: cue(words, "By August"), count: cue(words, "70,273"), six: cue(words, "dead at six"), protests: cue(words, "Protests came"), halt: cue(words, "a halt"),
    anyway: cue(words, "The killing went"), then: cue(words, "Then many"), letter: cue(words, "It started with"),
  };
  // camera: [time, focus x, focus y, zoom, travel seconds]; a pair of equal keys is a hold
  const START = [620, 800, 1];
  const moves = [
    [c.doctors, 620, 800, 1.1, 0.6], [c.back, 620, 3200, 1, 0.65], [c.targets, 2500, 3300, 1, 0.65], [c.by, 1335, 4000, 1, 0.7],
    [c.six, 1335, 3990, 1.06, 1.6], [c.protests, 4200, 800, 1, 0.65], [c.anyway + 0.05, 4200, 3300, 1, 0.04], [c.then, 2150, 3850, 0.8, 0.7], [c.then + 1.5, 2300, 3850, 0.76, 1.0], [c.letter, ...START, 0.9],
  ];
  const keys = [[0, ...START]];
  for (const [time, x, y, z, dur] of moves) {
    const prev = keys[keys.length - 1], from = Math.max(prev[0] + 0.001, time - 0.25);
    keys.push([from, prev[1], prev[2], prev[3]], [from + dur, x, y, z]);
  }
  const [fx, fy, z] = [1, 2, 3].map((i) => interpolate(t, keys.map((k) => k[0]), keys.map((k) => k[i]), { ...clamp, easing: ease }));
  const count = Math.round(70273 * at(c.count - 0.2, 1.4));
  const mapOn = at(c.by - 0.3, 0.4) - at(c.protests - 0.2, 0.3) + at(c.then - 0.2, 0.4) - at(c.letter - 0.15, 0.3);
  const camps = t > c.then - 0.3;
  const caps = [];
  let cur = [];
  words.forEach((w, i) => {
    cur.push(w);
    const nx = words[i + 1];
    if (!nx || cur.length >= 3 || nx.sentence !== w.sentence || cur.map((x) => x.text).join(" ").length > 14) { caps.push(cur); cur = []; }
  });
  const cap = caps.filter((g) => g[0].start <= t + 0.05).pop();

  return (
    <AbsoluteFill style={{ background: PAPER, overflow: "hidden" }}>
      <div style={{ position: "absolute", transformOrigin: "0 0", transform: `translate(${540 - fx * z}px, ${860 - fy * z}px) scale(${z})` }}>
        <div style={{ opacity: 1 - mapOn }}>
        {/* A: the order */}
        <div style={{ position: "absolute", transform: `translateY(${(1 - at(0, 0.4)) * 60}px)` }}>
          <Label x={620} y={270} size={62}>Adolf Hitler, 1939</Label>
          <Crop x={620} y={800} w={960} sx={430} sy={690} sw={1460} sh={1170}>
            {(mark, xy, w, h) => (
              <>
                {mark(1610, 1248, 225, 62, at(c.law - 2.4, 0.35))}
                {mark(495, 1362, 200, 62, at(c.law - 2.0, 0.35))}
                <svg style={{ position: "absolute", left: 0, top: 0 }} width={w} height={h}>
                  <Stroke p={at(c.protect, 0.5)} d={`M ${xy(975, 1500)} C ${xy(1010, 1455)}, ${xy(1290, 1465)}, ${xy(1270, 1520)} C ${xy(1240, 1575)}, ${xy(990, 1570)}, ${xy(975, 1505)}`} />
                </svg>
              </>
            )}
          </Crop>
          <Label x={620} y={1245} size={52} color={ACC} p={at(c.protect + 0.3)}>“Gnadentod”: a “mercy death”</Label>
        </div>
        {/* B: the date */}
        <Crop x={620} y={2910} w={900} sx={1225} sy={95} sw={640} sh={100} />
        <Svg>
          <Stroke p={at(c.back + 0.2, 0.6)} d="M 300 2905 C 330 2810, 930 2800, 945 2910 C 950 3005, 300 3015, 300 2910" />
          <Stroke p={at(c.oct, 0.3)} color={INK} width={5} d="M 260 3310 L 980 3310" />
          <Stroke p={at(c.sep, 0.7)} d="M 880 3285 C 780 3120, 450 3120, 370 3280 M 370 3280 l 5 -55 M 370 3280 l 52 -22" />
        </Svg>
        <Label x={880} y={3380} size={50} p={at(c.oct)}>October: signed</Label>
        <Label x={360} y={3380} size={50} color={ACC} p={at(c.sep)}>1 Sept: dated</Label>
        <Label x={620} y={3500} size={40} font={SANS} weight={400} p={at(c.sep + 0.8)}>the day the war began</Label>
        {/* C: Hartheim */}
        <Photo x={2500} y={3100} w={900} h={1080} src="hartheim.jpg" />
        <Svg><Stroke p={at(c.targets + 0.6, 0.6)} d="M 2360 3755 L 2640 3755" /></Svg>
        <Label x={2500} y={3710} size={58}>Hartheim</Label>
        <Label x={2500} y={3790} size={30} font={SANS} weight={400}>one of six killing sites · photo 2005, CC BY-SA 2.5</Label>
        </div>
        <div style={{ opacity: mapOn }}>
        {/* D: the map */}
        <Svg>
          {map.map((r, i) => <path key={i} d={"M" + r.map(([a, b]) => geo(a, b).map(Math.round).join(" ")).join(" L") + "Z"} fill="#dbd0b5" stroke="#6f6553" strokeWidth="3" />)}
          {CAMPS.map(([n, lon, lat], i) => { const [x, y] = geo(lon, lat), [ox, oy] = geo(14.5, 50.9); return <Stroke key={n} p={at(c.then + 0.2 + i * 0.35, 0.8)} width={6} d={`M ${ox} ${oy} Q ${(ox + x) / 2} ${Math.min(oy, y) - 160} ${x} ${y}`} />; })}
        </Svg>
        {SITES.map(([n, lon, lat], i) => { const [x, y] = geo(lon, lat), p = at(c.by + 0.4 + i * 0.28, 0.25); return (
          <React.Fragment key={n}>
            <At x={x} y={y} w={30 * p} h={30 * p} style={{ borderRadius: 30, background: ACC, border: "4px solid #f3efe4" }} />
            <Label x={x} y={y + (n === "Brandenburg" ? -44 : 44)} size={36} p={camps ? 0 : p} w={400}>{n}</Label>
          </React.Fragment>); })}
        {CAMPS.map(([n, lon, lat], i) => { const [x, y] = geo(lon, lat), p = at(c.then + 0.9 + i * 0.35, 0.3); return (
          <React.Fragment key={n}>
            <At x={x} y={y} w={26 * p} h={26 * p} style={{ background: INK, transform: "rotate(45deg)" }} />
            <Label x={x} y={y + (n === "Belzec" ? 46 : -46)} size={40} p={p} w={400}>{n}</Label>
          </React.Fragment>); })}
        {t < c.then - 0.3 && <Label x={1420} y={3340} size={150} color={ACC} p={at(c.count - 0.2, 0.3)}>{count.toLocaleString("en-US")}</Label>}
        {t < c.then - 0.3 && <Label x={1420} y={3460} size={40} font={SANS} weight={400} p={at(c.count + 0.3)}>the program’s own count, to August 1941</Label>}
        <Label x={2000} y={4300} size={30} font={SANS} weight={400}>modern borders</Label>
        </div>
        <div style={{ opacity: 1 - mapOn }}>
        {/* E: the halt */}
        <Label x={4200} y={420} size={84} color={ACC} p={at(c.protests)}>3 August 1941</Label>
        <Label x={4200} y={545} size={46} p={at(c.protests + 0.25)}>Bishop von Galen preaches against it</Label>
        <Svg><Stroke p={at(c.protests + 0.6, 0.6)} color={INK} width={5} d="M 4200 640 L 4200 880" /><Stroke p={at(c.anyway - 0.55, 0.4)} width={12} d="M 3940 1080 L 4460 1060" /></Svg>
        <Label x={4200} y={970} size={84} p={at(c.halt - 0.4)}>Late August</Label>
        <Label x={4200} y={1070} size={46} p={at(c.halt)}>Hitler orders a halt</Label>
        {/* F: Hadamar */}
        <Photo x={4200} y={3100} w={940} h={1080} src="hadamar.jpg" pos="50% 40%" />
        <Label x={4200} y={3710} size={44}>Dr Wahlmann and nurse Willig</Label>
        <Label x={4200} y={3790} size={30} font={SANS} weight={400}>Hadamar, April 1945 · both convicted that year · US Army photo</Label>
        </div>
      </div>
      {/* the page itself: printed dots and grain, fixed to the screen */}
      <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(60,45,20,.16) 1.2px, transparent 1.6px)", backgroundSize: "9px 9px", mixBlendMode: "multiply" }} />
      <AbsoluteFill style={{ opacity: 0.22, mixBlendMode: "multiply" }}>
        <svg width="1080" height="1920"><filter id="g"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={f % 12} /><feColorMatrix type="saturate" values="0" /></filter><rect width="1080" height="1920" filter="url(#g)" opacity="0.55" /></svg>
      </AbsoluteFill>
      <AbsoluteFill style={{ boxShadow: "inset 0 0 260px rgba(50,35,15,.4)" }} />
      {cap && t <= cap[cap.length - 1].end + 0.3 && (
        <div style={{ position: "absolute", top: 1385, width: 1080, textAlign: "center" }}>
          <span style={{ background: INK, color: "#fbf7ec", fontFamily: SANS, fontWeight: 700, fontSize: 62, padding: "10px 26px", whiteSpace: "nowrap" }}>{cap.map((w) => w.text).join(" ")}</span>
        </div>
      )}
      <Audio src={staticFile("mix.wav")} />
    </AbsoluteFill>
  );
};
