/* Pictures shared by the SEA and Boeing Field pages: visual separation, the Bravo crossover,
   when to switch frequencies, and how the tower scope should look. */
(function () {
  'use strict';
  const Z = window.ZSE, $ = Z.$, esc = Z.esc, f1 = n => (+n).toFixed(1);
  const strips = (m, ids) => { let s = ''; for (const id of ids) for (const r of Z.runways[id].r) { const a = m.xy(r[1], r[2]), b = m.xy(r[4], r[5]); s += `<path class="rwy" stroke-width="${f1(Math.max(3, r[7] / 6076 * m.s))}" d="M${a.map(f1).join(' ')}L${b.map(f1).join(' ')}"/>`; } return s; };
  const NB = m => ({ x: m.w - 48, y: 8, w: 44, h: 54, c: 120, k: 1 }), SB = m => ({ x: 0, y: m.h - 34, w: 110, h: 34, c: 60, k: 0.4 });

  /* ---------------------------------------------------------------- who keeps SEA and BFI traffic apart */
  Z.visualView = host => {
    const st = { b: Z.flow.sea };
    host.innerHTML = Z.tabs('bflow', [['S', 'BFI landing south'], ['N', 'BFI landing north']], st.b, 'Boeing Field flow') + '<div class="split"><div class="mapcol"></div><aside class="side" aria-live="polite"></aside></div>';
    const V = () => Z.visual[st.b + Z.flow.sea];
    const map = Z.map($('.mapcol', host), {
      geo: 'sound', c: [47.541, -122.306], rot: 0, nmW: 13.5, nmH: 17.4, minH: 460, maxH: 640, noBorder: 1, label: 'SEA and Boeing Field traffic with the Needle and Kent zones', draw: m => {
        let s = `<path class="air orchid" d="${m.path(Z.zones.needle, 1)}"/><path class="air green" d="${m.path(Z.zones.kent, 1)}"/>` + strips(m, ['KBFI', 'KSEA', 'KRNT']);
        const bl = [NB(m), SB(m)], items = [], small = m.w < 480, fs = small ? 14 : 16;
        const tr = V().t.map(k => { const [n, d, p] = Z.visTracks[k], q = m.pts(p); bl.push(...Z.alongBlocks(q, 46, 11)); return { n, d, q }; });
        for (const [n, la, lo, dir] of [['BFI', 47.5205, -122.2885, 0], ['SEA', 47.447, -122.3165, Math.PI]]) { const [x, y] = m.xy(la, lo); items.push({ k: 'f', n, ax: x, ay: y, dir, r0: 6, w: Z.tw(n, 17, true), h: 18 }); }
        for (const [n, w, la, lo] of [['Needle zone', 'BFI has them', 47.619, -122.299], ['Kent zone', 'SEA has them', 47.468, -122.233]]) { const [x, y] = m.xy(la, lo); items.push({ k: 'z', n, t: w, ax: x, ay: y, dir: 0, r0: 0, w: Math.max(Z.tw(n, fs, true), Z.tw(w, 14)), h: fs + 20 }); }
        for (const t of tr) { const e = t.d === 'arr' ? t.q[0] : t.q[t.q.length - 1], o = t.d === 'arr' ? t.q[1] : t.q[t.q.length - 2], sh = small ? t.n.replace(', ', ',|').split('|') : [t.n]; const ix = Math.max(8, Math.min(m.w - 8, e[0])), iy = Math.max(12, Math.min(m.h - 12, e[1])); items.push({ k: 't', t, sh, ax: ix, ay: iy, dir: Math.atan2(iy - o[1], ix - o[0]), r0: 10, w: Math.max(...sh.map(x => Z.tw(x, 14, true))), h: sh.length * 17 }); }
        Z.place(items, m.w, m.h, bl);
        for (const t of tr) { const n = t.q.length, d = Z.curve(t.q); s += `<g class="gate ${t.d}"><path class="case" d="${d}"/><path class="ln" d="${d}"/><path class="hd" d="${Z.head(t.q[n - 2], t.q[n - 1], 13)}"/></g>`; }
        for (const it of items) s += it.k === 'f' ? `<text class="facn" x="${f1(it.x)}" y="${f1(it.y + 15)}" font-size="17">${it.n}</text>` : it.k === 'z' ? `<text class="airn" x="${f1(it.x)}" y="${f1(it.y + fs)}" font-size="${fs}">${it.n}</text><text class="dt" x="${f1(it.x)}" y="${f1(it.y + fs + 17)}" font-size="14">${it.t}</text>` : Z.leader(it) + it.sh.map((x, i) => `<text class="gn" x="${f1(it.x)}" y="${f1(it.y + 14 + i * 17)}" font-size="14">${esc(x)}</text>`).join('');
        return s + Z.north(m) + Z.scale(m, 2);
      }
    });
    const paint = () => {
      const v = V();
      $('.side', host).innerHTML = `<h3 class="pln">${v.plan}</h3><p class="note">SEA is landing ${Z.flow.sea === 'S' ? 'south' : 'north'}. Change it at the top of the page.</p><ul class="prov">${v.p.map(p => `<li class="${p[0] === 'BFI' ? 'orchid' : 'green'}"><b>${p[0]}</b><div><h4>${p[1]}</h4><p>${p[2]}.</p></div></li>`).join('')}</ul>${v.x.length ? `<ul class="plain">${v.x.map(x => `<li>${x}</li>`).join('')}</ul>` : ''}<p class="note">BFI decides when a plan starts and stops, and tells S46. For Plan Bravo it tells SEA too. An unplanned go-around at BFI goes to S46 and SEA right away.</p>`;
      Z.setTabs(host, 'bflow', st.b);
    };
    host.addEventListener('click', e => { const b = e.target.closest('[data-bflow]'); if (b) { st.b = b.dataset.bflow; map.render(); paint(); } });
    paint();
  };

  /* ---------------------------------------------------------------- VFR across SEA */
  Z.crossView = host => {
    const f = Z.flow.sea, X = Z.crossover[f], T = Z.seaTower[f], pos = l => { const p = Z.posBy('s46', l); return `${l} ${p[1]}, ${p[2]}`; };
    host.innerHTML = `<div class="split"><div class="mapcol"></div><aside class="side"><p class="big">${Z.alt('-025')}</p><ol class="steps"><li>Tower West works them on <b>120.950</b>. Tower East sends them over.</li><li>Give a code, then the pad: ${Z.keys([{ t: 'EEE' }, 'slew'])} eastbound, ${Z.keys([{ t: 'WWW' }, 'slew'])} westbound.</li><li>Point out to S46. ${X.e === X.w ? `Both ways: <b>${pos(X.e)}</b> ${Z.keys([{ t: '1' + X.e + '*' }, 'slew'])}` : `Eastbound: <b>${pos(X.e)}</b> ${Z.keys([{ t: '1' + X.e + '*' }, 'slew'])} Westbound: <b>${pos(X.w)}</b> ${Z.keys([{ t: '1' + X.w + '*' }, 'slew'])}`}</li><li>Accepted? Clear them through the Bravo via the ${X.name}. Tell Tower East before they reach the inner runways.</li><li>Clear of the Bravo: radar service terminated, squawk VFR.</li></ol></aside></div>`;
    Z.map($('.mapcol', host), {
      geo: 'sound', c: [47.4365, -122.335], rot: 0, nmW: 11.4, nmH: 12.4, minH: 440, maxH: 600, noBorder: 1, label: `${X.name} transition and SEA tower airspace`, draw: m => {
        let s = ''; for (const k of ['C', 'D', 'B', 'A']) s += `<path class="air ${k === 'A' ? 'blue' : 'lite blue'}" d="${m.path(T[k], 1)}"/>`;
        s += strips(m, ['KSEA', 'KBFI', 'KRNT']); const q = m.pts(T.X), n = q.length, d = Z.curve(q), bl = [NB(m), SB(m), ...Z.alongBlocks(q, 60, 11)], items = [], small = m.w < 480;
        { const [x, y] = m.xy(47.449, -122.309); bl.push({ x: x - 14, y: y - m.s * 0.9, w: 28, h: m.s * 1.9, c: 60, k: 0.4 }); }
        for (const [k, la, lo] of [['A', 47.383, -122.308], ['B', 47.516, -122.336]].concat(f === 'N' ? [['C', 47.415, -122.393], ['D', 47.402, -122.247]] : [])) { const [x, y] = m.xy(la, lo), t = Z.seaTops[f][k]; items.push({ k: 'z', t, ax: x, ay: y, dir: 0, r0: 0, w: Z.tw(t, 14, k === 'A'), h: 17, b: k === 'A' }); }
        const pt = (l, a, z, w) => { const nm = Z.posBy('s46', l)[1]; return { k: 't', l: [w, small ? 'Point out ' + l : `Point out to ${l}, ${nm}`], ax: a[0], ay: a[1], dir: Math.atan2(a[1] - z[1], a[0] - z[0]) }; };
        const ends = [pt(X.e, [Math.max(10, q[0][0]), q[0][1]], q[2], 'Eastbound, EEE'), pt(X.w, [Math.min(m.w - 10, q[n - 1][0]), q[n - 1][1]], q[n - 3], 'Westbound, WWW')];
        ends[0].dir = -Math.PI / 2 + 0.5; ends[1].dir = Math.PI / 2 - 0.2;
        for (const e of ends) items.push(Object.assign(e, { r0: 12, w: Math.max(Z.tw(e.l[0], 15, true), Z.tw(e.l[1], 14)), h: 36 }));
        for (const [t, la, lo, dir] of [['SEA', 47.4365, -122.3015, 0], ['BFI', 47.530, -122.300, 0], ['RNT', 47.4925, -122.2135, 0]]) { const [x, y] = m.xy(la, lo); if (x < m.w - 34 && y > 12) items.push({ k: 'f', t, ax: x, ay: y, dir, r0: 4, w: Z.tw(t, 16, true), h: 17 }); }
        Z.place(items, m.w, m.h, bl);
        s += `<g class="gate vfr"><path class="case" d="${d}"/><path class="ln" d="${d}"/><path class="hd" d="${Z.head(q[n - 2], q[n - 1], 13)}"/><path class="hd" d="${Z.head(q[1], q[0], 13)}"/></g>`;
        for (const it of items) s += it.k === 'z' ? `<text class="${it.b ? 'airn' : 'dt'}" x="${f1(it.x)}" y="${f1(it.y + 13)}" font-size="14">${it.t}</text>` : it.k === 'f' ? `<text class="facn" x="${f1(it.x)}" y="${f1(it.y + 14)}" font-size="16">${it.t}</text>` : Z.leader(it) + `<text class="gn" x="${f1(it.x)}" y="${f1(it.y + 15)}" font-size="15">${it.l[0]}</text><text class="dt" x="${f1(it.x)}" y="${f1(it.y + 32)}" font-size="14">${esc(it.l[1])}</text>`;
        return s + Z.north(m) + Z.scale(m, 2);
      }
    });
  };

  /* ---------------------------------------------------------------- when the frequency changes */
  Z.switchStrip = (host, f) => {
    Z.fig(host, w => {
      const H = 118, y = 62, sm = w < 560, x0 = 8, rl = sm ? 26 : 44, k = (w - x0 - 14 - rl) / 25.5, X = mi => x0 + (19 - mi) * k, rx = X(0), D = mi => rx + rl + mi * k, faf = 4.6;
      const tick = (x, t, up, b) => `<path class="tick2" d="M${f1(x)} ${y - 13}V${y + 13}"/><text x="${f1(x)}" y="${up ? y - 21 : y + 30}" text-anchor="middle" font-size="${sm ? 13 : 14}"${b ? ' font-weight="700"' : ''}>${t}</text>`;
      let s = `<path class="final" d="M${x0} ${y}H${f1(rx)}M${f1(rx + rl)} ${y}H${w - 6}"/>`;
      s += `<path class="swb b" d="M${f1(X(15))} ${y}H${f1(X(faf))}"/><path class="swb o" d="M${f1(rx + rl)} ${y}H${f1(D(4))}"/><path class="swr" d="M${f1(rx)} ${y}h${rl}"/>`;
      s += tick(X(15), sm ? '15 mi' : '15 miles', 0) + tick(X(faf), sm ? 'FAF' : 'Final approach fix', 0) + tick(D(4), sm ? '4 mi' : '4 miles', 0);
      s += `<g transform="translate(${f1(X(9.8))} ${y - 1}) rotate(90)">${Z.plane(0, 0, 0, 1.15)}</g>`;
      if (f === 'S') { const b = X(4); s += `<path class="tick2" d="M${f1(b)} ${y - 13}v-14"/><text x="${f1(b)}" y="${y - 33}" text-anchor="middle" font-size="${sm ? 13 : 14}" font-weight="700">Over BFI</text>`; }
      return Z.svg(w, H, s, 'Arrivals switch to the tower between 15 miles and the final approach fix. Departures leave the tower within 4 miles', 'swv');
    });
  };

  /* ---------------------------------------------------------------- the tower scope, set up by the SOP */
  Z.towerScope = host => {
    const f = Z.flow.sea;
    Z.fig(host, w => {
      const W = w, H = Math.round(Math.min(W * 0.84, 620)), sm = W < 420, a = 14, l = sm ? 15 : 18, up = f === 'S' ? 1 : -1;
      const m = Z.view({ c: [47.449 + up * 0.088, -122.309], rot: 0, nmW: 25 * W / H, nmH: 25, minH: H, maxH: H }, W), k = m.s, [cx, cy] = m.xy(47.449, -122.309); let s = `<rect width="${W}" height="${H}" fill="#000"/>`;
      for (const r of [5, 10, 15]) s += `<circle class="rr" cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(r * k)}"/>`;
      for (const z of ['A', 'B', 'C', 'D']) s += `<path class="cb" d="${m.path(Z.seaTower[f][z], 1)}"/>`;
      const E = Z.runways.KSEA.r, arrive = f === 'S' ? ['16R', '16C'] : ['34L', '34C'];
      for (const r of E) {
        const p = m.xy(r[1], r[2]), q = m.xy(r[4], r[5]); s += `<path class="rs" d="M${p.map(f1).join(' ')}L${q.map(f1).join(' ')}"/>`;
        if (arrive.includes(r[0]) || arrive.includes(r[3])) { const e = f === 'S' ? p : q; s += `<path class="fc" d="M${f1(e[0])} ${f1(e[1] - up * 6)}V${f1(e[1] - up * 16.5 * k)}"/>`; }
      }
      const T = (x, y, t, c) => `<text x="${f1(x)}" y="${f1(y)}" style="fill:${c || '#27e027'}">${t}</text>`;
      const ty0 = f === 'S' ? H - 3 * l - 12 : a + 4;
      s += T(10, ty0, '0415/32 A2992') + T(10, ty0 + l, 'C KSEA') + T(10, ty0 + 2 * l, 'QL: F N P Y A D') + T(10, ty0 + 3 * l, f === 'S' ? '16R-U 16C-8 16L-NA' : '34L-U 34C-8 34R-NA');
      const west = E.find(r => r[0] === '16R'), e = f === 'S' ? m.xy(west[1], west[2]) : m.xy(west[4], west[5]);
      const tgt = (mi, id, c, l2) => { const x = e[0], y = e[1] - up * mi * k, tx = x + 30, ty = y - 14; return `<circle cx="${f1(x)}" cy="${f1(y)}" r="5" fill="#1f5fd0"/><path stroke="${c}" stroke-width="1.200" d="M${f1(x + 5)} ${f1(y - 4)}L${f1(tx - 4)} ${f1(ty + 2)}"/>` + T(tx, ty, id, c) + T(tx, ty + 14, l2, c); };
      s += tgt(3.4, 'ASA42', '#38e8ff', '012 15') + tgt(10.5, 'SKW39', '#27e027', '034 18');
      s += `<text class="tag" x="${f1(e[0] + 30)}" y="${f1(e[1] - up * 3.4 * k + 18)}">Cleared to land</text>`;
      return Z.svg(W, H, `<g font-size="${sm ? 13 : 14}">${s}</g>`, 'A tower scope: final approach lines, Class B, 15 miles of range, and a blue data block for the arrival cleared to land', 'scope big');
    });
  };
})();
