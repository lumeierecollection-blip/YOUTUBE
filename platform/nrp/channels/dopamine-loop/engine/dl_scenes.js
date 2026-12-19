// Dopamine Loop scenes for huashu-art-motion's canvas engine (portrait whole-film mode, 1080x1920).
// Technique borrowed from the engine's own Munch scene (scenes/19_munch.js): long flow-field strokes (P.flowSeeds/P.flowLines), a flat
// ground under them, and the whole picture re-drawn through row displacement (KIT.warpRows) so the frame itself flows.
// window.DL = { dur: [seconds per scene], ch: { ...choreography fractions shared with the sound events } } is written by the render hook.
(() => {
  const { clamp, lerp, ss } = U, P = PAINT, E = U.ease;
  const SZ = () => [window.STAGE.W, window.STAGE.H];
  const rgb = (a, al = 1) => P.rgb(a, al);
  const hx = (arr) => arr.map(P.hex);

  // colour lives in config/nrp-palettes.json (key dopamine-loop); the render hook injects it as window.DL.pal
  const PAL = window.DL.pal;
  const COLD = hx(PAL.cold), VIOLET = hx(PAL.violet), HOT = hx(PAL.hot);
  const AMBER = PAL.amber, EMBER = PAL.ember, ICE = PAL.ice, NIGHT = PAL.night, NIGHT2 = PAL.night2;

  const SEEDS = {};
  const seeds = (key, cell) => SEEDS[key] || (SEEDS[key] = P.flowSeeds(cell, 11 + key.length * 5));

  // flow-field strokes into g. o: {scroll, wob, hot (0..1 share of seeds drawn in the warm palette), viol (share violet), alpha, width, cell}
  function streams(g, t, o = {}) {
    const [W, H] = SZ(), sd = seeds('main' + (o.cell || 30), o.cell || 30), M = H + 20, sc = o.scroll || 0;
    const wob = o.wob == null ? 0.55 : o.wob, hot = o.hot || 0, viol = o.viol || 0;
    const sh = sd.map(([x, y, a, b]) => [x, (((y - sc) % M) + M) % M - 10, a, b]);
    P.flowLines(g, sh, {
      t,
      region: (x, y) => (y > -40 && y < H + 40 ? 0 : 1),
      angle: (x, y, tt) => -Math.PI / 2 + wob * Math.sin(y * 0.0045 + x * 0.0068 + tt * 1.3) + 0.25 * Math.sin(x * 0.012 - tt * 0.8),
      color: (reg, sx, sy, r1) => {
        const rr = (r1 * 7.31) % 1;
        const pal = r1 < hot ? HOT : rr < viol ? VIOLET : COLD;
        return pal[Math.floor(((r1 * 977) % 1) * pal.length)];
      },
      params: { 0: [24, 9, o.width || 7, o.alpha == null ? 0.78 : o.alpha] },
      extraSteps: 8,
    });
  }

  // lay a flat night ground, then the strokes, into the scratch canvas S; returns S
  function field(t, o = {}) {
    const [W, H] = SZ(), S = P.scratch('dl_field'), g = S.getContext('2d');
    g.reset();
    const gr = g.createLinearGradient(0, 0, 0, H);
    gr.addColorStop(0, o.top || NIGHT); gr.addColorStop(1, o.bot || NIGHT2);
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    streams(g, t, o);
    return S;
  }

  // rows displaced down by the pull: the top moves most, the bottom least (an elastic sheet), plus a small flowing sway
  function compose(c, S, pull, t, sway = 6) {
    const [W, H] = SZ();
    for (let y = 0; y < H; y += 8) {
      const dy = pull * (1 - 0.35 * y / H), dx = sway * Math.sin(y * 0.011 + t * 3.2) + 3 * Math.sin(y * 0.029 - t * 5);
      c.drawImage(S, 0, y, W, 8, dx - 10, y + dy, W + 20, 9.5);
    }
  }

  // the gap that opens above the content while it is pulled
  function gap(c, pull, t, o = {}) {
    const [W] = SZ();
    if (pull < 2) return;
    const a = clamp(pull / 260);
    const g = c.createLinearGradient(0, 0, 0, pull + 40);
    g.addColorStop(0, `rgba(255,170,70,${0.55 * a})`); g.addColorStop(1, 'rgba(255,170,70,0)');
    c.fillStyle = g; c.fillRect(0, 0, W, pull + 40);
    if (o.arrow !== false && pull > 50) arrow(c, W / 2, Math.min(pull * 0.55, 150), o.flip || 0, clamp((pull - 50) / 80) * (o.arrowAlpha == null ? 1 : o.arrowAlpha), o.col || ICE);
  }

  // arrow: flip 0 = pointing down, 1 = pointing up (rotates through the side)
  function arrow(c, x, y, flip, a, col) {
    c.save(); c.translate(x, y); c.rotate(Math.PI * E.inOut(clamp(flip)));
    c.globalAlpha = a; c.strokeStyle = col; c.lineWidth = 9; c.lineCap = 'round'; c.lineJoin = 'round';
    c.shadowColor = 'rgba(255,190,100,.8)'; c.shadowBlur = 22;
    c.beginPath(); c.moveTo(0, -34); c.lineTo(0, 34); c.moveTo(-24, 12); c.lineTo(0, 36); c.lineTo(24, 12); c.stroke();
    c.restore();
  }

  function label(c, text, x, y, { size = 34, col = ICE, align = 'left', fam = 'Inter', weight = 700, spacing = 5, alpha = 1, shadow = true } = {}) {
    c.save(); c.globalAlpha = alpha; c.font = `${weight} ${size}px "${fam}"`; c.fillStyle = col; c.textAlign = align; c.textBaseline = 'alphabetic';
    if (c.letterSpacing !== undefined) c.letterSpacing = `${spacing}px`;
    if (shadow) { c.shadowColor = 'rgba(0,0,20,.8)'; c.shadowBlur = 14; }
    c.fillText(text, x, y); c.restore();
  }

  // big painted numeral/word: drawn on its own layer and re-drawn through a row warp so it wobbles with the field
  function big(c, text, x, y, size, col, t, alpha = 1, amp = 5) {
    const L = P.scratch('dl_big'), g = L.getContext('2d'); g.reset();
    g.font = `800 ${size}px "Poppins-800"`; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    g.lineJoin = 'round'; g.lineWidth = 14; g.strokeStyle = 'rgba(5,4,24,.85)'; g.strokeText(text, x, y);
    g.fillStyle = col; g.shadowColor = 'rgba(255,170,80,.55)'; g.shadowBlur = 36; g.fillText(text, x, y);
    c.save(); c.globalAlpha = alpha;
    const [W, H] = SZ(), y0 = Math.max(0, Math.floor((y - size * 1.05) / 4) * 4), y1 = Math.min(H, Math.ceil((y + size * 0.3) / 4) * 4);
    for (let r = y0; r < y1; r += 4) { const dx = amp * Math.sin(r * 0.05 + t * 6.5); c.drawImage(L, 0, r, W, 4, dx, r, W, 4.5); }
    c.restore();
  }

  // the thumb: a warm glow with fingerprint ridges, ripples where it lands
  function thumb(c, x, y, press, t, since = 9) {
    if (press <= 0.01) return;
    c.save();
    c.globalCompositeOperation = 'lighter';
    const g = c.createRadialGradient(x, y, 0, x, y, 230);
    g.addColorStop(0, `rgba(255,176,80,${0.6 * press})`); g.addColorStop(0.5, `rgba(255,120,40,${0.2 * press})`); g.addColorStop(1, 'rgba(255,100,30,0)');
    c.fillStyle = g; c.fillRect(x - 240, y - 240, 480, 480);
    c.globalCompositeOperation = 'source-over';
    c.lineCap = 'round';
    for (let k = 0; k < 10; k++) {
      const r = 16 + k * 11 * (0.8 + 0.2 * press);
      c.strokeStyle = `rgba(255,214,150,${(0.62 - k * 0.04) * press})`; c.lineWidth = 3.4;
      c.setLineDash([r * 1.5, r * 0.3, r * 0.6, r * 0.25]); c.lineDashOffset = -k * 7 + t * 4;
      c.beginPath(); c.ellipse(x, y, r * 0.8, r * 1.08, -0.25 + 0.03 * Math.sin(t * 2 + k), 0, Math.PI * 2); c.stroke();
    }
    c.setLineDash([]);
    if (since >= 0 && since < 1.2) {
      const q = since / 1.2;
      c.strokeStyle = `rgba(255,205,140,${0.7 * (1 - q)})`; c.lineWidth = 4; c.beginPath(); c.arc(x, y, 60 + 380 * E.out(q), 0, Math.PI * 2); c.stroke();
      c.strokeStyle = `rgba(255,205,140,${0.45 * (1 - q)})`; c.beginPath(); c.arc(x, y, 30 + 250 * E.out(q), 0, Math.PI * 2); c.stroke();
    }
    c.restore();
  }

  function finish(c, t, glow = 0.35) {
    const [W, H] = SZ();
    if (glow > 0) {
      const S = P.scratch('dl_bloom'), g = S.getContext('2d'); g.reset();
      g.filter = 'blur(18px)'; g.drawImage(c.canvas, 0, 0, W, H); g.filter = 'none';
      c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = glow; c.drawImage(S, 0, 0); c.restore();
    }
    P.vignette(c, { cx: W / 2, cy: H / 2, inner: 560, outer: 1300, col: 'rgba(2,2,14,.72)' });
  }

  const CH = () => window.DL.ch;
  const DUR = (i) => window.DL.dur[i];
  const reg = (id, draw) => { SCENES[id] = { draw }; };

  // ---------- 0 hook: 2008, a finger lands and pulls the feed down ----------
  reg('dl_hook', (c, lt, t) => {
    const [W, H] = SZ(), p = clamp(lt / DUR(0)), k = CH().hook;
    const pull = 270 * E.out(ss(k.pullFrom, k.pullTo, p));
    const S = field(t, { scroll: t * 190, wob: 0.55 });
    const sg = S.getContext('2d');
    big(sg, '2008', W / 2, 640, 330, ICE, t, 0.4 + 0.6 * ss(0, 0.2, p));
    label(sg, 'TWEETIE  /  IOS  /  TWITTER APP', W / 2, 720, { align: 'center', size: 30, col: AMBER, alpha: 0.4 + 0.6 * ss(0.05, 0.3, p) });
    c.fillStyle = NIGHT; c.fillRect(0, 0, W, H);
    compose(c, S, pull, t);
    gap(c, pull, t, { arrowAlpha: ss(k.pullFrom, k.pullFrom + 0.1, p) });
    const approach = 1 - ss(k.land - 0.14, k.land, p);
    thumb(c, W / 2 + 40 * approach, 1050 + pull * 0.85 + 150 * approach, ss(k.land - 0.1, k.land, p), t, (p - k.land) * DUR(0));
    finish(c, t);
  });

  // ---------- 1 afternoon: two versions, one afternoon; the sky changes, the sun crosses ----------
  reg('dl_afternoon', (c, lt, t) => {
    const [W, H] = SZ(), p = clamp(lt / DUR(1)), k = CH().afternoon;
    // sky bands that move from afternoon gold to dusk violet
    const warm = hx(PAL.sky_warm), dusk = hx(PAL.sky_dusk);
    c.fillStyle = NIGHT; c.fillRect(0, 0, W, H);
    for (let b = 0; b < 7; b++) {
      const ph = ss(0, 0.9, p), col = warm[b].map((v, i) => lerp(v, dusk[b][i], ph));
      c.beginPath(); c.moveTo(0, 0);
      const y0 = b * H / 7, y1 = (b + 1) * H / 7 + 8;
      c.moveTo(0, y0); for (let x = 0; x <= W; x += 30) c.lineTo(x, y0 + 26 * Math.sin(x * 0.006 + t * 1.4 + b));
      for (let x = W; x >= 0; x -= 30) c.lineTo(x, y1 + 26 * Math.sin(x * 0.006 + t * 1.4 + b + 0.5));
      c.closePath(); c.fillStyle = rgb(col, 0.5); c.fill();
    }
    // the sun crossing: one afternoon
    const sp = ss(0, 1, p), sx = lerp(130, 950, sp), sy = 560 - 360 * Math.sin(Math.PI * sp);
    const sg = c.createRadialGradient(sx, sy, 0, sx, sy, 260); sg.addColorStop(0, 'rgba(255,230,160,.95)'); sg.addColorStop(0.25, 'rgba(255,170,70,.55)'); sg.addColorStop(1, 'rgba(255,120,40,0)');
    c.fillStyle = sg; c.fillRect(sx - 270, sy - 270, 540, 540);
    c.fillStyle = PAL.sun; c.beginPath(); c.arc(sx, sy, 46, 0, Math.PI * 2); c.fill();
    // two pulls: version 1 (no feedback), version 2 (arrow and glow)
    const v1 = p < k.split;
    const u = (a, b) => ss(a, b, p);
    const pullV1 = 250 * E.out(u(k.v1From, k.v1To)) * (1 - E.in(u(k.v1Back, k.split)));
    const pullV2 = 250 * E.out(u(k.v2From, k.v2To)) * (1 - E.in(u(k.v2Back, 0.995)));
    const pull = v1 ? pullV1 : pullV2;
    const S = field(t, { scroll: t * 150, wob: 0.5, alpha: 0.72, viol: 0.3, top: 'rgba(0,0,0,0)', bot: 'rgba(0,0,0,0)' });
    compose(c, S, pull, t, 5);
    const crossed = pull > 190;
    // threshold line: faint and dotted in version 1, bright once crossed in version 2
    c.save(); c.setLineDash([6, 14]); c.lineWidth = 3;
    c.strokeStyle = v1 ? 'rgba(233,239,255,.35)' : (crossed ? 'rgba(255,200,110,.95)' : 'rgba(255,200,110,.45)');
    c.beginPath(); c.moveTo(60, 210); c.lineTo(W - 60, 210); c.stroke(); c.restore();
    if (v1) { if (pull > 40) { c.fillStyle = `rgba(255,170,70,${0.25 * clamp(pull / 200)})`; c.fillRect(0, 0, W, pull); } }
    else gap(c, pull, t, { arrowAlpha: 1, flip: crossed ? 1 : 0, col: crossed ? AMBER : ICE });
    const pr = v1 ? u(k.v1From - 0.04, k.v1From) * (1 - u(k.v1Back, k.split)) : u(k.v2From - 0.04, k.v2From) * (1 - u(k.v2Back, 0.995));
    thumb(c, W / 2, 1020 + pull * 0.85, pr, t, v1 ? (p - (k.v1From - 0.04)) * DUR(1) : (p - (k.v2From - 0.04)) * DUR(1));
    label(c, v1 ? 'VERSION 1' : 'VERSION 2', 64, 1330, { size: 52, col: ICE, fam: 'Poppins-800', weight: 800, spacing: 4 });
    label(c, v1 ? 'invisible threshold, no feedback' : 'arrow and text added', 66, 1380, { size: 30, col: v1 ? 'rgba(233,239,255,.8)' : AMBER, weight: 600, spacing: 2 });
    // stamp
    const sa = ss(k.stamp, k.stamp + 0.05, p);
    if (sa > 0) {
      c.save(); c.translate(W / 2, 1230); c.rotate(-0.06); c.scale(1 + 0.35 * (1 - E.out(sa)), 1 + 0.35 * (1 - E.out(sa))); c.globalAlpha = sa;
      c.strokeStyle = AMBER; c.lineWidth = 7; c.strokeRect(-330, -58, 660, 116);
      c.fillStyle = 'rgba(7,6,28,.7)'; c.fillRect(-330, -58, 660, 116);
      c.restore(); label(c, 'NO USER TESTING', W / 2, 1250, { align: 'center', size: 62, col: AMBER, fam: 'Poppins-800', weight: 800, spacing: 3, alpha: sa, shadow: false });
    }
    finish(c, t, 0.3);
  });

  // ---------- 2 mechanism: pull, cross the line, the arrow flips, release, the feed reloads ----------
  reg('dl_mechanism', (c, lt, t) => {
    const [W, H] = SZ(), dur = DUR(2), p = clamp(lt / dur), k = CH().mechanism;
    const u = (lt - k.release * dur);
    let pull;
    if (p < k.release) pull = 300 * E.out(ss(k.pullFrom, k.pullTo, p));
    else pull = Math.max(-26, 300 * Math.exp(-6.2 * u) * Math.cos(10 * u));
    const crossed = p < k.release && pull >= 200;
    const flip = p < k.release ? ss(190, 225, pull) : 1 - ss(0, 0.18, u);
    const hot = p < k.release ? 0 : ss(0.12, 0.7, u);
    const S = field(t, { scroll: t * 170 + (p >= k.release ? u * 220 : 0), wob: 0.55, hot, viol: 0.15 });
    c.fillStyle = NIGHT; c.fillRect(0, 0, W, H);
    compose(c, S, pull, t, 6 + 12 * (p >= k.release ? Math.exp(-4 * u) : 0));
    // the gap: arrow and the two strings from the source, then a spinner while it refreshes
    const gp = Math.max(0, pull);
    if (gp > 2) {
      const a = clamp(gp / 260), gg = c.createLinearGradient(0, 0, 0, gp + 40);
      gg.addColorStop(0, `rgba(255,170,70,${0.6 * a})`); gg.addColorStop(1, 'rgba(255,170,70,0)'); c.fillStyle = gg; c.fillRect(0, 0, W, gp + 40);
      const refreshing = p >= k.release && u < 0.9;
      if (!refreshing) arrow(c, 250, Math.min(gp * 0.55, 150), flip, clamp((gp - 40) / 80), crossed ? AMBER : ICE);
      else for (let d = 0; d < 10; d++) { const a2 = d / 10 * Math.PI * 2 + t * 6; c.fillStyle = `rgba(255,214,150,${0.15 + 0.85 * ((d / 10 + (t * 1.2) % 1) % 1)})`; c.beginPath(); c.arc(W / 2 + Math.cos(a2) * 34, Math.min(gp * 0.5, 110) + Math.sin(a2) * 34, 6, 0, Math.PI * 2); c.fill(); }
      const ta = clamp((gp - 60) / 80) * (p < k.release ? 1 : 1 - ss(0, 0.25, u));
      label(c, 'Pull down to Refresh', 330, Math.min(gp * 0.55, 150) + 13, { size: 40, col: ICE, alpha: ta * (1 - flip), spacing: 1 });
      label(c, 'Release to Refresh', 330, Math.min(gp * 0.55, 150) + 13, { size: 40, col: AMBER, alpha: ta * flip, spacing: 1 });
    }
    c.save(); c.setLineDash([6, 14]); c.lineWidth = 3; c.strokeStyle = crossed ? 'rgba(255,200,110,.95)' : 'rgba(255,200,110,.4)';
    c.beginPath(); c.moveTo(60, 210); c.lineTo(W - 60, 210); c.stroke(); c.restore();
    const down = p < k.release ? ss(k.land - 0.05, k.land, p) : 1 - ss(0, 0.1, u);
    thumb(c, W / 2, 1020 + Math.max(0, pull) * 0.85, down, t, (p - (k.land - 0.05)) * dur);
    if (p >= k.release && u < 1.2) { const q = u / 1.2; c.fillStyle = `rgba(255,236,200,${0.3 * (1 - q) * (1 - q)})`; c.fillRect(0, 0, W, H); }
    finish(c, t, 0.35 + 0.25 * (p >= k.release ? Math.exp(-3 * u) : 0));
  });

  // ---------- 3 critics: three reels spin, a lever is pulled; a criticism, not a finding ----------
  reg('dl_critics', (c, lt, t) => {
    const [W, H] = SZ(), dur = DUR(3), p = clamp(lt / dur), k = CH().critics;
    c.fillStyle = NIGHT; c.fillRect(0, 0, W, H);
    const lever = E.inOut(ss(k.leverFrom, k.leverTo, p)) * (1 - E.inOut(ss(k.leverBack, k.leverBack + 0.12, p)));
    const colX = [250, 540, 830], RW = 230, RT = 560, RB = 1160;
    // full-frame streams, three columns each with its own scroll that decelerates to a stop
    const pos = colX.map((_, i) => 4200 * (1 + 0.35 * i) * E.out(clamp((p - k.spinFrom) / (k.stop[i] - k.spinFrom))));
    const S = P.scratch('dl_field'), g = S.getContext('2d'); g.reset();
    const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, NIGHT); gr.addColorStop(1, NIGHT2); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    const sd = seeds('main30', 30), M = H + 20;
    for (let i = 0; i < 3; i++) {
      const x0 = colX[i] - RW / 2 - 40, x1 = colX[i] + RW / 2 + 40, sc = pos[i];
      const mine = sd.filter((s) => s[0] > x0 && s[0] < x1).map(([x, y, a, b]) => [x, (((y - sc) % M) + M) % M - 10, a, b]);
      P.flowLines(g, mine, { t, region: (x, y) => (x > x0 && x < x1 && y > -40 && y < H + 40 ? 0 : 1), angle: (x, y, tt) => -Math.PI / 2 + 0.35 * Math.sin(y * 0.006 + tt * 1.5 + i), color: (r, sx, sy, r1) => { const pal = [HOT, COLD, VIOLET][(Math.floor(r1 * 31) + i) % 3]; return pal[Math.floor(((r1 * 977) % 1) * pal.length)]; }, params: { 0: [24, 10, 9, 0.85] }, extraSteps: 8 });
    }
    // dim copy behind, bright inside the reel windows
    c.save(); c.globalAlpha = 0.28; c.drawImage(S, 0, 0); c.restore();
    for (let i = 0; i < 3; i++) {
      const x = colX[i] - RW / 2;
      c.save(); c.beginPath(); c.rect(x, RT, RW, RB - RT); c.clip(); c.drawImage(S, 0, 0); c.restore();
      const stopped = p >= k.stop[i];
      c.strokeStyle = stopped ? AMBER : 'rgba(255,189,92,.55)'; c.lineWidth = stopped ? 8 : 5; c.strokeRect(x, RT, RW, RB - RT);
      const sh = c.createLinearGradient(0, RT, 0, RB); sh.addColorStop(0, 'rgba(7,6,28,.85)'); sh.addColorStop(0.25, 'rgba(7,6,28,0)'); sh.addColorStop(0.75, 'rgba(7,6,28,0)'); sh.addColorStop(1, 'rgba(7,6,28,.85)');
      c.fillStyle = sh; c.fillRect(x, RT, RW, RB - RT);
    }
    c.strokeStyle = 'rgba(255,189,92,.5)'; c.lineWidth = 3; c.beginPath(); c.moveTo(70, (RT + RB) / 2); c.lineTo(W - 120, (RT + RB) / 2); c.stroke();
    // lever on the right: swings down as it is pulled
    const bx = 1006, by = 900, L = 330, a = lever * 1.1, hx2 = bx + 28 * Math.sin(a) * 1.2, hy = by - L * Math.cos(a) + 0 * a;
    c.lineCap = 'round'; c.strokeStyle = PAL.lever; c.lineWidth = 16; c.beginPath(); c.moveTo(bx, by); c.lineTo(hx2, hy); c.stroke();
    c.strokeStyle = AMBER; c.lineWidth = 5; c.beginPath(); c.moveTo(bx, by); c.lineTo(hx2, hy); c.stroke();
    const hg = c.createRadialGradient(hx2 - 8, hy - 8, 4, hx2, hy, 40); hg.addColorStop(0, PAL.knob_hi); hg.addColorStop(1, PAL.knob_lo);
    c.fillStyle = hg; c.beginPath(); c.arc(hx2, hy, 38, 0, Math.PI * 2); c.fill();
    thumb(c, hx2 - 36, hy + 30, ss(k.leverFrom - 0.05, k.leverFrom, p) * (1 - ss(k.leverBack + 0.1, k.leverBack + 0.2, p)), t, (p - (k.leverFrom - 0.05)) * dur);
    label(c, 'CRITICS SAY', 64, 480, { size: 40, col: AMBER, spacing: 8 });
    label(c, 'LIKE A LEVER ON A GAMBLING MACHINE', 64, 530, { size: 32, col: ICE, weight: 600, spacing: 2 });
    const sa = ss(k.stamp, k.stamp + 0.05, p);
    if (sa > 0) {
      c.save(); c.translate(W / 2, 1290); c.rotate(-0.05); const sc2 = 1 + 0.35 * (1 - E.out(sa)); c.scale(sc2, sc2); c.globalAlpha = sa;
      c.fillStyle = 'rgba(7,6,28,.82)'; c.fillRect(-420, -52, 840, 104); c.strokeStyle = EMBER; c.lineWidth = 7; c.strokeRect(-420, -52, 840, 104); c.restore();
      label(c, 'A CRITICISM - NOT A FINDING', W / 2, 1306, { align: 'center', size: 46, col: AMBER, fam: 'Poppins-800', weight: 800, spacing: 2, alpha: sa, shadow: false });
    }
    finish(c, t, 0.3);
  });

  // ---------- 4 spread: the gesture reaches more and more screens; two waves, 2015 and 2019 ----------
  reg('dl_spread', (c, lt, t) => {
    const [W, H] = SZ(), dur = DUR(4), p = clamp(lt / dur), k = CH().spread;
    c.fillStyle = NIGHT; c.fillRect(0, 0, W, H);
    const bg = c.createRadialGradient(W / 2, 1000, 50, W / 2, 1000, 1100); bg.addColorStop(0, 'rgba(60,70,190,.35)'); bg.addColorStop(1, 'rgba(7,6,28,0)'); c.fillStyle = bg; c.fillRect(0, 0, W, H);
    const COLS = 5, ROWS = 5, PW = 140, PH = 200, GX = 30, GY = 24, X0 = (W - (COLS * PW + (COLS - 1) * GX)) / 2, Y0 = 400;
    const sel = U.rng(23);
    const picked = []; for (let i = 0; i < COLS * ROWS; i++) picked.push(sel() < 0.4);
    picked[12] = true;
    const r1 = E.out(ss(k.w1From, k.w1To, p)) * 4.2, r2 = E.out(ss(k.w2From, k.w2To, p)) * 4.2;
    for (let r = 0; r < ROWS; r++) for (let q = 0; q < COLS; q++) {
      const idx = r * COLS + q, x = X0 + q * (PW + GX), y = Y0 + r * (PH + GY), d = Math.hypot(q - 2, r - 2);
      const on1 = picked[idx] && r1 > d, on2 = r2 > d, on = on1 || on2, since = Math.max(0, on2 ? r2 - d : r1 - d);
      const pulse = on ? Math.exp(-since * 1.6) : 0;
      c.save(); c.translate(x, y);
      c.beginPath(); c.roundRect(0, 0, PW, PH, 22); c.fillStyle = on ? 'rgba(20,16,60,.95)' : 'rgba(14,12,44,.9)'; c.fill();
      c.save(); c.clip();
      const rr = U.rng(100 + idx), pullm = 26 * pulse * Math.sin(Math.min(1, since * 1.2) * Math.PI);
      for (let s = 0; s < 14; s++) {
        const sx = 12 + rr() * (PW - 24), sy0 = 70 + rr() * (PH - 90) + pullm; const pal = on ? HOT : COLD; const col = pal[Math.floor(rr() * pal.length)];
        c.strokeStyle = rgb(col, on ? 0.9 : 0.5); c.lineWidth = 5; c.lineCap = 'round'; c.beginPath();
        const o2 = Math.sin(t * 1.5 + idx + s) * 6; c.moveTo(sx, sy0); c.quadraticCurveTo(sx + 10 + o2, sy0 - 20, sx + o2, sy0 - 40 - rr() * 24); c.stroke();
      }
      if (pullm > 2) { c.fillStyle = `rgba(255,189,92,${0.5 * pulse})`; c.fillRect(0, 0, PW, pullm); }
      c.restore();
      c.lineWidth = on ? 4 : 3; c.strokeStyle = on ? `rgba(255,189,92,${0.55 + 0.4 * pulse})` : 'rgba(80,100,220,.6)'; c.beginPath(); c.roundRect(0, 0, PW, PH, 22); c.stroke();
      c.restore();
    }
    // years: 2015 (an option) then 2019 (mandatory)
    const y2 = ss(k.w2From - 0.04, k.w2From + 0.04, p);
    big(c, '2015', W / 2, 270, 220, ICE, t, 1 - y2, 4);
    big(c, '2019', W / 2, 270, 220, AMBER, t, y2, 4);
    label(c, 'MOBILE CHROME 41  /  AN OPTION', W / 2, 330, { align: 'center', size: 30, col: AMBER, alpha: 1 - y2, spacing: 4 });
    label(c, 'MOBILE CHROME 75  /  MANDATORY', W / 2, 330, { align: 'center', size: 30, col: AMBER, alpha: y2, spacing: 4 });
    label(c, 'ILLUSTRATION - NOT USAGE DATA', W / 2, 1790, { align: 'center', size: 24, col: 'rgba(233,239,255,.65)', weight: 600, spacing: 4 });
    finish(c, t, 0.3);
  });

  // ---------- 5 close: a pull with no reward; the words, then the finger lifts ----------
  reg('dl_close', (c, lt, t) => {
    const [W, H] = SZ(), dur = DUR(5), p = clamp(lt / dur), k = CH().close;
    const pull = 250 * E.out(ss(k.pullFrom, k.pullTo, p)) * (1 - E.inOut(ss(k.lift, k.lift + 0.22, p)));
    const S = field(t, { scroll: t * 120, wob: 0.5, viol: 0.2 });
    c.fillStyle = NIGHT; c.fillRect(0, 0, W, H);
    compose(c, S, pull, t, 5);
    if (pull > 3) {
      const a = clamp(pull / 250), gg = c.createLinearGradient(0, 0, 0, pull + 40); gg.addColorStop(0, `rgba(255,170,70,${0.6 * a})`); gg.addColorStop(1, 'rgba(255,170,70,0)'); c.fillStyle = gg; c.fillRect(0, 0, W, pull + 40);
    }
    const ta = ss(k.words, k.words + 0.1, p) * (1 - ss(k.lift - 0.04, k.lift + 0.16, p));
    big(c, 'PULL-TO-', W / 2, 740, 150, ICE, t, ta, 6);
    big(c, 'DO-ACTION', W / 2, 900, 150, AMBER, t, ta, 6);
    label(c, 'LOREN BRICHTER, AS QUOTED BY CO.DESIGN, 2013', W / 2, 1010, { align: 'center', size: 26, col: ICE, weight: 600, spacing: 3, alpha: ta });
    const down = ss(k.land - 0.05, k.land, p) * (1 - ss(k.lift, k.lift + 0.12, p));
    thumb(c, W / 2, 1150 + pull * 0.85 + 90 * ss(k.lift, k.lift + 0.14, p), down, t, (p - (k.land - 0.05)) * dur);
    finish(c, t, 0.3);
  });
})();
