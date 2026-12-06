/* Ecology Diagram Builder — Community tab (Campbell Biology 12e, Chapter 54). */
(function () {
  'use strict';
  const ECO = window.ECO, T = ECO.text, fmt = ECO.fmt;
  const SRC = (c) => `Based on <i>Campbell Biology</i> 12e, ${c}.`;

  /* ======================= 1. Ecological interactions ======================= */
  const INTER = [
    { i: 'Competition', e: '−/−', c: 'Competition', d: 'Individuals of different species each use a resource that limits the survival and reproduction of both.', x: 'Lynx and foxes competing for snowshoe hares; weeds and garden plants competing for soil nutrients and water.' },
    { i: 'Predation', e: '+/−', c: 'Exploitation', d: 'One species, the predator, kills and eats the other, the prey.', x: 'A lynx catching and eating a snowshoe hare.' },
    { i: 'Herbivory', e: '+/−', c: 'Exploitation', d: 'An herbivore eats parts of a plant or alga, harming it but usually not killing it.', x: 'Grasshoppers, caterpillars and beetles eating leaves; sea urchins grazing on algae.' },
    { i: 'Parasitism', e: '+/−', c: 'Exploitation', d: 'The parasite gets its nourishment from a second organism, its host, which is harmed.', x: 'Tapeworms inside a host (endoparasites); ticks and lice on its surface (ectoparasites).' },
    { i: 'Mutualism', e: '+/+', c: 'Positive interaction', d: 'Individuals of both species benefit from the interaction.', x: 'Acacia trees and the ants that live in them; fungi and plant roots in mycorrhizae.' },
    { i: 'Commensalism', e: '+/0', c: 'Positive interaction', d: 'Individuals of one species benefit, while those of the other are neither harmed nor helped.', x: 'Cattle egrets eating insects flushed out of the grass by grazing buffalo and cattle.' },
  ];
  const IN_SPEC = { cols: [{ key: 'i', label: 'Interaction', w: 150, bold: true, short: true }, { key: 'e', label: 'Effect (+/−/0)', w: 110, short: true }, { key: 'c', label: 'Category', w: 140, short: true }, { key: 'd', label: 'Description', w: 290 }, { key: 'x', label: 'Example', w: 290 }] };
  const SCEN = [
    { q: 'Ants live in the hollow thorns of an acacia tree and feed on its nectar. The ants attack herbivores and remove fungal spores from the tree.', a: 'Mutualism (+/+)' },
    { q: 'Cattle egrets follow grazing buffalo and eat the insects the buffalo flush out of the grass. The buffalo are not affected.', a: 'Commensalism (+/0)' },
    { q: 'A tapeworm lives in a dog’s intestine and absorbs some of its digested food.', a: 'Parasitism (+/−)' },
    { q: 'A lynx chases, kills and eats a snowshoe hare.', a: 'Predation (+/−)' },
    { q: 'Weeds and tomato plants in a garden take up the same limited supply of soil nutrients and water.', a: 'Competition (−/−)' },
    { q: 'A sea urchin grazes on kelp, eating parts of the alga without killing it.', a: 'Herbivory (+/−)' },
    { q: 'Shade-tolerant wildflowers grow only on the dim forest floor under tall trees. The trees are not affected by the wildflowers.', a: 'Commensalism (+/0)' },
    { q: 'Fungi in mycorrhizae receive sugars from a plant’s roots and increase the plant’s uptake of water and minerals.', a: 'Mutualism (+/+)' },
    { q: 'Ticks attach to a deer’s skin and feed on its blood.', a: 'Parasitism (+/−)' },
    { q: 'Lynx and foxes in the same northern forest both hunt snowshoe hares, which are in short supply.', a: 'Competition (−/−)' },
  ];
  ECO.register({
    tab: 'community', id: 'interactions', name: 'Ecological interactions',
    intro: 'A summary table of interspecific interactions and a ready-to-print worksheet with scenarios. Edit any text.',
    src: SRC('Concept 54.1 (interspecific interactions; summary table in the Chapter 54 review). + benefits, − is harmed, 0 is not affected'),
    defaults: () => ({ _v: 1, title: 'Interactions between species', view: 'table', rows: INTER.map((x) => Object.assign({}, x)), blankCol: 'none', numbered: false, key: false, scen: SCEN.map((x) => Object.assign({}, x)), wsKey: false, symbols: true, nameLine: true, bank: true }),
    ui(el, ctx) {
      const s = ctx.state, u = ECO.ui;
      const a = u.section(el, 'View');
      u.seg(a, '', s.view, [['table', 'Summary table'], ['worksheet', 'Worksheet']], (v) => { s.view = v; if (v === 'worksheet' && s.title === 'Interactions between species') s.title = 'Worksheet: identify the interaction'; if (v === 'table' && s.title === 'Worksheet: identify the interaction') s.title = 'Interactions between species'; ctx.rebuild(); });
      if (s.view === 'table') { ECO.tableControls(el, ctx, IN_SPEC); return; }
      const b = u.section(el, 'Scenarios');
      u.cards(b, [{ key: 'q', label: 'Scenario' }, { key: 'a', label: 'Answer', short: true }], s.scen, () => ctx.redraw(), { blankRow: () => ({ q: '', a: '' }), addLabel: '+ Add scenario' });
      const c = u.section(el, 'Layout');
      u.check(c, 'Name and date line at the top', s.nameLine, (v) => { s.nameLine = v; ctx.redraw(); });
      u.check(c, 'Key to the symbols +, − and 0', s.symbols, (v) => { s.symbols = v; ctx.redraw(); });
      u.check(c, 'Word bank of interaction names', s.bank, (v) => { s.bank = v; ctx.redraw(); });
      u.check(c, 'Answer key at the bottom', s.wsKey, (v) => { s.wsKey = v; ctx.redraw(); });
    },
    draw(ctx) {
      const s = ctx.state, P = ECO.pal();
      if (s.view === 'table') return ECO.tableSheet(ctx, IN_SPEC);
      let out = '', y = 10;
      if (s.nameLine) { out += T(30, y + 16, 'Name:', { size: 16, weight: 600 }) + ECO.blank(84, y + 18, 480) + T(600, y + 16, 'Date:', { size: 16, weight: 600 }) + ECO.blank(648, y + 18, 320); y += 46; }
      const b = ECO.textBlock(30, y + 16, 'For each scenario, name the interaction and write its effect on each species (the first-named species, then the second).', 940, { size: 16 }); out += b.svg; y += b.h + 14;
      if (s.symbols || s.bank) {
        const bh = (s.symbols ? 32 : 0) + (s.bank ? 32 : 0) + 14;
        out += ECO.box(30, y, 940, bh, { fill: P.ex ? '#fff' : '#f4f6fe', r: 12, shadow: false });
        let yy = y + 28;
        if (s.symbols) { out += T(48, yy, '+ = the species benefits   ·   − = the species is harmed   ·   0 = the species is not affected', { size: 15.5, weight: 600 }); yy += 32; }
        if (s.bank) { const names = [...new Set(s.scen.map((x) => String(x.a || '').replace(/\s*\(.*\)\s*$/, '')).filter(Boolean))].sort(); out += T(48, yy, 'Word bank:  ' + names.join('   •   '), { size: 15.5 }); }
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
        s.scen.forEach((sc, i) => { out += T(30 + (i >= half ? 470 : 0), y + 56 + (i % half) * 23, `${i + 1}.  ${sc.a}`, { size: 14.5 }); });
        y += 66 + half * 23;
      }
      return { w: 1000, h: y, body: out };
    },
    csv(ctx) { const s = ctx.state; return s.view === 'table' ? ECO.tableCsv(ctx, IN_SPEC) : ECO.csv([['No.', 'Scenario', 'Answer'], ...s.scen.map((x, i) => [i + 1, x.q, x.a])]); },
  });

  /* ======================= 2. Niches & competition ======================= */
  function barnacle(x, y, sz, P, fill) {
    return `<path d="M${x - sz},${y} L${x - sz * 0.45},${y - sz * 1.05} L${x + sz * 0.45},${y - sz * 1.05} L${x + sz},${y} Z" fill="${fill}" stroke="${P.ink}" stroke-width="1.2" stroke-linejoin="round"/><path d="M${x - sz * 0.3},${y - sz * 1.05} L${x},${y - sz * 0.7} L${x + sz * 0.3},${y - sz * 1.05}" fill="none" stroke="${P.ink}" stroke-width="1"/>`;
  }
  ECO.register({
    tab: 'community', id: 'niches', name: 'Niches and competition',
    intro: 'Show how competition shrinks a fundamental niche to a realized niche (Connell’s barnacles), or draw overlapping resource-use curves.',
    src: SRC('Concept 54.1, Figures 54.2 and 54.3 (resource partitioning; Connell 1961, barnacles Chthamalus and Balanus)'),
    defaults: () => ({ _v: 1, title: 'Fundamental and realized niches', view: 'barnacles', sp: [{ n: 'Species A', m: 35, w: 13 }, { n: 'Species B', m: 65, w: 13 }], axis: 'Resource gradient (for example, prey size or perch height)', shade: true }),
    ui(el, ctx) {
      const s = ctx.state, u = ECO.ui;
      const a = u.section(el, 'View');
      u.seg(a, '', s.view, [['barnacles', 'Connell’s barnacles'], ['curves', 'Resource-use curves']], (v) => { s.view = v; if (v === 'curves' && s.title === 'Fundamental and realized niches') s.title = 'Resource partitioning'; if (v === 'barnacles' && s.title === 'Resource partitioning') s.title = 'Fundamental and realized niches'; ctx.rebuild(); });
      if (s.view === 'barnacles') { u.note(a, 'Campbell, Figure 54.3: when Balanus was removed, Chthamalus spread into the lower area. Competition makes the realized niche of Chthamalus much smaller than its fundamental niche.'); return; }
      const b = u.section(el, 'Species');
      u.text(b, 'Label for the x-axis', s.axis, (v) => { s.axis = v; ctx.redraw(); });
      u.grid(b, [{ key: 'n', label: 'Name' }, { key: 'm', label: 'Centre (0–100)', type: 'num' }, { key: 'w', label: 'Spread', type: 'num' }], s.sp, () => ctx.redraw(), { min: 1, blankRow: () => ({ n: 'Species ' + String.fromCharCode(65 + s.sp.length), m: 50, w: 12 }), addLabel: '+ Add species' });
      u.check(b, 'Shade where niches overlap (competition)', s.shade, (v) => { s.shade = v; ctx.redraw(); });
      u.note(b, 'Move the centres closer to show strong competition. Two species with identical niches cannot coexist permanently (competitive exclusion).');
    },
    draw(ctx) {
      const s = ctx.state, P = ECO.pal();
      let out = '';
      if (s.view === 'curves') {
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
      }
      // Connell's barnacles: two rock panels
      const panel = (x, title, chth, bal, sub) => {
        const w = 440, top = 30, hi = 150, lo = 300, bottom = 400;
        let o = `<rect x="${x}" y="${top}" width="${w}" height="${bottom - top}" fill="${P.ex ? '#fff' : '#e9e4f5'}" stroke="${P.ink}" stroke-width="2"/>`;
        o += `<rect x="${x}" y="${lo}" width="${w}" height="${bottom - lo}" fill="${P.ex ? '#f1f1f1' : P.COL.sky}" stroke="${P.ink}" stroke-width="2"/>`;
        o += `<path d="M${x} ${lo} q 27.5 -10 55 0 t 55 0 t 55 0 t 55 0 t 55 0 t 55 0 t 55 0 t 55 0" fill="none" stroke="${P.ink}" stroke-width="1.5"/>`;
        o += ECO.line(x, hi, x + w, hi, { color: P.ink, w: 1.5, dash: '8 5' }) + T(x + w - 8, hi - 8, 'High tide', { size: 14, anchor: 'end', weight: 600 });
        o += T(x + w - 8, lo - 10, 'Low tide', { size: 14, anchor: 'end', weight: 600 }) + T(x + w / 2, 360, 'Ocean', { size: 15, anchor: 'middle', weight: 600 });
        const r = ECO.rng(x + 11);
        // keep barnacles clear of the tide labels and of each other
        const busy = [[x + w - 95, hi - 28, x + w, hi + 6], [x + w - 90, lo - 30, x + w, lo]];
        const pts = [];
        const place = (y0, y1, n, fill) => {
          let q = '';
          for (let i = 0, tries = 0; i < n && tries < 2000; tries++) {
            const bx = x + 160 + r() * (w - 180), by = y0 + 12 + r() * (y1 - y0 - 14);
            if (busy.some(b => bx > b[0] - 12 && bx < b[2] + 12 && by > b[1] - 10 && by < b[3] + 10)) continue;
            if (pts.some(p => Math.hypot(p[0] - bx, p[1] - by) < 22)) continue;
            pts.push([bx, by]); q += barnacle(bx, by, 9, P, fill); i++;
          }
          return q;
        };
        if (chth) o += place(chth[0], chth[1], chth[2], P.ex ? '#fff' : P.COL.peach);
        if (bal) o += place(bal[0], bal[1], bal[2], P.ex ? '#9a9a9a' : P.COL.lavD);
        o += T(x + w / 2, bottom + 30, title, { size: 18, weight: 800, anchor: 'middle', head: true });
        o += ECO.textBlock(x + w / 2, bottom + 54, sub, w - 20, { size: 14.5, anchor: 'middle' }).svg;
        return o;
      };
      out += panel(30, 'Balanus present', [56, 196, 24], [204, 298, 26], 'Chthamalus is found higher on the rocks; Balanus occupies the lower zone.');
      out += panel(530, 'Balanus removed', [56, 298, 44], null, 'Chthamalus spreads into the region formerly occupied by Balanus.');
      const br = (x, y0, y1, label) => `<path d="M${x},${y0} h-10 V${y1} h10" fill="none" stroke="${P.ink}" stroke-width="2"/>` + ECO.textBlock(x - 16, (y0 + y1) / 2 - 8, label, 92, { size: 13.5, anchor: 'end', weight: 600 }).svg;
      out += br(180, 60, 198, 'Chthamalus realized niche');
      out += br(180, 206, 296, 'Balanus realized niche');
      out += br(680, 60, 296, 'Chthamalus fundamental niche');
      out += barnacle(330, 524, 10, P, P.ex ? '#fff' : P.COL.peach) + T(348, 522, 'Chthamalus', { size: 14.5, italic: true });
      out += barnacle(530, 524, 10, P, P.ex ? '#9a9a9a' : P.COL.lavD) + T(548, 522, 'Balanus', { size: 14.5, italic: true });
      return { w: 1000, h: 540, body: out };
    },
  });

  /* ======================= 3. Species diversity ======================= */
  const shannon = (counts) => { const N = counts.reduce((a, b) => a + b, 0); return N ? -counts.filter((c) => c > 0).reduce((a, c) => a + (c / N) * Math.log(c / N), 0) : 0; };
  const simpson = (counts) => { const N = counts.reduce((a, b) => a + b, 0); return N > 1 ? 1 - counts.reduce((a, c) => a + c * (c - 1), 0) / (N * (N - 1)) : 0; };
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
        const wr = s.rows.map((r, i) => { const p = N ? C[i] / N : 0; return [r.sp, fmt(C[i], 0), p ? p.toFixed(3) : '0', p ? Math.log(p).toFixed(3).replace('-', '−') : '—', p ? (p * Math.log(p)).toFixed(3).replace('-', '−') : '0']; });
        out += T(30, hgt, `Worked calculation for ${ECO.plain(name)}`, { size: 17, weight: 800, head: true });
        const t2 = ECO.sheetTable(30, hgt + 14, [{ label: 'Species', w: 130, align: 'middle' }, { label: 'Number', w: 130, align: 'middle' }, { label: 'p (relative abundance)', w: 200, align: 'middle' }, { label: 'ln p', w: 150, align: 'middle' }, { label: 'p ln p', w: 150, align: 'middle' }], wr, { size: 13.5, zebra: true });
        out += t2.svg;
        const sum = C.reduce((acc, c) => acc + (N && c ? (c / N) * Math.log(c / N) : 0), 0);
        out += T(30, hgt + 14 + t2.h + 28, `H = −(sum of p ln p) = −(${sum.toFixed(3).replace('-', '−')}) = ${(-sum).toFixed(2)}`, { size: 16, weight: 700 });
        hgt += t2.h + 60;
      }
      return { w: 1000, h: hgt, body: out };
    },
    csv(ctx) { const s = ctx.state; const A = s.rows.map((r) => +r.a || 0), B = s.rows.map((r) => +r.b || 0), NA = A.reduce((x, y) => x + y, 0), NB = B.reduce((x, y) => x + y, 0); return ECO.csv([['Species', s.names[0] + ' count', s.names[0] + ' p', s.names[1] + ' count', s.names[1] + ' p'], ...s.rows.map((r, i) => [r.sp, A[i], NA ? (A[i] / NA).toFixed(4) : 0, B[i], NB ? (B[i] / NB).toFixed(4) : 0]), ['Shannon H', '', shannon(A).toFixed(3), '', shannon(B).toFixed(3)], ['Simpson 1-D', '', simpson(A).toFixed(3), '', simpson(B).toFixed(3)]]); },
  });

  /* ======================= 4. Stability & disturbance ======================= */
  ECO.register({
    tab: 'community', id: 'stability', name: 'Stability and disturbance',
    intro: 'Show how communities resist and recover from a disturbance, or graph the intermediate disturbance hypothesis.',
    src: SRC('Concept 54.2 (diversity and community stability, Cedar Creek) and Concept 54.3 (intermediate disturbance hypothesis, Figure 54.24). Curves are schematic'),
    defaults: () => ({ _v: 1, title: 'Community response to a disturbance', view: 'response', a: { n: 'Higher-diversity community', drop: 25, rec: 20 }, b: { n: 'Lower-diversity community', drop: 60, rec: 55 }, terms: true, reasons: true }),
    ui(el, ctx) {
      const s = ctx.state, u = ECO.ui;
      const v = u.section(el, 'View');
      u.seg(v, '', s.view, [['response', 'Resistance and resilience'], ['idh', 'Intermediate disturbance']], (x) => { s.view = x; if (x === 'idh' && s.title === 'Community response to a disturbance') s.title = 'The intermediate disturbance hypothesis'; if (x === 'response' && s.title === 'The intermediate disturbance hypothesis') s.title = 'Community response to a disturbance'; ctx.rebuild(); });
      if (s.view === 'idh') { u.check(v, 'Explain low, intermediate and high disturbance', s.reasons, (x) => { s.reasons = x; ctx.redraw(); }); return; }
      [['a', 'First community'], ['b', 'Second community']].forEach(([k, lab]) => {
        const c = u.section(el, lab);
        u.text(c, 'Name', s[k].n, (x) => { s[k].n = x; ctx.redraw(); });
        u.range(c, 'Drop in function (lower = more resistant)', s[k].drop, (x) => { s[k].drop = x; ctx.redraw(); }, { min: 0, max: 90, show: (x) => x + '%' });
        u.range(c, 'Recovery time (lower = more resilient)', s[k].rec, (x) => { s[k].rec = x; ctx.redraw(); }, { min: 5, max: 70 });
      });
      const t = u.section(el, 'Show');
      u.check(t, 'Label resistance and resilience', s.terms, (x) => { s.terms = x; ctx.redraw(); });
      u.note(t, 'Campbell: higher-diversity communities are generally more productive, better able to withstand and recover from stresses such as drought, and more stable year to year.');
    },
    draw(ctx) {
      const s = ctx.state, P = ECO.pal();
      let out = '';
      if (s.view === 'idh') {
        const ax = ECO.axes({ x: 90, y: 20, w: 850, h: 330, xmin: 0, xmax: 100, ymin: 0, ymax: 1.1, xticks: [], ystep: 5, xlabel: 'Level of disturbance (frequency and intensity)', ylabel: 'Species diversity', ylabelOff: 30, grid: false });
        out += ax.svg.replace(/<text[^>]*>0<\/text>/, '');
        const pts = []; for (let x = 0; x <= 100; x += 1) pts.push([ax.sx(x), ax.sy(0.15 + 0.85 * Math.exp(-0.5 * Math.pow((x - 50) / 19, 2)))]);
        out += ECO.series(pts, 0, { w: 4 });
        ['Low', 'Intermediate', 'High'].forEach((l, i) => { out += T(ax.sx(12 + i * 38), ax.y + ax.h + 22, l, { size: 15, weight: 700, anchor: 'middle' }); });
        let hgt = 420;
        if (s.reasons) {
          const R = [['Low disturbance', 'Competitively dominant species exclude less competitive ones.'], ['Intermediate disturbance', 'Habitats open up for less competitive species, but conditions rarely exceed their tolerances or recovery rates.'], ['High disturbance', 'Stresses exceed the tolerances of many species, or disturbance is so frequent that slow-growing or slow-colonizing species are excluded.']];
          R.forEach(([h, t], i) => { const x = 30 + i * 320; out += ECO.box(x, hgt, 300, 128, { fill: i === 1 ? P.fill('mint') : P.fill('lav'), r: 14 }); out += T(x + 16, hgt + 28, h, { size: 16, weight: 800, head: true }); out += ECO.textBlock(x + 16, hgt + 52, t, 268, { size: 14 }).svg; });
          hgt += 150;
        }
        return { w: 1000, h: hgt, body: out };
      }
      const ax = ECO.axes({ x: 90, y: 30, w: 850, h: 340, xmin: 0, xmax: 100, ymin: 0, ymax: 110, xticks: [], ystep: 500, xlabel: 'Time', ylabel: 'Community function (e.g. biomass production)', ylabelOff: 30, grid: false });
      out += ax.svg.replace(/<text[^>]*>0<\/text>/, '');
      const t0 = 20;
      const curve = (c) => { const pts = []; for (let t = 0; t <= 100; t += 0.5) { let v = 100; if (t >= t0) { const dt = t - t0; v = 100 - c.drop * Math.exp(-Math.pow(dt / Math.max(1, c.rec / 2.5), 1.6) * 1.2) * (dt < 2 ? dt / 2 : 1); } pts.push([ax.sx(t), ax.sy(v)]); } return pts; };
      [s.a, s.b].forEach((c, i) => { out += ECO.series(curve(c), i); });
      out += ECO.arrow(ax.sx(t0), ax.y - 6, ax.sx(t0), ax.y + 30, { w: 2.5 }) + T(ax.sx(t0), ax.y - 12, 'Disturbance', { size: 15, weight: 700, anchor: 'middle' });
      if (s.terms) {
        const c = s.b, yb = ax.sy(100 - c.drop * 0.93);
        out += `<path d="M${ax.sx(t0) - 18},${ax.sy(100)} V${yb}" stroke="${P.ink}" stroke-width="2" fill="none" marker-start="url(#${ECO.marker(P.ink)})" marker-end="url(#${ECO.marker(P.ink)})"/>`;
        out += T(ax.sx(t0) - 26, (ax.sy(100) + yb) / 2 + 5, 'Resistance', { size: 14.5, weight: 700, anchor: 'end', halo: '#fff' });
        const xr = ax.sx(Math.min(98, t0 + c.rec + 4));
        out += `<path d="M${ax.sx(t0 + 2)},${yb + 26} H${xr}" stroke="${P.ink}" stroke-width="2" fill="none" marker-start="url(#${ECO.marker(P.ink)})" marker-end="url(#${ECO.marker(P.ink)})"/>`;
        out += T((ax.sx(t0 + 2) + xr) / 2, yb + 48, 'Resilience (time to recover)', { size: 14.5, weight: 700, anchor: 'middle', halo: '#fff' });
      }
      out += ECO.legend(ax.x + 10, ax.y + ax.h + 70, [{ label: s.a.n, i: 0 }, { label: s.b.n, i: 1 }]).svg;
      let hgt = ax.y + ax.h + 86;
      if (s.terms) { out += ECO.textBlock(ax.x + 10, hgt + 10, 'Resistance: how little a community changes when disturbed. Resilience: how quickly it returns to its earlier state.', 840, { size: 14, fill: P.muted }).svg; hgt += 30; }
      return { w: 1000, h: hgt, body: out };
    },
  });

  /* ======================= 5. Trophic structure ======================= */
  const LVLN = ['Primary producers', 'Primary consumers', 'Secondary consumers', 'Tertiary consumers', 'Quaternary consumers'];
  const ROLE = ['Plant / alga', 'Herbivore', 'Carnivore', 'Carnivore', 'Carnivore'];
  const CTRL_PRE = {
    general: { name: 'General (Campbell Figure 54.22)', levels: ['Limiting nutrient supply', 'Primary producers', 'Primary consumers', 'Secondary consumers', 'Tertiary consumers'] },
    lake: { name: 'Lake Vesijärvi, Finland', levels: ['Nutrients', 'Cyanobacteria and algae', 'Zooplankton', 'Roach (fish)', 'Pike perch'] },
    grass: { name: 'Grassland with five trophic levels', levels: ['Soil nutrients', 'Grasses', 'Mice', 'Snakes', 'Raccoons', 'Bobcats'] },
  };
  const IMPACT = [
    { t: 'Foundation species', d: 'Large or abundant species with strong effects on the community; they often provide habitat or food and may be competitively dominant.', x: 'Trees; desert shrubs such as creosote; kelp. When chestnut blight killed American chestnuts, seven moth and butterfly species that fed on them became extinct.' },
    { t: 'Keystone species', d: 'Usually not abundant, but exert strong control on community structure through their pivotal ecological roles.', x: 'The sea star Pisaster limits a competitively dominant mussel and so maintains the diversity of an intertidal community.' },
    { t: 'Ecosystem engineers', d: 'Species that create or dramatically alter their physical environment.', x: 'Beavers fell trees, build dams and create ponds, turning forest into flooded wetland.' },
  ];
  const IM_SPEC = { cols: [{ key: 't', label: 'Type of species', w: 190, bold: true, short: true }, { key: 'd', label: 'Description', w: 380 }, { key: 'x', label: 'Example', w: 380 }], rowsKey: 'impact' };
  function predict(n, model, p, sign) {
    return [...Array(n).keys()].map((i) => {
      if (model === 'bottom') return i >= p ? sign : 0;
      if (i === 0 && p > 0) return null; // nutrients are not part of the top-down cascade as Campbell describes it
      return i <= p ? sign * ((p - i) % 2 ? -1 : 1) : 0;
    });
  }
  ECO.register({
    tab: 'community', id: 'trophic', name: 'Trophic structure',
    intro: 'Food chains labelled by trophic level, bottom-up and top-down control with a “what if?” predictor, and a table of species with large impacts.',
    src: SRC('Concept 54.2, Figures 54.16 and 54.17 (food chains and the Antarctic marine food web), 54.22 (bottom-up and top-down control) and 54.23; foundation and keystone species, ecosystem engineers'),
    defaults: () => ({ _v: 1, title: 'Trophic levels in food chains', view: 'chain', chains: [{ n: 'A terrestrial food chain', o: ['Grass', 'Grasshopper', 'Mouse', 'Snake', 'Hawk'] }, { n: 'A marine food chain', o: ['Phytoplankton', 'Krill', 'Fish', 'Squid', 'Sperm whale'] }], two: true, roles: true, preset: 'general', levels: CTRL_PRE.general.levels.slice(), cmode: 'compare', model: 'top', pert: 4, sign: 1, impact: IMPACT.map((x) => Object.assign({}, x)), blankCol: 'none', numbered: false, key: false }),
    ui(el, ctx) {
      const s = ctx.state, u = ECO.ui;
      const v = u.section(el, 'View');
      const titles = { chain: 'Trophic levels in food chains', control: 'Bottom-up and top-down control', impact: 'Species with a large impact on their community' };
      u.select(v, 'Diagram', s.view, [['chain', 'Food chains and trophic levels'], ['control', 'Bottom-up and top-down control'], ['impact', 'Foundation, keystone and engineer species']], (x) => { if (Object.values(titles).includes(s.title)) s.title = titles[x]; s.view = x; s.blankCol = 'none'; ctx.rebuild(); });
      if (s.view === 'impact') { ECO.tableControls(el, ctx, IM_SPEC); return; }
      if (s.view === 'chain') {
        s.chains.forEach((c, k) => {
          if (k === 1 && !s.two) return;
          const sec = u.section(el, k ? 'Second chain' : 'First chain');
          u.text(sec, 'Heading', c.n, (x) => { c.n = x; ctx.redraw(); });
          LVLN.slice().reverse().forEach((l) => { const i = LVLN.indexOf(l); u.text(sec, l, c.o[i], (x) => { c.o[i] = x; ctx.redraw(); }); });
        });
        const o = u.section(el, 'Show');
        u.check(o, 'Show a second chain beside the first', s.two, (x) => { s.two = x; ctx.rebuild(); });
        u.check(o, 'Label roles (plant, herbivore, carnivore)', s.roles, (x) => { s.roles = x; ctx.redraw(); });
        u.note(o, 'Leave a box empty for a shorter chain. Decomposers, which consume remains from every level, are not shown.');
        return;
      }
      const a = u.section(el, 'Levels (bottom to top)');
      u.select(a, 'Start from', s.preset, Object.entries(CTRL_PRE).map(([k, p]) => [k, p.name]), (x) => { s.preset = x; s.levels = CTRL_PRE[x].levels.slice(); s.pert = s.levels.length - 1; ctx.rebuild(); });
      s.levels.forEach((l, i) => u.text(a, i === 0 ? 'Bottom (nutrients)' : `Trophic level ${i}`, l, (x) => { s.levels[i] = x; ctx.redraw(); }));
      const b = u.section(el, 'Diagram');
      u.seg(b, '', s.cmode, [['compare', 'Compare both models'], ['whatif', 'What if…?']], (x) => { s.cmode = x; ctx.rebuild(); });
      if (s.cmode === 'whatif') {
        u.seg(b, 'Model', s.model, [['bottom', 'Bottom-up'], ['top', 'Top-down']], (x) => { s.model = x; ctx.redraw(); });
        u.select(b, 'Change the abundance of', Math.min(s.pert, s.levels.length - 1), s.levels.map((l, i) => [i, ECO.plain(l)]), (x) => { s.pert = +x; ctx.redraw(); });
        u.seg(b, 'Change', s.sign, [[1, 'Increase'], [-1, 'Decrease']], (x) => { s.sign = +x; ctx.redraw(); });
        u.note(b, 'Bottom-up: a change spreads up to higher levels only. Top-down: it spreads down as alternating +/− effects (a trophic cascade).');
      }
    },
    draw(ctx) {
      const s = ctx.state, P = ECO.pal();
      let out = '';
      if (s.view === 'impact') return ECO.tableSheet(ctx, IM_SPEC);
      if (s.view === 'chain') {
        const rowH = 92, base = 20 + rowH * 4 + 26;
        LVLN.forEach((l, i) => {
          const y = base - i * rowH;
          out += `<rect x="0" y="${y - rowH / 2 + 4}" width="1000" height="${rowH - 8}" fill="${P.ex ? (i % 2 ? '#fff' : '#f2f2f2') : P.level(i + 1).f}" opacity="${P.ex ? 1 : 0.35}"/>`;
          out += T(24, y + 5, l, { size: 16, weight: 700, fill: P.ex ? '#111' : P.level(i + 1).s });
        });
        const cols = s.two ? [s.chains[0], s.chains[1]] : [s.chains[0]];
        cols.forEach((c, k) => {
          const cx = s.two ? 440 + k * 310 : 600;
          out += T(cx, base + rowH / 2 + 30, c.n, { size: 17, weight: 800, anchor: 'middle', head: true });
          let prev = null;
          c.o.forEach((name, i) => {
            if (!String(name || '').trim()) return;
            const y = base - i * rowH, w = Math.max(130, ECO.measure(name, 16, 600) + 34);
            out += ECO.box(cx - w / 2, y - 22, w, 44, { fill: P.level(i + 1).f, r: 12 });
            out += T(cx, y + 6, name, { size: 16, weight: 600, anchor: 'middle' });
            if (s.roles) out += T(cx + w / 2 + 10, y + 5, ROLE[i], { size: 13, italic: true, fill: P.muted });
            if (prev != null) out += ECO.arrow(cx, prev - 24, cx, y + 27, { w: 2.4 });
            prev = y;
          });
        });
        out += T(500, base + rowH / 2 + 58, 'Arrows trace the transfer of chemical energy in food from one trophic level to the next.', { size: 14, anchor: 'middle', fill: P.muted });
        return { w: 1000, h: base + rowH / 2 + 70, body: out };
      }
      const L = s.levels, n = L.length;
      const column = (x, w, model, preds) => {
        const bh = 50, gap = 26, top = 60, H = n * bh + (n - 1) * gap;
        let o = T(x + w / 2, 26, model === 'bottom' ? 'Bottom-up control' : 'Top-down control', { size: 20, weight: 800, anchor: 'middle', head: true });
        for (let i = 0; i < n; i++) {
          const y = top + (n - 1 - i) * (bh + gap);
          const pr = preds ? preds[i] : 0;
          const fill = pr == null ? '#f4f4f4' : preds && pr > 0 ? P.fill('mint') : preds && pr < 0 ? P.fill('rose') : i === 0 ? P.fill('sky') : P.level(Math.min(i, 5)).f;
          o += ECO.box(x + 70, y, w - 140, bh, { fill, r: 12 });
          o += T(x + w / 2 - (preds ? 30 : 0), y + bh / 2 + 6, L[i], { size: 15.5, weight: 600, anchor: 'middle' });
          if (preds) o += T(x + w - 84, y + bh / 2 + (pr ? 9 : 6), pr == null ? '–' : pr > 0 ? '↑' : pr < 0 ? '↓' : 'no change', { size: pr ? 26 : 13.5, weight: 800, anchor: 'end', fill: P.text });
          if (i > 0) o += ECO.arrow(x + 100, y + bh + gap - 2, x + 100, y + bh + 4, { w: 1.8 });
        }
        const ax0 = x + 34, ya = top + H, yb = top;
        o += model === 'bottom' ? ECO.blockArrow(ax0, ya, ax0, yb, 26) : ECO.blockArrow(ax0, yb, ax0, ya, 26);
        return { svg: o, h: top + H };
      };
      if (s.cmode === 'compare') {
        const a = column(20, 470, 'bottom'), b = column(510, 470, 'top');
        out += a.svg + b.svg;
        let y = a.h + 28;
        out += ECO.textBlock(30, y, 'Bottom-up: nutrient supply or the availability of food at lower levels limits the abundance of organisms at higher levels.', 440, { size: 14.5 }).svg;
        out += ECO.textBlock(520, y, 'Top-down: the abundance of organisms at higher levels controls the abundance of organisms at lower levels.', 440, { size: 14.5 }).svg;
        y += 60;
        out += T(500, y + 6, 'Large arrows show the direction of control. Small arrows show the transfer of food up the food chain.', { size: 13.5, anchor: 'middle', fill: P.muted });
        return { w: 1000, h: y + 20, body: out };
      }
      const p = Math.min(s.pert, n - 1), preds = predict(n, s.model, p, s.sign);
      const c = column(20, 600, s.model, preds);
      out += c.svg;
      const lines = [`If ${ECO.plain(L[p])} ${s.sign > 0 ? 'increase' : 'decrease'}:`];
      for (let i = n - 1; i >= 0; i--) { if (i === p) continue; const v = preds[i]; lines.push(`${ECO.plain(L[i])}: ${v == null ? 'not part of this model' : v > 0 ? 'increase' : v < 0 ? 'decrease' : 'no change'}`); }
      let y = 76;
      const boxH = 30 + lines.length * 26 + 64;
      out += ECO.box(650, 50, 330, boxH, { fill: P.ex ? '#fff' : '#f5f6fe', r: 14, shadow: false });
      lines.forEach((l, i) => { out += ECO.textBlock(668, y + i * 26, l, 300, { size: i ? 14.5 : 15.5, weight: i ? 400 : 800 }).svg; });
      y += lines.length * 26 + 8;
      out += ECO.textBlock(668, y, s.model === 'top' ? 'Effects move down the food chain as alternating +/− effects: a trophic cascade.' : 'Effects move up the food chain; changes at higher levels do not reach lower levels.', 300, { size: 13.5, fill: P.muted, italic: true }).svg;
      return { w: 1000, h: Math.max(c.h + 20, 50 + boxH + 20), body: out };
    },
    csv(ctx) { const s = ctx.state; if (s.view === 'impact') return ECO.tableCsv(ctx, IM_SPEC); if (s.view === 'chain') return ECO.csv([['Trophic level', ...s.chains.map((c) => c.n)], ...LVLN.map((l, i) => [l, ...s.chains.map((c) => c.o[i] || '')])]); const p = Math.min(s.pert, s.levels.length - 1); const b = predict(s.levels.length, 'bottom', p, s.sign), t = predict(s.levels.length, 'top', p, s.sign); const w = (v) => (v == null ? 'not in model' : v > 0 ? 'increase' : v < 0 ? 'decrease' : 'no change'); return ECO.csv([['Level (bottom to top)', 'Bottom-up prediction', 'Top-down prediction'], ...s.levels.map((l, i) => [l, w(b[i]), w(t[i])])]); },
  });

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
