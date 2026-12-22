/* Shared page parts, and the home, handoffs, commands, airspace and wake pages. */
(function () {
  'use strict';
  const Z = window.ZSE, $ = Z.$, $$ = Z.$$, esc = Z.esc, f1 = n => (+n).toFixed(1);
  Z.pages = {};

  /* ---------------------------------------------------------------- shared parts */
  Z.docUrl = id => 'https://zseartcc.org/documents/view/' + id;
  Z.src = ids => '<p class="src">From ' + [].concat(ids).map(i => typeof i === 'number' ? `<a href="${Z.docUrl(i)}" target="_blank" rel="noopener">${esc(Z.docs[i][0])}</a>${Z.docs[i][2] ? ` <span>${Z.docs[i][2]}</span>` : ''}` : i).join('<br>') + '</p>';
  Z.credit = f => { const c = Z.credits.find(x => x.f === f); return c ? `<p class="credit">Photo: <a href="${c.u}" target="_blank" rel="noopener">${esc(c.a)}</a>, ${esc(c.l)}</p>` : ''; };
  Z.banner = (img, title, lede, pos) => `<header class="banner"><img src="assets/img/${img}" alt="${esc(Z.credits.find(x => x.f === img).t)}" style="object-position:${pos || '50% 50%'}"><div class="btxt"><h1>${title}</h1>${lede ? `<p>${lede}</p>` : ''}</div>${Z.credit(img)}</header>`;
  Z.slim = (title, extra) => `<header class="slim"><h1>${title}</h1>${extra || ''}</header>`;
  Z.sec = (id, title, body, docs, cls) => `<section class="sec ${cls || ''}" id="${id}">${title ? `<h2>${title}</h2>` : ''}${body}${docs ? Z.src(docs) : ''}</section>`;
  Z.tabs = (name, list, on, label) => `<div class="tabs" role="group" aria-label="${esc(label || name)}">${list.map(([k, t]) => `<button type="button" data-${name}="${k}" aria-pressed="${k === on}">${t}</button>`).join('')}</div>`;
  Z.setTabs = (root, name, on) => $$(`[data-${name}]`, root).forEach(b => b.setAttribute('aria-pressed', b.getAttribute('data-' + name) === on));
  Z.freqs = list => `<ul class="freqs">${list.map(p => `<li data-cs="${p[0]}" data-fq="${p[2]}"><span class="fl">${p[4] ? `<b class="let">${p[4]}</b>` : ''}${esc(p[1])}</span><b class="fq">${p[2]}</b><span class="cs">${p[0]}</span>${p[3] ? `<span class="fd">${esc(p[3])}</span>` : ''}<span class="on" hidden></span></li>`).join('')}</ul>`;
  Z.flowName = k => k === 'sea' ? (Z.flow.sea === 'S' ? 'South flow' : 'North flow') : (Z.flow.pdx === 'E' ? '10 flow' : '28 flow');
  Z.posBy = (fac, letter) => (Z.positions[fac] || []).find(p => p[4] === letter);
  const facPos = { s46: 's46', p80: 'p80', geg: 'geg', eug: 'other', mfr: 'other', mwh: 'other', lmt: 'other' };
  Z.badge = l => l ? `<b class="pad">${l}</b>` : '';

  /* ---------------------------------------------------------------- Center sectors at an altitude */
  Z.flowOk = f => !f || f === Z.flow.sea || f === Z.flow.pdx;
  Z.sectorsAt = h => Z.center.flatMap(s => s.b.filter(b => b.lo <= h && h <= b.hi && Z.flowOk(b.f)).map(b => ({ id: s.id, area: s.area, p: b.p, s })));

  /* ---------------------------------------------------------------- gate map */
  const mapAlt = { s46: 110, p80: 110, geg: 130, eug: 110, mfr: 110, mwh: 130, lmt: 110, rdm: 110 };
  function outlineOf(H) {
    const o = [], M = H.map;
    if (M.outline === 'S46') o.push(Z.tracon.S46.b.find(b => b.lo <= 40 && b.hi >= 40).p);
    if (M.outline === 'P80ring') o.push(Z.p80ring);
    for (const k of M.outlines || []) o.push((Z.tracon[k].b.find(b => b.lo <= 60 && b.hi >= 60) || Z.tracon[k].b[0]).p);
    if (M.ringAt) { const [la, lo, r] = M.ringAt, p = []; for (let a = 0; a < 360; a += 10) p.push(...Z.dest(la, lo, a, r)); o.push(p); }
    return o;
  }
  const mapFields = {
    s46: [['SEA', 47.449, -122.309, 'e'], ['BFI', 47.530, -122.302, 'w'], ['PAE', 47.906, -122.282, 'e'], ['TCM', 47.138, -122.476, 'e'], ['OLM', 46.969, -122.903, 'e'], ['PWT', 47.490, -122.765, 'w'], ['TIW', 47.267, -122.577, 'w'], ['RNT', 47.493, -122.216, 'e'], ['AWO', 48.161, -122.158, 'e']],
    p80: [['PDX', 45.589, -122.598, 'e'], ['HIO', 45.540, -122.950, 'e'], ['TTD', 45.549, -122.401, 'e'], ['UAO', 45.247, -122.770, 'e'], ['SPB', 45.771, -122.862, 'e'], ['MMV', 45.194, -123.136, 'e']],
    geg: [['GEG', 47.620, -117.534, 'e'], ['SKA', 47.615, -117.656, 'w'], ['COE', 47.774, -116.820, 'e'], ['PSC', 46.265, -119.119, 'e'], ['YKM', 46.568, -120.544, 'e'], ['ALW', 46.095, -118.288, 'e'], ['PDT', 45.695, -118.841, 'e'], ['MWH', 47.208, -119.320, 'e']],
    eug: [['EUG', 44.124, -123.212, 'e'], ['CVO', 44.497, -123.290, 'e'], ['SLE', 44.910, -123.003, 'e'], ['RBG', 43.239, -123.356, 'e']],
    mfr: [['MFR', 42.374, -122.873, 'e'], ['LMT', 42.156, -121.733, 'e'], ['RBG', 43.239, -123.356, 'e'], ['ACV', 40.978, -124.109, 'e']],
    mwh: [['MWH', 47.208, -119.320, 'e'], ['EAT', 47.399, -120.207, 'e'], ['EPH', 47.308, -119.516, 'n'], ['ELN', 47.033, -120.531, 'e']],
    lmt: [['LMT', 42.156, -121.733, 'e'], ['MFR', 42.374, -122.873, 'e'], ['LKV', 42.161, -120.399, 'e']],
    rdm: [['RDM', 44.254, -121.150, 'e'], ['BDN', 44.095, -121.200, 'e'], ['S39', 44.287, -120.904, 'e']],
    zoa: [['SFO', 37.619, -122.375, 'e'], ['SMF', 38.695, -121.591, 'e'], ['RNO', 39.499, -119.768, 'e'], ['MFR', 42.374, -122.873, 'e'], ['PDX', 45.589, -122.597, 'e'], ['ACV', 40.978, -124.109, 'e'], ['LMT', 42.156, -121.733, 'e'], ['RDD', 40.509, -122.293, 'e']],
    zlc: [['BOI', 43.564, -116.223, 'e'], ['GEG', 47.620, -117.534, 'w'], ['PDX', 45.589, -122.597, 'e'], ['SEA', 47.449, -122.309, 'e'], ['MSO', 46.916, -114.091, 'w'], ['GPI', 48.311, -114.256, 'w'], ['LWS', 46.374, -117.015, 'e'], ['PDT', 45.695, -118.841, 'w']],
    zvr: [['YVR', 49.195, -123.184, 'e'], ['YYJ', 48.647, -123.426, 'w'], ['BLI', 48.793, -122.538, 'e'], ['PAE', 47.906, -122.282, 'e'], ['CLM', 48.120, -123.500, 'w'], ['NUW', 48.352, -122.656, 'e'], ['SEA', 47.449, -122.309, 'e']]
  };
  Z.mapFields = mapFields;

  function drawGates(m, H, key, st) {
    const gates = H.gates.filter(g => g.v === st.view), blocks = [], M = H.map, alt = mapAlt[key];
    let o = '', secs = [];
    if (alt || M.center) {
      secs = Z.sectorsAt(M.center ? 250 : alt);
      const hl = st.sel ? gates.find(g => g.id === st.sel) : null;
      for (const s of secs) { if (!m.seen(s.p)) continue; o += `<path class="${M.center ? 'zse' : 'sector'}${hl && hl.z.includes(s.id) ? ' hot' : ''}" d="${m.path(s.p, 1)}"/>`; }
    }
    const outs = outlineOf(H);
    for (const p of outs) o += `<path class="tracon" d="${m.path(p, 1)}"/>`;
    for (const [n, la, lo, side] of mapFields[key] || []) { const [x, y] = m.xy(la, lo); if (x < 4 || y < 14 || x > m.w - 30 || y > m.h - 6) continue; const d = Z.dot(m, la, lo, n, side); o += d.svg; blocks.push(d.box); }
    if (M.labels) for (const [, la, lo, n, top] of M.labels) { const [x, y] = m.xy(la, lo), w = Z.tw(n, 15, true); o += `<text class="facn" x="${f1(x)}" y="${f1(y)}" text-anchor="middle" font-size="15">${esc(n)}</text>`; const c = Z.altChip(top, 13); o += c.svg(x - c.w / 2, y + 5); blocks.push({ x: x - w / 2, y: y - 14, w, h: 40, c: 90, k: 0.6 }); }
    const items = gates.map(g => {
      const p = m.xy(g.a[0], g.a[1]), q = m.xy(g.a[2], g.a[3]), narrow = m.w < 520, fs = narrow ? 13 : 14;
      const chips = g.chip.map(c => Z.altChip(c, fs)), nm = narrow && g.n.length > 14 ? g.n.split(/, | or /)[0] : g.n;
      const one = narrow && g.l, bw = g.l ? Z.tw(g.l, fs, true, true) + 10 : 0, tw = one ? 0 : Z.tw(nm, fs, true), cw = chips.reduce((a, c) => a + c.w + 8, -8), ch = chips.length ? Math.max(...chips.map(c => c.h)) : 0;
      const an = g.d === 'arr' ? p : q, ot = g.d === 'arr' ? q : p;
      blocks.push(...Z.alongBlocks([p, q], 80, 11));
      return { g, p, q, nm, fs, chips, bw, one, ax: an[0], ay: an[1], dir: Math.atan2(an[1] - ot[1], an[0] - ot[0]), r0: g.d === 'dep' ? 13 : 7, w: one ? bw + (cw > 0 ? 5 + cw : 0) : Math.max(bw + (bw ? 6 : 0) + tw, cw), h: one ? Math.max(fs + 5, ch) : fs + 5 + (ch ? ch + 2 : 0) };
    });
    const nb = { x: m.w - 48, y: 10, w: 44, h: 52, c: 120, k: 1 }; blocks.push(nb, { x: 0, y: m.h - 34, w: 110, h: 34, c: 40, k: 0.3 });
    Z.place(items, m.w, m.h, blocks);
    for (const it of items) {
      const g = it.g, say = `${g.n}. ${g.chip.map(Z.altSay).join(', ') || 'see details'}. ${g.z.length ? (g.d === 'dep' ? 'To ' : 'From ') + g.z.map(z => 'S' + z + ' ' + Z.sectors[z][0]).join(' or ') : g.t}`;
      let b = `<path class="hit" d="M${it.p.map(f1).join(' ')}L${it.q.map(f1).join(' ')}"/><rect class="hit" x="${f1(it.x - 6)}" y="${f1(it.y - 5)}" width="${f1(it.w + 12)}" height="${f1(it.h + 10)}"/>`;
      if (g.ring) b += `<path class="gring" d="${m.path(g.ring.flat())}"/>`;
      b += Z.leader(it) + `<path class="case" d="M${it.p.map(f1).join(' ')}L${it.q.map(f1).join(' ')}"/><path class="ln" d="M${it.p.map(f1).join(' ')}L${it.q.map(f1).join(' ')}"/><path class="hd" d="${Z.head(it.p, it.q, 12)}"/>`;
      if (g.l) b += `<rect class="padr" x="${f1(it.x)}" y="${f1(it.y - 1)}" width="${f1(it.bw)}" height="${it.fs + 5}" rx="3"/><text class="padt" x="${f1(it.x + it.bw / 2)}" y="${f1(it.y + it.fs - 0.500)}" text-anchor="middle" font-size="${it.fs}">${g.l}</text>`;
      if (!it.one) b += `<text class="gn" x="${f1(it.x + (it.bw ? it.bw + 6 : 0))}" y="${f1(it.y + it.fs - 0.500)}" font-size="${it.fs}">${esc(it.nm)}</text>`;
      let cx = it.one ? it.x + it.bw + 5 : it.x; for (const c of it.chips) { b += c.svg(cx, it.one ? it.y - 1 : it.y + it.fs + 6); cx += c.w + 8; }
      o += `<g class="gate ${g.d}${st.sel === g.id ? ' sel' : st.sel ? ' dim' : ''}" data-g="${g.id}" tabindex="0" role="button" aria-pressed="${st.sel === g.id}" aria-label="${esc(say)}">${b}</g>`;
    }
    /* name the Center sectors where there is room */
    if (alt) {
      const cand = {}, step = Math.max(18, m.w / 38), used = [];
      for (let y = 26; y < m.h - 22; y += step) for (let x = 38; x < m.w - 38; x += step) {
        const [la, lo] = m.ll(x, y); if (outs.some(p => Z.inside(p, la, lo))) continue;
        const s = secs.find(s => Z.inside(s.p, la, lo)); if (!s) continue;
        let clear = Math.min(x - 34, m.w - 34 - x, y - 16, m.h - 16 - y, 60);
        for (const k of items) clear = Math.min(clear, Math.max(k.x - x - 30, x - 30 - k.x - k.w, k.y - y - 18, y - 18 - k.y - k.h));
        for (const k of blocks) clear = Math.min(clear, Math.max(k.x - x - 30, x - 30 - k.x - k.w, k.y - y - 18, y - 18 - k.y - k.h));
        if (clear > 2) (cand[s.id] = cand[s.id] || []).push([x, y, clear]);
      }
      for (const id of Object.keys(cand).sort((a, b) => cand[a].length - cand[b].length)) {
        const c = cand[id].sort((a, b) => b[2] - a[2]).find(c => used.every(u => Math.abs(u[0] - c[0]) > 64 || Math.abs(u[1] - c[1]) > 36)); if (!c) continue; used.push(c);
        o += `<g class="secn"><text x="${f1(c[0])}" y="${f1(c[1])}" text-anchor="middle" font-size="15">S${id}</text><text x="${f1(c[0])}" y="${f1(c[1] + 15)}" text-anchor="middle" font-size="13" class="sm">${Z.sectors[id][0]}</text></g>`;
      }
    }
    return o + Z.north(m) + Z.scale(m, m.spec.nmW > 200 ? 50 : 10);
  }

  Z.sectorFall = id => { const s = Z.center.find(x => x.id === id); return s ? s.chain.filter(x => x !== id && Z.sectors[x]).slice(0, 2) : []; };
  function gateDetail(H, key, g) {
    const fac = facPos[key], lets = (g.t.match(/\b[A-Z]\b/g) || []).filter((v, i, a) => a.indexOf(v) === i).map(l => Z.posBy(fac, l)).filter(Boolean);
    const zs = g.z.map(z => `<b>S${z}</b> ${Z.sectors[z][0]}`).join(' or ');
    const who = lets.length ? lets.map(p => `<b>${p[4]}</b> ${esc(p[1])} ${p[2]}`).join('<br>') : esc(g.t);
    const fall = g.z.length ? Z.sectorFall(g.z[0]) : [];
    const solo = H.gates.filter(x => x.v === g.v).length === 1;
    return `<div class="gd ${g.d}">${solo ? '' : '<button type="button" class="back" data-back>All gates</button>'}<h3>${Z.badge(g.l)}${esc(g.n)}</h3>
      <div class="ft"><div><span>From</span><p>${g.d === 'dep' ? who : (zs || 'Next door')}</p></div><div><span>To</span><p>${g.d === 'dep' ? (zs || who) : who}</p></div></div>
      ${g.d === 'dep' && /flow/.test(g.t) ? `<p class="note">${esc(g.t)}</p>` : ''}
      <table class="alts"><tbody>${g.rows.map(r => `<tr><th scope="row">${esc(r[0])}</th><td>${Z.alt(r[1])}${r[2] && !(r[1] === 'via' && r[2] === 'Descend via') ? `<span class="an">${esc(r[2])}</span>` : ''}</td></tr>`).join('')}</tbody></table>
      ${g.hdg ? `<div class="hd"><div>${Z.dial(g.hdg[0], g.hdg[1], { size: 128, cls: g.d })}</div><p>Released to turn anywhere between ${Z.pad3(g.hdg[0])} and ${Z.pad3(g.hdg[1])}, on contact.</p></div>` : ''}
      <dl>${g.rt ? `<dt>Route</dt><dd>${esc(g.rt)}</dd>` : ''}${g.dct ? `<dt>Direct approved</dt><dd class="mono">${esc(g.dct)}</dd>` : ''}${fall.length ? `<dt>S${g.z[0]} closed?</dt><dd>${fall.map(x => `S${x} ${Z.sectors[x][0]}`).join(', then ')}</dd>` : ''}</dl></div>`;
  }
  /* only a few lines in all: show every one at once */
  const gateFull = gates => `<ul class="gfull">${gates.map(g => `<li class="${g.d}"><button type="button" data-pick="${g.id}"><b>${Z.badge(g.l)}${esc(g.n)}</b><span>${g.z.map(z => 'S' + z + ' ' + Z.sectors[z][0]).join('<br>')}</span></button>${g.rt ? `<p class="grt">${esc(g.rt)}</p>` : ''}<table class="alts"><tbody>${g.rows.map(r => `<tr><th scope="row">${esc(r[0])}</th><td>${Z.alt(r[1])}${r[2] && !(r[1] === 'via' && r[2] === 'Descend via') ? `<span class="an">${esc(r[2])}</span>` : ''}</td></tr>`).join('')}</tbody></table></li>`).join('')}</ul>`;
  const gateList = (gates) => `<ul class="glist">${gates.map(g => `<li><button type="button" data-pick="${g.id}" class="${g.d}"><span class="gn">${Z.badge(g.l)}${esc(g.n)}</span><span class="gc">${g.chip.map(Z.alt).join('') || '<span class="alt via">details</span>'}</span><span class="gz">${g.z.map(z => 'S' + z).join(', ')}</span></button></li>`).join('')}</ul>`;

  /* host gets the map, a side panel and the release strip. o: {key, view, sel, hash, compact} */
  Z.gateView = (host, o) => {
    const H = Z.handoffs[o.key], st = { view: o.view || H.views[0][0], sel: o.sel || null };
    if (st.sel) { const g = H.gates.find(g => g.id === st.sel); if (g) st.view = g.v; else st.sel = null; }
    host.innerHTML = `<div class="gvtop">${Z.tabs('view', H.views, st.view, 'Which way')}<div class="rels"></div></div><div class="split"><div class="mapcol"></div><aside class="side" aria-live="polite"></aside></div>${o.compact ? '' : '<div class="rules"></div>'}`;
    const map = Z.map($('.mapcol', host), Object.assign({ label: H.name + ' handoffs', draw: m => drawGates(m, H, o.key, st) }, H.map));
    const paint = () => {
      const gates = H.gates.filter(g => g.v === st.view), dir = gates[0].d;
      $('.rels', host).innerHTML = (H.release || []).filter(r => r.v ? r.v === st.view : (r.d === 'both' || r.d === dir)).map(Z.release).join('');
      const g = st.sel && gates.find(g => g.id === st.sel);
      $('.side', host).innerHTML = g ? gateDetail(H, o.key, g) : gates.length === 1 ? gateDetail(H, o.key, gates[0]) : gates.length < 4 || (gates.length < 5 && gates.reduce((n, x) => n + x.rows.length, 0) < 7) ? gateFull(gates) : gateList(gates);
      const ru = $('.rules', host); if (ru) { const l = H.rules.filter(r => r[0] === st.view); ru.innerHTML = l.length ? '<h2>Also in the LOA</h2><ul class="plain">' + l.map(r => `<li>${esc(r[1])}</li>`).join('') + '</ul>' : ''; }
      Z.setTabs(host, 'view', st.view);
    };
    const pick = (id, focus) => {
      st.sel = id === st.sel ? null : id; map.render(); paint();
      if (o.hash) Z.quietHash(o.hash + (st.sel ? '-' + st.sel : ''));
      if (focus) { const b = st.sel ? $('[data-back]', host) : $('.side button', host); if (b) b.focus({ preventScroll: true }); }
      if (st.sel && window.innerWidth < 900) { const s = $('.side', host).getBoundingClientRect(); if (s.top > window.innerHeight - 140) window.scrollBy({ top: Math.min(s.top - window.innerHeight * 0.55, 420), behavior: Z.calm() ? 'auto' : 'smooth' }); }
    };
    host.addEventListener('click', e => {
      const v = e.target.closest('[data-view]'), g = e.target.closest('[data-g]'), p = e.target.closest('[data-pick]');
      if (v) { st.view = v.dataset.view; st.sel = null; map.render(); paint(); if (o.hash) Z.quietHash(o.hash); }
      else if (g) pick(g.dataset.g);
      else if (p) pick(p.dataset.pick, true);
      else if (e.target.closest('[data-back]')) pick(st.sel, true);
    });
    host.addEventListener('keydown', e => { const g = e.target.closest('[data-g]'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pick(g.dataset.g, true); } });
    host.addEventListener('pointerover', e => { const p = e.target.closest('[data-pick]'); $$('.gate.near', host).forEach(x => x.classList.remove('near')); if (p) { const t = $(`[data-g="${p.dataset.pick}"]`, host); if (t) t.classList.add('near'); } });
    paint();
    return { st };
  };
  Z.calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  Z.legend = '<details class="legend"><summary>How to read the altitudes</summary><ul><li>' + Z.alt('+120') + '<span>At 12,000 or higher</span></li><li>' + Z.alt('-100') + '<span>At 10,000 or lower</span></li><li>' + Z.alt('=100') + '<span>At 10,000</span></li><li>' + Z.alt('090/230') + '<span>Between 9,000 and FL230</span></li></ul><p>Same marks as an approach chart. On the maps, altitudes are in hundreds: 120 is 12,000. Letters in a box are the scratchpad letter.</p></details>';

  Z.groupKey = '<ul class="grpk"><li class="h">Aircraft groups</li>' + Z.groups.map(x => `<li><b>${x[0]}</b><span>${x[1]}</span></li>`).join('') + '</ul>';
  const shortFac = { s46: 'S46', p80: 'P80', geg: 'Spokane', eug: 'Eugene', mfr: 'Medford', mwh: 'Moses Lake', lmt: 'Kingsley', rdm: 'Redmond', zoa: 'Oakland', zlc: 'Salt Lake', zvr: 'Vancouver' };
  Z.pages.handoffs = {
    title: 'Handoffs', build(host, sub) {
      const key = Z.handoffs[sub[0]] ? sub[0] : 's46', H = Z.handoffs[key];
      host.innerHTML = `${Z.slim('Handoffs with Center', `<nav class="facs" aria-label="Facility">${Z.handoffOrder.map(k => `<a href="#handoffs-${k}" ${k === key ? 'aria-current="page"' : ''}>${shortFac[k]}</a>`).join('')}</nav>`)}
        <section class="sec first"><h2 class="${H.sub ? 'sub' : 'vh'}">${H.sub ? `${esc(H.name)}<small>${esc(H.sub)}</small>` : esc(H.name)}</h2><div class="gv"></div>${key === 's46' ? Z.groupKey : ''}${Z.legend}${Z.src(H.doc)}</section>`;
      Z.gateView($('.gv', host), { key, sel: sub[1], hash: 'handoffs-' + key });
    }
  };

  /* ---------------------------------------------------------------- commands */
  const cmdRow = (c, kind) => {
    const pic = kind === 'stars' ? Z.scopeStars : Z.scopeEram;
    let art = '';
    if (c.list) art = `<div class="ba">${Z.scopeList(c.list, 0)}<svg class="to" aria-hidden="true" width="16" height="16" viewBox="0 0 16 16"><path d="M3 1l10 7-10 7z"/></svg>${Z.scopeList(c.list, 1)}</div>`;
    else if (c.b && c.a) art = `<div class="ba">${pic(c.b)}<svg class="to" aria-hidden="true" width="16" height="16" viewBox="0 0 16 16"><path d="M3 1l10 7-10 7z"/></svg>${pic(c.a)}</div>`;
    return `<li class="cmd" id="cmd-${kind}-${c.id}"><div class="ct"><h3>${esc(c.n)}</h3>${Z.keys(c.k)}</div>${art}${c.x ? `<p>${esc(c.x)}</p>` : ''}</li>`;
  };
  Z.cmdRow = cmdRow;
  Z.findCmd = (kind, id) => { for (const g of Z[kind]) for (const c of g.c) if (c.id === id) return c; };
  const keyRow = l => `<ul class="fk">${l.map(([k, t]) => `<li>${Z.keys([k])}<span>${esc(t)}</span></li>`).join('')}</ul>`;
  const cmdTabs = [['stars', 'STARS'], ['eram', 'ERAM'], ['pads', 'Scratchpads'], ['release', 'Release lists'], ['crda', 'CRDA']];
  Z.pages.commands = {
    title: 'Commands', build(host, sub) {
      const k = cmdTabs.some(t => t[0] === sub[0]) ? sub[0] : 'stars';
      const nav = `<nav class="facs" aria-label="Command set">${cmdTabs.map(t => `<a href="#commands-${t[0]}" ${t[0] === k ? 'aria-current="page"' : ''}>${t[1]}</a>`).join('')}</nav>`;
      let b = '';
      if (k === 'stars' || k === 'eram') {
        b = `<section class="sec first"><h2>${k === 'stars' ? 'Function keys on a tower or TRACON scope' : 'Function keys on a Center scope'}</h2>${keyRow(Z.fkeys[k])}<nav class="jump" aria-label="Jump to">${Z[k].map((g, i) => `<a href="#commands-${k}-g${i}">${esc(g.g)}</a>`).join('')}</nav></section>` +
          Z[k].map((g, i) => `<section class="sec" id="grp-${i}"><h2>${esc(g.g)}</h2><ul class="cmds">${g.c.map(c => cmdRow(c, k)).join('')}</ul></section>`).join('') +
          `<p class="src">From the <a href="${Z.crcDocs[k]}" target="_blank" rel="noopener">CRC ${k.toUpperCase()} manual</a>, which has every command.</p>`;
      }
      if (k === 'pads') b = padsPage();
      if (k === 'release') b = releasePage();
      if (k === 'crda') b = crdaPage();
      host.innerHTML = Z.slim('Commands', nav) + b;
      if (k === 'pads') padsWire(host);
      const t = sub[1] && (sub[1][0] === 'g' && $('#grp-' + sub[1].slice(1), host) || $(`#cmd-${k}-${sub[1]}`, host));
      if (t) { setTimeout(() => t.scrollIntoView({ block: 'start' }), 30); if (t.classList.contains('cmd')) t.classList.add('found'); return true; }
    }
  };
  const gridList = (l, cls) => `<ul class="pads ${cls || ''}">${l.map(([a, t]) => `<li><b class="pad">${esc(a)}</b><span>${esc(t)}</span></li>`).join('')}</ul>`;
  function padsPage() {
    const ap = Z.approachPads;
    return `<section class="sec first"><h2>Build one</h2><div class="maker"><form class="mk" id="mk">
        <fieldset><legend>Departure</legend><label>Exit <select id="mk-e">${Z.exitLetters.map(e => `<option value="${e[0]}">${e[0]}: ${esc(e[1])}</option>`).join('')}</select></label><label>Filed altitude <input id="mk-a" inputmode="numeric" maxlength="3" value="340" aria-describedby="mk-h"></label><span id="mk-h" class="note">In hundreds</span></fieldset>
        <fieldset><legend>Arrival</legend><label>Approach <select id="mk-t">${ap.map(a => `<option value="${a[0]}">${esc(a[1])}</option>`).join('')}</select></label><label>Runway <input id="mk-r" maxlength="3" value="16R"></label></fieldset></form>
        <div class="mkout"><figure><div id="mk-o1"></div><figcaption id="mk-c1"></figcaption></figure><figure><div id="mk-o2"></div><figcaption id="mk-c2"></figcaption></figure></div></div></section>
      <section class="sec"><h2>SEA exit letters</h2><p class="lede">The letter, then the filed altitude in hundreds. Pick a direction to see the route and SID.</p><div class="dialhost"></div>${Z.src([275, 273])}</section>
      <section class="sec"><h2>Approach letters</h2>${gridList(ap)}<ul class="pads ex">${Z.approachExamples.map(e => `<li><b class="pad">${esc(e[0])}</b><span>${esc(e[1])}</span></li>`).join('')}</ul>${Z.src(271)}</section>
      <div class="cols"><section class="sec"><h2>S46 airport letters</h2>${gridList(Z.airportLetters, 'tight')}${Z.src(274)}</section><section class="sec"><h2>VFR and second pad</h2>${gridList(Z.vfrPads, 'tight')}${Z.src([275, 273])}</section></div>
      <section class="sec"><h2>Portland contractions</h2>${gridList(Z.p80Pads, 'tight')}${Z.src([295, 296])}</section>`;
  }
  function padsWire(host) {
    const go = () => {
      const e = $('#mk-e', host).value, a = $('#mk-a', host).value.replace(/\D/g, '').slice(0, 3), t = $('#mk-t', host).value, r = $('#mk-r', host).value.toUpperCase().replace(/[^0-9LCR]/g, '');
      const m = r.match(/^(\d{1,2})([LCR]?)$/), d = e.length > 1 ? e : e + (a ? a.padStart(3, '0') : ''), ap = t === 'V' && !m ? 'VA' : m ? t + (m[2] ? m[1].slice(-1) + m[2] : m[1].padStart(2, '0')) : t;
      const cap = (p, n) => `${Z.keys([{ t: p }, 'slew'])}<span>${esc(n)}</span>`;
      $('#mk-o1', host).innerHTML = Z.scopeStars({ own: 1, sp: d, hot: 'sp' }); $('#mk-c1', host).innerHTML = cap(d, Z.exitLetters.find(x => x[0] === e)[1] + (e.length > 1 ? ', letters only' : a ? ', filed ' + Z.altNum(a) : ''));
      $('#mk-o2', host).innerHTML = Z.scopeStars({ own: 1, sp: ap, hot: 'sp' }); $('#mk-c2', host).innerHTML = cap(ap, Z.approachPads.find(x => x[0] === t)[1] + (m ? ' ' + r : ''));
    };
    $('#mk', host).addEventListener('input', go); $('#mk', host).addEventListener('submit', e => e.preventDefault()); go();
    Z.seaDial($('.dialhost', host));
  }
  const releasePage = () => `<section class="sec first"><h2>Ask for a release, give a release</h2><ul class="cmds">${Z.stars.find(g => g.g === 'Releases').c.map(c => cmdRow(c, 'stars')).join('')}</ul></section>
    <section class="sec"><h2>List IDs</h2><div class="rds">${Z.rundown.map(([n, l]) => `<div><h3>${n}</h3>${gridList(l, 'tight')}</div>`).join('')}</div>${Z.src(316)}</section>`;
  const crdaPage = () => `<section class="sec first"><h2>Ghosts for the RNP arrivals</h2><p class="lede">From TJ's old IDS, not a ZSE document. Check them against CRC.</p>
      <ul class="cmds">${Z.stars.find(g => g.g === 'CRDA ghosts').c.map(c => cmdRow(c, 'stars')).join('')}</ul>
      <div class="crda">${Z.crda.map(c => `<article><h3>${esc(c.n)}</h3><p>Scratchpad needs ${c.pad.map(p => `<b class="pad">${p}</b>`).join(' or ')}</p><ul>${c.k.map(([t, s]) => `<li>${Z.keys(['F7', { t }, 'enter'])}<span>${esc(s)}</span></li>`).join('')}</ul><p class="note">${esc(c.x)}</p></article>`).join('')}</div></section>`;

  /* ---------------------------------------------------------------- airspace */
  const fnColor = { s46: { W: 'blue', E: 'blue', F: 'blue', D: 'blue', Y: 'orchid', A: 'orange', N: 'green', K: 'green', P: 'green' }, p80: { F: 'blue', N: 'green', D: 'orange', V: 'orchid' }, ctr: { A: 'green', B: 'orange', C: 'blue', D: 'orchid' } };
  Z.fnColor = fnColor;
  const airSpec = {
    s46: { geo: 'sound', c: [47.38, -122.40], rot: 15.5, nmW: 112, nmH: 118, max: 150, step: 10, start: 40 },
    p80: { geo: 'columbia', c: [45.53, -122.56], rot: 15, nmW: 92, nmH: 84, max: 150, step: 10, start: 40 },
    ctr: { geo: 'pnw', c: [44.62, -121.25], rot: 0, nmW: 600, nmH: 556, max: 400, step: 10, start: 250 }
  };
  Z.coverOf = (fac, k, open) => { let c = k, n = 0; while (c && !open.has(c) && n++ < 9) c = Z.cover[fac][c]; return c && open.has(c) ? c : null; };
  /* blocks at an altitude with the position that works them */
  Z.airAt = (fac, h, open) => {
    if (fac === 'ctr') return Z.sectorsAt(h).map(s => { const own = open(s.s, h); return { k: s.id, own, p: s.p, c: fnColor.ctr[(Z.center.find(x => x.id === own) || s).area] }; });
    const list = fac === 's46' ? Z.s46 : Z.p80, f = Z.flow[fac === 's46' ? 'sea' : 'pdx'];
    return list.filter(b => b.f === f && b.lo <= h && h <= b.hi).map(b => { if (b.k === 'Z') return { k: 'Z', own: 'S04', p: b.p, c: 'none' }; const own = Z.coverOf(fac, b.k, open); return { k: b.k, own: own || 'Center', p: b.p, c: own ? fnColor[fac][own] : 'none' }; });
  };
  const area = p => { let a = 0; for (let i = 0, n = p.length / 2, j = n - 1; i < n; j = i++) a += p[2 * j + 1] * p[2 * i] - p[2 * i + 1] * p[2 * j]; return Math.abs(a / 2) * 3600 * 0.68; };
  const heart = (m, p) => { // a point well inside the shape
    const q = m.pts(p), xs = q.map(a => a[0]), ys = q.map(a => a[1]), x0 = Math.max(8, Math.min(...xs)), x1 = Math.min(m.w - 8, Math.max(...xs)), y0 = Math.max(8, Math.min(...ys)), y1 = Math.min(m.h - 8, Math.max(...ys)); let b = null;
    const ins = (x, y) => { let c = false; for (let i = 0, j = q.length - 1; i < q.length; j = i++) if ((q[i][1] > y) !== (q[j][1] > y) && x < (q[j][0] - q[i][0]) * (y - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]) c = !c; return c; };
    const dist = (x, y) => { let d = 1e9; for (let i = 0, j = q.length - 1; i < q.length; j = i++) { const [ax, ay] = q[j], [bx, by] = q[i], l = (bx - ax) ** 2 + (by - ay) ** 2 || 1, t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / l)); d = Math.min(d, Math.hypot(x - ax - t * (bx - ax), y - ay - t * (by - ay))); } return d; };
    for (let i = 1; i < 14; i++) for (let j = 1; j < 14; j++) { const x = x0 + (x1 - x0) * i / 14, y = y0 + (y1 - y0) * j / 14; if (ins(x, y)) { const d = Math.min(dist(x, y), x, m.w - x, y, m.h - y); if (!b || d > b[2]) b = [x, y, d]; } }
    return b;
  };
  Z.heart = heart;
  function drawAir(m, fac, h, open, pt) {
    let o = ''; const L = Z.airAt(fac, h, open), labels = [];
    for (const b of L) { if (!m.seen(b.p)) continue; o += `<path class="air ${b.c}" d="${m.path(b.p, 1)}"/>`; const q = heart(m, b.p); if (q) labels.push([b, q, area(b.p)]); }
    const nearFields = fac === 'ctr' ? [['SEA', 47.449, -122.309], ['PDX', 45.589, -122.597], ['GEG', 47.620, -117.534], ['EUG', 44.124, -123.212], ['MFR', 42.374, -122.873], ['PSC', 46.265, -119.119], ['RDM', 44.254, -121.150], ['YKM', 46.568, -120.544], ['LMT', 42.156, -121.733]] : mapFields[fac];
    labels.sort((a, b) => b[1][2] - a[1][2]);
    const put = []; let t = '';
    const free = (x, y, w, hh) => put.every(r => Math.abs(r[0] - x) > (r[2] + w) / 2 + 2 || Math.abs(r[1] - y) > (r[3] + hh) / 2);
    for (const [b, q] of labels) {
      const big = q[2] > 24 ? 24 : q[2] > 13 ? 18 : 14, s = b.own === 'Center' ? 'Ctr' : fac === 'ctr' ? b.own : b.own, w = Z.tw(s, big, true);
      if (q[2] < 7 || !free(q[0], q[1], w, big)) continue;
      const fq = fac === 'ctr' && q[2] > 30 ? Z.sectors[b.own] && Z.sectors[b.own][0] : '';
      put.push([q[0], q[1] + (fq ? 8 : 0), Math.max(w, fq ? 54 : 0), big + (fq ? 18 : 0)]);
      t += `<text class="airn" x="${f1(q[0])}" y="${f1(q[1] + big * 0.36)}" text-anchor="middle" font-size="${big}">${s}</text>` + (fq ? `<text class="airf" x="${f1(q[0])}" y="${f1(q[1] + big * 0.36 + 16)}" text-anchor="middle" font-size="13">${fq}</text>` : '');
    }
    for (const [n, la, lo] of nearFields) { const [x, y] = m.xy(la, lo); if (x < 0 || y < 0 || x > m.w || y > m.h) continue; o += `<circle class="aptd" cx="${f1(x)}" cy="${f1(y)}" r="3"/>`; const w = Z.tw(n, 13); for (const [dx, dy] of [[6 + w / 2, 0], [-6 - w / 2, 0], [0, 13], [0, -13]]) if (free(x + dx, y + dy, w, 12)) { put.push([x + dx, y + dy, w, 12]); t += `<text class="aptn" x="${f1(x + dx)}" y="${f1(y + dy + 4.500)}" text-anchor="middle" font-size="13">${n}</text>`; break; } }
    if (pt) { const [x, y] = m.xy(pt[0], pt[1]); t += `<g class="probe"><circle cx="${f1(x)}" cy="${f1(y)}" r="9"/><path d="M${f1(x - 15)} ${f1(y)}h10M${f1(x + 5)} ${f1(y)}h10M${f1(x)} ${f1(y - 15)}v10M${f1(x)} ${f1(y + 5)}v10"/></g>`; }
    return `<rect class="hit" width="${m.w}" height="${m.h}"/>` + o + t + Z.north(m) + Z.scale(m, fac === 'ctr' ? 100 : 10);
  }
  /* what is above one spot, bottom to top: [[lo, hi, owner]] */
  Z.column = (fac, la, lo, open) => {
    const out = [], max = fac === 'ctr' ? 600 : 150, step = 1;
    for (let h = 0; h <= max; h += step) {
      let b = Z.airAt(fac, h, open).find(b => Z.inside(b.p, la, lo));
      if (!b && fac === 'ctr') for (const t in Z.tracon) if (Z.tracon[t].b.some(x => x.lo <= h && h <= x.hi && Z.inside(x.p, la, lo))) { b = { own: 'T:' + t, c: 'none' }; break; }
      const k = b ? b.own : '';
      const l = out[out.length - 1]; if (l && l[2] === k) l[1] = h; else out.push([h, h, k, b ? b.c : 'none']);
    }
    return out;
  };
  Z.airView = (host, o) => {
    const fac = o.fac, S = airSpec[fac], isC = fac === 'ctr';
    const all = isC ? null : Z.positions[fac].map(p => p[4]);
    const st = { h: o.h || +Z.store.get('alt-' + fac, S.start), combo: +Z.store.get('combo', 4), open: isC ? null : new Set((Z.store.get('open-' + fac, all.join('')) || all.join('')).split('')), pt: null };
    const open = () => isC ? Z.combos[st.combo].own : st.open;
    const pres = { s46: [['W', 'One'], ['WY', 'Two'], ['WEY', 'Three'], ['WEYA', 'Four'], [all && all.join(''), 'All']], p80: [['D', 'One'], ['DN', 'Two'], ['DNF', 'Three'], [all && all.join(''), 'All']] }[fac];
    host.innerHTML = `<div class="airtop">${isC ? Z.tabs('combo', Z.combos.map((c, i) => [i, c.n]), st.combo, 'Controllers on') : `<div class="open" role="group" aria-label="Open positions">${Z.positions[fac].map(p => `<button type="button" data-pos="${p[4]}" class="${fnColor[fac][p[4]]}" aria-pressed="false"><b>${p[4]}</b><span>${esc(p[1])}</span><span class="pf">${p[2]}</span><em></em></button>`).join('')}</div><div class="presets"><span>Controllers on</span>${Z.tabs('preset', pres.map(p => [p[0], p[1]]), '', 'Controllers on')}<p>${o.say || ''}</p></div>`}</div>
      <div class="split airs"><div class="mapcol"></div><aside class="side"><div class="altc"><label for="alt-${fac}">Altitude</label><output></output><input type="range" id="alt-${fac}" min="0" max="${S.max}" step="${S.step}" value="${st.h}"><div class="pm"><button type="button" data-step="-1" aria-label="Down 1,000 feet">Lower</button><button type="button" data-step="1" aria-label="Up 1,000 feet">Higher</button></div></div><div class="col" aria-live="polite"></div></aside></div>`;
    const map = Z.map($('.mapcol', host), Object.assign({ label: 'Airspace at the chosen altitude', draw: m => drawAir(m, fac, st.h, open(), st.pt), after: (m, el) => { host._m = m; } }, S));
    const name = k => k === '' ? 'Outside' : k.startsWith('T:') ? (Z.facNames[k.slice(2)] || { PSC: 'Spokane Approach', YKM: 'Spokane Approach', MFR: 'Cascade Approach', Bellingham: 'Bellingham' }[k.slice(2)] || k.slice(2)) : k === 'Center' ? 'Center' : /^S?\d\d$/.test(k) ? 'S' + k.replace('S', '') : Z.posBy(fac, k)[1];
    const colr = () => {
      const el = $('.col', host);
      if (!st.pt) { el.innerHTML = `<p class="note">${isC ? esc(Z.combos[st.combo].text) + ' ' : ''}Press anywhere on the map to see who has each altitude over that spot.</p>`; return; }
      const c = []; for (const x of Z.column(fac, st.pt[0], st.pt[1], open()).filter(x => x[2] !== '' || x[1] - x[0] > 9)) { const l = c[c.length - 1]; if (l && l[2] === x[2] && x[0] - l[1] < 11) l[1] = x[1]; else c.push(x); }
      el.innerHTML = `<h3>Over this spot</h3><ol class="stack">${c.slice().reverse().map(x => `<li class="${x[3]}${st.h >= x[0] && st.h <= x[1] ? ' now' : ''}"><span class="sr">${x[0] === 0 ? 'Surface' : Z.altNum(x[0] % 10 === 1 ? x[0] - 1 : x[0])} to ${x[1] >= 600 ? 'unlimited' : Z.altNum(x[1] % 10 === 9 ? x[1] + 1 : x[1])}</span><b>${esc(name(x[2]))}</b></li>`).join('')}</ol>`;
    };
    const paint = redraw => {
      $('output', host).textContent = st.h === 0 ? 'Surface' : Z.altNum(st.h); $('input', host).value = st.h;
      if (!isC) $$('[data-pos]', host).forEach(b => { const k = b.dataset.pos, on = st.open.has(k), c = Z.coverOf(fac, k, st.open); b.setAttribute('aria-pressed', on); $('em', b).textContent = on ? '' : c ? c + ' has it' : 'Center has it'; });
      if (!isC) Z.setTabs(host, 'preset', all.filter(k => st.open.has(k)).join('') === all.join('') ? all.join('') : [...pres].map(p => p[0]).find(p => p.length === st.open.size && p.split('').every(k => st.open.has(k))) || '');
      else Z.setTabs(host, 'combo', String(st.combo));
      if (redraw) map.render(); colr();
    };
    const setH = h => { st.h = Math.max(0, Math.min(S.max, h)); Z.store.set('alt-' + fac, st.h); paint(true); };
    host.addEventListener('input', e => { if (e.target.type === 'range') setH(+e.target.value); });
    host.addEventListener('click', e => {
      const p = e.target.closest('[data-pos]'), s = e.target.closest('[data-step]'), c = e.target.closest('[data-combo]'), r = e.target.closest('[data-preset]'), over = e.target.closest('.map .over');
      if (p) { const k = p.dataset.pos; if (st.open.has(k)) st.open.delete(k); else st.open.add(k); }
      else if (s) return setH(st.h + S.step * +s.dataset.step);
      else if (c) { st.combo = +c.dataset.combo; Z.store.set('combo', st.combo); }
      else if (r) st.open = new Set(r.dataset.preset.split(''));
      else if (over) { const q = over.getBoundingClientRect(); st.pt = host._m.ll(e.clientX - q.left, e.clientY - q.top); }
      else return;
      if (!isC) Z.store.set('open-' + fac, [...st.open].join(''));
      paint(true);
    });
    host.addEventListener('zse-online', e => { // fill from the live list
      const on = e.detail; if (isC) return; const k = Z.positions[fac].filter(p => on.some(c => c.frequency === p[2] && /_(APP|DEP)$/.test(c.callsign))).map(p => p[4]);
      if (k.length) { st.open = new Set(k); paint(true); }
    });
    paint(false);
    return { setH };
  };
  Z.pages.airspace = {
    title: 'Airspace', build(host, sub) {
      const k = ['s46', 'p80', 'ctr'].includes(sub[0]) ? sub[0] : 's46', n = { s46: 'S46', p80: 'P80', ctr: 'Center' };
      host.innerHTML = `${Z.slim('Who has the airspace', `<nav class="facs" aria-label="Facility">${Object.keys(n).map(x => `<a href="#airspace-${x}" ${x === k ? 'aria-current="page"' : ''}>${n[x]}</a>`).join('')}</nav>`)}<section class="sec first"><div class="av"></div>${Z.src(k === 's46' ? [274] : k === 'p80' ? [295] : [206])}<p class="src">Shapes: ${k === 'ctr' ? '<a href="https://github.com/lennycolton/vatglasses-data" target="_blank" rel="noopener">VATGlasses</a>' : '<a href="https://github.com/mmp/vice" target="_blank" rel="noopener">vice</a>'}, checked against the SOP figures.</p></section>`;
      Z.airView($('.av', host), { fac: k, say: k === 'ctr' ? '' : Z.flowName(k === 's46' ? 'sea' : 'pdx') + '. Close a position and see who picks it up.' });
    }
  };

  /* ---------------------------------------------------------------- wake */
  Z.pages.wake = {
    title: 'Wake', build(host) {
      const W = Z.wake, st = { a: 'B', b: 'F', on: 'final' };
      host.innerHTML = `${Z.slim('Wake spacing')}<section class="sec first"><div class="wk"><div class="wp"></div><div class="wsel"><fieldset><legend>In front</legend><div class="wb" data-w="a"></div></fieldset><fieldset><legend>Behind</legend><div class="wb" data-w="b"></div></fieldset></div></div>
        ${Z.tabs('on', [['final', 'On approach'], ['behind', 'Directly behind']], st.on, 'Which table')}<div class="wt"></div><p class="lede">Terminal only, in miles. An empty box means no wake minimum, so use radar separation. A type with no wake category (NOWGT) needs 10 miles.</p>
        <p class="src">From <a href="${W.url}" target="_blank" rel="noopener">FAA JO 7110.65BB, 5-5-4</a></p></section>
        <section class="sec"><h2>En route</h2><table class="wen"><thead><tr><th scope="col">In front</th><th scope="col">Behind</th><th scope="col">Miles</th></tr></thead><tbody>${W.enroute.map((r, i, a) => `<tr><th scope="row">${esc(r[0])}</th><td>${esc(r[1])}</td><td><b>${r[2]}</b></td></tr>`).join('')}</tbody></table><p class="lede">CWT categories are for the terminal. Center uses heavy, large and small.</p></section>`;
      const paint = () => {
        const nm = (W[st.on][st.a] || {})[st.b];
        $('.wp', host).innerHTML = ''; Z.fig($('.wp', host), w => Z.wakePic(w, st.a, st.b, nm));
        for (const k of ['a', 'b']) $(`[data-w="${k}"]`, host).innerHTML = W.cats.map(c => `<button type="button" data-c="${c}" aria-pressed="${st[k] === c}"><b>${c}</b><span>${esc(W.names[c])}</span><small>${esc(W.eg[c])}</small></button>`).join('');
        $('.wt', host).innerHTML = `<table class="wm"><thead><tr><td></td>${W.cats.map(c => `<th scope="col" class="${c === st.b ? 'on' : ''}">${c}</th>`).join('')}</tr></thead><tbody>${W.cats.slice(0, 6).map(a => `<tr><th scope="row" class="${a === st.a ? 'on' : ''}">${a}</th>${W.cats.map(b => { const v = (W[st.on][a] || {})[b]; return `<td class="n${v ? Math.floor(v) : 0}${a === st.a && b === st.b ? ' on' : ''}"><button type="button" data-ab="${a}${b}" aria-label="${b} behind ${a}: ${v ? v + ' miles' : 'no minimum'}">${v || ''}</button></td>`; }).join('')}</tr>`).join('')}</tbody><caption>Leader down the side, follower across the top</caption></table>`;
        Z.setTabs(host, 'on', st.on);
      };
      host.addEventListener('click', e => { const c = e.target.closest('[data-c]'), t = e.target.closest('[data-ab]'), o = e.target.closest('[data-on]'); if (c) st[c.parentNode.dataset.w] = c.dataset.c; else if (t) { st.a = t.dataset.ab[0]; st.b = t.dataset.ab[1]; } else if (o) st.on = o.dataset.on; else return; paint(); });
      paint();
    }
  };
})();
