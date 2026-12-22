/* Shared helpers: saved settings, altitude marks, label placement and the map. */
(function () {
  'use strict';
  const Z = window.ZSE;
  const R = Math.PI / 180;

  Z.$ = (s, r) => (r || document).querySelector(s);
  Z.$$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  Z.esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  Z.pad3 = n => String(Math.round(n)).padStart(3, '0');

  /* ---------------------------------------------------------------- saved settings */
  const mem = {};
  Z.store = {
    get(k, d) { try { const v = localStorage.getItem('zql-' + k); return v == null ? (k in mem ? mem[k] : d) : v; } catch (e) { return k in mem ? mem[k] : d; } },
    set(k, v) { mem[k] = v; try { localStorage.setItem('zql-' + k, v); } catch (e) { /* private window */ } }
  };
  Z.flow = { sea: Z.store.get('sea', 'S') === 'N' ? 'N' : 'S', pdx: Z.store.get('pdx', 'W') === 'E' ? 'E' : 'W' };

  /* ---------------------------------------------------------------- altitudes
     '+120' at or above, '-100' at or below, '=100' at, '090/230' block, 'via' */
  Z.altNum = (h, short) => {
    const n = parseInt(h, 10);
    if (short) return String(h);
    return n >= 180 ? 'FL' + Z.pad3(n) : (n * 100).toLocaleString('en-US');
  };
  Z.altParse = tok => {
    if (tok === 'via') return { k: 'via' };
    if (tok.includes('/')) { const [a, b] = tok.split('/'); return { k: 'block', a, b }; }
    return { k: { '+': 'min', '-': 'max', '=': 'at' }[tok[0]], a: tok.slice(1) };
  };
  Z.altSay = tok => tok.split(' or ').map(t => {
    const p = Z.altParse(t);
    if (p.k === 'via') return 'descend via';
    if (p.k === 'block') return 'between ' + Z.altNum(p.a) + ' and ' + Z.altNum(p.b);
    return { min: 'at or above ', max: 'at or below ', at: 'at ' }[p.k] + Z.altNum(p.a);
  }).join(' or ');
  Z.alt = tok => {
    if (!tok) return '';
    return tok.split(' or ').map(t => {
      const p = Z.altParse(t);
      if (p.k === 'via') return '<span class="alt via">Descend via</span>';
      if (p.k === 'block') return `<span class="alt block" aria-label="${Z.altSay(t)}"><b class="max">${Z.altNum(p.b)}</b><b class="min">${Z.altNum(p.a)}</b></span>`;
      return `<span class="alt" aria-label="${Z.altSay(t)}"><b class="${p.k}">${Z.altNum(p.a)}</b></span>`;
    }).join('<span class="or">or</span>');
  };

  /* ---------------------------------------------------------------- text width */
  const cv = document.createElement('canvas').getContext('2d');
  Z.tw = (s, px, bold, mono) => { cv.font = (bold ? '700 ' : '400 ') + px + 'px ' + (mono ? '"B612 Mono", monospace' : 'B612, sans-serif'); return cv.measureText(s).width; };

  /* altitude chips drawn on a map. Returns {w, h, svg(x, y)} */
  Z.altChip = (tok, px) => {
    px = px || 14;
    const p = Z.altParse(tok), g = 3.5;
    if (p.k === 'via') { const w = Z.tw('via', px, true); return { w, h: px + 2 * g, svg: (x, y) => `<text class="chip" x="${x}" y="${y + g + px * 0.86}" font-size="${px}">via</text>` }; }
    const line = (x, y, w) => `<path class="chipline" d="M${x - 1} ${y}h${w + 2}"/>`;
    if (p.k === 'block') {
      const w = Z.tw('000', px, true), h = 2 * px + 3 * g;
      return { w, h, svg: (x, y) => line(x, y + 1, w) + `<text class="chip" x="${x}" y="${y + g + px * 0.86}" font-size="${px}">${p.b}</text><text class="chip" x="${x}" y="${y + g + px * 1.86 + 1}" font-size="${px}">${p.a}</text>` + line(x, y + h - 1, w) };
    }
    const w = Z.tw(p.a, px, true), h = px + 2 * g;
    return { w, h, svg: (x, y) => (p.k !== 'min' ? line(x, y + 1, w) : '') + `<text class="chip" x="${x}" y="${y + g + px * 0.86}" font-size="${px}">${p.a}</text>` + (p.k !== 'max' ? line(x, y + h - 1, w) : '') };
  };

  /* ---------------------------------------------------------------- label placement
     items: {w, h, ax, ay, dir (screen angle), r0}. blocks: {x, y, w, h, c}. Sets x, y and far */
  Z.place = function (items, W, H, blocks) {
    const hit = (a, b, m) => {
      const ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) + m, oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) + m;
      return ox > 0 && oy > 0 ? ox * oy : 0;
    };
    const radii = [0, 10, 22, 36, 52, 72, 96], turns = [0, 18, -18, 36, -36, 56, -56, 80, -80, 105, -105, 135, -135, 180];
    const best = it => {
      let b = null;
      for (const rr of radii) for (const t of turns) {
        const a = it.dir + t * R, rad = (it.r0 || 8) + rr, ca = Math.cos(a), sa = Math.sin(a);
        const cx = it.ax + ca * rad, cy = it.ay + sa * rad;
        const x = cx + (ca > 0.38 ? 0 : ca < -0.38 ? -it.w : -it.w / 2), y = cy + (sa > 0.38 ? 0 : sa < -0.38 ? -it.h : -it.h / 2);
        const box = { x, y, w: it.w, h: it.h };
        let c = rr * 1.1 + Math.abs(t) * 0.32;
        const out = Math.max(0, 4 - x) + Math.max(0, x + it.w - W + 4) + Math.max(0, 4 - y) + Math.max(0, y + it.h - H + 4);
        c += out * 24;
        for (const o of items) if (o !== it && o.x != null) { const k = hit(box, o, 5); if (k) c += 260 + k * 1.4; }
        for (const o of blocks) { const k = hit(box, o, 2); if (k) c += (o.c || 60) + k * (o.k == null ? 0.25 : o.k); }
        const mx = x + it.w / 2, my = y + it.h / 2, own = Math.hypot(mx - it.ax, my - it.ay);
        for (const o of items) if (o !== it && Math.hypot(mx - o.ax, my - o.ay) < own - 5) c += 46;
        if (!b || c < b.c) b = { c, x, y, rad };
      }
      it.x = b.x; it.y = b.y; it.far = b.rad > (it.r0 || 8) + 14; it.cost = b.c;
    };
    items.forEach(best);
    for (let k = 0; k < 3; k++) items.slice().sort((a, b) => b.cost - a.cost).forEach(best);
    /* trade places when that untangles two leader lines */
    const gap = (it, x, y) => Math.hypot(Math.max(x - it.ax, 0, it.ax - x - it.w), Math.max(y - it.ay, 0, it.ay - y - it.h));
    for (let pass = 0; pass < 3; pass++) for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) {
      const a = items[i], b = items[j]; if (Math.abs(a.w - b.w) > 46 || Math.abs(a.h - b.h) > 26) continue;
      const ax = b.x + b.w > W - 60 ? b.x + b.w - a.w : b.x, bx = a.x + a.w > W - 60 ? a.x + a.w - b.w : a.x, A = { x: ax, y: b.y, w: a.w, h: a.h }, B = { x: bx, y: a.y, w: b.w, h: b.h };
      if (gap(a, A.x, A.y) + gap(b, B.x, B.y) > gap(a, a.x, a.y) + gap(b, b.x, b.y) - 8) continue;
      if (A.x < 3 || B.x < 3 || A.x + A.w > W - 3 || B.x + B.w > W - 3 || hit(A, B, 2) || items.some(o => o !== a && o !== b && (hit(A, o, 2) || hit(B, o, 2)))) continue;
      a.x = A.x; a.y = A.y; b.x = B.x; b.y = B.y; a.far = gap(a, a.x, a.y) > (a.r0 || 8) + 12; b.far = gap(b, b.x, b.y) > (b.r0 || 8) + 12;
    }
    return items;
  };
  Z.leader = it => {
    if (!it.far) return '';
    const x = Math.max(it.x, Math.min(it.ax, it.x + it.w)), y = Math.max(it.y, Math.min(it.ay, it.y + it.h));
    return `<path class="leader" d="M${it.ax.toFixed(1)} ${it.ay.toFixed(1)}L${x.toFixed(1)} ${y.toFixed(1)}"/>`;
  };
  Z.alongBlocks = (pts, c, step) => {
    const out = [];
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / (step || 12)));
      for (let k = 0; k <= n; k++) out.push({ x: x0 + (x1 - x0) * k / n - 4, y: y0 + (y1 - y0) * k / n - 4, w: 8, h: 8, c: c, k: 0 });
    }
    return out;
  };

  /* ---------------------------------------------------------------- geometry */
  Z.inside = (p, la, lo) => {
    let c = false; const n = p.length / 2;
    for (let i = 0, j = n - 1; i < n; j = i++) {
      const yi = p[2 * i], xi = p[2 * i + 1], yj = p[2 * j], xj = p[2 * j + 1];
      if ((yi > la) !== (yj > la) && lo < (xj - xi) * (la - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  };
  Z.pairs = p => { const o = []; for (let i = 0; i < p.length; i += 2) o.push([p[i], p[i + 1]]); return o; };
  Z.dest = (la, lo, trueBrg, nm) => { const a = trueBrg * R; return [la + nm * Math.cos(a) / 60, lo + nm * Math.sin(a) / 60 / Math.cos(la * R)]; };
  /* smooth line through screen points */
  Z.curve = pts => {
    if (pts.length < 3) return 'M' + pts.map(p => p.map(n => n.toFixed(1)).join(' ')).join('L');
    let d = 'M' + pts[0].map(n => n.toFixed(1)).join(' ');
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2, t = 0.16;
      d += 'C' + [p1[0] + (p2[0] - p0[0]) * t, p1[1] + (p2[1] - p0[1]) * t, p2[0] - (p3[0] - p1[0]) * t, p2[1] - (p3[1] - p1[1]) * t, p2[0], p2[1]].map(n => n.toFixed(1)).join(' ');
    }
    return d;
  };
  Z.head = (p, q, s) => { // arrow head at q, coming from p
    const a = Math.atan2(q[1] - p[1], q[0] - p[0]); s = s || 11;
    const pt = (d, o) => [q[0] + Math.cos(a) * d - Math.sin(a) * o, q[1] + Math.sin(a) * d + Math.cos(a) * o].map(n => n.toFixed(1)).join(' ');
    return `M${pt(s * 0.75, 0)}L${pt(-s * 0.45, s * 0.62)}L${pt(-s * 0.2, 0)}L${pt(-s * 0.45, -s * 0.62)}Z`;
  };
  Z.wedge = (cx, cy, r0, r1, from, to) => { // compass angles, clockwise from 'from' to 'to'
    let sw = (to - from + 360) % 360; if (!sw) sw = 359.9;
    const p = (r, b) => (cx + r * Math.sin(b * R)).toFixed(1) + ' ' + (cy - r * Math.cos(b * R)).toFixed(1), big = sw > 180 ? 1 : 0;
    return `M${p(r0, from)}L${p(r1, from)}A${r1} ${r1} 0 ${big} 1 ${p(r1, from + sw)}L${p(r0, from + sw)}` + (r0 > 0 ? `A${r0} ${r0} 0 ${big} 0 ${p(r0, from)}` : '') + 'Z';
  };
  Z.polar = (cx, cy, r, b) => [cx + r * Math.sin(b * R), cy - r * Math.cos(b * R)];

  /* ---------------------------------------------------------------- the map
     spec: {geo, c: [lat, lon], rot, nmW, nmH, label, draw(m), after(m, el), maxH, minH} */
  Z.view = (spec, w) => {
    let h = Math.round(w * spec.nmH / spec.nmW);
    const cap = spec.maxH || Math.max(460, Math.round(window.innerHeight * 0.8));
    if (w < 620) h = Math.round(Math.max(h, Math.min(w * 1.18, cap)));
    h = Math.min(h, cap); h = Math.max(h, spec.minH || 300);
    const s = Math.min(w / spec.nmW, h / spec.nmH), v = (spec.rot || 0) * R, cs = Math.cos(v), sn = Math.sin(v), k = Math.cos(spec.c[0] * R) * 60;
    const m = {
      w, h, s, rot: spec.rot || 0, spec,
      xy(la, lo) { const x = (lo - spec.c[1]) * k, y = (la - spec.c[0]) * 60; return [w / 2 + (x * cs - y * sn) * s, h / 2 - (y * cs + x * sn) * s]; },
      ll(X, Y) { const a = (X - w / 2) / s, b = (h / 2 - Y) / s; const x = a * cs + b * sn, y = b * cs - a * sn; return [spec.c[0] + y / 60, spec.c[1] + x / k]; },
      pts(p) { const o = []; for (let i = 0; i < p.length; i += 2) o.push(m.xy(p[i], p[i + 1])); return o; },
      path(p, close) { let d = ''; for (let i = 0; i < p.length; i += 2) { const q = m.xy(p[i], p[i + 1]); d += (i ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1); } return d + (close ? 'Z' : ''); },
      seen(p, pad) { let a = 1e9, b = -1e9, c = 1e9, e = -1e9; pad = pad || 0; for (let i = 0; i < p.length; i += 2) { const q = m.xy(p[i], p[i + 1]); if (q[0] < a) a = q[0]; if (q[0] > b) b = q[0]; if (q[1] < c) c = q[1]; if (q[1] > e) e = q[1]; } return b > -pad && a < w + pad && e > -pad && c < h + pad ? { x: a, y: c, w: b - a, h: e - c } : null; }
    };
    return m;
  };
  Z.base = m => {
    const g = Z.geo[m.spec.geo], grp = (arr, cls, close) => { let d = ''; for (const p of arr || []) if (m.seen(p)) d += m.path(p, close); return d ? `<path class="${cls}" d="${d}"/>` : ''; };
    if (!g) return '';
    return grp(g.land, 'land', 1) + grp(g.lakes, 'lake', 1) + grp(g.rivers, 'river') + (m.spec.noBorder ? '' : grp(g.borders, 'border'));
  };
  Z.map = (host, spec) => {
    const el = document.createElement('div'); el.className = 'map' + (spec.cls ? ' ' + spec.cls : ''); host.appendChild(el);
    let last = 0;
    const render = () => {
      const w = Math.round(host.clientWidth); if (w < 40) return;
      last = w;
      const m = Z.view(spec, w);
      el.style.height = m.h + 'px';
      el.innerHTML = `<svg class="under" aria-hidden="true" width="${m.w}" height="${m.h}" viewBox="0 0 ${m.w} ${m.h}">${Z.base(m)}</svg><svg class="over" role="group" aria-label="${Z.esc(spec.label || 'Map')}" width="${m.w}" height="${m.h}" viewBox="0 0 ${m.w} ${m.h}">${spec.draw(m)}</svg>`;
      if (spec.after) spec.after(m, el);
    };
    const ro = new ResizeObserver(() => { if (!host.isConnected) { ro.disconnect(); return; } if (Math.round(host.clientWidth) !== last) render(); });
    ro.observe(host);
    render();
    return { render, el };
  };
  Z.north = (m, corner) => { // compass tick: which way is up
    const x = corner === 'left' ? 26 : m.w - 26, y = 34, mag = m.rot > 0;
    return `<g class="north" transform="translate(${x} ${y})"><path d="M0 -16L6 6L0 2L-6 6Z"/><text y="22" text-anchor="middle" font-size="13">${mag ? 'Mag' : 'True'}</text></g>`;
  };
  Z.scale = (m, nm) => { const w = nm * m.s, x = 14, y = m.h - 16; return `<g class="scalebar"><path d="M${x} ${y - 5}v5h${w.toFixed(1)}v-5"/><text x="${x + w + 7}" y="${y + 1}" font-size="13">${nm} NM</text></g>`; };
  Z.dot = (m, la, lo, name, side) => {
    const [x, y] = m.xy(la, lo), w = Z.tw(name, 13), a = side || 'e';
    const dx = a === 'e' ? 8 : a === 'w' ? -8 - w : -w / 2, dy = a === 'n' ? -9 : a === 's' ? 19 : 4.5;
    return { svg: `<g class="apt"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3"/><text x="${(x + dx).toFixed(1)}" y="${(y + dy).toFixed(1)}" font-size="13">${Z.esc(name)}</text></g>`, box: { x: Math.min(x - 4, x + dx), y: y + dy - 12, w: w + 12, h: 16, c: 90, k: 0.5 } };
  };
})();
