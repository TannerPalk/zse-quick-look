/* The Weather page: both ATIS boards, every station on a map, forecasts, Seattle Center's advisories, and what to say. */
(function () {
  'use strict';
  const Z = window.ZSE, $ = Z.$, $$ = Z.$$, esc = Z.esc, f1 = n => (+n).toFixed(1), W = Z.wx, B = Z.wxBits, R = Math.PI / 180;
  const place = {}; for (const id of B.ids) { const x = Z.wxMore.find(q => q[0] === id); place[id] = x ? [x[2], x[3]] : Z.runways[id].c; }
  const bad = { LIFR: 0, IFR: 1, MVFR: 2, VFR: 3 }, stale = r => !r || r.none || !r.at || Z.wxNow() - r.at > 7200000;
  const low = r => r.ceil < 99999 && r.ceil <= 3000 ? String(Math.round(r.ceil / 100)).padStart(3, '0') : r.vis <= 5 ? r.vt + ' SM' : '';

  /* a wind barb: the staff points to where the wind is from. Half barb 5 knots, full barb 10, flag 50 */
  function barb(x, y, r, r0) {
    if (!r.s || r.d == null || r.d === 'VRB') return ''; const a = r.d * R, u = [Math.sin(a), -Math.cos(a)], n = [-u[1], u[0]], P = (d, k) => f1(x + u[0] * d + n[0] * k) + ' ' + f1(y + u[1] * d + n[1] * k); let s = `M${P(r0, 0)}L${P(r0 + 19, 0)}`, v = Math.round(r.s / 5) * 5, d = r0 + 19;
    if (v < 10 && v > 0) d -= 4; for (; v >= 50; v -= 50, d -= 7) s += `M${P(d, 0)}L${P(d - 1, 9)}L${P(d - 6, 0)}`; for (; v >= 10; v -= 10, d -= 4) s += `M${P(d, 0)}L${P(d + 3, 9)}`; if (v >= 5) s += `M${P(d, 0)}L${P(d + 1.500, 5)}`; return `<path class="brb" d="${s}"/>`;
  }
  const maps = {
    all: { spec: { geo: 'pnw', c: [45.42, -120.62], rot: 0, nmW: 430, nmH: 516, maxH: 900, label: 'Weather across Seattle Center' }, not: 'KBFI KRNT KTIW KTCM KPWT KTTD KVUO KHIO KUAO KSFF'.split(' ') },
    sea: { spec: { geo: 'sound', c: [47.44, -122.42], rot: 0, nmW: 92, nmH: 66, minH: 260, maxH: 310, label: 'Weather around Seattle' }, only: 'KSEA KBFI KRNT KTIW KTCM KPWT KPAE KOLM'.split(' ') },
    pdx: { spec: { geo: 'columbia', c: [45.42, -122.7], rot: 0, nmW: 72, nmH: 34, minH: 200, maxH: 196, label: 'Weather around Portland' }, only: 'KPDX KTTD KVUO KHIO KUAO'.split(' ') }
  };
  function draw(m, M, st) {
    const L = B.ids.filter(id => M.only ? M.only.includes(id) : !M.not.includes(id)).map(id => ({ id, r: W.metar[id], p: m.xy(...place[id]) })).filter(x => x.p[0] > 6 && x.p[1] > 6 && x.p[0] < m.w - 6 && x.p[1] < m.h - 6), items = [], bl = []; let s = '';
    if (!M.only && st.cwa) for (const c of st.cwa) if (c.p) { s += `<path class="cwa" d="${m.path(c.p, 1)}"/>`; const q = m.pts(c.p.slice(0, -2)), mx = q.reduce((a, b) => a + b[0], 0) / q.length, my = q.reduce((a, b) => a + b[1], 0) / q.length; let cx = mx, cy = my, bd = -1; for (const v of q.concat([[mx, my]], q.map((v, i) => [(v[0] + q[(i + 1) % q.length][0]) / 2, (v[1] + q[(i + 1) % q.length][1]) / 2]))) for (const t of [0.35, 0.55, 0.7]) { const x = mx + (v[0] - mx) * t, y = my + (v[1] - my) * t, d = Math.min(...L.map(l => Math.hypot((l.p[0] - x) / 2, l.p[1] - y))); if (d > bd && x > 50 && y > 16 && x < m.w - 50 && y < m.h - 10) { bd = d; cx = x; cy = y; } } s += `<text class="cwt" x="${f1(cx)}" y="${f1(cy)}" text-anchor="middle" font-size="15">CWA ${esc(c.n)}</text>`; }
    for (const { id, r, p } of L) { const t = r && !stale(r) ? low(r) : ''; bl.push({ x: p[0] - 9, y: p[1] - 9, w: 18, h: 18, c: 120, k: 1 }); if (r && r.s && r.d !== 'VRB' && r.d != null) for (const d of [16, 26]) bl.push({ x: p[0] + Math.sin(r.d * R) * d - 5, y: p[1] - Math.cos(r.d * R) * d - 5, w: 10, h: 10, c: 50, k: 0.5 }); items.push({ id, t, ax: p[0], ay: p[1], dir: r && typeof r.d === 'number' && r.d < 180 ? Math.PI : 0, r0: 12, w: Math.max(Z.tw(id.slice(1), 14, true), Z.tw(t, 13)), h: t ? 30 : 16 }); }
    Z.place(items, m.w, m.h, bl); let g = '';
    for (const { id, r, p } of L) { const o = stale(r), it = items.find(i => i.id === id); s += o ? '' : barb(p[0], p[1], r, 9); g += `<g class="wst${st.sel === id ? ' on' : ''}" data-st="${id}">${Z.leader(it)}<circle class="hit" cx="${f1(p[0])}" cy="${f1(p[1])}" r="16"/><circle class="wd ${o ? 'OLD' : r.cat}" cx="${f1(p[0])}" cy="${f1(p[1])}" r="8.500"/><text class="wc" x="${f1(p[0])}" y="${f1(p[1] + 4)}" text-anchor="middle" font-size="11">${o ? '' : r.cat[0]}</text><text class="wid" x="${f1(it.x)}" y="${f1(it.y + 13)}" font-size="14">${id.slice(1)}</text>${it.t ? `<text class="wlo" x="${f1(it.x)}" y="${f1(it.y + 27)}" font-size="13">${it.t}</text>` : ''}</g>`; }
    return s + g;
  }
  const page = id => { const a = Z.airports[id]; return a ? (a.page || { KSEA: 'sea', KPDX: 'pdx', KBFI: 'bfi', KGEG: 'geg' }[id] || 'fields-' + id.toLowerCase()) : ''; };
  function station(id) {
    const r = W.metar[id]; if (!r) return `<h3>${esc(Z.wxName(id))} <span class="ic">${id}</span></h3><p class="note">No report from this station.</p>`; const p = page(id);
    return `<h3>${esc(Z.wxName(id))} <span class="ic">${id.slice(1)}</span> ${stale(r) ? '<span class="cat OLD">Old</span>' : B.chip(r)}</h3><div class="stg"><div>${B.sky(r, 170, 170)}</div><dl class="atf"><div><dt>Wind</dt><dd>${B.windT(r)}</dd></div><div><dt>Visibility</dt><dd>${B.visT(r)}</dd></div><div><dt>Ceiling</dt><dd>${B.ceilT(r)}</dd></div><div><dt>Altimeter</dt><dd>${r.alt || 'Not reported'}</dd></div></dl></div>${stale(r) ? `<p class="note">This report is ${Z.wxAgo(r.at)}. Do not use it.</p>` : ''}<p class="raw">${esc(r.raw)}</p>${p ? `<p class="more"><a href="#${p}">${id.slice(1)} page</a></p>` : ''}`;
  }

  /* ---------------------------------------------------------------- advisories */
  const D = { AREA: 'area of', EMBD: 'embedded', TS: 'thunderstorms', TSRA: 'thunderstorms with rain', OCNL: 'occasional', FRQ: 'frequent', SEV: 'severe', MOD: 'moderate', 'MOD-SEV': 'moderate to severe', TURB: 'turbulence', ICE: 'icing', LN: 'line of', ISOL: 'isolated', LLWS: 'low level wind shear', IFR: 'IFR', CIGS: 'ceilings', VIS: 'visibility' };
  const words = t => t.replace(/MOV FROM (\d{3})(\d{2,3})KT/g, (_, a, b) => `moving from ${a} at ${+b} knots`).replace(/\b(\d{3}) TO (\d{3})\b/g, (_, a, b) => `from ${B.num(a * 100)} to ${B.num(b * 100)}`).replace(/RPTD BY (\w+)/g, 'reported by $1').replace(/\bTOPS TO\b/g, 'tops to').split(/(\s|\.)/).map(w => D[w] || (/^[A-Z]{3,}$/.test(w) && !/^FL/.test(w) ? w.toLowerCase() : w)).join('').replace(/(^|\. )(\w)/g, (_, a, b) => a + b.toUpperCase());
  const st8 = { WA: 'Washington', OR: 'Oregon', CA: 'California', ID: 'Idaho', NV: 'Nevada', MT: 'Montana' };
  const split = t => { const m = t.match(/^(.*?)\.?\s*((?:(?:WA|OR|CA|ID|NV|MT|CSTL WTRS)\s*)+)$/); return m ? [m[1], m[2].trim().split(/\s+/).filter(x => st8[x]).map(x => st8[x]).sort((a, b) => (a === 'Washington' ? -1 : b === 'Washington' ? 1 : 0))] : [t, []]; };
  const and = L => L.length < 2 ? L.join('') : L.slice(0, -1).join(', ') + ' and ' + L[L.length - 1];
  const icon = k => Z.svg(44, 44, k === 'Tstm' ? '<path class="ic1" d="M9 24a8 8 0 0 1 3-15 10 10 0 0 1 19 2 7 7 0 0 1 3 13z"/><path class="ic2" d="M23 24l-7 10h6l-3 9 10-13h-6l4-6z"/>' : k === 'Icing' ? '<path class="ic3" d="M22 6v32M8 14l28 16M36 14L8 30M22 12l-5-4M22 12l5-4M22 32l-5 4M22 32l5 4"/>' : k === 'Turbulence' ? '<path class="ic3" d="M4 28h6l5-14 7 20 7-20 5 14h6"/>' : '<path class="ic1" d="M22 6L40 37H4z"/><path class="ic4" d="M22 17v10M22 31v2"/>', '');
  const broadcast = c => { const [t, s] = c ? split(c.t) : ['', []]; const what = c ? words(t.replace(/^AREA |^LN /, '').split('.')[0].replace(/ MOV FROM.*/, '')).toLowerCase() : 'severe thunderstorms'; return `Attention all aircraft. Hazardous weather information, Center Weather Advisory ${c ? c.n : '103'}, for ${what} within ${s.length ? and(s) : 'western Washington and northern Oregon'}, available on request this frequency.`; };

  const quick = [['https://www.weather.gov/zse/PDSUWB?zsedefault', 'Pre-duty weather briefing', 'Seattle Center\'s own weather unit. Radar, satellite and the briefing video'], ['https://aviationweather.gov/gfa/#clouds', 'Clouds, icing and turbulence', 'The Graphical Forecast tool'], ['https://radar.weather.gov/', 'Radar', 'National Weather Service'], ['https://aviationweather.gov/data/sigmet/', 'SIGMETs and AIRMETs', 'Every one in force'], ['https://aviationweather.gov/data/pirep/', 'Pilot reports', 'On a map'], ['https://atis.info/', 'Every other D-ATIS', 'SFO, LAX, DEN and the rest']];

  Z.pages.weather = {
    title: 'Weather', build(host) {
      const st = { sel: 'KSEA', cwa: null, taf: (Z.store.get('tafs', '') || '').split(',').filter(x => Z.wxTaf.includes(x)) }, base = Z.wxTaf.slice(0, 4);
      host.innerHTML = Z.slim('Weather', `<nav class="facs" aria-label="On this page">${[['boards', 'D-ATIS'], ['map', 'Map'], ['fcst', 'Next 24 hours'], ['cwas', 'Advisories'], ['say2', 'What to say'], ['more', 'More']].map(x => `<a href="#weather-${x[0]}">${x[1]}</a>`).join('')}</nav>`) +
        `<section class="sec first" id="boards"><h2>D-ATIS</h2><div class="exo"></div><div class="two2"><div><h3 class="bn"><a href="#sea-atis">Seattle</a></h3><div class="wxb" data-b="KSEA"></div></div><div><h3 class="bn"><a href="#pdx-atis">Portland</a></h3><div class="wxb" data-b="KPDX"></div></div></div></section>` +
        Z.sec('map', 'Every field right now', `${B.catKey}<div class="wmg"><div class="mm" data-m="all"></div><div class="wms"><div class="sts" aria-live="polite"></div><h3>Seattle</h3><div class="mm" data-m="sea"></div><h3>Portland</h3><div class="mm" data-m="pdx"></div></div></div><ul class="wsl2"></ul><p class="src">METARs from VATSIM. The number by a dot is the ceiling in hundreds of feet, or the visibility. The barb points to where the wind is from: short 5 knots, long 10.</p>`) +
        Z.sec('fcst', 'Next 24 hours', `<div class="tfh"></div><div class="spk"><label for="tfadd">Add a field</label><select id="tfadd"></select></div>`) +
        Z.sec('cwas', 'Seattle Center weather advisories', '<div class="cwl"></div>') +
        Z.sec('say2', 'What to say', `<div class="cols2"><div><h3>Hazardous weather broadcast</h3><p class="bcl note"></p><p class="phr bc"></p><p>On every frequency you have, when a SIGMET, Convective SIGMET, urgent PIREP or Center Weather Advisory is within 150 miles of your airspace. Towers and approach: only when it is within 50 miles. Skip it if nobody on your frequency is affected.</p><p class="note">This is the wording from TJ's Weather page. The FAA version ends "available on Flight Service frequencies", and VATSIM has no Flight Service.</p></div>
          <div><h3>Precipitation on the scope</h3><div class="pcp"></div><p class="phr">Area of heavy precipitation between 10 o'clock and 2 o'clock, 15 miles, moving east at 20 knots. Area is 8 miles in diameter.</p><ul class="lvl"><li class="l1"><b>1</b>Light</li><li class="l2"><b>2</b>Moderate</li><li class="l3"><b>3</b><b>4</b>Heavy</li><li class="l5"><b>5</b><b>6</b>Extreme</li></ul><p>Those are the STARS levels. ERAM never shows light, and its highest means heavy to extreme. Say "precipitation", never "turbulence".</p></div></div><p class="src">${B.ext('https://www.faa.gov/air_traffic/publications/atpubs/atc_html/chap2_section_6.html', 'FAA JO 7110.65BB, 2-6-4 and 2-6-6')}</p>`) +
        Z.sec('more', 'Open the full picture', `<ul class="qk">${quick.map(q => `<li><a href="${q[0]}" target="_blank" rel="noopener"><b>${q[1]}</b><span>${q[2]}</span></a></li>`).join('')}</ul>`);
      $$('[data-b]', host).forEach(h => Z.wxBoard(h, h.dataset.b, 1));

      /* maps */
      const M = $$('.mm', host).map(h => { const k = maps[h.dataset.m]; return Z.map(h, Object.assign({ draw: m => draw(m, k, st) }, k.spec)); });
      const list = () => { const L = B.ids.filter(id => W.metar[id]).map(id => [id, W.metar[id]]).sort((a, b) => stale(a[1]) - stale(b[1]) || bad[a[1].cat] - bad[b[1].cat] || a[1].ceil - b[1].ceil || a[1].vis - b[1].vis); $('.wsl2', host).innerHTML = L.map(([id, r]) => `<li><button type="button" data-st="${id}" aria-pressed="${st.sel === id}"><i class="wd ${stale(r) ? 'OLD' : r.cat}"></i><b>${id.slice(1)}</b><span>${stale(r) ? 'old' : low(r) || r.cat}</span></button></li>`).join(''); };
      const paint = () => { M.forEach(m => m.render()); $('.sts', host).innerHTML = station(st.sel); list(); };
      $('#map', host).addEventListener('click', e => { const s = e.target.closest('[data-st]'); if (!s) return; st.sel = s.dataset.st; paint(); });

      /* forecasts */
      const T = Z.wxTafs($('.tfh', host), base.concat(st.taf)), sel = $('#tfadd', host), opts = () => { sel.innerHTML = '<option value="">Pick one</option>' + Z.wxTaf.filter(id => !base.includes(id)).map(id => `<option value="${id}">${st.taf.includes(id) ? 'Remove ' : ''}${id.slice(1)}, ${esc(Z.wxName(id))}</option>`).join(''); };
      opts(); sel.addEventListener('change', () => { const v = sel.value; if (!v) return; st.taf = st.taf.includes(v) ? st.taf.filter(x => x !== v) : st.taf.concat(v); Z.store.set('tafs', st.taf.join(',')); opts(); T.set(base.concat(st.taf)); });

      /* advisories */
      const cw = c => { const [t, s] = split(c.t); return `<li>${icon(c.k)}<div><h3>CWA ${esc(c.n)}${s.length ? ', ' + and(s) : ''}</h3><p>${esc(words(t))}.</p><p class="note">${Z.wxZt(c.a)} to ${Z.wxZt(c.b)}</p></div></li>`; };
      const adv = () => Z.wxCwaGet().then(o => {
        if (!host.isConnected) return; const t = Z.wxNow(), on = o.L.filter(c => c.b > t).sort((a, b) => b.a - a.a), old = o.L.filter(c => c.b <= t).sort((a, b) => b.b - a.b)[0]; st.cwa = on;
        $('.cwl', host).innerHTML = o.bad ? `<p class="note">The advisories did not load. ${B.ext('https://aviationweather.gov/data/cwa/', 'Open them at aviationweather.gov')}</p>` : (on.length ? `<ul class="cwi">${on.map(cw).join('')}</ul>` : '<p class="okc">None in force.</p>') + (old ? `<details class="gtb"><summary>Last one, ended ${new Date(old.b).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })} at ${Z.wxZt(old.b)}</summary><ul class="cwi was">${cw(old)}</ul></details>` : '') + `<p class="src">National Weather Service, Seattle Center Weather Service Unit${W.sample ? '. Example from 22 December 2026' : ''}.</p>`;
        $('.bc', host).textContent = broadcast(on[0]); $('.bcl', host).textContent = on.length ? `Ready to read, for the one in force now:` : 'An example. When an advisory is in force, this fills in for you.'; M[0].render();
      });
      $('.bc', host).textContent = broadcast(null); Z.onWx($('.exo', host), () => { $('.exo', host).innerHTML = B.exNote(); });
      Z.fig($('.pcp', host), w0 => { const w = Math.min(w0, 300), c = w / 2, h = 190, y = 168, P = (r, b) => { const p = Z.polar(c, y, r, b); return p.map(f1).join(' '); }; let s = ''; for (let i = 0; i < 12; i++) { const b = i * 30; if (b > 90 && b < 270) continue; const p = Z.polar(c, y, 128, b); s += `<text class="sl" x="${f1(p[0])}" y="${f1(p[1] + 5)}" text-anchor="middle" font-size="14">${i || 12}</text>`; } s = `<path class="pw" d="M${c} ${y}L${P(112, -60)}A112 112 0 0 1 ${P(112, 60)}Z"/><ellipse class="pc1" cx="${c}" cy="${y - 78}" rx="74" ry="26"/><ellipse class="pc2" cx="${c - 6}" cy="${y - 79}" rx="44" ry="14"/>` + s + `<g transform="translate(${c} ${y})">${Z.plane(0, 0, 0, 1)}</g><text class="sl" x="${c + 8}" y="${y - 32}" font-size="14">15 miles</text>`; return Z.svg(w, h, s, 'Precipitation ahead of an aircraft, from 10 o\'clock to 2 o\'clock', 'pcs'); });
      Z.onWx($('#map', host), () => { paint(); adv(); });
      if (!W.done && !W.got.metar) $('.sts', host).innerHTML = '<p class="note">Checking the weather</p>';
    }
  };
})();
