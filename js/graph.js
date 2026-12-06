/* Ecology Diagram Builder — box-and-arrow diagram editor used for food chains, food webs and nutrient cycles. */
(function () {
  'use strict';
  const ECO = window.ECO, esc = ECO.esc;
  const W = 1000, TOP = 10, BOT = 560;
  const ROWS = [5, 4, 3, 2, 1, 9, 0];
  const SEL = '#f08a24';

  ECO.graphPanel = function (cfg) {
    let uid = 1;
    const nid = () => 'k' + uid++;
    const bump = (s) => { for (const x of [...s.nodes, ...s.edges]) { const n = +String(x.id).slice(1); if (n >= uid) uid = n + 1; } };
    const make = (title, nodes, edges, opt = {}) => {
      const ids = {};
      const ns = nodes.map(([l, lv, x, y]) => { const id = nid(); ids[l] = id; return { id, label: l, level: lv, x: x || 0, y: y || 0 }; });
      return Object.assign({ title, nodes: ns, edges: edges.map(([a, b, t, bend, both]) => Object.assign({ id: nid(), from: ids[a], to: ids[b], label: t || '' }, bend ? { bend } : {}, both ? { both: true } : {})), bands: false }, opt);
    };
    const T = cfg.templates(make, arrange);
    const firstKey = Object.keys(T)[0];
    let sel = null, linkFrom = null, connect = false, drag = null;
    const past = [], future = [];
    let C = null; // ctx

    function rowsIn(s) { return ROWS.filter((l) => s.nodes.some((n) => +n.level === l)); }
    function rowY(s) { const r = rowsIn(s), m = {}, n = r.length; r.forEach((l, i) => (m[l] = n === 1 ? (TOP + BOT) / 2 : TOP + 40 + i * ((BOT - TOP - 80) / (n - 1)))); return m; }
    function arrange(s, fixX) { const ry = rowY(s), x0 = s.bands ? 210 : 70, x1 = 950; for (const l of rowsIn(s)) { const ns = s.nodes.filter((n) => +n.level === l); ns.forEach((n, i) => { n.x = Math.round(x0 + ((x1 - x0) * (i + 0.5)) / ns.length); n.y = Math.round(ry[l]); if (fixX && fixX[n.label] != null) n.x = fixX[n.label]; }); } return s; }

    const blankOn = (s, k) => s.blanks === k || s.blanks === 'both';
    const letters = (s) => { const m = {}; [...s.nodes].sort((a, b) => a.y - b.y || a.x - b.x).forEach((n, i) => (m[n.id] = i < 26 ? String.fromCharCode(65 + i) : 'A' + String.fromCharCode(39 + i))); return m; };
    const numbers = (s) => { const m = {}; let i = 1; s.edges.filter((e) => e.label).forEach((e) => (m[e.id] = i++)); return m; };
    const boxOf = (s, n, L) => { const t = blankOn(s, 'nodes') ? L[n.id] : n.label; return { t, w: blankOn(s, 'nodes') ? 48 * ECO.textScale : Math.max(84, ECO.measure(t, 15, 600) + 30), h: 40 * Math.max(1, ECO.textScale * 0.92) }; };
    function clip(n, b, tx, ty, gap) { const dx = tx - n.x, dy = ty - n.y; if (!dx && !dy) return [n.x, n.y]; const k = Math.min((b.w / 2 + gap) / Math.abs(dx || 1e-9), (b.h / 2 + gap) / Math.abs(dy || 1e-9)); return [n.x + dx * k, n.y + dy * k]; }

    function draw(ctx) {
      C = ctx;
      const s = ctx.state, P = ECO.pal(), exp = ctx.exporting, L = letters(s), N = numbers(s);
      const parts = [], labs = [];
      const ry = rowY(s);
      if (s.bands && s.nodes.length) {
        const r = rowsIn(s), step = r.length > 1 ? (BOT - TOP - 80) / (r.length - 1) : 200, hh = Math.min(step, 200);
        r.forEach((l, i) => {
          const y = ry[l], lv = ECO.LEVELS[l], c = P.level(l);
          const y0 = Math.max(0, y - hh / 2), y1 = Math.min(BOT + 20, y + hh / 2);
          parts.push(`<rect x="0" y="${y0}" width="${W}" height="${y1 - y0}" fill="${P.ex ? (i % 2 ? '#fff' : '#f1f1f1') : c.f}" opacity="${P.ex ? 1 : 0.32}"/>`);
          parts.push(ECO.text(16, y - 3, lv.band, { size: 14, weight: 700, fill: P.ex ? '#111' : c.s }));
          if (l >= 1 && l <= 5) parts.push(ECO.text(16, y + 2 + 13 * ECO.textScale, `Trophic level ${l}`, { size: 13, fill: P.muted }));
        });
      }
      if (cfg.extraDraw) parts.push(cfg.extraDraw(s, P));
      const byId = Object.fromEntries(s.nodes.map((n) => [n.id, n])), B = Object.fromEntries(s.nodes.map((n) => [n.id, boxOf(s, n, L)]));
      const placed = s.nodes.map((n) => [n.x, n.y, B[n.id].w + 24, B[n.id].h + 6]); // label rectangles so far, as [cx, cy, w, h]; boxes count too
      for (const e of s.edges) {
        const a = byId[e.from], b = byId[e.to]; if (!a || !b) continue;
        const rev = s.edges.some((f) => f.from === e.to && f.to === e.from);
        const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1;
        const off = rev ? 44 : +(e.bend || 0), c = [mx - (dy / len) * off, my + (dx / len) * off];
        const p0 = clip(a, B[a.id], c[0], c[1], e.both ? 7 : 4), p1 = clip(b, B[b.id], c[0], c[1], 7);
        const isSel = !exp && sel && sel.e === e.id, col = isSel ? SEL : P.ink;
        const d = `M${p0[0].toFixed(1)},${p0[1].toFixed(1)} Q${c[0].toFixed(1)},${c[1].toFixed(1)} ${p1[0].toFixed(1)},${p1[1].toFixed(1)}`;
        if (!exp) parts.push(`<path d="${d}" stroke="transparent" stroke-width="18" fill="none" data-e="${e.id}" style="cursor:pointer"/>`);
        parts.push(`<path d="${d}" stroke="${col}" stroke-width="${isSel ? 3 : 2}" fill="none"${e.both ? ` marker-start="url(#${ECO.marker(col)})"` : ''} marker-end="url(#${ECO.marker(col)})" pointer-events="none"/>`);
        if (e.label) {
          const blank = blankOn(s, 'arrows'), k = ECO.textScale, lw = blank ? 26 * k : ECO.measure(ECO.plain(e.label), 13.5) + 10, lh = blank ? 26 * k : 20 * k;
          // point at t along the arrow (0.5 = middle); curved pairs are moved off the curve, to the outer side
          const at = (t) => {
            let lx = (1 - t) * (1 - t) * p0[0] + 2 * (1 - t) * t * c[0] + t * t * p1[0], ly = (1 - t) * (1 - t) * p0[1] + 2 * (1 - t) * t * c[1] + t * t * p1[1];
            if (off && !blank) {
              const nx = (-dy / len) * Math.sign(off), ny = (dx / len) * Math.sign(off), push = Math.abs(nx) * (lw / 2 + 4) + Math.abs(ny) * 13 * k;
              lx += nx * push; ly += ny * push;
              lx = Math.max(lw / 2 + 4, Math.min(W - lw / 2 - 4, lx));
            }
            return [lx, ly];
          };
          // slide the label along its arrow until it clears other labels and boxes (needed most with large text)
          const hits = (lx, ly) => placed.some((r) => Math.abs(r[0] - lx) * 2 < r[2] + lw + 4 && Math.abs(r[1] - ly) * 2 < r[3] + lh + 2);
          let [lx, ly] = at(0.5);
          const nx = -dy / len, ny = dx / len, side = lh / 2 + 6 + Math.abs(nx) * lw / 2; // beside the arrow instead of on it
          const tries = [0.5, 0.42, 0.58, 0.35, 0.65, 0.28, 0.72].map(at).concat([1, 1.8, 2.6].flatMap((f) => [-1, 1].map((g) => { const m = at(0.5); return [m[0] + g * f * nx * side, m[1] + g * f * ny * side]; })));
          for (const q of tries) { if (!hits(q[0], q[1])) { [lx, ly] = q; break; } }
          placed.push([lx, ly, lw, lh]);
          if (blankOn(s, 'arrows')) labs.push(`<g pointer-events="none"><circle cx="${lx}" cy="${ly}" r="${12 * ECO.textScale}" fill="#fff" stroke="${P.ink}" stroke-width="1.6"/>${ECO.text(lx, ly + 5 * ECO.textScale, String(N[e.id]), { size: 14, weight: 700, anchor: 'middle' })}</g>`);
          else { labs.push(`<g pointer-events="none"><rect x="${(lx - lw / 2).toFixed(1)}" y="${(ly - 10 * ECO.textScale).toFixed(1)}" width="${lw.toFixed(1)}" height="${20 * ECO.textScale}" rx="6" fill="#fff" opacity="0.93"/>${ECO.text(lx, ly + 4.5 * ECO.textScale, e.label, { size: 13.5, italic: true, anchor: 'middle', fill: P.text })}</g>`); }
        }
      }
      parts.push(...labs);
      for (const n of s.nodes) {
        const b = B[n.id], c = P.level(n.level), isSel = !exp && sel && sel.n === n.id, isFrom = !exp && linkFrom === n.id;
        const tag = (ECO.LEVELS[n.level] || {}).tag && !blankOn(s, 'nodes') ? ECO.LEVELS[n.level].tag : '';
        const tagSvg = tag ? (() => { const tk = ECO.textScale, tw = ECO.measure(tag, 10.5, 800) + 14, ty = n.y - b.h / 2 - 9 * tk; return `<rect x="${(n.x - tw / 2).toFixed(1)}" y="${ty - 8 * tk}" width="${tw.toFixed(1)}" height="${16 * tk}" rx="${8 * tk}" fill="${P.ex ? '#fff' : c.s}" stroke="${P.ink}" stroke-width="1.4"/>` + ECO.text(n.x, ty + 3.8 * tk, tag, { size: 10.5, weight: 800, anchor: 'middle', fill: P.ex ? '#111' : '#fff' }); })() : '';
        parts.push(`<g data-n="${n.id}" style="cursor:${connect ? 'crosshair' : 'grab'}">${ECO.box(n.x - b.w / 2, n.y - b.h / 2, b.w, b.h, { fill: c.f, stroke: isSel || isFrom ? SEL : P.ink, sw: isSel || isFrom ? 3.2 : tag ? 3 : undefined, dash: isFrom ? '6 4' : '', r: 12 })}${ECO.text(n.x, n.y + 5.5 * ECO.textScale, b.t, { size: 15, weight: blankOn(s, 'nodes') ? 700 : 600, anchor: 'middle', fill: P.text })}${tagSvg}</g>`);
      }
      if (!s.nodes.length && !exp) parts.push(ECO.text(W / 2, 280, 'Add an organism or reservoir on the right to start.', { size: 17, anchor: 'middle', fill: P.muted }));
      // answer key
      const key = [];
      if (s.key) {
        if (blankOn(s, 'nodes')) s.nodes.forEach((n) => key.push([L[n.id], n.label]));
        if (blankOn(s, 'arrows')) s.edges.filter((e) => e.label).forEach((e) => key.push([N[e.id], e.label]));
        key.sort((a, b) => (typeof a[0] === 'number') - (typeof b[0] === 'number') || String(a[0]).localeCompare(String(b[0]), 'en', { numeric: true }));
      }
      let hgt = BOT + 10;
      if (key.length) {
        const cols = 3, rows = Math.ceil(key.length / cols);
        parts.push(ECO.line(30, hgt + 6, W - 30, hgt + 6, { color: P.grid, w: 1.5 }));
        parts.push(ECO.text(30, hgt + 32, 'Answer key', { size: 16, weight: 700, head: true }));
        key.forEach(([a, b], i) => { const c = Math.floor(i / rows), r = i % rows; parts.push(ECO.text(30 + c * 320, hgt + 58 + r * 23 * ECO.textScale, `${a}   ${b}`, { size: 14 })); });
        hgt += 50 + rows * 23 * ECO.textScale;
      }
      if (cfg.legend && !P.ex && !s.blanks.match(/nodes|both/)) {
        const used = [...new Set(s.nodes.map((n) => +n.level))].sort((a, b) => (a === 9 ? 6 : a === 0 ? 7 : a) - (b === 9 ? 6 : b === 0 ? 7 : b));
        if (used.length > 1 && !s.bands) {
          const lg = ECO.legend(30, hgt + 18, used.map((l) => ({ label: ECO.LEVELS[l].n, swatch: P.level(l).f })));
          parts.push(lg.svg); hgt += lg.h + 4;
        }
      }
      return { w: W, h: hgt, body: parts.join('') };
    }

    /* ---------- editing ---------- */
    const snap = () => JSON.stringify(C.state);
    const commit = () => { past.push(snap()); if (past.length > 80) past.shift(); future.length = 0; };
    const restore = (j) => { const o = JSON.parse(j); Object.keys(C.state).forEach((k) => delete C.state[k]); Object.assign(C.state, o); bump(C.state); sel = null; linkFrom = null; C.rebuild(); };
    const edit = (fn) => { commit(); fn(); C.redraw(); refreshSel(); };
    let selBox = null, connectBtn = null;
    function delSel() { if (!sel) return; edit(() => { const s = C.state; if (sel.n) { s.edges = s.edges.filter((e) => e.from !== sel.n && e.to !== sel.n); s.nodes = s.nodes.filter((n) => n.id !== sel.n); } else s.edges = s.edges.filter((e) => e.id !== sel.e); sel = null; }); }
    const lvOpts = cfg.groups || Object.entries(ECO.LEVELS).filter(([k]) => k !== '6' && k !== '7').map(([k, l]) => [k, l.n]);
    let typing = false;
    function refreshSel() {
      if (!selBox) return;
      const s = C.state, u = ECO.ui;
      selBox.innerHTML = '';
      if (sel && sel.n) {
        const n = s.nodes.find((x) => x.id === sel.n); if (!n) { sel = null; return refreshSel(); }
        selBox.appendChild(ECO.h('h3', {}, 'Selected box'));
        const i = u.text(selBox, 'Label', n.label, (v) => { if (!typing) { commit(); typing = true; } n.label = v; C.redraw(); });
        i.addEventListener('blur', () => (typing = false));
        u.select(selBox, 'Group', n.level, lvOpts, (v) => edit(() => (n.level = +v)));
        u.button(selBox, 'Delete box', delSel, 'small');
      } else if (sel && sel.e) {
        const e = s.edges.find((x) => x.id === sel.e); if (!e) { sel = null; return refreshSel(); }
        const nm = (id) => ECO.plain((s.nodes.find((x) => x.id === id) || {}).label || '');
        selBox.appendChild(ECO.h('h3', {}, 'Selected arrow'));
        u.note(selBox, `${esc(nm(e.from))} → ${esc(nm(e.to))}`);
        const i = u.text(selBox, 'Label on the arrow (optional)', e.label, (v) => { if (!typing) { commit(); typing = true; } e.label = v; C.redraw(); }, { placeholder: 'e.g. respiration' });
        i.addEventListener('blur', () => (typing = false));
        const r = u.row(selBox);
        u.button(r, 'Reverse direction', () => edit(() => { [e.from, e.to] = [e.to, e.from]; }), 'small');
        u.button(r, 'Bend', () => edit(() => { e.bend = ((+e.bend || 0) + 40 > 80 ? -80 : (+e.bend || 0) + 40); }), 'small');
        u.button(r, 'Delete arrow', delSel, 'small');
        u.check(selBox, 'Arrowheads at both ends (for example, competition)', !!e.both, (v) => edit(() => { e.both = v; }));
      } else u.note(selBox, 'Tap a box or an arrow on the sheet to rename, regroup or delete it. Drag boxes to move them.');
    }

    function ui(el, ctx) {
      C = ctx; bump(ctx.state); sel = null; linkFrom = null; connect = false;
      const s = ctx.state, u = ECO.ui;
      const t = u.section(el, 'Start from');
      u.select(t, 'Template', s.template, Object.entries(T).map(([k, v]) => [k, v.name]), (v) => { commit(); const n = T[v].make(); Object.keys(s).forEach((k) => { if (!['_v', 'blanks', 'key', ...(cfg.keep || [])].includes(k)) delete s[k]; }); Object.assign(s, n, { template: v }); bump(s); ctx.rebuild(); toast(`Loaded "${T[v].name}". Undo brings back your previous diagram.`); });
      const r0 = u.row(t);
      u.button(r0, 'Undo', () => { if (!past.length) return; future.push(snap()); restore(past.pop()); }, 'small');
      u.button(r0, 'Redo', () => { if (!future.length) return; past.push(snap()); restore(future.pop()); }, 'small');

      const a = u.section(el, cfg.addTitle || 'Add a box');
      const r1 = u.row(a);
      const nameI = u.text(r1, 'Name', '', () => {}, { placeholder: cfg.placeholder || 'e.g. Earthworm' });
      const lvlS = u.select(r1, 'Group', cfg.defaultGroup == null ? 2 : cfg.defaultGroup, lvOpts, () => {});
      const add = () => {
        const name = nameI.value.trim(); if (!name) { nameI.focus(); toast('Type a name first.'); return; }
        const lv = +lvlS.value;
        edit(() => { const same = s.nodes.filter((n) => +n.level === lv); const ry = rowY({ nodes: [...s.nodes, { level: lv }] }); const n = { id: nid(), label: name, level: lv, x: same.length ? Math.min(930, Math.max(...same.map((q) => q.x)) + 150) : s.bands ? 280 : 140, y: same.length ? same[0].y : Math.round(ry[lv] == null ? (TOP + BOT) / 2 : ry[lv]) }; if (same.length && Math.max(...same.map((q) => q.x)) + 150 > 930) n.y = Math.min(BOT - 25, n.y + 50); s.nodes.push(n); sel = { n: n.id }; });
        nameI.value = ''; toast(`Added ${ECO.plain(name)}. Use "Draw arrows" to link it.`);
      };
      nameI.addEventListener('keydown', (e) => { if (e.key === 'Enter') add(); });
      const r2 = u.row(a);
      u.button(r2, 'Add to diagram', add, 'pri');
      connectBtn = u.button(r2, 'Draw arrows', () => { connect = !connect; linkFrom = null; sel = null; connectBtn.setAttribute('aria-pressed', connect); connectBtn.textContent = connect ? 'Done drawing' : 'Draw arrows'; toast(connect ? (cfg.connectHint || 'Tap the box the arrow starts from, then the box it points to.') : ''); refreshSel(); ctx.redraw(); });
      connectBtn.setAttribute('aria-pressed', 'false');
      if (cfg.bands) {
        const r3 = u.row(a);
        u.button(r3, 'Tidy into trophic levels', () => edit(() => arrange(s)), 'small');
        u.check(a, 'Show trophic level bands', s.bands, (v) => edit(() => { s.bands = v; }));
      }
      u.note(a, 'For chemical formulas type <code>CO_2</code>, <code>NH_4^+</code> or <code>PO_4^3-</code>.');
      if (cfg.extraUI) cfg.extraUI(el, ctx, edit);
      selBox = u.section(el, '');
      refreshSel();
      const ex = u.section(el, 'Exam question');
      u.select(ex, 'Blank out', s.blanks, [['none', 'Nothing'], ['nodes', cfg.nodeWord || 'Boxes (letters A, B, C)'], ['arrows', 'Arrow labels (numbers)'], ['both', 'Both']], (v) => edit(() => (s.blanks = v)));
      u.check(ex, 'Show the answer key under the diagram', s.key, (v) => edit(() => (s.key = v)));
      if (cfg.legend) { const lg = ECO.h('div', { class: 'legendui' }); lg.innerHTML = lvOpts.map(([k, n]) => `<span><i style="background:${ECO.pal().level(+k).f}"></i>${esc(n)}</span>`).join(''); ex.appendChild(lg); }
      if (cfg.note) u.note(ex, cfg.note);
    }
    const toast = (t) => C && C.toast(t);

    function mount(ctx) {
      C = ctx;
      const svg = ctx.svg, sig = { signal: ctx.signal };
      svg.addEventListener('pointerdown', (ev) => {
        const s = ctx.state, g = ev.target.closest('[data-n]'), e = ev.target.closest('[data-e]');
        if (g) {
          const id = g.dataset.n, n = s.nodes.find((x) => x.id === id); if (!n) return;
          if (connect) {
            if (!linkFrom) { linkFrom = id; ctx.redraw(); toast('Now tap the box the arrow points to.'); }
            else if (linkFrom !== id) { const a0 = linkFrom; linkFrom = null; if (s.edges.some((x) => x.from === a0 && x.to === id)) { toast('That arrow already exists.'); ctx.redraw(); } else { edit(() => s.edges.push({ id: nid(), from: a0, to: id, label: '' })); toast('Arrow added. Tap the next start box, or "Done drawing".'); } }
            else { linkFrom = null; ctx.redraw(); }
            return;
          }
          const p = ctx.toBody(ev);
          drag = { n, dx: n.x - p.x, dy: n.y - p.y, before: snap(), moved: false };
          sel = { n: id }; svg.setPointerCapture(ev.pointerId); ctx.redraw(); refreshSel(); ev.preventDefault(); return;
        }
        if (e && !connect) { sel = { e: e.dataset.e }; ctx.redraw(); refreshSel(); return; }
        linkFrom = null; if (sel) { sel = null; refreshSel(); } ctx.redraw();
      }, sig);
      svg.addEventListener('pointermove', (ev) => {
        if (!drag) return;
        const p = ctx.toBody(ev);
        const x = Math.round(Math.max(40, Math.min(W - 40, p.x + drag.dx))), y = Math.round(Math.max(TOP + 10, Math.min(BOT - 10, p.y + drag.dy)));
        if (!drag.moved && Math.abs(x - drag.n.x) + Math.abs(y - drag.n.y) < 3) return;
        if (!drag.moved) { past.push(drag.before); future.length = 0; drag.moved = true; }
        drag.n.x = x; drag.n.y = y; ctx.redraw();
      }, sig);
      const end = () => { drag = null; };
      svg.addEventListener('pointerup', end, sig);
      svg.addEventListener('pointercancel', end, sig);
      svg.addEventListener('dblclick', (ev) => { const g = ev.target.closest('[data-n]'); if (g && selBox) { const i = selBox.querySelector('input'); if (i) i.focus(); } }, sig);
    }
    function key(e, ctx) {
      const inField = /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName);
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !inField) { e.preventDefault(); if (e.shiftKey) { if (future.length) { past.push(snap()); restore(future.pop()); } } else if (past.length) { future.push(snap()); restore(past.pop()); } return; }
      if (inField) return;
      if ((e.key === 'Delete' || e.key === 'Backspace') && sel) { e.preventDefault(); delSel(); }
      if (e.key === 'Escape') { connect = false; linkFrom = null; sel = null; if (connectBtn) { connectBtn.setAttribute('aria-pressed', 'false'); connectBtn.textContent = 'Draw arrows'; } refreshSel(); ctx.redraw(); }
    }
    function defaults() { uid = 1; const t = T[firstKey].make(); return Object.assign({ _v: cfg.version || 1, template: firstKey, blanks: 'none', key: false }, t); }
    function csv(ctx) {
      const s = ctx.state, nm = (id) => (s.nodes.find((n) => n.id === id) || {}).label || '';
      return ECO.csv([['From', 'To', 'Arrow label', 'From group', 'To group'], ...s.edges.map((e) => [nm(e.from), nm(e.to), e.label, ECO.LEVELS[(s.nodes.find((n) => n.id === e.from) || {}).level]?.n || '', ECO.LEVELS[(s.nodes.find((n) => n.id === e.to) || {}).level]?.n || ''])]);
    }
    return Object.assign({ defaults, ui, draw, mount, key, csv }, cfg.panel);
  };
})();
