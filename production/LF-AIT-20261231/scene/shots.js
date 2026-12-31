// The shot list. Each shot starts on a word of its paragraph (cue), so the picture follows the narration.
// draw(t, shot, cam) is called with the absolute time t.
(async function () {
  const { C, pop, out, serif, sans, text, rrect, shadow, camAt, layer, bg, print, tag, source, docPage, bars, bigNumber, quote, flow, rows, timeline, chapterChip } = K;
  const { clamp, ease, span } = LF;
  const g = () => K.ctx;
  const S = [];
  const shot = (p, cue, dark, draw, o = {}) => S.push({ p, cue, dark, draw, ...o });
  const head = (cam, title, sub, color) => layer({ x: cam.x * 0.1, y: cam.y * 0.1, z: 1 + (cam.z - 1) * 0.12 }, 1, () => {
    text(title, 120, 150, { font: serif(72, 700), color: color || C.ink });
    if (sub) text(sub, 122, 206, { font: sans(30, 500), color: color ? '#bdb6a8' : C.mute });
  });
  const front = (cam, fn) => layer(cam, 0.8, fn);
  const mid = (cam, fn) => layer(cam, 1, fn);
  const slide = (t, s, delay = 0) => (1 - out(span(t, s.t0 + delay, s.t0 + delay + 0.8))) * 240;
  const FIL = 'NVIDIA quarterly filing for 25 Oct 2026, as reported by 24/7 Wall St. and Yahoo Finance';
  const CALL = 'NVIDIA Q2 FY2027 earnings call transcript (FactSet), 26 Aug 2026';

  // ---------- 0: the signature ----------
  shot(0, null, false, (t, s, cam) => {
    mid(cam, () => print('nvidia_hq', 130 - slide(t, s), 150, 1180, 720, { cap: 'Nvidia headquarters, California', rot: -1 }));
    front(cam, () => {
      shadow(() => rrect(1340 + slide(t, s, 0.4), 330, 480, 330, 6, C.card));
      text('AUGUST', 1380 + slide(t, s, 0.4), 420, { font: sans(36, 700), color: C.mute, spacing: 6 });
      text('2026', 1374 + slide(t, s, 0.4), 560, { font: serif(150, 700) });
      text('Nvidia sells the chips for AI', 1380 + slide(t, s, 0.4), 620, { font: sans(27, 500) });
    });
  });
  shot(0, 'ceiling', true, (t, s, cam) => {
    mid(cam, () => bigNumber({ x: 960, y: 560, v: 105, pre: '$', suf: 'B', size: 330, align: 'center', color: C.green2, textColor: '#efebe2',
      label: 'maximum guarantee on lease and power payments', width: 1500 }, t, s));
    front(cam, () => tag('A CEILING, NOT A PAYMENT', 735, 800, C.amber, pop(t, s.t0 + 1.4)));
    source('NVIDIA press release and blog, 17 Aug 2026; quarterly filing', true);
  });
  shot(0, 'customer', false, (t, s, cam) => { mid(cam, () => flow(['guar', 'lease'], t, s, { step: 1.3 })); head(cam, 'Who owes whom', 'If certain payments are not covered, the guarantor may have to cover them'); source('NVIDIA blog, 17 Aug 2026'); },
    { cam: [{ x: 240, y: 0, z: 1.14 }, { x: 290, y: 0, z: 1.24 }] });
  shot(0, 'building', true, (t, s, cam) => {
    mid(cam, () => print('hall', 90, 90, 1340, 820, { cap: 'A data hall (illustrative, not the Ohio campus)', fy: 0.5 }));
    front(cam, () => { rows([['Exclusive', 'Nvidia is the sole AI compute supplier at the campus'], ['20 years', 'OpenAI leases from SB Energy']], 1350 + slide(t, s, 0.3), 330, 500, t, s, { h: 220, step: 1.4 }); });
  });

  // ---------- 1: the question ----------
  shot(1, null, true, (t, s) => { docPage('blog', t, s, { zoom: 1.55 }); source('NVIDIA blog by Jensen Huang, 17 Aug 2026', true); });
  shot(1, 'answer', false, (t, s, cam) => {
    mid(cam, () => print('huang', 120 - slide(t, s), 170, 620, 760, { cap: 'Jensen Huang, Nvidia chief executive', rot: -1.5 }));
    front(cam, () => quote({ q: 'No. OpenAI will pay the lease.', x: 880, y: 420, width: 900, size: 100, who: 'Jensen Huang', where: 'Nvidia blog, 17 August 2026' }, t, s));
  });
  shot(1, 'film', false, (t, s, cam) => {
    mid(cam, () => flow(['chips', 'invest', 'guar', 'lease', 'q'], t, s, { step: 0.9 }));
    head(cam, 'One seller, several roles', 'Investor · guarantor · supplier');
  }, { cam: [{ x: 200, y: -40, z: 1.08 }, { x: 260, y: -60, z: 1.2 }] });
  shot(1, 'demand', true, (t, s, cam) => {
    mid(cam, () => {
      text('How much of the AI boom', 960, 420, { font: serif(96, 700), color: '#efebe2', align: 'center', a: pop(t, s.t0) });
      text('is real demand?', 960, 545, { font: serif(96, 700), color: C.green2, align: 'center', a: pop(t, s.t0 + 0.7) });
    });
    front(cam, () => { print('gpu', 250, 650, 420, 290, { rot: -4 }); print('racks', 750, 690, 420, 290, { rot: 2 }); print('huang', 1250, 650, 420, 290, { rot: 4, fy: 0.15 }); });
  }, { cam: [{ x: -30, y: 40, z: 1.0 }, { x: 30, y: -30, z: 1.13 }] });

  // ---------- 2: the richest seller ----------
  shot(2, null, false, (t, s, cam) => {
    head(cam, 'The richest seller', 'Three months to 25 October 2026');
    mid(cam, () => print('nvidia_hw', 120 - slide(t, s), 290, 780, 560, { cap: 'Nvidia system in a research computing center', rot: -1 }));
    front(cam, () => bigNumber({ x: 1010, y: 560, v: 115.8, dp: 1, pre: '$', suf: 'B', size: 230, label: 'quarterly revenue, up 103% on a year earlier', width: 780 }, t, s));
    source('NVIDIA results release, 17 Nov 2026');
  });
  shot(2, 'net', false, (t, s, cam) => {
    head(cam, 'Profit and cash', 'NVIDIA, fiscal 2027');
    mid(cam, () => bars({ x: 320, y: 340, w: 1280, h: 520, max: 125, items: [
      { v: 65.3, dp: 1, pre: '$', suf: 'B', label: 'Net income, one quarter' }, { v: 122.7, dp: 1, pre: '$', suf: 'B', label: 'Operating cash flow, nine months', color: C.ink }] }, t, s));
    source('NVIDIA results release, 17 Nov 2026');
  });
  shot(2, 'history', true, (t, s) => { docPage('pr_q3', t, s, { zoom: 1.5, needle: 1 }); source('NVIDIA newsroom, 17 Nov 2026', true); });

  // ---------- 3: who can pay ----------
  shot(3, null, false, (t, s, cam) => {
    head(cam, 'Who can pay for the machines?');
    mid(cam, () => {
      rows([['Big cloud companies', 'Pay from their own earnings', C.green], ['Frontier AI labs', 'Growing faster than their balance sheets', C.amber]], 120, 320, 900, t, s, { h: 230, step: 2.2 });
      print('hall', 1140 + slide(t, s), 300, 660, 500, { cap: 'Inside a data center', rot: 1.2 });
    });
  });
  shot(3, 'frontier', false, (t, s, cam) => {
    head(cam, 'The frontier labs');
    mid(cam, () => { print('altman', 200 - slide(t, s), 290, 640, 580, { cap: 'Sam Altman, OpenAI', rot: -2 }); });
    front(cam, () => { print('amodei', 1060 + slide(t, s, 0.4), 330, 640, 580, { cap: 'Dario Amodei, Anthropic', rot: 2 }); });
  });
  shot(3, 'colette', true, (t, s) => { docPage('call_labs', t, s, { zoom: 1.55, pw: 1100, follow: 0.1 }); source(CALL, true); });
  shot(3, 'demand', false, (t, s, cam) => {
    mid(cam, () => quote({ q: 'They are growing faster than what their balance sheets and credit profiles can support.', x: 250, y: 330, width: 1420, size: 82,
      who: 'Colette Kress, Nvidia chief financial officer', where: 'Earnings call, 26 August 2026' }, t, s));
    front(cam, () => tag('COMPANY STATEMENT', 250, 180, C.ink, pop(t, s.t0 + 0.4)));
  });

  // ---------- 4: the investor, OpenAI ----------
  shot(4, null, true, (t, s) => { docPage('pr_loi', t, s, { zoom: 1.45, needle: 0 }); source('NVIDIA newsroom, 22 Sep 2025 (letter of intent)', true); });
  shot(4, 'released', false, (t, s, cam) => {
    head(cam, 'Money in, stage by stage', 'The September 2025 plan: investment follows deployment');
    mid(cam, () => bars({ x: 260, y: 330, w: 1400, h: 530, max: 105, items: [
      { v: 100, pre: 'up to $', suf: 'B', label: 'Planned, September 2025 (intent)', color: '#9fb8a9' }, { v: 30, pre: '$', suf: 'B', label: 'Put in, February 2026 round' }] }, t, s));
    source('NVIDIA, 22 Sep 2025; CNBC, 27 Feb 2026');
  });
  shot(4, 'february', false, (t, s, cam) => {
    head(cam, "OpenAI's $110 billion round", '27 February 2026');
    mid(cam, () => rows([['Amazon  $50B', '$15B first, $35B more on conditions', C.blue], ['Nvidia  $30B', 'and OpenAI to use Nvidia Vera Rubin capacity', C.green], ['SoftBank  $30B', 'Pre-money valuation $730B', C.ink]], 160, 290, 1000, t, s, { h: 200, step: 1.2 }));
    front(cam, () => print('altman', 1280 + slide(t, s), 290, 500, 570, { cap: 'Sam Altman', rot: 2 }));
    source('CNBC, 27 Feb 2026');
  });
  shot(4, 'announcement', false, (t, s, cam) => {
    mid(cam, () => flow(['invest', 'chips'], t, s, { step: 1.2 }));
    head(cam, 'The first loop', 'Nvidia invests; OpenAI commits to Nvidia systems');
    text('3 GW inference  +  2 GW training on Vera Rubin', 960, 900, { font: sans(38, 700), align: 'center', color: C.green, a: pop(t, s.t0 + 2) });
    source('CNBC, 27 Feb 2026');
  }, { cam: [{ x: 250, y: -30, z: 1.1 }, { x: 300, y: -60, z: 1.22 }] });

  // ---------- 5: not only OpenAI ----------
  shot(5, null, false, (t, s, cam) => {
    mid(cam, () => flow(['invest', 'chips', 'anth', 'anthchips'], t, s, { instant: 2, step: 1.2 }));
    head(cam, 'Not only OpenAI', 'Anthropic: up to $10 billion');
    source('CNBC and NVIDIA, Nov 2025; Yahoo Finance');
  }, { cam: [{ x: 250, y: 20, z: 1.04 }, { x: 290, y: 40, z: 1.14 }] });
  shot(5, 'august', true, (t, s) => { docPage('call_fifty', t, s, { zoom: 1.55, pw: 1100, follow: 0.1 }); source(CALL, true); });
  shot(5, 'watch', false, (t, s, cam) => {
    head(cam, 'On the balance sheet', 'Stakes in private companies (non-marketable securities)');
    mid(cam, () => bars({ x: 320, y: 330, w: 1280, h: 540, max: 70, items: [
      { v: 22.3, dp: 1, pre: '$', suf: 'B', label: '25 January 2026', color: '#9fb8a9' }, { v: 65.5, dp: 1, pre: '$', suf: 'B', label: '25 October 2026' }] }, t, s));
    source('NVIDIA balance sheet, results release 17 Nov 2026');
  });
  shot(5, 'filing', true, (t, s, cam) => {
    mid(cam, () => {
      bigNumber({ x: 150, y: 520, v: 114, pre: '$', suf: 'B', size: 260, color: C.green2, textColor: '#efebe2', label: 'equity investments held, 25 October', width: 760 }, t, s);
      bigNumber({ x: 1100, y: 520, v: 20, pre: '+$', suf: 'B', size: 260, color: C.amber2, textColor: '#efebe2', label: 'further investment commitments', width: 700 }, t, s);
    });
    source(FIL, true);
  });

  // ---------- 6: the bets have paid ----------
  shot(6, null, false, (t, s, cam) => {
    head(cam, 'A paper gain', 'Unrealized: recorded on the books, not cash');
    mid(cam, () => bigNumber({ x: 180, y: 600, v: 12.7, dp: 1, pre: '$', suf: 'B', size: 300, label: 'November gain on one private stake', width: 900 }, t, s));
    front(cam, () => { tag('CNBC, CITING A SOURCE: ANTHROPIC', 1100, 330, C.amber, pop(t, s.t0 + 2.2)); print('amodei', 1160 + slide(t, s), 420, 600, 430, { cap: 'Anthropic chief executive Dario Amodei', rot: 1.5 }); });
    source(FIL);
  });
  shot(6, 'huang', true, (t, s, cam) => {
    mid(cam, () => print('huang', 1180 + slide(t, s), 160, 620, 760, { rot: 1.5 }));
    front(cam, () => quote({ q: 'The only regret I have is that I didn’t invest more and sooner.', x: 190, y: 340, width: 850, size: 76, color: '#f3efe6', accent: C.green2,
      who: 'Jensen Huang', where: 'Earnings call, 26 August 2026' }, t, s));
    source(CALL, true);
  });
  shot(6, 'right', false, (t, s, cam) => {
    head(cam, 'The upside, if he is right', 'The money can come back twice');
    mid(cam, () => rows([['As chip sales', 'The labs buy or rent Nvidia systems'], ['As shares', 'The stakes rise in value', C.blue]], 460, 340, 1000, t, s, { h: 250, step: 1.4 }));
  });

  // ---------- 7: the guarantor ----------
  shot(7, null, false, (t, s, cam) => {
    head(cam, 'The second tool: credit', 'PORTS-Pike Technology Campus, Ohio');
    mid(cam, () => print('cabling', 120 - slide(t, s), 280, 1000, 620, { cap: 'Server cabling (illustrative, not the Ohio site)', rot: -1 }));
    front(cam, () => rows([['SB Energy', 'builds and owns the data center', C.blue], ['OpenAI', 'leases it for 20 years', C.ink], ['Nvidia', 'exclusive compute supplier', C.green]], 1180, 300, 640, t, s, { h: 200, step: 1.2 }));
    source('NVIDIA press release, 17 Aug 2026');
  });
  shot(7, 'putting', false, (t, s, cam) => {
    mid(cam, () => flow(['lease', 'stake', 'guar'], t, s, { step: 1.3 }));
    head(cam, 'What Nvidia puts in', '$1.5 billion of equity, plus support for defined payments');
    source('NVIDIA blog and press release, 17 Aug 2026');
  }, { cam: [{ x: 300, y: -10, z: 1.18 }, { x: 340, y: 0, z: 1.3 }] });
  shot(7, 'return', true, (t, s) => { docPage('pr_ohio', t, s, { zoom: 1.08, needle: 0 }); source('NVIDIA newsroom, 17 Aug 2026', true); });
  shot(7, 'estimated', false, (t, s, cam) => {
    head(cam, 'What one hardware generation could be worth', 'Revenue to Nvidia, per generation installed at the site');
    mid(cam, () => text('$150–200B', 960, 620, { font: serif(260, 700), align: 'center', color: C.green, a: pop(t, s.t0 + 0.2) }));
    front(cam, () => { tag('NVIDIA ESTIMATE', 840, 720, C.amber, pop(t, s.t0 + 1)); text('about 1.5 million GPUs each time', 960, 850, { font: sans(40, 500), align: 'center', a: pop(t, s.t0 + 1.8) }); });
    source('NVIDIA blog, 17 Aug 2026');
  });

  // ---------- 8: the fine print ----------
  shot(8, null, false, (t, s, cam) => {
    head(cam, 'The fine print', 'Limits on the Ohio guarantee');
    mid(cam, () => rows([['Nothing paid', 'No payments made on any guarantee'], ['Switches on in stages', 'Only as each lease starts; first expected in fiscal 2029'], ['Can fall away', 'Ends if OpenAI earns a satisfactory credit rating']], 130, 280, 1180, t, s, { h: 215, step: Math.max(1.5, (s.t1 - s.t0) / 3.6) }));
    front(cam, () => print('power', 1400 + slide(t, s), 300, 420, 620, { cap: 'Power is part of the package', rot: 1.5 }));
    source(FIL);
  }, { cam: [{ x: -20, y: -10, z: 1.0 }, { x: 40, y: 20, z: 1.07 }] });
  shot(8, 'switches', false, (t, s, cam) => {
    head(cam, 'Why the dates matter', 'Capacity arrives in phases');
    mid(cam, () => timeline([['Aug 2026', 'Guarantee announced'], ['From 2028', 'First capacity due'], ['Fiscal 2029', 'First lease expected', C.amber], ['+20 years', 'Lease term', C.ink]], 540, t, s));
    front(cam, () => tag('NVIDIA FISCAL 2029 BEGINS EARLY 2028', 700, 850, C.ink, pop(t, s.t0 + 3)));
    source('NVIDIA press release, 17 Aug 2026; quarterly filing');
  });
  shot(8, 'november', true, (t, s, cam) => {
    mid(cam, () => quote({ q: 'Our guarantee doesn’t exist anymore.', x: 260, y: 430, width: 1400, size: 110, color: '#f3efe6', accent: C.amber2,
      who: 'Colette Kress, on a project that fails the early conditions', where: 'November 2026 earnings call, as reported by TechCrunch' }, t, s));
    source('TechCrunch, 18 Nov 2026', true);
  });
  shot(8, 'limits', true, (t, s, cam) => {
    mid(cam, () => { print('hall', 160, 150, 900, 620, { cap: 'Illustrative data hall', rot: -1.5 }); });
    front(cam, () => rows([['Real limits', 'Conditional, phased, and shrinking as rent is paid', C.green2]], 1120, 400, 700, t, s, { h: 240 }));
    source(FIL, true);
  });

  // ---------- 9: beyond Ohio ----------
  shot(9, null, false, (t, s, cam) => {
    head(cam, 'Ohio is not the only promise', 'Maximum guarantee exposure, 25 October 2026');
    mid(cam, () => bars({ x: 200, y: 320, w: 1520, h: 550, max: 122, items: [
      { v: 105, pre: '$', suf: 'B', label: 'OpenAI campus, Ohio', color: C.amber }, { v: 9.5, dp: 1, pre: '$', suf: 'B', label: 'Power and systems credit support', color: C.blue },
      { v: 3.5, dp: 1, pre: '$', suf: 'B', label: 'Land, power, shell for cloud firms', color: C.ink }, { v: 118, pre: '$', suf: 'B', label: 'Total ceiling' }] }, t, s));
    source(FIL);
  });
  shot(9, 'showed', true, (t, s, cam) => {
    mid(cam, () => bigNumber({ x: 960, y: 560, v: 32, pre: '$', suf: 'B', size: 320, align: 'center', color: C.amber2, textColor: '#efebe2', label: 'commitments to buy cloud capacity, typically six-year terms', width: 1600 }, t, s));
    front(cam, () => { print('racks', 120, 700, 360, 240, { rot: -5 }); print('gpu', 1440, 120, 360, 240, { rot: 4 }); });
    source(FIL, true);
  });
  shot(9, 'described', false, (t, s, cam) => {
    mid(cam, () => flow(['lend', 'floor', 'cloud'], t, s, { step: 1.5 }));
    head(cam, 'A guaranteed floor', 'Lenders fund the project; Nvidia shares revenue above the floor');
    source(CALL);
  }, { cam: [{ x: -300, y: 60, z: 1.2 }, { x: -340, y: 90, z: 1.34 }] });
  shot(9, 'loans', true, (t, s) => { docPage('call_loans', t, s, { zoom: 1.55, pw: 1100, follow: 0.1 }); source(CALL, true); });

  // ---------- 10: the wider web ----------
  shot(10, null, false, (t, s, cam) => {
    head(cam, 'Not only Nvidia');
    mid(cam, () => print('su', 130 - slide(t, s), 260, 640, 660, { cap: 'Lisa Su, AMD chief executive', rot: -1.5 }));
    front(cam, () => bigNumber({ x: 900, y: 540, v: 160, suf: 'M', size: 280, color: C.red, label: 'AMD shares OpenAI can earn through a warrant, as it deploys AMD chips', width: 880 }, t, s));
    source('AMD press release, 6 Oct 2025');
  });
  shot(10, 'committed', false, (t, s, cam) => {
    mid(cam, () => flow(['amdw', 'orc', 'invest', 'chips'], t, s, { step: 0.8 }));
    head(cam, 'The web widens', '');
    source('AMD, 6 Oct 2025; Congressional Research Service, 16 Nov 2026');
  }, { cam: [{ x: 0, y: -130, z: 1.08 }, { x: 40, y: -160, z: 1.2 }] });
  shot(10, 'oracle', false, (t, s, cam) => {
    head(cam, 'Oracle builds ahead of the money', 'Latest quarter, to 30 November 2026');
    mid(cam, () => { print('ellison', 120 - slide(t, s), 290, 560, 580, { cap: 'Larry Ellison, Oracle co-founder', rot: -1 }); });
    front(cam, () => bars({ x: 800, y: 330, w: 1000, h: 500, max: 140, items: [
      { v: -24.4, dp: 1, pre: '$', suf: 'B', label: 'Free cash flow (negative)', color: C.red }, { v: 135, pre: '≈$', suf: 'B', label: 'Debt', color: C.ink }] }, t, s));
    source('CNBC, 14 Dec 2026');
  });

  // ---------- 11: Anthropic ----------
  shot(11, null, false, (t, s, cam) => {
    head(cam, 'Now the customers', 'Anthropic, July to September 2026');
    mid(cam, () => print('amodei', 120 - slide(t, s), 290, 640, 580, { cap: 'Dario Amodei, Anthropic', rot: -1.5 }));
    front(cam, () => bigNumber({ x: 900, y: 580, v: 17.0, dp: 1, pre: '$', suf: 'B', size: 260, label: 'revenue in a single quarter', width: 800 }, t, s));
    source('Anthropic IPO filing (S-1/A), as analysed by sec-api.io');
  });
  shot(11, 'filing', false, (t, s, cam) => {
    head(cam, 'What it has promised', 'Drawn to the same scale');
    mid(cam, () => bars({ x: 320, y: 320, w: 1280, h: 550, max: 930, items: [
      { v: 17, pre: '$', suf: 'B', label: 'Revenue, Q3 2026' }, { v: 895, pre: '$', suf: 'B', label: 'Future commitments, mostly computing', color: C.amber }] }, t, s));
    source('Anthropic S-1/A, via sec-api.io');
  });
  shot(11, 'half', false, (t, s, cam) => {
    head(cam, 'When it falls due', 'Committed spend of about $895 billion');
    mid(cam, () => {
      const u = ease(span(t, s.t0 + 0.3, s.t0 + 2.2));
      shadow(() => rrect(160, 440, 1600, 190, 8, C.card));
      g().fillStyle = C.amber; g().fillRect(160, 440, 1600 * 0.5 * u, 190);
      g().fillStyle = C.ink; g().fillRect(160 + 1600 * 0.5, 440, 1600 * 0.5 * u, 190);
      text('$447.5B before 2031', 560, 555, { font: serif(56, 700), color: '#fff', align: 'center', a: u });
      text('the rest, mostly 2031–2045', 1360, 555, { font: serif(50, 700), color: '#fff', align: 'center', a: u });
    });
    front(cam, () => text('About $214B is subject to termination rights or conditions', 960, 780, { font: sans(38, 600), align: 'center', color: C.blue, a: pop(t, s.t0 + 3) }));
    source('Anthropic S-1/A, via sec-api.io');
  });
  shot(11, 'google', false, (t, s, cam) => {
    mid(cam, () => flow(['goog', 'anthchips', 'anth'], t, s, { step: 1 }));
    head(cam, 'Both sides of the table', 'Google and Amazon: investors in Anthropic, and suppliers to it');
    source('Anthropic S-1/A, via sec-api.io');
  }, { cam: [{ x: 120, y: 160, z: 1.14 }, { x: 160, y: 190, z: 1.26 }] });

  // ---------- 12: OpenAI ----------
  shot(12, null, false, (t, s, cam) => {
    head(cam, 'OpenAI: a murkier picture', 'Still private');
    mid(cam, () => print('altman', 130 - slide(t, s), 280, 700, 620, { cap: 'Sam Altman, OpenAI', rot: -1 }));
    front(cam, () => { tag('REPORTED BY THE INFORMATION · NOT AUDITED', 940, 420, C.amber, pop(t, s.t0 + 1)); text('Projections for 2026, as of 1 December', 940, 540, { font: serif(48, 600), width: 820, a: pop(t, s.t0 + 1.6) }); });
    source('Investing.com via Yahoo Finance, 1 Dec 2026');
  });
  shot(12, 'burn', false, (t, s, cam) => {
    head(cam, 'Cash out against revenue', 'OpenAI, 2026, reported projections');
    mid(cam, () => bars({ x: 320, y: 320, w: 1280, h: 550, max: 50, items: [
      { v: 45, pre: '≈$', suf: 'B', label: 'Cash burn', color: C.red }, { v: 35, pre: '≈$', suf: 'B', label: 'Revenue' }] }, t, s));
    source('The Information, as reported by Investing.com, 1 Dec 2026');
  });
  shot(12, 'commitments', true, (t, s, cam) => {
    mid(cam, () => bigNumber({ x: 960, y: 500, v: 750, pre: '≈$', suf: 'B', size: 300, align: 'center', color: C.amber2, textColor: '#efebe2', label: 'computing commitments through 2030 (reported)', width: 1600 }, t, s));
    front(cam, () => {
      const u = ease(span(t, s.t0 + 2.5, s.t0 + 4.5));
      rrect(560, 760, 800, 60, 8, '#2c3038'); rrect(560, 760, 800 * (11 / 20) * u, 60, 8, C.green2);
      text('new round: $11B secured of a $20B target', 960, 880, { font: sans(36, 600), color: '#efebe2', align: 'center', a: u });
    });
    source('The Information, as reported by Investing.com, 1 Dec 2026', true);
  });
  shot(12, 'reporting', true, (t, s, cam) => {
    mid(cam, () => { print('openai', 130, 130, 1100, 760, { cap: 'Pioneer Building, San Francisco: an OpenAI office', rot: -1 }); });
    front(cam, () => rows([['The next cheque', 'Much depends on continued fundraising', C.amber]], 1280, 420, 560, t, s, { h: 240 }));
  });

  // ---------- 13: Lucent ----------
  shot(13, null, false, (t, s, cam) => {
    head(cam, 'We have seen this before', 'The telecom boom');
    mid(cam, () => { print('bell', 130 - slide(t, s), 280, 1040, 620, { cap: 'The former Bell Labs complex in Holmdel, later part of Lucent', rot: -1, fy: 0.5 }); });
    front(cam, () => rows([['Lucent', 'equipment maker', C.red], ['Its buyers', 'young telecom firms, financed by Lucent', C.ink]], 1220, 350, 600, t, s, { h: 210, step: 1.6 }));
    source('Lazonick & March, The Rise and Fall of Lucent Technologies');
  });
  shot(13, 'agreed', false, (t, s, cam) => {
    head(cam, "Lucent's customer credit", 'End of fiscal 2000');
    mid(cam, () => bars({ x: 320, y: 320, w: 1280, h: 550, max: 8.8, items: [
      { v: 8.1, dp: 1, pre: '$', suf: 'B', label: 'Agreed loans and guarantees (up to)', color: C.red }, { v: 2.1, dp: 1, pre: '$', suf: 'B', label: 'Outstanding', color: C.ink }] }, t, s));
    source('Lazonick & March, The Rise and Fall of Lucent Technologies');
  });
  shot(13, 'winstar', true, (t, s, cam) => {
    mid(cam, () => bigNumber({ x: 150, y: 500, v: 700, pre: '$', suf: 'M', size: 250, color: '#e0685b', textColor: '#efebe2', label: 'written off after Winstar went bankrupt', width: 800 }, t, s));
    front(cam, () => rows([['2001  $2.2B', 'provisions for bad customer debts', C.red], ['2002  $1.3B', 'further provisions', C.red]], 1120, 330, 640, t, s, { h: 220, step: 1.5 }));
    source('Lazonick & March, The Rise and Fall of Lucent Technologies', true);
  });

  // ---------- 14: the rebuttal ----------
  shot(14, null, false, (t, s, cam) => {
    mid(cam, () => quote({ q: 'Unlike Lucent, NVIDIA does not rely on vendor financing arrangements to grow revenue.', x: 250, y: 360, width: 1420, size: 80,
      who: 'Nvidia memo', where: 'As quoted by Yahoo Finance, November 2025' }, t, s));
    front(cam, () => tag('NVIDIA’S ANSWER', 250, 200, C.green, pop(t, s.t0 + 0.3)));
    source('Yahoo Finance, 29 Nov 2025');
  });
  shot(14, 'differences', false, (t, s, cam) => {
    head(cam, 'The differences are real');
    mid(cam, () => rows([['Enormously profitable', '$65.3B net income in one quarter'], ['Redeployable machines', '“Our risk is limited” — Colette Kress', C.blue], ['Paying users', 'The labs sell products people buy', C.ink]], 130, 280, 1000, t, s, { h: 215, step: Math.max(1.3, (s.t1 - s.t0) / 3.6) }));
    front(cam, () => print('nvidia_hw', 1210 + slide(t, s), 330, 600, 480, { cap: 'Nvidia system in a research computing center', rot: 1.5 }));
    source('NVIDIA results 17 Nov 2026; earnings call 26 Aug 2026');
  });
  shot(14, 'anthropic', false, (t, s, cam) => {
    head(cam, 'Anthropic revenue', 'One quarter against the whole previous year');
    mid(cam, () => bars({ x: 320, y: 320, w: 1280, h: 550, max: 18.5, items: [
      { v: 4.6, dp: 1, pre: '$', suf: 'B', label: 'All of 2025', color: '#9fb8a9' }, { v: 17.0, dp: 1, pre: '$', suf: 'B', label: 'Q3 2026 alone' }] }, t, s));
    source('Anthropic S-1/A, via sec-api.io');
  });

  // ---------- 15: warning signs ----------
  shot(15, null, false, (t, s, cam) => {
    head(cam, 'What customers owe Nvidia', 'Accounts receivable');
    mid(cam, () => bars({ x: 320, y: 320, w: 1280, h: 550, max: 90, items: [
      { v: 33.4, dp: 1, pre: '$', suf: 'B', label: 'A year earlier', color: '#c9b79a' }, { v: 81.0, dp: 1, pre: '$', suf: 'B', label: '25 October 2026', color: C.amber }] }, t, s));
    source(FIL);
  });
  shot(15, 'grew', true, (t, s, cam) => {
    mid(cam, () => {
      bigNumber({ x: 180, y: 540, v: 143, pre: '+', suf: '%', size: 260, color: C.amber2, textColor: '#efebe2', label: 'receivables, year on year', width: 700 }, t, s);
      bigNumber({ x: 1080, y: 540, v: 103, pre: '+', suf: '%', size: 260, color: C.green2, textColor: '#efebe2', label: 'revenue, year on year', width: 700 }, t, s);
    });
    source(FIL, true);
  });
  shot(15, 'november', false, (t, s, cam) => {
    mid(cam, () => {
      shadow(() => rrect(360, 220, 1200, 640, 6, C.card));
      tag('ALLEGATION · NOT PROVEN', 440, 290, C.red, pop(t, s.t0 + 0.4));
      text('Proposed securities class action', 440, 440, { font: serif(64, 700), width: 1040 });
      text('Santa Clara County Superior Court, filed 25 November 2026', 440, 540, { font: sans(32, 500), color: C.mute });
      text('Claims Nvidia did not fully disclose how its revenue relates to its customer financing.', 440, 650, { font: serif(44, 400), width: 1040, a: pop(t, s.t0 + 1.8) });
    });
    source(FIL);
  }, { cam: [{ x: -20, y: -30, z: 1.0 }, { x: 30, y: 30, z: 1.13 }] });
  shot(15, 'short', true, (t, s, cam) => {
    mid(cam, () => quote({ q: 'Putting money into money-losing companies in order for those companies to order their chips.', x: 250, y: 330, width: 1420, size: 80, color: '#f3efe6', accent: C.amber2,
      who: 'Jim Chanos, short seller, on Nvidia', where: 'Interview with Yahoo Finance, November 2025' }, t, s));
    source('Yahoo Finance, 29 Nov 2025', true);
  });

  // ---------- 16: the number ----------
  shot(16, null, false, (t, s, cam) => {
    head(cam, 'The most important number', "Nvidia's own expectation for next fiscal year");
    mid(cam, () => {
      const u = ease(span(t, s.t0 + 0.5, s.t0 + 3));
      const c = g(); c.lineWidth = 90; c.strokeStyle = C.line; c.beginPath(); c.arc(520, 620, 250, 0, 7); c.stroke();
      c.strokeStyle = C.amber; c.beginPath(); c.arc(520, 620, 250, -Math.PI / 2, -Math.PI / 2 + Math.PI * 0.5 * u); c.stroke();
      text('≈¼', 520, 690, { font: serif(200, 700), align: 'center', color: C.amber });
    });
    front(cam, () => text('of Nvidia’s business expected from demand by AI labs it supports with its balance sheet', 920, 540, { font: serif(56, 600), width: 860, a: pop(t, s.t0 + 1) }));
    source(CALL);
  });
  shot(16, 'bank', true, (t, s) => { docPage('bis', t, s, { zoom: 1.4, needle: 0 }); source('BIS Bulletin 137, 1 Oct 2026', true); });
  shot(16, 'found', false, (t, s, cam) => {
    head(cam, 'AI money from AI companies', 'Share of incoming investment in AI firms, 2021–2025');
    mid(cam, () => bigNumber({ x: 960, y: 630, v: 55.2, dp: 1, suf: '%', size: 320, align: 'center', label: 'came from other AI companies', width: 1500 }, t, s));
    source('BIS Bulletin 137, 1 Oct 2026');
  });
  shot(16, 'congressional', false, (t, s, cam) => {   // the CRS page could not be captured: state the point on a card instead of showing an empty frame
    head(cam, 'Congressional Research Service', 'The Role of Circular Finance in Funding AI Investment (IF13349)');
    mid(cam, () => rows([['The warning', 'Opacity can make it hard to tell how much demand is organic', C.amber]], 130, 340, 820, t, s, { h: 260 }));
    front(cam, () => print('racks', 1030 + slide(t, s), 300, 780, 560, { cap: 'Illustrative data hall', rot: -1 }));
    source('Congressional Research Service IF13349, 16 Nov 2026');
  });

  // ---------- 17: verdict ----------
  shot(17, null, false, (t, s, cam) => {
    head(cam, 'So is it circular?', 'Partly.');
    mid(cam, () => rows([['Real', 'Chips, data centers, fast-growing revenue', C.green]], 130, 320, 780, t, s, { h: 240 }));
    front(cam, () => print('hall', 1010 + slide(t, s), 300, 800, 580, { cap: 'Illustrative data hall', rot: 1 }));
  });
  shot(17, 'independent', false, (t, s, cam) => {
    head(cam, 'But not fully independent', 'A meaningful share of future demand leans on');
    mid(cam, () => rows([['The seller’s money', 'equity in its customers', C.amber], ['The seller’s credit', 'guarantees and capacity commitments', C.amber], ['Very large cheques', 'from investors, to companies that still need them', C.amber]], 420, 270, 1080, t, s, { h: 220, step: Math.max(1.2, (s.t1 - s.t0) / 3.8) }));
  });

  // ---------- 18: what to watch ----------
  shot(18, null, false, (t, s, cam) => {
    head(cam, 'Three things to watch');
    mid(cam, () => rows([['1  Revenue', 'Can the labs grow into commitments of hundreds of billions?'], ['2  Credit rating', 'Can OpenAI stand on its own?', C.blue], ['3  Ohio, phase one', 'Is it financed and switched on?', C.amber]], 130, 280, 1180, t, s, { h: 215, step: Math.max(2.2, (s.t1 - s.t0) * 0.26) }));
    front(cam, () => print('huang', 1400 + slide(t, s), 290, 420, 620, { rot: 1.5 }));
  }, { cam: [{ x: -20, y: -10, z: 1.0 }, { x: 45, y: 25, z: 1.08 }] });
  shot(18, 'pay', true, (t, s) => { docPage('blog', t, s, { zoom: 1.7 }); source('NVIDIA blog by Jensen Huang, 17 Aug 2026', true); });
  shot(18, 'twenty', false, (t, s, cam) => {
    mid(cam, () => flow(['invest', 'chips', 'anth', 'anthchips', 'guar', 'lease', 'amdw', 'orc', 'goog', 'cloud'], t, s, { instant: 10 }));
    text('A twenty-year promise, barely begun', 60, 1052, { font: serif(46, 700), a: pop(t, s.t0 + 0.6) });
  }, { cam: [{ x: 50, y: 20, z: 1.0 }, { x: 0, y: 0, z: 0.9 }] });

  // ---------- timing and rendering ----------
  await K.load();
  const T = LF.D.timing, norm = (w) => String(w).toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
  const paras = T.paragraphs;
  S.forEach((s, i) => {
    const p = paras[s.p];
    if (!s.cue) { s.t0 = i === 0 ? 0 : p.start - 0.3; return; }
    const hit = T.words.find((w) => w.start >= p.start + 1.2 && w.start < p.end && norm(w.text).startsWith(norm(s.cue)));
    if (hit) s.t0 = hit.start - 0.25;
    else {  // cue not found: share the paragraph evenly
      const mine = S.filter((x) => x.p === s.p);
      s.t0 = p.start + (p.end - p.start) * (mine.indexOf(s) / mine.length);
    }
  });
  S.sort((a, b) => a.t0 - b.t0);
  S.forEach((s, i) => { if (i && s.t0 < S[i - 1].t0 + 2.2) s.t0 = S[i - 1].t0 + 2.2; });
  S.forEach((s, i) => { s.t1 = i + 1 < S.length ? S[i + 1].t0 : T.duration; });
  const chapters = (T.chapters || []).map((c) => ({ title: c.title, t: c.start }));

  function frame(s, t) {
    const cam = camAt(s, t);
    bg(s.dark, cam);
    s.draw(t, s, cam);
  }
  const TR = 0.45;
  const buf = document.createElement('canvas'); buf.width = 1920; buf.height = 1080;
  LF.page({
    draw(t) {
      let i = 0;
      while (i + 1 < S.length && S[i + 1].t0 <= t) i++;
      const s = S[i], u = i ? span(t, s.t0, s.t0 + TR) : 1;
      const c = g();
      if (u < 1) {          // push: the next board travels in from the right and shoves the last one out
        const e = ease(u), main = K.ctx;
        const off = buf.getContext('2d');
        c.save(); c.translate(-1920 * e, 0); frame(S[i - 1], t); c.restore();
        K.setCtx(off); off.clearRect(0, 0, 1920, 1080); frame(s, t); K.setCtx(main);
        c.drawImage(buf, 1920 * (1 - e), 0);
      } else frame(s, t);
      for (const ch of chapters) chapterChip(ch.title, t, ch.t);
      const f = 1 - span(t, T.duration - 0.8, T.duration);
      if (f < 1) { c.fillStyle = `rgba(16,18,20,${(1 - f) * 0.6})`; c.fillRect(0, 0, 1920, 1080); }
    },
  });
})();
