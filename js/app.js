/* Router, header, search, home page and the live VATSIM feeds. */
(function () {
  'use strict';
  const Z = window.ZSE, $ = Z.$, $$ = Z.$$, esc = Z.esc;
  const main = $('#main');

  /* ---------------------------------------------------------------- home */
  const tiles = [
    ['sea', 'sea-aerial.jpg', 'SEA', 'Tower 119.900', 'a', '50% 62%'], ['s46', 's46-c17.jpg', 'S46', 'Seattle TRACON 125.600', 'b', '45% 50%'], ['center', 'center-cascades.jpg', 'Center', 'Seattle Center 135.450', 'c', '62% 45%'],
    ['pdx', 'pdx-aerial.jpg', 'PDX', 'Tower 123.775', 'd', '50% 50%'], ['p80', 'p80-hood.jpg', 'P80', 'Portland TRACON 118.100', 'e', '60% 50%'], ['bfi', 'bfi-dawn.jpg', 'BFI', 'Tower 120.600', 'f', '50% 45%'], ['geg', 'geg-aerial.jpg', 'GEG', 'Tower 118.300', 'g', '35% 30%']
  ];
  const topCmds = [['stars', 'ho'], ['stars', 'po'], ['stars', 'sp1'], ['stars', 'tmp'], ['eram', 'eho'], ['eram', 'qp'], ['eram', 'qq'], ['eram', 'qqp']];
  Z.pages.home = {
    title: 'Home', build(host) {
      const st = { k: Z.store.get('homefac', 's46') };
      host.innerHTML = `<header class="hero"><img src="assets/img/home-sea-rainier.jpg" alt="${esc(Z.credits[0].t)}"><div class="htxt"><h1>What do you need?</h1><button type="button" class="bigq" data-search><svg aria-hidden="true" width="22" height="22" viewBox="0 0 22 22"><circle cx="9.500" cy="9.500" r="6.500"/><path d="M14.500 14.500L20 20"/></svg><span>Any gate, frequency, command or airport</span><kbd>/</kbd></button></div>${Z.credit('home-sea-rainier.jpg')}</header>${Z.wxRow(['KSEA', 'KPDX', 'KBFI', 'KGEG'])}
        <section class="sec tilesec"><h2>Where are you working?</h2><ul class="mosaic">${tiles.map(t => `<li class="t${t[4]}"><a href="#${t[0]}"><img src="assets/img/${t[1]}" alt="" loading="lazy" style="object-position:${t[5]}"><span class="tt"><b>${t[2]}</b><span>${t[3]}</span></span></a></li>`).join('')}<li class="th"><a href="#fields"><span class="minis">${['kpae', 'krnt', 'keug', 'kmfr', 'krdm', 'kpsc', 'kykm', 'kmwh'].map(i => `<img src="assets/fields/s/${i}.jpg" alt="" loading="lazy">`).join('')}</span><span class="tt"><b>Every other field</b><span>29 airports</span></span></a></li></ul></section>
        <section class="sec" id="hgates"><h2>Altitudes and releases</h2><div class="hrow">${Z.tabs('hf', [['s46', 'S46 and Center'], ['p80', 'P80 and Center']], st.k, 'Facility')}<a class="go" href="#handoffs-${st.k}">All facilities</a></div><div class="gv"></div>${Z.legend}</section>
        <section class="sec"><h2>Commands you will type most</h2><div class="two">${[['stars', 'Tower and TRACON, in STARS'], ['eram', 'Center, in ERAM']].map(([k, n]) => `<div><h3>${n}</h3><ul class="cmds">${topCmds.filter(t => t[0] === k).map(t => Z.cmdRow(Z.findCmd(k, t[1]), k).replace('id="cmd-', 'id="h-')).join('')}</ul></div>`).join('')}</div><p class="more"><a href="#commands-stars">All STARS commands</a> <a href="#commands-eram">All ERAM commands</a> <a href="#commands-pads">Scratchpads</a></p></section>
        <section class="sec" id="live"><h2>On the network</h2><div class="online"></div></section>`;
      const show = () => { const g = $('.gv', host); const n = g.cloneNode(false); g.replaceWith(n); Z.gateView(n, { key: st.k, compact: 1 }); Z.setTabs(host, 'hf', st.k); $('.go', host).href = '#handoffs-' + st.k; };
      $('#hgates', host).addEventListener('click', e => { const h = e.target.closest('[data-hf]'); if (h) { st.k = h.dataset.hf; Z.store.set('homefac', st.k); show(); } });
      show(); paintLive();
    }
  };

  /* ---------------------------------------------------------------- who is online. The feeds are read in js/wx.js */
  function paintLive() {
    const o = $('.online', main), on = Z.wx.on; if (!o) return;
    o.innerHTML = on ? on.length ? `<ul>${on.map(c => `<li><b>${esc(c.callsign)}</b><span class="fq">${esc(c.frequency)}</span></li>`).join('')}</ul>` : '<p>Nobody in Seattle airspace right now.</p>' : `<p>${Z.wx.done ? 'VATSIM did not answer, so this list is empty. It fills in by itself on your own site and refreshes every two minutes.' : 'Asking VATSIM'}</p><p class="more"><a href="https://map.vatsim.net" target="_blank" rel="noopener">VATSIM map</a></p>`;
  }
  function markOnline() {
    const on = Z.wx.on; if (!on) return;
    const fq = {}; for (const c of on) (fq[c.frequency] = fq[c.frequency] || []).push(c.callsign);
    $$('[data-fq]', main).forEach(el => { const o = $('.on', el), hit = fq[el.dataset.fq]; el.classList.toggle('live', !!hit); if (o) { o.hidden = !hit; o.textContent = hit ? 'Online: ' + hit.join(', ') : ''; } });
  }
  Z.wxPainted = () => { paintLive(); markOnline(); paintFlow(); };

  /* ---------------------------------------------------------------- search */
  let index = null;
  function build() {
    const L = [], add = (t, s, h, k, w) => L.push({ t, s, h, k: (t + ' ' + s + ' ' + (k || '')).toLowerCase(), w: w || 0 });
    for (const k of Z.handoffOrder) {
      const H = Z.handoffs[k]; add(H.name, 'Handoffs, altitudes and releases', 'handoffs-' + k, 'loa letter of agreement ' + H.id + ' ' + k, 3);
      for (const g of H.gates) add((g.l ? g.l + ': ' : '') + g.n, [`${H.id} ${g.d === 'dep' ? 'departures' : 'arrivals'}`, g.chip.map(Z.altSay).join(', ') || g.rows[0][0].toLowerCase()].concat(g.z.map(z => 'S' + z + ' ' + Z.sectors[z][0])).join(', '), `handoffs-${k}-${g.id}`, [g.rt, g.dct, g.rows.map(r => r.join(' ')).join(' '), 'gate handoff'].join(' '), 4);
    }
    const pg = { sea: 'sea', s46: 's46', pdx: 'pdx', p80: 'p80', bfi: 'bfi', geg: 'geg' };
    for (const k in Z.positions) for (const p of Z.positions[k]) add(p[0], `${p[1]}, ${p[2]}${p[3] ? '. ' + p[3] : ''}`, pg[k] ? pg[k] + (k === 's46' || k === 'p80' ? '-pos' : '-freq') : 'fields', k + ' ' + p[0].replace(/_/g, ' ') + ' ' + (/_TWR/.test(p[0]) ? 'tower local ' : /_(APP|DEP)/.test(p[0]) ? 'approach departure radar tracon ' : /_GND/.test(p[0]) ? 'ground ' : /_DEL/.test(p[0]) ? 'clearance delivery ' : '') + 'frequency freq ' + p[2].replace(/0+$/, '') + ' ' + (p[4] || ''), 5);
    for (const s in Z.sectors) add('S' + s, `Sector ${s}, ${Z.sectors[s][0]}. ${Z.sectors[s][1]}`, 'center-list', 'center sector frequency ' + Z.sectors[s][0].replace(/0+$/, ''), 5);
    for (const kind of ['stars', 'eram']) for (const g of Z[kind]) for (const c of g.c) add(c.n, `${kind.toUpperCase()}: ${Z.keysText(c.k)}`, `commands-${kind}-${c.id}`, 'command crc ' + g.g + ' ' + (c.x || ''), 3);
    for (const e of Z.exitLetters) add('Exit ' + e[0], e[1], 'sea-exit-' + e[0], 'scratchpad gate letter sid ' + Z.seaGates.filter(r => r[0] === e[0]).map(r => r[3] + ' ' + r[4] + ' ' + r[5]).join(' '), 4);
    for (const e of Z.approachPads) add(e[0] + ' approach pad', e[1], 'commands-pads', 'scratchpad', 1);
    for (const e of Z.p80Pads) add(e[0], e[1], 'commands-pads', 'scratchpad portland contraction', 1);
    for (const e of Z.airportLetters) add(e[0] + ' airport letter', e[1], 'commands-pads', 'scratchpad', 0);
    for (const [n, l] of Z.rundown) for (const r of l) add(r[0] + ' ' + n, 'Release list: ' + r[1], 'commands-release', 'rundown release', 1);
    for (const id in Z.airports) { const a = Z.airports[id]; add(id.slice(1), `${a.n}. ${Object.entries(a.f).map(f => f.join(' ')).join(', ')}`, a.page && a.page.length === 3 && a.page !== 'geg' && a.page !== 'bfi' ? a.page : 'fields-' + id.toLowerCase(), id + ' airport field tower twr release missed ' + (a.svfr ? 'svfr special vfr ' : '') + (a.ql ? 'quick looks ql ' : '') + (a.exp || ''), 5); }
    for (const id in Z.airports) add(id.slice(1) + ' wind', 'Photo from above, with headwind and crosswind for each runway', ({ KSEA: 'sea-above', KPDX: 'pdx-above' })[id] || 'fields-' + id.toLowerCase(), 'winds crosswind headwind tailwind which runway aerial photo ' + Z.airports[id].n, 0);
    for (const id in Z.gates) for (const g of Z.gates[id]) add('Gate ' + g[0], id.slice(1) + '. ' + Z.gateTell(g), id.slice(1).toLowerCase() + '-gates', id + ' stand parking ' + g[7].map(k => Z.airlines[k][1]).join(' ') + ' ' + g[8] + ' ' + g[9], 1);
    for (const id in Z.gates) add('Gate maps ' + id.slice(1), 'Every gate, its size and who parks there', id.slice(1).toLowerCase() + '-gates', 'gates parking stands airlines terminal concourse ramp wingspan', 6);
    add('Special VFR', 'None in the SEA or PDX surface areas. Limits for other fields are on their pages', 'fields', 'svfr', 4);
    for (const x of ['N', 'S']) for (const r of Z.bfiRoutes[x]) add(r.n + ' ' + (r.d === 'arr' ? 'arrival' : 'departure'), `BFI VFR, ${x === 'S' ? 'south' : 'north'} flow. ${r.end}`, 'bfi-vfr', 'route vfr boeing', 2);
    for (const c of Z.wake.cats) add('CWT ' + c, Z.wake.names[c] + (Z.wake.eg[c] ? '. ' + Z.wake.eg[c] : ''), 'wake', 'wake turbulence category separation', 1);
    [['Go-around SEA', 'Headings and altitude by flow', 'sea-tower', 'missed approach goaround'], ['Go-around PDX', 'Headings and altitude by flow', 'pdx-turns', 'missed approach goaround'], ['Go-around GEG', 'By runway', 'geg-ga', 'missed approach goaround'], ['Missed approach BFI', 'Visual and instrument', 'bfi-ifr', 'go-around goaround'],
      ['Taxi limits SEA', 'Pick an aircraft: green taxiways fit, red are closed', 'sea-above', 'wingspan taxiway restriction'], ['Taxi limits PDX', 'Pick an aircraft: green taxiways fit, red are closed', 'pdx-above', 'wingspan taxiway restriction'], ['Weight limits BFI', 'Taxiways and 14L, 32R', 'bfi-above', 'taxiway restriction pounds fbo ramp buildings'], ['Ramp spots SEA', 'North satellite 55 and 66, south satellite 88 and 99', 'sea-above', 'spot gate push ramp control'],
      ['Seahawk', 'VFR across SEA in south flow, at or below 2,500', 'sea-vfrx', 'bravo transition crossover crossing www eee mariner'], ['Mariner', 'VFR across SEA in north flow, at or below 2,500', 'sea-vfrx', 'bravo transition crossover crossing www eee seahawk'], ['VFR between SEA and BFI', 'Who to call, both ways', 'sea-between', 'fauntleroy vashon'], ['Plan Alpha and Plan Bravo', 'Who keeps SEA and BFI apart', 'bfi-visual', 'kent needle zone visual separation split flow'],
      ['When to switch, SEA', 'Arrivals to tower, departures to departure', 'sea-switch', 'frequency change transfer communications finka sodoe dglas jalon tifys buckk'], ['SEA scope setup', 'Quick looks, range, maps, filter, status area', 'sea-scope', 'quick looks ql ssa blue data block cleared to land'], ['SEA arrival codes', 'U, NA, XX, TM and miles in trail', 'sea-codes', 'ssa status area'], ['SEA flow change', 'Last departure, last arrival, ATIS', 'sea-change', 'atis letters runway change'],
      ['Departure by direction, SEA', 'Which S46 frequency for VFR flight following', 'sea-dir', 'flight following'], ['Short hops from SEA', 'To BFI and PAE', 'sea-hops', 'tower enroute'], ['Initial headings PDX', 'By aircraft and flow', 'pdx-init', 'departure initial altitude river'], ['RNAV SID wording, PDX', 'Climb via or maintain', 'pdx-say', 'lavaa cascd minne whamy hrmns clearance'], ['Intersection distances PDX', 'Feet left from each taxiway', 'pdx-ints', 'intersection departure'], ['Intersection distances BFI', 'Feet left from each taxiway', 'bfi-ints', 'intersection departure'], ['Intersection distances GEG', 'Feet left from each taxiway', 'geg-ints', 'intersection departure'],
      ['Vectors to final, P80', 'Downwind, base and straight in headings', 'p80-vec', 'heading downwind base'], ['SEA arrival slots', 'Base and downwind altitudes into Final', 's46-sea', 'downwind base final feed'], ['BFI arrivals through S46', 'Tracks and altitudes', 's46-bfi', 'downwind final feed'], ['PAE arrivals through S46', 'Tracks and altitudes', 's46-pae', 'downwind final feed'], ['TCM arrivals through S46', 'Tracks and altitudes', 's46-tcm', 'mcchord downwind final feed'], ['Quick looks for S46', 'What to turn on by position', 's46-ql', 'ql'], ['North end flash through', 'A to D to W or K', 's46-flash', 'handoff south flow'],
      ['Aircraft groups', 'What Groups A, B, C, D and LPJ mean', 'handoffs-s46', 'group performance jets props'], ['Miles in trail', 'S03, S12, S32, S35', 'center-mit', 'mit spacing'], ['Hotlines', 'Vancouver, Oakland, Salt Lake', 'center-hot', 'afv landline'], ['Combined sectors', 'One to four controllers', 'center-map', 'combine consolidate split'], ['CRDA', 'Ghosts for the RNP arrivals', 'commands-crda', 'vashn shipz liqwd rnp ghost'], ['Wake spacing', 'Terminal and en route', 'wake', 'cwt turbulence separation miles']].forEach(x => add(x[0], x[1], x[2], x[3], 3));
    add('Weather', 'Map of every field, forecasts, advisories, phraseology', 'weather', 'wx metar taf forecast ceiling visibility wind sigmet cwa airmet atis', 8);
    for (const [id, h] of [['SEA', 'sea'], ['PDX', 'pdx']]) { add(id + ' D-ATIS', 'Letter, runways in use, closures and weather', h + '-atis', 'datis atis information letter digital wx metar runway in use closed', 8); add(id + ' weather', 'METAR, ceiling, forecast', h + '-atis', 'wx taf rvr altimeter', 5); }
    for (const [id, h] of [['BFI', 'bfi'], ['GEG', 'geg']]) add(id + ' weather', 'METAR, ceiling, forecast', h + '-atis', 'wx taf rvr atis altimeter', 5);
    add('Weather map', 'Ceiling, wind and category at every field', 'weather-map', 'metar flight category ifr lifr mvfr vfr barb', 4); add('TAF', 'Forecast bars for the next 24 hours', 'weather-fcst', 'forecast terminal', 5); add('CWA', 'Center weather advisories in force', 'weather-cwas', 'sigmet airmet advisory cwsu', 5); add('Hazardous weather broadcast', 'Attention all aircraft', 'weather-say2', 'sigmet phraseology hiwas cwa', 5); add('Precipitation call', 'Intensity words and STARS levels', 'weather-say2', 'phraseology light moderate heavy extreme radar', 4);
    for (const id in Z.docs) { const d = Z.docs[id]; add(d[0], d[3] || 'ZSE document', Z.docUrl(id), 'document pdf ' + d[1], 0); }
    return L;
  }
  function find(q) {
    index = index || build();
    const ts = q.toLowerCase().trim().split(/\s+/).filter(Boolean); if (!ts.length) return [];
    const out = [];
    for (const r of index) {
      let s = r.w, ok = true; const t = r.t.toLowerCase();
      for (const x of ts) {
        if (t === x) s += 60; else if (t.split(/[^a-z0-9.]+/).includes(x)) s += 34; else if (t.startsWith(x)) s += 26; else if (t.includes(x)) s += 12;
        else { const i = r.k.indexOf(x); if (i < 0) { ok = false; break; } s += /[^a-z0-9.]/.test(r.k[i - 1] || ' ') ? 8 : 2; }
      }
      if (ok) out.push([s, r]);
    }
    return out.sort((a, b) => b[0] - a[0]).slice(0, 14).map(x => x[1]);
  }
  Z.find = find;
  const dlg = $('#search'), inp = $('#q'), res = $('#results'); let act = 0, back = null;
  const tryThese = ['chins', 'pae gate', '134.95', 'hand off', 'go-around', 'b77w', 'liqwd', 'psc'];
  const paintRes = () => {
    const q = inp.value, L = find(q); act = 0;
    res.innerHTML = q.trim() ? L.length ? L.map((r, i) => `<li role="option" id="r${i}" aria-selected="${i === 0}"><a href="${/^http/.test(r.h) ? r.h + '" target="_blank" rel="noopener' : '#' + r.h}" tabindex="-1"><b>${esc(r.t)}</b><span>${esc(r.s)}</span></a></li>`).join('') : '<li class="none">Nothing matches that. Try a fix, a callsign like SEA_W_APP, or part of a frequency.</li>' : `<li class="none">Try ${tryThese.slice(0, 5).map(t => `<button type="button" data-try="${t}">${t}</button>`).join(' ')}</li>`;
    inp.setAttribute('aria-activedescendant', L.length && q.trim() ? 'r0' : '');
  };
  const openS = () => { back = document.activeElement; dlg.hidden = false; document.body.classList.add('searching'); inp.value = ''; paintRes(); inp.focus(); };
  const closeS = keep => { if (dlg.hidden) return; dlg.hidden = true; document.body.classList.remove('searching'); if (!keep && back && back.focus) back.focus({ preventScroll: true }); };
  inp.addEventListener('input', paintRes);
  dlg.addEventListener('keydown', e => {
    const items = $$('[role=option]', res);
    if (e.key === 'Escape') { e.preventDefault(); closeS(); }
    else if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && items.length) { e.preventDefault(); act = (act + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length; items.forEach((x, i) => x.setAttribute('aria-selected', i === act)); items[act].scrollIntoView({ block: 'nearest' }); inp.setAttribute('aria-activedescendant', 'r' + act); }
    else if (e.key === 'Enter' && items[act]) { e.preventDefault(); const a = $('a', items[act]); closeS(true); if (a.getAttribute('href') === location.hash) route(); else a.click(); }
    else if (e.key === 'Tab') { const f = [inp, ...$$('button', dlg)]; if (f.length < 2) e.preventDefault(); }
  });
  dlg.addEventListener('click', e => { const t = e.target.closest('[data-try]'); if (t) { inp.value = t.dataset.try; paintRes(); inp.focus(); } else if (e.target === dlg || e.target.closest('[data-close]')) closeS(); else if (e.target.closest('a')) closeS(true); });
  document.addEventListener('click', e => { if (e.target.closest('[data-search]')) openS(); });
  document.addEventListener('keydown', e => {
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) && e.target.type !== 'range';
    if ((e.key === '/' && !typing && !e.ctrlKey && !e.metaKey) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) { e.preventDefault(); if (dlg.hidden) openS(); }
  });

  /* ---------------------------------------------------------------- flow switches */
  const ends = { sea: ['16', '34', 'S', 'N'], pdx: ['10', '28', 'E', 'W'] };
  const names = { sea: ['Seattle landing south on the 16s', 'Seattle landing north on the 34s'], pdx: ['Portland landing east on the 10s', 'Portland landing west on the 28s'] };
  const paintFlow = () => $$('.flow').forEach(b => {
    const k = b.dataset.f, [a, z, on] = ends[k], first = Z.flow[k] === on;
    b.innerHTML = `<span class="fa">${k.toUpperCase()}</span><span class="strip${first ? ' a' : ' z'}"><b>${a}</b><svg aria-hidden="true" width="26" height="22" viewBox="0 0 26 22"><g transform="translate(13 11) rotate(${first ? 90 : -90})">${Z.plane(0, 0, 0, 0.98)}</g></svg><b>${z}</b></span>`;
    const real = Z.atisFlow(k), off = real && real !== Z.flow[k], nt = off ? '. The ATIS says ' + (real === on ? a : z) + 's' : ''; b.classList.toggle('off', !!off);
    b.setAttribute('aria-label', names[k][first ? 0 : 1] + nt + '. Press to switch'); b.title = names[k][first ? 0 : 1] + nt;
  });
  /* change a flow and redraw the page without losing your place */
  Z.setFlow = (k, v) => {
    Z.flow[k] = v; Z.store.set(k, v); paintFlow();
    const sy = window.scrollY, held = $$('.sec[id]', main).filter(x => x.getBoundingClientRect().top < window.innerHeight * 0.5).pop(), off = held ? held.getBoundingClientRect().top : 0;
    show(true);
    const keep = () => { const n = held && $$('.sec[id]', main).find(x => x.id === held.id); window.scrollTo(0, n ? n.getBoundingClientRect().top + window.scrollY - off : sy); };
    keep(); requestAnimationFrame(() => { keep(); setTimeout(keep, 120); });
    $('#say').textContent = names[k][v === ends[k][2] ? 0 : 1];
  };
  document.addEventListener('click', e => { const b = e.target.closest('.flow'); if (!b) return; const k = b.dataset.f, [, , x, y] = ends[k]; Z.setFlow(k, Z.flow[k] === x ? y : x); });

  /* ---------------------------------------------------------------- router */
  let cur = '';
  Z.quietHash = h => { cur = h; try { history.replaceState(null, '', '#' + h); } catch (e) { /* framed preview */ } };
  const parse = () => { const h = decodeURIComponent(location.hash.replace(/^#/, '')) || 'home', p = h.split('-'); return Z.pages[p[0]] ? [p[0], p.slice(1), h] : ['home', [], 'home']; };
  Z.short = { boards: 'D-ATIS', fcst: 'Next 24 hours', cwas: 'Advisories', say2: 'What to say', exits: 'Exits', tower: 'Tower card', switch: 'Switching', vfrx: 'VFR crossing', visual: 'Visual separation', above: 'Diagram', atis: 'ATIS and weather', gates: 'Gates', dir: 'By direction', freq: 'Frequencies', hops: 'Short hops', taxi: 'Taxi limits', ramp: 'Ramp', scope: 'Scope', codes: 'Arrival codes', change: 'Flow change', slots: 'Traffic', pos: 'Positions', ql: 'Quick looks', final: 'Final', noise: 'Noise', flash: 'Flash through', init: 'Initial headings', turns: 'Headings', ints: 'Intersections', say: 'SID wording', vuo: 'Pearson, Troutdale', vec: 'Vectors', acp: 'Coordinated', out: 'Tower handoffs', map: 'Sectors', list: 'Sector list', habits: 'Between sectors', mit: 'In trail', pre: 'Prefixes', hot: 'Hotlines', vfr: 'VFR routes', ifr: 'IFR card', rnt: 'Renton', rules: 'Ground', between: 'VFR, SEA and BFI', split: 'Who has what', ga: 'Go-arounds', sats: 'Between radars', comm: 'Switching' };
  /* pictures fill in after layout, so settle twice */
  const land = el => { const go = () => window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - $('#top').offsetHeight - 6); go(); requestAnimationFrame(() => { go(); setTimeout(go, 120); }); };
  function show(stay) {
    const h = cur || 'home', p = h.split('-'), id = Z.pages[p[0]] ? p[0] : 'home', pg = Z.pages[id], sub = p.slice(1);
    document.title = id === 'home' ? 'ZSE Quick Look' : pg.title + ' | ZSE Quick Look';
    const box = document.createElement('div'); box.className = 'page p-' + id; main.replaceChildren(box);
    const kept = pg.build(box, sub); Z.wxStripGo(box);
    $$('#nav a').forEach(a => { const on = a.getAttribute('href') === '#' + id; if (on) { a.setAttribute('aria-current', 'page'); const n = $('#nav'), l = a.offsetLeft - (n.clientWidth - a.offsetWidth) / 2; if (n.scrollWidth > n.clientWidth) n.scrollTo({ left: l }); } else a.removeAttribute('aria-current'); });
    const ban = $('.banner', box), secs = $$('.sec[id]', box).filter(s => Z.short[s.id]);
    if (ban && secs.length > 4) ban.insertAdjacentHTML('afterend', `<nav class="onpage" aria-label="On this page">${secs.map(s => `<a href="#${id}-${s.id}">${Z.short[s.id]}</a>`).join('')}</nav>`);
    const want = id === 'fields' ? sub[1] : sub[0], part = want && $$('.sec[id]', box).find(s => s.id === (want === 'exit' ? 'exits' : want));
    if (part && !stay) { land(part); return markOnline(); }
    if (!stay && !kept) window.scrollTo(0, 0);
    markOnline();
  }
  function route() { const [, , h] = parse(); cur = h; show(false); }
  window.addEventListener('hashchange', () => { const [id, sub, h] = parse(); if (h === cur) return; const here = (cur || 'home').split('-')[0] === id && sub[0] && $$('.sec[id]', main).find(s => s.id === sub[0]); cur = h; if (here && !(id === 's46' && Z.s46views.some(v => v[0] === sub[0]))) return land(here); show(false); main.focus({ preventScroll: true }); });

  /* ---------------------------------------------------------------- start */
  paintFlow();
  const start = () => { route(); Z.wxPoll(); setInterval(Z.wxPoll, 120000); document.addEventListener('visibilitychange', () => { if (!document.hidden && Z.wxDue()) Z.wxPoll(); }); };
  if (document.fonts && document.fonts.load) Promise.race([Promise.all(['400 14px B612', '700 14px B612', '400 14px "B612 Mono"', '700 14px "B612 Mono"'].map(f => document.fonts.load(f))), new Promise(r => setTimeout(r, 1500))]).then(start, start); else start();
})();
