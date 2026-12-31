// The shot list. Each shot starts on a spoken phrase and lasts until the next one. draw(u, s, d): u = 0..1 through the shot,
// s = seconds since the shot started, d = its length. q(phrase) = seconds since shot start at which the phrase is spoken.
'use strict';
let q = () => 0;
const on = (phrase, s, dur = 0.8, off = 0) => out3((s - q(phrase) - off) / dur);
function move(u, a, b) {
  const k = 0.7 * u + 0.3 * sm(u);   // never comes to rest inside a shot
  cam = { x: lerp(a[0], b[0], k), y: lerp(a[1], b[1], k), z: lerp(a[2], b[2], k), r: lerp(a[3] || 0, b[3] || 0, k) };
}
const still = () => { cam = { x: 0, y: 0, z: 0, r: 0 }; };

function wash(color, a) { ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = color; ctx.fillRect(0, 0, W, H); ctx.restore(); }
function room(key, o = {}) { backdrop(key, o); wash(C.bg, o.wash === undefined ? 0.25 : o.wash); }
function side(x, a = 0.86) {   // screen-space scrim so type reads over photographs
  const g = ctx.createLinearGradient(x < W / 2 ? 0 : W, 0, x < W / 2 ? W * 0.62 : W * 0.38, 0);
  g.addColorStop(0, `rgba(10,9,11,${a})`); g.addColorStop(1, 'rgba(10,9,11,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
function rows(lines, X, Y, Z, size, o = {}) { lines.forEach((l, i) => label(l, X, Y + i * size * 1.18, Z, size, o)); }
function pill(g, str, x, y, color, a = 1) {
  g.save(); g.globalAlpha *= a; g.font = '500 26px JB'; const w = g.measureText(str).width + 36;
  g.strokeStyle = color; g.lineWidth = 2; g.beginPath(); g.roundRect(x - w / 2, y - 22, w, 44, 22); g.stroke();
  text(g, str, x, y + 1, 26, { font: 'JB', color, shadow: false }); g.restore();
}
function node(X, Y, Z, str, a, color = C.text, w = 420) {
  plane(X, Y + (1 - a) * 30, Z, (g) => { panel(g, w, 120, { stroke: color }); text(g, str, 0, 2, 40, { color }); }, { alpha: a });
}
function arrow(g, x0, y0, x1, y1, u, color, w = 6) {
  path(g, [[x0, y0], [x1, y1]], u, color, w);
  if (u > 0.95) { const an = Math.atan2(y1 - y0, x1 - x0); path(g, [[x1 - 22 * Math.cos(an - 0.45), y1 - 22 * Math.sin(an - 0.45)], [x1, y1], [x1 - 22 * Math.cos(an + 0.45), y1 - 22 * Math.sin(an + 0.45)]], 1, color, w); }
}
// an abstract seated/standing figure, never a face
function figure(g, x, y, k, color) {
  g.fillStyle = color; g.beginPath(); g.arc(x, y - 92 * k, 26 * k, 0, 7); g.fill();
  g.beginPath(); g.moveTo(x - 48 * k, y + 30 * k); g.quadraticCurveTo(x - 46 * k, y - 62 * k, x, y - 60 * k); g.quadraticCurveTo(x + 46 * k, y - 62 * k, x + 48 * k, y + 30 * k); g.fill();
}
// photographs hanging at different depths, the camera passing between them
function gallery(u, keys, o = {}) {
  move(u, o.a || [-240, 0, 0, -0.008], o.b || [240, -20, 220, 0.008]);
  room(o.bg || keys[0], { blur: 14 });
  const slots = [[-470, 30, 1150, 520, -0.035], [430, -60, 1320, 500, 0.03], [0, 90, 940, 500, 0.006], [-980, -190, 1650, 520, 0.02], [960, 210, 1550, 480, -0.025]];
  const order = [3, 4, 1, 0, 2];
  order.filter((i) => i < keys.length).forEach((i) => { const [x, y, z, h, r] = slots[i]; print(keys[i], x, y, z, h, { rot: r, grade: o.grade, maxw: 760 }); });
}
// one large photograph held as a print that the camera circles past, with foreground light
function feature(u, key, o = {}) {
  move(u, o.a || [-110, 10, 0, 0], o.b || [110, -10, 150, 0]);
  room(key, { blur: 16 });
  print(key, o.x || 0, o.y || 0, 1060, o.h || 830, { grade: o.grade, rot: o.rot || 0.006, maxw: o.maxw || 1500 });
}
// person separated from their surroundings: blurred room behind, sharp figure in front, two depths
function person(u, key, o = {}) {
  move(u, o.a || [-90, 0, 0, 0], o.b || [90, -14, 130, 0]);
  room(o.bg || key, { blur: o.blur === undefined ? 9 : o.blur, grade: o.bggrade || 'dim', wash: 0.12, Z: 1900 });
  if (o.behind) o.behind();
  cutout(key, o.x || 0, o.y || 640, 1100, o.h || 1180, { grade: o.grade || 'warm', rim: o.rim || 'rgba(240,169,92,0.35)' });
}

const SHOTS = [
// ---- The song
['@0', (u, s) => { move(u, [0, 0, -120], [0, -30, 260]); room('record', { blur: 6 }); print('record', 0, 20, 1100, 780, { grade: 'warm', maxw: 1400 });
  for (let i = 0; i < 4; i++) { const p = ((s * 0.33 + i * 0.25) % 1); plane(260, 10, 1000, (g) => { g.strokeStyle = `rgba(240,169,92,${0.5 * (1 - p)})`; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, 60 + p * 420, -0.9, 0.9); g.stroke(); }); } }],
['You haven\'t heard', (u) => feature(u, 'listen', { a: [-150, 20, 0], b: [110, -10, 200] })],
['A back seat', (u) => feature(u, 'car', { a: [-160, 0, 40], b: [140, 0, 160] })],
['A kitchen', (u) => feature(u, 'kitchen', { a: [140, 20, 0], b: [-90, -10, 190] })],
['Someone\'s laugh', (u) => feature(u, 'friends', { a: [0, 40, 260], b: [0, -20, 0] })],
['It feels warm', (u, s) => { gallery(u, ['family', 'lake', 'child']); wash('#1a2436', 0.5 * on('it aches', s, 1.2)); }],
['You want to go back', (u) => person(u, 'window', { x: -300, grade: 'cool', rim: 'rgba(143,180,216,0.4)', bg: 'lake' })],
['Why would a mind', (u, s) => { move(u, [0, 0, -60], [0, 0, 180]); room('swing', { blur: 3, grade: 'cool', wash: 0.35 }); motes(s, 4, 60, '190,210,240');
  rows(['Why does something that hurts'], 0, -80, 1000, 70, { alpha: on('Why would', s) }); label('feel so good?', 0, 50, 940, 120, { color: C.amber, weight: 700, alpha: on('feel so good', s) });
  label('And is it good for you?', 0, 220, 1000, 52, { color: C.dim, alpha: on('actually good', s) }); }],
// ---- A disease
['In 1688', (u, s) => { move(u, [-200, 0, 0], [120, 0, 200]); room('alps', { blur: 4 }); plane(430, 0, 1100, (g) => { panel(g, 620, 780, { fill: '#e6dfd2' }); ['DISSERTATIO MEDICA', 'de', 'NOSTALGIA', '', 'Johannes Hofer', 'MDCLXXXVIII'].forEach((l, i) => text(g, l, 0, -250 + i * 100, i === 2 ? 70 : 38, { color: '#2a2124', shadow: false, weight: i === 2 ? 700 : 500 })); text(g, 'modern typographic card, not a facsimile', 0, 345, 22, { font: 'JB', color: '#6d646a', shadow: false }); }, { rot: 0.02 }); side(0);
  label('1688', -420, -140, 940, 250, { weight: 700, color: C.amber, alpha: on('1688', s) }); label('Johannes Hofer', -420, 40, 960, 66, { alpha: on('Johannes', s) });
  label('a young medical doctor', -420, 120, 960, 40, { color: C.dim, alpha: on('Johannes', s, 1) }); }],
['joined two Greek words', (u, s) => { move(u, [0, 0, -40], [0, -10, 150]); room('alps', { blur: 2, wash: 0.45 });
  const a = on('nostos', s), b = on('algos', s), m = on('Nostalgia', s, 1.1);
  label('νόστος', -400 + 180 * m, -120, 1000, 110, { alpha: a, color: C.cool }); label('nostos · return', -400 + 180 * m, -20, 1000, 40, { alpha: a * (1 - m * 0.4), color: C.dim });
  label('ἄλγος', 400 - 180 * m, -120, 1000, 110, { alpha: b, color: C.rose }); label('algos · pain', 400 - 180 * m, -20, 1000, 40, { alpha: b * (1 - m * 0.4), color: C.dim });
  label('nostalgia', 0, 170 + 40 * (1 - m), 900, 190, { weight: 700, alpha: m, color: C.amber }); }],
['The pain of wanting', (u, s) => { feature(u, 'soldiers', { grade: 'paint', a: [-150, 30, 0], b: [130, -30, 240] }); wash(C.bg, 0.25 * on('he meant a disease', s));
  label('a disease', 0, 340, 900, 110, { weight: 700, color: C.rose, alpha: on('a disease', s) }); }],
['For the next two centuries', (u, s) => { move(u, [-420, 0, 0], [360, -10, 120]); room('alps', { blur: 5 });
  print('soldiers', -520, -20, 1250, 620, { grade: 'paint', rot: -0.02, maxw: 900 }); print('alps', 560, 40, 1050, 520, { grade: 'warm', rot: 0.025, maxw: 800 });
  label('Swiss soldiers,', 40, -330, 860, 56, { alpha: on('Swiss', s) }); label('far from the Alps', 40, -262, 860, 56, { alpha: on('far from', s), color: C.amber }); }],
['The symptoms included', (u, s) => { move(u, [-90, 0, 0], [90, 0, 140]); room('doctor', { blur: 7 });
  [['bouts of weeping', 'weeping', -520], ['irregular heartbeat', 'irregular', 0], ['refusing to eat', 'refusing', 520]].forEach(([t, k, x], i) => {
    const a = on(k, s); plane(x, -40 + (1 - a) * 60, 1000 + (i % 2) * 90, (g) => { panel(g, 460, 420);
      g.strokeStyle = C.amber; g.lineWidth = 6;
      if (i === 0) for (let j = 0; j < 3; j++) { const p = (s * 0.5 + j / 3) % 1; g.fillStyle = `rgba(143,180,216,${1 - p})`; g.beginPath(); g.arc(-40 + j * 40, -110 + p * 150, 12, 0, 7); g.fill(); }
      if (i === 1) { const beat = [[-180, -30], [-110, -30], [-90, -100], [-60, 50], [-35, -30], [10, -30], [25, -70], [40, -5], [55, -30], [95, -30], [115, -130], [145, 40], [165, -30], [185, -30]]; path(g, beat, (s * 0.45) % 1.15, C.rose, 7); }
      if (i === 2) { g.beginPath(); g.arc(0, -40, 90, 0, 7); g.stroke(); g.beginPath(); g.arc(0, -40, 55, 0, 7); g.stroke(); path(g, [[-120, 70], [120, -150]], on('refusing', s, 1.4), C.rose, 9); }
      text(g, t, 0, 140, 40); }, { alpha: a }); }); motes(s, 8, 40); }],
['People blamed demons', (u, s) => { move(u, [160, 30, 0], [-160, -20, 200]); room('doctor', { blur: 9 });
  print('cows', 330, 30, 1050, 620, { grade: 'warm', rot: 0.015, maxw: 860, alpha: on('cowbells', s, 0.9) });
  print('doctor', -480, -20, 1200, 600, { grade: 'warm', rot: -0.02, maxw: 700 });
  label('blamed on: demons', -430, 330, 940, 46, { alpha: on('demons', s) }); label('air pressure', 40, 392, 920, 46, { alpha: on('air pressure', s), color: C.cool }); label('cowbells', 440, 330, 900, 56, { alpha: on('cowbells', s), color: C.amber }); }],
['In armies', (u, s) => { feature(u, 'letter', { grade: 'paint', a: [0, -40, 260], b: [60, 30, 0] }); label('people were said to die of it', 0, 350, 920, 54, { alpha: on('die of it', s) }); }],
['Later, it was filed', (u, s) => { move(u, [-560, 0, 0], [640, 0, 40]); room('doctor', { blur: 12 });
  plane(0, 60, 1000, (g) => { path(g, [[-1100, 0], [1300, 0]], 0.25 + 0.75 * clamp(s / (q('to be cured') + 0.5)), C.line, 4); });
  [['1688', 'a new disease', -760, 'Later'], ['later', 'a mental disorder', -120, 'mental'], ['then', 'a kind of depression', 520, 'depression'], ['for centuries', 'something to cure', 1100, 'cured']].forEach(([y, t, x, k], i) => {
    const a = i === 0 ? 1 : on(k, s); plane(x, 60, 1000, (g) => { dot(g, 0, 0, 16, C.amber); text(g, y, 0, -70, 44, { font: 'JB', color: C.dim }); text(g, t, 0, 80 + (1 - a) * 20, 50); }, { alpha: a }); }); motes(s, 2, 40); }],
// ---- Not homesickness
['Today, researchers use', (u, s) => { gallery(u, ['window', 'family', 'friends', 'dance', 'grandma']); wash(C.bg, 0.45);
  label('a sentimental longing', 0, -90, 760, 66, { alpha: on('sentimental', s) }); label('for your own past', 0, -10, 760, 66, { alpha: on('your own past', s), color: C.amber });
  ['places', 'people', 'moments', 'a version of your life'].forEach((w, i) => label(w, -420 + i * 280, 150, 780, 34, { font: 'JB', color: C.dim, alpha: on(['only a place', 'people', 'moments', 'a whole version'][i], s) })); }],
['And it\'s ordinary', (u, s) => { move(u, [-60, 0, -40], [60, 0, 110]); room('students', { blur: 8 }); side(0);
  const k = 82 * clamp((s - q('more than eighty') + 0.3) / 2.2);
  plane(360, -20, 1000, (g) => { for (let i = 0; i < 100; i++) { const x = (i % 10 - 4.5) * 68, y = (Math.floor(i / 10) - 4.5) * 68; dot(g, x, y, 22, i < k ? C.amber : '#3a3539'); } });
  label('more than 80%', -470, -110, 960, 108, { weight: 700, color: C.amber, alpha: on('eighty percent', s) }); label('of British undergraduates', -470, 10, 960, 42, { alpha: on('British', s) }); label('said: at least once a week', -470, 70, 960, 42, { alpha: on('once a week', s), color: C.dim }); }],
['When researchers read', (u, s) => { gallery(u, ['oldphotos', 'letter', 'family'], { a: [-200, 20, 0], b: [200, -20, 200] }); wash(C.bg, 0.25 * on('the same things', s)); }],
['Family, friends, partners', (u, s) => { move(u, [-260, 0, 0], [260, 0, 160]); room('family', { blur: 14 });
  print('family', -760, -40, 1150, 500, { rot: -0.03, maxw: 620, alpha: on('Family', s, 0.5) }); print('friends', -40, 60, 1250, 520, { rot: 0.02, maxw: 640, alpha: on('friends', s, 0.5) }); print('couple', 700, -50, 1100, 500, { rot: -0.015, maxw: 600, alpha: on('partners', s, 0.5) });
  label('family · friends · partners', 0, 370, 900, 48, { font: 'JB' }); }],
['Birthdays, holidays', (u, s) => { move(u, [240, -20, 80], [-240, 20, 180]); room('lake', { blur: 6 });
  print('child', -620, 0, 1100, 560, { rot: 0.02, maxw: 700, alpha: on('Birthdays', s, 0.5) }); print('xmas', 90, -40, 1300, 540, { rot: -0.02, maxw: 700, alpha: on('holidays', s, 0.5) }); print('lake', 660, 70, 980, 480, { rot: 0.03, maxw: 640, alpha: on('sunset', s, 0.5) }); }],
['And almost always', (u, s) => { move(u, [0, 0, -100], [0, 0, 150]); room('friends', { blur: 16, wash: 0.55 }); motes(s, 6, 50);
  plane(0, 40, 1000, (g) => { glow(g, 0, -30, 260, 'rgba(240,169,92,0.5)');
    for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + i * Math.PI / 3 + 0.5 + s * 0.04, x = Math.cos(a) * 520, y = Math.sin(a) * 300, k = on('surrounded', s, 0.8, i * 0.12);
      path(g, [[x * 0.22, y * 0.22], [x * 0.82, y * 0.82]], k, C.line, 4); g.globalAlpha = k; figure(g, x, y, 1.05, C.cool); g.globalAlpha = 1; }
    figure(g, 0, 20, 1.7, C.amber); text(g, 'you', 0, 110, 40, { font: 'JB' }); }); }],
['Many stories held', (u, s) => { person(u, 'window', { x: 380, grade: 'bw', bg: 'swing', rim: 'rgba(143,180,216,0.3)' }); side(0, 0.75);
  label('a separation', -460, -80, 960, 62, { alpha: on('separation', s), color: C.cool }); label('sometimes, a death', -460, 30, 960, 62, { alpha: on('death', s), color: C.cool }); }],
['Yet there were far', (u, s) => { move(u, [-80, 0, 0], [80, 0, 130]); room('oldphotos', { blur: 12 });
  const turn = on('something went wrong', s, 2.6);
  plane(0, 40, 1000, (g) => { panel(g, 1400, 620); text(g, 'how a nostalgic story often runs', 0, -250, 36, { font: 'JB', color: C.dim });
    path(g, [[-600, 20], [-380, -10], [-180, 170]], on('the story turned', s, 1.2), C.cool, 10);
    path(g, [[-180, 170], [20, 150], [220, -20], [420, -130], [600, -150]], on('made right', s, 1.4), C.amber, 10);
    text(g, 'something went wrong', -200, 235, 38, { color: C.cool }); g.globalAlpha = on('made right', s); text(g, 'then it was made right', 370, -210, 38, { color: C.amber }); g.globalAlpha = 1; });
  label('warm feelings far outnumbered painful ones', 0, 440, 940, 40, { alpha: on('warm feelings', s), color: C.dim }); }],
['Happy and sad', (u, s) => { move(u, [0, 30, -60], [0, -20, 130]); room('dance', { blur: 9, grade: 'dim' }); motes(s, 9);
  plane(0, 0, 1000, (g) => { const k = on('Happy', s, 1.4);
    glow(g, -240 + 150 * k, 0, 420, 'rgba(240,169,92,0.75)'); glow(g, 240 - 150 * k, 0, 420, 'rgba(120,165,220,0.7)');
    path(g, curve((v) => -60 - Math.sin(v * 9 + s * 2) * 46, -600, 600), k, C.amber, 8); path(g, curve((v) => 60 + Math.sin(v * 9 + s * 2 + 2) * 40, -600, 600), on('sad', s, 1.4), C.cool, 8); });
  label('happy', -560, -200, 940, 80, { color: C.amber, weight: 700 }); label('sad', 560, 220, 940, 80, { color: C.cool, weight: 700, alpha: on('sad', s) });
  label('at the same time', 0, 330, 920, 50, { alpha: on('same time', s) }); }],
// ---- When it arrives
['So when does it come', (u) => feature(u, 'lonely', { grade: 'cool', a: [-160, 0, 0], b: [90, -10, 190] })],
['the most common answer', (u, s) => { feature(u, 'worry', { grade: 'bw', x: 420, h: 760, maxw: 760, a: [-60, 0, 0], b: [110, 0, 120] }); side(0);
  label('“when I feel bad”', -430, -80, 940, 80, { alpha: on('I feel bad', s) }); label('most often: when I feel lonely', -430, 70, 940, 46, { color: C.amber, alpha: on('lonely', s) }); }],
['The researchers tested', (u, s) => { move(u, [-120, 0, 0], [120, -10, 130]); room('students', { blur: 9 });
  [['a devastating tsunami', 'tsunami', -500, C.cool], ['neutral news', 'neutral', 0, C.dim], ['cheerful news', 'cheerful', 500, C.amber]].forEach(([t, k, x, c], i) => {
    const a = on(k, s), hit = i === 0 ? on('missing more', s) : 0;
    plane(x, -60, 1000 - hit * 80, (g) => { panel(g, 450, 330, { stroke: hit ? C.amber : undefined }); text(g, 'students read about', 0, -100, 28, { font: 'JB', color: C.dim });
      for (let j = 0; j < 5; j++) { g.fillStyle = '#57514d'; g.fillRect(-160, -40 + j * 34, 320 - (j % 3) * 50, 10); } text(g, t, 0, 140, 36, { color: c }); }, { alpha: a }); });
  label('then reported missing more of their past', -340, 230, 920, 44, { color: C.amber, alpha: on('missing more', s) }); }],
['In another study', (u, s) => { move(u, [100, 0, 0], [-100, 0, 150]); room('lonely', { blur: 12 });
  [[-420, 'told: “you are lonely”', 6, C.amber, 'lonely became'], [420, 'told: “you are not”', 2, C.dim, 'told they weren']].forEach(([x, t, n, c, k]) => {
    plane(x, 0, 1000, (g) => { panel(g, 660, 520); text(g, t, 0, -195, 40);
      for (let j = 0; j < n; j++) { const a = on('more nostalgic', s, 0.6, j * 0.18 - 0.6); g.globalAlpha = a; g.fillStyle = c; g.beginPath(); g.roundRect(-200 + (j % 3) * 140, -120 + Math.floor(j / 3) * 130 + (1 - a) * 20, 120, 100, 8); g.fill(); g.globalAlpha = 1; }
      text(g, n > 3 ? 'more nostalgic' : 'less nostalgic', 0, 195, 38, { color: c }); }); });
  label('schematic of the direction of the effect, not measured values', 0, 370, 1000, 26, { font: 'JB', color: C.dim }); }],
['Then came a twist', (u, s) => { move(u, [-90, 10, -30], [90, -10, 110]); room('window', { blur: 16, grade: 'dim' });
  node(-600, 0, 1000, 'loneliness', 1, C.cool, 360); node(0, -250, 1000, 'feeling supported', on('less support', s), C.text, 480); node(0, 250, 1000, 'nostalgia', on('stirred nostalgia', s), C.amber, 360);
  plane(0, 0, 1000, (g) => { arrow(g, -440, -55, -250, -215, on('less support', s), C.cool); arrow(g, -440, 55, -190, 230, on('stirred nostalgia', s), C.amber); arrow(g, 40, 185, 40, -185, on('more supported', s), C.amber);
    g.globalAlpha = on('less support', s); text(g, 'lowers', -430, -170, 38, { color: C.cool }); g.globalAlpha = on('stirred', s); text(g, 'stirs', -390, 190, 38, { color: C.amber }); g.globalAlpha = on('more supported', s); text(g, 'lifts it again', 180, 0, 38, { color: C.amber }); g.globalAlpha = 1; });
  label('Zhou and colleagues, 2008', 560, 330, 1000, 30, { font: 'JB', color: C.dim }); }],
['As if the mind', (u, s) => { move(u, [0, 0, -40], [0, -20, 260]); room('kitchen', { blur: 14, grade: 'dim' });
  ['grandma', 'friends', 'child', 'family'].forEach((k, i) => { const a = on('reaches into memory', s, 1.2, i * 0.35); print(k, [-640, 620, -330, 330][i], [-150, -110, 200, 190][i] + (1 - a) * 80, [1300, 1200, 1050, 980][i], 360, { rot: [-0.04, 0.035, 0.02, -0.02][i], maxw: 520, alpha: a }); });
  motes(s, 3, 60); }],
['Even the temperature', (u, s) => { feature(u, 'snow', { grade: 'cool', a: [-130, 0, 0], b: [110, 20, 190] }); motes(s, 12, 140, '225,235,255', 0.7);
  label('2012', -640, -380, 940, 46, { font: 'JB', alpha: on('2012', s) }); }],
['people reported more nostalgia', (u, s) => { move(u, [-90, 0, 0], [90, 0, 130]); room('snow', { blur: 7, grade: 'cool' }); motes(s, 12, 90, '225,235,255', 0.6);
  plane(-420, 0, 1000, (g) => { panel(g, 300, 640); const lv = 0.75 - 0.55 * on('colder days', s, 2); g.fillStyle = '#2d2a30'; g.beginPath(); g.roundRect(-28, -250, 56, 430, 28); g.fill(); g.fillStyle = C.cool; g.beginPath(); g.roundRect(-28, 180 - 430 * lv, 56, 430 * lv, 28); g.fill(); dot(g, 0, 210, 62, C.cool); });
  label('colder day', 140, -150, 940, 68, { alpha: on('colder days', s), color: C.cool }); label('cold room', 140, -40, 940, 68, { alpha: on('cold room', s), color: C.cool }); label('→ more nostalgia', 200, 110, 920, 80, { alpha: on('cold room', s), color: C.amber, weight: 700 }); }],
['And people who had just', (u, s) => { feature(u, 'mug', { x: 420, h: 700, maxw: 900, a: [-90, 0, 0], b: [90, -10, 110] }); side(0); label('the room felt warmer', -470, -90, 960, 56, { alpha: on('warmer', s) }); label('painful cold: tolerated longer', -470, 20, 960, 44, { alpha: on('painful cold', s), color: C.cool }); }],
['The effect is small', (u, s) => { feature(u, 'mug', { a: [120, 0, 120], b: [-120, -10, 0] }); label('“a warm memory”', 0, 360, 900, 80, { alpha: on('warm memory', s), color: C.amber }); }],
// ---- What it does
['In experiments, people', (u, s) => { move(u, [-60, 0, -40], [60, 0, 120]); room('grandma', { blur: 10 }); motes(s, 5, 50);
  plane(0, 0, 1000, (g) => { glow(g, 0, 0, 360, 'rgba(240,169,92,0.55)');
    [['positive feeling', 'positive feeling', -620, -180], ['self regard', 'better of themselves', 620, -180], ['loved', 'felt more loved', -620, 190], ['protected', 'protected', 620, 190], ['meaning', 'meaning', 0, -360], ['optimism', 'optimism', 0, 370]].forEach(([t, k, x, y]) => {
      const a = on(k, s); path(g, [[0, 0], [x * 0.72, y * 0.72]], a, C.line, 4); g.save(); g.globalAlpha = a; g.translate(x, y); panel(g, 360, 100, { stroke: C.amber }); text(g, t, 0, 2, 38); g.restore(); });
    dot(g, 0, 0, 120, '#2a2124'); text(g, 'a nostalgic', 0, -22, 34, { color: C.amber }); text(g, 'memory', 0, 26, 34, { color: C.amber }); }); }],
['It may also stitch', (u, s) => { move(u, [-380, 0, 0], [380, 0, 60]); room('oldphotos', { blur: 11 });
  print('child', -760, 0, 1100, 420, { grade: 'bw', maxw: 460 }); print('teen', 0, -30, 1100, 420, { grade: 'warm', maxw: 460 }); print('window', 760, 0, 1100, 420, { grade: 'cool', maxw: 460 });
  plane(0, 0, 1060, (g) => path(g, curve((v) => Math.sin(v * 6.3) * 90, -780, 780), clamp(s / (q('one story') + 0.6)), C.amber, 7));
  ['then', 'between', 'now'].forEach((t, i) => label(t, -760 + i * 760, 300, 1100, 46, { font: 'JB', color: C.dim }));
  label('5 studies · 1,074 people', 0, -360, 980, 52, { alpha: on('five studies', s) }); label('one story', 0, 420, 980, 60, { alpha: on('one story', s), color: C.amber }); }],
['And it isn\'t only', (u, s) => { move(u, [-160, 0, -30], [160, 0, 140]); room('newyear', { blur: 10 });
  plane(0, 20, 1050, (g) => { for (let i = 0; i < 29; i++) { const c = i % 10, r = Math.floor(i / 10), x = (c - 4.5) * 150 + (r % 2) * 60, y = (r - 1) * 130 - 20, a = on('countries', s, 0.5, i * 0.05 - 1.2);
    glow(g, x, y, 60, 'rgba(240,169,92,0.8)', a); g.globalAlpha = 0.25 + 0.75 * a; dot(g, x, y, 14, C.amber); g.globalAlpha = 1; } });
  label('2,606 young adults', 0, -320, 940, 80, { alpha: on('two thousand', s, 0.8, -0.2), weight: 700 }); label('28 countries and Hong Kong · 2024', 0, 300, 940, 44, { alpha: on('countries', s), font: 'JB' }); }],
['Recalling a nostalgic memory raised', (u, s) => { gallery(u, ['europe', 'thanksgiving', 'dance', 'grandma', 'friends'], { a: [260, 0, 60], b: [-260, 0, 230] }); wash(C.bg, 0.35);
  ['connectedness', 'continuity', 'meaning'].forEach((t, i) => label(t, 0, -130 + i * 120, 720, 62, { alpha: on(t, s), color: i === 1 ? C.amber : C.text })); }],
['Meaning is part', (u, s) => { feature(u, 'worry', { grade: 'bw', a: [-90, 0, 0], b: [90, -10, 160] }); label('when life’s meaning is put in doubt', 0, 360, 920, 52, { alpha: on('doubt', s) }); }],
['they turned more nostalgic', (u, s) => { feature(u, 'oldphotos', { a: [-120, 30, 0], b: [100, -30, 220] }); label('2011', -680, -390, 940, 44, { font: 'JB' });
  label('did any of it matter?', 0, 330, 880, 90, { alpha: on('did any of it', s), color: C.amber }); }],
// ---- The song again
['Back to that song', (u) => feature(u, 'cassette', { a: [150, 0, 0], b: [-120, 0, 230] })],
['people heard clips', (u) => feature(u, 'record', { a: [130, 0, 180], b: [-110, -10, 0] })],
['The more personally meaningful', (u, s) => { move(u, [-60, 0, -60], [80, -10, 120]); room('record', { blur: 14 });
  plane(-160, 30, 1000, (g) => { brain(g, s, on('dorsal', s, 1.2), 0.45 + 0.55 * clamp(s / 6)); });
  label('dorsal medial', 600, -170, 970, 52, { alpha: on('dorsal', s), color: C.amber }); label('prefrontal cortex', 600, -104, 970, 52, { alpha: on('dorsal', s), color: C.amber });
  label('linked to thinking about yourself', 560, 60, 970, 32, { alpha: on('thinking about yourself', s) }); label('schematic · inner surface of one hemisphere', -160, 420, 1000, 26, { font: 'JB', color: C.dim }); }],
['Songs that felt nostalgic', (u, s) => { gallery(u, ['dance', 'record', 'teen', 'cassette'], { a: [220, 10, 0], b: [-220, -10, 180] }); wash(C.bg, 0.4);
  [['familiar', 'familiar'], ['tied to your own life', 'your own life'], ['joy and sadness together', 'joy and sadness']].forEach(([t, k], i) => label(t, 0, -130 + i * 120, 740, 58, { alpha: on(k, s), color: i === 2 ? C.amber : C.text })); }],
['Smells can do it', (u, s) => { feature(u, 'scent', { a: [-130, 20, 0], b: [110, -20, 200] });
  for (let i = 0; i < 5; i++) plane(-500 + i * 60, 0, 850, (g) => path(g, curve((v) => 330 - v * 640 - 0, 0, 1).map((p, j) => [Math.sin(j / 9 + s * 1.6 + i) * (24 + j * 0.5) + i * 22, 330 - j * 8]), clamp(s / 2.5 - i * 0.1), 'rgba(255,225,190,0.35)', 5)); }],
['And in a survey', (u, s) => { move(u, [-90, 0, -30], [90, 0, 110]); room('teen', { blur: 9 });
  plane(0, 0, 1000, (g) => { panel(g, 1500, 680); text(g, 'when the remembered songs date from', 0, -280, 34, { font: 'JB', color: C.dim });
    const f = (v) => 210 - 90 * v - 330 * Math.exp(-Math.pow((v - 0.22) / 0.11, 2));
    g.fillStyle = 'rgba(240,169,92,0.14)'; g.fillRect(-650 + 1300 * 0.12, -230, 1300 * 0.2, 470);
    path(g, curve((x) => f((x + 650) / 1300), -650, 650), clamp((s - 0.3) / 3), C.amber, 9);
    path(g, [[-660, 240], [660, 240]], 1, C.line, 4); text(g, 'childhood', -560, 285, 32, { color: C.dim }); text(g, 'teens', -650 + 1300 * 0.22, 285, 36, { color: C.amber }); text(g, 'later life', 540, 285, 32, { color: C.dim });
    text(g, 'illustrative shape, not the study’s data', 330, -210, 26, { font: 'JB', color: C.dim }); });
  label('4,824 people · 102 countries', 0, 430, 960, 46, { alpha: on('five thousand', s) }); }],
// ---- The edited past
['But here is the catch', (u, s) => { gallery(u, ['oldphotos', 'europe', 'family'], { grade: 'bw', a: [0, 0, 230], b: [0, 0, -40] }); wash('#000', 0.35);
  label('the past you long for', 0, -60, 760, 70, { alpha: on('past you long', s) }); label('may not be the past you lived', 0, 40, 760, 70, { alpha: on('may not', s), color: C.rose }); }],
['In studies of a trip', (u, s) => { move(u, [-300, 0, 0], [300, 0, 90]); room('europe', { blur: 10 });
  [['europe', 'a trip to Europe', 'Europe', -720], ['thanksgiving', 'a Thanksgiving break', 'Thanksgiving', 0], ['bicycle', 'a bicycle tour', 'bicycle', 720]].forEach(([k, t, w, x], i) => {
    const a = on(w, s, 0.6); print(k, x, -70, 1150 + (i === 1 ? -80 : 0), 420, { maxw: 560, rot: [-0.02, 0.012, -0.012][i], alpha: a }); label(t, x, 230, 1100, 44, { alpha: a }); });
  label('remembered more positively than it was rated at the time', 0, 390, 960, 46, { alpha: on('more positively', s), color: C.amber }); }],
['Researchers called it', (u, s) => { person(u, 'couple', { x: 300, y: 620, h: 1050, bg: 'europe', rim: 'rgba(240,150,140,0.45)' }); side(0); label('the rosy view', -430, -40, 940, 110, { weight: 700, color: C.rose, alpha: on('rosy', s) }); label('Mitchell and colleagues, 1997', -430, 80, 940, 34, { font: 'JB', color: C.dim }); }],
['And memory treats', (u, s) => { move(u, [-80, 0, -30], [80, 0, 120]); room('window', { blur: 15 });
  plane(0, 0, 1000, (g) => { panel(g, 1500, 660); path(g, [[-620, 220], [640, 220]], 1, C.line, 4); path(g, [[-620, 220], [-620, -250]], 1, C.line, 4);
    text(g, 'strength of the feeling', -440, -275, 30, { font: 'JB', color: C.dim }); text(g, 'time since the event →', 440, 275, 30, { font: 'JB', color: C.dim });
    path(g, curve((x) => 220 - 420 * (0.30 + 0.70 * Math.exp(-(x + 620) / 1300)), -620, 620), clamp((s - q('sting') + 0.8) / 4), C.amber, 9);
    path(g, curve((x) => 220 - 420 * (0.08 + 0.92 * Math.exp(-(x + 620) / 340)), -620, 620), clamp((s - q('sting')) / 4), C.cool, 9);
    g.globalAlpha = on('warmth of a good', s); text(g, 'good moment', 480, -130, 38, { color: C.amber }); g.globalAlpha = on('sting', s); text(g, 'bad moment', 480, 130, 38, { color: C.cool }); g.globalAlpha = 1;
    text(g, 'schematic', 640, -280, 26, { font: 'JB', color: C.dim }); });
  label('the fading affect bias', 0, 430, 940, 54, { alpha: on('fading affect', s) }); }],
['You still remember what', (u, s) => { feature(u, 'letter', { grade: 'bw', a: [-140, 0, 0], b: [120, 0, 210] }); wash(C.bg, 0.2); label('the memory stays · the burn fades', 0, 350, 900, 54, { alpha: on('burn', s) }); }],
['So the past can look', (u, s) => { gallery(u, ['lake', 'child', 'dance'], { a: [180, -10, 180], b: [-180, 10, 0] }); glowFull(0.22 * on('softer', s, 1.5)); }],
// ---- When it hurts
['So, is nostalgia good', (u, s) => { feature(u, 'lonely', { grade: 'bw', x: 420, h: 800, a: [-70, 0, 0], b: [90, 0, 130] }); side(0); label('is it good for you?', -420, -30, 960, 88, { weight: 700, alpha: on('good for you', s) }); }],
['In 2020, researchers', (u, s) => { move(u, [-500, 0, 40], [360, 0, 100]); room('kitchen', { blur: 12, grade: 'cool' });
  plane(0, 0, 1000, (g) => { text(g, 'daily life, tracked · Newman and colleagues', -300, -330, 34, { font: 'JB', color: C.dim });
    path(g, [[-900, 130], [950, 130]], 1, C.line, 4); ['that day', 'the next day'].forEach((t, i) => text(g, t, [-420, 520][i], 180, 40, { color: C.dim }));
    path(g, [[80, 90], [80, 170]], 1, C.line, 4);
    dot(g, -640, 130, 18 * on('felt nostalgic', s), C.amber); g.globalAlpha = on('felt nostalgic', s); text(g, 'a nostalgic moment', -640, 250, 36, { color: C.amber }); g.globalAlpha = 1;
    path(g, [[-900, -110], [-650, -115], [-420, 0], [-100, 20]], on('well-being', s, 1.8), C.cool, 10);
    path(g, [[-100, 20], [200, 40], [520, -10], [950, -20]], on('next day', s, 1.6), C.cool, 10);
    g.globalAlpha = on('be lower', s); text(g, 'well-being lower', -240, -80, 46, { color: C.cool }); g.globalAlpha = on('still negative', s); text(g, 'still negative', 520, -90, 46, { color: C.cool }); g.globalAlpha = 1;
    text(g, 'direction only, not measured values', 560, 340, 26, { font: 'JB', color: C.dim }); }); }],
['Why the clash', (u, s) => { move(u, [-120, 0, -20], [120, 0, 150]); room('family', { blur: 14, grade: 'dim' });
  print('friends', -430, -40, 1050, 500, { rot: -0.02, maxw: 680, grade: 'warm' }); print('window', 440, -40, 1150, 540, { rot: 0.02, maxw: 660, grade: 'cool' });
  label('recalled when asked', -430, 280, 1000, 46, { color: C.amber, alpha: on('when asked', s) }); label('ambushed by it', 440, 280, 1000, 46, { color: C.cool, alpha: on('ambushes', s) });
  label('rosier', -430, 355, 1000, 34, { font: 'JB', color: C.dim, alpha: on('rosier', s) }); }],
['And because nostalgia often', (u, s) => { move(u, [0, 0, -30], [0, -10, 130]); room('snow', { blur: 10, grade: 'cool' });
  node(-520, -40, 1000, 'a bad day', on('bad days', s), C.cool, 340); node(60, -40, 1000, 'nostalgia', on('bad days', s), C.amber, 340); node(620, -40, 1000, 'feeling low', on('trouble', s), C.cool, 340);
  plane(0, -40, 1000, (g) => { arrow(g, -340, 0, -120, 0, on('bad days', s), C.cool); arrow(g, 240, 0, 440, 0, on('next day results', s), C.amber); arrow(g, -500, 75, 600, 80, 0, C.cool);
    path(g, curve((x) => 75 + 190 * Math.sin(Math.PI * (x + 520) / 1140), -520, 620), on('trouble', s, 1.2), C.cool, 6); });
  label('part of the link may be the trouble itself', 40, 300, 1000, 40, { alpha: on('trouble', s) }); label('but probably not all of it', 40, 370, 1000, 40, { color: C.amber, alpha: on('whole story', s) }); }],
['There may also be people', (u) => feature(u, 'worry', { grade: 'cool', a: [120, 0, 40], b: [-100, -10, 200] })],
['In one online experiment', (u, s) => { move(u, [-70, 0, -30], [70, 0, 110]); room('worry', { blur: 15 });
  plane(-420, 10, 1000, (g) => { for (let i = 0; i < 192; i++) { const x = (i % 12 - 5.5) * 52, y = (Math.floor(i / 12) - 7.5) * 40; dot(g, x, y, 13 * on('192', s, 0.4, i * 0.006 - 0.2), i % 2 ? C.cool : '#6b6368'); } });
  label('192 participants', -420, 390, 1000, 42, { alpha: on('192', s) });
  label('habitual worriers', 460, -250, 990, 56, { color: C.cool, alpha: on('worriers', s) });
  label('enjoyed the memory', 460, -100, 990, 46, { color: C.amber, alpha: on('enjoyed', s) }); label('then: more anxiety', 460, 30, 990, 46, { alpha: on('more anxiety', s) }); label('and low mood', 460, 96, 990, 46, { alpha: on('low mood', s) });
  label('than worriers who recalled an everyday event', 460, 230, 990, 30, { color: C.dim, alpha: on('everyday event', s) }); }],
['It was a single study', (u, s) => { move(u, [-80, 0, -20], [80, 0, 130]); room('oldphotos', { blur: 13 });
  plane(0, -40, 1000, (g) => { for (let i = 0; i < 19; i++) { const x = (i % 10 - 4.5) * 130 + (i >= 10 ? 65 : 0), y = i < 10 ? -70 : 70, a = i === 0 ? 1 : on('19 studies', s, 0.5, i * 0.06 - 0.3); g.globalAlpha = a; g.fillStyle = i === 0 ? C.cool : C.amber; g.beginPath(); g.roundRect(x - 52, y - 52, 104, 104, 14); g.fill(); g.globalAlpha = 1; } });
  label('one study', -585, -300, 1000, 40, { color: C.cool }); label('19 studies · 3,556 people', 80, -300, 1000, 56, { alpha: on('19 studies', s) });
  label('high in neuroticism: still gained', 0, 200, 960, 54, { color: C.amber, alpha: on('still gained', s) }); label('about as much as others', 0, 280, 960, 40, { alpha: on('as much as others', s), color: C.dim }); }],
['The difference may also', (u, s) => { move(u, [-120, 0, 0], [120, 0, 100]); room('lake', { blur: 12, grade: 'dim' });
  print('child', -620, -60, 1100, 430, { grade: 'bw', maxw: 500 }); print('window', 620, -60, 1100, 430, { grade: 'cool', maxw: 500 });
  plane(0, -60, 1100, (g) => { const cut = on('cut off', s, 1); path(g, [[-340, 0], [-30 - 60 * cut, 0]], 1, C.amber, 8); path(g, [[30 + 60 * cut, 0], [340, 0]], 1, C.amber, 8); if (cut < 0.05) path(g, [[-30, 0], [30, 0]], 1, C.amber, 8); });
  label('still connected: it can lift', 0, 250, 1000, 48, { color: C.amber, alpha: on('lift you', s) }); label('cut off: it can pull the other way', 0, 330, 1000, 48, { color: C.cool, alpha: on('other way', s) }); }],
['And much of this field', (u, s) => { move(u, [160, 0, 0], [-160, 0, 120]); room('students', { blur: 8, grade: 'dim' });
  [['students', 'students', -520], ['self reports', 'reports', 0], ['measured minutes later', 'minutes later', 520]].forEach(([t, k, x], i) => node(x, -20, 1000 + i % 2 * 100, t, on(k, s), C.text, 470));
  label('over years: far less clear', 0, 230, 940, 56, { color: C.rose, alpha: on('over years', s) }); }],
// ---- Warm and sore
['So why both', (u) => person(u, 'window', { x: 330, bg: 'lake', blur: 6 })],
['The ache is real', (u, s) => { feature(u, 'swing', { grade: 'cool', a: [-130, 0, 0], b: [100, 0, 180] }); label('gone, or changed', 0, 350, 900, 70, { color: C.cool, alpha: on('gone', s) }); }],
['The warmth is real', (u, s) => { gallery(u, ['grandma', 'friends', 'family'], { a: [-180, 0, 0], b: [180, 0, 200] }); wash(C.bg, 0.25);
  [['people who knew you', 'knew you'], ['a place where you belonged', 'belonged'], ['a self that carries on', 'carries on']].forEach(([t, k], i) => label(t, 0, 250 + i * 80, 760, 46, { alpha: on(k, s), color: i === 2 ? C.amber : C.text })); }],
['Nostalgia is less like', (u, s) => { move(u, [0, 0, -60], [0, -10, 200]); room('oldphotos', { blur: 9 }); motes(s, 14, 80);
  print('oldphotos', 0, 40, 1100, 620, { maxw: 900 }); label('less a disease, more a reach', 0, -390, 940, 66, { alpha: on('reach', s), color: C.amber }); }],
['Often it pulls', (u) => feature(u, 'hands', { a: [-150, -30, 60], b: [130, 20, 190] })],
['Sometimes it only shows', (u) => feature(u, 'swing', { grade: 'cool', a: [90, 0, 180], b: [-90, 0, -20] })],
['The science does not', (u) => feature(u, 'snow', { a: [100, 0, 200], b: [-100, 0, 0] })],
['But notice one thing', (u, s) => { move(u, [0, -20, 260], [0, 20, -40]); room('kitchen', { blur: 8 }); print('kitchen', 0, 0, 1080, 800, { maxw: 1400 }); motes(s, 21, 90); }],
['By then, the small', (u) => feature(u, 'family', { a: [-140, 0, 0], b: [120, -10, 230] })],
['What stays is', (u, s, d) => { move(u, [0, 0, 420], [0, -40, -260]); room('lake', { blur: 14 });
  const keys = ['family', 'friends', 'child', 'grandma', 'dance', 'lake', 'kitchen', 'teen', 'couple', 'xmas', 'bicycle', 'car'];
  for (let i = keys.length - 1; i >= 0; i--) { const sd = i % 2 ? 1 : -1; print(keys[i], sd * (520 + (i % 3) * 150), [-190, 170, 20, -60][i % 4], 800 + i * 190, 380, { rot: sd * 0.03, maxw: 520 }); }
  motes(s, 30, 90);
  label('that you were there', 0, 0, 1000, 84, { alpha: on('you were there', s, 1.4), color: C.amber });
  const end = clamp((s - q('you were there') - 3) / 1.5); if (end > 0) { label('Sources and credits in the description', 0, 130, 1000, 34, { alpha: end, font: 'JB' }); } }],
];

function glowFull(a) { ctx.save(); ctx.globalAlpha = a; ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = '#ffd9b0'; ctx.fillRect(0, 0, W, H); ctx.restore(); }

// inner (medial) view of one hemisphere, front to the left; drawn as a schematic
function brain(g, s, hi, pulse) {
  const outline = new Path2D('M -430 40 C -450 -170 -270 -330 -30 -330 C 230 -340 430 -200 440 -20 C 450 80 400 140 320 150 C 300 230 220 270 130 240 C 90 300 -10 290 -40 220 C -130 250 -250 230 -290 170 C -380 170 -425 120 -430 40 Z');
  g.fillStyle = '#2b2529'; g.fill(outline); g.strokeStyle = '#8d8389'; g.lineWidth = 5; g.stroke(outline);
  g.save(); g.clip(outline);
  if (hi > 0) { const gr = g.createRadialGradient(-260, -170, 0, -260, -170, 230); gr.addColorStop(0, `rgba(240,169,92,${0.95 * hi * pulse})`); gr.addColorStop(0.65, `rgba(240,120,70,${0.5 * hi * pulse})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(-500, -400, 500, 460); }
  g.strokeStyle = 'rgba(200,190,196,0.28)'; g.lineWidth = 4;
  for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2, r = 250 + 60 * rand(i + 40), x = Math.cos(a) * r * 1.35, y = Math.sin(a) * r * 0.82 - 40; g.beginPath(); g.moveTo(x - 46, y); g.bezierCurveTo(x - 20, y - 46, x + 14, y + 40, x + 50, y - 6); g.stroke(); }
  g.restore();
  g.strokeStyle = '#cfc5ca'; g.lineWidth = 30; g.lineCap = 'round'; g.beginPath(); g.moveTo(-190, 30); g.bezierCurveTo(-170, -130, 140, -150, 220, 20); g.stroke();   // corpus callosum
  g.lineWidth = 34; g.strokeStyle = '#6d646a'; g.beginPath(); g.moveTo(30, 90); g.quadraticCurveTo(90, 200, 90, 330); g.stroke();                                   // brain stem
  if (hi > 0.5) { g.strokeStyle = C.amber; g.lineWidth = 3; g.beginPath(); g.moveTo(-250, -200); g.lineTo(-380, -370); g.stroke(); dot(g, -250, -200, 8, C.amber); }
}

// study cards: [phrase, phrase that ends it, citation, tier]
const CARDS = [
  ['In 1688', 'For the next two', 'J. Hofer, medical dissertation on nostalgia, 1688', 'HISTORY'],
  ['In one study, more than', 'When researchers read', 'Wildschut, Sedikides, Arndt & Routledge · J. Pers. Soc. Psychol., 2006', 'SELF REPORT'],
  ['When researchers read', 'So when does it', 'Wildschut et al., 2006 · narratives from magazine readers and students', 'CONTENT ANALYSIS'],
  ['The researchers tested', 'Then came a twist', 'Wildschut et al., 2006 · mood and loneliness experiments', 'EXPERIMENT'],
  ['Then came a twist', 'Even the temperature', 'Zhou, Sedikides, Wildschut & Gao · Psychological Science, 2008', '4 STUDIES'],
  ['Even the temperature', 'In experiments, people', 'Zhou et al. · Emotion, 2012', 'NEEDS REPLICATION'],
  ['In experiments, people', 'It may also stitch', 'Wildschut 2006 · Routledge 2011 · Cheung 2013', 'BRIEF LAB EFFECTS'],
  ['Across five studies', 'And it isn\'t only', 'Hong, Sedikides & Wildschut · Pers. Soc. Psychol. Bull., 2022', '5 STUDIES'],
  ['In 2024', 'Meaning is part', 'Hepper et al. · J. Exp. Psychol. General, 2024', 'CROSS-CULTURAL'],
  ['In a series of studies published', 'Back to that song', 'Routledge et al. · J. Pers. Soc. Psychol., 2011', '6 STUDIES'],
  ['In one brain imaging', 'Songs that felt', 'Janata · Cerebral Cortex, 2009 · fMRI', 'SINGLE STUDY'],
  ['Songs that felt', 'And in a survey', 'Barrett et al., Emotion 2010 · Reid et al., Memory 2015', 'RATINGS'],
  ['And in a survey', 'But here is the catch', 'Renwick & Woolhouse · Psychology of Music, 2023', 'ONLINE SURVEY'],
  ['In studies of a trip', 'And memory treats', 'Mitchell et al. · J. Exp. Soc. Psychol., 1997', '3 STUDIES'],
  ['And memory treats', 'So, is nostalgia good', 'Walker, Skowronski & Thompson · Review of General Psychology, 2003', 'REVIEW'],
  ['In 2020', 'There may also be', 'Newman, Sachs, Stone & Schwarz · J. Pers. Soc. Psychol., 2020', 'CORRELATION OVER TIME'],
  ['In one online experiment', 'A larger analysis', 'Verplanken · Eur. J. Soc. Psychol., 2012', 'SINGLE STUDY'],
  ['A larger analysis', 'The difference may', 'Frankenbach et al. · European Journal of Personality, 2021', 'META-ANALYSIS'],
  ['One line of research', 'And much of this', 'Iyer & Jetten · J. Pers. Soc. Psychol., 2011 · new university students', '3 STUDIES'],
];
const CHAPTERS = ['The song', 'A disease', 'Not homesickness', 'When it arrives', 'What it does', 'The song again', 'The edited past', 'When it hurts', 'Warm and sore'];
