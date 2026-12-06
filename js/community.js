/* Ecology Diagram Builder — Community tab (Campbell Biology 12e, Chapter 54). */
(function () {
  'use strict';
  const ECO = window.ECO, T = ECO.text, fmt = ECO.fmt;
  const SRC = (c) => `Based on <i>Campbell Biology</i> 12e, ${c}.`;

  /* ======================= 1. Ecological interactions ======================= */
  // Campbell, Concept 54.1: the six interspecific interactions and their usual effects
  const KINDS = [['Competition', '−/−'], ['Predation', '+/−'], ['Herbivory', '+/−'], ['Parasitism', '+/−'], ['Mutualism', '+/+'], ['Commensalism', '+/0']];
  const EFFECTS = ['+/−', '−/+', '+/+', '−/−', '+/0', '0/+'];
  const SCEN = [
    { q: 'Ants live in the hollow thorns of an acacia tree and feed on its nectar. The ants attack herbivores and remove fungal spores from the tree.', i: 'Mutualism', e: '+/+' },
    { q: 'Cattle egrets follow grazing buffalo and eat the insects the buffalo flush out of the grass. The buffalo are not affected.', i: 'Commensalism', e: '+/0' },
    { q: 'A tapeworm lives in a dog’s intestine and absorbs some of its digested food.', i: 'Parasitism', e: '+/−' },
    { q: 'A lynx chases, kills and eats a snowshoe hare.', i: 'Predation', e: '+/−' },
    { q: 'Weeds and tomato plants in a garden take up the same limited supply of soil nutrients and water.', i: 'Competition', e: '−/−' },
    { q: 'A sea urchin grazes on kelp, eating parts of the alga without killing it.', i: 'Herbivory', e: '+/−' },
    { q: 'Shade-tolerant wildflowers grow only on the dim forest floor under tall trees. The trees are not affected by the wildflowers.', i: 'Commensalism', e: '+/0' },
    { q: 'Fungi in mycorrhizae receive sugars from a plant’s roots and increase the plant’s uptake of water and minerals.', i: 'Mutualism', e: '+/+' },
    { q: 'Ticks attach to a deer’s skin and feed on its blood.', i: 'Parasitism', e: '+/−' },
    { q: 'Lynx and foxes in the same northern forest both hunt snowshoe hares, which are in short supply.', i: 'Competition', e: '−/−' },
  ];
  ECO.register({
    tab: 'community', id: 'interactions', name: 'Ecological interactions',
    intro: 'A ready-to-print worksheet: students name the interaction in each scenario and give its effect on each species. Pick each answer from the drop-down lists.',
    src: SRC('Concept 54.1 (interspecific interactions: competition, predation, herbivory, parasitism, mutualism and commensalism). + benefits, − is harmed, 0 is not affected'),
    defaults: () => ({ _v: 2, title: 'Worksheet: identify the interaction', scen: SCEN.map((x) => Object.assign({}, x)), wsKey: false, symbols: true, nameLine: true, bank: true }),
    ui(el, ctx) {
      const s = ctx.state, u = ECO.ui;
      const b = u.section(el, 'Scenarios and answers');
      const usual = Object.fromEntries(KINDS);
      const list = ECO.h('div', { class: 'cards' }); b.appendChild(list);
      const drawCards = () => {
        list.innerHTML = '';
        s.scen.forEach((sc, i) => {
          const c = ECO.h('div', { class: 'rcard' });
          const hd = ECO.h('div', { class: 'rhead' }, `<span>Scenario ${i + 1}</span>`);
          const x = ECO.h('button', { type: 'button', class: 'xbtn', 'aria-label': `Remove scenario ${i + 1}` }, '×');
          x.addEventListener('click', () => { if (s.scen.length <= 1) return; s.scen.splice(i, 1); drawCards(); ctx.redraw(); });
          hd.appendChild(x); c.appendChild(hd);
          const ql = ECO.h('label', {}, 'Scenario'); const q = ECO.h('textarea', { rows: 3 }); q.value = sc.q; q.addEventListener('input', () => { sc.q = q.value; ctx.redraw(); }); ql.appendChild(q); c.appendChild(ql);
          const row = ECO.h('div', { class: 'row2' });
          const il = ECO.h('label', {}, 'Answer: interaction'); const is = ECO.h('select', {});
          is.innerHTML = KINDS.map(([k]) => `<option${k === sc.i ? ' selected' : ''}>${k}</option>`).join('');
          const el2 = ECO.h('label', {}, 'Answer: effects (first / second species)'); const es = ECO.h('select', {});
          const fillE = () => { es.innerHTML = EFFECTS.map((e) => `<option${e === sc.e ? ' selected' : ''}>${e}</option>`).join(''); };
          fillE();
          is.addEventListener('change', () => { sc.i = is.value; sc.e = usual[sc.i]; drawCards(); ctx.redraw(); });
          es.addEventListener('change', () => { sc.e = es.value; drawCards(); ctx.redraw(); }); // redraw the cards so the check message updates
          il.appendChild(is); el2.appendChild(es); row.appendChild(il); row.appendChild(el2); c.appendChild(row);
          if (sc.e !== usual[sc.i] && !(sc.e.split('/').reverse().join('/') === usual[sc.i])) c.appendChild(ECO.h('p', { class: 'warn' }, `Check this: ${sc.i.toLowerCase()} is usually ${usual[sc.i]}.`));
          list.appendChild(c);
        });
      };
      drawCards();
      u.button(b, '+ Add scenario', () => { s.scen.push({ q: '', i: 'Predation', e: '+/−' }); drawCards(); ctx.redraw(); }, 'small');
      u.note(b, 'Effects are written for the first-named species, then the second. Choosing an interaction fills in its usual effects; change them if your scenario names the species the other way round.');
      const c = u.section(el, 'Layout');
      u.check(c, 'Name and date line at the top', s.nameLine, (v) => { s.nameLine = v; ctx.redraw(); });
      u.check(c, 'Key to the symbols +, − and 0', s.symbols, (v) => { s.symbols = v; ctx.redraw(); });
      u.check(c, 'Word bank of interaction names', s.bank, (v) => { s.bank = v; ctx.redraw(); });
      u.check(c, 'Answer key at the bottom', s.wsKey, (v) => { s.wsKey = v; ctx.redraw(); });
    },
    draw(ctx) {
      const s = ctx.state, P = ECO.pal();
      let out = '', y = 10;
      if (s.nameLine) { const nw = ECO.measure('Name:', 16, 600) + 38, dw = ECO.measure('Date:', 16, 600) + 8; out += T(30, y + 16, 'Name:', { size: 16, weight: 600 }) + ECO.blank(nw, y + 18, 564 - nw) + T(600, y + 16, 'Date:', { size: 16, weight: 600 }) + ECO.blank(600 + dw, y + 18, 368 - dw); y += 46; }
      const b = ECO.textBlock(30, y + 16, 'For each scenario, name the interaction and write its effect on each species (the first-named species, then the second).', 940, { size: 16 }); out += b.svg; y += b.h + 14;
      if (s.symbols || s.bank) {
        const bh = (s.symbols ? 32 : 0) + (s.bank ? 32 : 0) + 14;
        out += ECO.box(30, y, 940, bh, { fill: P.ex ? '#fff' : '#f4f6fe', r: 12, shadow: false });
        let yy = y + 28;
        if (s.symbols) { out += T(48, yy, '+ = the species benefits   ·   − = the species is harmed   ·   0 = the species is not affected', { size: 15.5, weight: 600 }); yy += 32; }
        if (s.bank) out += T(48, yy, 'Word bank:  ' + KINDS.map((k) => k[0]).sort().join('   •   '), { size: 15.5 });
        y += bh + 18;
      }
      s.scen.forEach((sc, i) => {
        const q = ECO.textBlock(64, y + 16, sc.q, 900, { size: 15.5 });
        out += T(30, y + 16, `${i + 1}.`, { size: 15.5, weight: 700 }) + q.svg;
        y += q.h + 10;
        const iw = 64 + ECO.measure('Interaction:', 14.5) + 8, ew = 510 + ECO.measure('Effects:', 14.5) + 8;
        out += T(64, y + 18, 'Interaction:', { size: 14.5, fill: P.muted }) + ECO.blank(iw, y + 20, 480 - iw) + T(510, y + 18, 'Effects:', { size: 14.5, fill: P.muted }) + ECO.blank(ew, y + 20, 70) + T(ew + 78, y + 18, '/', { size: 16 }) + ECO.blank(ew + 92, y + 20, 70);
        y += 42;
      });
      if (s.wsKey) {
        out += ECO.line(30, y + 4, 970, y + 4, { color: P.grid, w: 1.5 });
        out += T(30, y + 30, 'Answer key', { size: 16, weight: 700, head: true });
        const half = Math.ceil(s.scen.length / 2);
        s.scen.forEach((sc, i) => { out += T(30 + (i >= half ? 470 : 0), y + 56 + (i % half) * 23, `${i + 1}.  ${sc.i} (${sc.e})`, { size: 14.5 }); });
        y += 66 + half * 23;
      }
      return { w: 1000, h: y, body: out };
    },
    csv(ctx) { const s = ctx.state; return ECO.csv([['No.', 'Scenario', 'Interaction', 'Effects (first/second species)'], ...s.scen.map((x, i) => [i + 1, x.q, x.i, x.e])]); },
  });

  /* ======================= 3. Species diversity ======================= */
  const shannon = (counts) => { const N = counts.reduce((a, b) => a + b, 0); return N ? -counts.filter((c) => c > 0).reduce((a, c) => a + (c / N) * Math.log(c / N), 0) : 0; };
  const simpson = (counts) => { const N = counts.reduce((a, b) => a + b, 0); return N > 1 ? 1 - counts.reduce((a, c) => a + c * (c - 1), 0) / (N * (N - 1)) : 0; };
  // Random whole-number counts for two communities: one fairly even, one dominated by a single species (which is which is random).
  function randomCommunities() {
    const R = Math.random, ri = (a, b) => a + Math.floor(R() * (b - a + 1));
    const k = ri(3, 8);
    const even = () => { const base = ri(8, 30); return Array.from({ length: k }, () => Math.max(1, Math.round(base * (0.75 + R() * 0.5)))); };
    const uneven = () => {
      const N = ri(60, 200), dom = Math.round(N * (0.5 + R() * 0.3)), rest = Array.from({ length: k - 1 }, () => R() + 0.15), sum = rest.reduce((x, y) => x + y, 0);
      const c = [dom, ...rest.map((w) => Math.max(0, Math.round(((N - dom) * w) / sum)))];
      if (R() < 0.3) c[ri(1, k - 1)] = 0; // sometimes a species is absent, so richness differs too
      for (let i = c.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [c[i], c[j]] = [c[j], c[i]]; }
      return c;
    };
    const [A, B] = R() < 0.5 ? [even(), uneven()] : [uneven(), even()];
    return A.map((a, i) => ({ sp: String.fromCharCode(65 + i), a, b: B[i] }));
  }

  /* Diversity and the community: randomly generated data matched to the Cedar Creek biodiversity experiment (E120).
     Productivity: Tilman et al. 2001, Science 294: 843–845 — 168 plots seeded with 1, 2, 4, 8 or 16 species (39, 35, 29, 30, 35 plots);
     16-species plots had 2.7 times the biomass of the average monoculture and 22 % more than 8-species plots.
     Stability: Tilman, Reich & Knops 2006, Nature 441: 629–632 — the most diverse plots were about 70 % more stable (mean ÷ SD)
     than monocultures and had 180 % more biomass; individual species became less stable as diversity rose. */
  const DIV_LEVELS = [1, 2, 4, 8, 16], DIV_PLOTS = [39, 35, 29, 30, 35];
  const DIV_MEAN = [100, 140, 181, 221, 270]; // % of the average monoculture; 1, 8 and 16 from Tilman et al. 2001, 2 and 4 in between (sample)
  const DIV_CV = [0.4, 0.32, 0.26, 0.22, 0.18]; // plot-to-plot spread: monocultures differ most because each is a different species (sample).
  // With these values the highest single monoculture plot is usually about 170–310 %, below or near the 16-species average, as in E120
  // where 16-species plots out-yielded even the best monoculture species (Tilman et al. 2001).
  const gauss = (r) => { let u = 0, v = 0; while (!u) u = r(); while (!v) v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  const meanOf = (a) => a.reduce((x, y) => x + y, 0) / a.length;
  const sdOf = (a) => { const m = meanOf(a); return Math.sqrt(a.reduce((x, y) => x + (y - m) * (y - m), 0) / (a.length - 1)); };
  function divPlots(seed) {
    const r = ECO.rng(seed);
    return DIV_LEVELS.map((lv, k) => {
      const raw = Array.from({ length: DIV_PLOTS[k] }, () => Math.exp(DIV_CV[k] * gauss(r) - (DIV_CV[k] * DIV_CV[k]) / 2));
      const target = DIV_MEAN[k] * (k === 0 ? 1 : 0.98 + r() * 0.04), m = meanOf(raw); // monoculture mean is the 100 % reference; 16 ÷ 1 stays 2.6–2.8
      return raw.map((x) => Math.round((x * target) / m));
    });
  }
  // Year-to-year biomass of a monoculture and a 16-species mixture, plus the species inside the mixture
  function divYears(seed, years) {
    const r = ECO.rng(seed);
    const std = (n) => { const z = Array.from({ length: n }, () => gauss(r)), m = meanOf(z), sd = sdOf(z) || 1; return z.map((x) => (x - m) / sd); };
    const cv1 = 0.3 + r() * 0.1, ratio = 1.6 + r() * 0.2, cv16 = cv1 / ratio; // mixture about 70 % more stable (Tilman et al. 2006)
    const mono = std(years).map((z) => Math.max(15, 100 * (1 + cv1 * z)));
    const mixT = std(years).map((z) => Math.max(40, 280 * (1 + cv16 * z)));
    // 16 species: each year's shares shift (compensation: when one species falls, others take its place)
    const base = Array.from({ length: 16 }, () => Math.exp(1.1 * gauss(r))), bs = base.reduce((a, b) => a + b, 0);
    const sp = Array.from({ length: 16 }, () => []);
    for (let t = 0; t < years; t++) {
      const w = base.map((b) => (b / bs) * Math.exp(0.55 * gauss(r))), ws = w.reduce((a, b) => a + b, 0);
      w.forEach((x, i) => sp[i].push((mixT[t] * x) / ws));
    }
    const order = sp.map((a, i) => [meanOf(a), i]).sort((a, b) => b[0] - a[0]).map((x) => x[1]);
    return { mono, mixT, sp, order };
  }
  const DIV_YLAB = 'Biomass (% of the average 1-species plot)';
  // the plots to draw: random (matched to E120) or the user's own table; returns {levels, D}
  function divData(s) {
    if (s.pdata !== 'own') return { levels: DIV_LEVELS, D: divPlots(s.pseed) };
    const ok = (s.prows || []).filter((r) => Number.isFinite(+r.n) && r.n !== '' && Number.isFinite(+r.v) && r.v !== '' && +r.v >= 0);
    const levels = [...new Set(ok.map((r) => +r.n))].sort((a, b) => a - b);
    return { levels, D: levels.map((lv) => ok.filter((r) => +r.n === lv).map((r) => +r.v)) };
  }
  const randomRows = (seed) => divPlots(seed).flatMap((pl, k) => pl.map((v) => ({ n: DIV_LEVELS[k], v })));
  const divTitles = { shannon: 'Which community is more diverse?', productivity: 'Plant diversity and productivity', stability: 'Plant diversity and stability' };
  function divUI(el, ctx) {
    const s = ctx.state, u = ECO.ui;
    const a = u.section(el, 'Random data');
    if (s.view === 'productivity') {
      a.querySelector('h3').textContent = 'Data';
      u.seg(a, '', s.pdata, [['random', 'Random (matches the research)'], ['own', 'My own data']], (v) => { s.pdata = v; if (v === 'own' && !(s.prows && s.prows.length)) s.prows = randomRows(s.pseed); ctx.rebuild(); });
      if (s.pdata !== 'own') {
        u.button(a, 'New random plots', () => { s.pseed = Math.floor(Math.random() * 1e9); ctx.redraw(); }, 'pri');
        u.note(a, 'Like the Cedar Creek experiment in Campbell: 168 grassland plots planted with 1, 2, 4, 8 or 16 species. Each dot is one plot. The data are random, but the averages match Tilman et al. (2001): 16-species plots made about 2.7 times the biomass of the average single-species plot and about 22% more than 8-species plots. The 2- and 4-species averages and the spread between plots are sample values.');
        u.note(a, 'Choose <b>My own data</b> to edit these plots one by one.');
      } else {
        u.note(a, 'One row per plot. Each different number of species becomes a column of dots, so you can use any numbers (for example 1, 3, 6 and 9). Blank rows are ignored.');
        const tb = u.row(a);
        u.button(tb, 'Copy the random plots into my table', () => { s.prows = randomRows(s.pseed); ctx.rebuild(); ctx.toast('Your table now holds the 168 random plots. Edit any of them.'); }, 'small');
        u.button(tb, 'Empty my table', () => { s.prows = [{ n: 1, v: '' }]; ctx.rebuild(); }, 'small');
        u.grid(a, [{ key: 'n', label: 'Species planted', type: 'num' }, { key: 'v', label: 'Biomass', type: 'num' }], s.prows, () => ctx.redraw(), { tall: true, blankRow: () => ({ n: s.prows.length ? s.prows[s.prows.length - 1].n : 1, v: '' }), addLabel: '+ Add plot' });
        u.paste(a, 'Or paste two columns from a spreadsheet: species planted, then biomass', ['num', 'num'], (rows) => { if (!rows.length) return ctx.toast('No rows with two numbers were found.'); s.prows = rows.map(([n, v]) => ({ n, v })); ctx.rebuild(); ctx.toast(`${rows.length} plots pasted.`); });
      }
      u.text(a, 'Label for the y-axis', s.pylab, (v) => { s.pylab = v; ctx.redraw(); });
      const b = u.section(el, 'Show');
      u.check(b, 'Average for each number of species', s.pmean, (v) => { s.pmean = v; ctx.redraw(); });
      u.check(b, 'Table of averages', s.ptable, (v) => { s.ptable = v; ctx.redraw(); });
    } else {
      u.button(a, 'New random years', () => { s.sseed = Math.floor(Math.random() * 1e9); ctx.redraw(); }, 'pri');
      u.range(a, 'Number of years', s.years, (v) => { s.years = v; ctx.redraw(); }, { min: 6, max: 14 });
      u.note(a, 'One plot planted with a single species and one with 16 species, measured every year. The data are random, but they match Tilman et al. (2006): the 16-species plot is about 70% more stable (average ÷ standard deviation) and makes about 2.8 times as much biomass.');
      const b = u.section(el, 'Show');
      u.check(b, 'Populations of three species inside the 16-species plot', s.pops, (v) => { s.pops = v; ctx.redraw(); });
      u.check(b, 'Table of stability', s.stable, (v) => { s.stable = v; ctx.redraw(); });
      u.note(b, 'The whole 16-species community is steadier than a single species grown alone, yet each species inside it rises and falls more. When one species does badly, others take its place (Tilman 1996; Tilman et al. 2006).');
    }
  }
  function divDraw(ctx) {
    const s = ctx.state, P = ECO.pal();
    let out = '', hgt;
    if (s.view === 'productivity') {
      const { levels, D } = divData(s), own = s.pdata === 'own';
      if (!levels.length) {
        out += `<rect x="100" y="30" width="800" height="200" rx="16" fill="none" stroke="${P.ink}" stroke-width="1.5" stroke-dasharray="6 6"/>`;
        out += T(500, 136, 'Add at least one plot (species planted and biomass) to draw the graph.', { size: 16, anchor: 'middle', fill: P.muted });
        return { w: 1000, h: 260, body: out };
      }
      const means = D.map(meanOf), top = Math.max(...D.flat()), nL = levels.length, jit = Math.min(44, 220 / nL);
      const ymax = ECO.niceMax(Math.max(top, 1) * 1.05);
      const ax = ECO.axes({ x: 100, y: 30, w: 520, h: 360, xmin: 0.5, xmax: nL + 0.5, xticks: levels.map((_, i) => i + 1), xfmt: (v) => fmt(levels[v - 1], 2), ymin: 0, ymax, xlabel: 'Number of plant species planted', ylabel: s.pylab || DIV_YLAB, ylabelOff: 62 });
      out += ax.svg;
      const r = ECO.rng((own ? 99 : s.pseed) + 7);
      D.forEach((pl, k) => pl.forEach((v) => { out += `<circle cx="${(ax.sx(k + 1) + (r() - 0.5) * jit).toFixed(1)}" cy="${ax.sy(v).toFixed(1)}" r="4" fill="${P.ex ? '#fff' : P.COL.mint}" stroke="${P.ex ? '#111' : P.COL.mintD}" stroke-width="1.3" opacity="0.9"/>`; }));
      if (s.pmean) {
        out += `<path d="${ECO.pathOf(means.map((m, k) => [ax.sx(k + 1), ax.sy(m)]))}" fill="none" stroke="${P.ink}" stroke-width="2.5"/>`;
        means.forEach((m, k) => { out += `<rect x="${ax.sx(k + 1) - 30}" y="${ax.sy(m) - 2.5}" width="60" height="5" rx="2" fill="${P.ink}"/>`; });
        out += ECO.legend(ax.x + 10, ax.y + ax.h + 70, [{ label: 'One plot', swatch: P.ex ? '#fff' : P.COL.mint }, { label: 'Average', color: P.ink, i: 0 }]).svg;
      }
      if (s.ptable) {
        const pct = !own || /%/.test(s.pylab || ''), lo = fmt(levels[0], 2);
        const rows = levels.map((lv, k) => [fmt(lv, 2), String(D[k].length), `${fmt(means[k], means[k] < 10 ? 1 : 0)}${pct ? '%' : ''}`, means[0] > 0 ? `${(means[k] / means[0]).toFixed(1)} ×` : '—']);
        const t = ECO.sheetTable(650, 30, [{ label: 'Species planted', w: 90, align: 'middle' }, { label: 'Plots', w: 60, align: 'middle' }, { label: 'Average biomass', w: 95, align: 'middle' }, { label: `Times ${lo}-species`, w: 85, align: 'middle' }], rows, { size: 13.5, zebra: true });
        out += t.svg;
        // the verdict is worked out from the averages shown
        const best = means.indexOf(Math.max(...means)), rising = means.every((m, k) => !k || m >= means[k - 1]);
        const verdict = nL < 2 ? 'Add plots with a different number of species to compare.'
          : best === nL - 1 && rising ? 'More species, more biomass: the most diverse plots were the most productive.'
          : best === nL - 1 ? 'The most diverse plots were the most productive, but biomass did not rise at every step.'
          : `In these data the most productive plots had ${fmt(levels[best], 2)} species, not the most species.`;
        out += ECO.textBlock(650, 30 + t.h + 26, verdict, 330, { size: 14.5, weight: 700 }).svg;
      }
      hgt = ax.y + ax.h + (s.pmean ? 90 : 64);
      out += T(500, hgt + 6, own ? 'Data entered by the user.' : 'Randomly generated plots; averages match the Cedar Creek experiment (Tilman et al. 2001).', { size: 13, anchor: 'middle', italic: true, fill: P.muted });
      return { w: 1000, h: hgt + 20, body: out };
    }
    const Y = Math.max(6, Math.min(14, +s.years || 10)), d = divYears(s.sseed, Y);
    const pops = s.pops ? d.order.slice(0, 3).map((i) => d.sp[i]) : [];
    const ymax = ECO.niceMax(Math.max(...d.mixT, ...d.mono) * 1.08);
    const ax = ECO.axes({ x: 100, y: 30, w: 840, h: s.pops ? 260 : 330, xmin: 0.5, xmax: Y + 0.5, xticks: Array.from({ length: Y }, (_, i) => i + 1), ymin: 0, ymax, xlabel: 'Year', ylabel: 'Biomass (% of 1-species average)', ylabelOff: 62 });
    out += ax.svg;
    const pts = (a, A) => a.map((v, t) => [A.sx(t + 1), A.sy(v)]);
    out += ECO.series(pts(d.mixT, ax), 1) + pts(d.mixT, ax).map((p) => ECO.dot(p[0], p[1], 1)).join('');
    out += ECO.series(pts(d.mono, ax), 0) + pts(d.mono, ax).map((p) => ECO.dot(p[0], p[1], 0)).join('');
    out += ECO.legend(ax.x + 10, ax.y + ax.h + 66, [{ label: '16-species plot (whole community)', i: 1 }, { label: '1-species plot', i: 0 }]).svg;
    hgt = ax.y + ax.h + 86;
    const stab = (a) => meanOf(a) / sdOf(a);
    if (s.pops) {
      const pmax = ECO.niceMax(Math.max(...pops.flat()) * 1.1);
      out += T(30, hgt + 14, 'Three of the 16 species inside the 16-species plot', { size: 16, weight: 800, head: true });
      const bx = ECO.axes({ x: 100, y: hgt + 36, w: 840, h: 170, xmin: 0.5, xmax: Y + 0.5, xticks: Array.from({ length: Y }, (_, i) => i + 1), ymin: 0, ymax: pmax, yn: 4, xlabel: 'Year', ylabel: 'Biomass', ylabelOff: 62 });
      out += bx.svg;
      pops.forEach((a, k) => { out += ECO.series(pts(a, bx), k + 2, { w: 2.5 }) + pts(a, bx).map((p) => ECO.dot(p[0], p[1], k + 2, { r: 3.5 })).join(''); });
      out += ECO.legend(bx.x + 10, bx.y + bx.h + 66, pops.map((_, k) => ({ label: `Species ${String.fromCharCode(65 + k)}`, i: k + 2 }))).svg;
      hgt = bx.y + bx.h + 86;
    }
    if (s.stable) {
      const rows = [['1-species plot', fmt(meanOf(d.mono), 0), fmt(sdOf(d.mono), 0), stab(d.mono).toFixed(1)], ['16-species plot (whole community)', fmt(meanOf(d.mixT), 0), fmt(sdOf(d.mixT), 0), stab(d.mixT).toFixed(1)]];
      pops.forEach((a, k) => rows.push([`Species ${String.fromCharCode(65 + k)} inside the 16-species plot`, fmt(meanOf(a), 0), fmt(sdOf(a), 0), stab(a).toFixed(1)]));
      const t = ECO.sheetTable(30, hgt + 4, [{ label: 'Plot or population', w: 380 }, { label: 'Average biomass', w: 170, align: 'middle' }, { label: 'Standard deviation', w: 170, align: 'middle' }, { label: 'Stability (average ÷ SD)', w: 220, align: 'middle' }], rows, { size: 14, zebra: true });
      out += t.svg; hgt += t.h + 14;
      const st16 = stab(d.mixT), st1 = stab(d.mono), lessThan = pops.filter((a) => stab(a) < st16).length;
      const popLine = !pops.length ? '' : lessThan === pops.length ? ' Each species shown is less stable than the community as a whole.' : ` ${lessThan} of the ${pops.length} species shown ${lessThan === 1 ? 'is' : 'are'} less stable than the community as a whole.`;
      const vb = ECO.textBlock(30, hgt + 14, `The 16-species community is ${fmt(Math.abs(st16 / st1 - 1) * 100, 0)}% ${st16 >= st1 ? 'more' : 'less'} stable than the 1-species plot.${popLine}`, 940, { size: 14.5, weight: 700 });
      out += vb.svg; hgt += vb.h + 12;
    }
    out += T(500, hgt + 14, 'Randomly generated years; matched to the Cedar Creek experiment (Tilman et al. 2006). A higher stability value means steadier biomass.', { size: 13, anchor: 'middle', italic: true, fill: P.muted });
    return { w: 1000, h: hgt + 28, body: out };
  }
  ECO.register({
    tab: 'community', id: 'diversity', name: 'Species diversity',
    intro: 'Compare two communities by species richness, relative abundance and the Shannon diversity index (H), or see how plant diversity affects productivity, stability and the populations inside a community.',
    src: SRC('Concept 54.2, Figure 54.12 (Which forest is more diverse?; H = −(p<sub>A</sub> ln p<sub>A</sub> + p<sub>B</sub> ln p<sub>B</sub> + …)) and Figure 54.15 (Cedar Creek). Diversity effects: random data matched to Tilman et al. 2001, <i>Science</i> 294: 843–845 and Tilman, Reich and Knops 2006, <i>Nature</i> 441: 629–632; the 2- and 4-species averages and the plot-to-plot spread are sample values'),
    defaults: () => ({ _v: 1, title: 'Which community is more diverse?', names: ['Community 1', 'Community 2'], rows: [{ sp: 'A', a: 25, b: 80 }, { sp: 'B', a: 25, b: 5 }, { sp: 'C', a: 25, b: 5 }, { sp: 'D', a: 25, b: 10 }], work: 'b', simp: false, chart: 'bars', view: 'shannon', pseed: 54015, pdata: 'random', prows: [], pylab: DIV_YLAB, pmean: true, ptable: true, sseed: 2006, years: 10, pops: true, stable: true }),
    ui(el, ctx) {
      const s = ctx.state, u = ECO.ui;
      const vw = u.section(el, 'View');
      u.select(vw, '', s.view, [['shannon', 'Measure diversity (Shannon index)'], ['productivity', 'Diversity and productivity'], ['stability', 'Diversity, stability and populations']], (v) => { if (s.title === divTitles[s.view]) s.title = divTitles[v]; s.view = v; ctx.rebuild(); });
      if (s.view !== 'shannon') return divUI(el, ctx);
      const a = u.section(el, 'Counts of individuals');
      const r = u.row(a);
      u.text(r, 'First community', s.names[0], (v) => { s.names[0] = v; ctx.redraw(); });
      u.text(r, 'Second community', s.names[1], (v) => { s.names[1] = v; ctx.redraw(); });
      u.button(a, 'Random data', () => { s.rows = randomCommunities(); ctx.rebuild(); ctx.toast('New random counts. Every value on the sheet is calculated from them.'); }, 'pri');
      u.grid(a, [{ key: 'sp', label: 'Species' }, { key: 'a', label: 'First', type: 'num' }, { key: 'b', label: 'Second', type: 'num' }], s.rows, () => ctx.redraw(), { blankRow: () => ({ sp: String.fromCharCode(65 + s.rows.length), a: 0, b: 0 }), addLabel: '+ Add species' });
      const b = u.section(el, 'Show');
      u.seg(b, 'Chart', s.chart, [['bars', 'Bars per species'], ['stack', 'Stacked 100%']], (v) => { s.chart = v; ctx.redraw(); });
      u.select(b, 'Worked Shannon calculation for', s.work, [['none', 'None'], ['a', 'First community'], ['b', 'Second community']], (v) => { s.work = v; ctx.redraw(); });
      u.check(b, 'Also show Simpson’s index of diversity (1 − D)', s.simp, (v) => { s.simp = v; ctx.redraw(); });
      u.note(b, 'Simpson’s index is not in Campbell; it is offered because many syllabuses use it. D = Σn(n − 1) / N(N − 1).');
    },
    draw(ctx) {
      const s = ctx.state, P = ECO.pal();
      if (s.view && s.view !== 'shannon') return divDraw(ctx);
      const A = s.rows.map((r) => Math.max(0, +r.a || 0)), B = s.rows.map((r) => Math.max(0, +r.b || 0));
      const NA = A.reduce((x, y) => x + y, 0), NB = B.reduce((x, y) => x + y, 0);
      let out = '';
      if (s.chart === 'bars') {
        const ax = ECO.axes({ x: 90, y: 20, w: 560, h: 300, xmin: 0, xmax: s.rows.length, ymin: 0, ymax: 100, ystep: 20, xticks: [], xlabel: 'Species', ylabel: 'Relative abundance (%)', ylabelOff: 54, yfmt: (v) => v });
        out += ax.svg;
        const gw = ax.w / s.rows.length, bw = Math.min(46, gw * 0.36);
        s.rows.forEach((r, i) => {
          const pa = NA ? (A[i] / NA) * 100 : 0, pb = NB ? (B[i] / NB) * 100 : 0, cx = ax.x + gw * (i + 0.5);
          out += `<rect x="${cx - bw - 2}" y="${ax.sy(pa)}" width="${bw}" height="${ax.sy(0) - ax.sy(pa)}" fill="${P.seriesFill[0]}" stroke="${P.ink}" stroke-width="1.6"/>`;
          out += `<rect x="${cx + 2}" y="${ax.sy(pb)}" width="${bw}" height="${ax.sy(0) - ax.sy(pb)}" fill="${P.seriesFill[1]}" stroke="${P.ink}" stroke-width="1.6"/>`;
          out += T(cx - bw / 2 - 2, ax.sy(pa) - 6, fmt(pa, 1), { size: 12.5, anchor: 'middle' }) + T(cx + bw / 2 + 2, ax.sy(pb) - 6, fmt(pb, 1), { size: 12.5, anchor: 'middle' });
          out += T(cx, ax.y + ax.h + 22, r.sp, { size: 15, weight: 700, anchor: 'middle' });
        });
        out += ECO.legend(ax.x, ax.y + ax.h + 86, [{ label: s.names[0], swatch: P.seriesFill[0] }, { label: s.names[1], swatch: P.seriesFill[1] }]).svg;
      } else {
        const fills = P.ex ? ['#ffffff', '#d0d0d0', '#8a8a8a', '#f0f0f0', '#b0b0b0', '#5a5a5a'] : [P.COL.mint, P.COL.lav, P.COL.peach, P.COL.butter, P.COL.rose, P.COL.sky];
        [[A, NA, s.names[0]], [B, NB, s.names[1]]].forEach(([C, N, name], k) => {
          const y = 40 + k * 130; let x = 150;
          out += ECO.textBlock(140, y + 28, name, 120, { size: 16, weight: 700, anchor: 'end' }).svg;
          C.forEach((c, i) => { const w = N ? (c / N) * 490 : 0; if (w <= 0) return; out += `<rect x="${x}" y="${y}" width="${w}" height="60" fill="${fills[i % fills.length]}" stroke="${P.ink}" stroke-width="1.6"/>`; if (w > 56) out += T(x + w / 2, y + 36, `${ECO.plain(s.rows[i].sp)}: ${fmt((c / N) * 100, 1)}%`, { size: 13.5, anchor: 'middle', weight: 600 }); else if (w > 18) out += T(x + w / 2, y + 36, s.rows[i].sp, { size: 13.5, anchor: 'middle', weight: 600 }); x += w; });
        });
        out += T(150, 330, 'Each bar shows 100% of the individuals in one community.', { size: 13.5, fill: P.muted });
      }
      const rows = [['Number of individuals (N)', fmt(NA, 0), fmt(NB, 0)], ['Species richness', String(A.filter((c) => c > 0).length), String(B.filter((c) => c > 0).length)], ['Shannon index (H)', shannon(A).toFixed(2), shannon(B).toFixed(2)]];
      if (s.simp) rows.push(['Simpson’s index (1 − D)', simpson(A).toFixed(2), simpson(B).toFixed(2)]);
      const t = ECO.sheetTable(670, 20, [{ label: 'Measure', w: 130 }, { label: s.names[0], w: 95, align: 'middle' }, { label: s.names[1], w: 95, align: 'middle' }], rows, { size: 13.5, zebra: true });
      out += t.svg;
      const ha = shannon(A), hb = shannon(B);
      const verdict = Math.abs(ha - hb) < 0.005 ? 'The two communities are equally diverse by H.' : `${ECO.plain(ha > hb ? s.names[0] : s.names[1])} is more diverse (higher H).`;
      out += ECO.textBlock(670, 44 + t.h, verdict, 300, { size: 15, weight: 700 }).svg;
      let hgt = s.chart === 'stack' ? 400 : 462;
      if (s.work !== 'none') {
        const C = s.work === 'a' ? A : B, N = s.work === 'a' ? NA : NB, name = s.work === 'a' ? s.names[0] : s.names[1];
        const wr = s.rows.map((r, i) => { const p = N ? C[i] / N : 0; return [r.sp, fmt(C[i], 0), p ? p.toFixed(3) : '0', p ? Math.log(p).toFixed(3).replace('-', '−') : '—', p ? (p * Math.log(p)).toFixed(4).replace('-', '−') : '0']; });
        out += T(30, hgt, `Worked calculation for ${ECO.plain(name)}`, { size: 17, weight: 800, head: true });
        const t2 = ECO.sheetTable(30, hgt + 14, [{ label: 'Species', w: 130, align: 'middle' }, { label: 'Number', w: 130, align: 'middle' }, { label: 'p (relative abundance)', w: 200, align: 'middle' }, { label: 'ln p', w: 150, align: 'middle' }, { label: 'p ln p', w: 150, align: 'middle' }], wr, { size: 13.5, zebra: true });
        out += t2.svg;
        const sum = C.reduce((acc, c) => acc + (N && c ? (c / N) * Math.log(c / N) : 0), 0);
        out += T(30, hgt + 14 + t2.h + 28, `H = −(sum of p ln p) = −(${sum.toFixed(4).replace('-', '−')}) = ${(-sum).toFixed(2)}`, { size: 16, weight: 700 });
        out += T(30, hgt + 14 + t2.h + 50, 'Values in the table are rounded; the sum is worked out from the unrounded values.', { size: 13, fill: P.muted, italic: true });
        hgt += t2.h + 80;
      }
      return { w: 1000, h: hgt, body: out };
    },
    csv(ctx) {
      const s = ctx.state;
      if (s.view === 'productivity') { const { levels, D } = divData(s); return ECO.csv([['Species planted', 'Plot', ECO.plain(s.pylab || DIV_YLAB)], ...D.flatMap((pl, k) => pl.map((v, i) => [levels[k], i + 1, v]))]); }
      if (s.view === 'stability') { const d = divYears(s.sseed, Math.max(6, Math.min(14, +s.years || 10))); const pops = d.order.slice(0, 3); return ECO.csv([['Year', '1-species plot', '16-species plot', ...pops.map((_, k) => `Species ${String.fromCharCode(65 + k)} (in 16-species plot)`)], ...d.mono.map((v, t) => [t + 1, v.toFixed(1), d.mixT[t].toFixed(1), ...pops.map((i) => d.sp[i][t].toFixed(1))])]); }
      return csvShannon(ctx);
    },
  });
  function csvShannon(ctx) { const s = ctx.state; const A = s.rows.map((r) => +r.a || 0), B = s.rows.map((r) => +r.b || 0), NA = A.reduce((x, y) => x + y, 0), NB = B.reduce((x, y) => x + y, 0); return ECO.csv([['Species', s.names[0] + ' count', s.names[0] + ' p', s.names[1] + ' count', s.names[1] + ' p'], ...s.rows.map((r, i) => [r.sp, A[i], NA ? (A[i] / NA).toFixed(4) : 0, B[i], NB ? (B[i] / NB).toFixed(4) : 0]), ['Shannon H', '', shannon(A).toFixed(3), '', shannon(B).toFixed(3)], ['Simpson 1-D', '', simpson(A).toFixed(3), '', simpson(B).toFixed(3)]]); }


  /* ======================= Biogeographic factors (Figures 54.29 and 54.30) ======================= */
  // Energy: log10(richness) = a + b(1 − e^(−E/k)) traced from Campbell Figure 54.29 (adapted from Currie 1991): about 10 species at 0 mm/yr,
  // 45 at 500, 100 at 1,000 and levelling off near 150 at 1,500–2,000 mm/yr. Scatter ±0.07 in log10, like the figure.
  // Area: S = cA^z. MacArthur and Wilson (1963), the source of Figure 54.30, give z ≈ 0.4 for Indonesian land and freshwater birds;
  // c ≈ 9 puts the line through Campbell's points (about 10 species on islands of ~5 mi², about 600 on islands of ~30,000 mi²).
  const ET = { a: 1, b: 1.25, k: 650, sd: 0.07 };
  function etData(seed, n) {
    const r = ECO.rng(seed);
    return Array.from({ length: n }, () => {
      const E = r() < 0.7 ? 200 + r() * 1300 : 40 + r() * 1910;
      const L = ET.a + ET.b * (1 - Math.exp(-E / ET.k)) + ET.sd * gauss(r);
      return [Math.round(E), Math.max(3, Math.round(Math.pow(10, L)))];
    });
  }
  // least-squares fit of log10 S = a + b(1 − e^(−E/k)), searching k
  function etFit(pts, xmax = 2000) {
    let best = null;
    for (let k = xmax / 10; k <= xmax; k += xmax / 200) {
      const X = pts.map(([E]) => 1 - Math.exp(-E / k)), Y = pts.map(([, S]) => Math.log10(S)), mx = meanOf(X), my = meanOf(Y);
      let sxy = 0, sxx = 0; X.forEach((x, i) => { sxy += (x - mx) * (Y[i] - my); sxx += (x - mx) * (x - mx); });
      const b = sxx ? sxy / sxx : 0, a = my - b * mx, sse = X.reduce((acc, x, i) => acc + Math.pow(Y[i] - a - b * x, 2), 0);
      if (!best || sse < best.sse) best = { a, b, k, sse };
    }
    return best;
  }
  function areaData(seed, n, z) {
    const r = ECO.rng(seed), c = 9 * Math.pow(10, 0.06 * gauss(r));
    const logs = Array.from({ length: n }, (_, i) => 0.6 + ((i + r()) / n) * 4.2); // islands spread from ~4 to ~60,000 mi²
    return logs.map((la) => { const A = Math.pow(10, la); return [A < 100 ? Math.round(A * 10) / 10 : Math.round(A), Math.max(1, Math.round(c * Math.pow(A, z) * Math.pow(10, 0.08 * gauss(r))))]; });
  }
  function areaFit(pts) {
    const X = pts.map(([A]) => Math.log10(A)), Y = pts.map(([, S]) => Math.log10(S)), mx = meanOf(X), my = meanOf(Y);
    let sxy = 0, sxx = 0, syy = 0; X.forEach((x, i) => { sxy += (x - mx) * (Y[i] - my); sxx += (x - mx) * (x - mx); syy += (Y[i] - my) * (Y[i] - my); });
    const z = sxy / sxx, lc = my - z * mx;
    return { z, c: Math.pow(10, lc), r2: (sxy * sxy) / (sxx * syy) };
  }
  const BIO_TITLES = { energy: 'Energy, water and species richness', area: 'Species richness and island area' };
  const BIO_X = { energy: 'Evapotranspiration index (mm/yr)', area: 'Area of island (square miles, log scale)' };
  // points to draw for a view: random (following the published pattern) or the user's own table
  function bioPts(s, view) {
    const e = view === 'energy';
    if (s[e ? 'edata' : 'adata'] !== 'own') return e ? etData(s.eseed, Math.max(10, +s.en || 250)) : areaData(s.aseed, Math.max(3, +s.an || 23), +s.z || 0.4);
    return (s[e ? 'erows' : 'arows'] || []).filter((r) => r.x !== '' && r.y !== '' && Number.isFinite(+r.x) && Number.isFinite(+r.y) && (e ? +r.x >= 0 : +r.x > 0) && +r.y > 0).map((r) => [+r.x, +r.y]);
  }
  const bioRows = (s, view) => bioPts(Object.assign({}, s, { edata: 'random', adata: 'random' }), view).map(([x, y]) => ({ x, y }));
  ECO.register({
    tab: 'community', id: 'biogeography', name: 'Biogeographic factors',
    intro: 'Make your own versions of Campbell’s two graphs of species richness: richness against evapotranspiration (energy and water), and the species–area curve for islands. Use random data that follow the published patterns, or enter your own.',
    src: SRC('Concept 54.4, Figure 54.29 (vertebrate species richness in North America and evapotranspiration, adapted from Currie 1991, <i>American Naturalist</i> 137: 27–49) and Figure 54.30 (bird species on the Sunda Islands, adapted from MacArthur and Wilson 1963, <i>Evolution</i> 17: 373–387, who give z ≈ 0.4 for these birds). Random points follow those patterns; with your own data, the axes and the line are worked out from your points'),
    defaults: () => ({ _v: 1, title: BIO_TITLES.energy, view: 'energy', eseed: 5429, en: 250, efit: true, eylab: 'Vertebrate species richness (log scale)', aseed: 5430, an: 23, z: 0.4, afit: true, aeq: true, aylab: 'Number of bird species (log scale)', label: true, edata: 'random', erows: [], exlab: BIO_X.energy, eylog: true, adata: 'random', arows: [], axlab: BIO_X.area }),
    ui(el, ctx) {
      const s = ctx.state, u = ECO.ui, e = s.view === 'energy', K = e ? 'e' : 'a';
      const v = u.section(el, 'Graph');
      u.seg(v, '', s.view, [['energy', 'Energy and water (Fig. 54.29)'], ['area', 'Island area (Fig. 54.30)']], (x) => { if (s.title === BIO_TITLES[s.view]) s.title = BIO_TITLES[x]; s.view = x; ctx.rebuild(); });
      const d = u.section(el, 'Data');
      u.seg(d, '', s[K + 'data'], [['random', 'Random (follows the research)'], ['own', 'My own data']], (x) => { s[K + 'data'] = x; if (x === 'own' && !(s[K + 'rows'] && s[K + 'rows'].length)) s[K + 'rows'] = bioRows(s, s.view); ctx.rebuild(); });
      const own = s[K + 'data'] === 'own';
      if (!own && e) {
        u.button(d, 'New random data', () => { s.eseed = Math.floor(Math.random() * 1e9); ctx.redraw(); }, 'pri');
        u.range(d, 'Number of places sampled', s.en, (x) => { s.en = x; ctx.redraw(); }, { min: 50, max: 400, step: 10 });
        u.note(d, 'Each dot is one area of North America. Richness rises steeply with evapotranspiration (warmth plus water) and then levels off, as in Campbell’s figure (Currie 1991).');
      } else if (!own) {
        u.button(d, 'New random islands', () => { s.aseed = Math.floor(Math.random() * 1e9); ctx.redraw(); }, 'pri');
        u.range(d, 'Number of islands', s.an, (x) => { s.an = x; ctx.redraw(); }, { min: 8, max: 40 });
        u.range(d, 'Steepness of the curve (z)', s.z, (x) => { s.z = x; ctx.redraw(); }, { min: 0.15, max: 0.5, step: 0.01, show: (x) => (+x).toFixed(2) });
        u.note(d, 'S = cA<sup>z</sup>: S is the number of species and A is the island’s area. MacArthur and Wilson (1963) found z ≈ 0.4 for the birds of Indonesia (the islands in Campbell’s figure). Different groups and places give different z values, which is why species–area curves differ in steepness.');
      }
      if (!own) u.note(d, 'Choose <b>My own data</b> to type or paste your own points.');
      else {
        u.note(d, e ? 'One row per place: its evapotranspiration and its number of species. Rows with a blank, or with 0 species, are left off the graph (a log scale cannot show 0).' : 'One row per island: its area and its number of species. Both must be more than 0, because both axes use a log scale.');
        const tb = u.row(d);
        u.button(tb, 'Copy the random data into my table', () => { s[K + 'rows'] = bioRows(s, s.view); ctx.rebuild(); ctx.toast('Your table now holds the random points. Edit any of them.'); }, 'small');
        u.button(tb, 'Empty my table', () => { s[K + 'rows'] = [{ x: '', y: '' }]; ctx.rebuild(); }, 'small');
        u.grid(d, [{ key: 'x', label: e ? 'Evapotranspiration' : 'Area', type: 'num' }, { key: 'y', label: 'Number of species', type: 'num' }], s[K + 'rows'], () => ctx.redraw(), { tall: true, blankRow: () => ({ x: '', y: '' }), addLabel: e ? '+ Add place' : '+ Add island' });
        u.paste(d, `Or paste two columns from a spreadsheet: ${e ? 'evapotranspiration' : 'area'}, then number of species`, ['num', 'num'], (rows) => { if (!rows.length) return ctx.toast('No rows with two numbers were found.'); s[K + 'rows'] = rows.map(([x, y]) => ({ x, y })); ctx.rebuild(); ctx.toast(`${rows.length} rows pasted.`); });
        u.text(d, 'Label for the x-axis', s[K + 'xlab'], (x) => { s[K + 'xlab'] = x; ctx.redraw(); });
      }
      u.text(d, 'Label for the y-axis', s[K + 'ylab'], (x) => { s[K + 'ylab'] = x; ctx.redraw(); });
      const sh = u.section(el, 'Show');
      if (e) {
        u.check(sh, 'Trend line fitted to the dots', s.efit, (x) => { s.efit = x; ctx.redraw(); });
        if (own) u.check(sh, 'Log scale on the y-axis (as in Campbell)', s.eylog, (x) => { s.eylog = x; const lab = String(s.eylab || '').replace(/ \(log scale\)$/, ''); s.eylab = x ? lab + ' (log scale)' : lab; ctx.rebuild(); });
      } else {
        u.check(sh, 'Best-fit line', s.afit, (x) => { s.afit = x; ctx.redraw(); });
        u.check(sh, 'Equation of the line', s.aeq, (x) => { s.aeq = x; ctx.redraw(); });
      }
      u.check(sh, own ? 'Note under the graph that the data are my own' : 'Note that the data are randomly generated', s.label, (x) => { s.label = x; ctx.redraw(); });
    },
    draw(ctx) {
      const s = ctx.state, P = ECO.pal(), e = s.view === 'energy', own = s[e ? 'edata' : 'adata'] === 'own';
      let out = '';
      const dotFill = P.ex ? '#111' : P.COL.ink;
      const pts = bioPts(s, s.view);
      const empty = (msg) => { out += `<rect x="110" y="30" width="820" height="200" rx="16" fill="none" stroke="${P.ink}" stroke-width="1.5" stroke-dasharray="6 6"/>` + T(520, 136, msg, { size: 16, anchor: 'middle', fill: P.muted }); return { w: 1000, h: 260, body: out }; };
      if (own && pts.length < 1) return empty(e ? 'Add places (evapotranspiration and number of species) to draw the graph.' : 'Add islands (area and number of species, both above 0) to draw the graph.');
      if (e) {
        const ylog = !own || s.eylog, Ys = pts.map((p) => p[1]), Xs = pts.map((p) => p[0]);
        const lr = own ? ECO.logRange(Math.min(...Ys) * 0.9, Math.max(...Ys) * 1.1) : { min: 5, max: 300, ticks: [10, 50, 100, 200] };
        const xmax = own ? ECO.niceMax(Math.max(...Xs, 1) * 1.02) : 2000;
        const ax = ECO.axes({ x: 110, y: 30, w: 820, h: 400, xmin: 0, xmax, xstep: own ? undefined : 500, ymin: ylog ? lr.min : 0, ymax: ylog ? lr.max : ECO.niceMax(Math.max(...Ys) * 1.05), ylog, yticks: ylog ? lr.ticks : undefined, xlabel: own ? s.exlab : BIO_X.energy, ylabel: s.eylab, ylabelOff: 64 });
        out += ax.svg;
        pts.forEach(([E, S]) => { out += `<circle cx="${ax.sx(E).toFixed(1)}" cy="${ax.sy(S).toFixed(1)}" r="${pts.length > 60 ? 3.6 : 5}" fill="${dotFill}" opacity="${pts.length > 60 ? 0.8 : 0.95}"${pts.length > 60 ? '' : ' stroke="#fff" stroke-width="1"'}/>`; });
        if (s.efit && pts.length >= 3) { const f = etFit(pts, xmax), line = []; for (let E = 0; E <= xmax; E += xmax / 100) line.push([ax.sx(E), ax.sy(Math.pow(10, f.a + f.b * (1 - Math.exp(-E / f.k))))]); out += `<clipPath id="etclip"><rect x="${ax.x}" y="${ax.y}" width="${ax.w}" height="${ax.h}"/></clipPath><g clip-path="url(#etclip)">${ECO.series(line, 2, { color: P.ex ? '#111' : P.COL.roseD, w: 3.5 })}</g>`; }
        let h = ax.y + ax.h + 62;
        if (s.label) { out += T(520, h + 4, own ? 'Data entered by the user.' : 'Randomly generated data following the pattern in Campbell Figure 54.29 (Currie 1991).', { size: 13, anchor: 'middle', italic: true, fill: P.muted }); h += 18; }
        return { w: 1000, h: h + 6, body: out };
      }
      const f = pts.length >= 2 ? areaFit(pts) : null;
      const Xs = pts.map((p) => p[0]), Ys = pts.map((p) => p[1]);
      const xr = own ? { min: Math.pow(10, Math.floor(Math.log10(Math.min(...Xs)))), max: Math.pow(10, Math.ceil(Math.log10(Math.max(...Xs)) + 1e-9)) } : { min: 1, max: 100000 };
      if (xr.max <= xr.min) xr.max = xr.min * 10;
      const yr = own ? { min: Math.pow(10, Math.floor(Math.log10(Math.min(...Ys)))), max: Math.pow(10, Math.ceil(Math.log10(Math.max(...Ys)) + 1e-9)) } : { min: 1, max: 1000 };
      if (yr.max <= yr.min) yr.max = yr.min * 10;
      const ax = ECO.axes({ x: 110, y: 30, w: 820, h: 400, xmin: xr.min, xmax: xr.max, xlog: true, xfmt: (v) => fmt(v, 4), ymin: yr.min, ymax: yr.max, ylog: true, yfmt: (v) => fmt(v, 4), xlabel: own ? s.axlab : BIO_X.area, ylabel: s.aylab, ylabelOff: 64 });
      out += ax.svg;
      const okFit = f && Number.isFinite(f.z) && Number.isFinite(f.c);
      if (s.afit && okFit) { // the fitted line, clipped to the plotting area
        let A0 = xr.min, A1 = xr.max;
        if (f.z > 0) { A0 = Math.max(A0, Math.pow(yr.min / f.c, 1 / f.z)); A1 = Math.min(A1, Math.pow(yr.max / f.c, 1 / f.z)); }
        else if (f.z < 0) { A0 = Math.max(A0, Math.pow(yr.max / f.c, 1 / f.z)); A1 = Math.min(A1, Math.pow(yr.min / f.c, 1 / f.z)); }
        if (A1 > A0) out += ECO.line(ax.sx(A0), ax.sy(f.c * Math.pow(A0, f.z)), ax.sx(A1), ax.sy(f.c * Math.pow(A1, f.z)), { color: P.ex ? '#111' : P.COL.peachD, w: 3.5 });
      }
      pts.forEach(([A, S]) => { out += `<circle cx="${ax.sx(A).toFixed(1)}" cy="${ax.sy(S).toFixed(1)}" r="5" fill="${dotFill}" stroke="#fff" stroke-width="1"/>`; });
      if (s.aeq && okFit) {
        const k = ECO.textScale, cs = f.c < 10 ? f.c.toFixed(2) : f.c.toFixed(1), l2 = `slope (z) = ${f.z.toFixed(2)} · r² = ${Number.isFinite(f.r2) ? f.r2.toFixed(2) : '—'}`;
        const bw = Math.max(ECO.measure('S = ' + cs + 'A', 16, 700) + ECO.measure(f.z.toFixed(2), 11.5, 700), ECO.measure(l2, 14)) + 34;
        out += `<rect x="${ax.x + 20}" y="${ax.y + 10}" width="${bw}" height="${60 * k}" rx="10" fill="#fff" stroke="${P.ink}" stroke-width="1.5"/>`;
        out += T(ax.x + 36, ax.y + 10 + 26 * k, `S = ${cs}A`, { size: 16, weight: 700 });
        out += `<text x="${ax.x + 36 + ECO.measure('S = ' + cs + 'A', 16, 700)}" y="${ax.y + 10 + 18 * k}" font-size="${11.5 * k}" font-weight="700" fill="${P.text}">${f.z.toFixed(2)}</text>`;
        out += T(ax.x + 36, ax.y + 10 + 48 * k, l2, { size: 14, fill: P.muted });
      }
      let h = ax.y + ax.h + 62;
      if (s.label) { out += T(520, h + 4, own ? 'Data entered by the user.' : 'Randomly generated islands following the pattern in Campbell Figure 54.30 (MacArthur and Wilson 1963).', { size: 13, anchor: 'middle', italic: true, fill: P.muted }); h += 18; }
      return { w: 1000, h: h + 6, body: out };
    },
    csv(ctx) {
      const s = ctx.state, e = s.view === 'energy', pts = bioPts(s, s.view);
      if (e) return ECO.csv([[ECO.plain(s.edata === 'own' ? s.exlab : BIO_X.energy), ECO.plain(s.eylab).replace(/ \(log scale\)/, '')], ...pts]);
      return ECO.csv([['Island', s.adata === 'own' ? ECO.plain(s.axlab).replace(/,? ?\(?log scale\)?/, '') : 'Area (square miles)', ECO.plain(s.aylab).replace(/ \(log scale\)/, '')], ...pts.map(([A, S], i) => [i + 1, A, S])]);
    },
  });

  /* ======================= 4. Resistance & resilience ======================= */
  // Response curve: function falls by `drop` % over FALL years (one growing season), then recovers;
  // 95 % of the lost function is back exactly `rec` years after the lowest point.
  const FALL = 0.5, K95 = Math.pow(Math.log(20) / 1.2, 1 / 1.6);
  const respAt = (c, dt) => (dt <= 0 ? 100 : dt < FALL ? 100 - (c.drop * dt) / FALL : 100 - c.drop * Math.exp(-1.2 * Math.pow((dt - FALL) / (Math.max(0.25, c.rec) / K95), 1.6)));
  // Research presets. Drops: Isbell et al. 2015 (46 grassland experiments): low-diversity communities changed by about 50 % during
  // climate events, high-diversity ones by about 25 %. Recovery: Tilman & Downing 1994 and Campbell (diverse communities recover more fully);
  // Isbell et al. 2015 (productivity had usually recovered within a year whatever the diversity).
  const RR_PRESETS = {
    campbell: { name: 'Campbell; Tilman and Downing (1994)', a: { drop: 25, rec: 1 }, b: { drop: 50, rec: 3 }, note: 'The higher-diversity community changes less and also recovers sooner. Drops of 25% and 50% are the average changes Isbell et al. (2015) found in high- and low-diversity grassland plots; the recovery times are sample values.' },
    isbell: { name: 'Isbell et al. (2015)', a: { drop: 25, rec: 1 }, b: { drop: 50, rec: 1 }, note: 'Across 46 grassland experiments, high-diversity plots changed by about 25% and low-diversity plots by about 50% during a climate event, but both had usually recovered within a year: diversity raised resistance, not resilience.' },
  };
  const dur = (v, unit) => `${fmt(v, 1)} ${+v === 1 && /s$/.test(unit) ? unit.slice(0, -1) : unit}`; // 1 year, 2 years
  const rrMatch = (s) => Object.keys(RR_PRESETS).find((k) => { const q = RR_PRESETS[k]; return +s.a.drop === q.a.drop && +s.a.rec === q.a.rec && +s.b.drop === q.b.drop && +s.b.rec === q.b.rec; }) || 'custom';
  ECO.register({
    tab: 'community', id: 'stability', name: 'Resistance and resilience',
    intro: 'Show how a community responds to a disturbance such as a drought: how far its productivity drops (resistance) and how quickly it recovers (resilience). Draw one community or compare two.',
    src: SRC('Concept 54.2 (higher-diversity communities are better able to withstand and recover from stresses such as drought). The 25% and 50% drops match Isbell et al. 2015, <i>Nature</i> 526: 574–577 (46 grassland experiments); Tilman and Downing 1994, <i>Nature</i> 367: 363–365 found diverse plots also recovered more fully, while Isbell et al. found recovery within about a year at any diversity. Recovery times are sample values. The terms resistance and resilience are not defined in Campbell'),
    defaults: () => ({ _v: 3, title: 'Resistance and resilience after a drought', lines: 'two', one: 'a', a: { n: 'Higher-diversity community', drop: 25, rec: 1 }, b: { n: 'Lower-diversity community', drop: 50, rec: 3 }, t0: 2, unit: 'years', dist: 'Drought', ylab: 'Productivity (% of normal)', terms: true, mark: 'b', table: true, basisLine: false }),
    ui(el, ctx) {
      const s = ctx.state, u = ECO.ui;
      const v = u.section(el, 'Lines');
      u.seg(v, 'Number of lines', s.lines, [['one', 'One line'], ['two', 'Two lines (compare)']], (x) => { s.lines = x; ctx.rebuild(); });
      if (s.lines === 'one') u.seg(v, 'Community to show', s.one, [['a', s.a.n], ['b', s.b.n]], (x) => { s.one = x; ctx.rebuild(); });
      if (s.lines === 'two') {
        const pr = u.section(el, 'Based on research');
        const cur = rrMatch(s);
        u.select(pr, 'Values from', cur, [...Object.entries(RR_PRESETS).map(([k, q]) => [k, q.name]), ['custom', 'My own values']], (x) => { if (RR_PRESETS[x]) { Object.assign(s.a, RR_PRESETS[x].a); Object.assign(s.b, RR_PRESETS[x].b); } ctx.rebuild(); });
        u.note(pr, cur === 'custom' ? 'You have changed the values, so they no longer match a study.' : RR_PRESETS[cur].note);
      }
      const keys = s.lines === 'one' ? [[s.one, 'Community']] : [['a', 'First community'], ['b', 'Second community']];
      keys.forEach(([k, lab]) => {
        const c = u.section(el, lab);
        u.text(c, 'Name', s[k].n, (x) => { s[k].n = x; ctx.redraw(); });
        u.range(c, 'Drop in productivity (smaller drop = more resistant)', s[k].drop, (x) => { s[k].drop = x; ctx.redraw(); }, { min: 0, max: 90, show: (x) => x + '%' });
        u.range(c, 'Time to recover 95% of the loss (shorter = more resilient)', s[k].rec, (x) => { s[k].rec = x; ctx.redraw(); }, { min: 0.5, max: 10, step: 0.5, show: (x) => dur(x, s.unit) });
      });
      const g = u.section(el, 'Graph');
      const r = u.row(g);
      u.text(r, 'Disturbance', s.dist, (x) => { s.dist = x; ctx.redraw(); });
      u.text(r, 'Time unit', s.unit, (x) => { s.unit = x; ctx.rebuild(); });
      u.range(g, 'Time of the disturbance', s.t0, (x) => { s.t0 = x; ctx.redraw(); }, { min: 1, max: 5, show: (x) => dur(x, s.unit) });
      u.text(g, 'Label for the y-axis', s.ylab, (x) => { s.ylab = x; ctx.redraw(); });
      const t = u.section(el, 'Show');
      u.check(t, 'Mark resistance and resilience on the graph', s.terms, (x) => { s.terms = x; ctx.rebuild(); });
      if (s.terms && s.lines === 'two') u.seg(t, 'Mark them for', s.mark, [['a', 'First community'], ['b', 'Second community'], ['both', 'Both']], (x) => { s.mark = x; ctx.redraw(); });
      u.check(t, s.lines === 'two' ? 'Table comparing the two communities' : 'Table of the values', s.table, (x) => { s.table = x; ctx.redraw(); });
      u.check(t, 'Research note under the graph', s.basisLine, (x) => { s.basisLine = x; ctx.redraw(); });
    },
    draw(ctx) {
      const s = ctx.state, P = ECO.pal();
      const show = s.lines === 'one' ? [[s[s.one], s.one === 'a' ? 0 : 1]] : [[s.a, 0], [s.b, 1]];
      let out = '';
      const t0 = Math.max(0.5, +s.t0 || 2), xmax = Math.ceil(t0 + FALL + Math.max(...show.map(([c]) => +c.rec)) + 1.5);
      const ax = ECO.axes({ x: 100, y: 34, w: 840, h: 340, xmin: 0, xmax, xstep: xmax > 12 ? 2 : 1, ymin: 0, ymax: 110, ystep: 20, yfmt: (v) => (v <= 100 ? v + '%' : ''), xlabel: `Time (${s.unit})`, ylabel: s.ylab, ylabelOff: 64, grid: false });
      out += ax.svg;
      out += ECO.line(ax.sx(0), ax.sy(100), ax.sx(xmax), ax.sy(100), { color: P.grid, w: 1.5, dash: '6 5' });
      const curve = (c) => { const pts = []; for (let t = 0; t <= xmax + 1e-9; t += 0.02) pts.push([ax.sx(t), ax.sy(respAt(c, t - t0))]); return pts; };
      show.forEach(([c, i]) => { out += ECO.series(curve(c), i); });
      out += ECO.arrow(ax.sx(t0), ax.y - 8, ax.sx(t0), ax.y + 22, { w: 2.5 }) + T(ax.sx(t0), ax.y - 14, s.dist, { size: 15, weight: 700, anchor: 'middle' });
      if (s.terms) {
        const which = s.lines === 'one' ? show : s.mark === 'both' ? show : show.filter(([, i]) => (s.mark === 'a' ? i === 0 : i === 1));
        which.forEach(([c, i], k) => {
          const col = which.length > 1 ? P.series[i] : P.ink, yb = ax.sy(100 - c.drop), xl = ax.sx(t0) - 16 - k * 16;
          if (c.drop > 3) {
            out += `<path d="M${xl},${ax.sy(100)} V${yb}" stroke="${col}" stroke-width="2" fill="none" marker-start="url(#${ECO.marker(col)})" marker-end="url(#${ECO.marker(col)})"/>`;
            if (k === which.length - 1) { const big = Math.max(...which.map(([q]) => +q.drop)); out += T(xl - 10, (ax.sy(100) + ax.sy(100 - big)) / 2 + 5, 'Resistance', { size: 14.5, weight: 700, anchor: 'end', halo: '#fff' }); }
          }
          const x1 = ax.sx(t0 + FALL), x2 = ax.sx(t0 + FALL + +c.rec), yr = yb + 22 + k * 30;
          out += ECO.line(x1, yb, x1, yr + 6, { color: col, w: 1.2, dash: '3 3' }) + ECO.line(x2, ax.sy(respAt(c, FALL + +c.rec)), x2, yr + 6, { color: col, w: 1.2, dash: '3 3' });
          out += `<path d="M${x1},${yr} H${x2}" stroke="${col}" stroke-width="2" fill="none" marker-start="url(#${ECO.marker(col)})" marker-end="url(#${ECO.marker(col)})"/>`;
          const lab = `Resilience: ${dur(+c.rec, s.unit)} to recover`, lw = ECO.measure(lab, 14, 700), mid = Math.max(ax.x + lw / 2 + 4, Math.min((x1 + x2) / 2, ax.x + ax.w - lw / 2));
          out += T(Math.max(mid, x1 + lw / 2 - 30), yr + 20, lab, { size: 14, weight: 700, anchor: 'middle', halo: '#fff', fill: which.length > 1 ? P.series[i] : P.text });
        });
      }
      out += ECO.legend(ax.x + 10, ax.y + ax.h + 66, show.map(([c, i]) => ({ label: c.n, i }))).svg;
      let hgt = ax.y + ax.h + 84;
      if (s.table) {
        const res = (x, y) => (x === y ? 'Equal' : x < y ? 'More' : 'Less');
        let tb;
        if (show.length === 2) {
          const rows = [[s.a.n, s.a.drop + '%', dur(+s.a.rec, s.unit), res(+s.a.drop, +s.b.drop), res(+s.a.rec, +s.b.rec)], [s.b.n, s.b.drop + '%', dur(+s.b.rec, s.unit), res(+s.b.drop, +s.a.drop), res(+s.b.rec, +s.a.rec)]];
          tb = ECO.sheetTable(30, hgt + 6, [{ label: 'Community', w: 260 }, { label: 'Drop in productivity', w: 170, align: 'middle' }, { label: 'Time to recover 95%', w: 180, align: 'middle' }, { label: 'Resistance', w: 165, align: 'middle' }, { label: 'Resilience', w: 165, align: 'middle' }], rows, { size: 14, zebra: true });
        } else {
          const c = show[0][0];
          tb = ECO.sheetTable(30, hgt + 6, [{ label: 'Community', w: 420 }, { label: 'Drop in productivity (resistance)', w: 260, align: 'middle' }, { label: 'Time to recover 95% (resilience)', w: 260, align: 'middle' }], [[c.n, c.drop + '%', dur(+c.rec, s.unit)]], { size: 14, zebra: true });
        }
        out += tb.svg; hgt += tb.h + 16;
      }
      const tb2 = ECO.textBlock(30, hgt + 14, 'Resistance: how little a community changes when it is disturbed (a smaller drop means more resistant). Resilience: how quickly it returns to its earlier state (a shorter recovery means more resilient).', 940, { size: 14, fill: P.muted });
      out += tb2.svg; hgt += tb2.h + 22;
      if (s.basisLine) {
        const k = s.lines === 'two' ? rrMatch(s) : 'one';
        const txt = k === 'campbell' ? 'Drops follow Isbell et al. (2015); faster recovery of the diverse community follows Campbell and Tilman and Downing (1994). Recovery times are sample values.' : k === 'isbell' ? 'Values follow Isbell et al. (2015): diversity increased resistance, but productivity usually recovered within a year at any diversity.' : 'Sample values.';
        const tb3 = ECO.textBlock(30, hgt + 8, txt, 940, { size: 13, italic: true, fill: P.muted });
        out += tb3.svg; hgt += tb3.h + 12;
      }
      return { w: 1000, h: hgt, body: out };
    },
    csv(ctx) { const s = ctx.state, rows = s.lines === 'one' ? [s[s.one]] : [s.a, s.b]; return ECO.csv([['Community', 'Drop in productivity (%)', `Time to recover 95% (${s.unit})`], ...rows.map((c) => [c.n, c.drop, c.rec])]); },
  });

  /* ======================= 5. Trophic structure ======================= */
  const TG_GROUPS = [[0, 'Nutrients / non-living'], [1, 'Primary producer'], [2, 'Primary consumer'], [3, 'Secondary consumer'], [4, 'Tertiary consumer'], [5, 'Quaternary consumer'], [6, 'Keystone species'], [7, 'Ecosystem engineer'], [9, 'Decomposer']];
  const chain5 = (names) => names.map((n, i) => [n, i, 560, 520 - i * 110]);
  const links = (names) => names.slice(0, -1).map((n, i) => [n, names[i + 1], '']);
  const GEN = ['Limiting nutrient supply', 'Primary producers', 'Primary consumers', 'Secondary consumers', 'Tertiary consumers'];
  const LAKE = ['Nutrients', 'Cyanobacteria', 'Zooplankton', 'Roach (fish)', 'Pike perch'];
  const TP = ECO.graphPanel({
    version: 2, legend: true, groups: TG_GROUPS, defaultGroup: 3,
    addTitle: 'Add a consumer or other species', placeholder: 'e.g. Fox',
    nodeWord: 'Boxes (letters A, B, C)',
    connectHint: 'Tap the food first, then the organism that eats it.',
    note: 'Small arrows show food moving up the chain (from the food to the eater). The large side arrow shows the direction of control.',
    templates: (make) => ({
      bottom: { name: 'Bottom-up control (Figure 54.22)', make: () => make('Bottom-up control', chain5(GEN), links(GEN), { control: 'up' }) },
      top: { name: 'Top-down control (Figure 54.22)', make: () => make('Top-down control', chain5(GEN), links(GEN), { control: 'down' }) },
      lake: { name: 'Top-down control: Lake Vesijärvi', make: () => make('Top-down control in Lake Vesijärvi', chain5(LAKE), links(LAKE), { control: 'down' }) },
      keystone: { name: 'Keystone species: the sea star Pisaster', make: () => make('A keystone species: the sea star Pisaster', [['Pisaster (sea star)', 6, 400, 100], ['Mussels (Mytilus)', 2, 400, 310], ['Phytoplankton', 1, 400, 510], ['Other invertebrates', 2, 800, 310], ['Algae on the rocks', 1, 800, 510]], [['Phytoplankton', 'Mussels (Mytilus)', 'food'], ['Mussels (Mytilus)', 'Pisaster (sea star)', 'food: the sea star limits the mussels'], ['Mussels (Mytilus)', 'Other invertebrates', 'compete for space', 0, true], ['Mussels (Mytilus)', 'Algae on the rocks', 'compete for space', 0, true]], { control: 'none' }) },
      engineer: { name: 'Ecosystem engineer: the beaver', make: () => make('An ecosystem engineer: the beaver', [['Trees', 1, 230, 500], ['Beaver', 7, 230, 300], ['Dam and pond (flooded wetland)', 0, 720, 300], ['Fish', 3, 520, 90], ['Frogs', 3, 700, 90], ['Water birds', 3, 880, 90]], [['Trees', 'Beaver', 'food and building material'], ['Beaver', 'Dam and pond (flooded wetland)', 'fells trees, builds dams'], ['Dam and pond (flooded wetland)', 'Fish', 'new habitat'], ['Dam and pond (flooded wetland)', 'Frogs', 'new habitat'], ['Dam and pond (flooded wetland)', 'Water birds', 'new habitat'], ['Dam and pond (flooded wetland)', 'Trees', 'floods and kills trees', -60]], { control: 'none' }) },
      blank: { name: 'Blank sheet', make: () => make('Trophic structure', [], [], { control: 'none' }) },
    }),
    extraDraw(s, P) {
      if (s.control !== 'up' && s.control !== 'down') return '';
      const up = s.control === 'up', x = 70, y1 = up ? 540 : 30, y2 = up ? 30 : 540;
      let o = ECO.blockArrow(x, y1, x, y2, 46, { fill: P.ex ? '#e6e6e6' : '#d9dce8' });
      o += ECO.text(x + 1, 285, up ? 'BOTTOM-UP CONTROL' : 'TOP-DOWN CONTROL', { size: 15, weight: 800, anchor: 'middle', rotate: -90, fill: P.ink });
      const msg = up ? 'Nutrient supply or the availability of food at lower levels limits the abundance of organisms at higher levels.' : 'The abundance of organisms at higher levels controls the abundance of organisms at lower levels.';
      const h = ECO.textBlock(112, 0, msg, 230, { size: 13 }).h; // top-down: the note ends level with the arrowhead, above the legend
      o += ECO.textBlock(112, up ? 40 : 552 - h + 13 * ECO.textScale, msg, 230, { size: 13, fill: P.muted }).svg;
      return o;
    },
    extraUI(el, ctx, edit) {
      const s = ctx.state, u = ECO.ui;
      const c = u.section(el, 'Direction of control');
      u.seg(c, '', s.control || 'none', [['up', 'Bottom-up'], ['down', 'Top-down'], ['none', 'No arrow']], (v) => edit(() => { s.control = v; }));
      u.note(c, s.control === 'down' ? 'Top-down: removing the top carnivores should increase primary carnivores, decrease herbivores and increase producers; effects alternate (+/−) down the chain.' : s.control === 'up' ? 'Bottom-up: adding nutrients should increase every higher level; changing the predators should not affect the lower levels.' : 'Choose a direction to draw the large control arrow beside the food chain.');
      u.note(c, 'To mark a species as a keystone species or an ecosystem engineer, add it (or select it) and choose that group. It gets a label above its box.');
    },
  });
  /* With and without a keystone or foundation species: a trend graph with editable points (same engine as the succession graphs).
     Pisaster: values read from Campbell Figure 54.20 (data from Paine 1966, American Naturalist 100: 65–75), to the nearest species:
     with Pisaster 17 species in 1963 and 20 in 1973; without Pisaster 18 in 1963, 2 in 1966 and 1968, 1 in 1971, 2 in 1973. */
  const KG = {
    pisaster: { name: 'Keystone species: removing Pisaster (Campbell Fig. 54.20)', title: 'Is Pisaster ochraceus a keystone species?', xnum: true, chart: 'line',
      xlabel: 'Year', ylabel: 'Number of species present', names: ['With Pisaster (control)', 'Without Pisaster (experimental)'], ref: false, refY: 0, refL: '',
      rows: [[1963, 17, 18], [1966, '', 2], [1968, '', 2], [1971, '', 1], [1973, 20, 2]],
      note: 'Values read from Campbell Figure 54.20 (data from Paine 1966) to the nearest whole species.',
      help: 'Paine removed the sea star Pisaster from one area of rocky shore. Without it, mussels took over the rock face and species richness fell from about 18 to 1 or 2. Where Pisaster stayed, richness changed very little. Pisaster is a keystone species: it is not abundant but strongly controls community structure.' },
    own: { name: 'Keystone or foundation species: my own data (blank)', title: 'Effect of removing a keystone species', xnum: true, chart: 'line',
      xlabel: 'Year', ylabel: 'Population size', names: ['With the keystone species', 'Without the keystone species'], ref: false, refY: 0, refL: '',
      rows: [[1, '', ''], [2, '', ''], [3, '', '']], note: '',
      help: 'Type your own data: one row per year or sample. You can graph the population of one species, or the number of species, with and without a keystone or foundation species. Rename the lines to match (for example, With chestnut trees and Without chestnut trees).' },
  };
  const tpUI = TP.ui, tpDraw = TP.draw, tpCsv = TP.csv, tpMount = TP.mount, tpDefaults = TP.defaults;
  Object.assign(TP, {
    defaults: () => { const d = tpDefaults(); const g = { gvals: true, gsmooth: false, tview: 'chain', chainTitle: d.title }; sgLoad(g, 'pisaster', KG); g.graphTitle = g.title; delete g.title; return Object.assign(d, g); },
    ui(el, ctx) {
      const s = ctx.state, u = ECO.ui;
      const v = u.section(el, 'Show as');
      u.seg(v, '', s.tview, [['chain', 'Food chain diagram'], ['graph', 'Graph: with and without a keystone or foundation species']], (x) => {
        if (x === s.tview) return;
        if (s.tview === 'chain') { s.chainTitle = s.title; s.title = s.graphTitle || KG.pisaster.title; } else { s.graphTitle = s.title; s.title = s.chainTitle || s.title; }
        s.tview = x; ctx.rebuild();
      });
      if (s.tview === 'graph') return succGraphUI(el, ctx, KG);
      return tpUI(el, ctx);
    },
    draw(ctx) { return ctx.state.tview === 'graph' ? succGraphDraw(ctx) : tpDraw(ctx); },
    csv(ctx) { const s = ctx.state; if (s.tview !== 'graph') return tpCsv(ctx); return ECO.csv([[ECO.plain(s.gxlab), ...s.gnames.map((n) => ECO.plain(n))], ...s.grows.map((r) => [r.x, ...s.gnames.map((_, i) => (r['s' + i] !== '' && r['s' + i] != null && Number.isFinite(+r['s' + i]) ? r['s' + i] : ''))])]); },
    mount(ctx) { if (ctx.state.tview !== 'graph' && tpMount) tpMount(ctx); },
  });
  ECO.register(Object.assign(TP, {
    tab: 'community', id: 'trophic', name: 'Trophic structure',
    intro: 'Build food chains to show bottom-up and top-down control, and mark keystone species and ecosystem engineers. Add any consumer, drag boxes and draw arrows. Switch to a graph to compare a community with and without a keystone or foundation species.',
    src: SRC('Concept 54.2: bottom-up and top-down controls (Figure 54.22), Lake Vesijärvi (Figure 54.23), the keystone species Pisaster (Figure 54.20, data from Paine 1966, <i>American Naturalist</i> 100: 65–75), foundation species and the beaver as an ecosystem engineer (Figure 54.21)'),
  }));

  /* ======================= 6. Ecological succession ======================= */
  const SUCC = {
    glacier: { name: 'Primary: Glacier Bay, Alaska', primary: true, stages: [
      { n: 'Pioneer stage', p: 'Liverworts, mosses, fireweed, scattered Dryas and willows', t: 'Moraine first exposed', f: 'pioneer' },
      { n: 'Dryas stage', p: 'Dryas, a mat-forming shrub, dominates', t: 'After about 3 decades', f: 'mat' },
      { n: 'Alder stage', p: 'Dense alder thickets up to 9 m tall', t: 'A few decades later', f: 'shrubs' },
      { n: 'Spruce stage', p: 'Sitka spruce, later western and mountain hemlock', t: 'Over the next 2 centuries', f: 'conifer' } ] },
    primary: { name: 'Primary: bare rock (general)', primary: true, stages: [
      { n: 'Bare rock', p: 'Often only prokaryotes and protists', t: 'Start', f: 'bare' },
      { n: 'Lichens and mosses', p: 'Grow from windblown spores; soil begins to form', t: 'Early', f: 'lichen' },
      { n: 'Grasses', p: 'Grow from seeds blown in or carried by animals', t: 'Later', f: 'herbs' },
      { n: 'Shrubs', p: 'Overgrow the grasses', t: 'Later still', f: 'shrubs' },
      { n: 'Trees', p: 'Become the dominant vegetation', t: 'Hundreds to thousands of years', f: 'deciduous' } ] },
    secondary: { name: 'Secondary: abandoned farmland', primary: false, stages: [
      { n: 'Abandoned field', p: 'Soil remains after the disturbance', t: 'Start', f: 'bare' },
      { n: 'Herbaceous plants', p: 'Grow from windblown or animal-borne seeds', t: 'Early', f: 'herbs' },
      { n: 'Woody shrubs', p: 'Replace most herbaceous species', t: 'Later', f: 'shrubs' },
      { n: 'Forest trees', p: 'Replace most of the shrubs', t: 'Eventually', f: 'deciduous' } ] },
  };
  const FORMS = [['bare', 'Bare ground'], ['lichen', 'Lichens'], ['pioneer', 'Mosses and small herbs'], ['herbs', 'Grasses and herbs'], ['mat', 'Low mat shrubs'], ['shrubs', 'Shrubs or thicket'], ['conifer', 'Conifer trees'], ['deciduous', 'Broadleaf trees'], ['mixed', 'Mixed forest']];
  function vegetation(form, x, w, gy, P, seed) {
    const r = ECO.rng(seed), g = P.ex ? '#ffffff' : P.COL.mint, gd = P.ex ? '#111' : P.COL.mintD, ink = P.ink, trunk = P.ex ? '#fff' : P.COL.soilD;
    let s = '';
    const xs = (n, pad = 16) => [...Array(n)].map((_, i) => x + pad + ((w - pad * 2) * (i + 0.2 + r() * 0.6)) / n);
    const conifer = (cx, h) => { let o = `<rect x="${cx - 3}" y="${gy - h * 0.18}" width="6" height="${h * 0.18}" fill="${trunk}" stroke="${ink}" stroke-width="1.2"/>`; for (let k = 0; k < 3; k++) { const top = gy - h + k * h * 0.24, bw = h * (0.12 + k * 0.05); o += `<path d="M${cx},${top} L${cx + bw},${top + h * 0.42} L${cx - bw},${top + h * 0.42} Z" fill="${g}" stroke="${ink}" stroke-width="1.4" stroke-linejoin="round"/>`; } return o; };
    const broad = (cx, h) => `<path d="M${cx - 4},${gy} L${cx - 3},${gy - h * 0.45} L${cx + 3},${gy - h * 0.45} L${cx + 4},${gy} Z" fill="${trunk}" stroke="${ink}" stroke-width="1.2"/><ellipse cx="${cx}" cy="${gy - h * 0.68}" rx="${h * 0.24}" ry="${h * 0.32}" fill="${g}" stroke="${ink}" stroke-width="1.5"/>`;
    const bush = (cx, h) => `<path d="M${cx - h * 0.55},${gy} q ${-h * 0.1} ${-h * 0.7} ${h * 0.35} ${-h * 0.8} q ${h * 0.25} ${-h * 0.35} ${h * 0.5} ${-h * 0.05} q ${h * 0.45} ${h * 0.05} ${h * 0.25} ${h * 0.85} Z" fill="${g}" stroke="${ink}" stroke-width="1.4" stroke-linejoin="round"/>`;
    const grass = (cx, h) => `<path d="M${cx - 6},${gy} q 2 ${-h * 0.6} -4 ${-h} M${cx},${gy} q 1 ${-h * 0.7} 2 ${-h * 1.1} M${cx + 6},${gy} q -1 ${-h * 0.6} 6 ${-h * 0.9}" fill="none" stroke="${gd}" stroke-width="2.2" stroke-linecap="round"/>`;
    const flower = (cx, h) => `<path d="M${cx},${gy} V${gy - h}" stroke="${gd}" stroke-width="2"/><circle cx="${cx}" cy="${gy - h}" r="4" fill="${P.ex ? '#fff' : P.COL.rose}" stroke="${ink}" stroke-width="1.2"/>`;
    const blob = (cx, rr) => `<ellipse cx="${cx}" cy="${gy - rr * 0.35}" rx="${rr}" ry="${rr * 0.5}" fill="${P.ex ? '#fff' : P.COL.butter}" stroke="${ink}" stroke-width="1.2"/>`;
    if (form === 'lichen') xs(9, 10).forEach((cx) => (s += blob(cx, 6 + r() * 6)));
    if (form === 'pioneer') { xs(8).forEach((cx) => (s += blob(cx, 5 + r() * 5))); xs(4).forEach((cx) => (s += flower(cx, 18 + r() * 12))); }
    if (form === 'herbs') { xs(9).forEach((cx) => (s += grass(cx, 24 + r() * 16))); xs(3).forEach((cx) => (s += flower(cx, 30 + r() * 12))); }
    if (form === 'mat') xs(5).forEach((cx) => (s += `<path d="M${cx - 24},${gy} q 4 -14 16 -14 q 10 -6 18 2 q 12 0 14 12 Z" fill="${g}" stroke="${ink}" stroke-width="1.4"/>`));
    if (form === 'shrubs') { xs(4).forEach((cx) => (s += bush(cx, 60 + r() * 26))); xs(3).forEach((cx) => (s += grass(cx, 18))); }
    if (form === 'conifer') { xs(3).forEach((cx) => (s += conifer(cx, 170 + r() * 50))); xs(2).forEach((cx) => (s += bush(cx, 40))); }
    if (form === 'deciduous') { xs(3).forEach((cx) => (s += broad(cx, 170 + r() * 40))); xs(3).forEach((cx) => (s += grass(cx, 16))); }
    if (form === 'mixed') xs(4).forEach((cx, i) => (s += i % 2 ? conifer(cx, 180 + r() * 40) : broad(cx, 170 + r() * 30)));
    return s;
  }
  function stagesUI(el, ctx) {
      const s = ctx.state, u = ECO.ui;
      const a = u.section(el, 'Start from');
      u.select(a, 'Example', s.preset, Object.entries(SUCC).map(([k, v]) => [k, v.name]), (v) => { s.preset = v; s.primary = SUCC[v].primary; s.stages = SUCC[v].stages.map((x) => Object.assign({}, x)); s.title = v === 'glacier' ? 'Primary succession at Glacier Bay' : v === 'primary' ? 'Primary succession' : 'Secondary succession'; ctx.rebuild(); });
      u.seg(a, 'Type', s.primary ? 'p' : 's', [['p', 'Primary (no soil at first)'], ['s', 'Secondary (soil remains)']], (v) => { s.primary = v === 'p'; ctx.redraw(); });
      const b = u.section(el, 'Stages');
      u.cards(b, [{ key: 'n', label: 'Stage name', short: true }, { key: 'p', label: 'Organisms' }, { key: 't', label: 'Time label', short: true }, { key: 'f', label: 'Drawing', type: 'select', options: FORMS }], s.stages, () => ctx.redraw(), { min: 2, blankRow: () => ({ n: 'New stage', p: '', t: '', f: 'herbs' }), addLabel: '+ Add stage' });
      const c = u.section(el, 'Show');
      u.check(c, 'Soil layer (thickens during primary succession)', s.soil, (v) => { s.soil = v; ctx.redraw(); });
      u.check(c, 'Time arrow with labels', s.arrow, (v) => { s.arrow = v; ctx.redraw(); });
      u.check(c, 'Organisms under each stage', s.desc, (v) => { s.desc = v; ctx.redraw(); });
      u.note(c, 'Campbell: early species may facilitate the arrival of later species, inhibit them, or have no effect on them.');
    }
  function stagesDraw(ctx) {
      const s = ctx.state, P = ECO.pal(), n = s.stages.length;
      const x0 = 20, W = 960, cw = W / n, gy = 300;
      let out = `<defs><pattern id="rockh" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="10" stroke="#111" stroke-width="1"/></pattern></defs>`;
      out += `<rect x="${x0}" y="20" width="${W}" height="${gy - 20}" fill="${P.ex ? '#fff' : '#eef8ff'}"/>`;
      s.stages.forEach((st, i) => {
        const x = x0 + i * cw;
        const soilH = !s.soil ? 0 : s.primary ? Math.round(4 + (i / Math.max(1, n - 1)) * 34) : 34;
        out += `<rect x="${x}" y="${gy}" width="${cw}" height="${soilH}" fill="${P.ex ? '#d9d9d9' : P.COL.soil}"/>`;
        out += `<rect x="${x}" y="${gy + soilH}" width="${cw}" height="${60 - soilH}" fill="${P.ex ? '#fff' : '#c9c9d6'}"/>`;
        if (P.ex) out += `<rect x="${x}" y="${gy + soilH}" width="${cw}" height="${60 - soilH}" fill="url(#rockh)"/>`;
        out += vegetation(st.f, x, cw, gy, P, i * 37 + 5);
        if (i) out += ECO.line(x, 20, x, gy + 60, { color: P.ink, w: 1.2, dash: '5 5' });
        out += T(x + cw / 2, gy + 92, `${i + 1}. ${ECO.plain(st.n)}`, { size: 16.5, weight: 800, anchor: 'middle', head: true });
        if (s.desc) out += ECO.textBlock(x + cw / 2, gy + 116, st.p, cw - 18, { size: 13.5, anchor: 'middle' }).svg;
      });
      out += `<rect x="${x0}" y="20" width="${W}" height="${gy + 40}" fill="none" stroke="${P.ink}" stroke-width="2"/>`;
      out += ECO.line(x0, gy, x0 + W, gy, { color: P.ink, w: 2 });
      if (s.soil) out += T(x0 + W - 8, gy + 54, s.primary ? 'Rock; soil builds up over time' : 'Soil present from the start', { size: 12.5, anchor: 'end', fill: P.text, halo: P.ex ? '#fff' : '#c9c9d6' });
      let y = gy + (s.desc ? 190 : 120);
      if (s.arrow) {
        out += ECO.blockArrow(x0 + 10, y, x0 + W - 10, y, 22);
        out += T(x0 + W / 2, y + 5, 'Time', { size: 14, weight: 800, anchor: 'middle' });
        s.stages.forEach((st, i) => { if (st.t) out += ECO.textBlock(x0 + i * cw + cw / 2, y + 40, st.t, cw - 16, { size: 14, anchor: 'middle', weight: 600 }).svg; });
        y += 74;
      }
      return { w: 1000, h: y, body: out };
    }
  /* Succession trend graphs. Every preset is an editable table: column x plus up to 4 series (s0–s3); a blank cell means no point.
     - Glacier Bay soil nitrogen: values read from Campbell Figure 54.27 (adapted from Chapin et al. 1994, Ecological Monographs 64: 149–175):
       about 4, 5, 22 and 53 g/m² in the pioneer, Dryas, alder and spruce stages (read to the nearest 1 g/m²).
     - Tropical forest regrowth: Poorter et al. 2021, Science 374: 1370–1376 (77 sites, 2,275 plots in the Neotropics and West Africa).
       After 20 years: species richness 78 %, Simpson diversity 69 %, species composition 33 % of old-growth values.
       Time to reach 90 %: species richness 37 years, Simpson diversity 59 years, species composition 120 years, aboveground biomass about 120 years.
       The paper says diversity and structure usually start close to zero, so year 0 is shown as 0 %. */
  const SG = {
    nitrogen: { name: 'Primary: soil nitrogen at Glacier Bay (Campbell Fig. 54.27)', title: 'Changes in soil nitrogen during succession at Glacier Bay', xnum: false, chart: 'bars',
      xlabel: 'Successional stage', ylabel: 'Soil nitrogen (g/m²)', names: ['Soil nitrogen'], ref: false, refY: 90, refL: '',
      rows: [['Pioneer', 4], ['Dryas', 5], ['Alder', 22], ['Spruce', 53]],
      note: 'Values read from Campbell Figure 54.27 (adapted from Chapin et al. 1994) to the nearest 1 g/m².',
      help: 'Campbell: soil nitrogen rises quickly in the alder stage and keeps rising in the spruce stage, because Dryas and alder host nitrogen-fixing bacteria.' },
    tropical: { name: 'Secondary: tropical forest regrowth (Poorter et al. 2021)', title: 'Recovery of tropical forest after farming stops', xnum: true, chart: 'line',
      xlabel: 'Years since the land was abandoned', ylabel: 'Recovery (% of old-growth forest)', names: ['Species richness', 'Simpson diversity', 'Species composition'], ref: true, refY: 90, refL: '90% of old-growth forest',
      rows: [[0, 0, 0, 0], [20, 78, 69, 33], [37, 90, '', ''], [59, '', 90, ''], [120, '', '', 90]],
      note: 'Poorter et al. 2021, Science 374: 1370–1376 (77 sites). Points: recovery after 20 years and the years to reach 90%; year 0 is shown as 0% because the paper says these start close to zero.',
      help: 'Poorter et al. (2021) followed forests regrowing on abandoned farmland at 77 sites. After 20 years, forests had regained on average 78% of their old-growth values (across 12 attributes). Soil recovers within about a decade, species richness in about 4 decades, but species composition and aboveground biomass take about 120 years.' },
    diversity: { name: 'Secondary: species diversity through succession (Rozendaal et al. 2019; Poorter et al. 2021)', title: 'Species diversity during succession', xnum: true, chart: 'line',
      xlabel: 'Years since the land was abandoned', ylabel: 'Diversity (% of old-growth forest)', names: ['Species richness', 'Simpson diversity'], ref: true, refY: 100, refL: 'Old-growth forest (100%)',
      rows: [[0, 0, 0], [20, 80, 69], [31, 90, ''], [54, 100, ''], [59, '', 90]],
      note: 'Species richness: Rozendaal et al. 2019, Science Advances 5: eaau3114 (56 Neotropical sites; rarefied richness per 25 stems): 80% after 20 years, 90% after 31 years, 100% after 54 years (medians). Simpson diversity: Poorter et al. 2021, Science 374: 1370–1376: 69% after 20 years, 90% after 59 years. Year 0 is shown as 0% because diversity starts close to zero (Poorter et al. 2021).',
      help: 'Diversity climbs fast in the first decades of secondary succession as species arrive, then levels off near the value of old-growth forest. Rozendaal et al. (2019) found that species richness of regrowing Neotropical forests reached 80% of old-growth values after 20 years and fully recovered after about 54 years (median), though which species are present (composition) takes centuries to recover.' },
    own: { name: 'My own trend (blank)', title: 'Changes during succession', xnum: true, chart: 'line', xlabel: 'Years since the disturbance', ylabel: 'Value', names: ['Series 1'], ref: false, refY: 0, refL: '',
      rows: [[0, ''], [10, ''], [20, '']], note: '', help: 'Type your own data: one row per time or stage. Leave a cell blank where you have no value.' },
  };
  const sgRows = (k, SET = SG) => SET[k].rows.map((r) => { const o = { x: r[0] }; r.slice(1).forEach((v, i) => (o['s' + i] = v)); return o; });
  const sgLoad = (s, k, SET = SG) => { const g = SET[k]; Object.assign(s, { gpreset: k, gx: g.xnum ? 'num' : 'cat', gchart: g.chart, gxlab: g.xlabel, gylab: g.ylabel, gnames: g.names.slice(), grows: sgRows(k, SET), gref: g.ref, grefY: g.refY, grefL: g.refL, gnote: g.note }); s.title = g.title; };
  const numOK = (v) => v !== '' && v != null && Number.isFinite(+v);
  // monotone cubic curve (Fritsch–Carlson): passes through every point and never overshoots between them
  function monoPath(pts) {
    const n = pts.length, dx = [], m = [], t = [];
    for (let i = 0; i < n - 1; i++) { dx[i] = pts[i + 1][0] - pts[i][0]; m[i] = dx[i] ? (pts[i + 1][1] - pts[i][1]) / dx[i] : 0; }
    t[0] = m[0]; t[n - 1] = m[n - 2];
    for (let i = 1; i < n - 1; i++) t[i] = m[i - 1] * m[i] <= 0 ? 0 : (3 * (dx[i - 1] + dx[i])) / ((2 * dx[i] + dx[i - 1]) / m[i - 1] + (dx[i] + 2 * dx[i - 1]) / m[i]);
    let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
    for (let i = 0; i < n - 1; i++) { const h = dx[i] / 3; d += ` C${(pts[i][0] + h).toFixed(1)},${(pts[i][1] + t[i] * h).toFixed(1)} ${(pts[i + 1][0] - h).toFixed(1)},${(pts[i + 1][1] - t[i + 1] * h).toFixed(1)} ${pts[i + 1][0].toFixed(1)},${pts[i + 1][1].toFixed(1)}`; }
    return d;
  }
  function succGraphUI(el, ctx, SET = SG) {
    const s = ctx.state, u = ECO.ui;
    const a = u.section(el, 'Data set');
    u.select(a, 'Start from', s.gpreset, Object.entries(SET).map(([k, v]) => [k, v.name]), (v) => { sgLoad(s, v, SET); ctx.rebuild(); });
    u.note(a, SET[s.gpreset] ? SET[s.gpreset].help : '');
    u.button(a, s.gpreset === 'own' ? 'Empty the table again' : 'Restore the research values', () => { sgLoad(s, s.gpreset, SET); ctx.rebuild(); ctx.toast('The table is back to the published values.'); }, 'small');
    const b = u.section(el, 'Data points');
    u.seg(b, 'First column', s.gx, [['num', 'Numbers (years)'], ['cat', 'Names (stages)']], (v) => { s.gx = v; if (v === 'num') s.gchart = 'line'; ctx.rebuild(); });
    const nr = u.row(b);
    s.gnames.forEach((nm, i) => u.text(nr, `Line ${i + 1} name`, nm, (v) => { s.gnames[i] = v; ctx.redraw(); }));
    const sr = u.row(b);
    if (s.gnames.length < 4) u.button(sr, '+ Add a line', () => { s.gnames.push(`Series ${s.gnames.length + 1}`); s.grows.forEach((r) => (r['s' + (s.gnames.length - 1)] = '')); ctx.rebuild(); }, 'small');
    if (s.gnames.length > 1) u.button(sr, 'Remove the last line', () => { s.grows.forEach((r) => delete r['s' + (s.gnames.length - 1)]); s.gnames.pop(); ctx.rebuild(); }, 'small');
    const cols = [{ key: 'x', label: s.gx === 'num' ? 'Time' : 'Stage', type: s.gx === 'num' ? 'num' : 'text' }, ...s.gnames.map((nm, i) => ({ key: 's' + i, label: ECO.plain(nm) || `Line ${i + 1}`, type: 'num' }))];
    u.grid(b, cols, s.grows, () => ctx.redraw(), { tall: true, blankRow: () => { const o = { x: '' }; s.gnames.forEach((_, i) => (o['s' + i] = '')); return o; }, addLabel: '+ Add data point' });
    u.note(b, 'Leave a cell blank where there is no value. Each line joins its own points in order of time.');
    u.paste(b, `Or paste ${1 + s.gnames.length} columns from a spreadsheet (${s.gx === 'num' ? 'time' : 'stage'}, then ${s.gnames.length === 1 ? 'the value' : 'one column per line'})`, [s.gx === 'num' ? 'num' : 'text', ...s.gnames.map(() => 'opt')], (rows) => { if (!rows.length) return ctx.toast('No rows were found.'); s.grows = rows.map((r) => { const o = { x: r[0] }; s.gnames.forEach((_, i) => (o['s' + i] = r[i + 1] == null ? '' : r[i + 1])); return o; }); ctx.rebuild(); ctx.toast(`${rows.length} rows pasted.`); });
    const c = u.section(el, 'Labels');
    u.text(c, 'x-axis label', s.gxlab, (v) => { s.gxlab = v; ctx.redraw(); });
    u.text(c, 'y-axis label', s.gylab, (v) => { s.gylab = v; ctx.redraw(); });
    u.text(c, 'Source note under the graph', s.gnote, (v) => { s.gnote = v; ctx.redraw(); });
    const d = u.section(el, 'Show');
    if (s.gx === 'cat') u.seg(d, 'Graph type', s.gchart, [['bars', 'Bar graph'], ['line', 'Line graph']], (v) => { s.gchart = v; ctx.redraw(); });
    u.check(d, 'Values next to the points', s.gvals, (v) => { s.gvals = v; ctx.redraw(); });
    if (!(s.gx === 'cat' && s.gchart === 'bars')) u.check(d, 'Smooth curve through the points (straight lines if off)', s.gsmooth, (v) => { s.gsmooth = v; ctx.redraw(); });
    u.check(d, 'Reference line', s.gref, (v) => { s.gref = v; ctx.rebuild(); });
    if (s.gref) { const r = u.row(d); u.num(r, 'At y =', s.grefY, (v) => { s.grefY = v; ctx.redraw(); }); u.text(r, 'Label', s.grefL, (v) => { s.grefL = v; ctx.redraw(); }); }
  }
  function succGraphDraw(ctx) {
    const s = ctx.state, P = ECO.pal(), num = s.gx === 'num', nS = s.gnames.length;
    let out = '';
    const rows = s.grows.filter((r) => (num ? numOK(r.x) : String(r.x == null ? '' : r.x).trim() !== ''));
    const vals = rows.flatMap((r) => s.gnames.map((_, i) => r['s' + i]).filter(numOK).map(Number));
    if (!rows.length || !vals.length) {
      out += `<rect x="100" y="30" width="820" height="200" rx="16" fill="none" stroke="${P.ink}" stroke-width="1.5" stroke-dasharray="6 6"/>` + T(510, 136, 'Add data points to the table to draw the graph.', { size: 16, anchor: 'middle', fill: P.muted });
      return { w: 1000, h: 260, body: out };
    }
    const bars = !num && s.gchart === 'bars';
    const refOn = s.gref && numOK(s.grefY);
    const lo = Math.min(0, ...vals, refOn ? +s.grefY : 0), hi = Math.max(...vals, refOn ? +s.grefY : -Infinity);
    const ymax = ECO.niceMax(hi > 0 ? hi * 1.08 : 1), ymin = lo < 0 ? -ECO.niceMax(-lo * 1.08) : 0;
    const xs = num ? rows.map((r) => +r.x) : null;
    // number axis: start at 0 when the data start near 0 (years since a disturbance), otherwise fit the range (calendar years)
    let xmin = 0.5, xmax = rows.length + 0.5, xstep;
    if (num) {
      const x0 = Math.min(...xs), x1 = Math.max(...xs);
      if (x0 >= 0 && x0 <= 0.25 * x1) { xmin = 0; xmax = ECO.niceMax(Math.max(x1, 1)); }
      else { xstep = ECO.niceStep(Math.max(x1 - x0, 1), 8); xmin = Math.floor(x0 / xstep) * xstep; xmax = Math.ceil(x1 / xstep) * xstep; if (xmax === xmin) xmax = xmin + xstep; if (x0 === xmin) xmin -= xstep / 2; if (x1 === xmax) xmax += xstep / 2; }
    }
    const years = num && xs.every((v) => Number.isInteger(v) && v >= 1000 && v <= 2999);
    const xt = num && xstep ? Array.from({ length: Math.floor((xmax - xmin) / xstep + 1e-9) + 1 }, (_, i) => Math.ceil(xmin / xstep - 1e-9) * xstep + i * xstep).filter((v) => v <= xmax + 1e-9) : undefined;
    const ax = ECO.axes({ x: 110, y: 30, w: 820, h: 380, xmin, xmax, xticks: num ? xt : rows.map((_, i) => i + 1), xfmt: num ? (years ? (v) => String(v) : undefined) : (v) => ECO.plain(rows[v - 1].x), ymin, ymax, xlabel: s.gxlab, ylabel: s.gylab, ylabelOff: 64 });
    out += ax.svg;
    const X = (r, i) => (num ? ax.sx(+r.x) : ax.sx(i + 1));
    if (refOn) {
      const yy = ax.sy(+s.grefY);
      out += ECO.line(ax.x, yy, ax.x + ax.w, yy, { color: P.ink, w: 1.8, dash: '8 6' });
      if (s.grefL) out += T(ax.x + 8, yy - 8, s.grefL, { size: 13.5, weight: 600, halo: '#fff' });
    }
    const labels = [];
    if (bars) {
      const gw = ax.w / rows.length, bw = Math.min(70, (gw * 0.7) / nS);
      rows.forEach((r, i) => s.gnames.forEach((_, k) => {
        const v = r['s' + k]; if (!numOK(v)) return;
        const cx = ax.sx(i + 1) - (nS * bw) / 2 + bw * (k + 0.5), y0 = ax.sy(0), y1 = ax.sy(+v);
        out += `<rect x="${(cx - bw / 2 + 2).toFixed(1)}" y="${Math.min(y0, y1).toFixed(1)}" width="${(bw - 4).toFixed(1)}" height="${Math.abs(y0 - y1).toFixed(1)}" fill="${P.seriesFill[k % 5]}" stroke="${P.ink}" stroke-width="1.6"/>`;
        if (s.gvals) labels.push([cx, Math.min(y0, y1) - 8, fmt(+v, 2)]);
      }));
    } else {
      s.gnames.forEach((_, k) => {
        const pts = rows.map((r, i) => [X(r, i), r['s' + k], num ? +r.x : i]).filter((p) => numOK(p[1])).sort((a, b) => a[2] - b[2]).map((p) => [p[0], ax.sy(+p[1]), +p[1]]);
        if (pts.length > 1) out += s.gsmooth && pts.length > 2 ? ECO.series(pts, k).replace(/d="[^"]*"/, `d="${monoPath(pts)}"`) : ECO.series(pts, k);
        pts.forEach((p) => { out += ECO.dot(p[0], p[1], k, { r: 5 }); if (s.gvals) labels.push([p[0] + 9, p[1] - 9, fmt(p[2], 2), 'start']); });
      });
    }
    // value labels: skip a label that would sit on top of one already placed
    const placed = [];
    labels.forEach(([x, y, t, anc]) => {
      const w = ECO.measure(t, 13, 700), x0 = anc === 'start' ? x : x - w / 2;
      if (placed.some((b) => x0 < b[0] + b[2] && x0 + w > b[0] && Math.abs(y - b[1]) < 15 * ECO.textScale)) return;
      placed.push([x0, y, w]); out += T(x, y, t, { size: 13, weight: 700, anchor: anc || 'middle', halo: '#fff' });
    });
    let h = ax.y + ax.h + 62;
    if (nS > 1) { const lg = ECO.legend(ax.x, h + 8, s.gnames.map((nm, k) => (bars ? { label: nm, swatch: P.seriesFill[k % 5] } : { label: nm, i: k }))); out += lg.svg; h += lg.h + 10; }
    if (s.gnote) { const nb = ECO.textBlock(30, h + 10, s.gnote, 940, { size: 13, italic: true, fill: P.muted }); out += nb.svg; h += nb.h + 8; }
    return { w: 1000, h: h + 8, body: out };
  }
  ECO.register({
    tab: 'community', id: 'succession', name: 'Ecological succession',
    intro: 'Graph how a community changes during succession, from Campbell’s Glacier Bay data or recent research on regrowing forests, and edit every data point. You can also draw the stages as a picture.',
    src: SRC('Concept 54.3, Figures 54.26 and 54.27 (primary succession at Glacier Bay; Fig. 54.27 adapted from Chapin et al. 1994, <i>Ecological Monographs</i> 64: 149–175) and the text on secondary succession. Tropical forest regrowth: Poorter et al. 2021, <i>Science</i> 374: 1370–1376'),
    defaults: () => { const d = { _v: 2, view: 'graph', title: 'Primary succession at Glacier Bay', preset: 'glacier', primary: true, stages: SUCC.glacier.stages.map((x) => Object.assign({}, x)), soil: true, arrow: true, desc: true, gvals: true, gsmooth: false }; sgLoad(d, 'nitrogen'); return d; },
    ui(el, ctx) {
      const s = ctx.state, u = ECO.ui;
      const vw = u.section(el, 'View');
      u.seg(vw, '', s.view, [['graph', 'Trend graph'], ['stages', 'Stages picture']], (v) => { const t = s.view === 'graph' ? SG[s.gpreset] && SG[s.gpreset].title : null; s.view = v; if (v === 'stages' && s.title === t) s.title = s.preset === 'glacier' ? 'Primary succession at Glacier Bay' : s.preset === 'primary' ? 'Primary succession' : 'Secondary succession'; else if (v === 'graph' && SG[s.gpreset] && /^(Primary|Secondary) succession/.test(s.title)) s.title = SG[s.gpreset].title; ctx.rebuild(); });
      if (s.view === 'graph') return succGraphUI(el, ctx);
      stagesUI(el, ctx);
    },
    draw(ctx) { return ctx.state.view === 'graph' ? succGraphDraw(ctx) : stagesDraw(ctx); },
    csv(ctx) {
      const s = ctx.state;
      if (s.view === 'graph') return ECO.csv([[ECO.plain(s.gxlab), ...(s.gnames.length === 1 ? [ECO.plain(s.gylab)] : s.gnames.map((n) => ECO.plain(n)))], ...s.grows.map((r) => [r.x, ...s.gnames.map((_, i) => (numOK(r['s' + i]) ? r['s' + i] : ''))])]);
      return ECO.csv([['Stage', 'Name', 'Organisms', 'Time'], ...s.stages.map((x, i) => [i + 1, x.n, x.p, x.t])]);
    },
  });
})();
