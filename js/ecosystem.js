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
        const unit = +l.v === 1 && s.unit === 'individuals' ? 'individual' : s.unit; // 1 individual, 12 individuals
        const t2 = bv ? `(${i + 1}) ________ ${s.unit}` : `${fmt(l.v, 2)} ${unit}`;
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
})();
