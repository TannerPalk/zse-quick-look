/* Gate maps for SEA and PDX: every gate on a close-up, colored by airline, or by fit once an aircraft is picked. */
(function () {
  'use strict';
  const Z = window.ZSE, $ = Z.$, $$ = Z.$$, esc = Z.esc, f1 = n => (+n).toFixed(1), R = Math.PI / 180;
  /* nose at 0,0, tail down, one unit of wingspan */
  const PLANE = 'M0 0C.04 .02 .056 .08 .056 .16V.36L.5 .63V.71L.056 .58V.88L.2 .98V1.04L0 1L-.2 1.04V.98L-.056 .88V.58L-.5 .71V.63L-.056 .36V.16C-.056 .08 -.04 .02 0 0Z';
  const METERS = { KSEA: 4.609, KPDX: 4.504 }, EG = { 79: 'CRJ', 118: '737, A320, A321, E175, Dash 8', 171: '757, 767, MD-11', 213: '777, 787, A330, A350, 747-400', 262: 'A380, 747-8' };
  const top = g => Math.max(g[4], g[5]), fit = (g, a) => !a ? '' : top(g) && a[1] <= top(g) + 0.5 ? 'fits' : g[4] ? 'shut' : 'idk';
  const who = g => g[7].map(k => Z.airlines[k][0]).join(', ').replace(', International', ', international');
  const size = g => g[4] && g[5] > g[4] ? `Up to ${Math.round(g[5])} ft` : g[4] ? `Up to ${g[4]} ft` : g[5] ? `At least ${Math.round(g[5])} ft` : 'No size found';
  const tell = g => {
    const eg = g[4] && g[5] <= g[4] ? ` (${EG[g[4]]})` : '';
    return `<b>${g[0]}</b><span><i class="gd ${g[7][0]}"></i>${esc(who(g))}</span><span>${size(g)}${eg}</span>${g[6] ? `<span>On Dec 22: ${esc(g[6])}</span>` : ''}${g[9] ? `<span>Signed as ${g[9]} plus a letter</span>` : ''}${g[8] ? `<span>Other stops: ${esc(g[8])}</span>` : ''}`;
  };

  /* the section's markup. id: KSEA or KPDX */
  Z.gateSec = (id, note, docs) => {
    const n = id.slice(1).toLowerCase(), G = Z.gates[id], al = Object.keys(Z.airlines).filter(k => G.some(g => g[7].includes(k)));
    return Z.sec('gates', 'Gate maps', `<div class="gbar"><div class="spk"><label for="gtf-${n}">Aircraft</label><select id="gtf-${n}"><option value="">None, show airlines</option>${Z.spans.map(s => `<option value="${esc(s[0])}">${esc(s[0])} (${Math.round(s[1])} ft)</option>`).join('')}</select></div><div class="gal" role="group" aria-label="Show one airline">${al.map(k => `<button type="button" data-al="${k}" aria-pressed="false"><i class="gd ${k}"></i>${Z.airlines[k][0]}</button>`).join('')}</div></div>
      <p class="gkey" aria-live="polite"></p>
      <div class="ggr ${n}">${Z.gateViews[id].map(v => `<figure class="gfg"><figcaption><h3>${v[1]}</h3></figcaption><div class="gsc"><div class="aer" style="aspect-ratio:${v[2][2]}/${v[2][3]}"><img class="hd" src="assets/fields/${id.toLowerCase()}-gates-${v[0].toLowerCase()}.jpg" loading="lazy" alt="${esc(v[1])} at ${id.slice(1)} from above, north up. The gates are listed in the table below."><div class="aov gov" data-v="${v[0]}"></div></div></div><p class="gi hint" aria-live="polite">Tap a gate for its airline and size.<span class="phn">Slide the map sideways for the rest.</span></p></figure>`).join('')}</div>
      ${id === 'KSEA' ? '<div class="cgo"><h3>Cargo stands</h3><ul></ul></div>' : ''}
      <details class="gtb"><summary>All ${G.length} gates as a list</summary><div class="tw"><table class="tbl"><thead><tr><th>Gate</th><th>Usually</th><th>Largest</th><th>There on Dec 22</th></tr></thead><tbody>${G.map(g => `<tr data-g="${g[0]}"><th scope="row">${g[0]}${g[9] ? ` <small>${g[9]}</small>` : ''}</th><td>${esc(who(g))}</td><td>${size(g)}</td><td>${esc(g[6]) || ''}</td></tr>`).join('')}</tbody></table></div></details>${note}`, docs);
  };

  function draw(id, v, w, st) {
    const C = v[2], k = w / C[2], h = Math.round(C[3] * k), at = (x, y) => [(x - C[0]) * k, (y - C[1]) * k], small = w < 460, fs = small ? 11.5 : 13; let s = '', top2 = '';
    s += `<g transform="translate(${f1(-C[0] * k)} ${f1(-C[1] * k)}) scale(${k.toFixed(4)})">${Z.gateBuild[id].map(d => `<path class="gbd" d="${d}"/>`).join('')}</g>`;
    const G = Z.gates[id].filter(g => v[0].includes(g[10])), put = [], P = [];
    for (const g of G) {
      const [x, y] = at(g[1], g[2]), b = g[3], sp = top(g) || 118, q = sp * 0.3048 / METERS[id] * k, f = fit(g, st.ac), dim = st.al && !g[7].includes(st.al), sx = Math.sin(b * R), cy = -Math.cos(b * R), c = st.ac ? f : g[7][0];
      P.push({ g, x, y, sx, cy, q, sp, c, dim });
    }
    P.sort((a, b) => b.q - a.q || (a.g[9] && /^C/.test(a.g[0]) ? -1 : 0));
    for (const p of P) {
      const on = st.sel === p.g[0];
      s += `<g class="gt ${p.c}${p.dim ? ' dim' : ''}${on ? ' on' : ''}${top(p.g) ? '' : ' un'}" data-g="${p.g[0]}"><path class="gpl" vector-effect="non-scaling-stroke" transform="translate(${f1(p.x)} ${f1(p.y)}) rotate(${p.g[3] + 180}) scale(${p.q.toFixed(2)})" d="${PLANE}"/>`;
      if (p.q > 21 && !p.g[9]) s += `<text class="gal2" x="${f1(p.x + p.sx * p.q * 0.55)}" y="${f1(p.y + p.cy * p.q * 0.55 + 3.500)}" text-anchor="middle" font-size="${small ? 9.5 : 11}">${p.g[7][0] === 'XX' ? '' : p.g[7][0]}</text>`;
      s += '</g>';
    }
    /* names on the buildings first, so gate numbers keep off them */
    for (const [t, x, y, a, sg] of Z.gateNames[id]) {
      if (a !== v[0]) continue; const [p, q] = at(x, y), z = small ? 12.5 : 15;
      if (sg) top2 += `<text class="gsg" x="${f1(p)}" y="${f1(q)}" text-anchor="middle" font-size="${z}">${t}</text><text class="gsg" x="${f1(p)}" y="${f1(q + (small ? 11 : 14))}" text-anchor="middle" font-size="${small ? 9 : 11.5}">${sg}</text>`;
      else { top2 += `<text class="gnm" x="${f1(p)}" y="${f1(q + 5)}" text-anchor="middle" font-size="${z}">${t}</text>`; put.push([p, q, Z.tw(t, z, true) + 4, z + 4]); }
    }
    /* gate numbers go on the building side of the nose. Each is placed, then nudged against the others, and gets a line back to its plane if it had to move */
    const th = fs + 4, cost = (p, X, Y) => {
      let c = 0; for (const z of put) { const a = (z[2] + p.tw) / 2 - Math.abs(z[0] - X), b = (z[3] + th) / 2 - Math.abs(z[1] - Y); if (a > 0 && b > 0) c += 60 + a * b; }
      for (const o of P) { if (o !== p && o.L) { const a = (o.tw + p.tw) / 2 + 1 - Math.abs(o.L[0] - X), b = th + 1 - Math.abs(o.L[1] - Y); if (a > 0 && b > 0) c += 60 + a * b; } for (const t of [0.12, 0.45, 0.8]) { const a = p.tw / 2 + o.q * 0.1 - Math.abs(o.x + o.sx * o.q * t - X), b = th / 2 + o.q * 0.1 - Math.abs(o.y + o.cy * o.q * t - Y); if (a > 0 && b > 0) c += o === p ? 30 : 45; } }
      return c;
    };
    for (const p of P) { p.tw = Z.tw(p.g[0], fs, true) + 6; p.base = 3 + Math.abs(p.sx) * p.tw / 2 + Math.abs(p.cy) * th / 2; }
    for (let pass = 0; pass < 4; pass++) for (const p of P) {
      let best = 1e9, L = null;
      for (let d = 0; d <= 44; d += 4) for (let e = -24; e <= 24; e += 4) {
        const X = Math.max(p.tw / 2 + 1, Math.min(w - p.tw / 2 - 1, p.x - p.sx * (p.base + d) - p.cy * e)), Y = Math.max(th / 2 + 1, Math.min(h - th / 2 - 1, p.y - p.cy * (p.base + d) + p.sx * e)), c = cost(p, X, Y) + d * 0.9 + Math.abs(e) * 1.2;
        if (c < best) { best = c; L = [X, Y, d + Math.abs(e)]; }
      }
      p.L = L;
    }
    for (const p of P) if (p.L[2] > 9) s += `<path class="gld ${p.c}${p.dim ? ' dim' : ''}" d="M${f1(p.x)} ${f1(p.y)}L${f1(p.L[0])} ${f1(p.L[1])}"/>`;
    for (const p of P) {
      const t = p.g[0], [X, Y] = p.L;
      s += `<g class="gn ${p.c}${p.dim ? ' dim' : ''}${st.sel === t ? ' on' : ''}" data-g="${t}"><rect x="${f1(X - p.tw / 2)}" y="${f1(Y - th / 2)}" width="${f1(p.tw)}" height="${f1(th)}" rx="3"/><text x="${f1(X)}" y="${f1(Y + fs * 0.36)}" text-anchor="middle" font-size="${fs}">${t}</text></g>`;
    }
    return Z.svg(w, h, s + top2, '');
  }

  Z.gateGo = (host, id) => {
    const box = $('#gates', host), n = id.slice(1).toLowerCase(), sel = $('#gtf-' + n, box), other = $('#twf-k' + n, host), st = { ac: null, al: '', sel: '' }, G = Z.gates[id];
    const figs = $$('.gov', box).map(o => Z.fig(o, w => draw(id, Z.gateViews[id].find(v => v[0] === o.dataset.v), w, st)));
    const paint = () => {
      const a = st.ac, c = s => G.filter(g => fit(g, a) === s).length, tk = (k, t) => `<span class="gk ${k}"><i></i>${t}</span>`;
      $('.gkey', box).innerHTML = a ? tk('fits', `Fits, ${c('fits')} gates`) + tk('shut', `Too big, ${c('shut')}`) + (c('idk') ? tk('idk', `Not confirmed, ${c('idk')}`) : '') : 'Each plane is drawn to the widest wingspan its gate takes, in the color of the airline that usually parks there. Dashed means no size was found. Pick an aircraft to see where it fits.';
      const cg = $('.cgo ul', box); if (cg) cg.innerHTML = Z.cargoStands.map(([r, L]) => `<li><b>${r}</b>${L.map(([t, m]) => { const lim = r === 'Cargo 4' ? Math.min(m, 168) : m; return `<span class="${a ? (a[1] <= lim + 0.5 ? 'fits' : 'shut') : ''}"><b>${t}</b> ${lim} ft</span>`; }).join('')}</li>`).join('');
      for (const f of figs) f.render();
    };
    const pick = v => { Z.store.set('ac', v); st.ac = Z.spans.find(s => s[0] === v) || null; sel.value = v; paint(); };
    sel.addEventListener('change', () => { if (other && other.value !== sel.value) { other.value = sel.value; other.dispatchEvent(new Event('change', { bubbles: true })); } else pick(sel.value); });
    if (other) other.addEventListener('change', () => pick(other.value));
    box.addEventListener('click', e => {
      const b = e.target.closest('[data-al]'), g = e.target.closest('svg [data-g]');
      if (b) { st.al = st.al === b.dataset.al ? '' : b.dataset.al; for (const x of $$('[data-al]', box)) x.setAttribute('aria-pressed', x.dataset.al === st.al); paint(); }
      else if (g) { st.sel = g.dataset.g; const p = $('.gi', g.closest('.gfg')); p.classList.remove('hint'); p.innerHTML = tell(G.find(z => z[0] === st.sel)); for (const f of figs) f.render(); }
    });
    pick((Z.spans.find(s => s[0] === Z.store.get('ac', '')) || [''])[0]);
  };
  Z.gateTell = g => `${who(g)}. ${size(g)}${g[4] && g[5] <= g[4] ? ` (${EG[g[4]]})` : ''}`;
})();
