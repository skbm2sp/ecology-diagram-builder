/* Ecology Diagram Builder — Ecosystem tab (Campbell Biology 12e, Chapter 55; food webs from Chapter 54). */
(function () {
  'use strict';
  const ECO = window.ECO, T = ECO.text, fmt = ECO.fmt;
  const SRC = (c) => `Based on <i>Campbell Biology</i> 12e, ${c}.`;

  /* ======================= 1. Food chains & webs ======================= */
  ECO.register(Object.assign(ECO.graphPanel({
    version: 1, legend: true, bands: true,
    note: 'Arrows point from the food to the eater: the direction energy flows.',
    connectHint: 'Tap the food first, then the organism that eats it.',
    templates: (make, arrange) => ({
      web: { name: 'Woodland edge food web', make: () => arrange(make('A woodland edge food web', [['Grass', 1], ['Oak tree', 1], ['Grasshopper', 2], ['Rabbit', 2], ['Mouse', 2], ['Caterpillar', 2], ['Frog', 3], ['Fox', 3], ['Blue tit', 3], ['Snake', 4], ['Hawk', 4]], [['Grass', 'Grasshopper'], ['Grass', 'Rabbit'], ['Grass', 'Mouse'], ['Oak tree', 'Mouse'], ['Oak tree', 'Caterpillar'], ['Grasshopper', 'Frog'], ['Rabbit', 'Fox'], ['Mouse', 'Fox'], ['Caterpillar', 'Blue tit'], ['Frog', 'Snake'], ['Mouse', 'Snake'], ['Blue tit', 'Hawk'], ['Snake', 'Hawk'], ['Mouse', 'Hawk']], { bands: true }), { Fox: 470, Snake: 420 }) },
      chain: { name: 'Grassland food chain', make: () => make('A grassland food chain', [['Grass', 1, 110, 280], ['Grasshopper', 2, 305, 280], ['Mouse', 3, 500, 280], ['Snake', 4, 695, 280], ['Hawk', 5, 885, 280]], [['Grass', 'Grasshopper'], ['Grasshopper', 'Mouse'], ['Mouse', 'Snake'], ['Snake', 'Hawk']]) },
      pond: { name: 'Pond food web', make: () => arrange(make('A pond food web', [['Algae', 1], ['Mosquito larvae', 2], ['Water fleas', 2], ['Tadpoles', 2], ['Small fish', 3], ['Dragonfly nymphs', 3], ['Frog', 3], ['Heron', 4]], [['Algae', 'Mosquito larvae'], ['Algae', 'Water fleas'], ['Algae', 'Tadpoles'], ['Mosquito larvae', 'Dragonfly nymphs'], ['Water fleas', 'Dragonfly nymphs'], ['Tadpoles', 'Dragonfly nymphs'], ['Mosquito larvae', 'Small fish'], ['Water fleas', 'Small fish'], ['Dragonfly nymphs', 'Frog'], ['Small fish', 'Heron'], ['Frog', 'Heron']], { bands: true })) },
      blank: { name: 'Blank sheet', make: () => make('Untitled food web', [], [], { bands: true }) },
    }),
    panel: {
      tab: 'ecosystem', id: 'food-web', name: 'Food chains and webs',
      intro: 'Build food chains and food webs. Drag organisms, draw arrows for energy flow and sort them into trophic level bands. Blank out names for exam questions.',
      src: SRC('Concept 54.2 (food chains and food webs, Figures 54.16 and 54.17) and Concept 55.1. Template organisms are typical examples, not data from a study'),
    },
  })));

  /* ======================= 2. Ecological pyramids ======================= */
  const PYR = {
    energy: { name: 'Energy: idealized 10% pyramid (Figure 55.10)', title: 'An idealized pyramid of energy', kind: 'energy', unit: 'J', sun: true, levels: [['Primary producers', '', 10000], ['Primary consumers', '', 1000], ['Secondary consumers', '', 100], ['Tertiary consumers', '', 10]] },
    bog: { name: 'Biomass: Florida bog (Figure 55.11a)', title: 'Pyramid of biomass for a Florida bog', kind: 'biomass', unit: 'g/m²', sun: false, levels: [['Primary producers', '', 809], ['Primary consumers', '', 37], ['Secondary consumers', '', 11], ['Tertiary consumers', '', 1.5]] },
    channel: { name: 'Biomass: English Channel, inverted (Figure 55.11b)', title: 'Inverted pyramid of biomass, English Channel', kind: 'biomass', unit: 'g/m²', sun: false, levels: [['Primary producers', 'phytoplankton', 4], ['Primary consumers', 'zooplankton', 21]] },
    numbers: { name: 'Numbers: grassland (sample values)', title: 'Pyramid of numbers for a grassland', kind: 'numbers', unit: 'individuals', sun: false, levels: [['Producers', 'grass plants', 1500000], ['Primary consumers', 'grasshoppers', 200000], ['Secondary consumers', 'spiders and frogs', 90000], ['Tertiary consumers', 'birds', 10]] },
    tree: { name: 'Numbers: one tree, inverted (sample values)', title: 'Pyramid of numbers for an oak tree', kind: 'numbers', unit: 'individuals', sun: false, levels: [['Producer', 'oak tree', 1], ['Primary consumers', 'caterpillars', 2000], ['Secondary consumers', 'small birds', 12]] },
  };
  const toLevels = (p) => p.levels.map(([name, org, v]) => ({ name, org, v }));
  ECO.register({
    tab: 'ecosystem', id: 'pyramids', name: 'Ecological pyramids',
    intro: 'Pyramids of energy, biomass and numbers. Draw them stepped or to scale, show the percentage passed on, and blank out labels for exam questions.',
    src: SRC('Concept 55.3, Figures 55.10 (idealized pyramid of energy) and 55.11 (pyramids of biomass: Florida bog and English Channel). Pyramid-of-numbers presets are sample values'),
    defaults: () => ({ _v: 1, title: PYR.energy.title, preset: 'energy', kind: 'energy', unit: 'J', sun: true, levels: toLevels(PYR.energy), scale: false, pct: true, blanks: 'none', key: false }),
    ui(el, ctx) {
      const s = ctx.state, u = ECO.ui;
      const a = u.section(el, 'Start from');
      u.select(a, 'Example', s.preset, Object.entries(PYR).map(([k, v]) => [k, v.name]), (v) => { const p = PYR[v]; Object.assign(s, { preset: v, title: p.title, kind: p.kind, unit: p.unit, sun: p.sun, levels: toLevels(p), pct: p.kind !== 'numbers' }); ctx.rebuild(); });
      const r = u.row(a);
      u.select(r, 'Pyramid of', s.kind, [['energy', 'Energy'], ['biomass', 'Biomass'], ['numbers', 'Numbers']], (v) => { s.kind = v; ctx.redraw(); });
      u.text(r, 'Unit', s.unit, (v) => { s.unit = v; ctx.redraw(); });
      const b = u.section(el, 'Levels (bottom first)');
      u.grid(b, [{ key: 'name', label: 'Level' }, { key: 'org', label: 'Organisms' }, { key: 'v', label: 'Value', type: 'num' }], s.levels, () => ctx.redraw(), { blankRow: () => ({ name: 'Next level', org: '', v: s.levels.length ? Math.round((+s.levels[s.levels.length - 1].v || 0) / 10 * 100) / 100 : 100 }), addLabel: '+ Add level on top' });
      const c = u.section(el, 'Drawing');
      u.check(c, 'Bars to scale (width proportional to value)', s.scale, (v) => { s.scale = v; ctx.redraw(); });
      u.check(c, 'Show % passed to the next level', s.pct, (v) => { s.pct = v; ctx.redraw(); });
      if (s.kind === 'energy') u.check(c, 'Show sunlight reaching the producers (1,000,000 J)', s.sun, (v) => { s.sun = v; ctx.redraw(); });
      u.note(c, 'Campbell: trophic efficiencies range from roughly 5% to 20%, about 10% on average. Pyramids of numbers and some biomass pyramids can be inverted; energy pyramids cannot.');
      const d = u.section(el, 'Exam question');
      u.select(d, 'Blank out', s.blanks, [['none', 'Nothing'], ['names', 'Level names (letters)'], ['values', 'Values (numbers)'], ['both', 'Both']], (v) => { s.blanks = v; ctx.redraw(); });
      u.check(d, 'Answer key under the pyramid', s.key, (v) => { s.key = v; ctx.redraw(); });
    },
    draw(ctx) {
      const s = ctx.state, P = ECO.pal(), lv = s.levels, n = lv.length;
      const bn = s.blanks === 'names' || s.blanks === 'both', bv = s.blanks === 'values' || s.blanks === 'both';
      const h = Math.min(96, 440 / Math.max(n, 1)), maxW = 600, cx = 420, base = 20 + h * n;
      const mx = Math.max(1e-9, ...lv.map((l) => +l.v || 0));
      let out = '';
      const key = [];
      lv.forEach((l, i) => {
        const w = s.scale ? Math.max(4, (maxW * (+l.v || 0)) / mx) : (maxW * (n - i)) / n;
        const y = base - (i + 1) * h, c = P.level(Math.min(i + 1, 5));
        out += `<rect x="${cx - w / 2}" y="${y}" width="${w}" height="${h}" fill="${c.f}" stroke="${P.ink}" stroke-width="${P.ex ? 1.6 : 2}"/>`;
        const letter = String.fromCharCode(65 + i);
        const t1 = bn ? letter : l.name + (l.org ? ` (${l.org})` : '');
        const t2 = bv ? `(${i + 1}) ________ ${s.unit}` : `${fmt(l.v, 2)} ${s.unit}`;
        if (bn) key.push([letter, l.name + (l.org ? ` (${l.org})` : '')]);
        if (bv) key.push([i + 1, `${fmt(l.v, 2)} ${s.unit}`]);
        const need = Math.max(ECO.measure(t1, 15, 700), ECO.measure(t2, 14)) + 24;
        const fits = need < w && h >= 42;
        const tx = fits ? cx : cx + w / 2 + 16, anchor = fits ? 'middle' : 'start';
        if (!fits) out += ECO.line(cx + w / 2 + 2, y + h / 2, tx - 4, y + h / 2, { color: P.muted, w: 1.2 });
        out += T(tx, y + h / 2 - (h >= 42 ? 3 : -5), t1, { size: 15, weight: 700, anchor });
        if (h >= 42) out += T(tx, y + h / 2 + 17, t2, { size: 14, anchor });
        if (s.pct && i > 0 && !bv) {
          const prev = +lv[i - 1].v, v = +l.v;
          if (prev > 0 && Number.isFinite(v)) {
            const p = (v / prev) * 100, ptxt = (p < 1 ? p.toFixed(2) : p < 10 ? p.toFixed(1) : Math.round(p)) + '%';
            const px = 900, py = y + h;
            out += ECO.arrow(px, py + h * 0.32, px, py - h * 0.32, { w: 2, color: P.ex ? '#111' : P.COL.mintD }) + T(px + 12, py + 5, ptxt, { size: 15, weight: 700, fill: P.ex ? '#111' : P.COL.mintD });
          }
        }
      });
      let y = base + 12;
      if (s.pct && n > 1 && !bv) out += ECO.textBlock(905, base - n * h + 4, s.kind === 'energy' ? 'Energy passed to the next level' : 'As a % of the level below', 125, { size: 13, fill: P.muted, anchor: 'middle' }).svg;
      if (s.kind === 'energy' && s.sun) {
        out += `<rect x="${cx - maxW / 2 - 20}" y="${y + 18}" width="${maxW + 40}" height="34" rx="17" fill="${P.ex ? '#fff' : P.COL.butter}" stroke="${P.ink}" stroke-width="1.6"/>`;
        out += T(cx, y + 41, `1,000,000 ${s.unit} of sunlight`, { size: 15, weight: 700, anchor: 'middle' });
        y += 62;
      }
      y += 26;
      if (s.key && key.length) {
        out += ECO.line(30, y, 970, y, { color: P.grid, w: 1.5 }) + T(30, y + 26, 'Answer key', { size: 16, weight: 700, head: true });
        key.sort((a, b) => (typeof a[0] === 'number') - (typeof b[0] === 'number'));
        key.forEach(([a, b], i) => { out += T(30 + (i % 2) * 470, y + 52 + Math.floor(i / 2) * 23, `${a}   ${b}`, { size: 14.5 }); });
        y += 60 + Math.ceil(key.length / 2) * 23;
      }
      return { w: 1000, h: y, body: out };
    },
    csv(ctx) { const s = ctx.state; return ECO.csv([['Level', 'Organisms', `Value (${s.unit})`, '% of level below'], ...s.levels.map((l, i) => [l.name, l.org, l.v, i && +s.levels[i - 1].v ? ((+l.v / +s.levels[i - 1].v) * 100).toFixed(2) : ''])]); },
  });

  /* ======================= 3. Energy transfer ======================= */
  const MARSH = [['Solar radiation', 600000], ['Gross grass production', 34580], ['Net grass production', 6585], ['Gross insect production', 305], ['Net insect production', 81], ['Detritus leaving marsh', 3671]];
  ECO.register({
    tab: 'ecosystem', id: 'energy', name: 'Energy transfer',
    intro: 'How energy is partitioned in one consumer, how little passes up a food chain, and how gross and net production are related.',
    src: SRC('Concepts 55.2 and 55.3, Figure 55.9 (energy partitioning in a caterpillar) and the Scientific Skills Exercise (Teal 1962, Georgia salt marsh)'),
    defaults: () => ({ _v: 1, title: 'Energy partitioning within a link of the food chain', view: 'budget', org: 'caterpillar', food: 'Plant material', I: 200, F: 100, R: 67, unit: 'J', npp: 10000, eff: 10, nlev: 4, names: ['Primary producers', 'Primary consumers', 'Secondary consumers', 'Tertiary consumers', 'Quaternary consumers'], gpp: 1000, ra: 550, rh: 380, punit: 'g C/m²/yr', marsh: MARSH.map(([n, v]) => ({ n, v })), showCalc: true }),
    ui(el, ctx) {
      const s = ctx.state, u = ECO.ui;
      const v = u.section(el, 'View');
      const titles = { budget: 'Energy partitioning within a link of the food chain', chain: 'Energy transfer along a food chain', prod: 'Gross and net production', marsh: 'Energy flow in a Georgia salt marsh' };
      u.select(v, 'Diagram', s.view, [['budget', 'One consumer’s energy budget'], ['chain', 'Trophic efficiency along a chain'], ['prod', 'GPP, NPP and NEP'], ['marsh', 'Salt marsh data (Teal 1962)']], (x) => { if (Object.values(titles).includes(s.title)) s.title = titles[x]; s.view = x; ctx.rebuild(); });
      if (s.view === 'budget') {
        const a = u.section(el, 'Values');
        const r = u.row(a);
        u.text(r, 'Consumer', s.org, (x) => { s.org = x; ctx.redraw(); });
        u.text(r, 'Food', s.food, (x) => { s.food = x; ctx.redraw(); });
        u.num(a, 'Energy in food eaten (ingested)', s.I, (x) => { s.I = x; ctx.redraw(); }, { min: 0 });
        u.num(a, 'Lost in feces (not assimilated)', s.F, (x) => { s.F = x; ctx.redraw(); }, { min: 0 });
        u.num(a, 'Used in cellular respiration', s.R, (x) => { s.R = x; ctx.redraw(); }, { min: 0 });
        u.text(a, 'Unit', s.unit, (x) => { s.unit = x; ctx.redraw(); });
        u.check(a, 'Show the calculation', s.showCalc, (x) => { s.showCalc = x; ctx.redraw(); });
        u.note(a, 'Growth (new biomass) = ingested − feces − respiration. Typical production efficiencies (Campbell): birds and mammals 1–3%, fishes about 10%, insects and microorganisms 40% or more.');
      } else if (s.view === 'chain') {
        const a = u.section(el, 'Values');
        u.num(a, 'Net primary production entering the chain (J)', s.npp, (x) => { s.npp = x; ctx.redraw(); }, { min: 1 });
        u.range(a, 'Trophic efficiency', s.eff, (x) => { s.eff = x; ctx.redraw(); }, { min: 1, max: 30, show: (x) => x + '%' });
        u.range(a, 'Number of trophic levels', s.nlev, (x) => { s.nlev = x; ctx.redraw(); }, { min: 2, max: 5 });
        u.note(a, 'Campbell: trophic efficiency is about 10% on average (roughly 5–20%), so only about 0.1% of the energy fixed by photosynthesis reaches a tertiary consumer.');
      } else if (s.view === 'prod') {
        const a = u.section(el, 'Values');
        u.num(a, 'Gross primary production (GPP)', s.gpp, (x) => { s.gpp = x; ctx.redraw(); }, { min: 0 });
        u.num(a, 'Respiration by primary producers (Ra)', s.ra, (x) => { s.ra = x; ctx.redraw(); }, { min: 0 });
        u.num(a, 'Respiration by consumers and decomposers (Rh)', s.rh, (x) => { s.rh = x; ctx.redraw(); }, { min: 0 });
        u.text(a, 'Unit', s.punit, (x) => { s.punit = x; ctx.redraw(); });
        u.note(a, 'NPP = GPP − Ra. NEP = GPP − total ecosystem respiration (Ra + Rh). The default values are sample numbers.');
      } else {
        const a = u.section(el, 'Data, kcal/(m²·yr)');
        u.grid(a, [{ key: 'n', label: 'Form of energy', readonly: true }, { key: 'v', label: 'Amount', type: 'num' }], s.marsh, () => ctx.redraw(), { fixed: true });
        u.check(a, 'Show the worked answers', s.showCalc, (x) => { s.showCalc = x; ctx.redraw(); });
      }
    },
    draw(ctx) {
      const s = ctx.state, P = ECO.pal();
      let out = '';
      if (s.view === 'budget') {
        const I = +s.I || 0, F = +s.F || 0, R = +s.R || 0, A = I - F, G = I - F - R;
        if (I <= 0 || A < 0 || G < 0) { out += ECO.box(200, 40, 600, 100, { fill: P.ex ? '#fff' : '#fff1f1', r: 14 }) + ECO.textBlock(500, 84, 'Check the numbers: feces plus respiration cannot be more than the energy eaten.', 540, { size: 17, anchor: 'middle', weight: 600 }).svg; return { w: 1000, h: 170, body: out }; }
        const k = 120 / I, wI = I * k, wF = Math.max(F * k, 3), wA = Math.max(A * k, 3), wR = Math.max(R * k, 3), wG = Math.max(G * k, 3);
        // plant material in (left) -> junction
        const fillA = P.ex ? '#fff' : P.COL.lav, fillF = P.ex ? '#e5e5e5' : P.COL.soil, fillR = P.ex ? '#fff' : P.COL.rose, fillG = P.ex ? '#cfcfcf' : P.COL.mint;
        out += ECO.box(30, 150 - 46, 190, 92 > wI ? 92 : wI, { fill: P.fill('mint'), r: 14 });
        out += ECO.textBlock(125, 140, `${s.food} eaten by ${s.org}`, 170, { size: 15, weight: 700, anchor: 'middle' }).svg;
        out += T(125, 190, `${fmt(I)} ${s.unit}`, { size: 18, weight: 800, anchor: 'middle', head: true });
        out += ECO.blockArrow(232, 150, 420, 150, wA, { fill: fillA });
        out += T(236, 150 - wA / 2 - 10, 'Assimilated', { size: 14.5, weight: 700 });
        out += wA >= 26 ? T(290, 150 + 6, `${fmt(A)} ${s.unit}`, { size: 14.5, weight: 700, anchor: 'middle' }) : T(236, 150 + wA / 2 + 22, `${fmt(A)} ${s.unit}`, { size: 14.5, weight: 700 });
        out += ECO.blockArrow(125, 214, 125, 360, wF, { fill: fillF });
        out += T(125, 390, 'Feces (not assimilated)', { size: 15, weight: 700, anchor: 'middle' }) + T(125, 412, `${fmt(F)} ${s.unit}`, { size: 15, weight: 700, anchor: 'middle' });
        // split assimilated
        out += ECO.blockArrow(436, 150 - Math.min(wA / 2, 30) + wR / 2, 610, 70, wR, { fill: fillR });
        out += ECO.blockArrow(436, 150 + Math.min(wA / 2, 30) - wG / 2, 610, 250, wG, { fill: fillG });
        out += ECO.box(620, 34, 210, 74, { fill: fillR, r: 14 }) + T(725, 64, 'Cellular respiration', { size: 15, weight: 700, anchor: 'middle' }) + T(725, 90, `${fmt(R)} ${s.unit} (lost as heat)`, { size: 14.5, anchor: 'middle' });
        out += ECO.box(620, 206, 210, 90, { fill: fillG, r: 14 }) + ECO.textBlock(725, 232, 'Growth (new biomass; secondary production)', 190, { size: 14.5, weight: 700, anchor: 'middle' }).svg + T(725, 284, `${fmt(G)} ${s.unit}`, { size: 16, weight: 800, anchor: 'middle', head: true });
        let y = 440;
        if (s.showCalc) {
          const pe = A ? (G / A) * 100 : 0;
          out += ECO.box(30, y, 940, 120, { fill: P.ex ? '#fff' : '#f5f6fe', r: 14, shadow: false });
          out += T(50, y + 32, `Assimilation = ingested − feces = ${fmt(I)} − ${fmt(F)} = ${fmt(A)} ${s.unit}`, { size: 16 });
          out += T(50, y + 62, `Production efficiency = growth ÷ assimilation × 100% = ${fmt(G)} ÷ ${fmt(A)} × 100% = ${fmt(pe, 1)}%`, { size: 16, weight: 700 });
          out += T(50, y + 92, `Share of the food’s energy used for growth = ${fmt(G)} ÷ ${fmt(I)} = ${fmt((G / I) * 100, 1)}%`, { size: 16 });
          y += 140;
        }
        return { w: 1000, h: y, body: out };
      }
      if (s.view === 'chain') {
        const n = s.nlev, e = s.eff / 100, bw = 150, gap = (940 - n * bw) / Math.max(1, n - 1);
        let v = +s.npp || 0;
        for (let i = 0; i < n; i++) {
          const x = 30 + i * (bw + gap), c = P.level(i + 1);
          const hh = 40 + 90 * Math.pow(e, i * 0.5);
          out += ECO.box(x, 40 + (130 - hh) / 2, bw, hh, { fill: c.f, r: 14 });
          out += ECO.textBlock(x + bw / 2, 40 + 65 - 8, s.names[i], bw - 14, { size: 14, weight: 700, anchor: 'middle' }).svg;
          out += T(x + bw / 2, 210, `${fmt(v, v < 1 ? 3 : 1)} J`, { size: 17, weight: 800, anchor: 'middle', head: true });
          out += T(x + bw / 2, 234, i === 0 ? '100% of NPP' : `${fmt(Math.pow(e, i) * 100, 4)}% of NPP`, { size: 13.5, anchor: 'middle', fill: P.muted });
          if (i < n - 1) {
            out += ECO.blockArrow(x + bw + 6, 105, x + bw + gap - 6, 105, Math.max(4, 22 * Math.pow(e, i * 0.4)), { fill: P.ex ? '#fff' : P.COL.lav });
            out += T(x + bw + gap / 2, 80, `${s.eff}%`, { size: 14.5, weight: 700, anchor: 'middle' });
            out += ECO.arrow(x + bw / 2, 250, x + bw / 2, 312, { w: 2.2, color: P.ex ? '#111' : P.COL.roseD });
            out += ECO.textBlock(x + bw / 2, 334, `${fmt(v * (1 - e), 1)} J not passed on (respiration as heat, feces, not eaten)`, bw + 10, { size: 12.5, anchor: 'middle' }).svg;
          }
          v *= e;
        }
        out += T(500, 420, `With ${s.eff}% trophic efficiency, ${fmt(100 - s.eff, 1)}% of the energy at each level is not transferred to the next.`, { size: 15, anchor: 'middle', weight: 600 });
        return { w: 1000, h: 440, body: out };
      }
      if (s.view === 'prod') {
        const G = +s.gpp || 0, Ra = +s.ra || 0, Rh = +s.rh || 0, NPP = G - Ra, NEP = G - Ra - Rh;
        const k = G > 0 ? 820 / G : 0, x0 = 140;
        const bar = (y, segs, label) => { let x = x0, o = T(x0 - 14, y + 30, label, { size: 16, weight: 800, anchor: 'end', head: true }); segs.forEach(([v, f, t]) => { const w = Math.max(0, v * k); if (w <= 0) return; o += `<rect x="${x}" y="${y}" width="${w}" height="50" fill="${f}" stroke="${P.ink}" stroke-width="1.8"/>`; if (w > 90) o += T(x + w / 2, y + 31, t, { size: 14, weight: 700, anchor: 'middle' }); else o += T(x + w / 2, y - 8, t, { size: 13, anchor: 'middle' }); x += w; }); return o; };
        if (NPP < 0 || NEP < -G) { out += T(500, 60, 'Respiration by producers cannot be larger than GPP.', { size: 16, anchor: 'middle', weight: 600 }); return { w: 1000, h: 100, body: out }; }
        out += bar(30, [[G, P.fill('mint'), `GPP ${fmt(G)}`]], 'GPP');
        out += bar(120, [[Ra, P.ex ? '#e5e5e5' : P.COL.rose, `Ra ${fmt(Ra)}`], [NPP, P.ex ? '#cfcfcf' : P.COL.mint, `NPP ${fmt(NPP)}`]], '');
        out += bar(210, [[Ra, P.ex ? '#e5e5e5' : P.COL.rose, `Ra ${fmt(Ra)}`], [Math.min(Rh, NPP), P.ex ? '#f2f2f2' : P.COL.peach, `Rh ${fmt(Rh)}`], [Math.max(NEP, 0), P.ex ? '#9a9a9a' : P.COL.sky, `NEP ${fmt(NEP)}`]], '');
        out += T(x0, 300, `Unit: ${s.punit}${+s.gpp === 1000 && +s.ra === 550 && +s.rh === 380 ? ' · sample values' : ''}`, { size: 13.5, fill: P.muted });
        let y = 336;
        out += ECO.box(30, y, 940, 136, { fill: P.ex ? '#fff' : '#f5f6fe', r: 14, shadow: false });
        out += T(50, y + 32, `NPP = GPP − Ra = ${fmt(G)} − ${fmt(Ra)} = ${fmt(NPP)} ${s.punit}`, { size: 16, weight: 700 });
        out += T(50, y + 62, `NEP = GPP − (Ra + Rh) = ${fmt(G)} − ${fmt(Ra + Rh)} = ${fmt(NEP)} ${s.punit}`, { size: 16, weight: 700 });
        out += ECO.textBlock(50, y + 92, NEP > 0 ? 'NEP is positive: the ecosystem is gaining biomass (storing carbon).' : NEP < 0 ? 'NEP is negative: the ecosystem is losing biomass (releasing more carbon than it fixes).' : 'NEP is zero: the ecosystem is neither gaining nor losing biomass.', 900, { size: 15 }).svg;
        return { w: 1000, h: y + 156, body: out };
      }
      // salt marsh
      const m = Object.fromEntries(s.marsh.map((r) => [r.n, +r.v || 0]));
      const rows = s.marsh.map((r) => [r.n, fmt(r.v, 0)]);
      const t = ECO.sheetTable(30, 10, [{ label: 'Form of energy', w: 260 }, { label: 'Amount, kcal/(m²·yr)', w: 190, align: 'middle' }], rows, { zebra: true, size: 14.5 });
      out += t.svg;
      out += T(30, t.h + 34, 'Data from J. M. Teal, Ecology 43:614–624 (1962), as given in Campbell.', { size: 13, italic: true, fill: P.muted });
      if (s.showCalc) {
        const S0 = m['Solar radiation'], GG = m['Gross grass production'], NG = m['Net grass production'], GI = m['Gross insect production'], NI = m['Net insect production'], D = m['Detritus leaving marsh'];
        const L = [
          ['Solar energy captured as gross primary production', `${fmt(GG)} ÷ ${fmt(S0)} × 100% = ${S0 ? fmt((GG / S0) * 100, 2) : '—'}%`],
          ['Solar energy captured as net primary production', `${fmt(NG)} ÷ ${fmt(S0)} × 100% = ${S0 ? fmt((NG / S0) * 100, 2) : '—'}%`],
          ['Energy lost by producers in respiration', `${fmt(GG)} − ${fmt(NG)} = ${fmt(GG - NG)} kcal/(m²·yr)`],
          ['Energy lost by insects in respiration', `${fmt(GI)} − ${fmt(NI)} = ${fmt(GI - NI)} kcal/(m²·yr)`],
          ['Net primary production leaving as detritus', `${fmt(D)} ÷ ${fmt(NG)} × 100% = ${NG ? fmt((D / NG) * 100, 1) : '—'}%`],
        ];
        let y = 20;
        out += T(520, y + 12, 'Worked answers', { size: 18, weight: 800, head: true });
        y += 40;
        L.forEach(([q, a]) => { const b = ECO.textBlock(520, y, q, 450, { size: 14.5, weight: 700 }); out += b.svg; y += b.h; out += T(520, y + 2, a, { size: 14.5 }); y += 32; });
        return { w: 1000, h: Math.max(t.h + 50, y), body: out };
      }
      return { w: 1000, h: t.h + 50, body: out };
    },
    csv(ctx) {
      const s = ctx.state;
      if (s.view === 'budget') { const A = s.I - s.F, G = s.I - s.F - s.R; return ECO.csv([['Quantity', 'Energy (' + s.unit + ')'], ['Ingested', s.I], ['Feces', s.F], ['Assimilated', A], ['Cellular respiration', s.R], ['Growth (secondary production)', G], ['Production efficiency (%)', A ? ((G / A) * 100).toFixed(1) : '']]); }
      if (s.view === 'chain') { const rows = [['Trophic level', 'Energy (J)', '% of NPP']]; let v = +s.npp; for (let i = 0; i < s.nlev; i++) { rows.push([s.names[i], v.toFixed(3), (Math.pow(s.eff / 100, i) * 100).toFixed(4)]); v *= s.eff / 100; } return ECO.csv(rows); }
      if (s.view === 'prod') return ECO.csv([['Quantity', s.punit], ['GPP', s.gpp], ['Ra', s.ra], ['NPP', s.gpp - s.ra], ['Rh', s.rh], ['NEP', s.gpp - s.ra - s.rh]]);
      return ECO.csv([['Form of energy', 'kcal/(m2 yr)'], ...s.marsh.map((r) => [r.n, r.v])]);
    },
  });

  /* ======================= 4. Biogeochemical cycles ======================= */
  ECO.register(Object.assign(ECO.graphPanel({
    version: 1, legend: true, bands: false, nodeWord: 'Reservoirs (letters A, B, C)', addTitle: 'Add a reservoir or organism group', placeholder: 'e.g. Groundwater', defaultGroup: 0,
    note: 'Arrows show the movement of the element between reservoirs.',
    templates: (make) => ({
      carbon: { name: 'Carbon cycle', make: () => make('The carbon cycle', [['CO_2 in atmosphere', 0, 500, 60], ['Terrestrial plants', 1, 180, 250], ['Phytoplankton', 1, 820, 250], ['Land consumers', 2, 180, 410], ['Aquatic consumers', 2, 820, 410], ['Decomposers and detritus', 9, 360, 530], ['Fossil fuels', 0, 680, 530]], [['CO_2 in atmosphere', 'Terrestrial plants', 'photosynthesis'], ['Terrestrial plants', 'CO_2 in atmosphere', 'cellular respiration'], ['CO_2 in atmosphere', 'Phytoplankton', 'photosynthesis'], ['Phytoplankton', 'CO_2 in atmosphere', 'cellular respiration'], ['Terrestrial plants', 'Land consumers', 'feeding'], ['Phytoplankton', 'Aquatic consumers', 'feeding'], ['Land consumers', 'Decomposers and detritus', 'death and wastes'], ['Aquatic consumers', 'Decomposers and detritus', 'death and wastes'], ['Decomposers and detritus', 'CO_2 in atmosphere', 'decomposition'], ['Fossil fuels', 'CO_2 in atmosphere', 'burning of fossil fuels and wood']]) },
      nitrogen: { name: 'Nitrogen cycle (terrestrial)', make: () => make('The nitrogen cycle', [['N_2 in atmosphere', 0, 500, 50], ['N fertilizers', 0, 870, 190], ['Animals', 2, 420, 190], ['Plants', 1, 500, 310], ['Decomposers', 9, 300, 380], ['Ammonium (NH_4^+)', 0, 140, 545], ['Nitrite (NO_2^-)', 0, 480, 545], ['Nitrate (NO_3^-)', 0, 820, 545]], [['N_2 in atmosphere', 'Ammonium (NH_4^+)', 'nitrogen fixation by bacteria', 90], ['N_2 in atmosphere', 'N fertilizers', 'industrial fixation'], ['N fertilizers', 'Nitrate (NO_3^-)', ''], ['Ammonium (NH_4^+)', 'Nitrite (NO_2^-)', 'nitrification'], ['Nitrite (NO_2^-)', 'Nitrate (NO_3^-)', 'nitrification'], ['Nitrate (NO_3^-)', 'Plants', 'assimilation'], ['Ammonium (NH_4^+)', 'Plants', 'assimilation', 50], ['Plants', 'Animals', 'feeding'], ['Plants', 'Decomposers', 'death'], ['Animals', 'Decomposers', 'death and wastes'], ['Decomposers', 'Ammonium (NH_4^+)', 'ammonification'], ['Nitrate (NO_3^-)', 'N_2 in atmosphere', 'denitrification by bacteria']]) },
      water: { name: 'Water cycle', make: () => make('The water cycle', [['Water vapour over the ocean', 0, 250, 80], ['Water vapour over land', 0, 750, 80], ['Ocean', 0, 220, 480], ['Land surface and plants', 1, 760, 330], ['Soil water and groundwater', 0, 620, 545]], [['Ocean', 'Water vapour over the ocean', 'evaporation from ocean'], ['Water vapour over the ocean', 'Ocean', 'precipitation over ocean'], ['Water vapour over the ocean', 'Water vapour over land', 'movement over land by wind'], ['Water vapour over land', 'Land surface and plants', 'precipitation over land'], ['Land surface and plants', 'Water vapour over land', 'evapotranspiration from land'], ['Land surface and plants', 'Soil water and groundwater', 'percolation through soil'], ['Land surface and plants', 'Ocean', 'runoff'], ['Soil water and groundwater', 'Ocean', 'groundwater flow']]) },
      phosphorus: { name: 'Phosphorus cycle', make: () => make('The phosphorus cycle', [['Sedimentary rocks', 0, 130, 60], ['Consumers', 2, 600, 60], ['Plants', 1, 600, 220], ['Soil PO_4^3-', 0, 300, 320], ['Dissolved PO_4^3- in water', 0, 560, 470], ['Plankton', 1, 870, 380], ['Sediments', 0, 130, 545]], [['Sedimentary rocks', 'Soil PO_4^3-', 'weathering of rocks'], ['Soil PO_4^3-', 'Plants', 'plant uptake of PO_4^3-'], ['Plants', 'Consumers', 'consumption'], ['Plants', 'Soil PO_4^3-', 'decomposition'], ['Consumers', 'Soil PO_4^3-', 'decomposition and excretion'], ['Soil PO_4^3-', 'Dissolved PO_4^3- in water', 'leaching and runoff'], ['Dissolved PO_4^3- in water', 'Plankton', 'uptake'], ['Plankton', 'Dissolved PO_4^3- in water', 'decomposition'], ['Dissolved PO_4^3- in water', 'Sediments', 'sedimentation'], ['Sediments', 'Sedimentary rocks', 'geologic uplift']]) },
      general: { name: 'General model of nutrient cycling', make: () => make('A general model of nutrient cycling', [['A: Living organisms, detritus', 1, 290, 120], ['B: Peat, coal, oil', 0, 800, 120], ['C: Atmosphere, soil, water', 0, 290, 450], ['D: Minerals in rocks', 0, 800, 450]], [['A: Living organisms, detritus', 'B: Peat, coal, oil', 'waterlogging, fossilization'], ['B: Peat, coal, oil', 'C: Atmosphere, soil, water', 'burning of fossil fuels', -60], ['C: Atmosphere, soil, water', 'A: Living organisms, detritus', 'nutrient uptake, photosynthesis'], ['A: Living organisms, detritus', 'C: Atmosphere, soil, water', 'respiration, decomposition, excretion'], ['D: Minerals in rocks', 'C: Atmosphere, soil, water', 'weathering, erosion'], ['C: Atmosphere, soil, water', 'D: Minerals in rocks', 'formation of sedimentary rock']]) },
      blank: { name: 'Blank sheet', make: () => make('Untitled cycle', [], []) },
    }),
    panel: {
      tab: 'ecosystem', id: 'cycles', name: 'Biogeochemical cycles',
      intro: 'Water, carbon, nitrogen and phosphorus cycles and Campbell’s general model of nutrient cycling. Every box and arrow can be moved, relabelled or blanked out.',
      src: SRC('Concept 55.4, Figure 55.13 (general model: A = organic, available; B = organic, unavailable; C = inorganic, available; D = inorganic, unavailable) and Figure 55.14 (water, carbon, nitrogen and phosphorus cycles)'),
    },
  })));

  /* ======================= 5. Cycle processes ======================= */
  const PROC = [
    { p: 'Photosynthesis', k: 'Biological', c: 'Carbon', d: 'Plants and phytoplankton take in CO_2 and convert the carbon to organic compounds.' },
    { p: 'Cellular respiration', k: 'Biological', c: 'Carbon', d: 'Producers and consumers return carbon to the atmosphere as CO_2.' },
    { p: 'Decomposition', k: 'Biological', c: 'Carbon, nitrogen, phosphorus', d: 'Decomposers break down detritus, returning nutrients to the soil, water and air.' },
    { p: 'Nitrogen fixation', k: 'Biological (also lightning and volcanoes)', c: 'Nitrogen', d: 'Certain bacteria convert N_2 to forms used to make organic nitrogen compounds.' },
    { p: 'Industrial fixation', k: 'Human activity', c: 'Nitrogen', d: 'Factories make nitrogen fertilizers from atmospheric N_2.' },
    { p: 'Ammonification', k: 'Biological', c: 'Nitrogen', d: 'Decomposers release ammonium (NH_4^+) from organic nitrogen.' },
    { p: 'Nitrification', k: 'Biological', c: 'Nitrogen', d: 'Nitrifying bacteria convert ammonium to nitrate (NO_3^-).' },
    { p: 'Denitrification', k: 'Biological', c: 'Nitrogen', d: 'Denitrifying bacteria convert nitrate to nitrogen gas (N_2).' },
    { p: 'Assimilation (uptake)', k: 'Biological', c: 'Nitrogen, phosphorus', d: 'Plants absorb NH_4^+, NO_3^- or PO_4^3- and use them to build organic compounds.' },
    { p: 'Transpiration', k: 'Biological', c: 'Water', d: 'Land plants move large volumes of water into the atmosphere.' },
    { p: 'Evaporation', k: 'Geochemical (physical)', c: 'Water', d: 'Solar energy turns liquid water into water vapour.' },
    { p: 'Condensation', k: 'Geochemical (physical)', c: 'Water', d: 'Water vapour condenses into clouds.' },
    { p: 'Precipitation', k: 'Geochemical (physical)', c: 'Water', d: 'Water falls back to the ocean and land.' },
    { p: 'Runoff and groundwater flow', k: 'Geochemical (physical)', c: 'Water, phosphorus', d: 'Surface water and groundwater return water, and dissolved nutrients, to the oceans.' },
    { p: 'Weathering of rocks', k: 'Geochemical', c: 'Phosphorus', d: 'Gradually adds phosphate (PO_4^3-) to the soil.' },
    { p: 'Sedimentation', k: 'Geochemical', c: 'Phosphorus, carbon', d: 'Material settles to the bottom of water bodies and, over geologic time, forms sedimentary rock.' },
    { p: 'Burning of fossil fuels and wood', k: 'Human activity', c: 'Carbon', d: 'Adds significant amounts of CO_2 to the atmosphere.' },
  ];
  const PR_SPEC = { cols: [{ key: 'p', label: 'Process', w: 200, bold: true, short: true }, { key: 'k', label: 'Driven by', w: 190, short: true }, { key: 'c', label: 'Cycle(s)', w: 160, short: true }, { key: 'd', label: 'What happens', w: 390 }] };
  ECO.register({
    tab: 'ecosystem', id: 'processes', name: 'Cycle processes',
    intro: 'A table of the biological and geochemical processes that move water and nutrients. Leave a column blank to make a worksheet.',
    src: SRC('Concept 55.4 (biological and geochemical processes cycle nutrients and water) and Figure 55.14. For the carbon cycle, organisms control most key steps; for the water cycle, physical processes such as evaporation control many key steps'),
    defaults: () => ({ _v: 1, title: 'Processes in biogeochemical cycles', rows: PROC.map((x) => Object.assign({}, x)), blankCol: 'none', numbered: true, key: false }),
    ui(el, ctx) { ECO.tableControls(el, ctx, PR_SPEC); },
    draw(ctx) { return ECO.tableSheet(ctx, Object.assign({ size: 14 }, PR_SPEC)); },
    csv(ctx) { return ECO.tableCsv(ctx, PR_SPEC); },
  });
})();
