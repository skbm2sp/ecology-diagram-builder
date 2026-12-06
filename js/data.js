/* Data and Trends: make your own bar, line, scatter, pie or histogram from a table you type, paste or upload. */
(function () {
  'use strict';
  const ECO = window.ECO, T = ECO.text, fmt = ECO.fmt, h = ECO.h;
  const MAXS = 6; // data columns (series)
  const numOK = (v) => v !== '' && v != null && Number.isFinite(+v);
  const meanOf = (a) => a.reduce((x, y) => x + y, 0) / a.length;

  /* ---------- colours: six series; black and white uses greys plus hatching so bars stay distinguishable ---------- */
  const KEYS = ['mint', 'lav', 'peach', 'rose', 'sky', 'butter'];
  const EXF = ['#ffffff', '#cfcfcf', '#8c8c8c', 'url(#hx1)', 'url(#hx2)', 'url(#hx3)'];
  const EXD = ['', '9 5', '2 4', '12 4 3 4', '5 3', '1 3'];
  function col(i) {
    const P = ECO.pal(), k = KEYS[i % 6];
    return P.ex ? { f: EXF[i % 6], s: '#111', dash: EXD[i % 6], dot: i % 2 ? '#fff' : '#111' } : { f: P.COL[k], s: P.COL[k + 'D'], dash: '', dot: P.COL[k + 'D'] };
  }
  const HATCH = '<defs>' + [['hx1', 45], ['hx2', -45], ['hx3', 0]].map(([id, a]) => `<pattern id="${id}" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(${a})"><rect width="8" height="8" fill="#fff"/><line x1="0" y1="0" x2="0" y2="8" stroke="#111" stroke-width="2"/></pattern>`).join('') + '</defs>';

  /* ---------- reading files ---------- */
  // CSV / TSV with quoted fields; the delimiter is whichever of tab, semicolon or comma appears most in the first line
  function parseDelimited(text) {
    text = text.replace(/^﻿/, '');
    const first = text.split(/\r?\n/)[0] || '';
    const cnt = (c) => first.split(c).length - 1;
    const d = cnt('\t') >= Math.max(cnt(';'), cnt(',')) && cnt('\t') > 0 ? '\t' : cnt(';') > cnt(',') ? ';' : ',';
    const rows = []; let row = [], cell = '', q = false;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (q) { if (ch === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += ch; continue; }
      if (ch === '"') q = true;
      else if (ch === d) { row.push(cell); cell = ''; }
      else if (ch === '\n' || ch === '\r') { if (ch === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
      else cell += ch;
    }
    if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
    return rows.filter((r) => r.some((c) => String(c).trim() !== ''));
  }
  // .xlsx is a zip of XML files: read the first worksheet with the browser's own decompression (no library needed)
  async function inflate(bytes) {
    const ds = new DecompressionStream('deflate-raw');
    const out = new Blob([bytes]).stream().pipeThrough(ds);
    return new Uint8Array(await new Response(out).arrayBuffer());
  }
  async function unzip(buf) {
    const v = new DataView(buf), u8 = new Uint8Array(buf), files = {};
    let e = buf.byteLength - 22;
    while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--;
    if (e < 0) throw new Error('not a zip');
    let p = v.getUint32(e + 16, true); const n = v.getUint16(e + 10, true);
    const dec = new TextDecoder();
    for (let i = 0; i < n; i++) {
      const method = v.getUint16(p + 10, true), size = v.getUint32(p + 20, true), nl = v.getUint16(p + 28, true), xl = v.getUint16(p + 30, true), cl = v.getUint16(p + 32, true), off = v.getUint32(p + 42, true);
      const name = dec.decode(u8.subarray(p + 46, p + 46 + nl));
      files[name] = { method, size, off };
      p += 46 + nl + xl + cl;
    }
    return async (name) => {
      const f = files[name]; if (!f) return null;
      const ln = v.getUint16(f.off + 26, true), lx = v.getUint16(f.off + 28, true), start = f.off + 30 + ln + lx;
      const raw = u8.subarray(start, start + f.size);
      return dec.decode(f.method === 0 ? raw : await inflate(raw));
    };
  }
  async function parseXlsx(buf) {
    const get = await unzip(buf), X = (s) => new DOMParser().parseFromString(s, 'application/xml');
    const wb = X(await get('xl/workbook.xml')), rels = X((await get('xl/_rels/workbook.xml.rels')) || '<r/>');
    const sheet = wb.getElementsByTagName('sheet')[0];
    let path = 'xl/worksheets/sheet1.xml';
    if (sheet) {
      const rid = sheet.getAttribute('r:id') || sheet.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id');
      const rel = [...rels.getElementsByTagName('Relationship')].find((r) => r.getAttribute('Id') === rid);
      if (rel) { const t = rel.getAttribute('Target'); path = t.startsWith('/') ? t.slice(1) : 'xl/' + t.replace(/^\.\//, ''); }
    }
    const ssx = await get('xl/sharedStrings.xml');
    const shared = ssx ? [...X(ssx).getElementsByTagName('si')].map((si) => [...si.getElementsByTagName('t')].map((t) => t.textContent).join('')) : [];
    const sx = X(await get(path));
    const colIdx = (ref) => { const m = /^([A-Z]+)/.exec(ref || ''); if (!m) return -1; return [...m[1]].reduce((a, c) => a * 26 + c.charCodeAt(0) - 64, 0) - 1; };
    const rows = [];
    [...sx.getElementsByTagName('row')].forEach((r) => {
      const out = []; let next = 0;
      [...r.getElementsByTagName('c')].forEach((c) => {
        let i = colIdx(c.getAttribute('r')); if (i < 0) i = next; next = i + 1;
        const t = c.getAttribute('t'), vEl = c.getElementsByTagName('v')[0], v = vEl ? vEl.textContent : '';
        let val = v;
        if (t === 's') val = shared[+v] || '';
        else if (t === 'inlineStr') val = [...c.getElementsByTagName('t')].map((x) => x.textContent).join('');
        else if (t === 'b') val = v === '1' ? 'TRUE' : 'FALSE';
        out[i] = val;
      });
      rows.push(Array.from(out, (x) => (x == null ? '' : x)));
    });
    return rows.filter((r) => r.some((c) => String(c).trim() !== ''));
  }
  // table of strings -> panel state (header row detected when its data cells are not numbers)
  const SAMPLE_NOTE = 'Sample values. Replace them with your own data.', SAMPLE_TITLE = 'Number of species found at each site';
  function fromTable(s, table, name) {
    if (!table.length) return 0;
    const width = Math.min(1 + MAXS, Math.max(...table.map((r) => r.length)));
    const isNum = (c) => String(c).trim() !== '' && Number.isFinite(+String(c).trim().replace(/[−–]/g, '-'));
    const head = table[0].slice(1, width).some((c) => String(c).trim() !== '' && !isNum(c)) || (table.length > 1 && !isNum(table[0][0]) && isNum(table[1][0]) && table[0].slice(1, width).every((c) => !isNum(c)));
    let hdr = head ? table[0] : [];
    let body = head ? table.slice(1) : table;
    if (width === 1) { hdr = ['Number', hdr[0] || 'Value']; body = body.map((r, i) => [String(i + 1), r[0]]); } // one column of values: number the rows
    s.cols = Array.from({ length: Math.max(2, width) }, (_, i) => String(hdr[i] == null || hdr[i] === '' ? (i ? `Series ${i}` : 'Group') : hdr[i]).trim());
    s.rows = body.map((r) => { const o = {}; s.cols.forEach((_, i) => { const c = r[i] == null ? '' : String(r[i]).trim(); o['c' + i] = i && isNum(c) ? +c.replace(/[−–]/g, '-') : i ? '' : c; }); return o; });
    // new data: label the axes from the column names and drop the sample note and title
    s.xlab = s.type === 'hist' ? s.cols[1] : s.cols[0];
    s.ylab = s.type === 'hist' ? 'Frequency' : s.cols.length === 2 ? s.cols[1] : '';
    if (s.note === SAMPLE_NOTE) s.note = '';
    if (s.title === SAMPLE_TITLE) s.title = name ? name.replace(/\.[^.]+$/, '') : 'My chart';
    return s.rows.length;
  }

  /* ---------- drawing ---------- */
  const TYPES = [['bar', 'Bar graph'], ['stack', 'Stacked bar graph'], ['hbar', 'Horizontal bar graph'], ['line', 'Line graph'], ['scatter', 'Scatter plot (dots)'], ['pie', 'Pie chart'], ['hist', 'Histogram']];
  const series = (s) => s.cols.slice(1).map((name, k) => ({ name, k: k + 1 }));
  const xIsNum = (s) => s.rows.length > 0 && s.rows.every((r) => numOK(r.c0));
  function yRange(s, vals) {
    const lo0 = Math.min(0, ...vals), hi0 = Math.max(0, ...vals);
    let lo = lo0 < 0 ? -ECO.niceMax(-lo0 * 1.05) : 0, hi = hi0 > 0 ? ECO.niceMax(hi0 * 1.08) : lo0 < 0 ? 0 : 1;
    if (numOK(s.ymin)) lo = +s.ymin; if (numOK(s.ymax)) hi = +s.ymax; if (hi <= lo) hi = lo + 1;
    return [lo, hi];
  }
  function fit(pts) { // least squares y = m x + b
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), mx = meanOf(xs), my = meanOf(ys);
    let sxy = 0, sxx = 0, syy = 0; xs.forEach((x, i) => { sxy += (x - mx) * (ys[i] - my); sxx += (x - mx) ** 2; syy += (ys[i] - my) ** 2; });
    if (!sxx) return null; const m = sxy / sxx; return { m, b: my - m * mx, r2: syy ? (sxy * sxy) / (sxx * syy) : 1 };
  }
  const sig = (v) => { const a = Math.abs(v); return (a === 0 ? '0' : a >= 100 ? v.toFixed(1) : a >= 1 ? v.toFixed(2) : v.toPrecision(3)).replace('-', '−'); };
  function noteAndLegend(s, out, h, items, P) {
    if (s.legend && items.length > 1) { const lg = ECO.legend(110, h + 8, items); out.push(lg.svg); h += lg.h + 8; }
    if (s.note) { const nb = ECO.textBlock(30, h + 12, s.note, 940, { size: 13, italic: true, fill: P.muted }); out.push(nb.svg); h += nb.h + 8; }
    return h;
  }
  function placeLabels(list, out) { // value labels: skip one that would sit on another
    const placed = [];
    list.forEach(([x, y, t, anc]) => {
      const w = ECO.measure(t, 13, 700), x0 = anc === 'start' ? x : anc === 'end' ? x - w : x - w / 2;
      if (placed.some((b) => x0 < b[0] + b[2] && x0 + w > b[0] && Math.abs(y - b[1]) < 15 * ECO.textScale)) return;
      placed.push([x0, y, w]); out.push(T(x, y, t, { size: 13, weight: 700, anchor: anc || 'middle', halo: '#fff' }));
    });
  }

  function draw(ctx) {
    const s = ctx.state, P = ECO.pal(), out = [HATCH], S = series(s), labels = [];
    const rows = s.rows.filter((r) => String(r.c0 == null ? '' : r.c0).trim() !== '' || S.some((x) => numOK(r['c' + x.k])));
    const vals = rows.flatMap((r) => S.map((x) => r['c' + x.k]).filter(numOK).map(Number));
    const empty = (msg) => { out.push(`<rect x="110" y="30" width="820" height="200" rx="16" fill="none" stroke="${P.ink}" stroke-width="1.5" stroke-dasharray="6 6"/>`, T(520, 136, msg, { size: 16, anchor: 'middle', fill: P.muted })); return { w: 1000, h: 260, body: out.join('') }; };
    if (!vals.length && s.type !== 'scatter') return empty('Type, paste or upload some numbers to draw the chart.');
    const swatches = S.map((x, i) => ({ label: x.name, swatch: col(i).f }));
    const lines = S.map((x, i) => ({ label: x.name, color: col(i).s, i }));

    if (s.type === 'pie') {
      const k = S[0].k, items = rows.map((r, i) => ({ name: String(r.c0 || `Row ${i + 1}`), v: numOK(r['c' + k]) ? Math.max(0, +r['c' + k]) : 0 })).filter((x) => x.v > 0);
      const tot = items.reduce((a, x) => a + x.v, 0);
      if (!tot) return empty('A pie chart needs at least one value above 0 in the first data column.');
      const cx = 330, cy = 250, R = 200; let a0 = -Math.PI / 2;
      items.forEach((it, i) => {
        const a1 = a0 + (it.v / tot) * 2 * Math.PI, c = col(i), large = a1 - a0 > Math.PI ? 1 : 0;
        const p0 = [cx + R * Math.cos(a0), cy + R * Math.sin(a0)], p1 = [cx + R * Math.cos(a1), cy + R * Math.sin(a1)];
        out.push(items.length === 1 ? `<circle cx="${cx}" cy="${cy}" r="${R}" fill="${c.f}" stroke="${P.ink}" stroke-width="2"/>` : `<path d="M${cx},${cy} L${p0[0].toFixed(1)},${p0[1].toFixed(1)} A${R},${R} 0 ${large} 1 ${p1[0].toFixed(1)},${p1[1].toFixed(1)} Z" fill="${c.f}" stroke="${P.ink}" stroke-width="2" stroke-linejoin="round"/>`);
        if (s.vals && it.v / tot >= 0.04) { const am = (a0 + a1) / 2, rr = R * 0.66; out.push(T(cx + rr * Math.cos(am), cy + rr * Math.sin(am) + 5, `${fmt((it.v / tot) * 100, 1)}%`, { size: 14, weight: 700, anchor: 'middle', halo: '#fff' })); }
        a0 = a1;
      });
      // key at the right, with the values
      let y = 70; out.push(T(590, 50, ECO.plain(S[0].name), { size: 15, weight: 800, head: true }));
      items.forEach((it, i) => { const c = col(i); out.push(`<rect x="590" y="${y - 12}" width="20" height="16" rx="3" fill="${c.f}" stroke="${P.ink}" stroke-width="1.3"/>`); const tb = ECO.textBlock(620, y + 1, `${it.name}: ${fmt(it.v, 3)} (${fmt((it.v / tot) * 100, 1)}%)`, 360, { size: 14 }); out.push(tb.svg); y += Math.max(26 * ECO.textScale, tb.h + 8); });
      let h = Math.max(cy + R + 30, y + 10);
      h = noteAndLegend(Object.assign({}, s, { legend: false }), out, h, [], P);
      return { w: 1000, h: h + 8, body: out.join('') };
    }

    if (s.type === 'hist') {
      const k = S[Math.min(S.length - 1, Math.max(0, (+s.hcol || 1) - 1))].k, data = rows.map((r) => r['c' + k]).filter(numOK).map(Number);
      if (data.length < 2) return empty('A histogram needs at least two values in the chosen column.');
      const lo = Math.min(...data), hi = Math.max(...data), nb = Math.max(2, Math.min(30, +s.bins || 8));
      let step = numOK(s.bw) && +s.bw > 0 ? +s.bw : ECO.niceStep(hi - lo || 1, nb);
      if ((hi - lo) / step > 60) step = ECO.niceStep(hi - lo, 30); // a very small bin width would make hundreds of bins
      const start = Math.floor(lo / step + 1e-9) * step, nBins = Math.floor((hi - start) / step + 1e-9) + 1; // a value on a bin edge goes in the bin above it
      const counts = Array(nBins).fill(0); data.forEach((v) => { counts[Math.min(nBins - 1, Math.floor((v - start) / step + 1e-9))]++; });
      const end = start + nBins * step, ymax = numOK(s.ymax) ? +s.ymax : ECO.niceMax(Math.max(...counts) * 1.1);
      const ax = ECO.axes({ x: 110, y: 30, w: 820, h: 380, xmin: start, xmax: end, xstep: nBins > 14 ? step * 2 : step, ymin: 0, ymax, ystep: ymax <= 10 ? 1 : undefined, xlabel: s.xlab || ECO.plain(S[0].name), ylabel: s.ylab || 'Frequency', ylabelOff: 64, grid: s.grid });
      out.push(ax.svg);
      counts.forEach((c, i) => {
        const x0 = ax.sx(start + i * step), x1 = ax.sx(start + (i + 1) * step);
        if (c) out.push(`<rect x="${x0.toFixed(1)}" y="${ax.sy(c).toFixed(1)}" width="${(x1 - x0).toFixed(1)}" height="${(ax.sy(0) - ax.sy(c)).toFixed(1)}" fill="${col(0).f}" stroke="${P.ink}" stroke-width="1.6"/>`);
        if (s.vals && c) labels.push([(x0 + x1) / 2, ax.sy(c) - 7, String(c)]);
      });
      placeLabels(labels, out);
      let h = ax.y + ax.h + 62;
      h = noteAndLegend(s, out, h, [], P);
      return { w: 1000, h: h + 8, body: out.join(''), table: [['Bin', 'Frequency'], ...counts.map((c, i) => [`${sig(start + i * step)} to under ${sig(start + (i + 1) * step)}`, c])] };
    }

    if (s.type === 'hbar') {
      const n = rows.length, [lo, hi] = yRange(s, vals);
      const labW = Math.min(300, Math.max(60, ...rows.map((r) => ECO.measure(String(r.c0 || ''), 14, 600)))) + 24;
      const x = (s.xlab ? 44 : 24) + labW, rowH = Math.max(34, Math.min(70, 420 / Math.max(1, n))) * (S.length > 2 ? 1.2 : 1) * ECO.textScale;
      const hh = rowH * n;
      const ax = ECO.axes({ x, y: 30, w: 930 - x, h: hh, xmin: lo, xmax: hi, ymin: 0, ymax: n, yticks: [], xlabel: s.ylab, grid: false });
      out.push(ax.svg);
      // grid lines along the value axis
      const st = ECO.niceStep(hi - lo, 6); for (let v = Math.ceil(lo / st) * st; v <= hi + 1e-9; v += st) if (s.grid) out.unshift(ECO.line(ax.sx(v), 30, ax.sx(v), 30 + hh, { color: P.grid, w: 1 }));
      const bw = (rowH * 0.72) / S.length;
      rows.forEach((r, i) => {
        const yc = 30 + rowH * (i + 0.5);
        out.push(T(x - 12, yc + 5 * ECO.textScale, String(r.c0 || ''), { size: 14, weight: 600, anchor: 'end' }));
        S.forEach((sr, j) => {
          const v = r['c' + sr.k]; if (!numOK(v)) return;
          const y0 = yc - (S.length * bw) / 2 + j * bw, xa = ax.sx(Math.max(lo, Math.min(0, +v))), xb = ax.sx(Math.min(hi, Math.max(0, +v)));
          out.push(`<rect x="${xa.toFixed(1)}" y="${(y0 + 1).toFixed(1)}" width="${Math.max(0, xb - xa).toFixed(1)}" height="${(bw - 2).toFixed(1)}" fill="${col(j).f}" stroke="${P.ink}" stroke-width="1.5"/>`);
          if (s.vals) labels.push([+v >= 0 ? xb + 6 : xa - 6, y0 + bw / 2 + 4.5 * ECO.textScale, fmt(+v, 3), +v >= 0 ? 'start' : 'end']);
        });
      });
      if (s.xlab) out.push(T(8 + 15 * ECO.textScale, 30 + hh / 2, s.xlab, { size: 15, weight: 600, anchor: 'middle', rotate: -90 }));
      placeLabels(labels, out);
      let h = 30 + hh + 62;
      h = noteAndLegend(s, out, h, swatches, P);
      return { w: 1000, h: h + 8, body: out.join('') };
    }

    // bar, stacked bar, line and scatter share one set of axes
    const numX = s.type === 'scatter' || (s.type === 'line' && xIsNum(s));
    if (s.type === 'scatter' && !xIsNum(s)) return empty('A scatter plot needs numbers in the first column (the x values).');
    let yvals = vals;
    if (s.type === 'stack') yvals = rows.flatMap((r) => { let p = 0, n = 0; S.forEach((x) => { const v = r['c' + x.k]; if (numOK(v)) { if (+v >= 0) p += +v; else n += +v; } }); return [p, n]; });
    const [lo, hi] = yRange(s, yvals.length ? yvals : [0]);
    let ax;
    if (numX) {
      const xs = rows.map((r) => +r.c0), x0 = Math.min(...xs), x1 = Math.max(...xs), st = ECO.niceStep(Math.max(x1 - x0, 1e-9) || 1, 7);
      let xmin = x0 >= 0 && x0 <= 0.25 * x1 ? 0 : Math.floor(x0 / st) * st, xmax = Math.ceil(x1 / st) * st;
      if (numOK(s.xmin)) xmin = +s.xmin; if (numOK(s.xmax)) xmax = +s.xmax; if (xmax <= xmin) xmax = xmin + st;
      const years = xs.every((v) => Number.isInteger(v) && v >= 1000 && v <= 2999);
      ax = ECO.axes({ x: 110, y: 30, w: 820, h: 380, xmin, xmax, xfmt: years ? (v) => String(v) : undefined, ymin: lo, ymax: hi, xlabel: s.xlab, ylabel: s.ylab, ylabelOff: 64, grid: s.grid });
    } else {
      ax = ECO.axes({ x: 110, y: 30, w: 820, h: 380, xmin: 0.5, xmax: rows.length + 0.5, xticks: rows.map((_, i) => i + 1), xfmt: (v) => ECO.plain(String(rows[v - 1].c0 || '')), ymin: lo, ymax: hi, xlabel: s.xlab, ylabel: s.ylab, ylabelOff: 64, grid: s.grid });
    }
    out.push(ax.svg);
    if (lo < 0) out.push(ECO.line(ax.x, ax.sy(0), ax.x + ax.w, ax.sy(0), { color: P.ink, w: 1.5 }));
    const clipId = 'dclip';
    out.push(`<clipPath id="${clipId}"><rect x="${ax.x - 8}" y="${ax.y - 8}" width="${ax.w + 16}" height="${ax.h + 16}"/></clipPath>`);
    const inner = [];
    let eqs = [];
    if (s.type === 'bar' || s.type === 'stack') {
      const gw = ax.w / rows.length, bw = s.type === 'stack' ? Math.min(90, gw * 0.6) : Math.min(70, (gw * 0.76) / S.length);
      rows.forEach((r, i) => {
        let pos = 0, neg = 0;
        S.forEach((sr, j) => {
          const v = r['c' + sr.k]; if (!numOK(v)) return;
          let a, b, cx;
          if (s.type === 'stack') { cx = ax.sx(i + 1); if (+v >= 0) { a = pos; b = pos + +v; pos = b; } else { a = neg + +v; b = neg; neg = a; } }
          else { cx = ax.sx(i + 1) - (S.length * bw) / 2 + bw * (j + 0.5); a = Math.min(0, +v); b = Math.max(0, +v); }
          const ya = ax.sy(Math.max(lo, Math.min(hi, a))), yb = ax.sy(Math.max(lo, Math.min(hi, b))), w = s.type === 'stack' ? bw : bw - 4;
          inner.push(`<rect x="${(cx - w / 2).toFixed(1)}" y="${yb.toFixed(1)}" width="${w.toFixed(1)}" height="${Math.max(0, ya - yb).toFixed(1)}" fill="${col(j).f}" stroke="${P.ink}" stroke-width="1.6"/>`);
          if (s.vals) { if (s.type === 'stack') { if (ya - yb > 16 * ECO.textScale) labels.push([cx, (ya + yb) / 2 + 4.5 * ECO.textScale, fmt(+v, 3)]); } else labels.push([cx, +v >= 0 ? yb - 7 : ya + 16 * ECO.textScale, fmt(+v, 3)]); }
        });
      });
    } else {
      S.forEach((sr, j) => {
        const c = col(j);
        const pts = rows.map((r, i) => [numX ? +r.c0 : i + 1, r['c' + sr.k]]).filter((p) => numOK(p[1])).map((p) => [p[0], +p[1]]);
        if (s.type === 'line') pts.sort((a, b) => a[0] - b[0]);
        const sp = pts.map(([x, y]) => [ax.sx(x), ax.sy(y)]);
        if (s.type === 'line' && sp.length > 1) inner.push(`<path d="${ECO.pathOf(sp)}" fill="none" stroke="${c.s}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"${c.dash ? ` stroke-dasharray="${c.dash}"` : ''}/>`);
        if (s.trend && pts.length >= 2 && numX) {
          const f = fit(pts);
          if (f) { const X0 = Math.min(...pts.map((p) => p[0])), X1 = Math.max(...pts.map((p) => p[0])); inner.push(`<path d="M${ax.sx(X0).toFixed(1)},${ax.sy(f.m * X0 + f.b).toFixed(1)} L${ax.sx(X1).toFixed(1)},${ax.sy(f.m * X1 + f.b).toFixed(1)}" stroke="${c.s}" stroke-width="2.5" stroke-dasharray="8 6" fill="none"/>`); eqs.push({ j, f, name: sr.name }); }
        }
        sp.forEach(([x, y], q) => {
          inner.push(s.type === 'scatter' ? `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5.5" fill="${c.dot}" stroke="${P.ex ? '#111' : '#fff'}" stroke-width="1.3"/>` : `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5" fill="${c.dot}" stroke="${P.ink}" stroke-width="1.3"/>`);
          if (s.vals) labels.push([x + 8, y - 9, fmt(pts[q][1], 3), 'start']);
        });
      });
    }
    out.push(`<g clip-path="url(#${clipId})">${inner.join('')}</g>`);
    placeLabels(labels, out);
    let h = ax.y + ax.h + 62;
    const items = s.type === 'bar' || s.type === 'stack' ? swatches : s.type === 'scatter' ? S.map((x, i) => ({ label: x.name, swatch: col(i).dot })) : lines;
    if (eqs.length) {
      eqs.forEach((e) => {
        const t = `${eqs.length > 1 ? ECO.plain(e.name) + ': ' : 'Trend line: '}y = ${sig(e.f.m)}x ${e.f.b < 0 ? '−' : '+'} ${sig(Math.abs(e.f.b))}   (r² = ${e.f.r2.toFixed(2)})`;
        out.push(T(110, h + 14, t, { size: 14, weight: 600, fill: P.text })); h += 24 * ECO.textScale;
      });
      h += 4;
    }
    h = noteAndLegend(s, out, h, items, P);
    return { w: 1000, h: h + 8, body: out.join('') };
  }

  /* ---------- controls ---------- */
  const SAMPLE = () => ({ cols: ['Site', 'Spring', 'Summer'], rows: [{ c0: 'Site A', c1: 12, c2: 18 }, { c0: 'Site B', c1: 9, c2: 14 }, { c0: 'Site C', c1: 15, c2: 21 }, { c0: 'Site D', c1: 6, c2: 8 }] });
  ECO.register({
    tab: 'data', id: 'chart', name: 'Make a chart',
    intro: 'Make your own bar graph, line graph, scatter plot, pie chart or histogram. Type your data, paste it, or upload a spreadsheet (.xlsx or .csv), then download the chart as PNG or SVG.',
    src: 'Your own data. The example values are sample values: replace them with yours.',
    defaults: () => Object.assign({ _v: 1, title: SAMPLE_TITLE, type: 'bar', xlab: 'Site', ylab: 'Number of species', vals: true, legend: true, grid: true, trend: false, ymin: '', ymax: '', xmin: '', xmax: '', bins: 8, bw: '', hcol: 1, note: SAMPLE_NOTE }, SAMPLE()),
    ui(el, ctx) {
      const s = ctx.state, u = ECO.ui;
      const a = u.section(el, 'Chart type');
      u.select(a, '', s.type, TYPES, (v) => {
        // a histogram counts values, so its axes are "value" and "Frequency"; put the old labels back when leaving it
        if (v === 'hist' && s.type !== 'hist') { s.prevLab = [s.xlab, s.ylab]; s.xlab = s.cols[Math.min(s.cols.length - 1, +s.hcol || 1)]; s.ylab = 'Frequency'; }
        else if (s.type === 'hist' && v !== 'hist' && s.prevLab) { [s.xlab, s.ylab] = s.prevLab; }
        s.type = v; ctx.rebuild();
      });
      const hint = { bar: 'One bar per row; each data column is a different colour.', stack: 'Each row is one bar; the data columns are stacked on top of each other.', hbar: 'Like a bar graph, turned sideways. Good for long names.', line: 'Numbers in the first column (such as years) are spaced to scale; names are spaced evenly.', scatter: 'The first column holds the x values; each other column is a set of dots (y values).', pie: 'Uses the first data column. Each row is one slice.', hist: 'Groups the values of one column into bins and counts them (frequency).' }[s.type];
      u.note(a, hint);

      const d = u.section(el, 'Data');
      const up = h('label', { class: 'cbtn pri upbtn' }, 'Upload a spreadsheet (.xlsx, .csv)');
      const inp = h('input', { type: 'file', accept: '.xlsx,.csv,.tsv,.txt,text/csv', class: 'vh' });
      up.appendChild(inp); d.appendChild(up);
      inp.addEventListener('change', async () => {
        const f = inp.files && inp.files[0]; if (!f) return;
        try {
          let table;
          if (/\.xlsx$/i.test(f.name)) table = await parseXlsx(await f.arrayBuffer());
          else if (/\.xls$/i.test(f.name)) { ctx.toast('Old .xls files cannot be read. Save it as .xlsx or .csv and try again.'); return; }
          else table = parseDelimited(await f.text());
          const n = fromTable(s, table, f.name);
          if (!n) { ctx.toast('No data was found in that file.'); return; }
          ctx.rebuild(); ctx.toast(`Loaded ${n} rows and ${s.cols.length - 1} data column${s.cols.length > 2 ? 's' : ''} from ${f.name}${/\.xlsx$/i.test(f.name) ? ' (first sheet)' : ''}.`);
        } catch (e) { ctx.toast('That file could not be read. Try saving it as .csv.'); }
      });
      u.note(d, `The first row can hold column names. The first column is the group, name or x value; up to ${MAXS} more columns hold the numbers. Only the first sheet of an .xlsx file is read.`);
      const hr = u.row(d);
      s.cols.forEach((c, i) => u.text(hr, i ? `Column ${i + 1} name` : 'First column name', c, (v) => { s.cols[i] = v; ctx.redraw(); }));
      const br = u.row(d);
      if (s.cols.length < 1 + MAXS) u.button(br, '+ Add a data column', () => { s.cols.push(`Series ${s.cols.length}`); s.rows.forEach((r) => (r['c' + (s.cols.length - 1)] = '')); ctx.rebuild(); }, 'small');
      if (s.cols.length > 2) u.button(br, 'Remove the last column', () => { s.rows.forEach((r) => delete r['c' + (s.cols.length - 1)]); s.cols.pop(); ctx.rebuild(); }, 'small');
      u.button(br, 'Empty the table', () => { s.rows = [0, 1, 2].map(() => { const o = { c0: '' }; s.cols.forEach((_, i) => i && (o['c' + i] = '')); return o; }); ctx.rebuild(); }, 'small');
      const xnum = s.type === 'scatter' || s.type === 'hist';
      u.grid(d, s.cols.map((c, i) => ({ key: 'c' + i, label: ECO.plain(c) || `Column ${i + 1}`, type: i || xnum ? 'num' : 'text' })), s.rows, () => ctx.redraw(), { tall: true, blankRow: () => { const o = { c0: '' }; s.cols.forEach((_, i) => i && (o['c' + i] = '')); return o; }, addLabel: '+ Add row' });
      u.paste(d, 'Or paste from a spreadsheet (copy the cells, including a header row if you like)', 'raw', (text) => { const n = fromTable(s, parseDelimited(text)); if (!n) return ctx.toast('No rows were found.'); ctx.rebuild(); ctx.toast(`${n} rows pasted.`); });

      const l = u.section(el, 'Labels');
      if (s.type !== 'pie') {
        u.text(l, s.type === 'hbar' ? 'Label for the groups (left side)' : 'x-axis label', s.xlab, (v) => { s.xlab = v; ctx.redraw(); });
        u.text(l, s.type === 'hbar' ? 'Label for the values (bottom)' : 'y-axis label', s.ylab, (v) => { s.ylab = v; ctx.redraw(); });
      }
      u.text(l, 'Note under the chart (for example, the source of the data)', s.note, (v) => { s.note = v; ctx.redraw(); });

      const o = u.section(el, 'Show');
      u.check(o, s.type === 'pie' ? 'Percentages on the slices' : 'Values on the chart', s.vals, (v) => { s.vals = v; ctx.redraw(); });
      if (s.type !== 'pie' && s.type !== 'hist') u.check(o, 'Key (legend) when there is more than one column', s.legend, (v) => { s.legend = v; ctx.redraw(); });
      if (s.type !== 'pie') u.check(o, 'Grid lines', s.grid, (v) => { s.grid = v; ctx.redraw(); });
      if (s.type === 'scatter' || s.type === 'line') u.check(o, 'Straight trend line (line of best fit) with its equation', s.trend, (v) => { s.trend = v; ctx.redraw(); });
      if (s.type === 'line' && s.trend && !xIsNum(s)) u.note(o, 'A trend line needs numbers in the first column.');
      if (s.type === 'hist') {
        if (s.cols.length > 2) u.select(o, 'Column to count', s.hcol, s.cols.slice(1).map((c, i) => [i + 1, c]), (v) => { if (s.xlab === s.cols[+s.hcol || 1]) s.xlab = s.cols[+v]; s.hcol = +v; ctx.rebuild(); });
        u.range(o, 'About how many bins', s.bins, (v) => { s.bins = v; ctx.redraw(); }, { min: 3, max: 20 });
        u.num(o, 'Or set the bin width', s.bw, (v) => { s.bw = v; ctx.redraw(); }, { min: 0 });
      }
      if (s.type !== 'pie') {
        const r = u.row(o);
        const cl = (k) => (v) => { s[k] = v; ctx.redraw(); };
        const n1 = u.num(r, 'Lowest value on the axis (blank = automatic)', s.ymin, cl('ymin')), n2 = u.num(r, 'Highest value (blank = automatic)', s.ymax, cl('ymax'));
        [[n1, 'ymin'], [n2, 'ymax']].forEach(([n, k]) => n.addEventListener('input', () => { if (n.value === '') { s[k] = ''; ctx.redraw(); } }));
      }
    },
    draw,
    csv(ctx) { const s = ctx.state; return ECO.csv([s.cols.map((c) => ECO.plain(c)), ...s.rows.map((r) => s.cols.map((_, i) => (r['c' + i] == null ? '' : r['c' + i])))]); },
  });
})();
