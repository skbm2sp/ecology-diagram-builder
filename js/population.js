/* Ecology Diagram Builder — Population tab (Campbell Biology 12e, Chapter 53). */
(function () {
  'use strict';
  const ECO = window.ECO, T = ECO.text, esc = ECO.esc, fmt = ECO.fmt;
  const SRC = (c) => `Based on <i>Campbell Biology</i> 12e, ${c}.`;

  /* ======================= 1. Density & dispersion ======================= */
  function points(pattern, n, seed) {
    const r = ECO.rng(seed * 7919 + n * 31 + pattern.length), pts = [];
    if (pattern === 'random') for (let i = 0; i < n; i++) pts.push([0.04 + r() * 0.92, 0.04 + r() * 0.92]);
    else if (pattern === 'uniform') {
      const cols = Math.max(1, Math.round(Math.sqrt(n))), rows = Math.ceil(n / cols), cells = [];
      for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) cells.push([(j + 0.5 + (i % 2 ? 0.25 : -0.25) * 0.6) / cols, (i + 0.5) / rows]);
      while (cells.length > n) cells.splice(Math.floor(r() * cells.length), 1);
      cells.forEach(([x, y]) => pts.push([0.04 + 0.92 * Math.min(0.99, Math.max(0.01, x + (r() - 0.5) * 0.06 / cols)), 0.04 + 0.92 * Math.min(0.99, Math.max(0.01, y + (r() - 0.5) * 0.06 / rows))]));
    } else {
      const k = Math.max(4, Math.round(n / 10)), centres = [];
      for (let i = 0; i < k; i++) centres.push([0.15 + r() * 0.7, 0.15 + r() * 0.7]);
      const g = () => { let u = 0; for (let i = 0; i < 6; i++) u += r(); return (u - 3) / 3; };
      let guard = 0;
      while (pts.length < n && guard++ < n * 50) { const c = centres[pts.length % k], x = c[0] + g() * 0.15, y = c[1] + g() * 0.15; if (x > 0.03 && x < 0.97 && y > 0.03 && y < 0.97) pts.push([x, y]); }
    }
    return pts;
  }
  const PAT = { clumped: ['Clumped', 'Sea stars group together where food is abundant.'], uniform: ['Uniform', 'King penguins nesting on islands keep apart by aggressive interactions.'], random: ['Random', 'Dandelions grow from windblown seeds that land at random.'] };
  function field(x, y, size, pts, o = {}) {
    const P = ECO.pal();
    let s = ECO.box(x, y, size, size, { fill: P.ex ? '#fff' : '#f2fbf6', r: 6 });
    const rad = Math.max(3.2, Math.min(7, size / 60));
    for (const [px, py] of pts) s += `<circle cx="${(x + px * size).toFixed(1)}" cy="${(y + py * size).toFixed(1)}" r="${rad}" fill="${P.ex ? '#111' : P.COL.mintD}" stroke="${P.ex ? '#111' : P.ink}" stroke-width="1.2"/>`;
    return s;
  }
  ECO.register({
    tab: 'population', id: 'density', name: 'Density and dispersion',
    intro: 'Show the three patterns of dispersion, or one field with quadrats so students can estimate density.',
    src: SRC('Concept 53.1 and Figure 53.3 (Patterns of dispersion)') + ' Density is the number of individuals per unit area or volume.',
    defaults: () => ({ _v: 1, title: 'Patterns of dispersion', view: 'compare', pattern: 'clumped', n: 48, side: 20, seed: 3, organism: 'dandelions', quad: true, grid: 5, sampled: 5, calc: true, captions: true }),
    ui(el, ctx) {
      const s = ctx.state, u = ECO.ui;
      const a = u.section(el, 'View');
      u.seg(a, '', s.view, [['compare', 'Compare 3 patterns'], ['single', 'One field + quadrats']], (v) => { s.view = v; if (v === 'single' && s.title === 'Patterns of dispersion') s.title = 'Estimating population density with quadrats'; if (v === 'compare' && s.title === 'Estimating population density with quadrats') s.title = 'Patterns of dispersion'; ctx.rebuild(); });
      const b = u.section(el, 'Individuals');
      if (s.view === 'single') u.seg(b, 'Pattern', s.pattern, [['clumped', 'Clumped'], ['uniform', 'Uniform'], ['random', 'Random']], (v) => { s.pattern = v; ctx.redraw(); });
      u.range(b, s.view === 'single' ? 'Number of individuals' : 'Individuals per field', s.n, (v) => { s.n = v; ctx.redraw(); }, { min: 9, max: 160 });
      u.button(b, 'New random layout', () => { s.seed = (s.seed % 997) + 1; ctx.redraw(); }, 'small');
      if (s.view === 'compare') u.check(b, 'Show the example under each pattern', s.captions, (v) => { s.captions = v; ctx.redraw(); });
      if (s.view === 'single') {
        const c = u.section(el, 'Plot and quadrats');
        u.text(c, 'Organism (plural)', s.organism, (v) => { s.organism = v; ctx.redraw(); });
        u.num(c, 'Side of the plot (m)', s.side, (v) => { if (v > 0) { s.side = v; ctx.redraw(); } }, { min: 1 });
        u.check(c, 'Draw a quadrat grid', s.quad, (v) => { s.quad = v; ctx.redraw(); });
        u.range(c, 'Grid (quadrats per side)', s.grid, (v) => { s.grid = v; s.sampled = Math.min(s.sampled, v * v); ctx.redraw(); }, { min: 2, max: 10 });
        u.range(c, 'Quadrats sampled', s.sampled, (v) => { s.sampled = v; ctx.redraw(); }, { min: 1, max: 20 });
        u.check(c, 'Show the worked calculation', s.calc, (v) => { s.calc = v; ctx.redraw(); });
      }
    },
    draw(ctx) {
      const s = ctx.state, P = ECO.pal();
      if (s.view === 'compare') {
        let out = '';
        ['clumped', 'uniform', 'random'].forEach((k, i) => {
          const x = 30 + i * 322, size = 296;
          out += field(x, 10, size, points(k, s.n, s.seed + i));
          out += T(x + size / 2, size + 46, PAT[k][0], { size: 20, weight: 800, anchor: 'middle', head: true });
          if (s.captions) out += ECO.textBlock(x + size / 2, size + 72, PAT[k][1], size - 10, { size: 14, anchor: 'middle', fill: P.muted }).svg;
        });
        return { w: 1000, h: s.captions ? 420 : 370, body: out };
      }
      const size = 520, x0 = 30, y0 = 10, pts = points(s.pattern, s.n, s.seed);
      let out = field(x0, y0, size, pts);
      const g = s.grid, cell = size / g, qside = s.side / g;
      const counts = [];
      if (s.quad) {
        for (let i = 1; i < g; i++) { out += ECO.line(x0 + i * cell, y0, x0 + i * cell, y0 + size, { color: P.ink, w: 1, dash: '4 4' }); out += ECO.line(x0, y0 + i * cell, x0 + size, y0 + i * cell, { color: P.ink, w: 1, dash: '4 4' }); }
        // choose sampled quadrats deterministically
        const rr = ECO.rng(s.seed * 101 + g), idx = [...Array(g * g).keys()];
        for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(rr() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
        idx.slice(0, Math.min(s.sampled, g * g)).sort((a, b) => a - b).forEach((q, k) => {
          const qx = q % g, qy = Math.floor(q / g);
          const c = pts.filter(([px, py]) => Math.min(g - 1, Math.floor(px * g)) === qx && Math.min(g - 1, Math.floor(py * g)) === qy).length;
          counts.push(c);
          out += `<rect x="${x0 + qx * cell + 2}" y="${y0 + qy * cell + 2}" width="${cell - 4}" height="${cell - 4}" fill="none" stroke="${P.ex ? '#111' : P.COL.peachD}" stroke-width="3"/>`;
          out += T(x0 + qx * cell + 8, y0 + qy * cell + 20, 'Q' + (k + 1), { size: 13, weight: 700, halo: '#fff', fill: P.ex ? '#111' : P.COL.peachD });
        });
      }
      out += T(x0 + size / 2, y0 + size + 28, `${s.side} m`, { size: 14, anchor: 'middle', weight: 600 });
      out += T(x0 + size + 22, y0 + size / 2, `${s.side} m`, { size: 14, anchor: 'middle', weight: 600, rotate: 90 });
      const X = 600; let y = 26;
      const line = (t, o = {}) => { const b = ECO.textBlock(X, y, t, 370, Object.assign({ size: 16 }, o)); out += b.svg; y += b.h + (o.gap || 6); };
      line(`${PAT[s.pattern][0]} dispersion`, { size: 22, weight: 800, head: true, gap: 10 });
      if (s.calc) {
        const area = s.side * s.side, N = pts.length;
        line(`Plot area = ${fmt(s.side)} m × ${fmt(s.side)} m = ${fmt(area)} m²`);
        line(`Total count = ${N} ${s.organism}`);
        line(`Density = ${N} ÷ ${fmt(area)} m² = ${fmt(N / area, 3)} per m²`, { weight: 600, gap: 18 });
        if (s.quad && counts.length) {
          line('Estimate from quadrats', { size: 18, weight: 800, head: true, gap: 8 });
          line(`Each quadrat = ${fmt(qside)} m × ${fmt(qside)} m = ${fmt(qside * qside)} m²`);
          line(`Counts: ${counts.map((c, i) => `Q${i + 1} = ${c}`).join(', ')}`);
          const mean = counts.reduce((a, b) => a + b, 0) / counts.length;
          line(`Mean = ${fmt(mean, 2)} per quadrat`);
          line(`Estimated density = ${fmt(mean, 2)} ÷ ${fmt(qside * qside)} m² = ${fmt(mean / (qside * qside), 3)} per m²`, { weight: 600 });
          line(`Estimated population = ${fmt(mean / (qside * qside), 3)} × ${fmt(area)} m² ≈ ${fmt(Math.round((mean / (qside * qside)) * area), 0)} ${s.organism}`, { weight: 600 });
          line('Estimates are most accurate with many quadrats in a fairly uniform habitat.', { size: 14, fill: P.muted, italic: true });
        }
      } else line(PAT[s.pattern][1], { size: 15, fill: P.muted });
      return { w: 1000, h: Math.max(size + 46, y), body: out };
    },
  });

  /* ======================= 2. Mark–recapture ======================= */
  ECO.register({
    tab: 'population', id: 'mark-recapture', name: 'Mark–recapture',
    intro: 'Estimate population size from a first marked sample and a second sample. The default numbers are the Hector’s dolphin study in Campbell.',
    src: SRC('Concept 53.1, Figure 53.2 (Mark-recapture method; Hector’s dolphins, Gormley et al. 2005)'),
    defaults: () => ({ _v: 1, title: 'Estimating population size by mark–recapture', org: 'Hector’s dolphins', s: 180, n: 44, x: 7, assume: true, blank: false }),
    ui(el, ctx) {
      const s = ctx.state, u = ECO.ui;
      const a = u.section(el, 'Data');
      u.text(a, 'Organism', s.org, (v) => { s.org = v; ctx.redraw(); });
      const r = u.row(a);
      u.num(r, 's = marked in first sample', s.s, (v) => { s.s = Math.max(0, Math.round(v)); ctx.redraw(); }, { min: 1, step: 1 });
      u.num(r, 'n = caught in second sample', s.n, (v) => { s.n = Math.max(0, Math.round(v)); ctx.redraw(); }, { min: 1, step: 1 });
      u.num(a, 'x = marked animals in second sample', s.x, (v) => { s.x = Math.max(0, Math.round(v)); ctx.redraw(); }, { min: 0, step: 1 });
      const b = u.section(el, 'Show');
      u.check(b, 'List the assumptions of the method', s.assume, (v) => { s.assume = v; ctx.redraw(); });
      u.check(b, 'Exam version: hide the answer for N', s.blank, (v) => { s.blank = v; ctx.redraw(); });
    },
    draw(ctx) {
      const s = ctx.state, P = ECO.pal();
      let out = '';
      const MAX = 72;
      const panel = (x, label, total, marked, sub) => {
        const w = 300, hgt = 250;
        out += ECO.box(x, 10, w, hgt, { fill: P.ex ? '#fff' : '#eaf6ff', r: 22 });
        const shown = Math.min(total, MAX), k = total > MAX ? total / MAX : 1;
        const mShown = Math.round(marked / k), cols = Math.ceil(Math.sqrt(shown * 1.6)), rows = Math.ceil(shown / cols);
        const cw = (w - 40) / cols, ch = (hgt - 40) / Math.max(rows, 1), rad = Math.max(3, Math.min(9, Math.min(cw, ch) / 2 - 2));
        for (let i = 0; i < shown; i++) {
          const cx = x + 20 + cw * ((i % cols) + 0.5), cy = 30 + ch * (Math.floor(i / cols) + 0.5), m = i < mShown;
          out += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${rad}" fill="${m ? (P.ex ? '#111' : P.COL.peachD) : P.ex ? '#fff' : P.COL.lav}" stroke="${P.ink}" stroke-width="1.3"/>`;
        }
        out += T(x + w / 2, 290, label, { size: 18, weight: 800, anchor: 'middle', head: true });
        out += ECO.textBlock(x + w / 2, 314, sub, w, { size: 15, anchor: 'middle' }).svg;
        if (k > 1) out += T(x + w / 2, 360, `Not to scale: each dot ≈ ${fmt(k, 1)} individuals`, { size: 13, anchor: 'middle', italic: true, fill: P.muted });
      };
      panel(30, 'First sample', s.s, s.s, `s = ${s.s} ${s.org} marked and released`);
      out += ECO.blockArrow(345, 135, 395, 135, 20);
      panel(410, 'Second sample', s.n, s.x, `n = ${s.n} caught, x = ${s.x} of them marked`);
      const X = 745; let y = 30;
      const ln = (t, o = {}) => { const b = ECO.textBlock(X, y, t, 235, Object.assign({ size: 17 }, o)); out += b.svg; y += b.h + (o.gap || 8); };
      ln('Calculation', { size: 21, weight: 800, head: true });
      ln('x / n = s / N');
      ln('so  N = s × n / x', { weight: 600, gap: 16 });
      const bad = !(s.x > 0) ? 'x must be at least 1 to solve for N.' : s.x > s.n ? 'x cannot be larger than n.' : s.x > s.s ? 'x cannot be larger than s.' : '';
      if (bad) ln(bad, { fill: P.ex ? '#111' : P.COL.roseD, weight: 600 });
      else {
        ln(`N = ${s.s} × ${s.n} / ${s.x}`);
        ln(s.blank ? 'N = ______________' : `N ≈ ${fmt(Math.round((s.s * s.n) / s.x), 0)} ${s.org}`, { size: 20, weight: 800, head: true });
        if (!s.blank && (s.s * s.n) % s.x) ln(`(exact value ${fmt((s.s * s.n) / s.x, 1)})`, { size: 14, fill: P.muted });
      }
      out += `<circle cx="${X + 8}" cy="${y + 14}" r="8" fill="${P.ex ? '#111' : P.COL.peachD}" stroke="${P.ink}" stroke-width="1.3"/>` + T(X + 24, y + 19, 'marked', { size: 14 });
      out += `<circle cx="${X + 112}" cy="${y + 14}" r="8" fill="${P.ex ? '#fff' : P.COL.lav}" stroke="${P.ink}" stroke-width="1.3"/>` + T(X + 128, y + 19, 'unmarked', { size: 14 });
      let hgt = Math.max(375, y + 40);
      if (s.assume) {
        out += T(30, hgt + 14, 'The method assumes that:', { size: 17, weight: 800, head: true });
        ['marked and unmarked individuals have the same chance of being captured;', 'marked individuals have mixed completely back into the population;', 'no individuals are born, die, immigrate or emigrate between the two samples.'].forEach((t, i) => { out += T(46, hgt + 42 + i * 25, '• ' + t, { size: 15.5 }); });
        hgt += 110;
      }
      return { w: 1000, h: hgt, body: out };
    },
    csv: (ctx) => { const s = ctx.state; return ECO.csv([['Quantity', 'Value'], ['Organism', s.org], ['s (marked first sample)', s.s], ['n (second sample)', s.n], ['x (marked in second sample)', s.x], ['N = s*n/x', s.x > 0 ? ((s.s * s.n) / s.x).toFixed(2) : '']]); },
  });

  /* ======================= 3. Life tables & survivorship ======================= */
  // Table 53.1 as printed in Campbell (proportion column as printed)
  const BELDING = [[0, 653, '1.000', 0.0], [1, 252, '0.386', 1.07], [2, 127, '0.197', 1.87], [3, 67, '0.106', 2.21], [4, 35, '0.054', 2.59], [5, 19, '0.029', 2.08], [6, 9, '0.014', 1.7], [7, 5, '0.008', 1.93], [8, 4, '0.006', 1.93], [9, 1, '0.002', 1.58]];
  function lifeRows(rows) {
    const n0 = +rows[0].alive || 1;
    return rows.map((r, i) => {
      const a = +r.alive || 0, nxt = i + 1 < rows.length ? +rows[i + 1].alive || 0 : 0;
      const given = r.prop !== '' && r.prop != null && Number.isFinite(+r.prop);
      return { age: `${r.start}–${+r.start + 1}`, start: +r.start, alive: a, prop: given ? +r.prop : a / n0, death: a ? (a - nxt) / a : 0, off: r.off };
    });
  }
  const IDEAL = { I: (p) => 3 - 3 * Math.pow(p, 6), II: (p) => 3 - 3 * p, III: (p) => 3 - 3 * (1 - Math.pow(1 - p, 6)) };
  ECO.register({
    tab: 'population', id: 'survivorship', name: 'Life tables and survivorship',
    intro: 'Build a life table and plot its survivorship curve, or draw the idealized Type I, II and III curves.',
    src: SRC('Concept 53.1, Table 53.1 (Belding’s ground squirrels; Sherman and Morton 1984), Figures 53.4 and 53.5'),
    defaults: () => ({ _v: 2, title: 'Survivorship curve for female Belding’s ground squirrels', view: 'data', rows: BELDING.map(([start, alive, prop, off]) => ({ start, alive, prop, off })), log: true, per1000: true, table: true, labels: true, examples: true }),
    ui(el, ctx) {
      const s = ctx.state, u = ECO.ui;
      const a = u.section(el, 'View');
      u.seg(a, '', s.view, [['data', 'From a life table'], ['types', 'Types I, II, III']], (v) => { s.view = v; if (v === 'types' && /Belding/.test(s.title)) s.title = 'Idealized survivorship curves'; if (v === 'data' && s.title === 'Idealized survivorship curves') s.title = 'Survivorship curve for female Belding’s ground squirrels'; ctx.rebuild(); });
      if (s.view === 'data') {
        const b = u.section(el, 'Life table (number alive at the start of each year)');
        u.grid(b, [{ key: 'start', label: 'Age (y)', type: 'num' }, { key: 'alive', label: 'Number alive', type: 'num' }, { key: 'prop', label: 'Proportion alive', type: 'num' }, { key: 'off', label: 'Offspring', type: 'num' }], s.rows, () => ctx.redraw(), { blankRow: () => ({ start: s.rows.length ? +s.rows[s.rows.length - 1].start + 1 : 0, alive: 0, prop: '', off: 0 }), addLabel: '+ Add age class' });
        u.note(b, 'Leave “Proportion alive” empty to have it calculated (number alive ÷ starting cohort). Death rate is always calculated: the share of those alive at the start of a year that die during it. “Offspring” is the average number of female offspring per female.');
        u.note(b, 'The example is Table 53.1 as printed. Campbell lists 0.197 and 0.106 for ages 2–3 and 3–4; dividing the counts gives 0.194 and 0.103.');
        const c = u.section(el, 'Show');
        u.check(c, 'Logarithmic y-axis (as in Campbell)', s.log, (v) => { s.log = v; ctx.redraw(); });
        u.check(c, 'Plot survivors per 1,000 (proportion × 1,000, as in Figure 53.4)', s.per1000, (v) => { s.per1000 = v; ctx.redraw(); });
        u.check(c, 'Print the life table under the graph', s.table, (v) => { s.table = v; ctx.redraw(); });
      } else {
        const c = u.section(el, 'Show');
        u.check(c, 'Label the curves I, II and III', s.labels, (v) => { s.labels = v; ctx.redraw(); });
        u.check(c, 'Add example organisms for each type', s.examples, (v) => { s.examples = v; ctx.redraw(); });
      }
    },
    draw(ctx) {
      const s = ctx.state, P = ECO.pal();
      let out = '';
      if (s.view === 'types') {
        const ax = ECO.axes({ x: 110, y: 20, w: s.examples ? 520 : 820, h: 400, xmin: 0, xmax: 100, ymin: 1, ymax: 1000, ylog: true, xstep: 25, xlabel: 'Percentage of maximum life span', ylabel: 'Number of survivors (log scale)', ylabelOff: 70 });
        out += ax.svg;
        ['I', 'II', 'III'].forEach((k, i) => {
          const pts = []; for (let p = 0; p <= 1.0001; p += 0.01) pts.push([ax.sx(p * 100), ax.sy(Math.pow(10, IDEAL[k](p)))]);
          out += ECO.series(pts, i);
          if (s.labels) { const p = k === 'I' ? 0.55 : k === 'II' ? 0.5 : 0.3; const yy = ax.sy(Math.pow(10, IDEAL[k](p))); out += T(ax.sx(p * 100) + (k === 'III' ? -6 : 6), yy + (k === 'I' ? -12 : k === 'II' ? -10 : 24), k, { size: 20, weight: 800, head: true, halo: '#fff', anchor: k === 'III' ? 'end' : 'start' }); }
        });
        if (s.examples) {
          const X = 670; let y = 40;
          [['Type I', 'Low death rates in early and middle life, then a steep drop in old age. Few offspring with good care: humans, elephants and many large mammals.'], ['Type II', 'A constant death rate over the life span: Belding’s ground squirrels and some other rodents, many invertebrates, lizards, annual plants.'], ['Type III', 'Very high death rates for the young, then a flatter curve. Very many offspring with little or no care: oysters, many fishes, most marine invertebrates, long-lived plants.']].forEach(([h, t], i) => {
            out += `<path d="M${X},${y - 5} h26" stroke="${P.series[i]}" stroke-width="3.5"${P.dash[i] ? ` stroke-dasharray="${P.dash[i]}"` : ''}/>`;
            out += T(X + 34, y, h, { size: 17, weight: 800, head: true });
            const b = ECO.textBlock(X, y + 24, t, 300, { size: 14.5 }); out += b.svg; y += b.h + 50;
          });
        }
        return { w: 1000, h: 480, body: out };
      }
      const L = lifeRows(s.rows).filter((r) => Number.isFinite(r.start));
      const val = (r) => (s.per1000 ? r.prop * 1000 : r.alive);
      const xmax = Math.max(1, ...L.map((r) => r.start + 1));
      const ymaxv = Math.max(1, ...L.map(val));
      const ymax = s.log ? Math.pow(10, Math.ceil(Math.log10(ymaxv))) : ECO.niceMax(ymaxv);
      const ax = ECO.axes({ x: 110, y: 20, w: 820, h: 360, xmin: 0, xmax, ymin: s.log ? 1 : 0, ymax, ylog: s.log, xstep: xmax > 20 ? 5 : xmax > 10 ? 2 : 1, xlabel: 'Age (years)', ylabel: (s.per1000 ? 'Survivors per 1,000' : 'Number of survivors') + (s.log ? ' (log scale)' : ''), ylabelOff: 72 });
      out += ax.svg;
      const pts = L.filter((r) => !s.log || val(r) > 0).map((r) => [ax.sx(r.start), ax.sy(val(r))]);
      out += ECO.series(pts, 0);
      pts.forEach((p) => (out += ECO.dot(p[0], p[1], 0)));
      let hgt = 450;
      if (s.table) {
        const cols = [{ label: 'Age (years)', w: 130, align: 'middle' }, { label: 'Number alive at start of year', w: 200, align: 'middle' }, { label: 'Proportion alive at start of year', w: 220, align: 'middle' }, { label: 'Death rate', w: 160, align: 'middle' }, { label: 'Average female offspring per female', w: 230, align: 'middle' }];
        const t = ECO.sheetTable(30, hgt, cols, L.map((r) => [r.age, fmt(r.alive, 0), r.prop.toFixed(3), r.death.toFixed(3), r.off === '' || r.off == null ? '' : (+r.off).toFixed(2)]), { zebra: true, size: 14 });
        out += t.svg; hgt += t.h + 10;
        out += T(30, hgt + 14, 'Proportion alive = number alive ÷ starting cohort. Death rate = share of those alive at the start of the year that die during it.', { size: 13, fill: P.muted, italic: true });
        hgt += 26;
      }
      return { w: 1000, h: hgt, body: out };
    },
    csv(ctx) { const L = lifeRows(ctx.state.rows); return ECO.csv([['Age (years)', 'Number alive at start of year', 'Proportion alive at start of year', 'Death rate', 'Average number of female offspring per female'], ...L.map((r) => [r.age, r.alive, r.prop.toFixed(3), r.death.toFixed(3), r.off])]); },
  });

  /* ======================= 4. Growth models ======================= */
  const expN = (s, t) => s.N0 * Math.exp(s.r * t);
  const logN = (s, t) => s.K / (1 + ((s.K - s.N0) / s.N0) * Math.exp(-s.r * t));
  ECO.register({
    tab: 'population', id: 'growth', name: 'Growth models',
    intro: 'Compare exponential growth (dN/dt = rN) with logistic growth that levels off at the carrying capacity K.',
    src: SRC('Concepts 53.2 and 53.3, Figures 53.7 to 53.9 (exponential and logistic models)'),
    defaults: () => ({ _v: 1, title: 'Exponential and logistic population growth', view: 'time', N0: 20, r: 0.5, K: 1000, T: 25, exp: true, log: true, kline: true, eq: true, phases: false }),
    ui(el, ctx) {
      const s = ctx.state, u = ECO.ui;
      const a = u.section(el, 'Graph');
      u.seg(a, '', s.view, [['time', 'N over time'], ['rate', 'Growth rate vs N']], (v) => { s.view = v; ctx.redraw(); });
      const b = u.section(el, 'Values');
      u.range(b, 'Starting size N₀', s.N0, (v) => { s.N0 = v; ctx.redraw(); }, { min: 1, max: 300 });
      u.range(b, 'Intrinsic rate of increase r (per generation)', s.r, (v) => { s.r = v; ctx.redraw(); }, { min: 0.05, max: 2, step: 0.05 });
      u.range(b, 'Carrying capacity K', s.K, (v) => { s.K = v; ctx.redraw(); }, { min: 100, max: 5000, step: 50 });
      u.range(b, 'Number of generations shown', s.T, (v) => { s.T = v; ctx.redraw(); }, { min: 5, max: 80 });
      const c = u.section(el, 'Show');
      u.check(c, 'Exponential curve', s.exp, (v) => { s.exp = v; ctx.redraw(); });
      u.check(c, 'Logistic curve', s.log, (v) => { s.log = v; ctx.redraw(); });
      u.check(c, 'Dashed line at K', s.kline, (v) => { s.kline = v; ctx.redraw(); });
      u.check(c, 'Equations on the graph', s.eq, (v) => { s.eq = v; ctx.redraw(); });
      u.check(c, 'Mark the point of fastest logistic growth (N = K/2)', s.phases, (v) => { s.phases = v; ctx.redraw(); });
      u.note(c, 'Curves use the continuous equations: N = N₀e<sup>rt</sup> and N = K / (1 + ((K − N₀)/N₀)e<sup>−rt</sup>).');
    },
    draw(ctx) {
      const s = ctx.state, P = ECO.pal();
      let out = '';
      if (s.N0 >= s.K && s.log) out += T(500, 14, 'N₀ is at or above K, so the logistic curve stays at or falls to K.', { size: 14, anchor: 'middle', fill: P.muted });
      if (s.view === 'time') {
        const top = s.log || s.kline ? Math.max(s.K * 1.25, s.N0 * 1.1) : Math.max(expN(s, s.T), s.N0 * 2);
        const ymax = ECO.niceMax(s.exp && !s.log && !s.kline ? Math.min(top, 1e9) : top);
        const ax = ECO.axes({ x: 110, y: 30, w: 820, h: 380, xmin: 0, xmax: s.T, ymin: 0, ymax, xlabel: 'Number of generations', ylabel: 'Population size (N)', ylabelOff: 80 });
        out += ax.svg;
        if (s.kline) { out += ECO.line(ax.x, ax.sy(s.K), ax.x + ax.w, ax.sy(s.K), { color: P.ink, w: 1.6, dash: '8 6' }); out += T(ax.x + ax.w - 4, ax.sy(s.K) - 8, `K = ${fmt(s.K)}`, { size: 15, weight: 700, anchor: 'end', halo: '#fff' }); }
        const step = s.T / 300;
        if (s.exp) { const pts = []; for (let t = 0; t <= s.T + 1e-9; t += step) { const n = expN(s, t); pts.push([ax.sx(t), ax.sy(Math.min(n, ymax))]); if (n > ymax) break; } out += ECO.series(pts, 1); const last = pts[pts.length - 1]; out += T(Math.min(last[0] + 8, ax.x + ax.w - 120), Math.max(last[1] + 18, ax.y + 18), 'Exponential', { size: 15, weight: 700, fill: P.series[1], halo: '#fff' }); }
        if (s.log) { const pts = []; for (let t = 0; t <= s.T + 1e-9; t += step) pts.push([ax.sx(t), ax.sy(logN(s, t))]); out += ECO.series(pts, 0); const tl = s.T * 0.78; out += T(ax.sx(tl), ax.sy(logN(s, tl)) + 24, 'Logistic', { size: 15, weight: 700, fill: P.series[0], halo: '#fff', anchor: 'middle' }); }
        if (s.phases && s.log && s.N0 < s.K / 2) { const th = Math.log((s.K - s.N0) / s.N0) / s.r; if (th <= s.T) { out += `<circle cx="${ax.sx(th)}" cy="${ax.sy(s.K / 2)}" r="6" fill="#fff" stroke="${P.ink}" stroke-width="2.2"/>`; out += T(ax.sx(th) + 12, ax.sy(s.K / 2) + 5, 'fastest growth at N = K/2', { size: 14, halo: '#fff' }); } }
        if (s.eq) out += eqBox(ax.x + ax.w - 318, ax.y + ax.h - (s.log && s.exp ? 112 : 76), s);
        return { w: 1000, h: 480, body: out };
      }
      const nmax = Math.max(s.K * 1.1, s.N0);
      const ymax = ECO.niceMax(s.exp ? s.r * nmax : (s.r * s.K) / 4 * 1.3);
      const ax = ECO.axes({ x: 110, y: 30, w: 820, h: 380, xmin: 0, xmax: ECO.niceMax(nmax), ymin: 0, ymax, xlabel: 'Population size (N)', ylabel: 'Population growth rate (dN/dt)', ylabelOff: 80 });
      out += ax.svg;
      if (s.exp) { out += ECO.series([[ax.sx(0), ax.sy(0)], [ax.sx(Math.min(ax.w ? ymax / s.r : 0, ECO.niceMax(nmax))), ax.sy(Math.min(ymax, s.r * ECO.niceMax(nmax)))]], 1); const nEnd = Math.min(ymax / s.r, ECO.niceMax(nmax)), nL = nEnd * 0.72; out += T(ax.sx(nL) + 12, ax.sy(s.r * nL) + 24, 'Exponential', { size: 15, weight: 700, anchor: 'start', fill: P.series[1], halo: '#fff' }); }
      if (s.log) { const pts = []; for (let n = 0; n <= s.K + 1e-9; n += s.K / 200) pts.push([ax.sx(n), ax.sy(s.r * n * (s.K - n) / s.K)]); out += ECO.series(pts, 0); out += ECO.line(ax.sx(s.K / 2), ax.sy(0), ax.sx(s.K / 2), ax.sy((s.r * s.K) / 4), { color: P.ink, w: 1.3, dash: '5 5' }); { const nq = s.K * 0.82; out += T(ax.sx(nq) + 10, ax.sy(s.r * nq * (s.K - nq) / s.K) - 12, 'Logistic', { size: 15, weight: 700, anchor: 'start', fill: P.series[0], halo: '#fff' }); } out += T(ax.sx(s.K / 2), ax.sy((s.r * s.K) / 4) - 12, 'maximum at N = K/2', { size: 14, anchor: 'middle', halo: '#fff' }); out += T(ax.sx(s.K), ax.sy(0) - 10, 'K', { size: 16, weight: 800, anchor: 'middle', halo: '#fff' }); }
      if (s.eq) out += eqBox(ax.x + 18, ax.y + 6, s);
      return { w: 1000, h: 480, body: out };
    },
    csv(ctx) { const s = ctx.state, rows = [['Generation (t)', 'Exponential N', 'Logistic N']]; const st = s.T <= 40 ? 1 : 2; for (let t = 0; t <= s.T; t += st) rows.push([t, expN(s, t).toFixed(2), logN(s, t).toFixed(2)]); return ECO.csv(rows); },
  });
  function eqBox(x, y, s) {
    const P = ECO.pal(), k = ECO.textScale, lines = [s.exp && 'Exponential:  dN/dt = rN', s.log && 'Logistic:  dN/dt = rN (K − N) / K'].filter(Boolean);
    const w = Math.max(300, 28 + Math.max(...lines.map((l) => ECO.measure(l, 16, 600)))), lh = 34 * k;
    let o = ECO.box(x, y, w, 22 + lines.length * lh - (lh - 16 * k) + 6, { fill: P.ex ? '#fff' : '#f5f6fe', r: 10, shadow: false });
    lines.forEach((l, i) => { o += T(x + 14, y + 16 + 16 * k + i * lh, l, { size: 16, weight: 600 }); });
    return o;
  }

  /* ======================= 5. Limiting factors ======================= */
  const FACTORS = [
    { f: 'Competition for resources', t: 'Density-dependent', h: 'More individuals share limited food, nutrients or space, so birth rates fall.', e: 'Crowded wheat plants; farmers add fertilizer to reduce nutrient limits on yield.' },
    { f: 'Territoriality', t: 'Density-dependent', h: 'Space becomes the limiting resource; surplus individuals do not breed.', e: 'Cheetahs mark territory boundaries with a chemical in their urine.' },
    { f: 'Disease', t: 'Density-dependent', h: 'Transmission rises as a population becomes more crowded.', e: 'Influenza and tuberculosis strike a greater share of people in dense cities.' },
    { f: 'Predation', t: 'Density-dependent', h: 'Death rate from predators rises as prey density increases.', e: 'Kelp perch death rate rises at high density as they run out of places to hide.' },
    { f: 'Toxic wastes', t: 'Density-dependent', h: 'Wastes build up as the population grows and poison it.', e: 'Yeast in wine is killed as ethanol builds up (most tolerate up to about 13%).' },
    { f: 'Intrinsic factors', t: 'Density-dependent', h: 'Hormonal changes at high density delay maturation and depress the immune system.', e: 'White-footed mice reproduce less when crowded, even with plenty of food.' },
    { f: 'Drought and other weather', t: 'Density-independent', h: 'Kills a similar proportion of the population whatever its density.', e: 'Dune fescue grass dies of drought stress when shifting sand uncovers its roots.' },
    { f: 'Heat waves, cold snaps', t: 'Density-independent', h: 'Sudden temperature extremes raise mortality regardless of density.', e: 'A heat wave can make a population plummet.' },
  ];
  const LF_SPEC = { cols: [{ key: 'f', label: 'Limiting factor', w: 190, bold: true }, { key: 't', label: 'Type', w: 170, type: 'select', options: [['Density-dependent', 'Density-dependent'], ['Density-independent', 'Density-independent']] }, { key: 'h', label: 'How it affects the population', w: 300 }, { key: 'e', label: 'Example', w: 300 }] };
  ECO.register({
    tab: 'population', id: 'limiting', name: 'Limiting factors',
    intro: 'Graph birth and death rates against density to find the equilibrium density, or make a table of density-dependent and density-independent factors.',
    src: SRC('Concept 53.5, Figures 53.15 to 53.17 (density-dependent regulation)'),
    defaults: () => ({ _v: 1, title: 'Determining equilibrium population density', view: 'graph', bMode: 'dd', dMode: 'di', bLevel: 0, dLevel: 0, nums: false, notes: true, rows: FACTORS.map((x) => Object.assign({}, x)), blankCol: 'none', numbered: true, key: false }),
    ui(el, ctx) {
      const s = ctx.state, u = ECO.ui;
      const a = u.section(el, 'View');
      u.seg(a, '', s.view, [['graph', 'Birth and death rates'], ['table', 'Table of factors']], (v) => { s.view = v; if (v === 'table' && s.title === 'Determining equilibrium population density') s.title = 'Factors that limit population growth'; if (v === 'graph' && s.title === 'Factors that limit population growth') s.title = 'Determining equilibrium population density'; ctx.rebuild(); });
      if (s.view === 'table') { ECO.tableControls(el, ctx, LF_SPEC); return; }
      const b = u.section(el, 'Rates');
      u.seg(b, 'Birth rate', s.bMode, [['dd', 'Density-dependent'], ['di', 'Density-independent']], (v) => { s.bMode = v; ctx.redraw(); });
      u.range(b, 'Raise or lower the birth rate', s.bLevel, (v) => { s.bLevel = v; ctx.redraw(); }, { min: -20, max: 20 });
      u.seg(b, 'Death rate', s.dMode, [['dd', 'Density-dependent'], ['di', 'Density-independent']], (v) => { s.dMode = v; ctx.redraw(); });
      u.range(b, 'Raise or lower the death rate', s.dLevel, (v) => { s.dLevel = v; ctx.redraw(); }, { min: -20, max: 20 });
      const c = u.section(el, 'Show');
      u.check(c, 'Explain what happens on each side of Q', s.notes, (v) => { s.notes = v; ctx.redraw(); });
      u.note(c, 'Campbell’s Figure 53.15 shows a density-dependent birth rate with a density-independent death rate. Only density-dependent factors can regulate a population.');
    },
    draw(ctx) {
      const s = ctx.state, P = ECO.pal();
      if (s.view === 'table') return ECO.tableSheet(ctx, Object.assign({ caption: 'Density-dependent factors cause death rates to rise or birth rates to fall as density increases. Density-independent factors do not change with density.' }, LF_SPEC));
      let out = '';
      const ax = ECO.axes({ x: 90, y: 20, w: 840, h: 380, xmin: 0, xmax: 100, ymin: 0, ymax: 100, xticks: [], ystep: 200, xlabel: 'Population density', ylabel: 'Birth or death rate per capita', ylabelOff: 40, grid: false });
      out += ax.svg.replace(/<text[^>]*>0<\/text>/, '');
      const bl = s.bLevel, dl = s.dLevel;
      const bf = (x) => (s.bMode === 'dd' ? 82 - 0.62 * x : 52) + bl;
      const df = (x) => (s.dMode === 'dd' ? 14 + 0.62 * x : 40) + dl;
      const seg = (f) => [[ax.sx(0), ax.sy(f(0))], [ax.sx(100), ax.sy(f(100))]];
      out += ECO.series(seg(bf), 0); out += ECO.series(seg(df), 3);
      out += T(ax.sx(4), ax.sy(bf(4)) - 12, s.bMode === 'dd' ? 'Density-dependent birth rate' : 'Density-independent birth rate', { size: 15, weight: 700, fill: P.series[0], halo: '#fff' });
      // intersection: bf(x) = df(x)
      const a1 = (bf(100) - bf(0)) / 100, a2 = (df(100) - df(0)) / 100;
      let q = null; if (Math.abs(a1 - a2) > 1e-9) q = (df(0) - bf(0)) / (a1 - a2);
      // a rising death-rate line meets the note in the top right corner, so its label goes under the line there
      const under = s.dMode === 'dd' && s.notes && q != null && q > 0 && q < 78;
      out += T(ax.sx(96), ax.sy(df(96)) + (under ? 26 * ECO.textScale : -14), s.dMode === 'dd' ? 'Density-dependent death rate' : 'Density-independent death rate', { size: 15, weight: 700, fill: P.series[3], halo: '#fff', anchor: 'end' });
      if (q != null && q > 0 && q < 100) {
        const qx = ax.sx(q), qy = ax.sy(bf(q));
        out += ECO.line(qx, qy, qx, ax.y + ax.h, { color: P.ink, w: 1.4, dash: '6 5' });
        out += `<circle cx="${qx}" cy="${qy}" r="6.5" fill="#fff" stroke="${P.ink}" stroke-width="2.4"/>`;
        out += T(qx, ax.y + ax.h + 24, 'Q', { size: 17, weight: 800, anchor: 'middle' });
        out += T(q < 70 ? qx + 12 * ECO.textScale : qx - 12 * ECO.textScale, ax.y + ax.h + 23, '(equilibrium density)', { size: 14, anchor: q < 70 ? 'start' : 'end' }); // same line as Q, so it never meets the axis title
        out += ECO.arrow(ax.sx(Math.max(2, q - 30)), ax.y + ax.h - 16, qx - 12, ax.y + ax.h - 16, { w: 2.5 });
        out += ECO.arrow(ax.sx(Math.min(98, q + 30)), ax.y + ax.h - 16, qx + 12, ax.y + ax.h - 16, { w: 2.5 });
        if (s.notes) {
          if (q > 22) out += ECO.textBlock(ax.sx(q / 2), ax.y + ax.h - 92, 'Births exceed deaths, so the population grows until density reaches Q.', Math.min(250, ax.sx(q) - ax.x - 20), { size: 14, anchor: 'middle', halo: '#fff' }).svg;
          if (q < 78) out += ECO.textBlock(ax.sx((q + 100) / 2), 52, 'Deaths exceed births, so the population shrinks until density reaches Q.', Math.min(250, ax.x + ax.w - ax.sx(q) - 20), { size: 14, anchor: 'middle', halo: '#fff' }).svg;
        }
      } else {
        const msg = s.bMode === 'di' && s.dMode === 'di' ? 'Both rates are density-independent, so there is no equilibrium density. These factors cannot regulate population size.' : 'The lines do not cross within this range of densities, so the population does not settle at an equilibrium here.';
        // the message sits under the graph so it never hides the lines or their labels
        const tb = ECO.textBlock(500, 0, msg, 700, { size: 15, anchor: 'middle', weight: 600 }), by = ax.y + ax.h + 50 + 26 * ECO.textScale;
        out += ECO.box(130, by, 740, tb.h + 30, { fill: P.ex ? '#fff' : '#fff7e6', r: 12 });
        out += ECO.textBlock(500, by + 15 + 15 * ECO.textScale, msg, 700, { size: 15, anchor: 'middle', weight: 600 }).svg;
        return { w: 1000, h: by + tb.h + 50, body: out };
      }
      return { w: 1000, h: 480, body: out };
    },
    csv(ctx) { return ECO.tableCsv(ctx, LF_SPEC); },
  });

  /* ======================= 6. Age structure ======================= */
  const AGES = ['0–4', '5–9', '10–14', '15–19', '20–24', '25–29', '30–34', '35–39', '40–44', '45–49', '50–54', '55–59', '60–64', '65–69', '70–74', '75–79', '80–84', '85+'];
  function preset(kind) {
    const w = AGES.map((_, i) => kind === 'rapid' ? Math.pow(0.84, i) : kind === 'slow' ? (i < 11 ? 1 - i * 0.01 : 0.9 * Math.pow(0.8, i - 10)) : (i < 10 ? 0.62 + i * 0.045 : 1.03 * Math.pow(0.86, i - 9)));
    const tot = w.reduce((a, b) => a + b, 0);
    return AGES.map((a, i) => { const share = (w[i] / tot) * 100, fem = i > 12 ? 0.53 + (i - 12) * 0.025 : 0.495; return { age: a, m: +(share * (1 - fem)).toFixed(1), f: +(share * fem).toFixed(1) }; });
  }
  const PRE_NAMES = { rapid: 'Rapid growth', slow: 'Slow growth', decline: 'No growth or decrease' };
  // smallest of 1, 1.5, 2, 2.5, 3, 4, 5, 6, 8 (times a power of ten) that is at least v, so the axis has a tidy middle tick
  const halfNice = (v) => { for (let e = Math.pow(10, Math.floor(Math.log10(Math.max(v, 1e-6))) - 1); ; e *= 10) for (const c of [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8]) if (c * e >= v - 1e-9) return c * e; };
  function pyramid(x, y, w, h, rows, P, o = {}) {
    let s = '';
    const gap = o.gap == null ? 64 : o.gap, half = (w - gap) / 2, n = rows.length, bh = h / n;
    const mx = o.max || ECO.niceMax(Math.max(1, ...rows.map((r) => Math.max(+r.m || 0, +r.f || 0))));
    const cx = x + w / 2;
    const step = o.small ? mx / 2 : mx <= 2 ? 0.5 : mx <= 6 ? 1 : mx <= 12 ? 2 : 5;
    for (let v = 0; v <= mx + 1e-9; v += step) {
      for (const sgn of [-1, 1]) {
        const xx = cx + sgn * (gap / 2 + (v / mx) * half), outer = o.small && v > mx - 1e-9;
        s += ECO.line(xx, y, xx, y + h, { color: P.grid, w: 1 });
        s += T(xx, y + h + 18, fmt(v, 2), { size: o.small ? 11.5 : 13, anchor: outer ? (sgn < 0 ? 'start' : 'end') : 'middle' }); // outer labels sit inward so neighbouring pyramids never touch
      }
    }
    rows.forEach((r, i) => {
      const yy = y + h - (i + 1) * bh, mw = ((+r.m || 0) / mx) * half, fw = ((+r.f || 0) / mx) * half;
      const hl = o.hi === i;
      s += `<rect x="${cx - gap / 2 - mw}" y="${yy + 1}" width="${mw}" height="${bh - 2}" fill="${hl ? (P.ex ? '#333' : P.COL.peachD) : P.ex ? '#9a9a9a' : P.COL.lav}" stroke="${P.ink}" stroke-width="1.2"/>`;
      s += `<rect x="${cx + gap / 2}" y="${yy + 1}" width="${fw}" height="${bh - 2}" fill="${hl ? (P.ex ? '#333' : P.COL.peachD) : P.ex ? '#ffffff' : P.COL.mint}" stroke="${P.ink}" stroke-width="1.2"/>`;
      s += T(cx, yy + bh / 2 + 4.5, r.age, { size: o.small ? 11.5 : 13, anchor: 'middle' });
    });
    s += T(cx - gap / 2 - half / 2, y - 12, o.ml || 'Male', { size: o.small ? 14 : 16, weight: 700, anchor: 'middle' });
    s += T(cx + gap / 2 + half / 2, y - 12, o.fl || 'Female', { size: o.small ? 14 : 16, weight: 700, anchor: 'middle' });
    s += T(cx, y + h + 40, o.unit || 'Percent of population', { size: o.small ? 13 : 14.5, anchor: 'middle', weight: 600 });
    return s;
  }
  /* Population projection in 5-year steps (cohort-component method).
     Each step: every age class moves up one class, multiplied by its 5-year survival; the 85+ class keeps its survivors;
     births come from women aged 15–49. Counts are whole numbers, so a cohort can be followed exactly from one pyramid to the next. */
  const TRENDS = {
    growing: { name: 'Growing', tfr: [3.6, 5.2], mort: [2.2, 3.2], inf: [0.93, 0.96], shape: 'rapid' },
    stable: { name: 'Stable', tfr: [1.95, 2.25], mort: [0.9, 1.2], inf: [0.985, 0.995], shape: 'slow' },
    shrinking: { name: 'Shrinking', tfr: [1.05, 1.5], mort: [0.8, 1.05], inf: [0.993, 0.998], shape: 'decline' },
  };
  const ASFR = [0.07, 0.22, 0.28, 0.23, 0.13, 0.06, 0.01]; // share of a woman's lifetime births in each 5-year class from 15–19 to 45–49 (sums to 1)
  // own: births per woman chosen by the user (applies from the first pyramid onwards); otherwise the trend's random value
  function project(seed, trend, snaps, own) {
    const r = ECO.rng(seed), lerp = (a) => a[0] + r() * (a[1] - a[0]);
    const kind = trend === 'random' ? ['growing', 'stable', 'shrinking'][Math.floor(r() * 3)] : trend, T = TRENDS[kind];
    let tfr = lerp(T.tfr);
    const mort = lerp(T.mort), inf = lerp(T.inf), n = AGES.length, tfr0 = tfr;
    const mu = (a, male) => (0.0004 + 0.00003 * Math.exp(0.095 * a)) * mort * (male ? 1.3 : 1); // yearly death rate at age a
    const surv = (i, male) => Math.exp(-5 * mu(i === n - 1 ? 90 : 5 * i + 5, male)); // survival over the next 5 years
    const step = (P, round) => {
      const Q = { m: Array(n).fill(0), f: Array(n).fill(0) };
      for (const sx of ['m', 'f']) {
        for (let i = 0; i < n - 1; i++) Q[sx][i + 1] += P[sx][i] * surv(i, sx === 'm');
        Q[sx][n - 1] += P[sx][n - 1] * surv(n - 1, sx === 'm');
      }
      let births = 0; ASFR.forEach((w, k) => { births += P.f[k + 3] * tfr * w; });
      Q.m[0] = births * 0.512 * inf; Q.f[0] = births * 0.488 * inf;
      if (round) for (const sx of ['m', 'f']) Q[sx] = Q[sx].map(Math.round);
      Q.births = births; // babies born during these 5 years (before infant deaths)
      return Q;
    };
    // start from the trend's typical shape, let it settle for 60 years, then scale to a random total
    const base = preset(T.shape);
    let P = { m: base.map((x) => x.m * (0.92 + r() * 0.16)), f: base.map((x) => x.f * (0.92 + r() * 0.16)) };
    for (let k = 0; k < 12; k++) P = step(P, false);
    const target = Math.round(80000 + r() * 820000), tot = [...P.m, ...P.f].reduce((a, b) => a + b, 0);
    P = { m: P.m.map((v) => Math.round((v * target) / tot)), f: P.f.map((v) => Math.round((v * target) / tot)) };
    if (own) tfr = own;
    const out = [P], births = [];
    for (let k = 1; k <= snaps; k++) { const Q = step(P, true); births.push(Q.births); if (k < snaps) out.push(Q); P = Q; }
    // crude birth rate for the 5 years after each pyramid: births per year per 1,000 people (mid-period population)
    const sumOf = (q) => [...q.m, ...q.f].reduce((a, b) => a + b, 0);
    const cbr = out.map((q, k) => { const nxt = k + 1 < out.length ? sumOf(out[k + 1]) : sumOf(P); return (births[k] / 5 / ((sumOf(q) + nxt) / 2)) * 1000; });
    return { kind, tfr, tfr0, cbr, snaps: out };
  }
  ECO.register({
    tab: 'population', id: 'age-structure', name: 'Age structure',
    intro: 'See how one population’s age structure changes every 5 years (randomly generated data), or draw a single pyramid from your own data.',
    src: SRC('Concept 53.6 and Figure 53.23 (age-structure pyramids). The 5-year series is randomly generated with a cohort projection (survival and births), not census data'),
    defaults: () => ({ _v: 2, title: 'Change in age structure every 5 years', view: 'time', seed: 20261206, trend: 'random', snaps: 4, year0: 2025, scale: 'count', cohort: true, ownTfr: false, tfr: 2.1, showCbr: true, preset: 'rapid', rows: preset('rapid'), ml: 'Male', fl: 'Female', label: 'Rapid growth' }),
    ui(el, ctx) {
      const s = ctx.state, u = ECO.ui;
      const a = u.section(el, 'View');
      u.seg(a, '', s.view, [['time', 'Every 5 years (random data)'], ['single', 'One population (your data)']], (v) => { s.view = v; if (v === 'single' && s.title === 'Change in age structure every 5 years') s.title = 'Age-structure pyramid'; if (v === 'time' && s.title === 'Age-structure pyramid') s.title = 'Change in age structure every 5 years'; ctx.rebuild(); });
      if (s.view === 'time') {
        const b = u.section(el, 'Random data');
        u.button(b, 'New random population', () => { s.seed = Math.floor(Math.random() * 1e9); ctx.rebuild(); }, 'pri');
        u.select(b, 'Population trend', s.trend, [['random', 'Random'], ['growing', 'Growing (high birth rate)'], ['stable', 'Stable (about replacement)'], ['shrinking', 'Shrinking (low birth rate)']], (v) => { s.trend = v; ctx.rebuild(); });
        u.seg(b, 'Number of pyramids', String(s.snaps), [['3', '3 (10 years)'], ['4', '4 (15 years)']], (v) => { s.snaps = +v; ctx.redraw(); });
        u.num(b, 'First year', s.year0, (v) => { s.year0 = v; ctx.redraw(); }, { min: 1800, max: 2200, step: 5 });
        const br = u.section(el, 'Birth rate');
        u.check(br, 'Choose the birth rate myself', s.ownTfr, (v) => { s.ownTfr = v; ctx.rebuild(); });
        if (s.ownTfr) {
          u.range(br, 'Births per woman (total fertility rate)', s.tfr, (v) => { s.tfr = v; ctx.redraw(); syncNote(); }, { min: 0.8, max: 7, step: 0.1, show: (v) => (+v).toFixed(1) });
          u.note(br, 'About 2.1 births per woman replaces the parents’ generation. The population is the same up to the first pyramid; your birth rate applies from then on, so you can watch the base of the pyramid respond.');
        }
        const c = u.section(el, 'Show');
        u.seg(c, 'Bar lengths', s.scale, [['count', 'Number of people'], ['pct', 'Percent of population']], (v) => { s.scale = v; ctx.redraw(); });
        u.check(c, 'Highlight one cohort as it ages', s.cohort, (v) => { s.cohort = v; ctx.redraw(); });
        u.check(c, 'Birth rate under each pyramid', s.showCbr, (v) => { s.showCbr = v; ctx.redraw(); });
        const nt = u.note(c, '');
        const syncNote = () => { const d = project(s.seed, s.trend, s.snaps, s.ownTfr ? +s.tfr : 0); nt.textContent = s.ownTfr ? `Up to ${+s.year0} this population was ${TRENDS[d.kind].name.toLowerCase()} at about ${d.tfr0.toFixed(1)} births per woman; from ${+s.year0} it is ${d.tfr.toFixed(1)}. Each pyramid is the one before it moved up one 5-year age class, minus deaths, plus new births.` : `This population: ${TRENDS[d.kind].name.toLowerCase()}, about ${d.tfr.toFixed(1)} births per woman. Each pyramid is the one before it moved up one 5-year age class, minus deaths, plus new births.`; };
        syncNote();
        return;
      }
      const b = u.section(el, 'Data');
      u.select(b, 'Start from a shape', s.preset, [['rapid', 'Rapid growth (bottom-heavy)'], ['slow', 'Slow growth (even until old age)'], ['decline', 'No growth or decrease (narrow base)']], (v) => { s.preset = v; s.rows = preset(v); s.label = PRE_NAMES[v]; ctx.rebuild(); });
      u.text(b, 'Label under the pyramid', s.label, (v) => { s.label = v; ctx.redraw(); });
      const r = u.row(b);
      u.text(r, 'Left side', s.ml, (v) => { s.ml = v; ctx.redraw(); });
      u.text(r, 'Right side', s.fl, (v) => { s.fl = v; ctx.redraw(); });
      u.grid(b, [{ key: 'age', label: 'Age group' }, { key: 'm', label: s.ml + ' (%)', type: 'num' }, { key: 'f', label: s.fl + ' (%)', type: 'num' }], s.rows, () => ctx.redraw(), { fixed: true });
      u.note(b, 'Enter percentages of the whole population (or any unit, as long as both sides use the same one).');
    },
    draw(ctx) {
      const s = ctx.state, P = ECO.pal();
      if (s.view === 'time') {
        const d = project(s.seed, s.trend, s.snaps, s.ownTfr ? +s.tfr : 0), n = d.snaps.length;
        const tots = d.snaps.map((q) => [...q.m, ...q.f].reduce((a, b) => a + b, 0));
        const rowsOf = (q, k) => AGES.map((age, i) => (s.scale === 'pct' ? { age, m: (q.m[i] / tots[k]) * 100, f: (q.f[i] / tots[k]) * 100 } : { age, m: q.m[i] / 1000, f: q.f[i] / 1000 }));
        const all = d.snaps.map(rowsOf), mx = halfNice(Math.max(...all.flatMap((rw) => rw.flatMap((x) => [x.m, x.f]))));
        const gap = 18, w = (960 - gap * (n - 1)) / n;
        let out = '';
        all.forEach((rw, k) => {
          const x = 20 + k * (w + gap);
          out += pyramid(x, 34, w, 400, rw, P, { small: true, gap: 40 + (ECO.textScale - 1) * 80, max: mx, ml: s.ml, fl: s.fl, unit: s.scale === 'pct' ? 'Percent of population' : 'People (thousands)', hi: s.cohort ? k : -1 });
          const tk = ECO.textScale, yY = 474 + 26 * tk, yT = yY + 22 * tk, yC = yT + 20 * tk, yB = yC + 22 * tk; // rows under each pyramid, spaced for the text size
          out += T(x + w / 2, yY, String(+s.year0 + 5 * k), { size: 20, weight: 800, anchor: 'middle', head: true });
          out += T(x + w / 2, yT, `Total: ${fmt(tots[k], 0)}`, { size: 14, anchor: 'middle' });
          if (k) { const ch = ((tots[k] - tots[k - 1]) / tots[k - 1]) * 100; out += T(x + w / 2, yC, `${ch >= 0 ? '+' : '−'}${Math.abs(ch).toFixed(1)}% in 5 years`, { size: 13.5, anchor: 'middle', fill: P.muted }); }
          if (s.showCbr) out += T(x + w / 2, yB, `Births: ${d.cbr[k].toFixed(1)} per 1,000 per year`, { size: 13, anchor: 'middle', fill: P.muted });
        });
        let h = 474 + (s.showCbr ? 110 : 86) * ECO.textScale;
        if (s.cohort) { const lab = `The group aged 0–4 in ${+s.year0}, followed as it ages`, lx = 500 - (ECO.measure(lab, 14) + 24) / 2; out += `<rect x="${lx}" y="${h + 2}" width="16" height="12" fill="${P.ex ? '#333' : P.COL.peachD}" stroke="${P.ink}" stroke-width="1"/>` + T(lx + 24, h + 13, lab, { size: 14 }); h += 24 * ECO.textScale; }
        const how = s.ownTfr ? `${d.tfr.toFixed(1)} births per woman from ${+s.year0}` : `${TRENDS[d.kind].name.toLowerCase()} population`;
        out += T(500, h + 14, `Randomly generated data (${how}). Each step ages every group by 5 years, removes deaths and adds births.`, { size: 13, anchor: 'middle', italic: true, fill: P.muted });
        if (s.showCbr) { out += T(500, h + 14 + 20 * ECO.textScale, 'Birth rate = babies born per year for every 1,000 people, over the 5 years after that pyramid.', { size: 13, anchor: 'middle', italic: true, fill: P.muted }); h += 20 * ECO.textScale; }
        return { w: 1000, h: h + 26, body: out };
      }
      let out = pyramid(120, 30, 760, 470, s.rows, P, { ml: s.ml, fl: s.fl });
      out += T(500, 572, s.label, { size: 20, weight: 800, anchor: 'middle', head: true });
      out += T(40, 270, 'Age', { size: 15, weight: 700, rotate: -90, anchor: 'middle' });
      return { w: 1000, h: 585, body: out };
    },
    csv(ctx) {
      const s = ctx.state;
      if (s.view !== 'time') return ECO.csv([['Age group', s.ml + ' %', s.fl + ' %'], ...s.rows.map((r) => [r.age, r.m, r.f])]);
      const d = project(s.seed, s.trend, s.snaps, s.ownTfr ? +s.tfr : 0), yrs = d.snaps.map((_, k) => +s.year0 + 5 * k);
      return ECO.csv([['Age group', ...yrs.flatMap((y) => [`${y} ${s.ml}`, `${y} ${s.fl}`])], ...AGES.map((a, i) => [a, ...d.snaps.flatMap((q) => [q.m[i], q.f[i]])]), ['Total', ...d.snaps.flatMap((q) => [q.m.reduce((x, y) => x + y, 0), q.f.reduce((x, y) => x + y, 0)])], ['Births per 1,000 per year (next 5 years)', ...d.cbr.flatMap((c) => [c.toFixed(1), ''])], ['Births per woman', ...d.snaps.flatMap(() => [d.tfr.toFixed(1), ''])]]);
    },
  });
})();
