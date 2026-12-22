/* Live weather: METARs and ATIS from VATSIM, the real D-ATIS from atis.info, forecasts and Center Weather Advisories
   from the National Weather Service. This file reads them, keeps them fresh and draws them. Rules and stations are in data/wx.js. */
(function () {
  'use strict';
  const Z = window.ZSE, $ = Z.$, $$ = Z.$$, esc = Z.esc, f1 = n => (+n).toFixed(1), S = Z.wxSample, R = Math.PI / 180;
  const W = Z.wx = { metar: {}, datis: {}, vatis: {}, on: null, taf: {}, cwa: null, got: {}, bad: {}, sample: false, done: false };
  const now = () => W.sample ? Date.parse(S.at) : Date.now();
  const num = n => n.toLocaleString('en-US');

  /* ---------------------------------------------------------------- times */
  const z2 = n => String(n).padStart(2, '0');
  const zt = t => { const d = new Date(t); return z2(d.getUTCHours()) + z2(d.getUTCMinutes()) + 'Z'; };
  /* day, hour and minute from a report to a time, taking the closest one to ref */
  const at = (dd, hh, mm, ref) => { const d = new Date(ref); let b = 0, bd = 1e15; for (const k of [-1, 0, 1]) { const t = Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + k, dd, hh, mm); if (Math.abs(t - ref) < bd) { bd = Math.abs(t - ref); b = t; } } return b; };
  const hhmm = (s, ref) => { const d = new Date(ref); let t = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), +s.slice(0, 2), +s.slice(2)); if (t > ref + 1200000) t -= 86400000; return t; };
  const ago = t => { const m = Math.max(0, Math.round((now() - t) / 60000)); return m < 1 ? 'just now' : m < 100 ? m + ' min old' : m < 2880 ? Math.round(m / 60) + ' hours old' : Math.round(m / 1440) + ' days old'; };

  /* ---------------------------------------------------------------- one weather report. Works on a METAR, a forecast group and the front of an ATIS */
  const WX = { DZ: 'drizzle', RA: 'rain', SN: 'snow', SG: 'snow grains', IC: 'ice crystals', PL: 'ice pellets', GR: 'hail', GS: 'small hail', UP: 'precipitation', BR: 'mist', FG: 'fog', FU: 'smoke', VA: 'volcanic ash', DU: 'dust', SA: 'sand', HZ: 'haze', SQ: 'squalls', FC: 'funnel cloud', SS: 'sandstorm', DS: 'dust storm' };
  const DS = { MI: 'shallow ', PR: 'partial ', BC: 'patches of ', DR: 'low drifting ', BL: 'blowing ', SH: '', TS: 'thunderstorm ', FZ: 'freezing ' };
  const wxRe = new RegExp('(?:^|\\s)([-+]|VC)?(MI|PR|BC|DR|BL|SH|TS|FZ)?((?:' + Object.keys(WX).join('|') + '){0,3})(?=\\s|$)', 'g');
  const cat = (c, v) => c < 500 || v < 1 ? 'LIFR' : c < 1000 || v < 3 ? 'IFR' : c <= 3000 || v <= 5 ? 'MVFR' : 'VFR';
  function read(raw) {
    const m = ' ' + String(raw || '').split(/\sRMK\b/)[0].replace(/\([^)]*\)/g, ' ') + ' ', r = { raw, sky: [], wx: [], rvr: null, rvrs: [], ceil: 99999, vis: 10, d: null, s: 0, g: 0 };
    const w = m.match(/\s(\d{3}|VRB)(\d{2,3})(?:G(\d{2,3}))?KT\b/); if (w) { r.d = w[1] === 'VRB' ? 'VRB' : +w[1]; r.s = +w[2]; r.g = w[3] ? +w[3] : 0; } else r.nowind = 1;
    const vv = m.match(/\s(?:(\d+) )?([MP])?(?:(\d+)\/(\d+)|(\d+))SM/); if (vv) { r.vis = vv[5] ? +vv[5] : +(vv[1] || 0) + vv[3] / vv[4]; r.vt = (vv[2] === 'M' ? 'below ' : '') + (vv[5] || (vv[1] ? vv[1] + ' ' : '') + vv[3] + '/' + vv[4]) + (vv[2] === 'P' || r.vis >= 10 ? '+' : ''); if (vv[2] === 'P') r.vis += 1; } else r.novis = 1;
    for (const x of m.matchAll(/\sR(\d{2}[LRC]?)\/([PM]?)(\d{4})(?:V([PM]?)(\d{4}))?FT/g)) { r.rvrs.push({ r: x[1], lo: (x[2] === 'M' ? 'below ' : '') + num(+x[3]) + (x[2] === 'P' ? '+' : ''), hi: x[5] ? num(+x[5]) + (x[4] === 'P' ? '+' : '') : '' }); const n = +x[3] - (x[2] === 'M' ? 1 : 0); r.rvr = r.rvr == null ? n : Math.min(r.rvr, n); }
    for (const x of m.matchAll(/\s(FEW|SCT|BKN|OVC|VV)(\d{3})(CB|TCU)?/g)) { const h = +x[2] * 100; r.sky.push({ c: x[1], h, cb: x[3] || '' }); if (/BKN|OVC|VV/.test(x[1])) r.ceil = Math.min(r.ceil, h); }
    r.clear = /\s(CLR|SKC|NSC|CAVOK)\b/.test(m); r.nosky = !r.sky.length && !r.clear;
    for (const x of m.replace(/\sR\d{2}[LRC]?\/\S+/g, ' ').matchAll(wxRe)) { if (!x[2] && !x[3]) continue; const p = (x[3].match(/../g) || []).map(k => WX[k]); let t = (DS[x[2]] || '') + p.join(' and '); if (x[2] === 'SH') t = p.length ? p.join(' and ') + ' showers' : 'showers'; if (x[2] === 'TS') t = 'thunderstorm' + (p.length ? ' with ' + p.join(' and ') : ''); r.wx.push((x[1] === '-' ? 'light ' : x[1] === '+' ? 'heavy ' : '') + t.trim() + (x[1] === 'VC' ? ' nearby' : '')); }
    const t = m.match(/\s(M?\d{2})\/(M?\d{2})?\s/); if (t) { r.t = +t[1].replace('M', '-'); r.dp = t[2] ? +t[2].replace('M', '-') : null; }
    const a = m.match(/\sA(\d{4})\b/); if (a) r.alt = a[1].slice(0, 2) + '.' + a[1].slice(2);
    const o = m.match(/\s(\d{2})(\d{2})(\d{2})Z\s/); if (o) r.at = at(+o[1], +o[2], +o[3], now());
    r.cat = cat(r.ceil, r.vis); r.none = r.novis && r.nosky; return r;
  }
  Z.wxRead = read; Z.metarWind = m => { const r = read(m); return r.nowind ? null : { d: String(r.d), s: r.s, g: r.g }; };
  const ftw = h => h >= 18000 ? 'FL' + Math.round(h / 100) : num(h);
  /* a real ATIS gives wind from magnetic north, a METAR from true north. Variation here is about 15 degrees east */
  const VAR = 15, tru = r => r.mag && typeof r.d === 'number' ? (r.d + VAR) % 360 : r.d;
  const windT = r => r.nowind ? 'Not reported' : !r.s ? 'Calm' : (r.d === 'VRB' ? 'Variable' : Z.pad3(r.d || 360) + '°') + ' at ' + r.s + (r.g ? ', gusts ' + r.g : '');
  const windS = r => r.nowind ? '' : !r.s ? 'Calm' : (r.d === 'VRB' ? 'VRB' : Z.pad3(r.d || 360)) + '/' + r.s + (r.g ? 'G' + r.g : '');
  const ceilT = r => r.ceil < 99999 ? num(r.ceil) : r.nosky ? 'Not reported' : 'None';
  const visT = r => r.novis ? 'Not reported' : r.vt + (r.vis > 1 || r.vt === '10+' ? ' miles' : ' mile');

  /* ---------------------------------------------------------------- plain words for ATIS shorthand */
  const PL = { CLSD: 'closed', OTS: 'out of service', RWY: 'runway', RWYS: 'runways', RY: 'runway', RYS: 'runways', TWY: 'taxiway', TWYS: 'taxiways', BTN: 'between', ARPT: 'airport', ACFT: 'aircraft', EFCT: 'effect', INFO: 'information', ADZYS: 'advisories', ADZY: 'advisory', WX: 'weather', HAZD: 'hazardous', AVBL: 'available', FM: 'from', APCH: 'approach', APCHS: 'approaches', DEP: 'departure', DEPS: 'departures', DEPG: 'departing', DEPTG: 'departing', PARA: 'parallel', SIMUL: 'simultaneous', EXP: 'expect', TWR: 'tower', FREQ: 'frequency', GND: 'ground', LGTS: 'lights', LGTD: 'lit', UNLGTD: 'unlit', OBST: 'obstruction', VICINITY: 'near the', VCNTY: 'near the', INOP: 'not working', CONST: 'construction', RQRD: 'required', AUTH: 'authorized', NA: 'not available', ADVS: 'advise', ADVSD: 'advised', MAINT: 'maintenance', EQUIP: 'equipment', PERS: 'people', ADJ: 'next to', LTD: 'limited', TIL: 'until', THRU: 'through', FSS: 'Flight Service', BA: 'braking action', LLWS: 'low level wind shear', RAMP: 'ramp' };
  const KEEP = /^(ILS|LOC|DME|VOR|REIL|PAPI|VASI|MALSR|ALSF|RNAV|RVR|ASDE|[A-Z]?\d.*|\d.*|[A-Z])$/, SM = /^(THE|FOR|AND|ALL|ARE|OUT|NOT|YOU|USE|WET|DRY|ICE|OFF|HAS|MAY|ANY|PER|ITS|BUT|ONE|TWO|NEW|END|DUE|LOW|CAN|IN|ON|OF|TO|AT|IS|BE|OR|BY|AS|IF|NO|UP|WITH)$/;
  const plain = s => { const t = s.trim().split(/\s+/).map(w => { const p = w.match(/^(.*?)([,;:]*)$/), k = p[1]; return (PL[k] || (KEEP.test(k) ? k : SM.test(k) || k.length > 3 ? k.toLowerCase() : k)) + p[2]; }).join(' '); return t.charAt(0).toUpperCase() + t.slice(1); };

  /* ---------------------------------------------------------------- an ATIS */
  const RW = /\bR(?:W)?YS?\s*(\d{1,2}[LRC]?(?:\s*(?:,|AND|&|\/|OR)\s*(?:R(?:W)?YS?\s*)?\d{1,2}[LRC]?\b)*)/g;
  const rws = s => { const o = []; for (const m of s.matchAll(RW)) for (const n of m[1].match(/\d{1,2}[LRC]?/g)) { const k = /^\d(?!\d)/.test(n) && n.length < 3 && /[LRC]/.test(n) ? '0' + n : n; if (!o.includes(k)) o.push(k); } return o; };
  const put = (l, x) => { for (const n of x) if (!l.includes(n)) l.push(n); };
  function shut(p, out) {
    const b = p.match(/\b(?:BTN|BETWEEN)\s+(.+?)\s+AND\s+(.+?)(?:\s+(?:CLSD|CLOSED)\b|$)/), ref = s => { const r = s.match(/^R(?:W)?YS?\s*(\d{1,2}[LRC]?)/), t = s.match(/^(?:TWY\s+)?([A-Z]\d{0,2})\b/); return r ? { r: r[1], t: r[1] } : t ? { w: t[1], t: t[1] } : { t: plain(s) }; };
    const head = b ? p.slice(0, b.index) : p, L = [];
    if (/^\s*R(?:W)?YS?\b/.test(head)) for (const n of rws(head)) L.push({ r: 1, n });
    else { const t = head.match(/^\s*TWYS?\s+((?:[A-Z]\d{0,2}\b(?:\s*(?:,|AND|&)\s*)?)+)/); if (t) for (const n of t[1].match(/[A-Z]\d{0,2}\b/g).filter(x => x !== 'AND')) L.push({ n }); }
    if (!L.length) return false; for (const c of L) { if (b) { c.a = ref(b[1]); c.b = ref(b[2]); } out.push(c); } return true;
  }
  function atis(text, code, time) {
    const T = String(text || '').toUpperCase().replace(/\s+/g, ' ').trim(), A = { raw: T, code: code || '', arr: [], dep: [], brief: [], type: '', shut: [], say: [], tower: [], flow: [], stop: [] };
    const h = T.match(/\bINFO(?:RMATION)?\s+([A-Z])\b/); if (!A.code && h) A.code = h[1];
    const tm = T.match(/\b(\d{4})Z\b/); A.time = time && /^\d{4}$/.test(time) ? time : tm ? tm[1] : ''; A.special = /\d{4}Z SPECIAL/.test(T); if (A.time) A.at = hhmm(A.time, now());
    const body = T.replace(/\.*\s*(?:\.\.\.)?\s*(?:ADVS|ADVISE)\s+(?:YOU HAVE|ON INITIAL|CONTROLLER|ATC).*$/, '.'), am = body.match(/\bA\d{4}\b(?:\s*\([^)]*\))?(?:\s*RMK\b[^.]*)?\.?/), wxp = am ? body.slice(0, am.index + am[0].length) : body.slice(0, 160), rest = am ? body.slice(am.index + am[0].length) : body;
    A.wx = read(wxp);
    const cut = rest.search(/\b(?:NOTAMS?|NOTICES? TO (?:AIRMEN|AIR MISSIONS))\b/), ops = cut < 0 ? rest : rest.slice(0, cut), nt = cut < 0 ? '' : rest.slice(cut).replace(/^(?:NOTAMS?|NOTICES? TO (?:AIRMEN|AIR MISSIONS))[.:\s]*/, ''), sent = s => s.split(/\.+(?=\s|$)/).map(x => x.replace(/^[\s,.]+|[\s,]+$/g, '')).filter(Boolean), left = [], ty = new Set();
    for (const s of sent(ops)) {
      let used = false;
      const seg = s.split(/(?=\b(?:DEPG|DEPTG|DEPARTING|DEPARTURES?|DEPS)\b)/), a0 = /^(?:DEP)/.test(seg[0]) ? '' : seg.shift();
      const isArr = /\b(?:APCHS?|APPROACH(?:ES)?|APP|LNDG|LDG|LANDING|ARRIVALS?|ARR|ARRIVING)\b/.test(a0) || (/\bILS|VISUAL|RNAV\b/.test(a0) && rws(a0).length);
      if (isArr && rws(a0).length) { put(A.arr, rws(a0)); used = true; if (/\bILS\b/.test(a0)) ty.add('ILS'); if (/CHARTED VISUAL/.test(a0)) ty.add('charted visual'); else if (/\bVISUAL|\bVIS\b/.test(a0)) ty.add('visual'); if (/\bRNAV\b/.test(a0)) ty.add('RNAV'); if (/\bLOC\b/.test(a0)) ty.add('localizer'); }
      const both = isArr && !rws(a0).length && /(?:AND|&|\/)\s*$/.test(a0);
      for (const d of seg) { const r = rws(d); if (!r.length) continue; used = true; if (/\bPLAN\b|\bBRIEF|\bREADY\b/.test(d)) put(A.brief, r); else { put(A.dep, r); if (both) put(A.arr, r); } }
      if (!used) left.push(s);
    }
    A.type = [...ty].join(' and '); A.brief = A.brief.filter(n => !A.dep.includes(n));
    const N = nt.replace(/\b(R(?:W)?YS?|TWYS?),\s*(?=\w)/g, '$1 ').replace(/\b(R(?:W)?Y|TWY)(\d|[A-Z]\d?\b)/g, (m, a, b) => /^(RWYS|TWYS|RYS)$/.test(m) ? m : a + ' ' + b);
    for (const s of sent(N)) for (const p of s.split(/,\s*(?=(?:TWYS?|R(?:W)?YS?)\b)/)) if (!(/\b(?:CLSD|CLOSED)\b/.test(p) && shut(p.trim(), A.shut))) left.push(p);
    /* 3/21 is one runway, not two */
    A.shut = A.shut.filter((c, i, L) => { if (!c.r || c.a) return true; const o = L.slice(0, i).find(q => q.r && !q.a && Math.abs(parseInt(q.n, 10) - parseInt(c.n, 10)) === 18 && (q.n + c.n).replace(/\d/g, '').replace(/LR|RL|CC/, '') === ''); if (o) o.t = o.n + '/' + c.n; return !o; });
    for (const s of left) {
      let m; const tf = [...s.matchAll(/T(?:OWER|WR) FREQ(?:UENCY)?(?: FOR)? (ALL RWYS|R(?:W)?Y\s*\d{1,2}[LRC]?)\s*(?:IS\s*)?(1\d\d\.\d{1,3})/g)];
      const fl = [...s.matchAll(/(GROUND STOP|GROUND DELAY(?: PROGRAM)?|FLOW CONTROL) IN EFF?E?CT FOR,?\s*((?:[A-Z]{3}\b,?\s*(?:AND\s+)?)+)/g)];
      if (tf.length) for (const t of tf) A.tower.push([/ALL/.test(t[1]) ? 'All runways' : t[1].replace(/\D*(\d+[LRC]?)/, '$1'), t[2]]);
      else if (fl.length) for (const t of fl) (/STOP/.test(t[1]) ? A.stop : A.flow).push(...t[2].match(/[A-Z]{3}\b/g).filter(x => x !== 'AND'));
      else if (/^SIMUL APCHS? IN USE/.test(s)) { const t = /PARA/.test(s) ? 'parallel runways' : s.replace(/^.*IN USE,?\s*/, '').replace(/\s*&\s*/, ' and ').trim(), o = A.say.find(x => x.k === 'sim'); if (o) o.l.push(t); else A.say.push({ k: 'sim', l: [t] }); }
      else if ((m = s.match(/^FIELD CONDITIONS?.*CODES?,?\s*(\d)\s+(?:SURFACES?\s+)?(.*)$/))) A.say.push({ k: 'rcc', t: `Runway condition code ${m[1]}, surfaces ${m[2].toLowerCase()}` });
      else if (/BIRD/.test(s)) A.say.push({ k: 'bird', t: /INCREASED/.test(s) ? 'More birds than usual' : 'Birds near the airport' });
      else if (/WIND ?SHEAR|LLWS|MICROBURST|THUNDERSTORM|HAZD|\bBA ADZ|BRAKING/.test(s)) A.say.push({ k: 'warn', t: plain(s) });
      else A.say.push({ k: 'n', t: plain(s) });
    }
    for (const x of A.say) if (x.k === 'sim') x.t = 'Simultaneous approaches: ' + x.l.join('; ');
    return A;
  }
  Z.atisRead = atis;
  const shutT = c => (c.r ? 'Runway ' : '') + (c.t || c.n) + (c.a ? ` between ${c.a.t} and ${c.b.t}` : '');
  Z.shutText = shutT;

  /* ---------------------------------------------------------------- fetching */
  const F = (u, ms) => { const c = new AbortController(), t = setTimeout(() => c.abort(), ms || 15000); return fetch(u, { cache: 'no-store', signal: c.signal }).then(r => { if (!r.ok) throw r.status; return r; }).finally(() => clearTimeout(t)); };
  const mine = /^(SEA|S46|BFI|PAE|RNT|TIW|TCM|OLM|GRF|NUW|BLI|PDX|P80|HIO|TTD|UAO|VUO|SLE|EUG|MFR|RDM|LMT|OTH|GEG|SFF|SKA|COE|PSC|YKM|MWH|ALW|PDT|LWS)_/;
  const ids = Object.keys(Z.airports).concat(Z.wxMore.map(x => x[0]));
  Z.wxName = id => Z.airports[id] ? Z.airports[id].n : (Z.wxMore.find(x => x[0] === id) || [0, id])[1];
  const subs = []; let seen = {};
  Z.onWx = (el, fn) => { subs.push([el, fn]); if (W.done || W.got.metar || W.got.datis) fn(); };
  const emit = () => { for (let i = subs.length - 1; i >= 0; i--) if (!subs[i][0].isConnected) subs.splice(i, 1); for (const s of subs.slice()) try { s[1](); } catch (e) { console.error(e); } };
  const setMetar = L => { W.metar = {}; for (const m of L) W.metar[m.slice(0, 4)] = read(m); };
  const setDatis = (id, L) => { W.datis[id] = L.map(x => { const a = atis(x.datis, x.code, x.time); a.wx.mag = 1; return a; }); };
  const good = k => { if (W.sample) { W.sample = false; W.metar = {}; W.datis = {}; W.taf = {}; W.cwa = null; } W.got[k] = Date.now(); W.bad[k] = 0; };
  let last = 0, busy = false;
  async function poll() {
    if (document.hidden || busy) return; busy = true; last = Date.now();
    const job = (k, p) => p.then(() => { emit(); }, () => { W.bad[k] = Date.now(); });
    await Promise.all([
      job('metar', F('https://metar.vatsim.net/' + ids.join(',')).then(r => r.text()).then(t => { const L = t.trim().split('\n').map(x => x.trim()).filter(x => /^K[A-Z]{3} /.test(x)); if (!L.length) throw 0; good('metar'); setMetar(L); })),
      job('datis', Promise.all(['KSEA', 'KPDX'].map(id => F('https://atis.info/api/' + id).then(r => r.json()).then(L => { if (!Array.isArray(L) || !L.length) throw 0; good('datis'); setDatis(id, L); })))),
      job('vatsim', F('https://data.vatsim.net/v3/vatsim-data.json', 30000).then(r => r.json()).then(d => {
        good('vatsim'); W.on = d.controllers.filter(c => mine.test(c.callsign) && c.facility > 0).sort((a, b) => b.facility - a.facility || a.callsign.localeCompare(b.callsign));
        W.vatis = {}; for (const a of d.atis || []) { const id = String(a.callsign).slice(0, 4); if (!Z.airports[id] || !a.text_atis) continue; const x = atis([].concat(a.text_atis).join(' '), a.atis_code); x.fq = a.frequency; x.cs = a.callsign; (W.vatis[id] = W.vatis[id] || []).push(x); }
      }))
    ]);
    if (!W.got.metar && !W.got.datis && !W.got.vatsim && !W.sample) { W.sample = true; setMetar(S.metar); for (const k in S.datis) setDatis(k, S.datis[k]); }
    W.done = true; busy = false;
    for (const id of ['KSEA', 'KPDX']) { const c = (W.datis[id] || []).map(a => a.code).join('/'); if (!W.sample && c && seen[id] && seen[id] !== c) { W.fresh = W.fresh || {}; W.fresh[id] = Date.now(); $('#say').textContent = `New ${id.slice(1)} ATIS, information ${c}`; } if (c) seen[id] = c; }
    emit(); if (Z.wxPainted) Z.wxPainted();
  }
  Z.wxPoll = poll; Z.wxDue = () => Date.now() - last > 120000;
  Z.metar = id => { const m = () => W.metar[id] ? W.metar[id].raw : null; return m() || W.done ? Promise.resolve(m()) : new Promise(r => { const t = setInterval(() => { if (m() || W.done) { clearInterval(t); r(m()); } }, 150); setTimeout(() => { clearInterval(t); r(m()); }, 20000); }); };
  const ready = () => W.done ? Promise.resolve() : new Promise(r => { const t = setInterval(() => { if (W.done) { clearInterval(t); r(); } }, 150); });
  const NWS = 'https://api.weather.gov/';
  Z.wxTafGet = async id => {
    const c = W.taf[id]; if (c && Date.now() - c.when < (c.L ? 900000 : 120000)) return c; await ready();
    const keep = x => (W.taf[id] = Object.assign(x, { when: Date.now() }));
    if (W.sample) return keep(S.taf[id] ? taf(S.taf[id][1], Date.parse(S.taf[id][0])) : { none: 'example' });
    try { const d = await (await F(NWS + 'products/types/TAF/locations/' + id.slice(1) + '/latest')).json(), m = d.productText.replace(/\s+/g, ' ').match(new RegExp(id + ' \\d{6}Z [^=]*')); if (!m) throw 404; return keep(taf(m[0].trim(), Date.parse(d.issuanceTime))); } catch (e) { return keep({ none: e === 404 ? 'none' : 'bad' }); }
  };
  Z.wxCwaGet = async () => {
    await ready(); if (W.cwa && Date.now() - W.cwa.when < 300000) return W.cwa;
    const keep = L => (W.cwa = { L, when: Date.now() });
    if (W.sample) return keep(S.cwa.map(c => ({ n: c.n, a: Date.parse(c.a), b: Date.parse(c.b), k: c.k, t: c.t, p: c.p })));
    try { const d = await (await F(NWS + 'aviation/cwsus/ZSE/cwas')).json(), L = []; for (const f of d.features) { const q = f.properties, g = f.geometry && f.geometry.coordinates[0]; if (L.some(x => x.n === q.sequence && x.b === Date.parse(q.end))) continue; L.push({ n: q.sequence, a: Date.parse(q.start), b: Date.parse(q.end), k: String(q.observedProperty || '').split('/').pop(), t: q.text || '', p: g ? g.flatMap(c => Math.abs(c[0]) > 90 ? [c[1], c[0]] : [c[0], c[1]]) : null }); } return keep(L); } catch (e) { return { bad: 1, L: [] }; }
  };

  /* ---------------------------------------------------------------- a forecast */
  function taf(raw, iss) {
    const v = raw.match(/(\d{2})(\d{2})\/(\d{2})(\d{2})/), T = (d, h, m) => { const x = at(+d, 0, 0, iss); return x + (+h) * 3600000 + (+m || 0) * 60000; };
    const o = { raw, iss, a: T(v[1], v[2]), b: T(v[3], v[4]), L: [], X: [] }, body = raw.slice(v.index + v[0].length), parts = body.split(/\s(?=FM\d{6}|TEMPO \d|PROB\d\d |BECMG \d)/); let cur = null;
    parts.forEach((p, i) => {
      const fm = p.match(/^FM(\d{2})(\d{2})(\d{2})/), al = p.match(/^(TEMPO|PROB\d\d(?: TEMPO)?|BECMG) (\d{2})(\d{2})\/(\d{2})(\d{2})/), r = read(p.replace(/^(FM\d{6}|(?:TEMPO|PROB\d\d|BECMG)(?: TEMPO)? \d{4}\/\d{4})/, ' '));
      if (al && al[1] !== 'BECMG') { if (r.novis) r.vis = cur ? cur.r.vis : 10; if (r.nosky && cur) { r.ceil = cur.r.ceil; } r.cat = cat(r.ceil, r.vis); o.X.push({ k: al[1], a: T(al[2], al[3]), b: T(al[4], al[5]), r, raw: p.trim() }); return; }
      const a = fm ? T(fm[1], fm[2], fm[3]) : al ? T(al[4], al[5]) : o.a; if (al && cur) { for (const k of ['vis', 'vt', 'ceil', 'sky', 'd', 's', 'g']) if ((/vis|vt/.test(k) && r.novis) || (/ceil|sky/.test(k) && r.nosky) || (/^[dsg]$/.test(k) && r.nowind)) r[k] = cur.r[k]; r.novis = r.nosky = r.nowind = 0; r.cat = cat(r.ceil, r.vis); }
      if (cur) cur.b = a; cur = { a, b: o.b, r, raw: p.trim() }; o.L.push(cur);
    });
    return o;
  }

  /* ---------------------------------------------------------------- which way is the airport running? */
  const flowOf = (id, a) => { const n = a && parseInt((a.arr[0] || a.dep[0] || ''), 10); return !n ? null : id === 'KSEA' ? (n === 16 ? 'S' : n === 34 ? 'N' : null) : id === 'KPDX' ? (n === 10 ? 'E' : n === 28 ? 'W' : null) : null; };
  const fk = { KSEA: 'sea', KPDX: 'pdx' }, merge = L => !L || !L.length ? null : L.length < 2 ? L[0] : Object.assign({}, L[0], { code: L.map(a => a.code).filter((c, i, x) => x.indexOf(c) === i).join('/'), arr: [...new Set(L.flatMap(a => a.arr))], dep: [...new Set(L.flatMap(a => a.dep))], shut: L[0].shut.length ? L[0].shut : L[1].shut, raw: L.map(a => a.raw).join('\n\n'), type: (L.find(a => a.type) || L[0]).type });
  Z.atis = id => ({ real: merge(W.datis[id]), sim: merge(W.vatis[id]) });
  Z.atisFlow = k => { if (W.sample) return null; const id = k === 'sea' ? 'KSEA' : 'KPDX', a = Z.atis(id); return flowOf(id, a.sim) || flowOf(id, a.real); };
  const flowN = { sea: { S: 'the 16s', N: 'the 34s' }, pdx: { E: 'the 10s', W: 'the 28s' } };

  /* ---------------------------------------------------------------- drawings */
  const HT = [0, 500, 1000, 2000, 3000, 5000, 10000, 20000, 30000];
  /* the sky from the ground up: each cloud layer at its height, filled by how much it covers */
  function sky(r, w, h) {
    const y0 = h - 20, y1 = 14, y = f => { for (let i = 1; i < HT.length; i++) if (f <= HT[i]) return y0 - (y0 - y1) * (i - 1 + (f - HT[i - 1]) / (HT[i] - HT[i - 1])) / (HT.length - 1); return y1; }, n = { FEW: 2, SCT: 4, BKN: 6, OVC: 8, VV: 8 }, bw = Math.max(60, w - 86), x0 = 14;
    let s = ''; for (const [a, b, c] of [[0, 500, 'LIFR'], [500, 1000, 'IFR'], [1000, 3000, 'MVFR'], [3000, 30000, 'VFR']]) s += `<rect class="cb ${c}" x="0" y="${f1(y(b))}" width="6" height="${f1(y(a) - y(b))}"/>`;
    const L = r.sky.slice().sort((a, b) => a.h - b.h), ly = []; let c0 = false;
    for (const k of L) { const isC = k.h === r.ceil && !c0 && /BKN|OVC|VV/.test(k.c); if (isC) c0 = true; const yy = y(k.h), q = bw / 8; for (let i = 0; i < 8; i++) { const on = k.c === 'FEW' ? i === 2 || i === 5 : k.c === 'SCT' ? i % 2 === 0 : k.c === 'BKN' ? i !== 3 && i !== 6 : true; if (on) s += `<rect class="cl${isC ? ' ceil' : ''}" x="${f1(x0 + i * q)}" y="${f1(yy - 5)}" width="${f1(q + (k.c === 'OVC' || k.c === 'VV' ? 0.5 : -2))}" height="10" rx="${k.c === 'OVC' || k.c === 'VV' ? 0 : 5}"/>`; } ly.push([yy, ftw(k.h), isC, k.cb]); }
    let py = 1e9; for (const l of ly) { let ty = Math.min(l[0] + 5, py - 15); py = ty; s += `<text class="sl${l[2] ? ' ceil' : ''}" x="${x0 + bw + 8}" y="${f1(ty)}" font-size="${l[2] ? 16 : 14}">${l[1]}${l[3] ? ' ' + l[3] : ''}</text>`; }
    if (!L.length) s += `<text class="sl" x="${x0 + bw / 2}" y="${f1((y0 + y1) / 2)}" text-anchor="middle" font-size="15">${r.clear ? 'Clear' : 'No report'}</text>`;
    if (/fog|mist/.test(r.wx.join())) s += `<rect class="fogb" x="${x0}" y="${f1(y0 - 9)}" width="${f1(bw)}" height="9"/>`;
    s += `<path class="gl" d="M0 ${y0}H${x0 + bw}"/>`; if (r.wx.length || r.novis === undefined) s += `<text class="sl" x="${x0}" y="${h - 4}" font-size="13">${esc(r.wx.length ? r.wx[0].charAt(0).toUpperCase() + r.wx[0].slice(1) : '')}</text>`;
    return Z.svg(w, h, s, L.length ? 'Clouds: ' + L.map(k => k.c + ' ' + num(k.h)).join(', ') : 'No clouds reported', 'sky');
  }
  const dial = (r, w) => { const c = w / 2; let b = `<circle class="dm" cx="${c}" cy="${c}" r="${c - 3}"/>`; for (let a = 0; a < 360; a += 30) { const p = Z.polar(c, c, c - 3, a), q = Z.polar(c, c, c - (a % 90 ? 7 : 11), a); b += `<path class="dt2" d="M${p.map(f1).join(' ')}L${q.map(f1).join(' ')}"/>`; } if (r.s && r.d !== 'VRB' && r.d != null) { const a = Z.polar(c, c, c - 5, tru(r)), z = Z.polar(c, c, -(c - 12), tru(r)); b += `<path class="ln" d="M${a.map(f1).join(' ')}L${z.map(f1).join(' ')}"/><path class="fl" d="${Z.head(a, z, 12)}"/>`; } else b += `<circle class="fl" cx="${c}" cy="${c}" r="4"/>`; return Z.svg(w, w, b, 'Wind ' + windT(r), 'wdl'); };
  const chip = r => r.none ? '<span class="cat OLD">No data</span>' : `<span class="cat ${r.cat}">${r.cat}</span>`;
  const comp = (id, n, r) => { if (!r.s || r.d === 'VRB' || r.d == null || !n) return ''; const g = Z.ends(id).find(e => e.n.includes(n)); if (!g) return ''; const a = (tru(r) - g.b) * R, h = Math.round(r.s * Math.cos(a)), x = Math.round(Math.abs(r.s * Math.sin(a))); return `${h < 0 ? `<em>${-h} tail</em>` : h + ' head'}, ${x} cross`; };
  const rwT = L => L.map(n => `<b>${esc(n)}</b>`).join(' ');

  /* ---------------------------------------------------------------- the strip: everything on one line */
  Z.wxStrip = (id, href, big) => `<a class="wxs${big ? ' big' : ''}" href="#${href}" data-wx="${id}"><span class="wn">${id.slice(1)}</span><span class="wl">Checking the weather</span></a>`;
  Z.wxStripGo = host => $$('[data-wx]', host).forEach(el => Z.onWx(el, () => {
    const id = el.dataset.wx, { real, sim } = Z.atis(id), m = W.metar[id], r = m && (!real || m.at > real.at + 60000) ? m : real ? real.wx : m, A = real || sim, big = el.classList.contains('big'), hot = W.fresh && W.fresh[id] && Date.now() - W.fresh[id] < 600000;
    if (!r) { $('.wl', el) && ($('.wl', el).textContent = W.done ? 'No weather right now' : 'Checking the weather'); return; }
    el.innerHTML = `${big ? `<span class="wn">${id.slice(1)}</span>` : ''}${A ? `<b class="lt${real ? '' : ' sim'}${hot ? ' new' : ''}">${esc(A.code || '?')}</b>` : ''}<span class="wxg">${A && A.arr.length ? `<span class="rw"><i class="sw blue"></i>${rwT(A.arr)}</span>` : ''}${A && A.dep.length ? `<span class="rw"><i class="sw orange"></i>${rwT(A.dep)}</span>` : ''}<span class="vals"><span>${windS(r)}</span><span>${r.novis ? '' : r.vt + ' SM'}</span><span>${r.ceil < 99999 ? '<i class="cw">Ceiling </i>' + num(r.ceil) : r.nosky ? '' : 'No ceiling'}</span><span>${r.alt || ''}</span></span></span>${chip(r)}${W.sample ? '<span class="ex">Example</span>' : ''}`;
    el.setAttribute('aria-label', `${id.slice(1)} weather${W.sample ? ' example' : ''}: ${A ? 'information ' + A.code + ', ' : ''}${A && A.arr.length ? 'landing ' + A.arr.join(' and ') + ', ' : ''}${windT(r)}, visibility ${visT(r)}, ceiling ${ceilT(r)}, altimeter ${r.alt || 'not reported'}, ${r.cat}`);
  }));

  const hrefs = { KSEA: 'sea-atis', KPDX: 'pdx-atis', KBFI: 'bfi-atis', KGEG: 'geg-atis' };
  Z.wxRow = L => `<div class="nowrow">${L.map(id => Z.wxStrip(id, hrefs[id] || 'fields-' + id.toLowerCase() + '-atis', 1)).join('')}</div>`;

  /* ---------------------------------------------------------------- the board */
  const ph = 'Alfa Bravo Charlie Delta Echo Foxtrot Golf Hotel India Juliett Kilo Lima Mike November Oscar Papa Quebec Romeo Sierra Tango Uniform Victor Whiskey X-ray Yankee Zulu'.split(' '), say = c => c && /^[A-Z]$/.test(c) ? ph[c.charCodeAt(0) - 65] : '';
  const exNote = () => W.sample ? `<p class="exn"><b>Example, not live.</b> No feed answered, so these are the real reports from 22 December 2026, 2153Z. Some previews block outside feeds. On your own site, or opened from the unzipped folder, this fills in by itself.</p>` : '';
  const lost = (k, n) => !W.sample && W.bad[k] && W.got[k] && Date.now() - W.got[k] > 300000 ? `<p class="exn"><b>${n} stopped answering at ${zt(W.bad[k])}.</b> This is the last one that came in.</p>` : '';
  const ext = (u, t) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`;
  const chips = L => L.map(x => `<b class="ap3">${esc(x)}</b>`).join('');
  function board(id, o) {
    const { real, sim } = Z.atis(id), D = id === 'KSEA' || id === 'KPDX', m = W.metar[id], A = real || sim, newer = m && real && m.at > real.at + 60000, r = m && (!real || newer) ? m : real ? real.wx : null, k = fk[id];
    if (!r && !A) return `${o.noEx ? '' : exNote()}<p class="note">${W.done ? `No weather came back for ${id.slice(1)}. ${ext('https://metar.vatsim.net/' + id, 'VATSIM METAR')}` : 'Checking the weather'}</p>`;
    const hot = W.fresh && W.fresh[id] && Date.now() - W.fresh[id] < 600000, use = {}; if (A) { for (const n of A.arr) use[n] = 'arr'; for (const n of A.dep) use[n] = use[n] ? 'both' : 'dep'; }
    const sh = A ? A.shut.filter(c => c.r && !c.a).map(c => c.n) : [], wide = id === 'KPDX' || id === 'KGEG', age = A && A.at ? now() - A.at : 0;
    const f = [];
    if (A) { f.push(['Landing', A.arr.length ? rwT(A.arr) : 'Not in the ATIS', [A.type && A.type.charAt(0).toUpperCase() + A.type.slice(1), comp(id, A.arr[0], r)].filter(Boolean).join('. '), 'blue']); f.push(['Departing', A.dep.length ? rwT(A.dep) : '<span class="nil">Not in the ATIS</span>', A.brief.length ? 'Have them ready for ' + A.brief.join(', ') + ' too' : '', 'orange']); }
    const wn = r.s && typeof r.d === 'number' ? r.mag ? 'Magnetic' + (m && typeof m.d === 'number' && m.s ? '. METAR: ' + Z.pad3(m.d || 360) + '° true' : '') : `True, about ${Z.pad3((r.d - VAR + 360) % 360 || 360)}° magnetic` : '';
    f.push(['Wind', windT(r), wn + (!A && r.s && r.d !== 'VRB' ? '. Straightest in: ' + (() => { let b = null, bh = -99; for (const g of Z.ends(id)) { const h = Math.cos((tru(r) - g.b) * R); if (h > bh) { bh = h; b = g; } } return b ? b.n.join(', ') : ''; })() : '')]);
    f.push(['Altimeter', r.alt || 'Not reported', '']); f.push(['Visibility', visT(r), r.rvrs.length ? r.rvrs.map(x => `RVR ${x.r}: ${x.lo}${x.hi ? ' to ' + x.hi : ''}`).join('. ') : r.wx.join(', ').replace(/^./, c => c.toUpperCase())]);
    f.push(['Ceiling', ceilT(r), r.sky.filter(x => x.h !== r.ceil).map(x => ({ FEW: 'Few', SCT: 'Scattered', BKN: 'Broken', OVC: 'Overcast', VV: 'Sky hidden' }[x.c]) + ' ' + num(x.h)).join('. ')]);
    if (r.t != null) f.push(['Temperature', r.t + '°', r.dp != null ? 'Dewpoint ' + r.dp + '°' : '']);
    const nt = []; if (A) {
      if (A.shut.length) nt.push(['x', 'Closed', A.shut.map(c => `<b>${c.r ? 'Runway ' : ''}${esc(c.t || c.n)}</b>${c.a ? ` between ${esc(c.a.t)} and ${esc(c.b.t)}` : ''}`).join('<br>')]);
      if (A.stop.length) nt.push(['x', 'Ground stop', chips(A.stop)]); if (A.flow.length) nt.push(['w', 'Flow control', chips(A.flow)]);
      if (A.tower.length) nt.push(['', 'Tower', A.tower.map(t => `<b>${esc(t[0])}</b> ${esc(t[1])}`).join('<br>')]);
      for (const x of A.say.filter(x => x.k === 'warn')) nt.push(['w', 'Warning', esc(x.t)]); const o = A.say.filter(x => x.k !== 'warn'); if (o.length) nt.push(['', 'Also', o.map(x => esc(x.t)).join('<br>')]);
    }
    const ru = (Z.wxRules[id] || []).map(x => ({ x, v: x.test(r) })), fr = k && (flowOf(id, sim) || flowOf(id, real)), set = k && Z.flow[k];
    return `${o.noEx ? '' : exNote()}${D ? lost('datis', 'The D-ATIS feed') : lost('metar', 'VATSIM weather')}<div class="atb${A ? '' : ' noa'}${wide ? ' wd2' : ''}">
      ${A ? `<div class="atl"><b class="lt${real ? '' : ' sim'}${hot ? ' new' : ''}">${esc(A.code || '?')}</b><p><b>${say(A.code)}</b><span>${real ? 'Real D-ATIS' : 'VATSIM ATIS'}</span><span>${A.time ? A.time + 'Z' : ''}${A.special ? ' special' : ''}</span><span class="${age > 4800000 ? 'late' : ''}">${A.at ? ago(A.at) : ''}</span>${hot ? '<span class="late">New letter</span>' : ''}</p></div>` : ''}
      <div class="atr">${Z.rwy(id, wide ? { w: 290, h: 210, rot: 0, use, shut: sh, px: 14, arrow: 24, pad: 50, padx: 66, gap: 30, thick: 7, apart: 11 } : { w: 210, h: 270, rot: 0, use, shut: sh, px: 14, arrow: 26, pad: 54, gap: 42, thick: 7 })}</div>
      <div class="atw2">${dial(r, 96)}</div><div class="atk">${sky(r, 190, 210)}</div>
      <dl class="atf">${f.map(x => `<div><dt>${x[3] ? `<i class="sw ${x[3]}"></i>` : ''}${x[0]}</dt><dd>${x[1]}</dd>${x[2] ? `<dd class="s">${x[2]}</dd>` : ''}</div>`).join('')}<div><dt>Category</dt><dd>${chip(r)}</dd></div></dl></div>
      ${newer ? `<p class="note">Weather is from the ${zt(m.at)} METAR, newer than the ATIS.</p>` : ''}
      ${nt.length ? `<ul class="atn">${nt.map(n => `<li class="${n[0]}"><h3>${n[1]}</h3><p>${n[2]}</p></li>`).join('')}</ul>` : ''}
      ${ru.length ? `<ul class="wru" aria-label="What this weather switches on">${ru.map(({ x, v }) => `<li class="${v == null ? 'maybe' : v ? (x.good ? 'good' : 'on') : ''}"><b>${v == null ? 'Check' : v ? 'On' : 'Off'}</b><span>${esc(x.n)}<small>${esc(x.w)}</small></span></li>`).join('')}</ul>` : ''}
      ${k ? `<div class="atv">${real ? sim ? `<p><b class="lt sim sm">${esc(sim.code || '?')}</b><span><b>VATSIM ATIS is up</b>${sim.fq ? ' on ' + esc(sim.fq) : ''}. ${sim.arr.length ? 'Landing ' + sim.arr.map(esc).join(', ') + (sim.dep.length ? ', departing ' + sim.dep.map(esc).join(', ') : '') + '. ' : ''}${flowOf(id, sim) && flowOf(id, real) ? flowOf(id, sim) === flowOf(id, real) ? 'Same direction as the real airport.' : '<em>The real airport is running the other way.</em>' : ''}</span></p>` : W.sample ? '' : `<p><span>${W.got.vatsim ? 'No VATSIM ATIS is up for ' + id.slice(1) + '.' : 'VATSIM did not answer, so its ATIS is not shown.'}</span></p>` : D ? `<p><span>The real D-ATIS did not answer. ${ext('https://atis.info/' + id, 'Open it')}</span></p>` : ''}${fr && fr !== set ? `<button type="button" class="setf" data-setf="${k}:${fr}">Set the site to ${flowN[k][fr]}</button>` : fr ? `<p class="okf">This site is set to ${flowN[k][fr]}, same as the ATIS.</p>` : ''}</div>` : ''}
      <details class="gtb"><summary>Full text</summary>${real ? `<h3>Real D-ATIS</h3><p class="raw">${esc(real.raw).replace(/\n\n/g, '<br><br>')}</p><button type="button" class="cpy" data-copy>Copy the D-ATIS</button>` : ''}${sim ? `<h3>VATSIM ATIS</h3><p class="raw">${esc(sim.raw)}</p>` : ''}${m ? `<h3>METAR</h3><p class="raw">${esc(m.raw)}</p>` : ''}</details>
      <p class="src">${D ? `D-ATIS: ${ext('https://atis.info/' + id, 'atis.info')}, a free feed of the FAA text. ` : ''}METAR: VATSIM.${ru.length ? ` Rules: ${[...new Set(ru.map(q => q.x.doc))].map(d => ext(Z.docUrl(d), Z.docs[d][0])).join(', ')}.` : ''}${W.sample ? '' : ' Checked ' + zt(Math.max(W.got.metar || 0, W.got.datis || 0)) + ', again every two minutes.'}</p>`;
  }
  /* put a board, and the forecast under it, in host */
  Z.wxBoard = (host, id, noTaf) => {
    const o = { noEx: noTaf };
    host.innerHTML = `<div class="bd"></div>${noTaf ? '' : '<div class="tfh"></div>'}`; const b = $('.bd', host); let open = false;
    Z.onWx(b, () => { const d = $('details', b); open = d ? d.open : open; b.innerHTML = board(id, o); if (open && $('details', b)) $('details', b).open = true; }); if (!b.innerHTML) b.innerHTML = '<p class="note">Checking the weather</p>';
    b.addEventListener('click', e => {
      const s = e.target.closest('[data-setf]'), c = e.target.closest('[data-copy]'); if (s) { const [k, v] = s.dataset.setf.split(':'); Z.setFlow(k, v); }
      if (c) { const t = $('.raw', c.parentNode).innerText; const ok = () => { c.textContent = 'Copied'; setTimeout(() => { c.textContent = 'Copy the D-ATIS'; }, 1600); }; (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(ok, () => { const g = document.createRange(); g.selectNodeContents($('.raw', c.parentNode)); const q = getSelection(); q.removeAllRanges(); q.addRange(g); try { if (document.execCommand('copy')) return ok(); } catch (x) { /* selected instead */ } c.textContent = 'Selected. Press Ctrl+C'; }); }
    });
    if (!noTaf) Z.wxTafs($('.tfh', host), [id], 1);
  };
  Z.wxSec = (id, title) => Z.sec('atis', title || 'ATIS and weather', `<div class="wxb" data-board="${id}"></div>`, null);
  Z.wxSecGo = host => { $$('[data-board]', host).forEach(h => Z.wxBoard(h, h.dataset.board)); };

  /* ---------------------------------------------------------------- forecasts as bars */
  const pt = t => new Intl.DateTimeFormat('en-US', { timeZone: 'America/Los_Angeles', hour: 'numeric' }).format(new Date(t)).toLowerCase().replace(/\s/g, ' ');
  function tafFig(list, w) {
    const t0 = Math.floor(now() / 3600000) * 3600000, H = 24, t1 = t0 + H * 3600000, x0 = 46, k = (w - x0 - 4) / (t1 - t0), X = t => x0 + (Math.max(t0, Math.min(t1, t)) - t0) * k, rh = 78, top = 40, h = top + list.length * rh; let s = '';
    const st = w < 620 ? 6 : 3; for (let i = 0; i <= H; i++) { const t = t0 + i * 3600000, u = new Date(t).getUTCHours(); if (u % st) continue; const x = X(t); if (x > w - 26) continue; s += `<path class="tg" d="M${f1(x)} ${top - 4}V${h}"/><text class="tz" x="${f1(x + 3)}" y="14" font-size="14">${z2(u)}00Z</text><text class="tp" x="${f1(x + 3)}" y="30" font-size="13">${pt(t)}</text>`; }
    list.forEach(({ id, f }, i) => {
      const y = top + i * rh; s += `<text class="tn" x="0" y="${y + 40}" font-size="17">${id.slice(1)}</text>`;
      for (const g of f.L) { if (g.b <= t0 || g.a >= t1) continue; const a = X(g.a), b = X(g.b), ww = b - a - 2, r = g.r, c = r.ceil <= 12000 ? num(r.ceil) : '', tx = g.a <= now() && now() < g.b ? X(now()) + 7 : a + 6, v = r.novis || r.vis > 6 ? '' : r.vt + ' SM'; if (ww < 1) continue;
        s += `<rect class="tb2 ${r.cat}" x="${f1(a)}" y="${y + 22}" width="${f1(ww)}" height="28"><title>${esc(id.slice(1))} from ${zt(g.a)}: ${esc(windT(r))}, ${visT(r)}, ceiling ${ceilT(r)}${r.wx.length ? ', ' + r.wx.join(', ') : ''}</title></rect>`;
        for (const t of [r.cat + (c ? ' ' + c : '') + (v ? ', ' + v : ''), (c || r.cat) + (v ? ', ' + v : ''), c || r.cat, c || '']) if (t && Z.tw(t, 14, true) < b - tx - 4) { s += `<text class="tt2" x="${f1(tx)}" y="${y + 41}" font-size="14">${t}</text>`; break; }
        const wt = windS(r); if (ww > 22 && r.s && r.d !== 'VRB' && r.d != null) { const cx = tx + 3, cy = y + 11, p = Z.polar(cx, cy, 8, r.d), q = Z.polar(cx, cy, -8, r.d); s += `<path class="twd" d="M${p.map(f1).join(' ')}L${q.map(f1).join(' ')}"/><path class="twh" d="${Z.head(p, q, 7)}"/>`; } if (Z.tw(wt, 14) + 20 < b - tx) s += `<text class="twt" x="${f1(tx + 17)}" y="${y + 16}" font-size="14">${wt}</text>`; }
      for (const g of f.X) { if (g.b <= t0 || g.a >= t1) continue; const a = X(g.a), b = X(g.b); s += `<rect class="tb2 tmp ${g.r.cat}" x="${f1(a)}" y="${y + 53}" width="${f1(Math.max(3, b - a - 2))}" height="8"><title>At times, ${zt(g.a)} to ${zt(g.b)}: ${esc(g.raw)}</title></rect>`; const t = `At times ${g.r.ceil < 99999 ? num(g.r.ceil) : g.r.cat}${g.r.vis <= 6 && !g.r.novis ? ', ' + g.r.vt + ' SM' : ''}`; s += `<text class="tp" x="${f1(Math.min(b + 4, w - Z.tw(t, 13)))}" y="${y + 62}" font-size="13">${t}</text>`; }
    });
    const nx = X(now()); s += `<path class="tnow" d="M${f1(nx)} ${top - 6}V${h - 8}"/>`; return Z.svg(w, h, s, 'Forecast for the next 24 hours: ' + list.map(l => l.id.slice(1)).join(', '), 'tafs');
  }
  const catKey = '<p class="ckey"><span class="cat VFR">VFR</span><span><span class="cat MVFR">MVFR</span> 3,000 or 5 miles and less</span><span><span class="cat IFR">IFR</span> under 1,000 or 3 miles</span><span><span class="cat LIFR">LIFR</span> under 500 or 1 mile</span></p>';
  Z.wxTafs = (host, L, one) => {
    host.innerHTML = `${one ? '<h3 class="tfr">Next 24 hours</h3>' : ''}<div class="tff"></div><div class="tfn"></div>`; const got = {}; let fig = null; const draw = () => {
      const ok = L.map(id => ({ id, f: got[id] })).filter(x => x.f && x.f.L), no = L.filter(id => got[id] && !got[id].L); const box = $('.tff', host); if (!host.isConnected) return;
      if (ok.length) { if (!fig) fig = Z.fig(box, w => tafFig(L.map(id => ({ id, f: got[id] })).filter(x => x.f && x.f.L), w)); else fig.render(); }
      if (one && no.length) { host.innerHTML = got[no[0]].none === 'bad' ? '<p class="note">The forecast did not load. ' + ext('https://aviationweather.gov/data/taf/?ids=' + no[0], 'Open it at aviationweather.gov') + '</p>' : ''; return; }
      $('.tfn', host).innerHTML = (no.length ? `<p class="note">${no.map(id => id.slice(1)).join(', ')}: ${got[no[0]].none === 'none' ? 'no forecast is written for this field' : got[no[0]].none === 'example' ? 'not in the example' : 'the forecast did not load'}.</p>` : '') + (ok.length ? catKey + `<details class="gtb"><summary>${one ? 'Forecast text' : 'Forecast texts'}</summary>${ok.map(x => `<p class="raw">${esc(x.f.raw).replace(/ (?=FM\d|TEMPO|PROB|BECMG)/g, '<br>&nbsp;&nbsp;')}</p>`).join('')}</details><p class="src">Forecasts: National Weather Service${W.sample ? '. Example from 22 December 2026' : ''}. Pacific time under Zulu.</p>` : '');
    };
    const load = () => L.forEach(id => { if (!got[id]) Z.wxTafGet(id).then(f => { got[id] = f; draw(); }); }); load();
    let n = 0; const mk = document.createElement('i'); mk.hidden = true; host.appendChild(mk); Z.onWx(host, () => { if (++n % 8 === 0) for (const k in got) delete got[k]; load(); if (fig) fig.render(); });
    return { set(l) { L = l; load(); draw(); } };
  };
  Z.wxNow = now; Z.wxZt = zt; Z.wxAgo = ago; Z.wxBits = { sky, dial, chip, windT, windS, ceilT, visT, exNote, ext, num, catKey, board, ids };
})();
