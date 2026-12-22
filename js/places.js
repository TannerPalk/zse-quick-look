/* Airport, TRACON and Center pages, small fields, documents, credits. */
(function () {
  'use strict';
  const Z = window.ZSE, $ = Z.$, $$ = Z.$$, esc = Z.esc, f1 = n => (+n).toFixed(1), R = Math.PI / 180;

  const usgs = 'Photo: <a href="#credits">USGS National Map</a>';
  /* ---------------------------------------------------------------- SEA exit dial
     One ring of exits by SEA radial, coloured by the departure controller */
  const ring = {
    A: [[['P'], 327, 8], [['J'], 9, 42], [['ZAD'], 43, 64], [['T'], 65, 103], [['A'], 104, 160], [['Q'], 161, 178], [['Z', 'ZFM'], 179, 230], [['YFM', 'Y'], 231, 326]],
    B: [[['P'], 327, 8], [['J'], 9, 40], [['T', 'ZAD'], 41, 85], [['M'], 86, 123], [['A'], 124, 160], [['E', 'F', 'Q'], 161, 178], [['L', 'U', 'I'], 179, 204], [['Z'], 205, 230], [['Y', 'YFM'], 231, 326]]
  };
  const forGroup = (row, g) => { const w = row[1]; if (/^Any|^Between|^At |^Below|^Above/.test(w)) return true; if (w === 'A and B') return true; return g === 'A' ? /^A\b/.test(w) : /^[B-D]/.test(w); };
  Z.gateRows = (l, g) => Z.seaGates.filter(r => r[0] === l && forGroup(r, g));
  Z.seaDial = (host, o) => {
    o = o || {}; const st = { g: Z.store.get('grp', 'A'), sel: o.sel || null, night: false };
    host.innerHTML = `<div class="dialtop">${Z.tabs('grp', [['A', 'Jets'], ['B', 'Turboprops and props']], st.g, 'Aircraft')}</div><div class="split dialsplit"><div class="dialcol"></div><aside class="side" aria-live="polite"></aside></div>`;
    const draw = w => {
      const S = Math.min(w, 620), c = S / 2, r1 = c - 6, r0 = r1 * 0.66, fl = Z.flow.sea, small = S < 430;
      let b = '';
      for (const [ls, a, z] of ring[st.g]) {
        const sidOf = q => Z.gateRows(q, st.g)[0][fl === 'S' ? 4 : 5], rows = Z.gateRows(ls[0], st.g), ctl = rows[0][fl === 'S' ? 6 : 7], sw = (z - a + 360) % 360, mid = a + sw / 2, on = ls.includes(st.sel);
        const p = Z.polar(c, c, (r0 + r1) / 2, mid), wpx = sw * R * (r0 + r1) / 2, room = Math.max(wpx, Math.abs(Math.cos(mid * R)) * wpx + Math.abs(Math.sin(mid * R)) * (r1 - r0)) - 8;
        const lines = []; for (const q of ls) { const sd = sidOf(q), e = lines.find(x => x.sd === sd); if (e) e.t += ' ' + q; else lines.push({ t: q, sd }); }
        const fits = lines.every(x => Z.tw(x.sd, 13) < room), fs = Math.max(13, Math.min(lines.length > 1 ? 18 : small ? 19 : 26, room / Math.max(...lines.map(x => Z.tw(x.t, 1, true, true))) * 0.92)), lh = fits ? fs + 17 : fs + 4;
        let y = p[1] - (lines.length * lh) / 2 + fs * 0.86, txt = '';
        for (const x of lines) { txt += `<text class="exl" x="${f1(p[0])}" y="${f1(y)}" text-anchor="middle" font-size="${f1(fs)}">${x.t}</text>${fits ? `<text class="exs" x="${f1(p[0])}" y="${f1(y + 14)}" text-anchor="middle" font-size="13">${x.sd}</text>` : ''}`; y += lh; }
        b += `<g class="ex ${ctl === 'A' ? 'orange' : 'orchid'}${on ? ' sel' : ''}" data-l="${ls[0]}" tabindex="0" role="button" aria-pressed="${on}" aria-label="${ls.join(', ')} exit. ${esc(rows[0][3])}. SID ${lines.map(x => x.sd).join(' or ')}. Departure ${ctl === 'A' ? 'East 119.200' : 'West 120.400'}"><path d="${Z.wedge(c, c, r0, r1, a + 0.7, z + 0.3)}"/>${txt}</g>`;
      }
      const rs = r0 * 1.5, use = fl === 'S' ? { '16R': 'arr', '16L': 'dep' } : { '34L': 'arr', '34R': 'dep' };
      b += `<g transform="translate(${f1(c - rs / 2)} ${f1(c - rs * 0.62)})">${Z.rwy('KSEA', { w: rs, h: rs * 1.24, rot: 15.5, bare: 1, use, px: small ? 13 : 15, arrow: small ? 24 : 36, pad: small ? 48 : 64, gap: small ? 31 : 36, thick: 8 })}</g>`;
      return Z.svg(S, S, b, '').replace('aria-hidden="true"', 'role="group" aria-label="SEA exits by direction, magnetic north up"').replace('class=""', 'class="exd"');
    };
    const fig = Z.fig($('.dialcol', host), draw);
    const paint = () => {
      const fl = Z.flow.sea, sd = $('.side', host), i = fl === 'S' ? 4 : 5, k = fl === 'S' ? 6 : 7;
      const seg = ring[st.g].find(s => s[0].includes(st.sel));
      if (!seg) {
        const c = (l, n, f, cls) => `<li><span class="sw ${cls}"></span><b>${n}</b> ${f}</li>`;
        sd.innerHTML = `<ul class="who">${c('A', 'Departure East', '119.200', 'orange')}${c('Y', 'Departure West', '120.400', 'orchid')}</ul><p class="note">The letter goes in the first scratchpad with the filed altitude, like T340. The word under it is the SID in ${Z.flowName('sea').toLowerCase()}. Press an exit for its routes.</p><table class="xt"><thead><tr><th scope="col">Exit</th><th scope="col">Route</th><th scope="col">SID</th><th scope="col">Dep</th></tr></thead><tbody>${ring[st.g].flatMap(x => x[0]).map(l => { const r = Z.gateRows(l, st.g)[0]; return `<tr><th scope="row"><button type="button" data-l="${l}">${Z.badge(l)}</button></th><td>${esc(r[3])}</td><td>${r[i]}</td><td class="${r[k] === 'A' ? 'orange' : 'orchid'}">${r[k]}</td></tr>`; }).join('')}</tbody></table>${st.g === 'A' && fl === 'N' ? `<h3>2200 to 0600 local, jets</h3><ul class="plain">${Z.seaNight.map(n => `<li>${n[0]}: <b>${n[1]}</b>, ${n[2] === 'Y' ? 'Departure West' : ''}</li>`).join('')}</ul>` : ''}`;
      } else {
        sd.innerHTML = `<button type="button" class="back" data-back>All exits</button>` + seg[0].map(l => Z.gateRows(l, st.g).map(r => `<div class="gr"><h3>${Z.badge(r[0])}${esc(r[i])} SID</h3><p>${esc(r[3])}</p><dl><dt>Who</dt><dd>${esc(r[1] === 'A' ? 'Group A, jets' : /^[AB](,| and)/.test(r[1]) ? 'Groups ' + r[1] : r[1])}</dd>${r[2] ? `<dt>SEA radials</dt><dd>${r[2]}</dd>` : ''}<dt>Departure</dt><dd>${r[k] === 'A' ? 'East, position A, <b>119.200</b>' : 'West, position Y, <b>120.400</b>'}</dd>${r[4] !== r[5] || r[6] !== r[7] ? `<dt>${fl === 'S' ? 'North flow' : 'South flow'}</dt><dd>${esc(r[fl === 'S' ? 5 : 4])}, ${r[fl === 'S' ? 7 : 6] === 'A' ? 'East 119.200' : 'West 120.400'}</dd>` : ''}</dl></div>`).join('')).join('');
      }
      Z.setTabs(host, 'grp', st.g);
    };
    const go = l => { st.sel = l; fig.render(); paint(); };
    host.addEventListener('click', e => { const g = e.target.closest('[data-grp]'), l = e.target.closest('[data-l]'); if (g) { st.g = g.dataset.grp; Z.store.set('grp', st.g); go(null); } else if (l) go(st.sel === l.dataset.l ? null : l.dataset.l); else if (e.target.closest('[data-back]')) go(null); });
    host.addEventListener('keydown', e => { const l = e.target.closest('[data-l]'); if (l && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); go(l.dataset.l); const b = $('[data-back]', host); if (b) b.focus({ preventScroll: true }); } });
    if (st.sel && !ring[st.g].some(s => s[0].includes(st.sel))) { st.g = st.g === 'A' ? 'B' : 'A'; fig.render(); }
    paint();
  };

  /* ---------------------------------------------------------------- traffic pictures: tracks with altitudes */
  Z.trackMap = (host, spec, tracks, o) => {
    o = o || {};
    return Z.map(host, Object.assign({
      label: o.label, draw: m => {
        let s = (o.under ? o.under(m) : ''); const blocks = [{ x: m.w - 48, y: 8, w: 44, h: 54, c: 120, k: 1 }];
        for (const [n, la, lo, side] of o.fields || []) { const [x, y] = m.xy(la, lo); if (x < 4 || y < 10 || x > m.w - 24 || y > m.h - 4) continue; const d = Z.dot(m, la, lo, n, side); s += d.svg; blocks.push(d.box); }
        const items = tracks.map(t => {
          const pts = m.pts(t.p), at = pts[Math.min(t.at == null ? 1 : t.at, pts.length - 1)], fs = m.w < 520 ? 13 : 14, chips = (t.alt || []).map(c => Z.altChip(c, fs));
          const nxt = pts[Math.min((t.at || 0) + 1, pts.length - 1)], prv = pts[Math.max((t.at || 0) - 1, 0)], a = Math.atan2(nxt[1] - prv[1], nxt[0] - prv[0]) - Math.PI / 2;
          const cx = m.w / 2, out = Math.cos(a) * (at[0] - cx) >= 0 ? a : a + Math.PI; blocks.push(...Z.alongBlocks(pts, 40, 12));
          const nm = t.n, tw = Z.tw(nm, fs, true), cw = chips.reduce((x, c) => x + c.w + 8, -8), ch = chips.length ? Math.max(...chips.map(c => c.h)) : 0;
          return { t, pts, nm, fs, chips, ax: at[0], ay: at[1], dir: out, r0: 9, w: Math.max(tw, cw), h: fs + 4 + (ch ? ch + 2 : 0) };
        });
        Z.place(items, m.w, m.h, blocks);
        for (const it of items) {
          const n = it.pts.length, d = Z.curve(it.pts), cls = it.t.d || o.d || 'arr';
          s += `<g class="gate ${cls}"><path class="case" d="${d}"/><path class="ln" d="${d}"/><path class="hd" d="${Z.head(it.pts[n - 2], it.pts[n - 1], 12)}"/>${Z.leader(it)}<text class="gn" x="${f1(it.x)}" y="${f1(it.y + it.fs - 0.500)}" font-size="${it.fs}">${esc(it.nm)}</text>`;
          let cx = it.x; for (const c of it.chips) { s += c.svg(cx, it.y + it.fs + 5); cx += c.w + 8; }
          s += '</g>';
        }
        return s + Z.north(m) + Z.scale(m, o.nm || 5);
      }
    }, spec));
  };
  const trackKey = (tr) => `<ul class="tkey">${tr.map(t => `<li><b>${esc(t.n)}</b><span>${(t.alt || []).map(Z.alt).join('<span class="or">or</span>')}</span><p>${esc(t.x || t.from || '')}</p></li>`).join('')}</ul>`;

  const wedgeCard = (title, sub, from, to, alt, rwy, cls) => `<li><div>${Z.dial(from, to, { size: 138, rwy, cls })}</div><div><h3>${title}</h3>${alt ? `<p class="big">${Z.alt(alt)}</p>` : ''}<p>${sub}</p></div></li>`;

  /* photo from above with the wind picker beside it */
  const above = (id, note, docs) => {
    const C = Z.photoMarks[id].crop, r = C[2] / C[3], sea = id === 'KSEA', d = Z.flow.sea === 'S' ? ['99', '88'] : ['88', '99'];
    const rf = (v, t, f, a, b) => `<figure class="rmp"><figcaption><h3>${t}</h3><p>${f}. In at ${a}, out at ${b}</p></figcaption><div class="rh" data-r="${v}"></div></figure>`;
    return Z.sec('above', 'Airport diagram', `<div class="dgbar"></div><div class="shl"></div>${sea ? '<p class="spk2"><span><i class="k1"></i>Ramp spot</span><span><i></i>Position marking on A or B</span><span><b></b>Pavement box</span></p>' : ''}<div class="dg ${r < 1 ? 'tall' : r > 1.3 ? 'full' : ''}"><div class="ph"></div><div class="dgx">${sea ? rf('N', 'North ramp', '126.875', '55', '66') + rf('S', 'South ramp', '122.275', ...d) : `<div class="wp"></div>${note || ''}`}</div></div>${sea ? `<div class="dgl"><div class="wp"></div><div>${note}</div></div>` : ''}`, [].concat(docs || [], usgs), 'first');
  };
  const aboveGo = (host, id, span) => Z.aerial($('#above .ph', host), id, { panel: $('#above .wp', host), bar: $('#above .dgbar', host), shut: $('#above .shl', host), marks: 1, span, ramps: $$('#above .rh', host).map(h => [h, h.dataset.r]) });
  const low = (...a) => { const p = a[0].slice(0, 3); return Z.banner(...a).replace('class="banner"', 'class="banner low"').replace('</header>', Z.wxStrip('K' + p.toUpperCase(), p + '-atis') + '</header>'); };
  const between = () => Z.sec('between', 'VFR between SEA and BFI', `<ul class="kv"><li><b>BFI 14 to SEA</b><span>BFI calls SEA before the release</span></li><li><b>BFI 32 to SEA</b><span>Westbound, outside the Bravo. Contact SEA over Fauntleroy</span></li><li><b>BFI 14, crossing SEA</b><span>Straight out, remain outside the SEA Class B. Give a code, then send them to SEA as soon as you can</span></li><li><b>SEA to BFI</b><span>Westbound to Vashon Island. Contact BFI over the water west of SEA</span></li></ul>`, 302);

  /* ================================================================ SEA */
  Z.pages.sea = {
    title: 'SEA', flow: 'sea', build(host, sub) {
      const f = Z.flow.sea, d = Z.sea[f], q = d.freq;
      const s46 = l => Z.posBy('s46', l);
      host.innerHTML = low('sea-aerial.jpg', 'SEA', 'Delivery, ground and both towers', '50% 62%') +
        above('KSEA', `<ul class="plain sp2">${Z.seaTaxiNotes.map(n => `<li><b>${esc(n[0])}.</b> ${esc(n[1])}</li>`).join('')}</ul>
          <ul class="plain"><li>Green in use: nobody on orange or blue beside it. Two aircraft can share orange and blue.</li><li>The north ramp runs clockwise only.</li><li>North Ramp departures call Ground at spot 66. South Ramp: the SOP says spot 99, even in south flow, when the exit is 88.</li><li>Cross the inner runways at C, D, E, J, H, P or Q.</li><li>No intersection departures for jets, except 34R at Q.</li><li>Tower West calls Tower East for release on every departure.</li></ul>`, [305, 272]) +
        Z.wxSec('KSEA', 'D-ATIS and weather') +
        Z.gateSec('KSEA', `<ul class="plain sp2"><li><b>C2, C10 and C16</b> are the signs over the ground boarding doors. The planes keep the Q and C stand numbers from the SOP chart, so which letter is which stand is not known.</li><li><b>Not on the map:</b> D6, D20 to D26, A20, A21, B20 and B21. They are in use, but no source shows where they are.</li><li><b>Getting there:</b> the loop at the north satellite takes 118 feet on orange and blue and 135 on green.</li></ul>
          <p class="note">Sizes are not from the Port of Seattle, which does not publish them. They come from <a href="https://ifatc.org/airport/KSEA/#gates">a flight simulator's stand data</a>, raised where a bigger aircraft was on the <a href="https://destigate.com/SEA">December 22, 2026 departure board</a>. Airlines are from the same board and from published concourse lists, and they change. Gate positions © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>. The photo is older than the rebuilt north satellite, so its new half is drawn on.</p>`, 272) +
        Z.sec('exits', 'Where each departure goes', '<div class="dialhost"></div>', [273]) +
        Z.sec('tower', `Tower card, ${Z.flowName('sea').toLowerCase()}`, `<ul class="cards3 by2">
          <li><div>${Z.svg(138, 138, Z.rwy('KSEA', { w: 138, h: 138, rot: 0, bare: 1, use: f === 'S' ? { '16R': 'arr', '16L': 'dep' } : { '34L': 'arr', '34R': 'dep' }, px: 13, arrow: 18, pad: 40, gap: 28, thick: 6 }), 'Runways in use', 'rwys')}</div><div><h3>Initial altitude</h3><p class="big">${Z.alt('=' + d.init)}</p><p>Expect filed ${esc(d.exp)}. Filed lower: give that, but jets get at least 5,000. Props not going straight out: 3,000. Land ${d.arr}, depart ${d.dep}.</p></div></li>
          ${wedgeCard('Go-around', esc(d.ga[2]) + `. Departure ${f === 'S' ? 'East works them, 119.200' : 'West works them, 120.400'}. A turn before the final approach fix: coordinate with F.`, d.ga[1][0], d.ga[1][1], '=' + d.ga[0], f === 'S' ? 164 : 344)}
          <li><div class="clock"><b>3</b><span>miles</span></div><div><h3>Between departures</h3><p>Steady or growing, or wake spacing.${f === 'S' ? ' 5 miles when a jet follows a prop out the Q and E exits.' : ''} VV in the second pad means the pilots have visual. Not for the same group out the same exit. Not behind an Airbus or with a B757 following, unless they split at the first turn or are the same type.</p></div></li>
          <li><div class="clock"><b>Auto</b><span>release</span></div><div><h3>Releases</h3><p>No call needed for IFR departures, or for VFR departures going to S46 for flight following. Before a flow change they stop when the last arrival is on a 5 mile final.</p></div></li></ul>`, [273, 274]) +
        Z.sec('switch', 'When to switch frequencies', `<div class="strip2"></div><ul class="swk"><li><span class="sw"></span><p><b>Arrivals.</b> S46 sends them to you between 15 miles and the final approach fix: ${Z.finalFixes[f].join(', ')}.${f === 'S' ? ' With a BFI arrival inside 6 miles of BFI, not until they are over BFI.' : ''}</p></li><li><span class="sw orange"></span><p><b>Departures.</b> Over to departure within 4 miles of the runway end.</p></li></ul>`, 273) +
        Z.sec('vfrx', `${Z.crossover[f].name}, VFR across the field`, '<div class="cross"></div>', [273, 272]) +
        Z.sec('visual', 'Keeping SEA and BFI apart', '<div class="vis"></div>', 302) +
        Z.sec('dir', 'Departure frequency by direction', '<div class="split"><div class="mapcol"></div><aside class="side"><p>For VFR flight following, and any departure without an exit letter. Go by the way they are headed.</p></aside></div>', 273) +
        Z.sec('freq', 'Positions', Z.freqs(Z.positions.sea), 272) +
        Z.sec('hops', 'Short hops', `<table class="tb"><thead><tr><th scope="col">Going to</th><th scope="col">Who</th><th scope="col">Clearance</th><th scope="col">Altitude</th><th scope="col">Contact</th></tr></thead><tbody>${(f === 'S' ? [['BFI', 'Jets', 'SEA SID', '=050', 'Y'], ['BFI', 'Others', 'Heading 230', '=030', 'Y'], ['PAE', 'Jets', 'MONTN SID', '=050', 'A'], ['PAE', 'Others', 'SEA SID, heading 140, expect 4,000', '=030', 'A']] : [['BFI', 'Jets', 'SEA SID', '=050', 'A'], ['BFI', 'Others', 'Heading 020', '=030', 'A'], ['PAE', 'Jets', 'SEA SID', '=050', 'A'], ['PAE', 'Others', 'Heading 020', '=030', 'A']]).map(r => `<tr><th scope="row">${r[0]}</th><td>${r[1]}</td><td>${r[2]}</td><td>${Z.alt(r[3])}</td><td>${s46(r[4])[2]}</td></tr>`).join('')}</tbody></table>`, 273) +
        Z.sec('scope', 'Set up the scope', `<div class="split"><div class="scp"></div><aside class="side"><ul class="kv one"><li><b>Quick looks</b><span>F, N, P, Y, A and D, one at a time ${Z.keys(['F7', { t: 'Q1F' }, 'enter'])}</span></li><li><b>Range and maps</b><span>At least 15 miles out. Class B, and the final for each arrival runway</span></li><li><b>2.5 miles on final</b><span>Approved for 16C, 34C, 16R and 34L inside 10 miles</span></li><li><b>Altitude filter</b><span>Surface to 1,000 above your airspace, so ${f === 'S' ? '3,000' : '4,000'} in ${Z.flowName('sea').toLowerCase()}</span></li><li><b>Status area</b><span>WX, TIME, ALTSTG and QL</span></li><li><b>Cleared to land</b><span>Turn the data block blue, and use blue for nothing else ${Z.keys(['mid'])}</span></li></ul></aside></div>`, [272, 273]) +
        `<div class="cols">` + Z.sec('codes', 'Arrival codes', `<ul class="pads tight">${Z.ssa.map(c => `<li><b class="pad">${c[0]}</b><span>${c[1]}</span></li>`).join('')}</ul><p class="lede">Tower and S46 both show what they agreed, runway then code. In south flow that could be ${Z.keys(['F7', { t: 'S1 16L-8 16C-NA 16R-U' }, 'enter'])}</p>`, 273) +
        Z.sec('change', 'Changing the flow', `<ol class="steps"><li>The CICs agree on the last departure and the last arrival.</li><li>Last arrival on a 5 mile final: automatic releases stop.</li><li>New ATIS letter goes to S46 by ATC chat and a CRC direct message. SEA uses A to M.</li>${f === 'S' ? '<li>South flow ATIS must say: "Simul apchs in use, BFI &amp; SEA. Traffic below you on final."</li>' : ''}</ol>`, 273) + `</div>` + between();
      Z.seaDial($('.dialhost', host), { sel: sub[0] === 'exit' ? sub[1] : null });
      Z.map($('#dir .mapcol', host), { geo: 'sound', c: [47.47, -122.31], rot: 0, nmW: 30, nmH: 21, minH: 330, maxH: 480, noBorder: 1, label: 'Departure frequency by direction from SEA', draw: m => dirMap(m, f) });
      
      Z.switchStrip($('.strip2', host), f); Z.crossView($('.cross', host)); Z.visualView($('.vis', host)); aboveGo(host, 'KSEA', Z.seaTaxi); Z.wxSecGo(host); Z.gateGo(host, 'KSEA'); Z.towerScope($('.scp', host));
    }
  };

  /* S46-SEA LOA, attachments 3 and 4 */
  function dirMap(m, f) {
    const B = [47.536, -122.309], RN = [47.4985, -122.215], S = [47.443, -122.309], N = 48.2, So = 46.7, W = -123.3, E = -121.3;
    const reg = f === 'S'
      ? [['F', 'blue', [N, W, N, E, RN[0], E, ...RN, ...B, B[0], W], 47.60, -122.36], ['D', 'blue', [B[0], W, ...B, ...S, S[0], W], 47.495, -122.50], ['Y', 'orchid', [S[0], W, ...S, So, S[1], So, W], 47.365, -122.47], ['A', 'orange', [...B, ...RN, RN[0], E, So, E, So, S[1]], 47.41, -122.10]]
      : [['Y', 'orchid', [N, W, N, B[1] - (N - B[0]) * 0.705, ...B, ...S, S[0], W], 47.53, -122.50], ['A', 'orange', [...B, N, B[1] - (N - B[0]) * 0.705, N, E, 47.05, E, 47.4897, -122.203], 47.56, -122.12], ['D', 'blue', [...B, 47.4897, -122.203, 47.05, E, So, E, So, S[1] + (S[0] - So) * 0.725, ...S], 47.395, -122.12], ['F', 'blue', [S[0], W, ...S, So, S[1] + (S[0] - So) * 0.725, So, W], 47.37, -122.42]];
    let s = '';
    for (const r of reg) s += `<path class="air ${r[1]}" d="${m.path(r[2], 1)}"/>`;
    for (const id of ['KSEA', 'KBFI', 'KRNT']) for (const r of Z.runways[id].r) { const a = m.xy(r[1], r[2]), b = m.xy(r[4], r[5]); s += `<path class="rwy" stroke-width="4" d="M${a.map(f1).join(' ')}L${b.map(f1).join(' ')}"/>`; }
    for (const [n, la, lo, dx] of [['SEA', 47.449, -122.309, 14], ['BFI', 47.530, -122.300, 12], ['RNT', 47.493, -122.216, 10]]) { const [x, y] = m.xy(la, lo); s += `<text class="facn" x="${f1(x + dx)}" y="${f1(y + 5)}" font-size="14">${n}</text>`; }
    for (const r of reg) { const [x, y] = m.xy(r[3], r[4]), p = Z.posBy('s46', r[0]); s += `<text class="airn" x="${f1(x)}" y="${f1(y)}" text-anchor="middle" font-size="22">${p[2]}</text><text class="dt" x="${f1(x)}" y="${f1(y + 19)}" text-anchor="middle" font-size="14">${esc(p[1])}</text>`; }
    return s + Z.north(m) + Z.scale(m, 5);
  }

  /* ================================================================ S46 */
  const s46spec = { geo: 'sound', c: [47.50, -122.30], rot: 15.5, nmW: 78, nmH: 78, maxH: 720 };
  Z.pages.s46 = {
    title: 'S46', flow: 'sea', build(host, sub) {
      const f = Z.flow.sea, st = { v: Z.s46views.some(v => v[0] === sub[0]) ? sub[0] : 'sea' };
      const fn = Z.fnColor.s46;
      host.innerHTML = Z.banner('s46-c17.jpg', 'S46', 'Seattle TRACON', '50% 66%') + Z.wxRow(['KSEA', 'KBFI']) +
        Z.sec('slots', `Who feeds what, ${Z.flowName('sea').toLowerCase()}`, `${Z.tabs('v', Z.s46views, st.v, 'Traffic')}<div class="split"><div class="mapcol"></div><aside class="side"></aside></div>`, 274) +
        Z.sec('pos', 'Positions', `<ul class="posl">${Z.positions.s46.map(p => { const c = Z.cover.s46[p[4]]; return `<li data-cs="${p[0]}" data-fq="${p[2]}" class="${fn[p[4]]}"><b class="big">${p[4]}</b><div><h3>${esc(p[1])}</h3><p class="fq">${p[2]}</p><p>${esc(p[3])}</p><p class="cl">${c ? `Closed? ${c} has it` : 'Closed? Center has it'}</p><span class="on" hidden></span></div></li>`; }).join('')}</ul><p class="more"><a href="#airspace-s46">See the airspace at any altitude</a></p>`, 274) +
        Z.sec('ql', 'Quick looks to turn on', `<p class="lede">You need these up before you work traffic through someone else's airspace. For each one: ${Z.keys(['F7', { t: 'Q1F' }, 'enter'])}</p><table class="ql"><thead><tr><td>You are</td>${['W', 'E', 'F', 'D', 'Y', 'A'].map(x => `<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${Object.entries(Z.s46ql).map(([k, l]) => `<tr><th scope="row">${k}</th>${['W', 'E', 'F', 'D', 'Y', 'A'].map(x => `<td>${l.includes(x) ? '<span class="yes">Yes</span>' : ''}</td>`).join('')}</tr>`).join('')}</tbody></table>`, 274) +
        `<div class="cols">` + Z.sec('final', `On final, ${Z.flowName('sea').toLowerCase()}`, `<ul class="kv">${Z.s46final.filter(r => !r[2] || r[2] === f).map(r => `<li><b>${esc(r[0])}</b><span>${esc(r[1])}</span></li>`).join('')}</ul>`, 274) +
        Z.sec('noise', `Jet noise, ${Z.flowName('sea').toLowerCase()}`, `<ul class="kv">${Z.seaNoise[f].map(r => `<li><b>${esc(r[0])}</b><span>${r[1] ? Z.alt(r[1]) : ''}${r[2] ? ' and ' + r[2] : ''}</span></li>`).join('')}</ul>`, 274) + `</div>` +
        Z.sec('flash', 'North end flash through', `<ol class="steps"><li><b>A</b> hands off to <b>D</b> and vectors over the north end of SEA.</li><li><b>A</b> puts it on F and Y: ${Z.keys([{ t: '**1F' }, 'slew'])} ${Z.keys([{ t: '**1Y' }, 'slew'])}</li><li><b>D</b> accepts, then hands off to <b>W</b> or <b>K</b>.</li><li>Before the SEA 341 radial, <b>A</b> waits for W or K to accept. Then the frequency change goes to Y or K.</li></ol><p class="lede">South flow only.</p>`, 274) +
        `<p class="more"><a href="#handoffs-s46">Handoffs with Center</a> <a href="#commands-pads">Scratchpads</a> <a href="#commands-release">Release lists</a></p>`;
      const ss = $('#slots', host); let map;
      const paint = () => {
        const tr = st.v === 'sea' ? Z.s46slots[f].map(t => ({ n: t.n, alt: ['=' + t.alt], p: t.p, at: t.at, x: 'From ' + t.from })) : (Z.s46pos[st.v][f] || []);
        const mc = $('.mapcol', ss); mc.innerHTML = '';
        map = Z.trackMap(mc, s46spec, tr, { label: 'S46 traffic', d: /dep/.test(st.v) ? 'dep' : 'arr', fields: Z.mapFields.s46, nm: 10, under: st.v === 'sea' ? m => finals(m, f) : null });
        $('.side', ss).innerHTML = trackKey(tr) + (st.v === 'dep' ? `<p class="note">${Z.s46tcmDep[f]}</p>` : st.v === 'sea' ? '<p class="note">W and E feed Final at these altitudes, and pick the outboard runway.</p>' : '');
        Z.setTabs(ss, 'v', st.v);
      };
      ss.addEventListener('click', e => { const v = e.target.closest('[data-v]'); if (v) { st.v = v.dataset.v; paint(); Z.quietHash('s46-' + st.v); } });
      paint();
      if (sub[0]) return false;
    }
  };
  function finals(m, f) { // SEA finals drawn from the runways
    let s = ''; const A = Z.runways.KSEA;
    for (const r of A.r) { if (r[0] === '16C') continue; const e = f === 'S' ? [r[1], r[2]] : [r[4], r[5]], a = m.xy(e[0], e[1]), z = m.xy(e[0] + (f === 'S' ? 0.36 : -0.33), e[1]); s += `<path class="final" d="M${a.map(f1).join(' ')}L${z.map(f1).join(' ')}"/>`; }
    return s;
  }

  /* ================================================================ PDX */
  /* miles from PDX, x along the 100 course and y to its left (magnetic) */
  const localPt = (m, x, y) => { const p = Z.dest(45.589, -122.598, Math.atan2(x, y) / R + 10 + 15, Math.hypot(x, y)); return m.xy(p[0], p[1]); };
  Z.pages.pdx = {
    title: 'PDX', flow: 'pdx', build(host) {
      const f = Z.flow.pdx, d = Z.pdx[f], rh = d.river;
      host.innerHTML = low('pdx-aerial.jpg', 'PDX', 'Delivery, ground and both towers', '50% 45%') +
        above('KPDX', '<p class="note">Taxiway and ramp names are from TJ\'s PDX map.</p>', [294, 306]) +
        Z.wxSec('KPDX', 'D-ATIS and weather') +
        Z.gateSec('KPDX', `<ul class="plain sp2"><li><b>Not on the map:</b> B1. It is in use, but no source shows where it is.</li><li><b>C3</b> is placed from the jet bridge after C5 in the photo.</li></ul>
          <p class="note">Sizes are not from the Port of Portland. They come from <a href="https://ifatc.org/airport/KPDX/#gates">a flight simulator's stand data</a>, raised where a bigger aircraft was on the <a href="https://destigate.com/PDX">December 22, 2026 departure board</a>. For E5 to E13 and all of B the only evidence is what was parked there. Airlines are from departure boards and published concourse lists, and they change. Gate positions © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>. The photo is older than Concourse B, so the building is drawn on.</p>`, null) +
        Z.sec('init', `Initial heading and altitude, ${Z.flowName('pdx')}`, `<div class="split"><div class="figcol"></div><aside class="side"><ul class="tkey">${d.init.map(i => `<li><b>${esc(i[0])}</b><span>${Z.alt('=' + i[1])}</span><p>${i[2] == null ? 'On the SID' : 'Heading ' + Z.pad3(i[2])}</p></li>`).join('')}</ul><p class="note">Big props means over 12,500 pounds, but not King Airs. VFR jets and big props: same headings, 6,000 or lower. VFR small props: 3,500 or lower, out through the VFR gate. Anything else: call P80 for a release.</p></aside></div>`, 296) +
        Z.sec('turns', 'Who may use which headings', `<ul class="cards3 by2">${[2, 1].map(n => wedgeCard('Tower ' + n + ', ' + d.lc[n][0], n === 2 ? 'PDX_O_TWR 123.775' : 'PDX_W_TWR 118.700', d.lc[n][1], d.lc[n][2], '', rh, 'blue')).join('')}${wedgeCard('Go-around', esc(d.ga[2]) + '. If they cannot take a heading: river heading ' + Z.pad3(rh) + ', 3,000, and tell P80.', d.ga[0], d.ga[1], '', rh, 'orange')}${wedgeCard('VFR departures', 'Leave between these headings. Arrivals come in on the other side.', d.vfr[0], d.vfr[1], '', rh, 'green')}</ul>`, [294, 296]) +
        Z.sec('freq', 'Positions', Z.freqs(Z.positions.pdx), 294) +
        Z.sec('ints', 'Feet left from each intersection', '<div class="dist"></div><p class="lede">To the far end, as listed in the SOP.<span class="wide"> On the bars, 8.8 means 8,800 feet.</span></p>', 294) +
        Z.sec('say', 'How to clear the RNAV SIDs', `<table class="tb"><thead><tr><th scope="col">SID</th><th scope="col">28 flow</th><th scope="col">10 flow</th></tr></thead><tbody>${Z.pdxSay.map(r => `<tr><th scope="row">${r[0]}</th>${[r[1], r[2]].map((x, i) => `<td class="${(f === 'W') === !i ? 'now' : ''}">${x ? 'Climb via, except maintain 7,000' : 'Maintain 7,000'}</td>`).join('')}</tr>`).join('')}</tbody></table><p class="src">From TJ's old IDS, not a ZSE document. Check it against the current charts.</p>`) +
        Z.sec('vuo', 'Pearson and Troutdale', `<ul class="kv"><li><b>Pearson IFR departures</b><span>${esc(Z.airports.KVUO.rel)}. ${Z.alt('=040')} via BTG</span></li><li><b>Pearson VFR</b><span>Remain outside Charlie. The Class C goes from the surface to 3,000 there</span></li><li><b>Troutdale IFR departures</b><span>In 10 flow, P80 checks with Tower 1 first</span></li></ul>`, [294, 296]);
      Z.fig($('.figcol', host), w => {
        const S = Math.min(w, 720), H = Math.min(S * 1.02, 540), small = S < 470, cx = S * (f === 'W' ? 0.6 : 0.4), cy = H / 2; let b = '';
        const rs = small ? 176 : 280;
        b += `<g transform="translate(${f1(cx - rs / 2)} ${f1(cy - rs / 2)})">${Z.rwy('KPDX', { w: rs, h: rs, rot: 15, bare: 1, use: {}, px: small ? 13 : 15, thick: 8, pad: small ? 26 : 40, gap: small ? 18 : 26 })}</g>`;
        const L = d.init.filter(i => i[2] != null), seen = {}, items = [], blocks = [{ x: cx - rs / 2 + 10, y: cy - rs * 0.33, w: rs - 20, h: rs * 0.66, c: 200, k: 1 }];
        for (const i of L) { (seen[i[2]] = seen[i[2]] || { h: i[2], t: [], alt: [] }); seen[i[2]].t.push(i[0]); if (!seen[i[2]].alt.includes(i[1])) seen[i[2]].alt.push(i[1]); }
        for (const k in seen) {
          const e = seen[k], a = Z.polar(cx, cy, rs * 0.53, e.h), z = Z.polar(cx, cy, H / 2 - (small ? 14 : 22), e.h);
          const lines = e.t.map(t => t.replace('Jets, PTLD SID', 'Jets on PTLD').replace('Small props going ', 'Props going ')), ch = e.alt.map(x => Z.altChip('=' + x, 15));
          b += `<g class="gate dep"><path class="case" d="M${a.map(f1).join(' ')}L${z.map(f1).join(' ')}"/><path class="ln" d="M${a.map(f1).join(' ')}L${z.map(f1).join(' ')}"/><path class="hd" d="${Z.head(a, z, 13)}"/></g>`;
          blocks.push(...Z.alongBlocks([a, z], 60, 10));
          items.push({ e, lines, ch, ax: (a[0] + z[0]) / 2, ay: (a[1] + z[1]) / 2, dir: (e.h > 180 ? Math.PI : 0) + (e.h < 90 || e.h > 270 ? -0.5 : 0.5) * (e.h > 180 ? -1 : 1), r0: 12, w: Math.max(...lines.map(t => Z.tw(t, 14)), 78 + ch[0].w), h: lines.length * 17 + 30 });
        }
        Z.place(items, S, H, blocks);
        for (const it of items) { b += Z.leader(it) + `<text class="gn" x="${f1(it.x)}" y="${f1(it.y + 17)}" font-size="19">${Z.pad3(it.e.h)}°</text>` + it.ch[0].svg(it.x + 58, it.y) + it.lines.map((t, i) => `<text class="dt" x="${f1(it.x)}" y="${f1(it.y + 37 + i * 17)}" font-size="14">${esc(t)}</text>`).join(''); }
        b += `<g class="north" transform="translate(${S - 26} 34)"><path d="M0 -16L6 6L0 2L-6 6Z"/><text y="22" text-anchor="middle" font-size="13">Mag</text></g>`;
        return Z.svg(S, H, b, 'Initial headings and altitudes from PDX, ' + Z.flowName('pdx'), 'pdxi');
      });
      Z.fig($('.dist', host), w => Z.distances(Z.pdxDist, Math.min(w, 900)));
      aboveGo(host, 'KPDX', Z.pdxTaxi); Z.wxSecGo(host); Z.gateGo(host, 'KPDX');
    }
  };

  /* ================================================================ P80 */
  Z.pages.p80 = {
    title: 'P80', flow: 'pdx', build(host) {
      const f = Z.flow.pdx, v = Z.p80vec[f], fn = Z.fnColor.p80, e = f === 'E' ? -1 : 1; // finals: west of PDX on the 10s, east on the 28s
      host.innerHTML = Z.banner('p80-hood.jpg', 'P80', 'Portland TRACON', '50% 60%') + Z.wxRow(['KPDX', 'KHIO']) +
        Z.sec('vec', `Vectors to final, ${Z.flowName('pdx')}`, `<div class="split"><div class="mapcol"></div><aside class="side"><h3>Altitude into Final</h3><ul class="tkey">${v.feed.map(x => `<li><b>${esc(x[0])}</b><span>${Z.alt('=' + x[1])}</span></li>`).join('')}</ul><p class="note">Descending is fine for HHOOD and KRATR arrivals with RHO or RKR in the second pad, and TMBRS arrivals with RTM. Put any other heading in the second pad.</p></aside></div>`, 295) +
        Z.sec('pos', 'Positions', `<ul class="posl">${Z.positions.p80.map(p => { const c = Z.cover.p80[p[4]]; return `<li data-cs="${p[0]}" data-fq="${p[2]}" class="${fn[p[4]]}"><b class="big">${p[4]}</b><div><h3>${esc(p[1])}</h3><p class="fq">${p[2]}</p><p>${esc(p[3])}</p><p class="cl">${c ? `Closed? ${c} has it` : 'Closed? Center has it'}</p><span class="on" hidden></span></div></li>`; }).join('')}</ul><p class="more"><a href="#airspace-p80">See the airspace at any altitude</a></p>`, 295) +
        Z.sec('acp', 'Already coordinated', `<ul class="plain"><li><b>Final</b> may descend arrivals in Newberg's airspace.</li><li><b>Hood</b> may use North's airspace for southbound PDX departures.</li><li><b>Newberg</b> may turn 28 departures left in Hood's airspace, below 6,000.</li><li>After the handoff: descent and 45 degree turns in the airspace they are leaving. Inside Final's airspace, any altitude and any turn.</li><li>2.5 miles is approved on all four PDX finals.</li></ul>`, 295) +
        Z.sec('out', 'Tower handoffs', `<ul class="kv"><li><b>Arrivals to PDX tower</b><span>Before the PDX airspace boundary, no earlier than 10 flying miles</span></li><li><b>Runway change inside 10 miles</b><span>Tell the tower</span></li><li><b>TTD visuals</b><span>Final keeps them clear: TOLOC or ADDUM ${Z.alt('+020')}, JALAG ${Z.alt('+011')}</span></li><li><b>PDX releases to P80</b><span>Turns away from the river: small props leaving 2,000, VFR and on-top</span></li></ul>`, [295, 296]) +
        `<p class="more"><a href="#handoffs-p80">Handoffs with Center</a> <a href="#commands-pads">Contractions</a> <a href="#pdx">PDX tower</a></p>`;
      Z.map($('.mapcol', host), {
        geo: 'columbia', c: Z.dest(45.589, -122.598, 105, 7 * e), rot: 15, nmW: 58, nmH: 40, minH: 380, label: 'Vector headings to the PDX finals', draw: m => {
          const L = (x, y) => localPt(m, x * e, y), out = []; let s = '';
          const [ax, ay] = [L(2, 0), L(25, 0)]; // finals
          for (const off of [0.55, -0.55]) { const a = L(2.2, off), b = L(24, off); s += `<path class="final" d="M${a.map(f1).join(' ')}L${b.map(f1).join(' ')}"/>`; }
          const [px, py] = m.xy(45.589, -122.598);
          let under = ''; const all = new Set(['D', 'N', 'V', 'F']);
          for (const b of Z.airAt('p80', 40, all)) if (b.c !== 'none' && m.seen(b.p)) under += `<path class="air lite ${b.c}" d="${m.path(b.p, 1)}"/>`;
          s = under + s + `<g transform="translate(${f1(px - 30)} ${f1(py - 30)})">${Z.rwy('KPDX', { w: 60, h: 60, rot: 15, bare: 1, labels: false, pad: 2, scale: m.s, thick: 4, gap: 7 })}</g>`;
          for (const [n, la, lo, side] of [['PDX', 45.575, -122.60, 's'], ['HIO', 45.540, -122.950, 's'], ['TTD', 45.549, -122.401, 's'], ['VUO', 45.6205, -122.656, 'n']]) { const d = Z.dot(m, la, lo, n, side); s += d.svg; out.push(d.box); }
          const seg = (h, x, y, len) => { const a = L(x, y), k = len * m.s, b = [a[0] + Math.sin(h * R) * k, a[1] - Math.cos(h * R) * k]; return [a, b]; };
          const PI = Math.PI, T = [[v.dw.N, -4, f === 'E' ? 6.5 : 7.5, 13, 'North downwind', -PI / 2], [v.dw.S, -4, -6.5, 13, 'South downwind', PI / 2], [v.base.N, 15.5, 8, 5.2, 'North base', e > 0 ? PI : 0], [v.base.S, 15.5, -8, 5.2, 'South base', e > 0 ? 0 : PI]];
          if (v.str.N) T.push([v.str.N, 30, f === 'E' ? 9.5 : 12.5, 8, 'Straight in, north', -PI / 2]);
          if (v.str.S) T.push([v.str.S, 30, -4.5, 8, 'Straight in, south', PI / 2]);
          const items = T.map(t => { const [a, b] = seg(t[0], t[1], t[2], t[3]); out.push(...Z.alongBlocks([a, b], 60, 10)); const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; return { t, a, b, ax: mid[0], ay: mid[1], dir: t[5], r0: 9, w: Math.max(Z.tw(t[4], 14), 52), h: 36 }; });
          out.push({ x: Math.min(ax[0], ay[0]), y: Math.min(ax[1], ay[1]) - 10, w: Math.abs(ax[0] - ay[0]), h: Math.abs(ax[1] - ay[1]) + 20, c: 40, k: 0.2 }, { x: m.w - 48, y: 8, w: 44, h: 54, c: 120, k: 1 });
          Z.place(items, m.w, m.h, out);
          for (const [k, x, y] of m.w < 520 ? [] : [['N', 6, 15], ['V', 8, -13], ['D', f === 'E' ? 30 : 33, -9]]) { const q = L(x, y); if (q[0] > 20 && q[0] < m.w - 20 && q[1] > 30 && q[1] < m.h - 12) s += `<text class="airl" x="${f1(q[0])}" y="${f1(q[1])}" text-anchor="middle" font-size="30">${k}</text>`; }
          for (const it of items) s += `<g class="gate arr"><path class="case" d="M${it.a.map(f1).join(' ')}L${it.b.map(f1).join(' ')}"/><path class="ln" d="M${it.a.map(f1).join(' ')}L${it.b.map(f1).join(' ')}"/><path class="hd" d="${Z.head(it.a, it.b, 12)}"/>${Z.leader(it)}<text class="gn" x="${f1(it.x)}" y="${f1(it.y + 16)}" font-size="19">${Z.pad3(it.t[0])}°</text><text class="dt" x="${f1(it.x)}" y="${f1(it.y + 33)}" font-size="14">${it.t[4]}</text></g>`;
          return s + Z.north(m) + Z.scale(m, 5);
        }
      });
    }
  };

  /* ================================================================ Center */
  Z.pages.center = {
    title: 'Center', build(host) {
      const by = a => Z.center.filter(s => s.area === a);
      host.innerHTML = Z.banner('center-cascades.jpg', 'Seattle Center', 'Sectors, who covers what, and the habits that keep it tidy', '50% 40%') + Z.wxRow(['KSEA', 'KPDX', 'KBFI', 'KGEG']) +
        Z.sec('map', 'Sectors', '<div class="av"></div>', 206) +
        Z.sec('list', 'Frequencies and main traffic', `<div class="areas">${Object.keys(Z.areas).map(a => `<div class="${Z.fnColor.ctr[a]}"><h3><span class="sw ${Z.fnColor.ctr[a]}"></span>Area ${a}, ${Z.areas[a]}</h3><ul class="secs">${by(a).map(s => `<li data-fq="${Z.sectors[s.id][0]}"><b>S${s.id}</b><b class="fq">${Z.sectors[s.id][0]}</b><span>${esc(Z.sectors[s.id][1])}</span><span class="on" hidden></span></li>`).join('')}</ul></div>`).join('')}</div>`, 206) +
        Z.sec('habits', 'Between sectors', `<div class="updn"><div>${Z.svg(150, 110, `<path class="dm" d="M10 56h130"/><g class="gate dep"><path class="ln" d="M20 96L92 34"/><path class="hd" d="${Z.head([20, 96], [92, 34], 13)}"/></g><text class="gn" x="96" y="26" font-size="16">FL230</text><text class="dt" x="14" y="50" font-size="13">High</text><text class="dt" x="104" y="74" font-size="13">Low</text>`, 'Climbing aircraft get FL230 before the high sector')}<p>Climbing into the highs: assign FL230.</p></div><div>${Z.svg(150, 110, `<path class="dm" d="M10 56h130"/><g class="gate arr"><path class="ln" d="M20 14L92 78"/><path class="hd" d="${Z.head([20, 14], [92, 78], 13)}"/></g><text class="gn" x="96" y="98" font-size="16">FL240</text><text class="dt" x="104" y="50" font-size="13">High</text><text class="dt" x="14" y="74" font-size="13">Low</text>`, 'Descending aircraft get FL240 before the low sector')}<p>Descending into the lows: assign FL240.</p></div></div><ul class="kv">${Z.centerRules.filter(r => !/^Going/.test(r[0])).map(r => `<li><b>${esc(r[0])}</b><span>${esc(r[1])}</span></li>`).join('')}</ul>`, 206) +
        Z.sec('mit', 'Miles in trail', `<ul class="mit">${Z.mit.map(x => `<li><b>S${x.from}</b><span class="gap"><i></i>${x.mi} miles<i></i></span><b>S${x.to}</b><p>${esc(x.what)}</p></li>`).join('')}</ul>`, 206) +
        `<div class="cols">` + Z.sec('pre', 'Handoff prefixes', `<ul class="pads tight">${Z.prefixes.map(p => `<li><b class="pad">${p[0]}</b><span>${esc(p[1])}</span></li>`).join('')}</ul><p class="lede">Letter, then the position. S46 West is ${Z.keys([{ t: 'S1W 471' }, 'enter'])}</p>`, 206) +
        Z.sec('hot', 'Hotlines in AFV', `<ul class="kv">${Z.hotlines.map(h => `<li><b>${esc(h[0])}</b><span>${h[2]} <small>${esc(h[1])}</small></span></li>`).join('')}</ul>`, 206) + `</div>` +
        `<p class="more"><a href="#handoffs-s46">Handoffs</a> <a href="#commands-eram">ERAM commands</a> <a href="#handoffs-zvr">Vancouver</a> <a href="#handoffs-zoa">Oakland</a> <a href="#handoffs-zlc">Salt Lake</a></p>`;
      Z.airView($('.av', host), { fac: 'ctr' });
    }
  };

  /* ================================================================ BFI */
  Z.pages.bfi = {
    title: 'BFI', flow: 'sea', build(host) {
      const f = Z.flow.sea, L = Z.bfiRoutes[f], A = Z.airports.KBFI;
      host.innerHTML = low('bfi-dawn.jpg', 'Boeing Field', 'Two towers, a busy VFR ring, and SEA right next door', '50% 40%') +
        above('KBFI', `<ul class="plain sp2"><li>If 14R/32L is closed, heavier aircraft can use 14L/32R at the pilot's discretion. A2, A4 and A7 may always cross it.</li><li>A tail of 45 feet or more needs coordination with the tower at A9.</li><li>B9 is exit only, eastbound to westbound. Z only leads to the prior permission pavement.</li><li>No IFR on 14L or 32R, unless on the KENT or NEEDLE SID.</li><li>2200 to 0700: nothing east of 14L/32R, and no jet run-ups on B from B1 to B3.</li></ul><p class="note">Weights are maximum takeoff weights, so a light aircraft may fit where this shows red. Taxiway and building names are from TJ's old IDS.</p>`, 298) +
        Z.wxSec('KBFI', 'Weather') +
        Z.sec('vfr', `VFR routes, ${Z.flowName('sea').toLowerCase()}`, `<div class="split"><div class="mapcol"></div><aside class="side"><h3>Arrivals</h3><ul class="tkey">${L.filter(r => r.d === 'arr').map(r => `<li><b>${r.n}</b><span class="fq">${r.call}</span><p>Call over ${esc(r.at)}. ${esc(r.end)}.${r.alt ? ' ' + altWords(r.alt) : ''}</p></li>`).join('')}</ul><h3>Departures</h3><ul class="tkey">${L.filter(r => r.d === 'dep').map(r => `<li><b>${r.n}</b><span></span><p>${esc(r.end)}.${r.alt ? ' ' + altWords(r.alt) : ''}</p></li>`).join('')}</ul></aside></div><p class="lede">In force since 05/14/26. Routes are drawn by eye from the TAC overlay, so use the ZSE document for exact tracks.</p>`, 330) +
        Z.sec('ifr', 'IFR card', `<ul class="cards3"><li><div>${Z.rwy('KBFI', { w: 138, h: 138, px: 13, pad: 34, use: f === 'S' ? { '14R': 'arr', '14L': '' } : { '32L': 'arr' }, arrow: 14, thick: 6, gap: 30 })}</div><div><h3>Initial altitude</h3><p class="big">${Z.alt('=' + (f === 'S' ? '020' : '021'))}</p><p>${esc(A.exp)}. SIDs: ${f === 'S' ? 'NRVNA with RNAV, KENT without' : 'CBAIN with RNAV, NEEDLE without'}.</p></div></li><li><div class="clock"><b>4</b><span>minutes</span></div><div><h3>Release window</h3><p>Every IFR departure is released by voice. Off within 4 minutes, and 2 more for each extra aircraft. Three aircraft get 8.</p></div></li><li><div class="clock"><b>${f === 'S' ? '2,000' : '2,100'}</b><span>feet</span></div><div><h3>Missed approach</h3><p>Visual: runway heading. Instrument: as published${f === 'N' ? ', but 2,100' : ''}.</p></div></li></ul>`, [304]) +
        Z.sec('visual', 'Keeping BFI and SEA apart', '<div class="vis"></div>', 302) +
        Z.sec('ints', 'Feet left from each intersection', '<div class="dist"></div><p class="lede">To the far end, as listed in the SOP.<span class="wide"> On the bars, 8.8 means 8,800 feet.</span></p>', 298) +
        Z.sec('freq', 'Positions', Z.freqs(Z.positions.bfi) + `<p class="lede">Quick looks to turn on: ${esc(A.ql)}. ${Z.keys(['F7', { t: 'Q1Y' }, 'enter'])}</p>`, [298, 304]) +
        Z.sec('rnt', 'Renton next door', `<ul class="kv"><li><b>The shelf</b><span>BFI gives RNT the surface to 800 when the ceiling is above 1,000 and visibility is more than 3 miles</span></li><li><b>To RNT off 14</b><span>Straight out, then contact Renton</span></li><li><b>To RNT off 32</b><span>To Seward Park. Contact Renton within half a mile of the west shore of Lake Washington</span></li><li><b>From RNT</b><span>Straight out. Contact Boeing before turning toward the field</span></li></ul>`, 303) +
        between() + `<p class="more"><a href="#s46-bfi">How S46 brings in BFI arrivals</a> <a href="#sea-vfrx">VFR across SEA</a> <a href="#fields-krnt">Renton</a></p>`;
      Z.visualView($('.vis', host)); aboveGo(host, 'KBFI', Z.bfiTaxi); Z.wxSecGo(host); Z.fig($('.dist', host), w => Z.distances(Z.bfiDist, Math.min(w, 1100)));
      Z.map($('.mapcol', host), {
        geo: 'sound', c: [47.530, -122.262], rot: 0, nmW: 25, nmH: 22, minH: 420, label: 'Boeing Field VFR routes', noBorder: 1, draw: m => {
          let s = ''; const bl = [{ x: m.w - 48, y: 8, w: 44, h: 54, c: 120, k: 1 }], items = [];
          const [bx, by] = m.xy(47.530, -122.3015);
          for (const id of ['KBFI', 'KRNT', 'KSEA']) for (const r of Z.runways[id].r) { const a = m.xy(r[1], r[2]), b = m.xy(r[4], r[5]); s += `<path class="rwy" stroke-width="${Math.max(3, r[7] / 6076 * m.s)}" d="M${a.map(f1).join(' ')}L${b.map(f1).join(' ')}"/>`; }
          for (const [n, la, lo, dir] of [['BFI', 47.530, -122.3015, 2.6], ['RNT', 47.493, -122.216, 0], ['SEA', 47.449, -122.311, Math.PI]]) { const [x, y] = m.xy(la, lo); items.push({ k: 'f', n, ax: x, ay: y, dir, r0: 12, w: Z.tw(n, 14, true), h: 16 }); }
          bl.push({ x: bx - 16, y: by - 20, w: 32, h: 40, c: 100, k: 0.5 });
          const rts = L.map(r => { const p = m.pts(r.p); bl.push(...Z.alongBlocks(p, 44, 12)); return { r, p }; });
          for (const [n, la, lo] of Z.bfiMarks) { const [x, y] = m.xy(la, lo); if (x < 8 || y < 8 || x > m.w - 8 || y > m.h - 8) continue; s += `<circle class="mk" cx="${f1(x)}" cy="${f1(y)}" r="2.500"/>`; items.push({ k: 'm', n, ax: x, ay: y, dir: x > m.w / 2 ? 0 : Math.PI, r0: 5, w: Z.tw(n, 13), h: 15 }); }
          for (const { r, p } of rts) { const e = r.d === 'arr' ? p[0] : p[p.length - 1], o2 = r.d === 'arr' ? p[1] : p[p.length - 2]; const al = (r.alt || '').match(/^[-+=]\d{3}/), ch = al && Z.altChip(al[0], 13), nw = Z.tw(r.n, 15, true); items.push({ k: 'r', r, ch, nw, ax: e[0], ay: e[1], dir: Math.atan2(e[1] - o2[1], e[0] - o2[0]), r0: 12, w: Math.max(nw + (ch ? ch.w + 9 : 0), r.call ? Z.tw(r.call, 14, true) : 0), h: r.call ? 36 : 20 }); }
          items.sort((a, b) => 'frm'.indexOf(a.k) - 'frm'.indexOf(b.k));
          Z.place(items, m.w, m.h, bl);
          for (const { r, p } of rts) { const d = Z.curve(p), n = p.length; s += `<g class="gate ${r.d}"><path class="case" d="${d}"/><path class="ln" d="${d}"/><path class="hd" d="${Z.head(p[n - 2], p[n - 1], 11)}"/></g>`; }
          for (const it of items) s += it.k === 'f' ? `<text class="facn" x="${f1(it.x)}" y="${f1(it.y + 13)}" font-size="14">${it.n}</text>` : it.k === 'm' ? Z.leader(it) + `<text class="mkt" x="${f1(it.x)}" y="${f1(it.y + 12)}" font-size="13">${esc(it.n)}</text>` : `<g class="gate ${it.r.d}">${Z.leader(it)}<text class="gn" x="${f1(it.x)}" y="${f1(it.y + 14)}" font-size="15">${esc(it.r.n)}</text>${it.ch ? it.ch.svg(it.x + it.nw + 9, it.y - 1) : ''}${it.r.call ? `<text class="chip" x="${f1(it.x)}" y="${f1(it.y + 31)}" font-size="14">${it.r.call}</text>` : ''}</g>`;
          return s + Z.north(m) + Z.scale(m, 2);
        }
      });
    }
  };
  const altWords = s => s.split(/, (?=[-+=])/).map(x => x.replace(/([-+=])(\d{3})/g, (_, k, n) => ({ '-': 'at or below ', '+': 'at or above ', '=': 'at ' }[k] + Z.altNum(n)))).join(', ').replace(/^a/, 'A') + '.';

  /* ================================================================ GEG */
  Z.pages.geg = {
    title: 'GEG', build(host) {
      const ga = [['03', 30, 30], ['08', 80, 130], ['21', 210, 210], ['26', 260, 210]];
      host.innerHTML = low('geg-aerial.jpg', 'Spokane', 'GEG, Fairchild, Felts and the Pasco and Yakima radars', '40% 30%') +
        above('KGEG', '<p class="note">Taxiway letters are from the FAA airport diagram. No size limits were found in the SOP. The intersection the SOP calls D is C3 on the diagram.</p>', 320) +
        Z.wxSec('KGEG', 'Weather') +
        Z.sec('split', 'Who has what', `<div class="split"><div class="mapcol"></div><aside class="side"><h3>The east and west line</h3><ul class="tkey"><li><b>Runway 3 or 8</b><span>030 and 211</span></li><li><b>Runway 21</b><span>032 and 210</span></li><li><b>Runway 26</b><span>030 and 210</span></li></ul><p class="note">Departures get the frequency for the side they are going to. On 08, westbound departures fly heading 030 and get West.</p><p class="note">Pasco and Yakima are open 0600 to 2200. Closed: Spokane has them, then S09.</p></aside></div>`, 320) +
        Z.sec('ga', 'IFR go-arounds, 6,000', `<ul class="cards4">${ga.map(g => `<li><div>${Z.svg(120, 120, (() => { const c = 60, p = Z.polar(c, c, 20, g[1] + 180), q = Z.polar(c, c, 14, g[1]), z = Z.polar(c, c, 50, g[2]); return `<circle class="dm" cx="60" cy="60" r="55"/><path class="rw" d="M${p.map(f1).join(' ')}L${q.map(f1).join(' ')}"/><g class="gate dep"><path class="ln" d="M${q.map(f1).join(' ')}Q${Z.polar(c, c, 34, g[1]).map(f1).join(' ')} ${z.map(f1).join(' ')}"/><path class="hd" d="${Z.head(g[1] === g[2] ? q : Z.polar(c, c, 34, g[1]), z, 11)}"/></g>`; })(), 'Runway ' + g[0] + ' go-around heading ' + g[2])}</div><h3>Runway ${g[0]}</h3><p class="fq">${Z.pad3(g[2])}°</p><p>${g[0] === '08' ? 'Right turn' : g[0] === '26' ? 'Left turn' : 'Runway heading'}</p></li>`).join('')}</ul><p class="lede">VFR: stay in the pattern, or tell the radar side and assign heading 130, maintain VFR.</p>`, 320) +
        Z.sec('freq', 'Positions', Z.freqs(Z.positions.geg), 320) +
        Z.sec('ints', 'Feet left from each intersection', '<div class="dist"></div><p class="lede">To the far end, as listed in the SOP.<span class="wide"> On the bars, 8.8 means 8,800 feet.</span></p>', 320) +
        `<div class="cols">` + Z.sec('sats', 'Between the radars', `<ul class="kv"><li><b>Pasco to Yakima, westbound</b><span>${Z.alt('=060')}</span></li><li><b>Yakima to Pasco, eastbound</b><span>${Z.alt('=070')}</span></li><li><b>Released both ways</b><span>Descent and 30 degree turns</span></li><li><b>Pasco and Yakima open</b><span>0600 to 2200 local</span></li></ul>`, 320) +
        Z.sec('comm', 'Switch to the tower by', `<ul class="kv"><li><b>GEG and SKA</b><span>6 flying miles</span></li><li><b>SFF, PSC, PDT, ALW, YKM</b><span>7 flying miles</span></li><li><b>Opposite direction cutoff</b><span>7 miles for jets and turboprops, 5 for others</span></li></ul>`, 320) + `</div>` +
        `<p class="more"><a href="#handoffs-geg">Handoffs with Center</a> <a href="#fields-kpsc">Pasco</a> <a href="#fields-kykm">Yakima</a> <a href="#fields-kcoe">Coeur d'Alene</a> <a href="#fields-ksff">Felts</a></p>`;
      Z.map($('.mapcol', host), {
        geo: 'pnw', c: [46.93, -118.72], rot: 15, nmW: 222, nmH: 198, label: 'Spokane, Pasco, Yakima and Moses Lake approach areas', draw: m => {
          let s = ''; const G = [47.6199, -117.534], T = Z.tracon, low = k => (T[k].b.find(b => b.lo <= 40 && b.hi >= 40) || T[k].b[0]).p;
          const half = (p, a, b, side) => { const o = [], n = p.length / 2, f = (la, lo) => ((b[1] - a[1]) * (la - a[0]) - (b[0] - a[0]) * (lo - a[1])) * side; for (let i = 0; i < n; i++) { const A = [p[2 * i], p[2 * i + 1]], j = (i + 1) % n, B = [p[2 * j], p[2 * j + 1]], u = f(...A), v = f(...B); if (u >= 0) o.push(...A); if (u >= 0 !== v >= 0) { const t = u / (u - v); o.push(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t); } } return o; };
          const n = Z.dest(G[0], G[1], 45, 90), z = Z.dest(G[0], G[1], 226, 90), g = low('GEG');
          const reg = [['blue', half(g, z, n, 1), 'West', '123.750'], ['orange', half(g, z, n, -1), 'East', '133.350'], ['green', low('PSC'), 'Pasco', '128.750'], ['orchid', low('YKM'), 'Yakima', '123.800'], ['none', low('MWH'), 'Moses Lake', '126.400']], put = [];
          for (const r of reg) if (r[1].length) s += `<path class="air ${r[0]}" d="${m.path(r[1], 1)}"/>`;
          for (const r of reg) { const q = Z.heart(m, r[1]); if (!q) continue; const big = m.w < 520 ? 16 : 20, dots = Z.mapFields.geg.map(a => m.xy(a[1], a[2])), tw = Math.max(Z.tw(r[2], big, true), 58); for (const d of [0, -30, 30, -44]) if (dots.every(a => Math.abs(a[0] - q[0]) > tw / 2 + 5 || a[1] < q[1] + d - big || a[1] > q[1] + d + 24)) { q[1] += d; break; } s += `<text class="airn" x="${f1(q[0])}" y="${f1(q[1])}" text-anchor="middle" font-size="${big}">${r[2]}</text><text class="airf" x="${f1(q[0])}" y="${f1(q[1] + 18)}" text-anchor="middle" font-size="14">${r[3]}</text>`; put.push([q[0], q[1] + 4, Math.max(Z.tw(r[2], big, true), 58), 40]); }
          for (const [k, la, lo] of Z.mapFields.geg.concat([['SFF', 47.683, -117.322]])) { const [x, y] = m.xy(la, lo), w = Z.tw(k, 13); s += `<circle class="aptd" cx="${f1(x)}" cy="${f1(y)}" r="3"/>`; for (const [dx, dy] of [[7 + w / 2, 0], [-7 - w / 2, 0], [0, 14], [0, -13], [w / 2 + 5, 12], [w / 2 + 5, -12]]) if (put.every(t => Math.abs(t[0] - x - dx) > (t[2] + w) / 2 + 2 || Math.abs(t[1] - y - dy) > (t[3] + 13) / 2)) { put.push([x + dx, y + dy, w, 13]); s += `<text class="aptn" x="${f1(x + dx)}" y="${f1(y + dy + 4.5)}" text-anchor="middle" font-size="13">${k}</text>`; break; } }
          return s + Z.north(m) + Z.scale(m, 50);
        }
      });
      Z.fig($('.dist', host), w => Z.distances(Z.gegDist, Math.min(w, 900))); aboveGo(host, 'KGEG'); Z.wxSecGo(host);
    }
  };

  /* ================================================================ Fields */
  const initTxt = a => (a.init || []).map(i => `<li><span>${esc(i[0])}</span>${Z.alt((/^[-+=]/.test(i[1]) ? '' : '=') + i[1])}</li>`).join('');
  function fieldDetail(id) {
    const a = Z.airports[id], r = Z.runways[id];
    const row = (k, v) => v ? `<dt>${k}</dt><dd>${v}</dd>` : '';
    const tall = Z.aerials[id][1] > Z.aerials[id][0];
    return `<article class="fd"><h2>${esc(a.n)} <span class="ic">${id}</span></h2><p class="note">${esc(a.hrs)}. ${Z.facNames[a.by]}${a.page ? `. <a href="#${a.page}">Full page</a>` : ''}</p>
      <div class="fdg${tall ? ' tall' : ''}"><div class="ph"></div><div class="fdx">${a.init && a.init.length ? `<ul class="fini"><li class="h">Initial altitude</li>${initTxt(a)}</ul>` : ''}
      <dl>${row('Clearance', esc(a.exp))}${row('Release', esc(a.rel))}${row('Calm wind', esc(a.calm))}${row('Missed approach', esc(a.miss))}${row('Leaves tower', a.out ? 'Within ' + esc(a.out) : '')}${row('Comes to tower', esc(a.inn))}${row('Special VFR', esc(a.svfr))}${row('Quick looks', esc(a.ql))}${row('Runways', r.r.map(x => `${x[0]}/${x[3]} ${x[6].toLocaleString('en-US')} ft`).join(', ') + `. Elevation ${r.e.toLocaleString('en-US')}`)}</dl><div class="wp"></div></div></div>
      <ul class="ff">${Object.entries(a.f).map(([k, v]) => `<li data-fq="${v}"><span>${k}</span><b>${v}</b></li>`).join('')}</ul>
      ${Z.src([].concat(a.docs, usgs))}</article>`;
  }
  Z.pages.fields = {
    title: 'Fields', build(host, sub) {
      const cur = Z.airports[(sub[0] || '').toUpperCase()] ? sub[0].toUpperCase() : null;
      host.innerHTML = Z.slim('Every towered field') + (cur ? `<section class="sec first" id="fcur">${fieldDetail(cur)}</section>` + Z.wxSec(cur, Z.airports[cur].n + ' weather') : '') + Z.airportGroups.map(([n, l]) => `<section class="sec${cur ? '' : ' first'}"><h2>${n}</h2><ul class="fgrid">${l.map(id => { const a = Z.airports[id]; return `<li><a href="#${a.page && a.page !== 'geg' && a.page !== 'bfi' ? a.page : 'fields-' + id.toLowerCase()}" ${id === cur ? 'aria-current="true"' : ''}><span class="fph">${Z.aerialTile(id)}</span><span class="fnm"><b>${id.slice(1)}</b><span>${esc(a.n)}</span><span class="fq">${a.f.TWR || a.f['TWR W'] || a.f['TWR 1'] || a.f.APP || a.f.Advisory || ''}</span></span></a></li>`; }).join('')}</ul></section>`).join('');
      if (cur) { Z.aerial($('.ph', host), cur, { panel: $('.wp', host) }); Z.wxSecGo(host); return false; }
    }
  };

  /* ================================================================ Docs and credits */
  Z.pages.docs = {
    title: 'Docs', build(host) {
      const kinds = [['loa', 'Letters of agreement'], ['sop', 'SOPs'], ['ref', 'Quick references'], ['policy', 'Policies'], ['train', 'Training']];
      host.innerHTML = Z.slim('ZSE documents') + `<section class="sec first"><p class="lede">The numbers on this site come from these. If a document is newer than the date here, trust the document. Dates checked ${Z.docsChecked}. <a href="https://zseartcc.org/documents" target="_blank" rel="noopener">All ZSE documents</a></p></section>` + kinds.map(([k, n]) => `<section class="sec"><h2>${n}</h2><ul class="docs">${Object.entries(Z.docs).filter(d => d[1][1] === k).sort((a, b) => a[1][0].localeCompare(b[1][0])).map(([id, d]) => `<li><a href="${Z.docUrl(id)}" target="_blank" rel="noopener">${esc(d[0])}</a><span>${esc(d[3])}</span><time>${d[2]}</time></li>`).join('')}</ul></section>`).join('');
    }
  };
  Z.pages.credits = {
    title: 'Credits', build(host) {
      host.innerHTML = Z.slim('Photo and data credits') + `<section class="sec first"><h2>Photos</h2><ul class="cr">${Z.credits.map(c => `<li><img src="assets/img/${c.f}" alt="" loading="lazy"><div><a href="${c.u}" target="_blank" rel="noopener">${esc(c.t)}</a><p>${esc(c.a)}, ${c.lu ? `<a href="${c.lu}" target="_blank" rel="noopener">${c.l}</a>` : c.l}${c.c ? '. ' + c.c : ''}. Resized for the web.</p></div></li>`).join('')}</ul></section>
      <section class="sec"><h2>Data and type</h2><ul class="docs">${Z.dataCredits.map(c => `<li><span class="k">${esc(c[0])}</span><span><a href="${c[2]}" target="_blank" rel="noopener">${esc(c[1])}</a>. ${esc(c[3])}.</span></li>`).join('')}</ul></section>
      <section class="sec"><h2>What this is</h2><p class="lede">A personal quick reference for controlling Seattle airspace on VATSIM. It is not the official vZSE site, and nothing here is for real-world flying or air traffic control.</p></section>`;
    }
  };
})();
