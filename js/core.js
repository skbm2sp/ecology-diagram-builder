/* Ecology Diagram Builder — shared helpers: text, palette, SVG drawing, charts, tables, UI widgets, downloads. */
(function () {
  'use strict';
  const ECO = (window.ECO = window.ECO || {});
  ECO.panels = [];
  ECO.register = (p) => ECO.panels.push(p);
  ECO.style = 'colour'; // colour | pastel | exam
  ECO.textScale = 1; // 1, 1.15 or 1.3: every font size on the sheet is multiplied by this

  /* ---------- text ---------- */
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  ECO.esc = esc;

  // Chemical notation: CO_2, NH_4^+, NO_3^-, PO_4^3-  (unicode sub/superscripts are converted too)
  const SUB = '₀₁₂₃₄₅₆₇₈₉', SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
  function normal(s) {
    return String(s == null ? '' : s)
      .replace(/[₀-₉]+/g, (m) => '_' + [...m].map((c) => SUB.indexOf(c)).join(''))
      .replace(/[⁰¹²³⁴-⁹]*[⁺⁻]/g, (m) => '^' + [...m].map((c) => (c === '⁺' ? '+' : c === '⁻' ? '-' : SUP.indexOf(c))).join(''));
  }
  // split into [{t, s}] where s = 0 normal, -1 sub, 1 sup
  function segs(s) {
    s = normal(s);
    const out = [];
    const re = /_(\d+)|\^(\d*[+\-−])/g;
    let last = 0, m;
    while ((m = re.exec(s))) {
      if (m.index > last) out.push({ t: s.slice(last, m.index), s: 0 });
      if (m[1]) out.push({ t: m[1], s: -1 });
      else out.push({ t: m[2].replace('-', '−'), s: 1 });
      last = re.lastIndex;
    }
    if (last < s.length) out.push({ t: s.slice(last), s: 0 });
    return out;
  }
  ECO.plain = (s) => segs(s).map((x) => x.t).join('');
  ECO.richHTML = (s) => segs(s).map((x) => (x.s < 0 ? `<sub>${esc(x.t)}</sub>` : x.s > 0 ? `<sup>${esc(x.t)}</sup>` : esc(x.t))).join('');
  function richSVG(s, size = 14) {
    let shift = 0, out = '';
    for (const x of segs(s)) {
      const want = x.s < 0 ? 0.3 * size : x.s > 0 ? -0.42 * size : 0;
      const dy = want - shift;
      const attrs = (dy ? ` dy="${dy.toFixed(1)}"` : '') + (x.s ? ` font-size="${(size * 0.72).toFixed(1)}"` : '');
      out += attrs ? `<tspan${attrs}>${esc(x.t)}</tspan>` : esc(x.t);
      shift = want;
    }
    if (shift) out += `<tspan dy="${(-shift).toFixed(1)}"> </tspan>`;
    return out;
  }
  ECO.richSVG = richSVG;

  const FONT_BODY = 'Jost, Urbanist, Arial, sans-serif';
  const FONT_HEAD = 'Urbanist, Jost, Arial, sans-serif';
  ECO.FONT_BODY = FONT_BODY;
  ECO.FONT_HEAD = FONT_HEAD;
  const mctx = document.createElement('canvas').getContext('2d');
  function measure(text, size = 14, weight = 400, head = false) {
    mctx.font = `${weight} ${size * ECO.textScale}px ${head ? FONT_HEAD : FONT_BODY}`;
    return mctx.measureText(ECO.plain(text)).width;
  }
  ECO.measure = measure;
  function wrap(text, maxW, size = 14, weight = 400) {
    const out = [];
    for (const para of String(text == null ? '' : text).split('\n')) {
      const words = para.split(/\s+/).filter(Boolean);
      if (!words.length) { out.push(''); continue; }
      let line = '';
      for (const w of words) {
        const t = line ? line + ' ' + w : w;
        if (measure(t, size, weight) <= maxW || !line) line = t;
        else { out.push(line); line = w; }
      }
      out.push(line);
    }
    return out;
  }
  ECO.wrap = wrap;
  ECO.fmt = (v, d = 2) => (Number.isFinite(+v) && v !== '' ? (+v).toLocaleString('en-US', { maximumFractionDigits: d }) : '');

  /* ---------- seeded random ---------- */
  ECO.rng = function (seed) {
    let s = (seed >>> 0) % 2147483647 || 1;
    return () => (s = (s * 16807) % 2147483647) / 2147483647;
  };

  /* ---------- palette ---------- */
  const COL = {
    ink: '#2b2e4a', paper: '#ffffff', text: '#2b2e4a', muted: '#62668a', grid: '#e3e6f3',
    mint: '#7fe0c2', mintD: '#2f9e7c', lav: '#cdd2f1', lavD: '#6f79c2', butter: '#ffe9a6', butterD: '#a8840f',
    peach: '#ffd2ae', peachD: '#cc6d2f', rose: '#ffc6cd', roseD: '#c03f55', sky: '#c4e4ff', skyD: '#2f78bd', soil: '#e9d6bf', soilD: '#86603d',
    gold: '#ffcf5c', goldD: '#8f6200', olive: '#cde6a8', oliveD: '#4f7424',
  };
  const LEVELS = {
    0: { n: 'Non-living / reservoir', band: 'Non-living', f: 'sky' },
    1: { n: 'Producer', band: 'Producers', f: 'mint' },
    2: { n: 'Primary consumer', band: 'Primary consumers', f: 'butter' },
    3: { n: 'Secondary consumer', band: 'Secondary consumers', f: 'peach' },
    4: { n: 'Tertiary consumer', band: 'Tertiary consumers', f: 'rose' },
    5: { n: 'Quaternary consumer', band: 'Quaternary consumers', f: 'lav' },
    6: { n: 'Keystone species', band: 'Keystone species', f: 'gold', tag: 'KEYSTONE' },
    7: { n: 'Ecosystem engineer', band: 'Ecosystem engineers', f: 'olive', tag: 'ENGINEER' },
    9: { n: 'Decomposer / microbe', band: 'Decomposers', f: 'soil' },
  };
  ECO.LEVELS = LEVELS;
  // Pastel: softer fills and gentler lines, with text kept dark enough to read (contrast of text on white stays above 7:1)
  const PASTEL = {
    ink: '#4a4e6e', paper: '#ffffff', text: '#3a3d5c', muted: '#6b6f8f', grid: '#ececf5',
    mint: '#c9f1e3', mintD: '#4fae8f', lav: '#e4e6fb', lavD: '#8a91d4', butter: '#fff3c9', butterD: '#c19a2e',
    peach: '#ffe3cc', peachD: '#e08a52', rose: '#ffdfe4', roseD: '#d8707f', sky: '#ddeffe', skyD: '#5f9fd8', soil: '#f3e8da', soilD: '#a7825f',
    gold: '#ffe7a8', goldD: '#a8801c', olive: '#e3f2cf', oliveD: '#6f9446',
  };
  ECO.pal = function () {
    const ex = ECO.style === 'exam', C = ECO.style === 'pastel' ? PASTEL : COL;
    const fill = (k) => (ex ? '#ffffff' : C[k]);
    const dark = (k) => (ex ? '#111111' : C[k + 'D']);
    return {
      ex, pastel: ECO.style === 'pastel', ink: ex ? '#111111' : C.ink, text: ex ? '#111111' : C.text, muted: ex ? '#444444' : C.muted,
      grid: ex ? '#d4d4d4' : C.grid, paper: '#ffffff', fill, dark, COL: C,
      series: ex ? ['#111111', '#111111', '#111111', '#111111', '#111111'] : [C.mintD, C.lavD, C.peachD, C.roseD, C.skyD],
      seriesFill: ex ? ['#ffffff', '#d9d9d9', '#9a9a9a', '#f0f0f0', '#bdbdbd'] : [C.mint, C.lav, C.peach, C.rose, C.sky],
      dash: ex ? ['', '9 5', '2 4', '12 4 3 4', '5 3'] : ['', '', '', '', ''],
      level: (l) => { const k = (LEVELS[l] || LEVELS[0]).f; return { f: fill(k), s: dark(k) }; },
    };
  };

  /* ---------- SVG primitives ---------- */
  let MARKERS = new Map();
  ECO.resetDefs = () => { MARKERS = new Map(); };
  ECO.defs = () => [...MARKERS.entries()].map(([c, id]) => `<marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse" markerUnits="userSpaceOnUse" style="overflow:visible"><path d="M0,0.5 L10,5 L0,9.5 z" fill="${c}" transform="scale(1.35) translate(-2.6,-1.3)"/></marker>`).join('');
  const marker = (c) => { if (!MARKERS.has(c)) MARKERS.set(c, 'ah' + MARKERS.size); return MARKERS.get(c); };
  ECO.marker = marker;

  function text(x, y, t, o = {}) {
    const a = [`x="${+x.toFixed ? x.toFixed(1) : x}"`, `y="${+y.toFixed ? y.toFixed(1) : y}"`], fs = +((o.size || 14) * ECO.textScale).toFixed(2);
    a.push(`font-size="${fs}"`);
    if (o.weight) a.push(`font-weight="${o.weight}"`);
    if (o.anchor) a.push(`text-anchor="${o.anchor}"`);
    if (o.italic) a.push('font-style="italic"');
    if (o.head) a.push(`font-family="${FONT_HEAD}"`);
    if (o.rotate) a.push(`transform="rotate(${o.rotate} ${x} ${y})"`);
    if (o.halo) a.push(`stroke="${o.halo}" stroke-width="5" stroke-linejoin="round" paint-order="stroke"`);
    if (o.base) a.push(`dominant-baseline="${o.base}"`);
    a.push(`fill="${o.fill || ECO.pal().text}"`);
    return `<text ${a.join(' ')}>${richSVG(t, fs)}</text>`;
  }
  ECO.text = text;
  // multi-line text block; returns {svg, h}
  ECO.textBlock = function (x, y, t, maxW, o = {}) {
    const size = o.size || 14, lh = (o.lh || size * 1.3) * ECO.textScale;
    const lines = wrap(t, maxW, size, o.weight || 400);
    const svg = lines.map((l, i) => text(x, y + i * lh, l, o)).join('');
    return { svg, h: lines.length * lh, lines };
  };
  ECO.box = function (x, y, w, h, o = {}) {
    const P = ECO.pal(), r = o.r == null ? 10 : o.r;
    const stroke = o.stroke || P.ink, sw = o.sw || (P.ex ? 1.5 : 2);
    let s = '';
    if (!P.ex && o.shadow !== false) s += `<rect x="${x + 3}" y="${y + 3}" width="${w}" height="${h}" rx="${r}" fill="${P.ink}" opacity=".9"/>`;
    s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${o.fill || '#fff'}" stroke="${stroke}" stroke-width="${sw}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}${o.attrs || ''}/>`;
    return s;
  };
  ECO.line = (x1, y1, x2, y2, o = {}) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${o.color || ECO.pal().ink}" stroke-width="${o.w || 1.5}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}${o.cap ? ` stroke-linecap="${o.cap}"` : ''}/>`;
  ECO.arrow = function (x1, y1, x2, y2, o = {}) {
    const c = o.color || ECO.pal().ink;
    const d = o.curve ? (() => { const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1; return `M${x1},${y1} Q${mx - (dy / L) * o.curve},${my + (dx / L) * o.curve} ${x2},${y2}`; })() : `M${x1},${y1} L${x2},${y2}`;
    return `<path d="${d}" fill="none" stroke="${c}" stroke-width="${o.w || 2}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''} marker-end="url(#${marker(c)})"${o.both ? ` marker-start="url(#${marker(c)})"` : ''}/>`;
  };
  // wide block arrow (for flow diagrams); width w, from (x1,y1) to (x2,y2)
  ECO.blockArrow = function (x1, y1, x2, y2, w, o = {}) {
    const P = ECO.pal(), dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
    const hw = Math.max(w / 2, 1.5), head = Math.min(L * 0.45, Math.max(14, hw * 1.6)), hh = hw + Math.max(6, hw * 0.6);
    const bx = x2 - ux * head, by = y2 - uy * head;
    const pts = [[x1 + nx * hw, y1 + ny * hw], [bx + nx * hw, by + ny * hw], [bx + nx * hh, by + ny * hh], [x2, y2], [bx - nx * hh, by - ny * hh], [bx - nx * hw, by - ny * hw], [x1 - nx * hw, y1 - ny * hw]];
    return `<path d="M${pts.map((p) => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' L')} Z" fill="${o.fill || (P.ex ? '#fff' : P.COL.lav)}" stroke="${o.stroke || P.ink}" stroke-width="${P.ex ? 1.4 : 1.8}" stroke-linejoin="round"/>`;
  };

  /* ---------- charts ---------- */
  const niceStep = (span, n) => { const raw = span / Math.max(1, n), p = Math.pow(10, Math.floor(Math.log10(raw))), f = raw / p; return (f < 1.5 ? 1 : f < 3 ? 2 : f < 7 ? 5 : 10) * p; };
  ECO.niceStep = niceStep;
  ECO.niceMax = (v) => { if (v <= 0) return 1; const s = niceStep(v, 5); return Math.ceil(v / s) * s; };
  // returns {svg, sx, sy, x, y, w, h}
  ECO.axes = function (o) {
    const P = ECO.pal();
    const { x, y, w, h } = o;
    const xmin = o.xmin || 0, xmax = o.xmax, ymin = o.ymin || 0, ymax = o.ymax;
    const ylog = !!o.ylog, xlog = !!o.xlog;
    const xl0 = xlog ? Math.log10(xmin) : 0, xl1 = xlog ? Math.log10(xmax) : 0;
    const sx = xlog ? (v) => x + ((Math.log10(Math.max(v, xmin)) - xl0) / (xl1 - xl0)) * w : (v) => x + ((v - xmin) / (xmax - xmin || 1)) * w;
    const lmin = ylog ? Math.log10(ymin) : 0, lmax = ylog ? Math.log10(ymax) : 0;
    const sy = ylog ? (v) => y + h - ((Math.log10(Math.max(v, ymin)) - lmin) / (lmax - lmin)) * h : (v) => y + h - ((v - ymin) / (ymax - ymin || 1)) * h;
    let s = '';
    // y ticks
    const yt = [];
    if (o.yticks) yt.push(...o.yticks);
    else if (ylog) for (let e = Math.ceil(lmin); e <= lmax + 1e-9; e++) yt.push(Math.pow(10, e));
    else { const st = o.ystep || niceStep(ymax - ymin, o.yn || 5); for (let v = ymin; v <= ymax + st * 1e-6; v += st) yt.push(+v.toFixed(10)); }
    for (const v of yt) {
      const yy = sy(v);
      if (o.grid !== false) s += ECO.line(x, yy, x + w, yy, { color: P.grid, w: 1 });
      s += ECO.line(x - 5, yy, x, yy, { color: P.ink, w: 1.5 });
      s += text(x - 9, yy + 4.6 * ECO.textScale, o.yfmt ? o.yfmt(v) : ECO.fmt(v), { size: 13, anchor: 'end', fill: P.text });
    }
    const xt = [];
    if (o.xticks) xt.push(...o.xticks); else if (xlog) { for (let e = Math.ceil(xl0); e <= xl1 + 1e-9; e++) xt.push(Math.pow(10, e)); } else { const st = o.xstep || niceStep(xmax - xmin, o.xn || 6); for (let v = xmin; v <= xmax + st * 1e-6; v += st) xt.push(+v.toFixed(10)); }
    for (const v of xt) {
      const xx = sx(v);
      s += ECO.line(xx, y + h, xx, y + h + 5, { color: P.ink, w: 1.5 });
      s += text(xx, y + h + 8 + 13 * ECO.textScale, o.xfmt ? o.xfmt(v) : ECO.fmt(v), { size: 13, anchor: 'middle', fill: P.text });
    }
    s += `<path d="M${x},${y - 6} L${x},${y + h} L${x + w + 6},${y + h}" fill="none" stroke="${P.ink}" stroke-width="2"/>`;
    if (o.xlabel) s += text(x + w / 2, y + h + 46, o.xlabel, { size: 15, anchor: 'middle', weight: 600 });
    // larger text: move the y-axis title out past the wider tick labels, but keep it inside the sheet
    if (o.ylabel) { const yx = Math.max(4 + 0.8 * 15 * ECO.textScale, x - (o.ylabelOff || 58) - (ECO.textScale - 1) * 30); s += text(yx, y + h / 2, o.ylabel, { size: 15, anchor: 'middle', weight: 600, rotate: -90 }); }
    return { svg: s, sx, sy, x, y, w, h };
  };
  ECO.pathOf = (pts) => pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');
  ECO.series = (pts, i, o = {}) => { const P = ECO.pal(); return `<path d="${ECO.pathOf(pts)}" fill="none" stroke="${o.color || P.series[i % 5]}" stroke-width="${o.w || 3}" stroke-linejoin="round" stroke-linecap="round"${P.dash[i % 5] ? ` stroke-dasharray="${P.dash[i % 5]}"` : ''}/>`; };
  ECO.dot = (x, y, i, o = {}) => { const P = ECO.pal(); return `<circle cx="${x}" cy="${y}" r="${o.r || 4.5}" fill="${P.ex ? (i % 2 ? '#fff' : '#111') : P.series[i % 5]}" stroke="${P.ink}" stroke-width="1.3"/>`; };
  // legend at (x,y); items [{label, i}] — returns {svg, w}
  ECO.legend = function (x, y, items, o = {}) {
    const P = ECO.pal();
    let s = '', cx = x, row = 0;
    const vertical = !!o.vertical, rowH = 26 * ECO.textScale, maxX = x + (o.maxW || 1000 - x - 24);
    items.forEach((it, k) => {
      const need = (it.swatch ? 26 : 36) + measure(it.label, 14);
      if (!vertical && k && cx + need > maxX) { row++; cx = x; } // wrap onto a new line when the sheet is too narrow
      const yy = vertical ? y + k * 24 * ECO.textScale : y + row * rowH;
      const xx = vertical ? x : cx;
      if (it.swatch) s += `<rect x="${xx}" y="${yy - 11}" width="18" height="14" rx="3" fill="${it.swatch}" stroke="${P.ink}" stroke-width="1.3"/>`;
      else s += `<path d="M${xx},${yy - 4} h28" stroke="${it.color || P.series[it.i % 5]}" stroke-width="3"${P.dash[it.i % 5] ? ` stroke-dasharray="${P.dash[it.i % 5]}"` : ''}/>`;
      const tx = xx + (it.swatch ? 26 : 36);
      s += text(tx, yy + 1, it.label, { size: 14 });
      cx = tx + measure(it.label, 14) + 22;
    });
    return { svg: s, w: cx - x, h: vertical ? items.length * 24 * ECO.textScale : (row + 1) * rowH };
  };

  /* ---------- table on the sheet ---------- */
  // cols: [{label, w, align, key}], rows: arrays of strings. Returns {svg, h}
  ECO.sheetTable = function (x, y, cols, rows, o = {}) {
    const P = ECO.pal(), size = o.size || 14, pad = 9, k = ECO.textScale, lh = size * 1.32 * k;
    const headFill = o.headFill || (P.ex ? '#e6e6e6' : P.COL.lav);
    let s = '', yy = y;
    const totalW = cols.reduce((a, c) => a + c.w, 0);
    const cellLines = (t, w, bold, sz) => wrap(t, w - pad * 2, sz, bold ? 700 : 400);
    // a single word wider than its column (likely with large text) is set smaller so it stays inside the cell
    const fit = (t, w, bold) => { const lines = cellLines(t, w, bold, size), widest = Math.max(0, ...lines.map((l) => measure(l, size, bold ? 700 : 400))); return widest > w - pad * 2 ? size * (w - pad * 2) / widest : size; };
    const drawRow = (cells, head, idx) => {
      const sizes = cells.map((t, i) => fit(t, cols[i].w, head || cols[i].bold)), lines = cells.map((t, i) => cellLines(t, cols[i].w, head || cols[i].bold, sizes[i]));
      const h = Math.max(Math.max(...lines.map((l) => l.length)) * lh + pad * 1.6, head ? 0 : o.minRowH || 0);
      const fill = head ? headFill : o.zebra && idx % 2 ? (P.ex ? '#f6f6f6' : '#f3f5fd') : '#fff';
      s += `<rect x="${x}" y="${yy}" width="${totalW}" height="${h}" fill="${fill}"/>`;
      let xx = x;
      cells.forEach((t, i) => {
        const c = cols[i];
        const al = c.align || 'start';
        const tx = al === 'middle' ? xx + c.w / 2 : xx + pad;
        lines[i].forEach((ln, j) => { s += text(tx, yy + pad * 0.8 + size * k + j * lh - 2, ln, { size: sizes[i], weight: head ? 700 : c.bold ? 600 : 400, anchor: al === 'middle' ? 'middle' : 'start', head }); });
        xx += c.w;
      });
      s += ECO.line(x, yy + h, x + totalW, yy + h, { color: P.ink, w: head ? 2 : 1 });
      yy += h;
    };
    drawRow(cols.map((c) => c.label), true, 0);
    rows.forEach((r, i) => drawRow(r, false, i));
    // outer frame and column lines
    let xx = x;
    for (let i = 0; i < cols.length - 1; i++) { xx += cols[i].w; s += ECO.line(xx, y, xx, yy, { color: P.ink, w: 1 }); }
    s += `<rect x="${x}" y="${y}" width="${totalW}" height="${yy - y}" fill="none" stroke="${P.ink}" stroke-width="2" rx="2"/>`;
    return { svg: s, h: yy - y };
  };
  // answer line for worksheets
  ECO.blank = (x, y, w) => ECO.line(x, y, x + w, y, { color: ECO.pal().ink, w: 1.2 });

  /* ---------- UI widgets (controls panel) ---------- */
  const h = (tag, attrs = {}, html = '') => { const e = document.createElement(tag); for (const [k, v] of Object.entries(attrs)) { if (k === 'class') e.className = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (v !== false && v != null) e.setAttribute(k, v === true ? '' : v); } if (html) e.innerHTML = html; return e; };
  ECO.h = h;
  let uidc = 0;
  const uid = (p) => `${p}-${++uidc}`;
  ECO.ui = {
    section(parent, title) { const s = h('div', { class: 'csec' }); if (title) s.appendChild(h('h3', {}, esc(title))); parent.appendChild(s); return s; },
    text(parent, label, value, on, o = {}) {
      const id = uid('f'); const w = h('label', { class: 'fld', for: id }, `<span>${esc(label)}</span>`);
      const inp = h('input', { id, type: 'text', value: value == null ? '' : value, placeholder: o.placeholder || '' });
      inp.addEventListener('input', () => on(inp.value)); w.appendChild(inp); parent.appendChild(w); return inp;
    },
    num(parent, label, value, on, o = {}) {
      const id = uid('n'); const w = h('label', { class: 'fld', for: id }, `<span>${esc(label)}</span>`);
      const inp = h('input', { id, type: 'number', value, step: o.step || 'any', min: o.min, max: o.max, inputmode: 'decimal' });
      inp.addEventListener('input', () => { const v = parseFloat(inp.value); if (Number.isFinite(v)) on(v); }); w.appendChild(inp); parent.appendChild(w); return inp;
    },
    range(parent, label, value, on, o) {
      const id = uid('r'); const w = h('label', { class: 'fld rng', for: id }, `<span>${esc(label)} <b>${esc(o.show ? o.show(value) : value)}</b></span>`);
      const inp = h('input', { id, type: 'range', min: o.min, max: o.max, step: o.step || 1, value });
      inp.addEventListener('input', () => { const v = parseFloat(inp.value); w.querySelector('b').textContent = o.show ? o.show(v) : v; on(v); }); w.appendChild(inp); parent.appendChild(w); return inp;
    },
    select(parent, label, value, opts, on) {
      const id = uid('s'); const w = h('label', { class: 'fld', for: id }, `<span>${esc(label)}</span>`);
      const sel = h('select', { id }); sel.innerHTML = opts.map(([v, t]) => `<option value="${esc(v)}"${String(v) === String(value) ? ' selected' : ''}>${esc(t)}</option>`).join('');
      sel.addEventListener('change', () => on(sel.value)); w.appendChild(sel); parent.appendChild(w); return sel;
    },
    seg(parent, label, value, opts, on) {
      const w = h('div', { class: 'fld' }); if (label) w.appendChild(h('span', { class: 'lbl' }, esc(label)));
      const g = h('div', { class: 'seg', role: 'group', 'aria-label': label || 'Options' });
      opts.forEach(([v, t]) => { const b = h('button', { type: 'button', 'aria-pressed': String(v) === String(value) ? 'true' : 'false' }, esc(t)); b.addEventListener('click', () => { g.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', 'false')); b.setAttribute('aria-pressed', 'true'); on(v); }); g.appendChild(b); });
      w.appendChild(g); parent.appendChild(w); return g;
    },
    check(parent, label, value, on) {
      const id = uid('c'); const w = h('label', { class: 'chk', for: id });
      const inp = h('input', { id, type: 'checkbox' }); inp.checked = !!value; inp.addEventListener('change', () => on(inp.checked));
      w.appendChild(inp); w.appendChild(h('span', { class: 'sw', 'aria-hidden': 'true' })); w.appendChild(h('span', {}, esc(label))); parent.appendChild(w); return inp;
    },
    button(parent, label, on, cls = '') { const b = h('button', { type: 'button', class: 'cbtn ' + cls }, label); b.addEventListener('click', on); parent.appendChild(b); return b; },
    row(parent) { const r = h('div', { class: 'crow' }); parent.appendChild(r); return r; },
    note(parent, html) { const p = h('p', { class: 'cnote' }, html); parent.appendChild(p); return p; },
    // one card per row with stacked fields (for wordy tables)
    cards(parent, cols, rows, on, o = {}) {
      const box = h('div', { class: 'cards' });
      const draw = () => {
        box.innerHTML = '';
        rows.forEach((r, i) => {
          const c = h('div', { class: 'rcard' });
          const hd = h('div', { class: 'rhead' }, `<span>Row ${i + 1}</span>`);
          const x = h('button', { type: 'button', class: 'xbtn', 'aria-label': `Remove row ${i + 1}` }, '×');
          x.addEventListener('click', () => { if (rows.length <= (o.min || 1)) return; rows.splice(i, 1); draw(); on(); });
          hd.appendChild(x); c.appendChild(hd);
          cols.forEach((col) => {
            const id = uid('cf'), l = h('label', { for: id }, esc(col.label));
            let inp;
            if (col.type === 'select') { inp = h('select', { id }); inp.innerHTML = col.options.map(([v, t]) => `<option value="${esc(v)}"${String(v) === String(r[col.key]) ? ' selected' : ''}>${esc(t)}</option>`).join(''); inp.addEventListener('change', () => { r[col.key] = inp.value; on(); }); }
            else if (col.short) { inp = h('input', { id, type: 'text', value: r[col.key] == null ? '' : r[col.key] }); inp.addEventListener('input', () => { r[col.key] = inp.value; on(); }); }
            else { inp = h('textarea', { id, rows: 2 }); inp.value = r[col.key] == null ? '' : r[col.key]; inp.addEventListener('input', () => { r[col.key] = inp.value; on(); }); }
            l.appendChild(inp); c.appendChild(l);
          });
          box.appendChild(c);
        });
      };
      draw(); parent.appendChild(box);
      const b = h('button', { type: 'button', class: 'cbtn small' }, o.addLabel || '+ Add row');
      b.addEventListener('click', () => { rows.push(o.blankRow ? o.blankRow() : {}); draw(); on(); const last = box.lastElementChild; if (last) { const f = last.querySelector('textarea,input'); if (f) f.focus(); } });
      parent.appendChild(b);
      return { redraw: draw };
    },
    // editable grid. cols: [{key,label,type:'text'|'num'|'select',options,w}] ; rows: array of objects (mutated in place)
    grid(parent, cols, rows, on, o = {}) {
      const wrapEl = h('div', { class: 'gridwrap' + (o.tall ? ' tall' : '') });
      const tbl = h('table', { class: 'egrid' });
      const draw = () => {
        tbl.innerHTML = `<thead><tr>${cols.map((c) => `<th style="${c.w ? 'width:' + c.w : ''}">${esc(c.label)}</th>`).join('')}${o.fixed ? '' : '<th style="width:34px"><span class="vh">Remove</span></th>'}</tr></thead>`;
        const tb = h('tbody');
        rows.forEach((r, i) => {
          const tr = h('tr');
          cols.forEach((c) => {
            const td = h('td');
            let inp;
            if (c.type === 'select') { inp = h('select', { 'aria-label': `${c.label} row ${i + 1}` }); inp.innerHTML = c.options.map(([v, t]) => `<option value="${esc(v)}"${String(v) === String(r[c.key]) ? ' selected' : ''}>${esc(t)}</option>`).join(''); inp.addEventListener('change', () => { r[c.key] = inp.value; on(); }); }
            else { inp = h('input', { type: c.type === 'num' ? 'number' : 'text', step: 'any', 'aria-label': `${c.label} row ${i + 1}`, value: r[c.key] == null ? '' : r[c.key] }); inp.addEventListener('input', () => { r[c.key] = c.type === 'num' ? (inp.value === '' ? '' : parseFloat(inp.value)) : inp.value; on(); }); }
            if (c.readonly) inp.disabled = true;
            td.appendChild(inp); tr.appendChild(td);
          });
          if (!o.fixed) { const td = h('td'); const b = h('button', { type: 'button', class: 'xbtn', 'aria-label': `Remove row ${i + 1}` }, '×'); b.addEventListener('click', () => { if (rows.length <= (o.min || 1)) return; rows.splice(i, 1); draw(); on(); }); td.appendChild(b); tr.appendChild(td); }
          tb.appendChild(tr);
        });
        tbl.appendChild(tb);
      };
      draw();
      wrapEl.appendChild(tbl);
      parent.appendChild(wrapEl);
      if (!o.fixed) { const b = h('button', { type: 'button', class: 'cbtn small' }, o.addLabel || '+ Add row'); b.addEventListener('click', () => { rows.push(o.blankRow ? o.blankRow() : {}); draw(); on(); if (o.tall) wrapEl.scrollTop = wrapEl.scrollHeight; }); parent.appendChild(b); }
      return { redraw: draw };
    },
    // paste columns copied from a spreadsheet (tab, comma or semicolon separated). kinds: ['num'|'text', ...]
    // on(rows) gets arrays of parsed values; lines whose numeric cells do not parse (headers) are skipped
    paste(parent, hint, kinds, on) {
      const id = uid('p'); const w = h('label', { class: 'fld', for: id }, `<span>${esc(hint)}</span>`);
      const raw = kinds === 'raw';
      const ta = h('textarea', { id, rows: 4, placeholder: raw ? 'Site\tSpring\tSummer\nSite A\t12\t18' : kinds.map((k, i) => (k === 'num' ? (i ? '25' : '1') : 'Name')).join('\t') });
      ta.style.minHeight = '90px'; w.appendChild(ta); parent.appendChild(w);
      const r = h('div', { class: 'crow' });
      const b = h('button', { type: 'button', class: 'cbtn small' }, 'Replace my table with the pasted rows');
      b.addEventListener('click', () => {
        if (raw) return on(ta.value);
        const rows = [];
        ta.value.split(/\r?\n/).forEach((line) => {
          if (!line.trim()) return;
          let cells = line.includes('\t') ? line.split('\t') : line.includes(';') ? line.split(';') : line.includes(',') ? line.split(',') : null;
          if (!cells) { cells = line.trim().split(/\s+/); const nn = kinds.length - 1; if (kinds[0] === 'text' && cells.length > kinds.length) cells = [cells.slice(0, cells.length - nn).join(' '), ...cells.slice(-nn)]; }
          const req = kinds.filter((k) => k !== 'opt').length;
          if (cells.length < req) return;
          const num = (c) => parseFloat(String(c == null ? '' : c).trim().replace(/[−–]/g, '-'));
          const vals = kinds.map((k, i) => (k === 'text' ? String(cells[i] == null ? '' : cells[i]).trim() : k === 'opt' ? (Number.isFinite(num(cells[i])) ? num(cells[i]) : '') : num(cells[i])));
          if (kinds.every((k, i) => k !== 'num' || Number.isFinite(vals[i])) && vals.some((v, i) => kinds[i] !== 'text' && v !== '')) rows.push(vals);
        });
        on(rows);
      });
      r.appendChild(b); parent.appendChild(r);
      return ta;
    },
  };
  // nice limits and ticks for a log axis: 1-2-5 steps that cover lo..hi
  ECO.logRange = function (lo, hi) {
    lo = Math.max(lo, 1e-6); hi = Math.max(hi, lo * 1.0001);
    const steps = [1, 2, 5], down = (v) => { const e = Math.floor(Math.log10(v)); let b = 1; for (const s of steps) if (s * Math.pow(10, e) <= v * 1.0000001) b = s; return b * Math.pow(10, e); };
    const up = (v) => { const e = Math.floor(Math.log10(v)); for (const s of [1, 2, 5, 10]) if (s * Math.pow(10, e) >= v * 0.9999999) return s * Math.pow(10, e); return Math.pow(10, e + 1); };
    const min = down(lo), max = up(hi), ticks = [];
    const decades = Math.log10(max / min);
    const use = decades > 3.2 ? [1] : decades > 1.6 ? [1, 5] : decades > 0.9 ? [1, 2, 5] : [1, 1.5, 2, 3, 5, 7];
    for (let e = Math.floor(Math.log10(min)); e <= Math.ceil(Math.log10(max)); e++) use.forEach((s) => { const v = +(s * Math.pow(10, e)).toPrecision(6); if (v >= min * 0.9999 && v <= max * 1.0001) ticks.push(v); });
    return { min, max, ticks };
  };

  /* ---------- CSV ---------- */
  ECO.csv = (rows) => rows.map((r) => r.map((c) => { const s = ECO.plain(c == null ? '' : c); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }).join(',')).join('\r\n');

  /* ---------- downloads ---------- */
  let fontCss = null;
  async function embeddedFonts() {
    if (fontCss !== null) return fontCss;
    try {
      const get = async (u) => { const r = await fetch(u); if (!r.ok) throw 0; const b = new Uint8Array(await r.arrayBuffer()); let s = ''; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000)); return btoa(s); };
      const [j, u] = await Promise.all([get('fonts/jost.woff2'), get('fonts/urbanist.woff2')]);
      fontCss = `@font-face{font-family:Jost;font-weight:100 900;src:url(data:font/woff2;base64,${j}) format('woff2')}@font-face{font-family:Urbanist;font-weight:100 900;src:url(data:font/woff2;base64,${u}) format('woff2')}`;
    } catch (e) { fontCss = ''; }
    return fontCss;
  }
  ECO.svgFile = async function (inner, W, H) {
    const css = await embeddedFonts();
    return `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="${FONT_BODY}">${css ? `<style>${css}</style>` : ''}${inner}</svg>`;
  };
  let dl = null;
  ECO.initDownloads = function () {
    if (window.claude && typeof window.claude.use === 'function') window.claude.use('downloads').then((d) => { dl = d; }).catch(() => {});
  };
  ECO.save = async function (filename, data, mime) {
    if (dl) {
      try { await dl.save({ filename, data }); return 'saved'; } catch (e) { if (e && e.code === 'declined') return 'declined'; }
    }
    try {
      const blob = data instanceof Blob ? data : new Blob([data], { type: mime || 'application/octet-stream' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a'); a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      return 'saved';
    } catch (e) { return 'failed'; }
  };
  ECO.toPng = function (svgString, W, H, scale = 3) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(new Blob([svgString], { type: 'image/svg+xml' }));
      const img = new Image();
      img.onload = () => {
        const c = document.createElement('canvas'); c.width = Math.round(W * scale); c.height = Math.round(H * scale);
        const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url); c.toBlob((b) => (b ? resolve(b) : reject(new Error('png'))), 'image/png');
      };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('img')); };
      img.src = url;
    });
  };

  /* ---------- table + worksheet panels ---------- */
  // spec: {cols:[{key,label,w}], rowsKey:'rows', caption?}
  ECO.tableSheet = function (ctx, spec) {
    const s = ctx.state, P = ECO.pal();
    const rows = s[spec.rowsKey || 'rows'];
    const blank = s.blankCol || 'none';
    const cols = [];
    if (s.numbered) cols.push({ label: 'No.', w: 54, align: 'middle', key: '#' });
    const total = 940 - (s.numbered ? 54 : 0);
    const sumw = spec.cols.reduce((a, c) => a + c.w, 0);
    spec.cols.forEach((c) => cols.push({ label: c.label, w: Math.round((c.w / sumw) * total), key: c.key, bold: c.bold }));
    const body = rows.map((r, i) => cols.map((c) => (c.key === '#' ? String(i + 1) : c.key === blank ? '' : r[c.key] == null ? '' : String(r[c.key]))));
    const t = ECO.sheetTable(30, 6, cols, body, { zebra: true, minRowH: blank !== 'none' ? 46 : 0, size: spec.size || 14.5 });
    let svg = t.svg, hgt = t.h + 12;
    if (spec.caption) { const b = ECO.textBlock(30, hgt + 18, spec.caption, 940, { size: 13.5, fill: P.muted, italic: true }); svg += b.svg; hgt += b.h + 10; }
    if (blank !== 'none' && s.key) {
      const col = spec.cols.find((c) => c.key === blank);
      svg += ECO.line(30, hgt + 8, 970, hgt + 8, { color: P.grid, w: 1.5 });
      svg += ECO.text(30, hgt + 34, `Answer key: ${col ? col.label : ''}`, { size: 16, weight: 700, head: true });
      let y = hgt + 60;
      rows.forEach((r, i) => { const b = ECO.textBlock(30, y, `${i + 1}.  ${r[blank] == null ? '' : r[blank]}`, 940, { size: 14 }); svg += b.svg; y += b.h + 4; });
      hgt = y;
    }
    return { w: 1000, h: hgt, body: svg };
  };
  ECO.tableControls = function (el, ctx, spec) {
    const s = ctx.state, u = ECO.ui;
    const g = u.section(el, spec.editTitle || 'Edit the table');
    u.cards(g, spec.cols.map((c) => ({ key: c.key, label: c.label, type: c.type || 'text', options: c.options, short: c.short })), s[spec.rowsKey || 'rows'], () => ctx.redraw(), { blankRow: () => Object.fromEntries(spec.cols.map((c) => [c.key, c.options ? c.options[0][0] : ''])), addLabel: '+ Add row' });
    const w = u.section(el, 'Worksheet');
    u.select(w, 'Leave a column blank for students', s.blankCol || 'none', [['none', 'Nothing (complete table)'], ...spec.cols.map((c) => [c.key, c.label])], (v) => { s.blankCol = v; ctx.redraw(); });
    u.check(w, 'Number the rows', s.numbered, (v) => { s.numbered = v; ctx.redraw(); });
    u.check(w, 'Add an answer key below the table', s.key, (v) => { s.key = v; ctx.redraw(); });
  };
  ECO.tableCsv = (ctx, spec) => ECO.csv([spec.cols.map((c) => c.label), ...ctx.state[spec.rowsKey || 'rows'].map((r) => spec.cols.map((c) => r[c.key]))]);
  ECO.slug = (s) => (ECO.plain(s || 'diagram').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'diagram');
})();
