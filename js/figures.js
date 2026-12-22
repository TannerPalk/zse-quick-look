/* Drawings that are not maps: keycaps, scope pictures, release icons, runways, dials, taxi limits. */
(function () {
  'use strict';
  const Z = window.ZSE, R = Math.PI / 180, f1 = n => (+n).toFixed(1);

  /* A drawing that redraws itself when its box changes width */
  Z.fig = (host, draw, after) => {
    const el = document.createElement('div'); el.className = 'fig'; host.appendChild(el);
    let last = 0;
    const render = () => { const w = Math.round(host.clientWidth); if (w < 40) return; last = w; el.innerHTML = draw(w); if (after) after(el, w); };
    const ro = new ResizeObserver(() => { if (!host.isConnected) { ro.disconnect(); return; } if (Math.round(host.clientWidth) !== last) render(); });
    ro.observe(host); render();
    return { render, el };
  };
  const svg = (w, h, body, label, cls) => `<svg ${label ? `role="img" aria-label="${Z.esc(label)}"` : 'aria-hidden="true"'} class="${cls || ''}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`;
  Z.svg = svg;

  /* ---------------------------------------------------------------- keycaps */
  Z.keys = k => '<span class="keys">' + k.map(x => {
    if (x.t) return `<span class="typed">${Z.esc(x.t).replace(/ /g, '<i></i>')}</span>`;
    if (x === 'slew') return '<span class="slew"><svg aria-hidden="true" width="26" height="26" viewBox="0 0 26 26"><circle cx="10" cy="10" r="5.2"/><path d="M10 1v4M10 15v4M1 10h4M15 10h4"/><path class="ptr" d="M12 12l11 4.6-4.7 1.7L16.600 23z"/></svg>click</span>';
    if (x === 'enter') return '<kbd>Enter</kbd>';
    if (x === 'mid') return '<span class="slew"><svg aria-hidden="true" width="26" height="26" viewBox="0 0 26 26"><path class="ms" d="M7 11a6 6 0 0 1 12 0v5a6 6 0 0 1-12 0z"/><path class="mw" d="M13 7.500v5"/></svg>middle click</span>';
    return x.split('+').map(p => `<kbd>${Z.esc(p)}</kbd>`).join('<span class="plus">+</span>');
  }).join('') + '</span>';
  Z.keysText = k => k.map(x => x.t || (x === 'slew' ? 'click' : x === 'mid' ? 'middle click' : x)).join(' ');

  /* ---------------------------------------------------------------- scope pictures
     s: see the b and a fields in data/ops.js */
  const SW = 178, SH = 108;
  const hot = (x, y, w) => `<rect class="hot" x="${f1(x - 3)}" y="${f1(y - 13)}" width="${f1(w + 6)}" height="17" rx="3"/>`;
  Z.scopeStars = s => {
    const c = s.blue ? '#38e8ff' : s.po || s.yel ? '#ffff3c' : s.own ? '#ffffff' : '#27e027', cw = Z.tw('0', 14, false, true) || 8.4;
    const nw = s.dir === 'nw', X = nw ? 128 : 44, Y = 76, L = 34;
    let o = '';
    const T = (x, y, t, col) => `<text x="${f1(x)}" y="${y}" style="fill:${col || c}">${Z.esc(t)}</text>`;
    if (s.ring) o += `<circle class="tpa" cx="${X}" cy="${Y}" r="26"/><text class="tpat" x="${X}" y="${Y + 25}" text-anchor="middle">${s.ring}</text>`;
    if (s.cone) o += `<path class="tpa" d="M${X} ${Y}L96 92L100 100Z"/><text class="tpat" x="108" y="103">${s.cone}</text>`;
    if (s.ptl) o += `<path stroke="${c}" d="M${X} ${Y}L108 94"/>`;
    for (let i = 1; i < 5; i++) o += `<circle cx="${X - i * 7.5}" cy="${Y - i * 2.6}" r="${3.6 - i * 0.35}" fill="#22307d" opacity="${1 - i * 0.13}"/>`;
    if (s.two) {
      const x2 = 142, y2 = 88;
      o += `<circle cx="${x2}" cy="${y2}" r="6.500" fill="#1f5fd0"/><text x="${x2}" y="${y2 + 4.500}" text-anchor="middle" font-size="12" style="fill:#fff">F</text>`;
      if (s.rbl) o += `<path stroke="#fff" d="M${X} ${Y}L${x2} ${y2}"/>` + `<rect class="hot" x="${84 - 2}" y="87" width="${cw * s.rbl.length + 4}" height="17" rx="3"/>` + T(84, 100, s.rbl, '#fff');
      if (s.sep) o += `<path stroke="#fff" stroke-dasharray="3 3" d="M${X} ${Y}L${x2} ${y2}"/>` + `<rect class="hot" x="82" y="87" width="${cw * 7 + 4}" height="17" rx="3"/>` + T(84, 100, s.sep + 'NM', '#fff');
    }
    if (s.ghost) o += `<circle cx="136" cy="${Y - 14}" r="6" fill="none" stroke="#ffff3c"/><path stroke="#ffff3c" d="M136 ${Y - 20}v-9"/>` + T(118, Y - 34, 'ASA123', '#ffff3c');
    o += `<circle cx="${X}" cy="${Y}" r="6.500" fill="#1f5fd0"/>`;
    const sym = s.ldb ? '*' : s.own ? 'W' : (s.from || 'E');
    o += `<text x="${X}" y="${Y + (s.ldb ? 7 : 4.500)}" text-anchor="middle" font-size="${s.ldb ? 16 : 12}" style="fill:${s.own ? '#fff' : '#27e027'}">${sym}</text>`;
    const tx = nw ? X - 24 - 9 * cw : X + 24, ty = Y - L;
    if (s.ghost) { o += `<path stroke="${c}" d="M${X} ${Y - 6}V${ty + 8}"/>` + T(X - 34, ty - 10 + 4, 'ASA123') + T(X - 34, ty + 10, '062 21F'); }
    else {
      o += `<path stroke="${c}" d="M${nw ? X - 5 : X + 5} ${Y - 5}L${nw ? X - 20 : X + 20} ${ty + 4}"/>`;
      if (s.ldb) o += T(tx, ty, '4512') + T(tx, ty + 15, '062');
      else if (s.pdb) o += T(tx, ty + 6, '062  21');
      else {
        const l1 = 'ASA123' + (s.po ? ' PO' : s.poTo ? ' PO' + s.poTo : s.un ? ' UN' : '');
        const f3 = s.sp || (s.alt == null ? '062' : s.alt), mid = s.ho || ' ', gs = s.req ? s.req : '21F';
        if (s.hot === 'l1') o += hot(tx + 7 * cw, ty, cw * (l1.length - 7));
        if (s.hot === 'sp' || s.hot === 'alt') o += hot(tx, ty + 15, cw * f3.length);
        if (s.hot === 'ho') o += hot(tx + (f3.length) * cw, ty + 15, cw);
        if (s.hot === 'req') o += hot(tx + (f3.length + 1) * cw, ty + 15, cw * gs.length);
        if (s.hot === 'l3') o += hot(tx + 4 * cw, ty + 30, cw * 4);
        o += T(tx, ty, l1) + T(tx, ty + 15, f3 + mid + gs);
        if (s.l3) o += T(tx + 4 * cw, ty + 30, s.l3);
        if (s.tag) o += `<text class="tag" x="${tx}" y="${ty + 32}">${Z.esc(s.tag)}</text>`;
      }
    }
    return svg(SW, SH, `<rect width="${SW}" height="${SH}" fill="#000"/><g font-size="14"${s.flash ? ' class="flash"' : ''}>${o}</g>`, '', 'scope');
  };
  Z.scopeEram = s => {
    const c = '#e4e03c', d = s.own ? 1 : 0.82, cw = Z.tw('0', 14, false, true) || 8.4;
    const nw = s.dir === 'nw', X = nw ? 136 : 40, Y = 86;
    let o = ''; const T = (x, y, t, col) => `<text x="${f1(x)}" y="${y}" style="fill:${col || c}">${Z.esc(t)}</text>`;
    if (s.ring) o += `<circle class="tpa er" cx="${X}" cy="${Y}" r="18"/>`;
    if (s.route) o += `<path stroke="#48d0d0" fill="none" d="M${X} ${Y}L112 98L150 78"/><text x="${150 - Z.tw(s.route, 13, false, true) / 2 - 6}" y="70" font-size="13" style="fill:#48d0d0">${s.route}</text>`;
    if (s.two) o += `<path stroke="${c}" fill="none" d="M136 92l5 5l-5 5l-5 -5z"/>`;
    if (s.rbl) o += `<path stroke="#fff" d="M${X} ${Y}L136 97"/><rect class="hot" x="82" y="70" width="${cw * s.rbl.length + 6}" height="17" rx="3"/>` + T(85, 83, s.rbl, '#fff');
    if (!s.ldb) o += `<path stroke="${c}" d="M${X} ${Y}L${X - 24} ${Y + 12}"/><path stroke="${c}" fill="none" d="M${X} ${Y - 5}l5 5l-5 5l-5 -5z"/><path stroke="${c}" d="M${X - 6} ${Y - 6}l12 12"/>`;
    else o += `<path stroke="${c}" d="M${X - 5} ${Y - 6}h10M${X - 5} ${Y + 6}h10M${X} ${Y - 6}v12" opacity=".8"/>`;
    if (s.ldb) o += T(X + 10, Y - 2, 'ASA123') + T(X + 10, Y + 13, '331');
    else {
      const tx = nw ? 26 : 74, ty = 30, l3 = (s.l3t || s.l3) && s.l3 !== 'HOLD' ? s.l3 : (s.l3t || '');
      o += `<path stroke="${c}" d="M${nw ? X - 4 : X + 4} ${Y - 5}L${nw ? tx + 62 : tx - 4} ${ty + 28}"/>`;
      const l2 = s.l2 || '330C', h3 = '471 ' + (l3 || '442');
      if (s.l0 || !s.own || s.vci) o += `<path stroke="#d8d8d8" fill="none" d="M${tx - 5} ${ty + 34}V${ty - 13}H${tx + 28}"/>`;
      if (s.l0) o += (s.hot === 'l0' ? hot(tx + 2 * cw, ty - 15, cw) : '') + T(tx + 2 * cw, ty - 15, s.l0);
      if (!s.own) o += T(tx - 6 - cw, ty + 30, 'R');
      if (s.vci) o += `<g stroke="#34d058" fill="none" stroke-width="1.300"><path d="M${tx - 16} ${ty + 5}v9h9M${tx - 16} ${ty + 9}q5 0 5 5M${tx - 16} ${ty + 5}q9 0 9 9"/></g><rect class="hot" x="${tx - 20}" y="${ty + 1}" width="16" height="17" rx="3"/>`;
      if (s.hot === 'l2') o += hot(tx, ty + 15, cw * l2.length);
      if (s.hot === 'l3') o += hot(tx + 4 * cw, ty + 30, cw * 3);
      if (s.hot === 'l4') o += hot(tx, ty + 45, cw * s.l4.length);
      o += T(tx, ty, 'ASA123') + T(tx, ty + 15, l2) + T(tx, ty + 30, h3) + (s.l4 ? T(tx, ty + 45, s.l4) : '');
    }
    return svg(SW, SH, `<rect width="${SW}" height="${SH}" fill="#020216"/><g font-size="14" opacity="${d}"${s.flash ? ' class="flash"' : ''}>${o}</g>`, '', 'scope');
  };
  Z.scopeList = (lines, ack) => svg(SW, SH, `<rect width="${SW}" height="${SH}" fill="#000"/><g font-size="14" class="grn"><text x="14" y="30">${lines[0]}</text>${ack ? `<text x="14" y="50">2 1 +ASA123</text><rect class="hot" x="${14 + 3.7 * 8.4}" y="37" width="14" height="17" rx="3"/>` : '<text class="blink" x="14" y="50">1  ASA123</text>'}<text x="14" y="66">    B739 G</text></g>`, '', 'scope');

  /* ---------------------------------------------------------------- what is released */
  const ico = body => `<svg aria-hidden="true" width="46" height="46" viewBox="0 0 46 46">${body}</svg>`;
  const plane = (x, y, a, k) => `<path class="pl" transform="translate(${x} ${y}) rotate(${a || 0}) scale(${k || 1})" d="M0 -9C1 -9 1.700 -7.500 1.700 -5.500V-2.200L9 2.400V4.300L1.700 2.200V6L4 7.800V9L0 8L-4 9V7.800L-1.700 6V2.200L-9 4.300V2.400L-1.700 -2.200V-5.500C-1.700 -7.500 -1 -9 0 -9Z"/>`;
  Z.plane = plane;
  const icons = {
    climb: () => ico('<path class="ln" d="M8 38L34 12"/><path class="fl" d="M38 8L36 20L26 10Z"/><path class="dm" d="M6 6h34"/>'),
    descend: () => ico('<path class="ln" d="M8 8L34 34"/><path class="fl" d="M38 38L26 36L36 26Z"/><path class="dm" d="M6 40h34"/>'),
    turn: n => { const a = n === 'any' ? 110 : Math.max(18, n); return ico(`<path class="wg" d="${Z.wedge(23, 36, 0, 31, 360 - a, a)}"/>${plane(23, 33, 0, 0.95)}`); },
    speed: () => ico('<path class="ln" d="M9 34A17 17 0 1 1 37 34"/><path class="ln" d="M23 27L33 15"/><circle class="fl" cx="23" cy="27" r="3.200"/>'),
    code: () => ico('<rect class="ln" x="4" y="13" width="38" height="20" rx="3"/><text class="mono" x="23" y="28.500" text-anchor="middle" font-size="14">0421</text>'),
    call: () => ico('<path class="ln" d="M8 12a15 15 0 0 1 30 0M8 12v6h6v-6M38 12v6h-6v-6"/><path class="ln" d="M16 38a7 7 0 0 1 14 0zM23 24v7"/>'),
    none: () => ico('<circle class="ln" cx="23" cy="23" r="16"/><path class="ln" d="M12 34L34 12"/>'),
    ask: () => ico('<circle class="ln" cx="23" cy="23" r="16"/><text x="23" y="30" text-anchor="middle" font-size="20" font-weight="700">?</text>'),
    hdg: () => ico(`<circle class="dm" cx="23" cy="23" r="18"/><path class="wg" d="${Z.wedge(23, 23, 0, 18, 200, 300)}"/><path class="ln" d="M23 5v4M23 37v4M5 23h4M37 23h4"/>`)
  };
  Z.release = r => {
    const it = [];
    if (r.none) it.push(['none', 'Nothing']);
    if (r.call) it.push(['call', 'Call first']);
    if (r.climb) it.push(['climb', r.climb === 1 ? 'Climb' : 'Climb ' + r.climb]);
    if (r.descend) it.push(['descend', 'Descent']);
    if (r.turn) it.push(['turn', r.turn === 'any' ? 'Turns' : r.turn + '° turns', r.turn]);
    if (r.hdg) it.push(['hdg', 'Turns in a heading range']);
    if (r.speed) it.push(['speed', r.speed === 1 ? 'Speed' : 'Speed ±' + r.speed]);
    if (r.code) it.push(['code', 'Code change']);
    if (r.unclear) it.push(['ask', 'Climb, probably']);
    return `<div class="rel"><p class="relh"><b>${Z.esc(r.from)}</b> to <b>${Z.esc(r.to)}</b>${r.title ? `<span>${Z.esc(r.title)}</span>` : ''}</p><ul>${it.map(i => `<li>${icons[i[0]](i[2])}<span>${Z.esc(i[1])}</span></li>`).join('')}</ul>${r.note ? `<p class="reln">${Z.esc(r.note)}</p>` : ''}</div>`;
  };

  /* ---------------------------------------------------------------- a small compass with a heading range */
  Z.dial = (from, to, o) => {
    o = o || {}; const S = o.size || 132, c = S / 2, r = c - 27;
    let b = `<circle class="dm" cx="${c}" cy="${c}" r="${r}"/>`;
    for (let a = 0; a < 360; a += 30) { const p = Z.polar(c, c, r, a), q = Z.polar(c, c, r - (a % 90 ? 4 : 7), a); b += `<path class="tick" d="M${p.map(f1).join(' ')}L${q.map(f1).join(' ')}"/>`; }
    b += `<path class="wg ${o.cls || ''}" d="${Z.wedge(c, c, 0, r, from, to)}"/>`;
    if (o.rwy != null) { const p = Z.polar(c, c, 13, o.rwy), q = Z.polar(c, c, 13, o.rwy + 180); b += `<path class="rw" d="M${p.map(f1).join(' ')}L${q.map(f1).join(' ')}"/>`; }
    for (const a of [from, to]) { const p = Z.polar(c, c, r + 14, a); b += `<text x="${f1(p[0])}" y="${f1(p[1] + 5)}" text-anchor="middle" font-size="13" font-weight="700">${Z.pad3(a)}</text>`; }
    return svg(S, S, b, `Heading ${Z.pad3(from)} clockwise to ${Z.pad3(to)}`, 'dial');
  };

  /* ---------------------------------------------------------------- runways to scale
     o: {w, h, rot, use: {rwy: 'arr'|'dep'}, px, labels} */
  Z.rwy = (id, o) => {
    const A = Z.runways[id]; if (!A || !A.r.length) return '';
    const w = o.w, h = o.h, v = (o.rot || 0) * R, k = Math.cos(A.c[0] * R) * 60, px = o.px || 13, pad = o.pad == null ? px + 12 : o.pad, padx = o.padx || pad;
    const P = (la, lo) => { const x = (lo - A.c[1]) * k, y = (la - A.c[0]) * 60; return [x * Math.cos(v) - y * Math.sin(v), -(y * Math.cos(v) + x * Math.sin(v))]; };
    let L = A.r.map(r => ({ a: r[0], b: r[3], p: P(r[1], r[2]), q: P(r[4], r[5]), len: r[6], wid: r[7] }));
    const xs = L.flatMap(l => [l.p[0], l.q[0]]), ys = L.flatMap(l => [l.p[1], l.q[1]]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const s = o.scale || Math.min((w - 2 * padx) / Math.max(x1 - x0, 0.25), (h - 2 * pad) / Math.max(y1 - y0, 0.25));
    const T = p => [w / 2 + (p[0] - (x0 + x1) / 2) * s, h / 2 + (p[1] - (y0 + y1) / 2) * s];
    L = L.map(l => { const p = T(l.p), q = T(l.q), d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return Object.assign(l, { p, q, u: [(q[0] - p[0]) / d, (q[1] - p[1]) / d], d }); });
    /* spread parallels so their numbers can be read */
    const gap = o.gap || px * 1.75, groups = [];
    for (const l of L) { const g = groups.find(g => Math.abs(g[0].u[0] * l.u[0] + g[0].u[1] * l.u[1]) > 0.995); if (g) g.push(l); else groups.push([l]); }
    for (const g of groups) if (g.length > 1) {
      const n = [-g[0].u[1], g[0].u[0]], off = l => ((l.p[0] + l.q[0]) / 2) * n[0] + ((l.p[1] + l.q[1]) / 2) * n[1];
      const long = g.reduce((m, l) => Math.max(m, l.d), 0), side = g.filter(l => l.d > long * 0.28);
      side.sort((a, b) => off(a) - off(b)); const o0 = side.map(off), t = o0.slice();
      for (let i = 1; i < t.length; i++) if (t[i] - t[i - 1] < gap) t[i] = t[i - 1] + gap;
      const sh = (o0.reduce((a, b) => a + b, 0) - t.reduce((a, b) => a + b, 0)) / t.length;
      side.forEach((l, i) => { const m = t[i] + sh - o0[i]; l.p = [l.p[0] + n[0] * m, l.p[1] + n[1] * m]; l.q = [l.q[0] + n[0] * m, l.q[1] + n[1] * m]; });
    }
    { const X = L.flatMap(l => [l.p[0], l.q[0]]), Y = L.flatMap(l => [l.p[1], l.q[1]]), dx = w / 2 - (Math.min(...X) + Math.max(...X)) / 2, dy = h / 2 - (Math.min(...Y) + Math.max(...Y)) / 2; for (const l of L) { l.p = [l.p[0] + dx, l.p[1] + dy]; l.q = [l.q[0] + dx, l.q[1] + dy]; } }
    const th = l => Math.max(o.thick || 5, Math.min(12, l.wid / 6076 * s));
    let b = '';
    for (const l of L) b += `<path class="rwy" stroke-width="${f1(th(l))}" d="M${l.p.map(f1).join(' ')}L${l.q.map(f1).join(' ')}"/>`;
    if (o.lines) for (const l of L) b += `<path class="rwc" d="M${l.p.map(f1).join(' ')}L${l.q.map(f1).join(' ')}"/>`;
    if (o.shut) for (const l of L) if (o.shut.includes(l.a) || o.shut.includes(l.b)) for (const t of [0.2, 0.5, 0.8]) { const x = l.p[0] + (l.q[0] - l.p[0]) * t, y = l.p[1] + (l.q[1] - l.p[1]) * t; b += `<path class="rwx" d="M${f1(x - 7)} ${f1(y - 7)}l14 14m0 -14l-14 14"/>`; }
    const use = o.use || {}, ar = (o.arrow || 40) + (o.apart || 0), ap = o.apart || 0;
    for (const l of L) for (const [n, e, dir] of [[l.a, l.p, 1], [l.b, l.q, -1]]) {
      const u = [l.u[0] * dir, l.u[1] * dir], far = dir > 0 ? l.q : l.p, k2 = use[n];
      if (!k2) continue;
      if (k2 === 'arr' || k2 === 'both') { const a = [e[0] - u[0] * (ar + px * 1.6 + 4), e[1] - u[1] * (ar + px * 1.6 + 4)], z = [e[0] - u[0] * (px * 1.6 + 8 + ap), e[1] - u[1] * (px * 1.6 + 8 + ap)]; b += `<path class="arr" d="M${a.map(f1).join(' ')}L${z.map(f1).join(' ')}"/><path class="arrh" d="${Z.head(a, z, 10)}"/>`; }
      if (k2 === 'dep' || k2 === 'both') { const a = [far[0] + u[0] * (px * 1.6 + 6 + ap), far[1] + u[1] * (px * 1.6 + 6 + ap)], z = [far[0] + u[0] * (ar + px * 1.6), far[1] + u[1] * (ar + px * 1.6)]; b += `<path class="dep" d="M${a.map(f1).join(' ')}L${z.map(f1).join(' ')}"/><path class="deph" d="${Z.head(a, z, 10)}"/>`; }
    }
    if (o.labels !== false) {
      const done = [], segd = (x, y, l) => { const dx = l.q[0] - l.p[0], dy = l.q[1] - l.p[1], t = Math.max(0, Math.min(1, ((x - l.p[0]) * dx + (y - l.p[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(x - l.p[0] - t * dx, y - l.p[1] - t * dy); };
      const named = o.max ? L.slice().sort((a, b) => b.len - a.len).slice(0, o.max) : L;
      for (const l of named) for (const [n, e, dir] of [[l.a, l.p, 1], [l.b, l.q, -1]]) {
        const tw = Z.tw(n, px, true), u = [l.u[0] * dir, l.u[1] * dir], base = px * 0.62 + 6; let c = null;
        for (const [d, k] of [[0, 0], [0, 1], [0, -1], [0.8, 0], [0.4, 1.5], [0.4, -1.5], [1.7, 0], [-0.6, 1.4], [-0.6, -1.4], [-0.6, 1.9], [-0.6, -1.9]]) { const q = [e[0] - u[0] * (base + d * px) - u[1] * k * (tw * 0.5 + 6), e[1] - u[1] * (base + d * px) + u[0] * k * (tw * 0.5 + 6)]; if (!c) c = q; if (done.every(z => Math.abs(z[0] - q[0]) > (z[2] + tw) / 2 + 2 || Math.abs(z[1] - q[1]) > px) && L.every(z => segd(q[0], q[1], z) > Math.max(px * 0.6, tw * 0.42) + 2)) { c = q; break; } }
        done.push([c[0], c[1], tw]);
        b += `<text class="rwn${use[n] ? ' on' : ''}" x="${f1(c[0])}" y="${f1(c[1] + px * 0.36)}" text-anchor="middle" font-size="${px}">${n}</text>`;
      }
    }
    return o.bare ? b : svg(w, h, b, id + ' runways ' + A.r.map(r => r[0] + '/' + r[3]).join(', '), 'rwys');
  };

  /* ---------------------------------------------------------------- distances from an intersection */
  Z.distances = (rows, w) => {
    if (w < 620) return `<ul class="dlist">${rows.map(r => `<li><b>${r[0]}</b><span>${r[2].slice().sort((a, b) => b[1] - a[1]).map(d => `<i><b>${Z.esc(d[0])}</b> ${d[1].toLocaleString('en-US')}</i>`).join('')}</span></li>`).join('')}</ul>`;
    const max = Math.max(...rows.map(r => r[1])), lw = 44, k = (w - lw - 12) / max; let o = '';
    const H = 80;
    rows.forEach((r, i) => {
      const y = i * H + 40, end = lw + r[1] * k;
      o += `<text class="rwn on" x="0" y="${y + 5}" font-size="15">${r[0]}</text><path class="rwy" stroke-width="12" d="M${lw} ${y}H${f1(end)}"/>`;
      let lastX = -99, up = true;
      for (const [n, d] of r[2].slice().sort((a, b) => b[1] - a[1])) {
        const x = end - d * k; const near = x - lastX < 52; up = near ? !up : true; lastX = x;
        const t = n.length > 3 ? n.replace('10R/28L', '10R').replace('8/26', '8/26') : n;
        o += `<path class="tick2" d="M${f1(x)} ${y - (up ? 14 : 6)}V${y + (up ? 6 : 14)}"/><text x="${f1(x)}" y="${up ? y - 19 : y + 27}" text-anchor="middle" font-size="13"><tspan class="tn">${t}</tspan> <tspan>${(d / 1000).toFixed(1)}</tspan></text>`;
      }
    });
    return svg(w, rows.length * H + 10, o, 'Feet available from each intersection', 'dist');
  };

  /* ---------------------------------------------------------------- wake: two aircraft on final */
  Z.wakePic = (w, a, b, nm) => {
    const H = 150, x1 = w - 60, x0 = nm ? Math.max(56, x1 - nm / 8 * (w - 130)) : x1 - 2.5 / 8 * (w - 130);
    const sz = c => ({ A: 3.1, B: 2.7, C: 2.35, D: 2.35, E: 1.95, F: 1.75, G: 1.4, H: 1.15, I: 1 }[c]);
    let o = `<path class="dm" stroke-dasharray="2 7" d="M10 74H${w - 10}"/>`;
    o += plane(x1, 74, 90, sz(a)) + plane(x0, 74, 90, sz(b));
    o += `<path class="ln" d="M${f1(x0)} 122V132H${f1(x1)}V122"/><text class="nm" x="${f1((x0 + x1) / 2)}" y="${120}" text-anchor="middle" font-size="22" font-weight="700">${nm ? nm + ' NM' : 'No wake minimum'}</text>`;
    o += `<text x="${x1}" y="20" text-anchor="middle" font-size="15" font-weight="700">${a}</text><text x="${f1(x0)}" y="20" text-anchor="middle" font-size="15" font-weight="700">${b}</text>`;
    return svg(w, H, o, nm ? `${b} behind ${a}: ${nm} miles` : `${b} behind ${a}: no wake minimum`, 'wakep');
  };
})();
