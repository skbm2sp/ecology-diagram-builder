/* Ecology Diagram Builder — tabs, routing, rendering and downloads. */
(function () {
  'use strict';
  const ECO = window.ECO, $ = (id) => document.getElementById(id), esc = ECO.esc;
  const TABS = [
    { id: 'population', name: 'Population', sub: 'Chapter 53', icon: '<circle cx="9" cy="8" r="3.2"/><circle cx="19" cy="6" r="3.6"/><circle cx="29" cy="8" r="3.2"/><path d="M4 20c0-4 2.5-7 5-7s5 3 5 7zM13.5 20c0-5 2.7-8.5 5.5-8.5s5.5 3.5 5.5 8.5zM24 20c0-4 2.5-7 5-7s5 3 5 7z"/>' },
    { id: 'community', name: 'Community', sub: 'Chapter 54', icon: '<path d="M4 18c1-8 7-13 15-13-1 8-6 13-15 13z"/><circle cx="27" cy="9" r="4.5"/><path d="M21 21c0-4 2.7-7 6-7s6 3 6 7z"/>' },
    { id: 'ecosystem', name: 'Ecosystem', sub: 'Chapter 55', icon: '<circle cx="11" cy="9" r="5"/><path d="M11 1.5v2M11 14.5v2M3.5 9h2M16.5 9h2M5.6 3.6l1.4 1.4M15 13l1.4 1.4M5.6 14.4 7 13M15 5l1.4-1.4" stroke="currentColor" stroke-width="1.8" fill="none"/><path d="M19 21c0-6 4-10 13-11-1 7-5 11-13 11z"/>' },
    { id: 'data', name: 'Data and Trends', sub: 'Your own charts', icon: '<rect x="4" y="11" width="6" height="9" rx="1"/><rect x="13" y="6" width="6" height="14" rx="1"/><rect x="22" y="2" width="6" height="18" rx="1"/><path d="M2 21h32" stroke="currentColor" stroke-width="2" fill="none"/>' },
  ];
  // the order of the subtabs in each main tab (Aurus's order); panels not listed are not shown
  const ORDER = ['density', 'growth', 'limiting', 'age-structure', 'mark-recapture', 'survivorship',
    'diversity', 'succession', 'trophic', 'stability', 'biogeography', 'interactions',
    'food-web', 'pyramids', 'cycles',
    'chart'];
  // cloud colours: [fill, shade] when the tab is open / closed. Data and Trends uses peach so it stands apart.
  const CLOUD = { on: ['#7fe0c2', '#4cc29e'], off: ['#cdd2f1', '#a9b1e4'], dataOn: ['#ffb877', '#f0924a'], dataOff: ['#ffe0bf', '#f7c38f'] };

  /* ---------- cloud buttons ---------- */
  const CIRC = [[42, 54, 28], [76, 36, 28], [116, 30, 31], [156, 38, 28], [180, 56, 22], [146, 64, 25], [104, 64, 27], [66, 66, 24], [30, 62, 18]];
  function cloud(fill, shade, id, stretch) {
    const c = (dx, dy, extra, f) => CIRC.map(([x, y, r]) => `<circle cx="${x + dx}" cy="${y + dy}" r="${r + extra}" fill="${f}"/>`).join('');
    return `<svg viewBox="0 0 210 92"${stretch ? ' preserveAspectRatio="none"' : ''} aria-hidden="true"><defs><clipPath id="${id}">${c(0, 0, 0, '#000')}</clipPath></defs><g>${c(3.5, 3.5, 2.5, '#2b2e4a')}</g><g>${c(0, 0, 2.5, '#2b2e4a')}</g><g>${c(0, 0, 0, fill)}</g><g clip-path="url(#${id})"><ellipse cx="150" cy="96" rx="96" ry="40" fill="${shade}"/><ellipse cx="70" cy="30" rx="18" ry="9" fill="#fff" opacity=".55" transform="rotate(-18 70 30)"/></g></svg>`;
  }

  /* ---------- state ---------- */
  const store = {
    get(k, d) { try { const v = localStorage.getItem('eco2:' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('eco2:' + k, JSON.stringify(v)); } catch (e) { /* storage unavailable */ } },
    del(k) { try { localStorage.removeItem('eco2:' + k); } catch (e) { /* ignore */ } },
  };
  ECO.style = store.get('style', 'colour');
  let current = null, ctx = null;
  const fresh = (p) => JSON.parse(JSON.stringify(p.defaults()));
  const stateOf = (p) => { const d = fresh(p); const s = store.get('p:' + p.id, null); return s && s._v === d._v ? Object.assign(d, s) : d; };

  /* ---------- rendering ---------- */
  const TITLE_H = 74;
  function compose(exporting) {
    ECO.resetDefs();
    ctx.exporting = !!exporting;
    const r = current.draw(ctx);
    const W = r.w || 1000;
    const title = (ctx.state.title || '').trim();
    const off = title ? TITLE_H : 24;
    const H = Math.ceil(r.h + off + 26);
    let s = `<rect width="${W}" height="${H}" fill="#ffffff"/>`;
    if (title) s += ECO.text(W / 2, 46, title, { size: 27, weight: 800, anchor: 'middle', head: true, fill: ECO.pal().text });
    s += `<g transform="translate(0,${off})">${r.body}</g>`;
    ctx.exporting = false;
    return { inner: `<defs>${ECO.defs()}</defs>` + s, W, H, off };
  }
  ECO.compose = compose;
  function render() {
    if (!current) return;
    const svg = $('sheet');
    const c = compose(false);
    svg.setAttribute('viewBox', `0 0 ${c.W} ${c.H}`);
    svg.parentNode.classList.toggle('fit', c.H / c.W <= 0.8); // wide diagrams shrink to fit the window; tall worksheets scroll
    svg.setAttribute('font-family', ECO.FONT_BODY);
    svg.innerHTML = c.inner;
    ctx.offset = c.off;
    store.set('p:' + current.id, ctx.state);
  }
  let rafPending = false;
  const redraw = () => { if (rafPending) return; rafPending = true; requestAnimationFrame(() => { rafPending = false; render(); }); };
  const toast = (t) => { $('toast').textContent = t; clearTimeout(toast.h); toast.h = setTimeout(() => ($('toast').textContent = ''), 4000); };
  ECO.toast = toast;

  function openPanel(p, push) {
    current = p;
    const state = stateOf(p);
    if (ECO._ac) ECO._ac.abort();
    ECO._ac = new AbortController();
    ctx = { state, redraw, toast, svg: $('sheet'), offset: 0, panel: p, signal: ECO._ac.signal, rebuild: () => { store.set('p:' + p.id, state); openPanel(p, false); } };
    ctx.toBody = (ev) => { const svg = $('sheet'); const pt = svg.createSVGPoint(); pt.x = ev.clientX; pt.y = ev.clientY; const q = pt.matrixTransform(svg.getScreenCTM().inverse()); return { x: q.x, y: q.y - ctx.offset }; };
    // tabs
    $('maintabs').querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.tab === p.tab ? 'true' : 'false'));
    $('maintabs').querySelectorAll('button').forEach((b) => { const on = b.dataset.tab === p.tab, c = b.dataset.tab === 'data' ? CLOUD[on ? 'dataOn' : 'dataOff'] : CLOUD[on ? 'on' : 'off']; b.innerHTML = cloud(c[0], c[1], 'cl-' + b.dataset.tab, b.dataset.tab === 'data') + b.querySelector('.tabname').outerHTML; });
    document.body.dataset.tab = p.tab;
    const subs = ECO.panels.filter((x) => x.tab === p.tab);
    $('subtabs').innerHTML = subs.map((x) => `<button type="button" role="tab" data-id="${x.id}" aria-selected="${x === p}">${esc(x.name)}</button>`).join('');
    const act = $('subtabs').querySelector('[aria-selected=true]'); if (act && act.scrollIntoView) act.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    // controls
    const c = $('ctrl'); c.innerHTML = '';
    c.appendChild(ECO.h('h2', {}, esc(p.name)));
    c.appendChild(ECO.h('p', { class: 'intro' }, p.intro));
    const top = ECO.ui.section(c, '');
    top.style.borderTop = '0'; top.style.marginTop = '0'; top.style.paddingTop = '0';
    ECO.ui.text(top, 'Title on the sheet', state.title, (v) => { state.title = v; redraw(); });
    p.ui(c, ctx);
    const end = ECO.ui.section(c, '');
    ECO.ui.button(end, 'Reset this diagram to the example', () => { store.del('p:' + p.id); openPanel(p, false); toast('Reset to the example.'); }, 'small');
    // downloads
    const d = $('dlbar');
    const icon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v11m0 0-4.5-4.5M12 14l4.5-4.5M4 17v3h16v-3" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    d.innerHTML = `<button type="button" class="dlbtn pri" id="dPng">${icon}PNG</button><button type="button" class="dlbtn" id="dSvg">${icon}SVG</button>${p.csv ? `<button type="button" class="dlbtn" id="dCsv">${icon}CSV data</button>` : ''}`;
    $('dPng').onclick = () => download('png');
    $('dSvg').onclick = () => download('svg');
    if (p.csv) $('dCsv').onclick = () => download('csv');
    $('src').innerHTML = p.src;
    if (push !== false && location.hash !== '#' + p.id) history.replaceState(null, '', '#' + p.id);
    if (p.mount) p.mount(ctx);
    render();
  }

  async function download(kind) {
    const name = ECO.slug(ctx.state.title || current.name);
    try {
      if (kind === 'csv') { const r = await ECO.save(name + '.csv', '﻿' + current.csv(ctx), 'text/csv'); report(r, name + '.csv'); return; }
      const c = compose(true);
      const svg = await ECO.svgFile(c.inner, c.W, c.H);
      if (kind === 'svg') { report(await ECO.save(name + '.svg', svg, 'image/svg+xml'), name + '.svg'); return; }
      const blob = await ECO.toPng(svg, c.W, c.H, 3);
      report(await ECO.save(name + '.png', blob, 'image/png'), name + '.png');
    } catch (e) { toast('That download did not work in this browser. Try SVG instead.'); }
  }
  const report = (r, f) => toast(r === 'saved' ? `Downloaded ${f}.` : r === 'declined' ? 'Download cancelled.' : 'Downloads are blocked here. Open the site in its own tab to download.');

  /* ---------- boot ---------- */
  function boot() {
    ECO.panels = ECO.panels.filter((x) => ORDER.includes(x.id)).sort((a, b) => ORDER.indexOf(a.id) - ORDER.indexOf(b.id));
    $('maintabs').innerHTML = TABS.map((t) => `<button type="button" class="cloudbtn" data-tab="${t.id}" aria-pressed="false"><span class="tabname"><svg viewBox="0 0 36 22" width="34" height="22" fill="currentColor" aria-hidden="true">${t.icon}</svg><span>${t.name}</span></span></button>`).join('');
    $('maintabs').addEventListener('click', (e) => { const b = e.target.closest('[data-tab]'); if (!b) return; const p = ECO.panels.find((x) => x.tab === b.dataset.tab); if (p) openPanel(p); });
    $('subtabs').addEventListener('click', (e) => { const b = e.target.closest('[data-id]'); if (!b) return; openPanel(ECO.panels.find((x) => x.id === b.dataset.id)); });
    $('subtabs').addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const subs = ECO.panels.filter((x) => x.tab === current.tab); let i = subs.indexOf(current) + (e.key === 'ArrowRight' ? 1 : -1);
      i = (i + subs.length) % subs.length; openPanel(subs[i]); const b = $('subtabs').querySelector('[aria-selected=true]'); if (b) b.focus();
    });
    const STYLES = { colour: 'stColour', pastel: 'stPastel', exam: 'stExam' }, SIZES = { 1: 'ts100', 1.15: 'ts115', 1.3: 'ts130' };
    const setStyle = (s) => { if (!STYLES[s]) s = 'colour'; ECO.style = s; store.set('style', s); Object.entries(STYLES).forEach(([k, id]) => $(id).setAttribute('aria-pressed', k === s)); render(); };
    const setSize = (k) => { if (!SIZES[k]) k = 1; ECO.textScale = k; store.set('textScale', k); Object.entries(SIZES).forEach(([v, id]) => $(id).setAttribute('aria-pressed', +v === k)); render(); };
    Object.entries(STYLES).forEach(([k, id]) => { $(id).onclick = () => setStyle(k); });
    Object.entries(SIZES).forEach(([v, id]) => { $(id).onclick = () => setSize(+v); });
    ECO.textScale = SIZES[store.get('textScale', 1)] ? +store.get('textScale', 1) : 1;
    setStyle(ECO.style); setSize(ECO.textScale);
    ECO.initDownloads();
    const fromHash = () => ECO.panels.find((x) => '#' + x.id === location.hash);
    window.addEventListener('hashchange', () => { const p = fromHash(); if (p && p !== current) openPanel(p, false); });
    openPanel(fromHash() || ECO.panels.find((x) => x.tab === 'population'), false);
    // keep the header and the diagram in view: the sticky offset follows the header's real height
    const mast = document.querySelector('.masthead');
    if (mast && window.ResizeObserver) new ResizeObserver(() => document.documentElement.style.setProperty('--mast', mast.offsetHeight + 'px')).observe(mast);
    // re-render once web fonts are ready so text measurement is exact
    if (document.fonts && document.fonts.load) Promise.all([document.fonts.load('400 14px Jost'), document.fonts.load('600 14px Jost'), document.fonts.load('800 20px Urbanist')]).then(() => render()).catch(() => {});
    window.addEventListener('keydown', (e) => { if (current && current.key) current.key(e, ctx); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
