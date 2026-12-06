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
      if (s.nameLine) { out += T(30, y + 16, 'Name:', { size: 16, weight: 600 }) + ECO.blank(84, y + 18, 480) + T(600, y + 16, 'Date:', { size: 16, weight: 600 }) + ECO.blank(648, y + 18, 320); y += 46; }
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
        out += T(64, y + 18, 'Interaction:', { size: 14.5, fill: P.muted }) + ECO.blank(150, y + 20, 330) + T(510, y + 18, 'Effects:', { size: 14.5, fill: P.muted }) + ECO.blank(568, y + 20, 70) + T(646, y + 18, '/', { size: 16 }) + ECO.blank(660, y + 20, 70);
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

  /* ======================= 2. Niches & competition ======================= */
  const NG = ECO.graphPanel({
    version: 2, legend: true, keep: ['view', 'sp', 'axis', 'shade'],
    addTitle: 'Add an organism', placeholder: 'e.g. Deer', defaultGroup: 2, nodeWord: 'Organisms (letters A, B, C)',
    connectHint: 'Tap the food (or first species), then the eater (or second species).',
    note: 'Arrows point from the food to the eater. For competition or mutualism, select the arrow and turn on arrowheads at both ends. Write the effect on each species in the arrow label.',
    templates: (make) => ({
      grass: { name: 'Grassland: grass, rabbit, wolf', make: () => make('Interactions in a grassland', [['Grass', 1, 500, 500], ['Rabbit', 2, 500, 300], ['Wolf', 3, 500, 100]], [['Grass', 'Rabbit', 'herbivory (rabbit +, grass −)'], ['Rabbit', 'Wolf', 'predation (wolf +, rabbit −)']]) },
      forest: { name: 'Northern forest: lynx, fox, hare', make: () => make('Interactions in a northern forest', [['Plants', 1, 470, 510], ['Snowshoe hare', 2, 470, 320], ['Lynx', 3, 250, 110], ['Fox', 3, 690, 110], ['Ticks', 3, 840, 320]], [['Plants', 'Snowshoe hare', 'herbivory (hare +, plant −)'], ['Snowshoe hare', 'Lynx', 'predation (lynx +, hare −)'], ['Snowshoe hare', 'Fox', 'predation (fox +, hare −)'], ['Lynx', 'Fox', 'competition (−/−)', 0, true], ['Snowshoe hare', 'Ticks', 'parasitism (tick +, hare −)']]) },
      blank: { name: 'Blank sheet', make: () => make('Interactions between species', [], []) },
    }),
  });
  ECO.register({
    tab: 'community', id: 'niches', name: 'Niches and competition',
    intro: 'Build a diagram of how species interact (who eats whom, who competes), or draw overlapping resource-use curves to show niches and competition.',
    src: SRC('Concept 54.1 (interspecific interactions, the ecological niche and resource partitioning, Figure 54.2). Example organisms are typical, not data from a study'),
    defaults: () => Object.assign(NG.defaults(), { _v: 2, view: 'build', sp: [{ n: 'Species A', m: 35, w: 13 }, { n: 'Species B', m: 65, w: 13 }], axis: 'Resource gradient (for example, prey size or perch height)', shade: true }),
    ui(el, ctx) {
      const s = ctx.state, u = ECO.ui;
      const a = u.section(el, 'View');
      u.seg(a, '', s.view, [['build', 'Build a diagram'], ['curves', 'Resource-use curves']], (v) => { s.view = v; if (v === 'curves') { s._buildTitle = s.title; s.title = s._curveTitle || 'Resource partitioning'; } else { s._curveTitle = s.title; s.title = s._buildTitle || 'Interactions in a grassland'; } ctx.rebuild(); });
      if (s.view === 'build') { NG.ui(el, ctx); return; }
      const b = u.section(el, 'Species');
      u.text(b, 'Label for the x-axis', s.axis, (v) => { s.axis = v; ctx.redraw(); });
      u.grid(b, [{ key: 'n', label: 'Name' }, { key: 'm', label: 'Centre (0–100)', type: 'num' }, { key: 'w', label: 'Spread', type: 'num' }], s.sp, () => ctx.redraw(), { min: 1, blankRow: () => ({ n: 'Species ' + String.fromCharCode(65 + s.sp.length), m: 50, w: 12 }), addLabel: '+ Add species' });
      u.check(b, 'Shade where niches overlap (competition)', s.shade, (v) => { s.shade = v; ctx.redraw(); });
      u.note(b, 'Move the centres closer to show strong competition. Two species with identical niches cannot coexist permanently (competitive exclusion).');
    },
    mount(ctx) { if (ctx.state.view === 'build') NG.mount(ctx); },
    key(e, ctx) { if (ctx.state.view === 'build') NG.key(e, ctx); },
    csv(ctx) { const s = ctx.state; return s.view === 'build' ? NG.csv(ctx) : ECO.csv([['Species', 'Centre (0–100)', 'Spread'], ...s.sp.map((x) => [x.n, x.m, x.w])]); },
    draw(ctx) {
      const s = ctx.state, P = ECO.pal();
      if (s.view === 'build') return NG.draw(ctx);
      let out = '';
        const ax = ECO.axes({ x: 90, y: 20, w: 850, h: 360, xmin: 0, xmax: 100, ymin: 0, ymax: 1.15, xticks: [], ystep: 5, xlabel: s.axis, ylabel: 'Resource use', ylabelOff: 30, grid: false });
        out += ax.svg.replace(/<text[^>]*>0<\/text>/, '');
        const f = (sp, x) => Math.exp(-0.5 * Math.pow((x - +sp.m) / Math.max(1, +sp.w), 2));
        if (s.shade && s.sp.length > 1) {
          const pts = []; for (let x = 0; x <= 100; x += 0.5) { const v = s.sp.map((sp) => f(sp, x)).sort((a, b) => b - a)[1]; pts.push([ax.sx(x), ax.sy(v)]); }
          out = `<defs><pattern id="hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="8" stroke="#111" stroke-width="1.5"/></pattern></defs>` + out;
          out += `<path d="M${ax.sx(0)},${ax.sy(0)} L${ECO.pathOf(pts).slice(1)} L${ax.sx(100)},${ax.sy(0)} Z" fill="${P.ex ? 'url(#hatch)' : P.COL.rose}" opacity="${P.ex ? 1 : 0.75}"/>`;
        }
        s.sp.forEach((sp, i) => {
          const pts = []; for (let x = 0; x <= 100; x += 0.5) pts.push([ax.sx(x), ax.sy(f(sp, x))]);
          out += ECO.series(pts, i);
          out += T(ax.sx(+sp.m), ax.sy(1) - 12, sp.n, { size: 16, weight: 700, anchor: 'middle', fill: P.series[i % 5], halo: '#fff' });
        });
        let note = '';
        const same = s.sp.length > 1 && s.sp.some((a, i) => s.sp.some((b, j) => j > i && Math.abs(+a.m - +b.m) < 2 && Math.abs(+a.w - +b.w) < 2));
        if (same) note = 'Identical niches: competitive exclusion predicts that one species will be eliminated locally.';
        else if (s.shade && s.sp.length > 1) note = 'Shaded: resources used by more than one species, where competition occurs.';
        if (note) out += T(ax.x + ax.w / 2, ax.y + ax.h + 74, note, { size: 15, anchor: 'middle', weight: 600 });
        return { w: 1000, h: 490, body: out };
          },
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
  ECO.register({
    tab: 'community', id: 'diversity', name: 'Species diversity',
    intro: 'Compare two communities by species richness, relative abundance and the Shannon diversity index (H). The example is Campbell’s two forests.',
    src: SRC('Concept 54.2 and Figure 54.12 (Which forest is more diverse?). H = −(p<sub>A</sub> ln p<sub>A</sub> + p<sub>B</sub> ln p<sub>B</sub> + …)'),
    defaults: () => ({ _v: 1, title: 'Which community is more diverse?', names: ['Community 1', 'Community 2'], rows: [{ sp: 'A', a: 25, b: 80 }, { sp: 'B', a: 25, b: 5 }, { sp: 'C', a: 25, b: 5 }, { sp: 'D', a: 25, b: 10 }], work: 'b', simp: false, chart: 'bars' }),
    ui(el, ctx) {
      const s = ctx.state, u = ECO.ui;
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
    csv(ctx) { const s = ctx.state; const A = s.rows.map((r) => +r.a || 0), B = s.rows.map((r) => +r.b || 0), NA = A.reduce((x, y) => x + y, 0), NB = B.reduce((x, y) => x + y, 0); return ECO.csv([['Species', s.names[0] + ' count', s.names[0] + ' p', s.names[1] + ' count', s.names[1] + ' p'], ...s.rows.map((r, i) => [r.sp, A[i], NA ? (A[i] / NA).toFixed(4) : 0, B[i], NB ? (B[i] / NB).toFixed(4) : 0]), ['Shannon H', '', shannon(A).toFixed(3), '', shannon(B).toFixed(3)], ['Simpson 1-D', '', simpson(A).toFixed(3), '', simpson(B).toFixed(3)]]); },
  });

  /* ======================= 4. Resistance & resilience ======================= */
  // Schematic response curve: function falls by `drop` % over 1.5 time units, then recovers;
  // 95 % of the lost function is back exactly `rec` time units after the lowest point.
  const FALL = 1.5, K95 = Math.pow(Math.log(20) / 1.2, 1 / 1.6);
  const respAt = (c, dt) => (dt <= 0 ? 100 : dt < FALL ? 100 - (c.drop * dt) / FALL : 100 - c.drop * Math.exp(-1.2 * Math.pow((dt - FALL) / (Math.max(1, c.rec) / K95), 1.6)));
  ECO.register({
    tab: 'community', id: 'stability', name: 'Resistance and resilience',
    intro: 'Compare how two communities respond to the same disturbance: how far their function drops (resistance) and how quickly they recover (resilience).',
    src: SRC('Concept 54.2 (species diversity and community stability: higher-diversity communities withstand and recover from stresses such as drought better). Curves are schematic, with sample values. The terms resistance and resilience are not defined in Campbell; they are the standard ecological names for withstanding and recovering from a disturbance'),
    defaults: () => ({ _v: 2, title: 'Resistance and resilience after a disturbance', a: { n: 'Higher-diversity community', drop: 25, rec: 20 }, b: { n: 'Lower-diversity community', drop: 60, rec: 55 }, t0: 20, unit: 'years', ylab: 'Community function (for example, biomass production)', terms: true, mark: 'b', table: true }),
    ui(el, ctx) {
      const s = ctx.state, u = ECO.ui;
      [['a', 'First community'], ['b', 'Second community']].forEach(([k, lab]) => {
        const c = u.section(el, lab);
        u.text(c, 'Name', s[k].n, (x) => { s[k].n = x; ctx.redraw(); });
        u.range(c, 'Drop in function (smaller drop = more resistant)', s[k].drop, (x) => { s[k].drop = x; ctx.redraw(); }, { min: 0, max: 90, show: (x) => x + '%' });
        u.range(c, 'Time to recover 95% (shorter = more resilient)', s[k].rec, (x) => { s[k].rec = x; ctx.redraw(); }, { min: 5, max: 70, show: (x) => `${x} ${s.unit}` });
      });
      const g = u.section(el, 'Graph');
      u.range(g, 'Time of the disturbance', s.t0, (x) => { s.t0 = x; ctx.redraw(); }, { min: 5, max: 25, show: (x) => `${x} ${s.unit}` });
      const r = u.row(g);
      u.text(r, 'Time unit', s.unit, (x) => { s.unit = x; ctx.rebuild(); });
      u.text(g, 'Label for the y-axis', s.ylab, (x) => { s.ylab = x; ctx.redraw(); });
      const t = u.section(el, 'Show');
      u.check(t, 'Mark resistance and resilience on the graph', s.terms, (x) => { s.terms = x; ctx.redraw(); });
      if (s.terms) u.seg(t, 'Mark them for', s.mark, [['a', 'First community'], ['b', 'Second community'], ['both', 'Both']], (x) => { s.mark = x; ctx.redraw(); });
      u.check(t, 'Table comparing the two communities', s.table, (x) => { s.table = x; ctx.redraw(); });
      u.note(t, 'Campbell: higher-diversity communities are generally more productive, better able to withstand and recover from stresses such as drought, and show less year-to-year variation.');
    },
    draw(ctx) {
      const s = ctx.state, P = ECO.pal();
      let out = '';
      const t0 = Math.max(1, +s.t0 || 20), tEnd = Math.max(100, t0 + FALL + Math.max(+s.a.rec, +s.b.rec) + 10);
      const tick = tEnd <= 100 ? 10 : 20, xmax = Math.ceil(tEnd / tick) * tick;
      const ax = ECO.axes({ x: 100, y: 34, w: 840, h: 340, xmin: 0, xmax, ymin: 0, ymax: 110, ystep: 20, yfmt: (v) => (v <= 100 ? v + '%' : ''), xlabel: `Time (${s.unit})`, ylabel: s.ylab, ylabelOff: 64, grid: false });
      out += ax.svg;
      out += ECO.line(ax.sx(0), ax.sy(100), ax.sx(xmax), ax.sy(100), { color: P.grid, w: 1.5, dash: '6 5' });
      const curve = (c) => { const pts = []; for (let t = 0; t <= xmax + 1e-9; t += 0.25) pts.push([ax.sx(t), ax.sy(respAt(c, t - t0))]); return pts; };
      [s.a, s.b].forEach((c, i) => { out += ECO.series(curve(c), i); });
      out += ECO.arrow(ax.sx(t0), ax.y - 8, ax.sx(t0), ax.y + 22, { w: 2.5 }) + T(ax.sx(t0), ax.y - 14, 'Disturbance', { size: 15, weight: 700, anchor: 'middle' });
      if (s.terms) {
        const which = s.mark === 'both' ? [[s.a, 0], [s.b, 1]] : [[s.mark === 'a' ? s.a : s.b, s.mark === 'a' ? 0 : 1]];
        which.forEach(([c, i], k) => {
          const col = which.length > 1 ? P.series[i] : P.ink, yb = ax.sy(100 - c.drop), xl = ax.sx(t0) - 16 - k * 16;
          if (c.drop > 3) {
            out += `<path d="M${xl},${ax.sy(100)} V${yb}" stroke="${col}" stroke-width="2" fill="none" marker-start="url(#${ECO.marker(col)})" marker-end="url(#${ECO.marker(col)})"/>`;
            if (k === which.length - 1) { const big = which.length > 1 ? Math.max(+s.a.drop, +s.b.drop) : +c.drop; out += T(xl - 10, (ax.sy(100) + ax.sy(100 - big)) / 2 + 5, 'Resistance', { size: 14.5, weight: 700, anchor: 'end', halo: '#fff' }); }
          }
          const x1 = ax.sx(t0 + FALL), x2 = ax.sx(t0 + FALL + +c.rec), yr = yb + 22 + k * 30;
          out += ECO.line(x1, yb, x1, yr + 6, { color: col, w: 1.2, dash: '3 3' }) + ECO.line(x2, ax.sy(respAt(c, FALL + +c.rec)), x2, yr + 6, { color: col, w: 1.2, dash: '3 3' });
          out += `<path d="M${x1},${yr} H${x2}" stroke="${col}" stroke-width="2" fill="none" marker-start="url(#${ECO.marker(col)})" marker-end="url(#${ECO.marker(col)})"/>`;
          out += T((x1 + x2) / 2, yr + 20, `Resilience: ${fmt(+c.rec, 1)} ${s.unit} to recover`, { size: 14, weight: 700, anchor: 'middle', halo: '#fff', fill: which.length > 1 ? P.series[i] : P.text });
        });
      }
      out += ECO.legend(ax.x + 10, ax.y + ax.h + 66, [{ label: s.a.n, i: 0 }, { label: s.b.n, i: 1 }]).svg;
      let hgt = ax.y + ax.h + 84;
      if (s.table) {
        const res = (x, y) => (x === y ? 'Equal' : x < y ? 'More' : 'Less');
        const rows = [[s.a.n, s.a.drop + '%', `${fmt(+s.a.rec, 1)} ${s.unit}`, res(+s.a.drop, +s.b.drop), res(+s.a.rec, +s.b.rec)], [s.b.n, s.b.drop + '%', `${fmt(+s.b.rec, 1)} ${s.unit}`, res(+s.b.drop, +s.a.drop), res(+s.b.rec, +s.a.rec)]];
        const tb = ECO.sheetTable(30, hgt + 6, [{ label: 'Community', w: 260 }, { label: 'Drop in function', w: 160, align: 'middle' }, { label: 'Time to recover 95%', w: 190, align: 'middle' }, { label: 'Resistance', w: 165, align: 'middle' }, { label: 'Resilience', w: 165, align: 'middle' }], rows, { size: 14, zebra: true });
        out += tb.svg; hgt += tb.h + 16;
      }
      out += ECO.textBlock(30, hgt + 14, 'Resistance: how little a community changes when it is disturbed (a smaller drop means more resistant). Resilience: how quickly it returns to its earlier state (a shorter recovery means more resilient).', 940, { size: 14, fill: P.muted }).svg;
      hgt += 54;
      return { w: 1000, h: hgt, body: out };
    },
    csv(ctx) { const s = ctx.state; return ECO.csv([['Community', 'Drop in function (%)', `Time to recover 95% (${s.unit})`], [s.a.n, s.a.drop, s.a.rec], [s.b.n, s.b.drop, s.b.rec]]); },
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
      engineer: { name: 'Ecosystem engineer: the beaver', make: () => make('An ecosystem engineer: the beaver', [['Trees', 1, 300, 500], ['Beaver', 7, 300, 300], ['Dam and pond (flooded wetland)', 0, 690, 300], ['Fish', 3, 520, 90], ['Frogs', 3, 700, 90], ['Water birds', 3, 880, 90]], [['Trees', 'Beaver', 'food and building material'], ['Beaver', 'Dam and pond (flooded wetland)', 'fells trees, builds dams'], ['Dam and pond (flooded wetland)', 'Fish', 'new habitat'], ['Dam and pond (flooded wetland)', 'Frogs', 'new habitat'], ['Dam and pond (flooded wetland)', 'Water birds', 'new habitat'], ['Dam and pond (flooded wetland)', 'Trees', 'floods and kills trees', -60]], { control: 'none' }) },
      blank: { name: 'Blank sheet', make: () => make('Trophic structure', [], [], { control: 'none' }) },
    }),
    extraDraw(s, P) {
      if (s.control !== 'up' && s.control !== 'down') return '';
      const up = s.control === 'up', x = 70, y1 = up ? 540 : 30, y2 = up ? 30 : 540;
      let o = ECO.blockArrow(x, y1, x, y2, 46, { fill: P.ex ? '#e6e6e6' : '#d9dce8' });
      o += ECO.text(x + 1, 285, up ? 'BOTTOM-UP CONTROL' : 'TOP-DOWN CONTROL', { size: 15, weight: 800, anchor: 'middle', rotate: -90, fill: P.ink });
      o += ECO.textBlock(112, up ? 40 : 520, up ? 'Nutrient supply or the availability of food at lower levels limits the abundance of organisms at higher levels.' : 'The abundance of organisms at higher levels controls the abundance of organisms at lower levels.', 230, { size: 13, fill: P.muted }).svg;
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
  ECO.register(Object.assign(TP, {
    tab: 'community', id: 'trophic', name: 'Trophic structure',
    intro: 'Build food chains to show bottom-up and top-down control, and mark keystone species and ecosystem engineers. Add any consumer, drag boxes and draw arrows.',
    src: SRC('Concept 54.2: bottom-up and top-down controls (Figure 54.22), Lake Vesijärvi (Figure 54.23), the keystone species Pisaster (Figure 54.20) and the beaver as an ecosystem engineer (Figure 54.21)'),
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
  ECO.register({
    tab: 'community', id: 'succession', name: 'Ecological succession',
    intro: 'Draw the stages of primary or secondary succession. Start from Campbell’s Glacier Bay example and edit any stage.',
    src: SRC('Concept 54.3, Figures 54.26 and 54.27 (primary succession at Glacier Bay, Alaska) and the text on secondary succession'),
    defaults: () => ({ _v: 1, title: 'Primary succession at Glacier Bay', preset: 'glacier', primary: true, stages: SUCC.glacier.stages.map((x) => Object.assign({}, x)), soil: true, arrow: true, desc: true }),
    ui(el, ctx) {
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
    },
    draw(ctx) {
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
    },
    csv(ctx) { return ECO.csv([['Stage', 'Name', 'Organisms', 'Time'], ...ctx.state.stages.map((x, i) => [i + 1, x.n, x.p, x.t])]); },
  });
})();
