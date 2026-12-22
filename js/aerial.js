/* Overhead photos with runway numbers on them, and the wind picker. */
(function () {
  'use strict';
  const Z = window.ZSE, $ = Z.$, $$ = Z.$$, esc = Z.esc, f1 = n => (+n).toFixed(1), R = Math.PI / 180;

  /* degrees to picture units (the photo's own pixels) */
  const merc = (la, lo) => [6378137 * lo * R, 6378137 * Math.log(Math.tan(Math.PI / 4 + la * R / 2))];
  Z.onPhoto = id => { const [w, h, x0, y0, x1, y1] = Z.aerials[id]; return (la, lo) => { const p = merc(la, lo); return [(p[0] - x0) / (x1 - x0) * w, (y1 - p[1]) / (y1 - y0) * h]; }; };
  const bearing = r => { const k = Math.cos((r[1] + r[4]) / 2 * R); return (Math.atan2((r[5] - r[2]) * k, r[4] - r[1]) / R + 360) % 360; };
  /* every runway end with its true heading, parallels together */
  Z.ends = id => {
    const L = [];
    for (const r of Z.runways[id].r) { const b = bearing(r); L.push({ n: r[0], b }, { n: r[3], b: (b + 180) % 360 }); }
    const G = []; for (const e of L) { const g = G.find(g => Math.abs(((g.b - e.b + 540) % 360) - 180) < 4); if (g) g.n.push(e.n); else G.push({ b: e.b, n: [e.n] }); }
    const num = s => parseInt(s, 10); for (const g of G) g.n.sort(); return G.sort((a, b) => num(a.n[0]) - num(b.n[0]));
  };
  const wind = (g, d, s) => { const a = (d - g.b) * R; return { head: Math.round(s * Math.cos(a)), cross: Math.round(Math.abs(s * Math.sin(a))), side: Math.sin(a) > 0 ? 'right' : 'left' }; };

  /* photo pixels to screen pixels, for a crop drawn w wide */
  const frame = (id, w, crop) => { const A = Z.aerials[id], c = crop || [0, 0, A[0], A[1]], k = w / c[2]; return { k, w, h: Math.round(c[3] * k), x: (x, y) => [(x - c[0]) * k, (y - c[1]) * k] }; };
  /* the runway numbers, pushed off the ends of the pavement and off each other */
  const spots = []; for (const a of [0, 8, 18, 30, 44]) for (const b of [0, 1, -1, 2, -2, 3, -3]) spots.push([a, b]); for (const a of [-30, -44]) for (const b of [2.9, -2.9, 3.6, -3.6]) spots.push([a, b]);
  function numbers(id, F, best, C) {
    const tw = C && Z.photoMarks[id] ? Z.photoMarks[id].twy.map(t => F.x(t[1], t[2])) : [];
    const at = Z.onPhoto(id), L = Z.runways[id].r.map(r => ({ r, p: F.x(...at(r[1], r[2])), q: F.x(...at(r[4], r[5])) })), put = []; let s = '';
    const seg = (x, y, l) => { const dx = l.q[0] - l.p[0], dy = l.q[1] - l.p[1], t = Math.max(0, Math.min(1, ((x - l.p[0]) * dx + (y - l.p[1]) * dy) / (dx * dx + dy * dy))); return Math.hypot(x - l.p[0] - t * dx, y - l.p[1] - t * dy); };
    for (const l of L) for (const [n, e, o] of [[l.r[0], l.p, l.q], [l.r[3], l.q, l.p]]) {
      const d = Math.hypot(e[0] - o[0], e[1] - o[1]), u = [(e[0] - o[0]) / d, (e[1] - o[1]) / d], w = Z.tw(n, 16, true) + 14, base = 20 + Math.abs(u[0]) * (w / 2 - 10); let c = null, bs = 1e9;
      for (const [a, b] of spots) { const x = e[0] + u[0] * (base + a) - u[1] * b * 13, y = e[1] + u[1] * (base + a) + u[0] * b * 13; let c1 = Math.abs(a) * (a < 0 ? 1.6 : 1) + Math.abs(b) * 5; for (const z of put) if (Math.abs(z[0] - x) < (z[2] + w) / 2 + 3 && Math.abs(z[1] - y) < 29) c1 += 200; for (const m of L) if (seg(x, y, m) < 15) c1 += 60; for (const t of tw) if (Math.abs(t[0] - x) < w / 2 + 13 && Math.abs(t[1] - y) < 23) c1 += 90; if (x < w / 2 + 3 || y < 16 || x > F.w - w / 2 - 3 || y > F.h - 16) c1 += 4000; if (c1 < bs) { bs = c1; c = [x, y]; } }
      put.push([c[0], c[1], w]); const on = best && best.includes(n);
      if (on) { const a = [e[0] - u[0] * 8, e[1] - u[1] * 8], z = [e[0] - u[0] * Math.min(d * 0.42, 120), e[1] - u[1] * Math.min(d * 0.42, 120)]; s += `<path class="apr" d="M${a.map(f1).join(' ')}L${z.map(f1).join(' ')}"/><path class="aph" d="${Z.head(a, z, 14)}"/>`; }
      s += `<g class="ape${on ? ' on' : ''}"><rect x="${f1(c[0] - w / 2)}" y="${f1(c[1] - 13)}" width="${f1(w)}" height="26" rx="3"/><text x="${f1(c[0])}" y="${f1(c[1] + 5.800)}" text-anchor="middle" font-size="16">${n}</text></g>`;
    }
    return s;
  }
  /* taxiway limits. A rule is a number (closed above this wingspan) or {s, sx, w}: above, at or above, above this weight */
  const rule = l => typeof l[0] === 'number' ? { s: l[0] } : l[0], isShut = (r, a) => !!r && ((r.s && a[1] > r.s) || (r.sx && a[1] >= r.sx) || (r.w && a[2] > r.w)), lb = n => n.toLocaleString('en-US') + ' lb';
  const words = r => [r.w && lb(r.w), r.s && r.s + ' ft', r.sx && 'under ' + r.sx + ' ft'].filter(Boolean).join(', ');
  const status = (L, a) => { const o = {}; for (const l of L || []) o[l[3]] = a ? (isShut(rule(l), a) ? 'shut' : 'fits') : 'lim'; return k => o[k] || (a && L ? 'fits' : ''); };
  /* taxiway letters and building names, coloured to match the lines */
  const inside = (C, x, y, m) => !C || (x > C[0] + m && y > C[1] + m && x < C[0] + C[2] - m && y < C[1] + C[3] - m);
  function labels(id, F, st, C, plain) {
    const M = Z.photoMarks[id]; if (!M) return ''; let s = ''; const small = F.w < 520, seen = {};
    if (!plain) for (const [n, x, y, side] of M.place || []) { if (small && F.k < 0.5) break; if (!inside(C, x, y, 0)) continue; const [a, b] = F.x(x, y), sd = side || 0; s += `<text class="apl" x="${f1(a + sd * 5)}" y="${f1(b + 4.500)}" text-anchor="${sd > 0 ? 'start' : sd < 0 ? 'end' : 'middle'}" font-size="13">${esc(n)}</text>`; }
    for (const [n, x, y, , key] of M.twy) {
      if (!inside(C, x, y, 1.5)) continue; if (small && F.k < 0.5 && !key && seen[n]) continue; seen[n] = 1;
      const [a, b] = F.x(x, y), w = Math.max(18, Z.tw(n, 13, true) + 8);
      s += `<g class="atw ${st(key)}"><rect x="${f1(a - w / 2)}" y="${f1(b - 9)}" width="${f1(w)}" height="18" rx="9"/><text x="${f1(a)}" y="${f1(b + 4.700)}" text-anchor="middle" font-size="13">${n}</text></g>`;
    }
    return s;
  }
  /* the taxiways themselves: a dark edge under all of them, then colour, closed ones on top */
  const wrap = (F, C, g) => `<g fill="none" transform="translate(${f1(-C[0] * F.k)} ${f1(-C[1] * F.k)}) scale(${F.k.toFixed(4)})">${g}</g>`;
  function lines(id, F, st, ac, C, thin) {
    const T = Z.taxi[id]; if (!T) return ''; const w = (thin ? 4.5 : Math.max(2.4, Math.min(4.5, 2.7 * F.k))) / F.k, ord = { shut: 2, long: 1 };
    const L = T.map(t => ({ d: t[2], c: t[1] === 'long' ? (ac && ac[3] ? 'long' : st('')) : st(t[1]), rw: /^\d/.test(t[0]) })).filter(t => !t.rw || t.c === 'shut').sort((a, b) => (ord[a.c] || 0) - (ord[b.c] || 0));
    return wrap(F, C, `<g class="tcs" stroke-width="${(w + 2 / F.k).toFixed(2)}">${L.map(t => `<path d="${t.d}"/>`).join('')}</g><g stroke-width="${w.toFixed(2)}">${L.map(t => `<path class="twl ${t.c}" d="${t.d}"/>`).join('')}</g>`);
  }
  /* SEA ramp lines keep their painted colour. With an aircraft picked, a wide band behind each says if it fits. big: a close-up */
  function rampLines(F, st, ac, C, big) {
    const L = Z.seaRamp.lines, w = (big ? 3.4 : 1.7) / F.k, b = (big ? 11 : 4.6) / F.k, line = (c, q, k) => `<path class="${c}" stroke-width="${q.toFixed(2)}" d="${k[2]}"/>`;
    return wrap(F, C, (ac ? L.map(k => line('rmb ' + st(k[1]), b, k)).join('') : L.map(k => line('rmc', w + 2.4 / F.k, k)).join('')) + L.map(k => line('rml ' + k[0], w, k)).join(''));
  }
  function rampSpots(F, C, big) {
    const r = big ? 13 : 8.5, fs = big ? 14 : 11; let s = '';
    if (big) for (const [n, x, y] of Z.seaRamp.box) { if (!inside(C, x, y, 1)) continue; const [a, b] = F.x(x, y); s += `<g class="spb"><rect x="${f1(a - 12)}" y="${f1(b - 9)}" width="24" height="18"/><text x="${f1(a)}" y="${f1(b + 4.700)}" text-anchor="middle" font-size="13">${n}</text></g>`; }
    for (const [n, x, y, key] of Z.seaRamp.spots) { if (!inside(C, x, y, big ? 1 : 0) || (!big && !key && F.w < 420)) continue; const [a, b] = F.x(x, y), q = n.length > 1 ? r + 1 : r; s += `<g class="spt${key ? ' key' : ''}"><circle cx="${f1(a)}" cy="${f1(b)}" r="${q}"/><text x="${f1(a)}" y="${f1(b + fs * 0.36)}" text-anchor="middle" font-size="${fs}">${n}</text></g>`; }
    return s;
  }
  /* what the ATIS says is closed, as lines on the photo. A part closure runs between the two places it names */
  const pts = d => { const n = d.match(/-?[\d.]+/g).map(Number), o = []; for (let i = 0; i < n.length; i += 2) { const p = [n[i], n[i + 1]], q = o[o.length - 1]; if (q) { const k = Math.ceil(Math.hypot(p[0] - q[0], p[1] - q[1]) / 3); for (let j = 1; j < k; j++) o.push([q[0] + (p[0] - q[0]) * j / k, q[1] + (p[1] - q[1]) * j / k]); } o.push(p); } return o; };
  const near = (A, B) => { let b = [1e9]; for (const p of A) for (const q of B) { const d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d < b[0]) b = [d, p]; } return b; };
  const memo = {};
  Z.shutLines = id => {
    if (!Z.atis || !Z.taxi[id]) return []; const { real, sim } = Z.atis(id), A = real || sim, L = A ? A.shut : []; if (!L.length) return []; const key = id + L.map(Z.shutText).join(); if (memo[key]) return memo[key];
    const at = Z.onPhoto(id), rwy = n => { const r = Z.runways[id].r.find(r => r[0] === n || r[3] === n); return r ? [pts([...at(r[1], r[2]), ...at(r[4], r[5])].join(' '))] : []; }, twy = n => Z.taxi[id].filter(t => t[0] === n).map(t => pts(t[2]));
    const out = []; for (const c of L) {
      let P = c.r ? rwy(c.n) : twy(c.n), ok = true; if (!P.length) { out.push({ c, miss: 1 }); continue; }
      if (c.a) { const a = (c.a.r ? rwy(c.a.r) : c.a.w ? twy(c.a.w) : []).flat(), b = (c.b.r ? rwy(c.b.r) : c.b.w ? twy(c.b.w) : []).flat(), all = P.flat(), p = a.length && near(all, a), q = b.length && near(all, b);
        if (p && q && p[0] < 45 && q[0] < 45 && Math.hypot(p[1][0] - q[1][0], p[1][1] - q[1][1]) > 6) { const v = [q[1][0] - p[1][0], q[1][1] - p[1][1]], l2 = v[0] * v[0] + v[1] * v[1], cut = []; for (const s of P) { let cur = null; for (const z of s) { const t = ((z[0] - p[1][0]) * v[0] + (z[1] - p[1][1]) * v[1]) / l2; if (t >= -0.03 && t <= 1.03) { if (!cur) cut.push(cur = []); cur.push(z); } else cur = null; } } P = cut.filter(s => s.length > 1); } else ok = false; }
      const lab = (Z.photoMarks[id] ? Z.photoMarks[id].twy : []).map(t => [t[1], t[2]]), all = P.flat(); let m = all[all.length >> 1], md = -1; for (const s of P) for (let i = 0; i < s.length; i++) { const d = Math.min(22, ...lab.map(l => Math.hypot(l[0] - s[i][0], l[1] - s[i][1]))) - Math.abs(i / s.length - 0.5) * 6 + s.length * 0.01; if (d > md) { md = d; m = s[i]; } } if (m) out.push({ c, ok, P, m });
    }
    return (memo[key] = out);
  };
  function closed(id, F, C, big) {
    if (Z.store.get('cls', '1') !== '1') return ''; const w = (big ? 9 : 6) / F.k, L = Z.shutLines(id).filter(x => !x.miss && x.P.some(s => s.some(p => inside(C, p[0], p[1], 0)))); if (!L.length) return '';
    const d = x => x.P.map(s => 'M' + s.map(p => p.map(f1).join(' ')).join('L')).join(''); let s = wrap(F, C, L.map(x => `<path class="clk" stroke-width="${(w * (x.c.r ? 1.7 : 1) + 2.5 / F.k).toFixed(2)}" d="${d(x)}"/><path class="cly" stroke-width="${(w * (x.c.r ? 1.7 : 1)).toFixed(2)}" stroke-dasharray="${(7 / F.k).toFixed(1)} ${(6 / F.k).toFixed(1)}" d="${d(x)}"/>`).join(''));
    for (const x of L) { const [a, b] = F.x(x.m[0], x.m[1]), r = big ? 11 : 9; s += `<g class="clx"><circle cx="${f1(a)}" cy="${f1(b)}" r="${r}"/><path d="M${f1(a - r * 0.45)} ${f1(b - r * 0.45)}l${f1(r * 0.9)} ${f1(r * 0.9)}m0 -${f1(r * 0.9)}l-${f1(r * 0.9)} ${f1(r * 0.9)}"/></g>`; } return s;
  }
  /* a close-up of one SEA ramp. v: N or S */
  Z.rampFig = (host, v, get) => {
    const C = Z.seaRamp.views[v], D = Z.seaRamp;
    host.innerHTML = `<div class="aer" style="aspect-ratio:${C[2]}/${C[3]}"><img class="hd" src="assets/fields/ksea-ramp-${v.toLowerCase()}.jpg" loading="lazy" alt="SEA ${v === 'N' ? 'north' : 'south'} ramp from above, north up"><div class="aov"></div></div>`;
    return Z.fig($('.aov', host), w => {
      const k = w / C[2], F = { k, w, h: Math.round(C[3] * k), x: (x, y) => [(x - C[0]) * k, (y - C[1]) * k] }, [st, ac] = get(), flip = v === 'S' && Z.flow.sea === 'S' ? 180 : 0;
      let s = lines('KSEA', F, st, ac, C, 1) + rampLines(F, st, ac, C, 1);
      for (const [x, y, a] of D.loop[v]) { const [p, q] = F.x(x, y); s += `<path class="rmd" transform="translate(${f1(p)} ${f1(q)}) rotate(${a + flip})" d="M-6 -7L8 0L-6 7L-2.500 0Z"/>`; }
      s += closed('KSEA', F, C, 1) + labels('KSEA', F, st, C, 1);
      for (const [n, x, y] of D.names[v]) { const [p, q] = F.x(x, y); s += `<text class="apl" x="${f1(p)}" y="${f1(q)}" text-anchor="middle" font-size="${w < 420 ? 13 : 15}">${n}</text>`; }
      if (v === 'N') for (const [n, c, x, y] of D.tags) { const [p, q] = F.x(x, y), t = w < 420 ? n : n + (c === 'green' ? ' 135 ft' : ' 118 ft'), tw = Z.tw(t, 13, true) + 12; s += `<g class="rmt ${c}"><rect x="${f1(p - tw / 2)}" y="${f1(q - 10)}" width="${f1(tw)}" height="20" rx="3"/><text x="${f1(p)}" y="${f1(q + 4.700)}" text-anchor="middle" font-size="13">${t}</text></g>`; }
      s += rampSpots(F, C, 1);
      const io = v === 'N' ? [['55', 'In'], ['66', 'Out']] : flip ? [['99', 'In'], ['88', 'Out']] : [['88', 'In'], ['99', 'Out']];
      for (const [n, t] of io) { const sp = D.spots.find(z => z[0] === n), [p, q] = F.x(sp[1], sp[2]); s += `<text class="apl io" x="${f1(p)}" y="${f1(q + (n === '99' ? -19 : 29))}" text-anchor="middle" font-size="15">${t}</text>`; }
      return Z.svg(w, F.h, s, '');
    });
  };
  const photo = (id, crop, alt) => { const A = Z.aerials[id], c = crop || [0, 0, A[0], A[1]]; if (crop && Z.taxi[id]) return `<img class="hd" src="assets/fields/${id.toLowerCase()}-hd.jpg" alt="${esc(alt || Z.airports[id].n + ' from above, north up')}">`; return `<img src="assets/fields/${id.toLowerCase()}.jpg" width="${A[0]}" height="${A[1]}" alt="${esc(alt || Z.airports[id].n + ' from above, north up')}" style="width:${(A[0] / c[2] * 100).toFixed(2)}%;height:${(A[1] / c[3] * 100).toFixed(2)}%;left:${(-c[0] / c[2] * 100).toFixed(2)}%;top:${(-c[1] / c[3] * 100).toFixed(2)}%">`; };
  const windDial = (F, st, id) => {
    const at = Z.onPhoto(id), P = Z.runways[id].r.flatMap(r => [F.x(...at(r[1], r[2])), F.x(...at(r[4], r[5]))]), r = 31, [x, y] = [[44, 44], [F.w - 44, 44], [F.w - 44, F.h - 44], [44, F.h - 44]].map(c => [c, Math.min(...P.map(p => Math.hypot(p[0] - c[0], p[1] - c[1])))]).sort((a, b) => b[1] - a[1])[0][0]; let s = `<g class="awd"><circle cx="${x}" cy="${y}" r="${r + 7}"/><text x="${x}" y="${y - r + 11}" text-anchor="middle" font-size="13">N</text>`;
    if (st.s) { const a = Z.polar(x, y, r - 2, st.d), z = Z.polar(x, y, r - 4, st.d + 180); s += `<path class="awl" d="M${a.map(f1).join(' ')}L${z.map(f1).join(' ')}"/><path class="awh" d="${Z.head(a, z, 13)}"/>`; } else s += `<circle class="awh" cx="${x}" cy="${y}" r="4"/>`;
    return s + '</g>';
  };

  /* The photo goes in host, the wind picker in o.panel if there is one. o: {alt, panel, title, marks: show taxiways} */
  Z.aerial = (host, id, o) => {
    o = o || {}; const M = Z.photoMarks[id], crop = o.marks && M ? M.crop : null, more = [], A = Z.aerials[id], C = crop || [0, 0, A[0], A[1]], st = { d: 0, s: 0, g: 0, raw: '', ac: null, hand: false }, G = Z.ends(id), n = id.toLowerCase(), pan = o.panel;
    host.innerHTML = `<div class="aer" style="aspect-ratio:${C[2]}/${C[3]}">${photo(id, crop, o.alt)}<div class="aov"></div></div>`;
    /* with an ATIS up, the runways it names. Otherwise, or once a slider moves, the ones straightest into the wind */
    const inUse = () => { if (!o.marks || st.hand || !Z.atis) return null; const { real, sim } = Z.atis(id), A = sim && sim.arr.length ? sim : real || sim, n = A ? [...new Set(A.arr.concat(A.dep))] : []; return n.length ? { n, A, src: A === real ? 'D-ATIS' : 'VATSIM ATIS' } : null; };
    const best = () => { if (!st.s) return null; let b = G[0], m = -99; for (const g of G) { const h = wind(g, st.d, st.s).head; if (h > m) { m = h; b = g; } } return b; };
    const fig = Z.fig($('.aov', host), w => { const F = frame(id, w, crop), b0 = inUse() || best(), no = o.marks && Z.shutLines && Z.store.get('cls', '1') === '1' ? Z.shutLines(id).filter(x => x.c.r && !x.c.a).flatMap(x => { const r = Z.runways[id].r.find(r => r[0] === x.c.n || r[3] === x.c.n); return r ? [r[0], r[3]] : []; }) : [], b = b0 && { n: b0.n.filter(n => !no.includes(n)) }; return Z.svg(w, F.h, (o.marks ? (p => lines(id, F, p, st.ac, C) + (id === 'KSEA' ? rampLines(F, p, st.ac, C) : '') + closed(id, F, C) + labels(id, F, p, C) + (id === 'KSEA' ? rampSpots(F, C) : ''))(status(o.span, st.ac)) : '') + numbers(id, F, b && b.n, o.marks ? C : null) + (pan ? windDial(F, st, id) : ''), ''); });
    if (!pan) return fig;
    if (o.marks && o.shut && Z.taxi[id]) {
      const re = () => { fig.render(); for (const m of more) m.render(); };
      Z.onWx(o.shut, () => { const S = Z.shutLines(id), A = Z.atis(id), a = A.real || A.sim, on = Z.store.get('cls', '1') === '1'; o.shut.innerHTML = S.length ? `<span class="tk cl"><i></i>Closed on ${Z.wx.sample ? 'the example ' : A.real ? 'D-' : 'VATSIM '}ATIS ${esc(a.code)}</span><span>${S.map(x => esc(Z.shutText(x.c)) + (x.miss ? ' (not on this diagram)' : x.ok ? '' : ' (whole taxiway shown)')).join('. ')}</span><button type="button" class="lnk" aria-pressed="${on}">${on ? 'Hide' : 'Show'}</button>` : ''; re(); });
      o.shut.addEventListener('click', e => { if (!e.target.closest('button')) return; const on = Z.store.get('cls', '1') === '1'; Z.store.set('cls', on ? '0' : '1'); const b = $('button', o.shut); b.textContent = on ? 'Show' : 'Hide'; b.setAttribute('aria-pressed', !on); re(); });
    }
    const L = o.span, wt = L && L.some(l => rule(l).w), say = a => wt ? `${Math.round(a[1])} ft, ${lb(a[2])}` : Math.round(a[1]) + ' ft', cl = `twf-${n}`; if (L) st.ac = Z.spans.find(s => s[0] === Z.store.get('ac', '')) || null;
    if (o.ramps) for (const [h, v] of o.ramps) more.push(Z.rampFig(h, v, () => [status(o.span, st.ac), st.ac]));
    if (o.bar) o.bar.innerHTML = L ? `<div class="spk"><label for="${cl}">Aircraft</label><select id="${cl}"><option value="">None, just show the taxiways</option>${Z.spans.map(s => `<option value="${esc(s[0])}"${st.ac === s ? ' selected' : ''}>${esc(s[0])} (${say(s)})</option>`).join('')}</select></div><p class="sum" aria-live="polite"></p>` : '<p class="sum"><span class="tk"><i></i>Taxiway</span></p>';
    pan.innerHTML = `${L ? '<div class="spw"><h3>Largest that fits</h3><ul class="lims"></ul></div>' : ''}<div class="wnd"><h3>${o.title || 'Which runway?'}</h3><p class="wraw"></p><div class="wsl"><label for="wd-${n}">Wind from</label><output class="wdo"></output><input type="range" id="wd-${n}" min="0" max="350" step="10" value="0"><label for="ws-${n}">Speed</label><output class="wso"></output><input type="range" id="ws-${n}" min="0" max="45" step="1" value="0"></div><ul class="wres"></ul></div>`;
    const paint = () => {
      const b = best(); fig.render();
      $('.wdo', pan).textContent = Z.pad3(st.d || 360) + '°'; $('.wso', pan).textContent = st.s ? st.s + ' knots' + (st.g > st.s ? ', gusts ' + st.g : '') : 'Calm';
      $('.wres', pan).innerHTML = G.map(g => { const w = wind(g, st.d, st.s), gu = st.g > st.s ? wind(g, st.d, st.g) : null; return `<li class="${b === g ? 'on' : ''}"><b>${g.n.join(', ')}</b><span>${!st.s ? '' : w.head > 0 ? w.head + ' head' : w.head < 0 ? `<em>${-w.head} tail</em>` : 'no head'}</span><span>${!st.s ? '' : w.cross ? `${w.cross}${gu && gu.cross > w.cross ? ' to ' + gu.cross : ''} from the ${w.side}` : 'no cross'}</span></li>`; }).join('');
      const p = $('.wraw', pan), use = inUse(); let q = $('.wuse', pan); if (!q) { q = document.createElement('p'); q.className = 'wuse'; p.before(q); } q.innerHTML = use ? `<i></i>On the picture: ${use.n.map(esc).join(', ')}, from the ${use.src}. Move a slider to try another wind.` : ''; p.classList.toggle('hint', !st.raw); p.textContent = st.raw || 'Slide to set the wind. It fills in from the METAR when VATSIM answers.';
    };
    pan.addEventListener('input', e => { if (e.target.type !== 'range') return; if (/^wd/.test(e.target.id)) st.d = +e.target.value; else st.s = +e.target.value; st.g = 0; st.raw = ''; st.hand = true; paint(); });
    if (L) {
      const fit = () => {
        const a = st.ac, shut = a ? L.filter(l => isShut(rule(l), a)) : [], long = a && a[3] && Z.taxi[id].some(t => t[1] === 'long'), k = (c, t) => `<span class="tk ${c}"><i></i>${t}</span>`;
        $('.sum', o.bar).innerHTML = a ? k('fits', 'Fits') + (shut.length ? k('shut', 'Closed to it') : '') + (long ? k('long', 'Fits, but too long to hold between 16L and 16C') : '') + (shut.length ? '' : ' Nothing is closed to it by size.') : k('', 'Taxiway') + '<span>Pick an aircraft to see where it fits.</span>';
        $('.lims', pan).innerHTML = L.map(l => `<li class="${a ? (shut.includes(l) ? 'shut' : 'fits') : ''}"><b>${words(rule(l))}</b><span>${esc(l[1])}</span></li>`).join('');
        fig.render(); for (const m of more) m.render();
      };
      $('#' + cl, o.bar).addEventListener('change', e => { Z.store.set('ac', e.target.value); st.ac = Z.spans.find(s => s[0] === e.target.value) || null; fit(); }); fit();
    }
    paint();
    if (o.marks) Z.onWx($('.wraw', pan), () => { if (!st.hand) paint(); });
    if (Z.metar) Z.metar(id).then(m => { const w = m && Z.metarWind(m); if (!w || !host.isConnected) return; const v = w.d === 'VRB'; st.d = v ? 0 : Math.round(+w.d / 10) * 10 % 360; st.s = v ? 0 : w.s; st.g = v ? 0 : w.g; st.raw = (Z.wx.sample ? 'Example: ' : '') + m; $(`#wd-${n}`, pan).value = st.d; $(`#ws-${n}`, pan).value = st.s; paint(); });
    return fig;
  };
  /* small square version for the grid of fields */
  Z.aerialTile = id => {
    const A = Z.aerials[id], S = Math.max(A[0], A[1]), at = Z.onPhoto(id), k = 200 / S, dx = (S - A[0]) / 2, dy = (S - A[1]) / 2, p = (la, lo) => { const q = at(la, lo); return f1((q[0] + dx) * k) + ' ' + f1((q[1] + dy) * k); };
    return `<img src="assets/fields/s/${id.toLowerCase()}.jpg" width="420" height="420" alt="" loading="lazy"><svg aria-hidden="true" viewBox="0 0 200 200">${Z.runways[id].r.filter(r => r[6] > 3000 || Z.runways[id].r.length < 3).map(r => `<path d="M${p(r[1], r[2])}L${p(r[4], r[5])}"/>`).join('')}</svg>`;
  };
})();
