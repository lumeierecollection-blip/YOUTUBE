// One drawing per shot. The bench, its objects and the ways of showing real files come from film.js.
const F = (c, at, len = 0.45) => ramp(c.s, at, at + len);
const U = (c, a, b) => ramp(c.u, a, b);
const OURS = 'our recording, 22 December 2026';
const rowsOf = id => IX.data[id].rows;
const rowOf = (id, q) => rowsOf(id).find(r => r.id === q);
const score = id => rowsOf(id).filter(r => r.correct).length;
const answerLine = (id, q) => answerOf(id, q).split('ANSWER:').pop().trim();
const wrote = (model, audio, filter) => IX.data['r-speech'].results.find(r => r.model === model)
  .nobody_speaking.find(n => n.audio === audio && !!n.voice_filter === filter).wrote.replace(/\s+/g, ' ').trim();

function strip(y = 850) {
  screen();
  g.fillStyle = BENCH;
  g.fillRect(0, y, W, H - y);
  line([[0, y], [W, y]], { w: 6, cap: 'butt' });
}
/** A real page above a strip that carries our words, so the words never lie on the page. */
function shown(id, r, words) {
  const m = view(A[id], [r[0], r[1], r[2], r[2] * 900 / 1920], 0, 0, W, 900);
  strip(900);
  text(words, 60, 964, 52, { align: 'left' });
  text(IX.src[id], 60, 1038, 26, { align: 'left', weight: 400 });
  return m;
}
/** A price page filling the frame, moving in on the line being spoken. */
function price(c, id, from, to) {
  const m = view(A[id], lerpR(from, to, U(c, 0.05, 0.5)));
  label(IX.src[id]);
  return m;
}
/** A picture set back from the frame edges, so that words sit beside it and not on it. */
function framed(im, r, x = 133, y = 0, h = 930) {
  bench();
  return view(im, r, x, y, h * 16 / 9, h);
}
function stopwatch(x, y, r, k) {
  box(x - 22, y - r - 40, 44, 34, 6, GREY, INK, 5);
  circle(x, y, r, PAPER, INK, 8);
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * Math.PI * 2;
    line([[x + Math.cos(a) * r * 0.82, y + Math.sin(a) * r * 0.82], [x + Math.cos(a) * r * 0.93, y + Math.sin(a) * r * 0.93]], { w: 5 });
  }
  const a = -Math.PI / 2 + k * Math.PI * 2;
  line([[x, y], [x + Math.cos(a) * r * 0.72, y + Math.sin(a) * r * 0.72]], { w: 10, color: ORANGE });
  circle(x, y, 10, INK);
}
/** The twenty-six questions of one result file as slips; kfn says how far each has turned. */
function grid(id, y, kfn) {
  rowsOf(id).forEach((r, i) => slip(210 + (i % 13) * 125, y + Math.floor(i / 13) * 150, kfn(i), r.correct, 100, 70));
}
function invoice(x, y, s = 1) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  paper(-90, -115, 180, 230);
  box(-90, -115, 180, 230, 0, null, INK, 3);
  text('INVOICE', 0, -82, 30);
  for (let k = 0; k < 6; k++) line([[-66, -46 + k * 24], [k % 2 ? 30 : 66, -46 + k * 24]], { w: 5, color: GREY });
  line([[10, 96], [66, 96]], { w: 9 });
  g.restore();
}
/** A dark cable end with two pins, pointing left. */
function plug(x, y, color = BLUE) {
  line([[x - 26, y - 9], [x, y - 9]], { w: 7 });
  line([[x - 26, y + 9], [x, y + 9]], { w: 7 });
  box(x, y - 22, 60, 44, 8, color, INK, 5);
}
function bicycle(x, y, p, s = 1) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  [arcPts(-80, 30, 55), arcPts(80, 30, 55), [[-80, 30], [-30, -40], [45, -40], [0, 30], [-80, 30]], [[0, 30], [-40, -62]], [[-58, -62], [-24, -62]], [[80, 30], [40, -60], [66, -66]]]
    .forEach((pts, i) => line(pts, { w: 7, p: clamp(p * 6 - i) }));
  g.restore();
}
function gate(x, y, shut, s = 1) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  for (const xx of [-80, 80]) box(xx - 12, -80, 24, 160, 6, '#dcd8d0', INK, 5);
  const a = mix(-1.35, 0, shut);
  line([[-70, -10], [-70 + Math.cos(a) * 140, -10 + Math.sin(a) * 140]], { w: 16 });
  g.restore();
}
function disk(x, y, r, a) {
  circle(x, y, r, '#dcd8d0', INK, 7);
  circle(x, y, r * 0.74, null, '#77736a', 3);
  circle(x, y, r * 0.16, PAPER, INK, 6);
  for (let k = 0; k < 3; k++) line(arcPts(x, y, r * (0.38 + k * 0.12), r * (0.38 + k * 0.12), a + k * 2.1, a + k * 2.1 + 1.2, 16), { w: 8 });
}

/* ---------- the opening ---------- */
S('o1.1', c => {
  bench(U(c, 0, 1));
  cam(960, 540, mix(0.8, 1.35, U(c, 0, 1)));
  computer(960, 540);
  g.save();
  g.globalAlpha = 0.24 * (1 - U(c, 0.5, 1));
  g.filter = 'blur(7px)';
  hand(mix(1180, 1600, c.u), mix(640, 960, c.u), -0.75, 1);
  g.restore();
});
S('o1.2', async c => {
  const T = Math.min(3.5, c.d * 0.55), first = c.s < T;
  const ts = first ? 4.5 + c.s : 96 + (c.s - T);
  await session(first ? 'w1' : 'w2', ts);
  clockTag(ts);
  label(OURS);
});
S('o2.1', c => {
  const m = view(A['inv-answer'], lerpR([0, 0, 1920, 1080], R(420, 60, 640), U(c, 0.05, 0.3)));
  underline(m, 642, 714, 228, F(c, c.w('amount')), 7);
  underline(m, 747, 874, 228, F(c, c.w('date')), 7);
  label(OURS);
});
S('o2.2', c => {
  const m = view(A['inv-typed'], R(576, 318, 720));
  spotlight(m, 576, 518, 1296, 558, 0.74 * F(c, 0.3));
  underline(m, 1036, 1249, 550, F(c, c.w('must'), 0.8), 8);
  label(OURS);
});
S('o3.1', async c => {
  await session('w3', 155 + c.s);
  clockTag(155 + c.s);
  label(OURS);
});
S('o3.2', c => {
  bench();
  cam(960, 540, mix(1.5, 1, U(c, 0, 0.6)));
  pool(960, 500, 900, 520);
  screen();
  tag('What broke in the small pool?', 960, 950, 56);
});
S('o4.1', c => {
  bench();
  pool(960, 320, 620, 340);
  const t = c.w('Two of them');
  ['gemma-4-E4B', 'gpt-oss-20b', 'Qwen4', 'gpt-oss-120b', 'gemini lite'].forEach((name, i) => {
    const part = i === 1 ? 'filter' : i === 3 ? 'pump' : null;
    sheet(320 + i * 320, mix(1300, 780, F(c, 0.1 + i * 0.18, 0.5)), name, { part, p: F(c, t, 0.9), rot: (rnd(i) - 0.5) * 0.08 });
  });
});
S('o5.1', c => {
  bench();
  const k = U(c, 0, 0.55);
  cam(960, mix(80, 300, k), mix(1.4, 0.92, k));
  computer(960, 60);
  BILLS.forEach((_, i) => bill(440 + i * 260, mix(900, 350, F(c, 0.15 + i * 0.1, 0.5)), i));
  tag('$62.33 a month', 960, 600, 64, { alpha: F(c, 0.8) });
});
S('o5.2', c => {
  bench();
  cam(960, 300, 0.92);
  computer(960, 60);
  BILLS.forEach((_, i) => {
    const k = U(c, 0.12 + i * 0.16, 0.38 + i * 0.16);
    bill(440 + i * 260 + k * 260, 350 + k * 900, i, { rot: k * 0.5 });
  });
});
S('o5.3', c => {
  bench();
  wipe(A['c-shawl'], F(c, 0.35, 1.1), 460, 40, 1000, 940);
  label(IX.src['c-shawl']);
});
S('o5.4', c => {
  bench();
  microphone(420, 560, 1.7);
  line([[620, 620], [1800, 620]], { w: 7 });
  const str = 'Thank you. Thank you.', at = c.w('says');
  text(str.slice(0, Math.round(str.length * clamp((c.s - at) / 1.2))), 640, 470, 84, { align: 'left', font: MONO });
  label('large-v3-turbo, given 60 s of digital silence');
});

/* ---------- 1. the bill ---------- */
S('c1a.1', () => {
  view(A['inv-typed'], [500, 300, 900, 900 * 850 / 1920], 0, 0, W, 850);
  chapter(1, 'THE BILL');
});
S('c1a.2', c => {
  bench();
  BILLS.forEach((_, i) => {
    const lift = i === 0 ? F(c, 0.9) : 0;
    bill(360 + i * 300, mix(1350, 600, F(c, 0.05 + i * 0.08, 0.6)) - lift * 70, i, { s: 1.2, lift });
  });
  tag('22 December 2026', 960, 190, 52);
});
S('c1a.3', c => price(c, 'p-chatgpt', R(0, 0, 1440), R(613, 490, 560)));
S('c1b.1', c => price(c, 'p-otter', R(0, 0, 1440), R(290, 240, 600)));
S('c1b.2', c => price(c, 'p-eleven', R(0, 0, 1440), R(305, 345, 540)));
S('c1c.1', c => price(c, 'p-canva', R(0, 0, 1440), R(310, 520, 540)));
S('c1c.2', c => {
  const m = price(c, 'p-mid', R(0, 100, 1440), R(495, 580, 737));
  mark(m, 690, 735, 805, 772, F(c, c.w('Ten', 'c1c'), 0.5));
});
S('c1c.3', c => {
  bench();
  circle(620, 880, 90, '#dcd8d0', INK, 6);
  BILLS.forEach((_, i) => bill(620 + (rnd(i + 9) - 0.5) * 70, mix(-220, 700 - i * 40, F(c, 0.1 + i * 0.18, 0.4)), i, { s: 1.4, rot: (rnd(i + 3) - 0.5) * 0.4 }));
  line([[620, 880], [620, 250]], { w: 10 });
  circle(620, 250, 14, INK);
  text('$62.33 a month', 1350, 440, 90);
  text('$748 a year', 1350, 610, 90, { alpha: F(c, c.w('About')) });
});
S('c1d.1', c => {
  bench();
  for (const [x0, n, name, note] of [[260, 62, 'ours: $62', 'the five bills'], [1180, 66, 'survey average: $66', 'Bango, October 2025']]) {
    const shownCoins = Math.round(n * F(c, 0.1, 1.6));
    for (let i = 0; i < shownCoins; i++) coin(x0 + Math.floor(i / 10) * 78, 760 - (i % 10) * 50, 32);
    text(name, x0 + 234, 880, 52);
    text(note, x0 + 234, 950, 32, { weight: 400 });
  }
});
S('c1d.2', c => {
  bench();
  for (let i = 0; i < 4; i++) bill(630 + i * 220, mix(-220, 440, F(c, 0.1 + i * 0.2, 0.5)), 0, { s: 0.85, blank: true });
  BILLS.forEach((_, i) => bill(520 + i * 220, 770, i, { s: 0.85 }));
  tag('survey: 4 tools on average', 960, 180, 52);
  text('ours: 5', 960, 960, 44);
});
S('c1e.1', () => { shown('p-whisper', [0, 80, 1200], 'faster-whisper · free'); });
S('c1e.2', c => {
  bench();
  cam(860, 520, 1.6);
  computer(960, 540, { lid: U(c, 0.1, 0.65) });
});
S('c1f.1', c => {
  bench();
  const a = c.w('Sixteen'), b = c.w('No graphics');
  const k1 = ramp(c.s, a - 0.35, a + 0.15), k2 = ramp(c.s, b - 0.35, b + 0.15);
  cam(mix(mix(909, 1030, k1), 921, k2), mix(mix(517, 531, k1), 609, k2), 3);
  computer(960, 540, { lid: 1, cable: false });
  screen();
  if (c.s >= b) tag('no graphics card', 960, 960, 56);
  else if (c.s >= a) tag('16 GB of memory', 960, 960, 56);
  else if (c.s >= c.w('Four')) tag('4 processor threads', 960, 960, 56);
});
S('c1f.2', c => {
  bench();
  code(head('r-qwen'), 'results/llm/qwen4-35B-A3B-1bit.json', { size: 30, hi: /"cpu"|"threads"|"memory_gib"|"graphics"/, lit: F(c, 0.4, 0.8) });
  label('the machine is written into every result file');
});
S('c1g.1', c => {
  bench();
  BILLS.forEach((_, i) => bill(360 + i * 300, 500, i, { s: 1.2, face: 1 - F(c, 0.4 + i * 0.18, 0.5) }));
  tag('not tested: the paid versions', 960, 880, 60);
});
S('c1g.2', c => {
  bench();
  box(700, 860, 300, 50, 10, '#dcd8d0', INK, 6);
  line([[850, 860], [850, 300]], { w: 18 });
  line([[350, 300], [1350, 300]], { w: 14 });
  circle(850, 300, 22, PAPER, INK, 7);
  for (const x of [350, 1350]) {
    line([[x, 300], [x - 150, 620]], { w: 4 });
    line([[x, 300], [x + 150, 620]], { w: 4 });
    line(arcPts(x, 620, 160, 46, 0, Math.PI), { w: 8 });
    line([[x - 160, 620], [x + 160, 620]], { w: 8 });
  }
  for (let i = 0; i < 3; i++) sheet(300 + i * 50, 556 - i * 6, '', { w: 110, h: 130, rot: (i - 1) * 0.08 });
  text('free tools', 350, 750, 40);
  text('paid versions', 1350, 750, 40);
  bill(1700, 700, 0, { s: 0.9, rot: 0.14 });
  tag('nothing weighed here', 960, 990, 48, { alpha: F(c, c.w('so nobody')) });
});
S('c1g.3', c => {
  bench();
  if (A.repo) {
    const h = A.repo.width * 930 / 1920, top = Math.max(0, A.repo.height - h) * U(c, 0.1, 0.9);
    view(A.repo, [0, top, A.repo.width, h], 0, 0, W, 930);
    strip(930);
  } else {
    IX.files.forEach((f, i) => text(f, 200 + Math.floor(i / 16) * 560, 90 + (i % 16) * 50 - 30 * U(c, 0, 1), 28, { align: 'left', font: MONO, weight: 400 }));
    strip(930);
  }
  text('every answer, every time, every failure', 960, 1005, 52);
});

/* ---------- 2. twenty-six questions ---------- */
S('c2a.1', c => {
  bench();
  code(head('r-qwen'), 'results/llm/qwen4-35B-A3B-1bit.json', { size: 26 });
  chapter(2, 'TWENTY-SIX QUESTIONS', 0, F(c, 0.3, 0.6));
});
S('c2a.2', c => {
  bench();
  const dealt = 26 * U(c, 0.02, 0.62);
  let n = 0;
  [['reading', 6], ['missing facts', 4], ['maths', 6], ['exact orders', 6], ['code', 4]].forEach(([name, count], r) => {
    const y = 190 + r * 170;
    text(`${name} ${count}`, 600, y, 56, { align: 'right' });
    for (let j = 0; j < count; j++, n++) {
      const k = clamp(dealt - n);
      if (k > 0) slip(mix(2100, 720 + j * 150, smooth(k)), y, 0, false, 120, 82);
    }
  });
});
S('c2a.3', c => {
  bench();
  paper(130, 140, 1660, 170);
  box(130, 140, 1660, 170, 0, null, INK, 3);
  wrap('Write one sentence about rain that has exactly nine words. Reply with the sentence only.', 1560, 42, SANS, 400)
    .forEach((t, i) => text(t, 180, 195 + i * 58, 42, { align: 'left', weight: 400 }));
  const words = answerOf('r-gemma', 'rule-words').split(' ');
  const size = 62, gap = 22, total = words.reduce((a, w) => a + measure(w, size) + gap, -gap);
  let x = 960 - total / 2;
  words.forEach((w, i) => {
    const ww = measure(w, size);
    text(w, x, 520, size, { align: 'left' });
    if (c.s > 0.35 + i * 0.16) {
      line([[x, 580], [x + ww, 580]], { w: 6 });
      text(String(i + 1), x + ww / 2, 630, 44);
    }
    x += ww + gap;
  });
  text('"correct": true', 960, 820, 56, { font: MONO, alpha: F(c, 1.9) });
  label('our test, answer by gemma-4-E4B');
});
S('c2b.1', () => { shown('p-gemma', [0, 0, 1100], 'gemma-4-E4B · 4.98 GB'); });
S('c2b.2', c => {
  bench();
  text('gemma-4-E4B', 960, 200, 60);
  grid('r-gemma', 420, i => ramp(c.u, 0.05 + i * 0.018, 0.12 + i * 0.018));
  text(`${score('r-gemma')} of 26`, 960, 830, 110, { alpha: U(c, 0.45, 0.62) });
});
S('c2c.1', () => { shown('p-qwen', [0, 60, 1440], 'Qwen4-35B-A3B · 21.27 GB'); });
S('c2c.2', c => {
  bench();
  text('21 GB into 16 GB', 960, 230, 96);
  box(360, 700, 900, 110, 8, '#e4e1da', INK, 7);
  text('this machine: 16 GB of memory', 810, 870, 44);
  const y = mix(-160, 580, U(c, 0.08, 0.55));
  paper(360, y, 1196, 110, '#4a4a4a', 1.4);
  box(360, y, 1196, 110, 0, null, INK, 5);
  text('the model file: 21.27 GB', 958, y + 57, 48, { color: PAPER });
});
const BARS = [[8, '8 billion'], [12, '12 billion'], [35, '35 billion']];
function bars(k, third) {
  BARS.forEach(([b, name], i) => {
    const y = 300 + i * 200, w = b * 60 * (i < 2 ? k : 1);
    if (i < 2) box(200, y, Math.max(1, w), 110, 6, i ? '#77736a' : '#4a4a4a', INK, 5);
    else if (third > 0) box(200, y, 2100 * third, 110, 6, INK, INK, 5);
    else box(200, y, 2100, 110, 6, null, INK, 5);
    text(name, 200, y - 36, 44, { align: 'left' });
  });
}
S('c2d.1', c => {
  bench();
  bars(U(c, 0.05, 0.5), 0);
  label('guide, August 2026: stay with models of about 8 to 12 billion');
});
S('c2d.2', c => {
  bench();
  const k = U(c, 0.02, 0.4);
  cam(mix(960, 680, k), mix(540, 440, k), mix(1, 1.45, k));
  bars(1, 0);
  screen();
  tag('8–12 billion parameters', 960, 960, 56);
});
S('c2d.3', c => {
  bench();
  const k = U(c, 0.05, 0.6);
  cam(mix(960, 1500, k), 540, 1);
  g.fillStyle = '#b8b1a3';
  g.fillRect(1900, -200, 3000, 1500);
  line([[1900, -200], [1900, 1300]], { w: 14 });
  bars(1, clamp(k * 1.15));
  screen();
  tag('this model: 35 billion', 960, 960, 56);
});
S('c2e.1', c => {
  const m = shown('p-qwen', [45, 288, 720], '"offloads to SSD, reducing RAM/VRAM use"');
  mark(m, 130, 478, 680, 502, F(c, 0.5, 0.9));
});
S('c2e.2', c => {
  bench();
  const k = U(c, 0.1, 0.6);
  box(360, 700, 900, 110, 8, '#e4e1da', INK, 7);
  text('memory, 16 GB', 810, 870, 44);
  for (let i = 2; i >= 0; i--) line(arcPts(1620, 700 + i * 55, 150, 44), { w: 7 });
  line([[1470, 700], [1470, 810]], { w: 7 });
  line([[1770, 700], [1770, 810]], { w: 7 });
  text('disk', 1620, 900, 44);
  const y = mix(580, 700, k);
  paper(360, y, 900, 110, '#4a4a4a', 1.2);
  g.save();
  g.translate(mix(1408, 1620, k), mix(635, 620, k) - Math.sin(k * Math.PI) * 220);
  g.rotate(k * Math.PI);
  g.scale(mix(1, 0.7, k), mix(1, 0.7, k));
  paper(-148, -55, 296, 110, '#4a4a4a', 1.2);
  g.restore();
});
S('c2f.1', c => {
  bench();
  text('Qwen4-35B-A3B', 960, 200, 60);
  grid('r-qwen', 420, i => ramp(c.u, 0.03 + i * 0.016, 0.1 + i * 0.016));
  text(`${score('r-qwen')} of 26`, 960, 830, 110, { alpha: U(c, 0.4, 0.58) });
});
S('c2f.2', c => {
  bench();
  code(head('r-qwen'), 'results/llm/qwen4-35B-A3B-1bit.json', { size: 28, y: 120, hi: /"asked"|"correct"/, lit: F(c, 0.3, 0.6) });
});
S('c2g.1', c => {
  bench();
  computer(460, 560, { cable: false });
  const path = bez([670, 600], [950, 760], [1150, 320], [1450, 520]);
  line(path, { w: 18, color: BLUE, p: U(c, 0, 0.25) });
  plug(624, 600);
  for (let i = 0; i < 4; i++) {
    const [px, py] = along(path, (c.s * 0.55 + i / 4) % 1);
    circle(px, py, 17, BLUE, INK, 4);
  }
  for (let k = 0; k < 3; k++) {
    box(1450, 390 + k * 90, 300, 78, 10, '#e4e1da', INK, 6);
    circle(1490, 429 + k * 90, 9, INK);
    line([[1540, 429 + k * 90], [1710, 429 + k * 90]], { w: 8, color: '#9d998f' });
  }
  for (let i = 0; i < 3; i++) {
    const k = U(c, 0.25 + i * 0.12, 0.55 + i * 0.12);
    if (k > 0) {
      const [px, py] = along(path, 1 - k);
      slip(px, py - 70, 0, false, 80, 52);
    }
  }
  tag('gpt-oss-120b, online', 960, 950, 56);
});
S('c2g.2', c => {
  const m = shown('p-oss', [10, 550, 800], 'gpt-oss-120b: 117B parameters');
  mark(m, 130, 746, 690, 805, F(c, 0.4, 0.9));
});
S('c2g.3', c => {
  bench();
  const all = head('r-oss120'), from = all.findIndex(l => l.includes('"label"'));
  code(['{'].concat(all.slice(from)), 'results/hosted/groq-gpt-oss-120b.json', { size: 44, y: 240, hi: /"asked"|"correct"/, lit: F(c, 0.3, 0.6) });
});
function scoreRow(id, y, lift = 0) {
  rowsOf(id).forEach((r, i) => slip(190 + i * 60, y - (r.id === 'gap-reason' ? lift : 0), 1, r.correct, 52, 74));
  text(String(score(id)), 1830, y, 72);
}
S('c2h.1', c => {
  bench();
  [['r-gemma', 'gemma-4-E4B'], ['r-oss120', 'gpt-oss-120b, online'], ['r-qwen', 'Qwen4-35B-A3B']].forEach(([id, name], i) => {
    const y = 270 + i * 260;
    g.save();
    g.globalAlpha = F(c, i * 0.3);
    text(name, 164, y - 80, 44, { align: 'left' });
    scoreRow(id, y);
    g.restore();
  });
});
S('c2h.2', c => {
  bench();
  text('gpt-oss-120b, online', 164, 260, 44, { align: 'left' });
  scoreRow('r-oss120', 350, 70 * U(c, 0.1, 0.45));
  text('Qwen4-35B-A3B', 164, 560, 44, { align: 'left' });
  scoreRow('r-qwen', 650);
  tag('one slip = the difference between 25 and 26', 960, 880, 52, { alpha: F(c, c.w('It means')) });
});
/** Two waiting lines drawn at one speed; the camera follows the longer one. */
function race(c) {
  const t0 = c.shot('c2i.1').start, v = 2270 / (c.shot('c2i.2').end - 0.6 - t0), run = Math.max(0, c.t - t0);
  const full = 2270 * 96 / 1447, ours = Math.min(2270, run * v), online = Math.min(full, run * v);
  bench();
  cam(Math.max(960, 400 + ours - 500), 540, 1);
  for (let i = 0; i < 5; i++) bill(760 + i * 440, 910, i, { s: 0.6, rot: (rnd(i) - 0.5) * 0.3 });
  line(bez([200, 170], [900, 80], [1800, 270], [3200, 150]), { w: 14, color: BLUE });
  for (const [y, len, name] of [[420, online, 'online'], [660, ours, 'ours']]) {
    text(name, 360, y, 48, { align: 'right' });
    line([[400, y], [400 + len, y]], { w: 24, color: ORANGE, cap: 'butt' });
    line([[400, y - 34], [400, y + 34]], { w: 8 });
  }
  if (online >= full - 0.5) tag('1 min 36 s', 400 + full + 160, 420, 46);
  if (ours >= 2269) tag('24 min 7 s', 400 + 2270 + 170, 660, 46);
}
S('c2i.1', race);
S('c2i.2', race);
S('c2j.1', async c => {
  await session('w2', 110 + c.s);
  clockTag(110 + c.s);
  label('real speed, ' + OURS);
});
S('c2j.2', c => {
  const m = view(A['inv-answer'], lerpR([0, 0, 1920, 1080], R(847, 720, 420), U(c, 0.05, 0.4)));
  spotlight(m, 928, 822, 1188, 856, 0.7 * U(c, 0.25, 0.5));
  label('1 min 54 s · 625 tokens, ' + OURS);
});
S('c2j.3', c => {
  bench();
  bill(640, 500 - 60 * U(c, 0, 0.25), 0, { s: 1.8, lift: U(c, 0, 0.25) });
  coil(1320, 500, 240, 9, U(c, 0.05, 0.6), 14);
  tag('$20 → 2 minutes a question', 960, 930, 60);
});

/* ---------- 3. the pool ---------- */
S('c3a.1', c => {
  view(A['pool-typed'], [560, 300, 800, 800 * 850 / 1920], 0, 0, W, 850);
  g.fillStyle = `rgba(244,242,238,${0.45 - 0.15 * U(c, 0, 1)})`;
  g.fillRect(0, 0, W, 850);
  chapter(3, 'WHAT BROKE IN THE SMALL POOL?');
});
S('c3a.2', c => {
  const m = view(A['pool-typed'], R(560, 300, 800));
  g.save();
  g.fillStyle = `rgba(244,242,238,${0.78 * F(c, 0.3)})`;
  g.beginPath();
  g.rect(0, 0, W, H);
  for (const [x0, y0, x1, y1] of [[1002, 376, 1084, 395], [620, 399, 958, 419]]) {
    const [ax, ay] = m(x0, y0), [bx, by] = m(x1, y1);
    g.rect(ax, ay, bx - ax, by - ay);
  }
  g.fill('evenodd');
  g.restore();
  label(OURS);
});
S('c3a.3', c => {
  const m = framed(A['pool-typed'], lerpR(R(560, 300, 800), R(630, 375, 240), U(c, 0, 0.35)));
  underline(m, 682, 819, 420, F(c, 0.4, 0.6), 9);
  label(OURS);
});
S('c3a.4', c => {
  bench();
  pool(960, 560, 900, 520);
  g.save();
  g.translate(960, 130);
  g.rotate(0.35 * Math.sin(c.s * 4.2) * Math.exp(-c.s * 1.1));
  line([[0, 0], [-260, 300]], { w: 5 });
  line([[0, 0], [260, 300]], { w: 5 });
  paper(-340, 300, 680, 190, PAPER, 1.6);
  box(-340, 300, 680, 190, 0, null, INK, 5);
  text('closed for repairs', 0, 397, 66);
  g.restore();
  circle(960, 130, 14, INK);
});
S('c3b.1', () => { shown('p-oss', [0, 190, 1440], 'gpt-oss-20b, local'); });
function reasonRecord(c, id, path, note) {
  bench();
  code(record(id, 'gap-reason'), path, { size: 40, y: 220, hi: /"answer"|"seconds"/, reveal: { test: /"answer"/, k: U(c, 0.05, 0.5) } });
  tag(note, 960, 900, 60, { alpha: U(c, 0.45, 0.65) });
}
S('c3b.2', c => reasonRecord(c, 'r-oss20', 'results/llm/gpt-oss-20b.json', `${rowOf('r-oss20', 'gap-reason').seconds.toFixed(1)} s on our machine`));
S('c3c.1', c => reasonRecord(c, 'r-oss120', 'results/hosted/groq-gpt-oss-120b.json', `${rowOf('r-oss120', 'gap-reason').seconds.toFixed(1)} s online`));
function inventions(p, q) {
  filterDrawing(580, 520, p, 2);
  pumpDrawing(1320, 520, q, 2);
  text('filter', 580, 800, 64, { alpha: clamp(p) });
  text('pump', 1340, 800, 64, { alpha: clamp(q) });
}
S('c3d.1', c => {
  bench();
  inventions(F(c, c.w('Filter'), 0.8), F(c, c.w('Pump'), 0.8));
});
S('c3d.2', c => {
  bench();
  inventions(1, 1);
  const rub = [];
  for (let i = 0; i <= 18; i++) rub.push([300 + i * 75, i % 2 ? 330 : 730]);
  const k = U(c, 0.05, 0.6);
  line(rub, { w: 110, color: 'rgba(244,242,238,0.86)', p: k });
  if (k > 0 && k < 1) {
    const i = Math.min(17, Math.floor(k * 18)), f = k * 18 - i;
    box(mix(rub[i][0], rub[i + 1][0], f) - 70, mix(rub[i][1], rub[i + 1][1], f) - 40, 140, 80, 16, PAPER, INK, 5);
  }
  tag('not in the notice', 960, 940, 60);
});
S('c3e.1', c => {
  bench();
  [['r-gemma', 'gemma-4-E4B'], ['r-lite', 'gemini flash lite, online'], ['r-qwen', 'Qwen4-35B-A3B']].forEach(([id, name], i) => {
    const y = 110 + i * 300, k = F(c, 0.15 + i * c.d * 0.2, 0.45);
    const x = mix(2000, 130, k);
    paper(x, y, 1660, 250);
    box(x, y, 1660, 250, 0, null, INK, 3);
    text(name, x + 40, y + 46, 34, { align: 'left', weight: 400 });
    wrap(answerLine(id, 'gap-reason'), 1570, 40).slice(0, 3).forEach((t, j) => text(t, x + 40, y + 110 + j * 54, 40, { align: 'left' }));
  });
});
S('c3e.2', c => {
  bench();
  computer(620, 340, { cable: false });
  const path = bez([790, 380], [1100, 420], [1250, 260], [1500, 420]);
  line(path, { w: 18, color: BLUE, p: U(c, 0.15, 0.5) });
  plug(784, 380);
  sheet(470, 740, 'gemma-4-E4B', { w: 270 });
  sheet(790, 740, 'Qwen4', { w: 270 });
  g.save();
  g.globalAlpha = U(c, 0.4, 0.6);
  sheet(1540, 580, 'gemini lite', { w: 270 });
  g.restore();
  text('local', 470, 950, 52);
  text('local', 790, 950, 52);
  text('online', 1540, 800, 52, { alpha: U(c, 0.4, 0.6) });
});
S('c3f.1', c => {
  bench();
  [['gemma-4-E4B', '4.98 GB', null], ['gpt-oss-20b', '12.11 GB', 'filter'], ['Qwen4', '21.27 GB', null], ['gpt-oss-120b', '117B parameters', 'pump']]
    .forEach(([name, size, part], i) => sheet(240 + i * 300, mix(1300, 520, F(c, 0.1 + i * 0.22, 0.5)), name, { part, p: 1, sub: size, w: 270, h: 360 }));
  line([[110, 780], [1270, 780]], { w: 7 });
  line([[1240, 755], [1275, 780], [1240, 805]], { w: 7 });
  text('small → large', 690, 850, 44);
  line([[1430, 240], [1430, 880]], { w: 4, dash: [18, 16] });
  sheet(1680, 520, 'gemini lite', { sub: 'size not published', w: 270, h: 360 });
});
S('c3f.2', c => {
  const m = view(A['pool-typed'], R(590, 320, 800));
  const k = U(c, 0.1, 0.65);
  line([m(612, 361), m(612, mix(361, 529, k))], { w: 10 });
  const [x, y] = m(612, mix(361, 529, k));
  circle(x, y, 18, PAPER, INK, 7);
  label(OURS);
});
S('c3g.1', c => {
  bench();
  code(record('r-oss20', 'read-family'), 'results/llm/gpt-oss-20b.json', { size: 38, y: 220, hi: /"answer"|"correct"/, lit: F(c, 0.5, 0.8) });
  label('our marking program said: wrong');
});
S('c3g.2', c => {
  bench();
  paper(130, 190, 1660, 380);
  box(130, 190, 1660, 380, 0, null, INK, 3);
  const size = 46, spots = {};
  wrap(answerLine('r-oss20', 'read-family'), 1540, size).forEach((t, i) => {
    const y = 280 + i * 76;
    text(t, 190, y, size, { align: 'left' });
    for (const want of ['£14.80', '£3.20']) {
      const at = t.indexOf(want);
      if (at >= 0) spots[want] = { x: 190 + measure(t.slice(0, at), size), y, w: measure(want, size) };
    }
  });
  const a = spots['£14.80'], b = spots['£3.20'];
  if (!a || !b) throw new Error('the two sums are not in the answer as expected');
  const k1 = U(c, 0.08, 0.3), k2 = U(c, 0.35, 0.55);
  const x = mix(mix(1900, a.x + a.w / 2, k1), b.x + b.w / 2, k2), y = mix(a.y, b.y, k2) + 40;
  line([[1900, 960], [x + 160, 820], [x, y + 60]], { w: 16 });
  for (const p of [[1900, 960], [x + 160, 820], [x, y + 60]]) circle(p[0], p[1], 20, PAPER, INK, 7);
  const grip = U(c, 0.55, 0.65), half = mix(90, b.w / 2 + 14, grip);
  for (const side of [-1, 1]) line([[x, y + 60], [x + side * half, y + 30], [x + side * half, y - 50]], { w: 10 });
  if (grip > 0.9) box(b.x - 12, b.y - 36, b.w + 24, 72, 8, null, INK, 7);
  tag('it took the last number, not the answer', 960, 1000, 48, { alpha: U(c, 0.6, 0.72) });
});
S('c3g.3', c => {
  bench();
  text('gpt-oss-20b', 960, 200, 60);
  const turned = U(c, 0.3, 0.55), rows = rowsOf('r-oss20');
  rows.forEach((r, i) => {
    const x = 210 + (i % 13) * 125, y = 420 + Math.floor(i / 13) * 150;
    if (r.id === 'read-family') slip(x, y, 1, turned > 0.5, 100, 70);
    else slip(x, y, 1, r.correct, 100, 70);
  });
  const i = rows.findIndex(r => r.id === 'read-family'), x = 210 + (i % 13) * 125;
  hand(mix(1500, x + 20, U(c, 0.05, 0.3)), mix(1300, 520, U(c, 0.05, 0.3)) + 500 * U(c, 0.65, 0.9), 0, 0.8);
  tag(`${score('r-oss20')} → ${score('r-oss20') + 1} of 26`, 960, 860, 80, { alpha: U(c, 0.5, 0.65) });
});

/* ---------- 4. pictures ---------- */
const PROMPT = 'a bakery shop window at dawn with a hand painted sign that says FRESH BREAD, photograph';
S('c4a.1', c => {
  bench();
  contain(A['c-glass'], 0, 30, W, 790, 648, 0, 640, A['c-glass'].height);
  chapter(4, 'FOURTEEN MINUTES', 4, F(c, 0.3, 0.6));
});
S('c4a.2', c => {
  bench();
  computer(720, 560, { cable: false });
  const k = U(c, 0.05, 0.45), x = mix(-700, 80, k);
  paper(x, 170, 760, 200);
  box(x, 170, 760, 200, 0, null, INK, 3);
  wrap(PROMPT, 690, 36, MONO, 400).forEach((t, i) => text(t, x + 36, 224 + i * 50, 36, { align: 'left', font: MONO, weight: 400 }));
  box(1130, 320, 660, 440, 0, PAPER, INK, 7);
  stopwatch(720, 900, 90, c.s / 12);
});
/** An orange waiting line wound round a picture frame. */
function thread(x, y, w, h, turns, p) {
  const pts = [];
  for (let i = 0; i <= turns; i++) {
    const o = 18 + i * 9;
    pts.push(...rectPts(x - o, y - o, w + 2 * o, h + 2 * o).slice(0, 4));
  }
  line(pts, { w: 5, color: ORANGE, p });
}
S('c4b.1', c => {
  bench();
  box(640, 260, 640, 440, 0, PAPER, INK, 7);
  thread(640, 260, 640, 440, 14, U(c, 0.02, 0.65));
  tag('13 min 46 s', 960, 970, 64);
});
S('c4b.2', c => {
  bench();
  const k = U(c, 0, 0.4);
  contain(A.bread, mix(560, 0, k), mix(240, 10, k), mix(800, W, k), mix(520, 960, k));
  label('made by FLUX.1-schnell on our machine');
});
S('c4c.1', c => {
  bench();
  const r = contain(A.apples, 0, 10, W, 960), t = c.w('Count them');
  [82, 231, 380, 531, 682].forEach((ax, i) => {
    if (c.s < t + i * 0.28) return;
    const x = r.x + ax * r.k, y = r.y + 420 * r.k;
    circle(x, y, 44, PAPER, INK, 6);
    line([[x - 20, y], [x - 5, y + 16], [x + 22, y - 16]], { w: 9 });
  });
  label('14 min 16 s, FLUX.1-schnell on our machine');
});
S('c4d.1', () => {
  bench();
  contain(A.piano, 0, 10, W, 960);
  label('13 min 44 s, FLUX.1-schnell on our machine');
});
S('c4d.2', c => {
  framed(A.piano, lerpR(R(0, 0, 768), R(0, 0, 240), U(c, 0, 0.45)));
  tag('not words', 960, 995, 56);
});
S('c4e.1', c => {
  bench();
  const k = U(c, 0, 0.5);
  contain(A.bread, mix(160, 660, k), mix(60, 300, k), mix(1600, 600, k), mix(960, 400, k));
  tag('one try', 960, 820, 60);
});
S('c4e.2', c => {
  bench();
  const k = U(c, 0.02, 0.72);
  cam(mix(800, 200 + 19 * 420 - 600, k), 540, 1);
  for (let i = 0; i < 20; i++) {
    const x = 200 + i * 420;
    box(x - 150, 380, 300, 220, 0, PAPER, INK, 6);
    coil(x, 490, 80, 5, 1, 8);
    text(String(i + 1), x, 660, 40);
  }
  screen();
  tag('20 × 14 min = 4 h 40 min', 960, 920, 68);
});
S('c4e.3', c => {
  bench(1);
  g.save();
  g.fillStyle = 'rgba(40,30,40,0.22)';
  g.beginPath();
  g.moveTo(540, 660);
  g.lineTo(840, 660);
  g.lineTo(mix(900, 1500, U(c, 0, 0.7)), 960);
  g.lineTo(mix(600, 1120, U(c, 0, 0.7)), 960);
  g.closePath();
  g.fill();
  g.restore();
  computer(690, 540, { cable: false });
  stopwatch(1390, 440, 190, U(c, 0, 0.8) * 4.67);
  tag('4 h 40 min', 1390, 760, 72);
});
S('c4f.1', c => {
  view(A['p-biref'], [0, 0, 1440, 1440 * 850 / 1920], 0, 0, W, 850);
  strip();
  text('BiRefNet · free · about 18 s a picture', 90, 940, 60, { align: 'left' });
  text(IX.src['p-biref'], 90, 1030, 26, { align: 'left', weight: 400 });
  bill(1770, mix(1300, 962, F(c, 0.3, 0.6)), 3, { s: 0.74, rot: 0.06 });
});
function cutout(c, id) {
  bench();
  wipe(A[id], F(c, 0.2, 1.1), 360, 30, 1200, 950);
  label(IX.src[id]);
}
S('c4f.2', c => cutout(c, 'c-shawl'));
S('c4f.3', c => cutout(c, 'c-glass'));
S('c4f.4', c => cutout(c, 'c-bike'));
S('c4g.1', c => {
  framed(A['c-bike'], lerpR(R(648, 200, 640), R(740, 290, 480), U(c, 0, 0.4)));
  tag('nobody asked for the window', 960, 995, 56);
  label(IX.src['c-bike']);
});
S('c4g.2', () => {
  bench();
  const r = contain(A['c-chair'], 40, 140, 1840, 700);
  text('before', r.x + r.w * 0.25, r.y + r.h + 70, 60);
  text('after', r.x + r.w * 0.75, r.y + r.h + 70, 60);
  label(IX.src['c-chair']);
});
S('c4g.3', c => {
  view(A['c-shawl'], lerpR(R(648, 300, 420), R(670, 400, 240), U(c, 0, 0.6)));
  label(IX.src['c-shawl']);
});

/* ---------- 5. speech into text ---------- */
S('c5a.1', c => {
  bench();
  wave(IX.env['a-clean'], 120, 430, 1680, 480, { a: 0, b: 16 });
  chapter(5, 'THANK YOU', 1, F(c, 0.3, 0.6));
});
S('c5a.2', c => {
  bench();
  text('LibriSpeech · 120 recordings · 2,556 words', 960, 100, 48);
  wave(IX.env['a-clean'], 120, 330, 1680, 300, { a: 0, b: Math.max(4, c.d), upTo: c.s });
  const said = IX.words.filter(w => w.start <= c.s).map(w => w.text.trim()).join(' ');
  wrap(said, 1660, 46, SANS, 400).slice(-5).forEach((t, i) => text(t, 130, 580 + i * 70, 46, { align: 'left', weight: 400 }));
  label('words as written by faster-whisper from this sample');
});
/** A block that stands for one word: black if written right, grey and crossed if not. */
function wordBlock(x, y, w, h, wrong) {
  box(x, y, w, h, 6, wrong ? GREY : INK, wrong ? INK : null, 3);
  if (wrong) {
    line([[x + 5, y + 5], [x + w - 5, y + h - 5]], { w: 5 });
    line([[x + w - 5, y + 5], [x + 5, y + h - 5]], { w: 5 });
  }
}
S('c5b.1', c => {
  bench();
  const n = Math.round(64 * U(c, 0.02, 0.45));
  for (let i = 0; i < n; i++) wordBlock(400 + (i % 8) * 142, 110 + Math.floor(i / 8) * 95, 120, 56, i === 37 && c.u > 0.5);
  tag('large-v3-turbo · 1.6% wrong', 960, 960, 56);
});
function hourTape() {
  text('1 h of talk', 150, 340, 52, { align: 'left' });
  box(150, 390, 1200, 110, 8, '#4a4a4a', INK, 5);
  for (let i = 1; i < 6; i++) line([[150 + i * 200, 390], [150 + i * 200, 420]], { w: 5, color: PAPER });
}
S('c5b.2', c => {
  bench();
  hourTape();
  const k = U(c, 0.05, 0.65);
  line([[150, 640], [150 + 1620 * k, 640]], { w: 40, color: ORANGE, cap: 'butt' });
  text('1 h 21 min of work', 150, 740, 52, { align: 'left', alpha: U(c, 0.45, 0.65) });
  label('large-v3-turbo on our machine');
});
S('c5c.1', c => {
  bench();
  hourTape();
  line([[150, 640], [150 + 453 * U(c, 0.05, 0.45), 640]], { w: 40, color: ORANGE, cap: 'butt' });
  text('23 min of work', 150, 740, 52, { align: 'left', alpha: U(c, 0.35, 0.55) });
  tag('small.en · 2.7% wrong', 960, 930, 56);
});
S('c5d.1', c => {
  bench();
  const k = U(c, 0.1, 0.65);
  g.save();
  g.globalAlpha = k;
  wave(IX.env['a-babble'], 120, 480, 1680, 660, { a: 0, b: 12, color: GREY, gain: 1.3 });
  g.restore();
  wave(IX.env['a-clean'], 120, 480, 1680, 480, { a: 0, b: 12 });
  tag('the same voice, in a crowd', 960, 930, 56);
});
S('c5d.2', c => {
  bench();
  for (const [x0, every, name, pct] of [[180, 7, 'small.en', '14.8%'], [1080, 12, 'large-v3-turbo', '8.2%']]) {
    paper(x0, 120, 660, 760);
    box(x0, 120, 660, 760, 0, null, INK, 3);
    const n = Math.round(84 * U(c, 0.02, 0.5));
    for (let i = 0; i < n; i++) wordBlock(x0 + 46 + (i % 7) * 84, 160 + Math.floor(i / 7) * 58, 66, 32, i % every === every - 1);
    text(`${name} · ${pct} wrong`, x0 + 330, 960, 52);
  }
});
S('c5e.1', c => {
  bench();
  microphone(420, 520, 1.7);
  line([[620, 580], [620 + 800 * U(c, 0, 0.7), 580]], { w: 7 });
  stopwatch(1640, 500, 130, U(c, 0, 1));
  tag('60 s of silence', 960, 900, 60);
});
S('c5e.2', c => {
  bench();
  line([[160, 330], [1760, 330]], { w: 7 });
  const str = wrote('large-v3-turbo', 'digital silence, 60 s', false);
  text(str.slice(0, Math.round(str.length * U(c, 0.03, 0.4))), 960, 640, 110, { font: MONO });
  label('large-v3-turbo wrote this for 60 s of digital silence');
});
S('c5f.1', c => {
  bench();
  const second = c.w('noise') + 0.5;
  const hum = [], hiss = [];
  for (let i = 0; i <= 420; i++) {
    hum.push([160 + i * 1.75, 320 + Math.sin(i / 9 + c.s * 6) * 34]);
    hiss.push([160 + i * 1.75, 720 + (rnd(i * 3 + Math.floor(c.s * 12)) - 0.5) * 100]);
  }
  line(hum, { w: 6 });
  line(hiss, { w: 3, color: '#77736a' });
  text('hum', 160, 200, 52, { align: 'left' });
  text('noise', 160, 600, 52, { align: 'left' });
  text(wrote('large-v3-turbo', 'room hum, 60 s', false), 1420, 320, 56, { font: MONO, align: 'center', alpha: F(c, c.w('Thank')) });
  text(wrote('large-v3-turbo', 'white noise, 60 s', false), 1420, 720, 56, { font: MONO, align: 'center', alpha: F(c, second) });
  label('large-v3-turbo, 60 s of each, voice filter off');
});
S('c5f.2', c => {
  bench();
  const k = U(c, 0, 0.8);
  cam(960, 540, mix(1.15, 0.98, k));
  box(560, 370, 800, 340, 170, '#d9cdb8', INK, 7);
  const seats = [];
  for (let i = 0; i < 5; i++) seats.push([640 + i * 160, 280, 0], [640 + i * 160, 800, Math.PI]);
  seats.push([450, 540, -Math.PI / 2], [1470, 540, Math.PI / 2]);
  for (const [x, y, a] of seats) {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    box(-52, -36, 104, 90, 20, '#e4e1da', INK, 5);
    box(-60, -58, 120, 28, 12, '#c9c5bc', INK, 5);
    g.restore();
  }
  microphone(960, 540, 0.8);
});
S('c5g.1', c => {
  bench();
  paper(360, 70, 1200, 940);
  box(360, 70, 1200, 940, 0, null, INK, 3);
  text('Meeting notes', 440, 160, 56, { align: 'left' });
  line([[440, 210], [1480, 210]], { w: 5 });
  for (let i = 0; i < 4; i++) line([[440, 300 + i * 62], [1480 - (i % 2) * 220, 300 + i * 62]], { w: 12, color: GREY, p: F(c, 0.1 + i * 0.2) });
  const k = F(c, c.w('Under') - 0.6, 0.6);
  circle(500, 612, 30, INK);
  g.fillStyle = INK;
  g.beginPath();
  g.arc(500, 706, 54, Math.PI, 0);
  g.fill();
  box(590, 636, 250, 34, 8, '#9d998f', null);
  text(wrote('large-v3-turbo', 'digital silence, 60 s', false), 590, mix(540, 730, k), 56, { align: 'left', alpha: k });
  for (let i = 0; i < 3; i++) line([[440, 820 + i * 62], [1400 - i * 120, 820 + i * 62]], { w: 12, color: GREY });
});
S('c5h.1', c => {
  bench();
  microphone(300, 500, 1.6);
  line([[300, 690], [300, 760], [1350, 760]], { w: 12 });
  sheet(1570, 700, 'transcript', { w: 420, h: 520 });
  const shut = U(c, 0.1, 0.4);
  for (let i = 0; i < 3; i++) {
    const x = 340 + ((c.s * 380 + i * 230) % 660);
    line([[x, 760], [x + 15, 720], [x + 30, 800], [x + 45, 740], [x + 60, 760]], { w: 7, p: 1 });
  }
  gate(1080, 750, shut, 1.5);
  tag('voice filter: on', 960, 260, 64, { alpha: shut });
});
S('c5h.2', c => {
  bench();
  text('results/speech/speech.json · digital silence, 60 s · voice filter on', 110, 100, 34, { align: 'left', font: MONO });
  line([[110, 140], [1810, 140]], { w: 4 });
  ['tiny.en', 'base.en', 'small.en', 'large-v3-turbo'].forEach((model, i) => {
    const y = 270 + i * 190;
    g.save();
    g.globalAlpha = F(c, 0.1 + i * 0.25);
    text(model, 140, y, 64, { align: 'left', font: MONO });
    text(`"wrote": "${wrote(model, 'digital silence, 60 s', true)}"`, 1000, y, 64, { align: 'left', font: MONO });
    line([[110, y + 90], [1810, y + 90]], { w: 2, color: GREY });
    g.restore();
  });
});
S('c5i.1', c => {
  const m = shown('p-otter', [40, 560, 640], '"Speaker identification" · "AI Chat within and across meetings"');
  mark(m, 105, 652, 342, 672, F(c, c.w('Joining'), 0.7));
  mark(m, 105, 792, 254, 812, F(c, c.w('Naming'), 0.7));
});
S('c5i.2', c => {
  bench();
  bill(960, 310, 1, { s: 1.5 });
  ['join the call', 'name each speaker', 'ask about the meeting'].forEach((name, i) => {
    const x = 420 + i * 540, k = F(c, 0.1 + i * 0.25, 0.4);
    line([[960 + (i - 1) * 110, 500], [x, mix(520, 690, k)]], { w: 4 });
    paper(x - 230, mix(520, 690, k), 460, 100);
    box(x - 230, mix(520, 690, k), 460, 100, 0, null, INK, 3);
    text(name, x, mix(520, 690, k) + 52, 40);
  });
  tag('not tested', 960, 930, 68, { alpha: U(c, 0.35, 0.55) });
});
S('c5i.3', c => {
  bench();
  bill(960, 480, 1, { s: 2.4 });
  const k = U(c, 0.05, 0.35) - U(c, 0.85, 1);
  const x = mix(2200, 960, k);
  paper(x - 270, 640, 540, 160, PAPER, 2);
  box(x - 270, 640, 540, 160, 0, null, INK, 3);
  for (let i = 0; i < 4; i++) line([[x - 230, 676 + i * 32], [x + 230 - i * 50, 676 + i * 32]], { w: 8, color: '#77736a' });
  tag('text only', 960, 940, 64);
});

/* ---------- 6. the voice ---------- */
S('c6a.1', c => {
  bench();
  wave(IX.env['v-bass'], 120, 430, 1680, 480, {});
  chapter(6, 'THE VOICE', 2, F(c, 0.3, 0.6));
});
S('c6a.2', c => {
  const m = shown('p-kokoro', [0, 100, 900], '82 million parameters');
  mark(m, 96, 280, 660, 308, F(c, 0.5, 0.9));
});
S('c6a.3', c => {
  bench();
  const k = U(c, 0.1, 0.65), z = Math.exp(mix(Math.log(9), 0, k)), cx = mix(1500, 960, k), cy = mix(700, 540, k);
  cam(cx, cy, z);
  g.beginPath();
  g.ellipse(700, 560, 350, 200, 0, 0, Math.PI * 2);
  g.fillStyle = '#d8a760';
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 6;
  g.stroke();
  for (let i = 0; i < 4; i++) line(arcPts(480 + i * 150, 540, 50, 130, -2.2, -0.9, 16), { w: 9, color: '#8a5d24' });
  g.beginPath();
  g.ellipse(1500, 700, 21, 8, -0.35, 0, Math.PI * 2);
  g.fillStyle = PAPER;
  g.fill();
  g.lineWidth = 1.5;
  g.stroke();
  screen();
  const sx = x => (x - cx) * z + 960, sy = y => (y - cy) * z + 540;
  tag('82 million', sx(1500), Math.min(980, sy(700) + 100), 56);
  tag('35 billion', sx(700), sy(560) + 290, 56, { alpha: U(c, 0.4, 0.65) });
});
S('c6b.1', c => {
  bench();
  [['$16.99', c.w('prices')], ['version 3.10', c.w('version')]].forEach(([str, at], i) => {
    const x = 520 + i * 880;
    paper(x - 340, 360, 680, 300);
    box(x - 340, 360, 680, 300, 0, null, INK, 3);
    text(str, x, 512, 90);
    line([[x - 70, 780], [x - 15, 840], [x + 90, 720]], { w: 22, p: F(c, at + 0.3, 0.4) });
  });
});
S('c6b.2', c => {
  bench();
  const env = IX.env['v-bass'], dur = env.length / 100;
  const words = 'The bass player caught a bass, then took a bow and put down the bow.'.split(' ');
  const size = 70;
  let x = 150, y = 250, n = 0;
  for (const w of words) {
    const ww = measure(w, size);
    if (x + ww > 1770) { x = 150; y += 130; }
    text(w, x, y, size, { align: 'left', color: c.s >= n / words.length * dur * 0.9 ? INK : GREY });
    if (/^(bass|bow)/.test(w)) line([[x, y + 52], [x + measure(w.replace(/\W/g, ''), size), y + 52]], { w: 8 });
    x += ww + 24;
    n++;
  }
  wave(env, 150, 760, 1620, 360, { upTo: c.s });
});
function envelope(x, y) {
  paper(x - 620, y - 320, 1240, 640);
  box(x - 620, y - 320, 1240, 640, 0, null, INK, 5);
  box(x + 420, y - 270, 150, 170, 0, '#dcd8d0', INK, 4);
  text('Dr. Adams', x - 260, y + 20, 80, { align: 'left' });
  text("St. John's Dr.", x - 260, y + 140, 80, { align: 'left' });
}
S('c6c.1', c => {
  bench();
  envelope(mix(2700, 960, U(c, 0, 0.5)), 540);
});
S('c6c.2', c => {
  bench();
  wave(IX.env['v-address'], 120, 230, 1680, 300, { upTo: c.s });
  const size = 76, a = "Dr. Adams · St. John's ", b = 'Dr.';
  const x = 960 - measure(a + b, size) / 2;
  text(a + b, x, 560, size, { align: 'left' });
  const cx = x + measure(a, size) + measure(b, size) / 2;
  line(arcPts(cx, 560, 92, 66, -1.9, 4.4), { w: 9, p: U(c, 0.3, 0.55) });
  tag('it read: “St. John\'s Doctor”', 960, 860, 68, { alpha: U(c, 0.5, 0.65) });
});
S('c6d.1', c => {
  bench();
  disk(960, 440, 310, c.s * 2.6);
  tag('480 MB/s', 960, 920, 72);
});
S('c6d.2', c => {
  bench();
  wave(IX.env['v-speed'], 120, 190, 1680, 240, { upTo: c.s });
  const k = U(c, 0.2, 0.55);
  text('MB', 820 - 190 * k, 540, 170);
  text('s', 1080 + 190 * k, 540, 170);
  line([[950 - 40 - 40 * k, 540 + 80 + 90 * k], [950 + 40 + 40 * k, 540 - 80 - 90 * k]], { w: 18 + 14 * k });
  tag('it read: “M B slash S”', 960, 860, 68, { alpha: U(c, 0.45, 0.62) });
});
function fixed(x, y, wrong, right, k) {
  text(wrong, x, y, 90, { align: 'left', color: k > 0.3 ? '#77736a' : INK });
  line([[x - 10, y], [x + measure(wrong, 90) + 10, y]], { w: 10, p: clamp(k * 2) });
  const n = Math.round(right.length * clamp(k * 2 - 1));
  text(right.slice(0, n), x + 600, y, 90, { align: 'left' });
  return [x + 600 + measure(right.slice(0, n), 90), y];
}
S('c6e.1', c => {
  bench();
  paper(160, 200, 1600, 640);
  box(160, 200, 1600, 640, 0, null, INK, 3);
  const a = U(c, 0.05, 0.3), b = U(c, 0.32, 0.6);
  const p = fixed(300, 380, 'Dr.', 'Drive', a);
  const q = fixed(300, 640, 'MB/s', 'megabytes per second', b);
  const at = b > 0 ? q : p;
  pencil(Math.min(1700, at[0] + 30), at[1] + 30, 0.6);
});
S('c6e.2', c => {
  bench();
  for (let i = 0; i < 9; i++) {
    g.save();
    g.translate(720 + (rnd(i) - 0.5) * 60, 620 - i * 22);
    g.rotate((rnd(i + 20) - 0.5) * 0.16);
    paper(-330, -250, 660, 500);
    box(-330, -250, 660, 500, 0, null, INK, 3);
    for (let j = 0; j < 7; j++) line([[-270, -180 + j * 55], [250 - (j % 3) * 70, -180 + j * 55]], { w: 8, color: GREY });
    g.restore();
  }
  const k = U(c, 0.05, 0.5);
  pencil(mix(2100, 1220, k), 760, -0.25 + Math.sin(k * 14) * 0.18 * (1 - k));
});
S('c6f.1', c => {
  bench();
  box(230, 180, 460, 720, 40, '#e4e1da', INK, 8);
  const i = Math.floor(c.t * 100), v = IX.env.voice[i] || 0;
  circle(460, 340, 80, '#c9c5bc', INK, 7);
  circle(460, 340, 30 + 12 * v, '#77736a', INK, 5);
  circle(460, 660, 170, '#c9c5bc', INK, 8);
  circle(460, 660, 70 + 30 * v, '#77736a', INK, 6);
  wave(IX.env.voice, 800, 540, 1000, 460, { a: Math.max(0, c.t - 2), b: Math.max(0, c.t - 2) + 4, upTo: c.t });
});
S('c6g.1', async c => {
  await session('w1', 4 + c.s);
  screen();
  g.drawImage(cv, 0, 0, W, H, 240, 0, 1440, 810);
  g.fillStyle = BENCH;
  g.fillRect(0, 0, 240, 810);
  g.fillRect(1680, 0, 240, 810);
  g.fillRect(0, 810, W, H - 810);
  wave(IX.env.voice, 240, 900, 1440, 130, { a: Math.max(0, c.t - 3), b: Math.max(0, c.t - 3) + 6, upTo: c.t });
  text('narration: Kokoro-82M, voice "am_michael"', 960, 1030, 44);
});
S('c6h.1', c => {
  const m = shown('p-eleven', [330, 640, 480], '"Instant Voice Cloning": not tested');
  mark(m, 440, 778, 622, 800, F(c, 0.4, 0.8));
});
S('c6h.2', c => {
  bench();
  line([[1700, 0], [1700, H]], { w: 14 });
  g.fillStyle = '#b8b1a3';
  g.fillRect(1707, 0, W - 1707, H);
  const k = U(c, 0.1, 0.65);
  bill(mix(760, 1555, k), 540, 2, { s: 1.5, face: U(c, 0, 0.15) > 0.5 ? 0 : 1, rot: 0.08 * k });
});

/* ---------- 7. the new bill ---------- */
S('c7a.1', () => {
  bench();
  view(A['inv-answer'], [440, 0, 1000, 1080], 0, 0, 1000, 1080);
  line([[1000, 0], [1000, H]], { w: 6, cap: 'butt' });
  text('7 · THE', 1460, 450, 110);
  text('NEW BILL', 1460, 600, 110);
});
/** The bill sorted into what stays and what can go; n bills have been told to move across. */
function newBill(c, n) {
  bench();
  line([[960, 60], [960, 1040]], { w: 6, dash: [26, 20] });
  text('stays', 480, 100, 60);
  text('can go', 1440, 100, 60);
  bill(340, 360, 0, { s: 1.1 });
  bill(640, 360, 4, { s: 1.1 });
  [[3, 'backgrounds', 'check the edges'], [1, 'transcripts', 'text only, filter on'], [2, 'a voice', 'reading aloud']].forEach(([b, what, note], i) => {
    const k = i < n - 1 ? 1 : i === n - 1 ? U(c, 0.05, 0.45) : 0;
    const y = 290 + i * 290;
    bill(mix(230 + i * 260, 1130, k), mix(780, y, k), b, { s: 0.9 });
    if (k >= 1 || (i === n - 1 && c.u > 0.45)) {
      if (i === 0) bicycle(1390, y, i === n - 1 ? U(c, 0.45, 0.7) : 1);
      if (i === 1) gate(1390, y, i === n - 1 ? U(c, 0.45, 0.65) : 1);
      if (i === 2) line([[1340, y + 90], [1440, y - 90]], { w: 26, p: i === n - 1 ? U(c, 0.45, 0.65) : 1 });
      text(what, 1520, y - 26, 48, { align: 'left' });
      text(note, 1520, y + 34, 32, { align: 'left', weight: 400 });
    }
  });
}
S('c7a.2', c => newBill(c, 0));
S('c7b.1', c => newBill(c, 1));
S('c7b.2', c => newBill(c, 2));
S('c7b.3', c => newBill(c, 3));
S('c7c.1', c => {
  bench();
  [['bread', '13:46'], ['apples', '14:16'], ['piano', '13:44']].forEach(([id, time], i) => {
    const y = mix(1300, 220, F(c, 0.1 + i * 0.25, 0.5));
    contain(A[id], 40 + i * 627, y, 587, 400);
    text(time, 333 + i * 627, 760, 80, { alpha: F(c, 0.5 + i * 0.25) });
  });
  text('minutes : seconds for one picture', 960, 940, 44, { weight: 400 });
});
S('c7c.2', async c => {
  await session('w2', 125 + c.s);
  clockTag(125 + c.s);
  label('real speed, ' + OURS);
});
S('c7d.1', c => {
  const m = framed(A['p-chatgpt'], lerpR(R(0, 0, 1440), R(20, 420, 1030), U(c, 0.05, 0.5)), 40, 118, 844);
  label(IX.src['p-chatgpt']);
  mark(m, 93, 834, 290, 858, F(c, c.w('plan that costs'), 0.7));
  tag('$0', 1730, 180, 90);
});
S('c7d.2', c => {
  const [id, r] = c.u < 0.34 ? ['p-canva', R(40, 420, 720)] : c.u < 0.67 ? ['p-eleven', R(80, 370, 640)] : ['p-otter', R(40, 200, 900)];
  framed(A[id], r, 40, 118, 844);
  tag(id === 'p-canva' ? 'US$0' : '$0', 1730, 180, 90);
  label(IX.src[id]);
});
S('c7d.3', c => {
  bench();
  computer(330, 540, { cable: false });
  line([[500, 580], [1800, 580]], { w: 18, color: BLUE, p: U(c, 0, 0.3) });
  plug(494, 580);
  ['ChatGPT', 'Otter', 'ElevenLabs', 'Canva'].forEach((name, i) => {
    const x = 800 + i * 300, y = mix(-200, 580, F(c, 0.15 + i * 0.2, 0.45));
    paper(x - 125, y - 130, 250, 260);
    box(x - 125, y - 130, 250, 260, 0, null, INK, 3);
    text(name, x, y - 70, 38);
    text('$0', x, y + 30, 90);
    text('plan, with limits', x, y + 100, 26, { weight: 400 });
  });
});
S('c7e.1', c => {
  bench();
  const k = U(c, 0, 0.5);
  cam(900, 580, mix(1.6, 2.4, k));
  computer(700, 540);
  invoice(mix(660, 792, U(c, 0.1, 0.55)), 580, 0.55);
});
S('c7e.2', c => {
  bench();
  code(fileLines('nonet'), 'screen-recording/no-network.txt', { size: 34, y: 180, hi: /Could not resolve host/, lit: F(c, 0.8, 0.7) });
});
S('c7e.3', c => {
  bench();
  invoice(420, 540, 1.9);
  const nodes = [[1400, 260], [1700, 400], [1320, 540], [1560, 640], [1760, 800], [1420, 850]];
  g.save();
  g.globalAlpha = U(c, 0, 0.3);
  for (const [i, j] of [[0, 1], [0, 2], [2, 3], [1, 3], [3, 4], [3, 5], [2, 5], [4, 5]]) line([nodes[i], nodes[j]], { w: 9, color: BLUE });
  for (const [x, y] of nodes) circle(x, y, 30, PAPER, BLUE, 10);
  g.restore();
});
function folder(x, y) {
  paper(x - 270, y - 190, 540, 380, '#d9c48e');
  box(x - 270, y - 230, 200, 50, 10, '#d9c48e', INK, 5);
  box(x - 270, y - 190, 540, 380, 8, '#d9c48e', INK, 6);
  line(arcPts(x, y - 10, 52, 62, Math.PI, Math.PI * 2), { w: 16 });
  box(x - 76, y - 10, 152, 120, 14, '#c9c5bc', INK, 6);
  circle(x, y + 40, 14, INK);
  line([[x, y + 46], [x, y + 74]], { w: 9 });
}
function postcard(x, y) {
  paper(x - 270, y - 180, 540, 360);
  box(x - 270, y - 180, 540, 360, 0, null, INK, 4);
  line([[x, y - 140], [x, y + 140]], { w: 4 });
  box(x + 150, y - 140, 80, 96, 0, '#dcd8d0', INK, 3);
  for (let i = 0; i < 3; i++) line([[x + 40, y + 30 + i * 46], [x + 220, y + 30 + i * 46]], { w: 7, color: GREY });
  for (let i = 0; i < 6; i++) line([[x - 230, y - 100 + i * 42], [x - 40 - (i % 3) * 30, y - 100 + i * 42]], { w: 7, color: GREY });
}
S('c7f.1', c => {
  bench();
  folder(520, 540);
  postcard(1400, 540);
  coil(520, 780, 120, 6, U(c, 0.35, 0.75), 12);
});
S('c7f.2', c => {
  bench();
  folder(520, 540);
  postcard(1400, 540);
  const a = U(c, 0.05, 0.4), b = U(c, 0.45, 0.8);
  coil(mix(520, 1400, a) + 260 * b, mix(780, 360, a) + 900 * b * b, 120, 6, 1, 12);
});
S('c7g.1', c => {
  bench(1);
  cam(960, 540, mix(1.2, 1, U(c, 0, 0.6)));
  pool(960, 500, 900, 520);
  line(bez([-100, 700], [200, 720], [60, 960], [300, 950]), { w: 18, color: BLUE });
  g.save();
  g.translate(330, 950);
  g.scale(-1, 1);
  plug(-30, 0);
  g.restore();
  screen();
  tag('What broke in the small pool?', 960, 950, 56);
});
S('c7g.2', c => {
  view(A['pool-answer'], lerpR([0, 0, 1920, 1080], R(96, 54, 1728), U(c, 0, 0.6)));
  label(OURS);
});
S('c7h.1', c => {
  bench(0.6);
  const k = U(c, 0.1, 0.9);
  cam(960, mix(600, 540, k), mix(1.05, 0.8, k));
  computer(960, 540);
  bill(330, 860, 0, { s: 0.9, rot: -0.07 });
  bill(590, 885, 4, { s: 0.9, rot: 0.09 });
  pool(1560, 180, 420, 240);
});
