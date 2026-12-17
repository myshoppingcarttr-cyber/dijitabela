/* XPRIME Hair — Prototip 2 "Klinik Hassasiyet" */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const NS = 'http://www.w3.org/2000/svg';
const WA = '905000000000';
const waUrl = t => `https://wa.me/${WA}?text=${encodeURIComponent(t)}`;
const C = { ink:'#021130', slate:'#506F89', teal:'#089FA6', tealD:'#017B7E', green:'#1FBF8F', brown:'#A46F5F', rule:'#D2DBE2', bg:'#F4F7F9' };
const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nf = n => new Intl.NumberFormat('tr-TR').format(Math.round(n));
let LANG = 'tr';
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
};
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function el(tag, attrs = {}, parent) { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
function setRangeFill(r) { const p = (r.value - r.min) / (r.max - r.min) * 100; r.style.setProperty('--p', p + '%'); }

/* ---------------- WhatsApp linkleri ---------------- */
$$('.wa-link').forEach(a => { if (a.dataset.wa) a.href = waUrl(a.dataset.wa); a.target = '_blank'; a.rel = 'noopener'; });

/* ---------------- menü ---------------- */
const burger = $('#burger'), mnav = $('#mnav');
burger.addEventListener('click', () => { const on = !mnav.classList.contains('on'); mnav.classList.toggle('on', on); burger.setAttribute('aria-expanded', on); });
$$('#mnav a').forEach(a => a.addEventListener('click', () => { mnav.classList.remove('on'); burger.setAttribute('aria-expanded', false); }));

/* ---------------- Logo motifi: noktalı küre + yörünge ---------------- */
(function globe() {
  const g = $('#globe'); if (!g) return;
  const R = 270, cx = 300, cy = 300, s = 19;
  const grp = el('g', { opacity: .22 }, g);
  for (let y = cy - R; y <= cy + R; y += s) for (let x = cx - R; x <= cx + R; x += s) {
    const d = Math.hypot(x - cx, y - cy) / R; if (d > 1) continue;
    const lit = Math.max(0, (x - cx) / R * .5 + (cy - y) / R * .3 + .5);
    const r = 1 + 4.2 * Math.pow(d, 2.2) * (.55 + .45 * lit);
    el('circle', { cx: x, cy: y, r: r.toFixed(2) }, grp);
  }
})();

/* =========================================================
   SAÇ HARİTASI — tepe görünümü, nokta = folikül ünitesi
   ========================================================= */
const NW = {
  f: [0, 0, .06, .15, .24, .34, .46, .58],
  t: [0, 0, .14, .24, .26, .28, .3, .3],
  c: [0, 0, 0, .1, .24, .31, .4, .5],
  grafts: [[0, 0], [600, 1000], [1000, 1600], [1800, 2500], [2500, 3200], [3000, 3800], [3600, 4400], [4000, 5000]]
};
function lossAt(u, v, n, pad = 0) {
  if (n <= 1) return false;
  const side = Math.abs(u);
  if (side > .8 - pad * .3 || v > .78) return false;           // yan ve ense (donör) korunur
  const temple = Math.exp(-Math.pow(side - .5, 2) / .035);
  const hl = -.96 + NW.f[n] * 1.7 + NW.t[n] * temple + pad;
  if (v < hl) return true;
  const c = NW.c[n] + pad;
  if (c > 0 && (u * u) / (c * c * .85) + Math.pow(v - .28, 2) / (c * c) < 1) return true;
  if (n >= 6 && side < .5 + (n === 7 ? .12 : 0) + pad && v < .32 + (n === 7 ? .18 : 0)) return true;
  if (n === 5 && side < .36 + pad && v < .2 && v > hl - .1) return 'thin';
  return false;
}
function inGoal(u, v, goal) {
  if (goal === 'on') return v < .05;
  if (goal === 'tepe') return v > -.15;
  return true;
}
/* opts: n, mode before|after|report|growth, goal, g (0..1), crust (0..1), small */
function drawScalp(svg, o) {
  const n = o.n || 3, small = !!o.small, mode = o.mode || 'before', goal = o.goal || 'tam';
  svg.innerHTML = '';
  const cx = 150, cy = 178, rx = 112, ry = 140;
  const r = rng(n * 97 + (small ? 7 : 3));
  if (!small) {
    // kılavuz çizgileri
    const gl = el('g', { stroke: C.rule, 'stroke-width': .6, fill: 'none' }, svg);
    el('line', { x1: cx, y1: 18, x2: cx, y2: 330, 'stroke-dasharray': '2 4' }, gl);
    el('line', { x1: 22, y1: cy, x2: 278, y2: cy, 'stroke-dasharray': '2 4' }, gl);
    el('ellipse', { cx, cy, rx: rx + 10, ry: ry + 10, 'stroke-dasharray': '1 5' }, gl);
    // burun ve kulak
    el('path', { d: `M${cx - 9} ${cy - ry - 2} L${cx} ${cy - ry - 16} L${cx + 9} ${cy - ry - 2}`, fill: 'none', stroke: C.ink, 'stroke-width': 1.1 }, svg);
    el('path', { d: `M${cx - rx - 1} ${cy - 18} q -12 18 0 38`, fill: 'none', stroke: C.ink, 'stroke-width': 1.1 }, svg);
    el('path', { d: `M${cx + rx + 1} ${cy - 18} q 12 18 0 38`, fill: 'none', stroke: C.ink, 'stroke-width': 1.1 }, svg);
  }
  el('ellipse', { cx, cy, rx, ry, fill: small ? '#fff' : C.bg, stroke: C.ink, 'stroke-width': small ? 3 : 1.1 }, svg);
  const sp = small ? 17 : 8.6, hr = small ? 4.6 : 2.15;
  const dots = el('g', {}, svg);
  let implanted = 0, hair = 0;
  const g = o.g == null ? 1 : o.g;
  for (let row = 0, y = cy - ry + sp * .6; y < cy + ry; y += sp * .87, row++) {
    for (let x = cx - rx + (row % 2 ? sp / 2 : 0); x < cx + rx; x += sp) {
      const jx = x + (r() - .5) * sp * .35, jy = y + (r() - .5) * sp * .35;
      const u = (jx - cx) / rx, v = (jy - cy) / ry;
      if (u * u + v * v > .9) continue;
      const L = lossAt(u, v, n), Lpad = lossAt(u, v, n, .07);
      let state = 'hair';
      if (L === true) state = 'bald'; else if (L === 'thin' || Lpad) state = r() < .5 ? 'bald' : 'hair';
      if (state === 'hair') { hair++; el('circle', { cx: jx.toFixed(1), cy: jy.toFixed(1), r: (hr * (.85 + r() * .3)).toFixed(2), fill: C.ink }, dots); continue; }
      const target = mode !== 'before' && inGoal(u, v, goal);
      if (target && (mode === 'after' || mode === 'report')) {
        implanted++;
        el('circle', { cx: jx.toFixed(1), cy: jy.toFixed(1), r: (hr * .95).toFixed(2), fill: C.teal, class: mode === 'report' ? 'imp' : '' }, dots);
      } else if (target && mode === 'growth') {
        implanted++;
        if (o.crust > 0) el('circle', { cx: jx.toFixed(1), cy: jy.toFixed(1), r: (hr * .55).toFixed(2), fill: C.brown, opacity: (.35 + .6 * o.crust).toFixed(2) }, dots);
        else if (g < .04) el('circle', { cx: jx.toFixed(1), cy: jy.toFixed(1), r: .8, fill: C.slate, opacity: .4 }, dots);
        else if (r() < .35 + g) el('circle', { cx: jx.toFixed(1), cy: jy.toFixed(1), r: (hr * (.35 + .65 * g)).toFixed(2), fill: C.teal, opacity: (.35 + .65 * g).toFixed(2) }, dots);
      } else if (!small) {
        el('circle', { cx: jx.toFixed(1), cy: jy.toFixed(1), r: .75, fill: C.slate, opacity: .35 }, dots);
      }
    }
  }
  if (!small) {
    // donör bölge
    const dy = cy + ry * .78, dx = rx * Math.sqrt(1 - .78 * .78);
    el('path', { d: `M${cx - dx} ${dy} Q ${cx} ${dy + 18} ${cx + dx} ${dy}`, fill: 'none', stroke: C.slate, 'stroke-width': 1.2, 'stroke-dasharray': '4 3' }, svg);
    const t = el('text', { x: cx, y: cy + ry + 18, 'text-anchor': 'middle', 'font-family': 'IBM Plex Mono', 'font-size': 8.5, fill: C.slate, 'letter-spacing': '.08em' }, svg); t.textContent = 'DONÖR · ENSE';
    const t2 = el('text', { x: cx, y: 12, 'text-anchor': 'middle', 'font-family': 'IBM Plex Mono', 'font-size': 8.5, fill: C.slate, 'letter-spacing': '.08em' }, svg); t2.textContent = 'ÖN';
  }
  return { implanted, hair };
}

/* =========================================================
   ANALİZ LAB SİHİRBAZI
   ========================================================= */
const lab = { step: 1, photos: {}, n: 3, age: 34, dur: 3, goal: 'on', result: null };
const steps = $$('#labSteps li');
function goStep(s) {
  lab.step = s;
  $$('#lab .pane').forEach(p => p.classList.toggle('on', +p.dataset.pane === s));
  steps.forEach((li, i) => { li.classList.toggle('on', i + 1 === Math.min(s, 4) && s < 5); li.classList.toggle('done', i + 1 < s || s === 5); });
  if (window.innerWidth < 980) { const t = $('#lab').getBoundingClientRect().top; if (t < 0 || t > 200) $('#lab').scrollIntoView({ behavior: 'smooth', block: 'start' }); }
}
$$('#lab [data-go]').forEach(b => b.addEventListener('click', e => { e.preventDefault(); goStep(+b.dataset.go); }));
// fotoğraf yuvaları
$$('.slot').forEach(slot => {
  const inp = $('input', slot), img = $('img', slot);
  inp.addEventListener('change', () => {
    const f = inp.files && inp.files[0]; if (!f) return;
    img.src = URL.createObjectURL(f); img.hidden = false; slot.classList.add('has'); lab.photos[slot.dataset.slot] = f.name;
  });
});
$('#sampleBtn').addEventListener('click', () => {
  const src = { on: 'img/sac-yakin.jpg', tepe: 'img/sac-bakim.jpg', arka: 'img/greft-yakin.jpg' };
  $$('.slot').forEach(slot => { const img = $('img', slot); img.src = src[slot.dataset.slot]; img.hidden = false; slot.classList.add('has'); lab.photos[slot.dataset.slot] = 'ornek'; });
  setTimeout(() => goStep(2), 450);
});
// Norwood
const nwGrid = $('#nwGrid');
for (let n = 1; n <= 7; n++) {
  const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'radio'); b.dataset.n = n;
  b.setAttribute('aria-checked', n === lab.n); if (n === lab.n) b.classList.add('on');
  const s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '30 30 240 300'); drawScalp(s, { n, small: true });
  b.appendChild(s); b.insertAdjacentHTML('beforeend', `<span>N${n}</span>`);
  b.addEventListener('click', () => { lab.n = n; $$('button', nwGrid).forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', x === b); }); });
  nwGrid.appendChild(b);
}
const age = $('#age'); setRangeFill(age);
age.addEventListener('input', () => { lab.age = +age.value; $('#ageOut').textContent = age.value; setRangeFill(age); });
// çip grupları
$$('.chips[data-group]').forEach(g => g.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; e.preventDefault();
  $$('button', g).forEach(x => x.classList.toggle('on', x === b));
  g.dispatchEvent(new CustomEvent('pick', { detail: b.dataset.v }));
}));
$('[data-group=dur]').addEventListener('pick', e => lab.dur = +e.detail);
$('[data-group=goal]').addEventListener('pick', e => lab.goal = e.detail);

function computeResult() {
  const n = lab.n; let [lo, hi] = NW.grafts[n];
  if (lab.goal === 'on' && n >= 4) { lo *= .62; hi *= .7; }
  if (lab.goal === 'tepe' && n >= 3) { lo *= .55; hi *= .65; }
  if (n <= 2) { lo = 800; hi = 1500; }
  lo = Math.round(lo / 100) * 100; hi = Math.round(hi / 100) * 100;
  const tech = (n <= 3 || (lab.goal === 'on' && n <= 4)) ? 'DHI / Safir FUE' : 'Safir FUE';
  const sess = hi > 4000 ? '1 gün · uzun seans' : '1 gün · 6–8 saat';
  const stay = hi > 4000 ? '4 gece' : '3 gece';
  const donor = n >= 6 ? 'Muayenede ölçülmeli' : 'Uygun görünüyor';
  return { n, lo, hi, tech, sess, stay, donor, id: 'AN-' + (4100 + Math.floor(Math.random() * 800)) };
}
function countUp(elm, to, ms = 900) {
  const t0 = performance.now();
  const f = t => { const p = Math.min(1, (t - t0) / ms); elm.textContent = nf(to * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(f); };
  requestAnimationFrame(f);
}
$('#runAnalysis').addEventListener('click', () => {
  goStep(3);
  const res = lab.result = computeResult();
  const map = $('#repMap');
  drawScalp(map, { n: res.n, mode: 'before', goal: lab.goal });
  $('#repOut').hidden = true; $('#toContact').disabled = true;
  const scan = $('#scan'); scan.classList.remove('go'); void scan.offsetWidth; scan.classList.add('go');
  const en = LANG !== 'tr';
  const nPh = Object.keys(lab.photos).length;
  const lines = en ? [
    ['Images received', nPh ? nPh + '/3' : 'no photo'], ['Zone segmentation', 'ok'], ['Pattern match', 'Norwood ' + res.n], ['Donor density estimate', 'ok'], ['Graft range', 'calculated']
  ] : [
    ['Görüntüler alındı', nPh ? nPh + '/3' : 'fotoğrafsız'], ['Bölge ayrıştırma', 'tamam'], ['Desen eşleşmesi', 'Norwood ' + res.n], ['Donör yoğunluğu tahmini', 'tamam'], ['Greft aralığı', 'hesaplandı']
  ];
  const log = $('#log'); log.innerHTML = '';
  lines.forEach((l, i) => setTimeout(() => { const li = document.createElement('li'); li.innerHTML = `<span>${l[0]}</span><b>${l[1]}</b>`; log.appendChild(li); }, 350 + i * 480));
  setTimeout(() => {
    drawScalp(map, { n: res.n, mode: 'report', goal: lab.goal });
    $('#repOut').hidden = false; $('#repId').textContent = res.id;
    countUp($('#gLo'), res.lo); countUp($('#gHi'), res.hi);
    const bar = $('#gBar'); bar.style.left = '0%'; bar.style.width = '0%';
    requestAnimationFrame(() => { bar.style.left = (res.lo / 5200 * 100) + '%'; bar.style.width = ((res.hi - res.lo) / 5200 * 100) + '%'; });
    $('#rTech').textContent = res.tech; $('#rSess').textContent = res.sess; $('#rStay').textContent = res.stay; $('#rDonor').textContent = res.donor;
    $('#toContact').disabled = false;
    // fiyat aracına aktar
    const pg = $('#pGraft'); pg.value = Math.round((res.lo + res.hi) / 2 / 100) * 100; $('#pGraftFrom').textContent = `Analiz raporunuzdan: ${nf(res.lo)}–${nf(res.hi)} greft`; updatePrice();
  }, 350 + lines.length * 480 + 250);
});
let pref = 'wa';
$('[data-group=pref]').addEventListener('pick', e => pref = e.detail);
$('#leadForm').addEventListener('submit', e => {
  e.preventDefault();
  const name = $('#fName').value.trim(), phone = $('#fPhone').value.replace(/\D/g, ''), err = $('#formErr');
  const msg = !name || name.length < 3 ? 'Ad soyad gerekli.' : phone.length < 7 ? 'Geçerli bir telefon numarası yazın.' : !$('#kvkk').checked ? 'Devam etmek için açık rıza onayı gerekli.' : '';
  if (msg) { err.textContent = msg; err.hidden = false; return; }
  err.hidden = true;
  const res = lab.result || computeResult();
  const id = 'L-' + (2400 + Math.floor(Math.random() * 600));
  const now = new Date();
  const owner = (LANG === 'tr' && $('#fCc').value === '+90') ? 'Emre · TR' : 'Selin · EN/DE';
  const prefTxt = { wa: 'WhatsApp', tel: 'Telefon', mail: 'E-posta' }[pref];
  const lead = { id, name, phone: $('#fCc').value + ' ' + $('#fPhone').value, n: res.n, lo: res.lo, hi: res.hi, tech: res.tech, owner, pref: prefTxt, lang: LANG.toUpperCase(), at: now.toISOString(), photos: Object.keys(lab.photos).length, iys: $('#iys').checked };
  const all = store.get('xp_leads', []); all.push(lead); store.set('xp_leads', all);
  $('#leadId').textContent = id;
  $('#leadTime').textContent = now.toLocaleString('tr-TR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
  const rows = [
    ['Ad', name], ['Telefon', lead.phone], ['Kaynak', 'Web · Analiz Lab'], ['Aşama', 'Yeni lead'],
    ['Norwood', 'N' + res.n], ['Tahmini greft', nf(res.lo) + '–' + nf(res.hi)], ['Teknik önerisi', res.tech], ['Atanan', owner],
    ['Fotoğraf', lead.photos + '/3'], ['Tercih', prefTxt], ['Açık rıza', '✓ ' + now.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })], ['İleti izni', lead.iys ? 'Var' : 'Yok']
  ];
  const card = $('#crmCard'); card.innerHTML = '';
  rows.forEach((r, i) => { const d = document.createElement('div'); d.style.animationDelay = (i * 60) + 'ms'; d.innerHTML = `<dt>${esc(r[0])}</dt><dd>${esc(r[1])}</dd>`; card.appendChild(d); });
  $('#doneWa').href = waUrl(`Merhaba, web sitenizdeki saç analizini doldurdum. Rapor no #${id}. Norwood ${res.n}, tahmini ${nf(res.lo)}–${nf(res.hi)} greft. Adım: ${name}.`);
  goStep(5); slaTick();
});
let slaT;
function slaTick() {
  clearInterval(slaT); let s = 15 * 60; const e = $('.sla');
  const f = () => { e.textContent = 'SLA ' + String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); s = Math.max(0, s - 1); };
  f(); slaT = setInterval(f, 1000);
}
$('#labReset').addEventListener('click', () => {
  lab.photos = {}; lab.result = null; $$('.slot').forEach(s => { s.classList.remove('has'); $('img', s).hidden = true; $('img', s).removeAttribute('src'); $('input', s).value = ''; });
  $('#leadForm').reset(); clearInterval(slaT); goStep(1);
});
$('#heroStart').addEventListener('click', e => { e.preventDefault(); $('#lab').scrollIntoView({ behavior: 'smooth', block: 'start' }); });

/* =========================================================
   TEKNİKLER
   ========================================================= */
function skin(svg, label) {
  el('rect', { x: 0, y: 120, width: 420, height: 14, fill: '#E9DCD3' }, svg);
  el('rect', { x: 0, y: 134, width: 420, height: 92, fill: '#F2E9E3' }, svg);
  el('rect', { x: 0, y: 226, width: 420, height: 74, fill: '#FAF5EC' }, svg);
  [['EPİDERMİS', 130], ['DERMİS', 182], ['YAĞ DOKUSU', 262]].forEach(([t, y]) => { const e = el('text', { x: 412, y, 'text-anchor': 'end', 'font-family': 'IBM Plex Mono', 'font-size': 8, fill: C.slate, 'letter-spacing': '.08em' }, svg); e.textContent = t; });
  if (label) { const e = el('text', { x: 10, y: 22, 'font-family': 'IBM Plex Mono', 'font-size': 9, fill: C.ink, 'letter-spacing': '.08em' }, svg); e.textContent = label; }
}
function follicle(svg, x, ang = -18, len = 95, color = C.ink, op = 1) {
  const g = el('g', { transform: `translate(${x} 214) rotate(${ang})`, opacity: op }, svg);
  el('line', { x1: 0, y1: 0, x2: 0, y2: -len - 20, stroke: color, 'stroke-width': 2, 'stroke-linecap': 'round' }, g);
  el('ellipse', { cx: 0, cy: 2, rx: 4.2, ry: 6.5, fill: C.brown }, g);
  return g;
}
function callout(svg, x1, y1, x2, y2, t) {
  el('line', { x1, y1, x2, y2, stroke: C.ink, 'stroke-width': .7 }, svg);
  el('circle', { cx: x1, cy: y1, r: 2.2, fill: C.teal }, svg);
  const e = el('text', { x: x2 + (x2 > x1 ? 4 : -4), y: y2 + 3, 'text-anchor': x2 > x1 ? 'start' : 'end', 'font-family': 'IBM Plex Mono', 'font-size': 8.5, fill: C.ink }, svg); e.textContent = t;
}
const TECH = {
  fue: {
    title: 'Safir FUE', cap: 'ŞEKİL 3.1 · ALIM (SOLDA) VE SAFİR UÇLA KANAL (SAĞDA)',
    desc: 'Greftler ense bölgesinden mikromotorla tek tek alınır, alıcı bölgede safir uçlu bıçakla açılan kanallara yerleştirilir. Safir uç daha ince ve düzgün kanal açar; geniş alanların kapatılmasında en sık tercih edilen yöntemdir.',
    spec: [['Uygun olduğu durum', 'Geniş açıklık · N3–N7'], ['Tıraş', 'Genellikle tam tıraş'], ['Kanal', 'Safir uçlu bıçak'], ['Süre', 'Greft sayısına göre 6–8 saat']],
    steps: [['Çizim ve planlama', 'Saç çizgisi yüz oranlarınıza göre çizilir, onayınız alınır.'], ['Lokal anestezi', 'Donör ve alıcı bölge uyuşturulur.'], ['Greft alımı', 'Mikromotorla folikül üniteleri tek tek çıkarılır, sayılır ve saklanır.'], ['Kanal açma', 'Safir uçla saç yönüne uygun açıda kanallar açılır.'], ['Yerleştirme', 'Greftler tek, çift ve üçlü olarak yoğunluk planına göre yerleştirilir.']],
    draw(svg) {
      skin(svg, 'SAFİR FUE');
      [60, 84, 108].forEach((x, i) => follicle(svg, x, -14, 95, C.ink, i === 1 ? .25 : 1));
      el('rect', { x: 77, y: 40, width: 14, height: 140, rx: 2, fill: 'none', stroke: C.teal, 'stroke-width': 1.6, transform: 'rotate(-14 84 214)' }, svg);
      callout(svg, 92, 92, 140, 66, 'PUNCH ⌀ 0,7–0,9 MM');
      el('line', { x1: 210, y1: 20, x2: 210, y2: 290, stroke: C.rule, 'stroke-dasharray': '3 4' }, svg);
      [270, 300].forEach(x => follicle(svg, x, -22, 70, C.teal));
      el('path', { d: 'M348 60 L332 126 L338 127 L352 62 Z', fill: C.teal, opacity: .9 }, svg);
      el('rect', { x: 344, y: 10, width: 9, height: 52, fill: C.ink, transform: 'rotate(13 348 36)' }, svg);
      el('path', { d: 'M318 124 L330 150', stroke: C.ink, 'stroke-width': 1.4, 'stroke-dasharray': '2 2' }, svg);
      callout(svg, 340, 96, 300, 70, 'SAFİR UÇ');
      callout(svg, 286, 160, 236, 100, 'YERLEŞEN GREFT');
    }
  },
  dhi: {
    title: 'DHI · Choi kalemi', cap: 'ŞEKİL 3.2 · KANAL AÇMADAN, İMPLANTER KALEMLE DOĞRUDAN YERLEŞTİRME',
    desc: 'Greftler yine tek tek alınır; ancak alıcı bölgede ayrı kanal açılmaz. Greft, Choi implanter kalemin içine yüklenir ve açı ile derinlik kontrol edilerek doğrudan yerleştirilir. Sık ekim gereken ön çizgide ve tıraşsız tercihlerde değerlendirilir.',
    spec: [['Uygun olduğu durum', 'Ön çizgi · sıklaştırma · N2–N4'], ['Tıraş', 'Uygunsa kısmi veya tıraşsız'], ['Alet', 'Choi implanter kalem'], ['Süre', 'Greft sayısına göre 6–8 saat']],
    steps: [['Çizim ve planlama', 'Ön çizgi ve sıklaştırılacak alanlar işaretlenir.'], ['Lokal anestezi', 'Konforunuz için iki bölge de uyuşturulur.'], ['Greft alımı', 'Greftler ense bölgesinden tek tek alınır.'], ['Kaleme yükleme', 'Her greft implanter kalemin iğnesine yerleştirilir.'], ['Doğrudan ekim', 'Kalem deriye açılı girer, grefti bırakır ve çekilir.']],
    draw(svg) {
      skin(svg, 'DHI');
      [70, 98, 126, 154].forEach((x, i) => follicle(svg, x, -24, 80, i < 2 ? C.ink : C.teal));
      const g = el('g', { transform: 'translate(250 150) rotate(-30)' }, svg);
      el('rect', { x: -9, y: -150, width: 18, height: 110, rx: 4, fill: C.ink }, g);
      el('rect', { x: -6, y: -40, width: 12, height: 22, fill: C.slate }, g);
      el('path', { d: 'M-3 -18 L3 -18 L1.2 18 L-1.2 18 Z', fill: C.teal }, g);
      el('line', { x1: 0, y1: -14, x2: 0, y2: 10, stroke: C.brown, 'stroke-width': 1.6 }, g);
      el('rect', { x: -11, y: -175, width: 22, height: 26, rx: 3, fill: 'none', stroke: C.ink, 'stroke-width': 1.4 }, g);
      callout(svg, 262, 144, 330, 110, 'İMPLANTER İĞNE');
      callout(svg, 228, 70, 300, 40, 'CHOI KALEMİ');
      callout(svg, 140, 140, 190, 104, '40–45° AÇI');
    }
  },
  sakal: {
    title: 'Sakal ekimi', cap: 'ŞEKİL 3.3 · YÖN HARİTASI: SAKALIN DOĞAL ÇIKIŞ AÇISINA GÖRE YERLEŞİM',
    desc: 'Seyrek ya da boş sakal bölgeleri, enseden alınan tek ve çift kıllı greftlerle doldurulur. Kılların yüz üzerindeki doğal yönü haritalanır; greftler bu yöne yatık açıyla yerleştirilir.',
    spec: [['Donör', 'Ense · gerekirse çene altı'], ['Greft tipi', 'Tek ve çift kıl'], ['Kabuklanma', 'Genellikle 7–10 gün'], ['Süre', '3–5 saat']],
    steps: [['Sakal tasarımı', 'Yanak çizgisi ve doluluk birlikte belirlenir.'], ['Lokal anestezi', 'Yüz ve donör bölge uyuşturulur.'], ['Greft alımı', 'İnce, tek kıllı greftler seçilir.'], ['Açılı yerleştirme', 'Her bölgenin yön haritasına göre yatık açıyla ekim yapılır.']],
    draw(svg) {
      const p = 'M90 40 C 90 140, 120 230, 210 262 C 300 230, 330 140, 330 40';
      el('path', { d: p, fill: 'none', stroke: C.ink, 'stroke-width': 1.4 }, svg);
      el('path', { d: 'M170 205 Q 210 222 250 205', fill: 'none', stroke: C.ink, 'stroke-width': 1.2 }, svg);
      const r = rng(11);
      for (let i = 0; i < 260; i++) {
        const t = r(), side = r() < .5 ? -1 : 1;
        const y = 120 + t * 130, w = 120 * (1 - Math.pow(t, 2) * .2);
        const x = 210 + side * (w * (.45 + r() * .5)) * (1 - t * .4);
        if (y > 190 && Math.abs(x - 210) < 50 && y < 215) continue;
        const ang = side * (60 - t * 50);
        const col = (Math.abs(x - 210) > 70 && y < 170) ? C.teal : C.ink;
        el('line', { x1: x, y1: y, x2: x + Math.sin(ang * Math.PI / 180) * 5, y2: y + Math.cos(ang * Math.PI / 180) * 5, stroke: col, 'stroke-width': 1.3, 'stroke-linecap': 'round' }, svg);
      }
      callout(svg, 128, 140, 60, 110, 'YENİ GREFT');
      callout(svg, 210, 245, 300, 286, 'MEVCUT SAKAL');
      const e = el('text', { x: 10, y: 22, 'font-family': 'IBM Plex Mono', 'font-size': 9, fill: C.ink, 'letter-spacing': '.08em' }, svg); e.textContent = 'SAKAL · ÖN GÖRÜNÜM';
    }
  },
  kas: {
    title: 'Kaş ekimi', cap: 'ŞEKİL 3.4 · KAŞ BAŞI DİK, KUYRUĞA DOĞRU YATIK AÇI',
    desc: 'Kaş, yüzün en ince ayar isteyen bölgesidir. Tek kıllı greftler, kaş başında dik, gövde ve kuyrukta yatık açıyla yerleştirilir. Şekil, ekim öncesi kalemle çizilip onayınıza sunulur.',
    spec: [['Greft tipi', 'Yalnız tek kıl'], ['Planlama', 'Kalemle çizim ve onay'], ['Kabuklanma', 'Genellikle 5–7 gün'], ['Süre', '2–3 saat']],
    steps: [['Şekil çizimi', 'Yüz oranlarınıza göre kaş formu çizilir.'], ['Lokal anestezi', 'Kaş ve donör bölge uyuşturulur.'], ['Tek kıl seçimi', 'Ense bölgesinden en ince greftler ayrılır.'], ['Açılı ekim', 'Başta dik, kuyrukta yatık; kılların akışı korunur.']],
    draw(svg) {
      const top = 'M60 170 C 120 110, 250 92, 370 132', bot = 'M60 190 C 130 150, 250 132, 370 142';
      el('path', { d: top + ' L 370 142 C 250 132, 130 150, 60 190 Z', fill: C.bg, stroke: C.ink, 'stroke-width': 1.2, 'stroke-dasharray': '4 3' }, svg);
      const r = rng(5);
      for (let i = 0; i < 170; i++) {
        const t = r(), x = 66 + t * 300;
        const yT = 170 - Math.sin(t * Math.PI * .85) * 62 + t * 10, yB = 190 - Math.sin(t * Math.PI * .85) * 44 - t * 10;
        const y = yT + (yB - yT) * (.15 + r() * .7);
        const ang = 80 - t * 65;
        const col = t > .3 && t < .7 && r() < .6 ? C.teal : C.ink;
        el('line', { x1: x, y1: y, x2: x + Math.cos(ang * Math.PI / 180) * 8, y2: y - Math.sin(ang * Math.PI / 180) * 8, stroke: col, 'stroke-width': 1.1, 'stroke-linecap': 'round' }, svg);
      }
      el('path', { d: 'M130 250 C 180 225, 260 225, 310 250', fill: 'none', stroke: C.ink, 'stroke-width': 1.2 }, svg);
      callout(svg, 78, 176, 40, 230, 'BAŞ · ~80°');
      callout(svg, 350, 136, 330, 205, 'KUYRUK · ~15°');
      callout(svg, 220, 128, 250, 60, 'SIKLAŞTIRMA ALANI');
      const e = el('text', { x: 10, y: 22, 'font-family': 'IBM Plex Mono', 'font-size': 9, fill: C.ink, 'letter-spacing': '.08em' }, svg); e.textContent = 'KAŞ · YÖN HARİTASI';
    }
  }
};
function showTech(k) {
  const t = TECH[k], body = $('#techBody');
  body.classList.remove('swap'); void body.offsetWidth; body.classList.add('swap');
  const svg = $('#techSvg'); svg.innerHTML = ''; t.draw(svg);
  $('#techCap').textContent = t.cap; $('#techTitle').textContent = t.title; $('#techDesc').textContent = t.desc;
  $('#techSpec').innerHTML = t.spec.map(s => `<div><dt class="mono">${s[0]}</dt><dd>${s[1]}</dd></div>`).join('');
  $('#techSteps').innerHTML = t.steps.map(s => `<li><div><b>${s[0]}</b><span>${s[1]}</span></div></li>`).join('');
  $$('#techTabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.t === k));
}
$$('#techTabs button').forEach(b => b.addEventListener('click', () => showTech(b.dataset.t)));
showTech('fue');

/* =========================================================
   ÖNCESİ / SONRASI
   ========================================================= */
let baN = 4;
function drawBA() {
  drawScalp($('#baBefore'), { n: baN, mode: 'before' });
  const r = drawScalp($('#baAfter'), { n: baN, mode: 'after', goal: 'tam' });
  const [lo, hi] = NW.grafts[baN];
  $('#baStats').innerHTML = `<div><dt class="mono">Sınıf</dt><dd>Norwood ${baN}</dd></div><div><dt class="mono">Tipik greft aralığı</dt><dd>${nf(lo)}–${nf(hi)}</dd></div><div><dt class="mono">Görseldeki ekim noktası</dt><dd>${r.implanted} (temsilî)</dd></div>`;
}
$('#baCase').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; baN = +b.dataset.n; $$('#baCase button').forEach(x => x.classList.toggle('on', x === b)); drawBA(); });
drawBA();
(function baSlider() {
  const ba = $('#ba'), clip = $('#baClip'), h = $('#baHandle'); let drag = false;
  const set = p => { p = Math.max(2, Math.min(98, p)); clip.style.clipPath = `inset(0 ${100 - p}% 0 0)`; h.style.left = p + '%'; ba.setAttribute('aria-valuenow', Math.round(p)); ba._p = p; };
  const fromEv = e => { const r = ba.getBoundingClientRect(); set((e.clientX - r.left) / r.width * 100); };
  ba.addEventListener('pointerdown', e => { drag = true; ba.setPointerCapture(e.pointerId); fromEv(e); });
  ba.addEventListener('pointermove', e => { if (drag) fromEv(e); });
  ba.addEventListener('pointerup', () => drag = false); ba.addEventListener('pointercancel', () => drag = false);
  ba.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') set(ba._p - 4); if (e.key === 'ArrowRight') set(ba._p + 4); });
  set(50);
})();

/* =========================================================
   İYİLEŞME ZAMAN ÇİZELGESİ
   ========================================================= */
const REC = [
  ['Gün 1', 'GÜN 1', 'Operasyon günü ve ertesi', 'Ekim alanında küçük kabuklar ve hafif kızarıklık olur. Bandaj ertesi gün klinikte kontrol edilir; ağrı kesici reçeteyle verilir.', ['Başınızı yüksek yastıkla yatırın', 'Reçeteli ilaçları saatinde alın'], ['Ekim alanına dokunmak', 'Eğilerek ağır kaldırmak'], 0, 1],
  ['Gün 3', 'GÜN 3', 'İlk yıkama', 'İlk yıkama klinikte yapılır ve size gösterilir. Alına doğru hafif şişlik görülebilir; birkaç gün içinde geçer.', ['Losyonu tarif edildiği gibi uygulayın', 'Bol su için'], ['Duşun sert basıncı', 'Şapka, bere'], 0, 1],
  ['Gün 7', 'GÜN 7', 'Kabuklar yumuşuyor', 'Günlük yıkamayla kabuklar yumuşar. Kaşıntı olabilir; kaşımak yerine losyon uygulanır.', ['Günde bir kez nazik yıkama', 'Masa başı işe dönüş genellikle mümkün'], ['Kabukları koparmak', 'Havuz, sauna'], 0, .7],
  ['Gün 10–14', 'GÜN 14', 'Kabuklar dökülür', 'Kabukların çoğu 10–14. günler arasında kendiliğinden dökülür. Alan normal deri görünümüne döner.', ['Yıkamaya normal şampuanla geçiş (doktor onayıyla)', 'Hasta panelinden fotoğraf gönderin'], ['Güneşe doğrudan maruz kalmak', 'Ağır spor'], 0, .25],
  ['Ay 1', 'AY 1', 'Şok dökülme başlayabilir', 'Ekilen kılların bir kısmı dökülebilir. Bu, köklerin yeni döngüye girmesidir ve sürecin olağan bir parçasıdır.', ['1. ay kontrolüne katılın (online da olur)', 'Spora kademeli dönüş'], ['Panikle ek ürün kullanmak', 'Saç boyası'], .02, 0],
  ['Ay 2–3', 'AY 3', 'Dinlenme dönemi', 'Ekim alanı ameliyat öncesine benzer görünebilir. Kökler deri altında yeni kıl hazırlar.', ['Sabırlı olun, fotoğraf günlüğü tutun', '3. ay kontrolü'], ['Kısa aralıklarla tıraş', 'Sigara'], .06, 0],
  ['Ay 4', 'AY 4', 'İlk çıkışlar', 'İnce ve açık renkli ilk kıllar görülmeye başlar. Bazı bölgelerde sivilce benzeri çıkışlar olabilir.', ['Dengeli beslenme', 'Doktorun önerdiği destek tedavisi'], ['Çıkışları sıkmak'], .25, 0],
  ['Ay 6', 'AY 6', 'Belirgin değişim', 'Çoğu hastada değişim belirginleşir. Kıllar kalınlaşmaya ve koyulaşmaya devam eder.', ['6. ay kontrolü ve fotoğraf', 'Saç kesimi serbest (doktor onayıyla)'], [], .55, 0],
  ['Ay 9', 'AY 9', 'Kalınlaşma', 'Kılların çapı artar, yoğunluk algısı yükselir. Tepe bölgesi ön bölgeden daha yavaş ilerleyebilir.', ['9. ay kontrolü'], [], .8, 0],
  ['Ay 12', 'AY 12', 'Son görünüme yakın', 'Sonuç büyük ölçüde oturur. Değerlendirme 12. ay kontrolünde doktorunuzla birlikte yapılır.', ['12. ay kontrolü ve karşılaştırmalı fotoğraf'], [], .93, 0],
  ['Ay 18', 'AY 18', 'Tepe bölgesi olgunlaşması', 'Özellikle tepe bölgesinde olgunlaşma 18. aya kadar sürebilir.', ['Uzun dönem bakım önerileri'], [], 1, 0]
];
const recR = $('#recRange');
const ticks = $('#recTicks');
REC.forEach((r, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = r[0].replace('Gün ', 'G').replace('Ay ', 'A'); b.addEventListener('click', () => { recR.value = i; recUpdate(); }); ticks.appendChild(b); });
function recCurve(i) {
  const svg = $('#recCurve'); svg.innerHTML = '';
  const W = 600, H = 200, pad = 14, n = REC.length;
  const X = k => pad + k / (n - 1) * (W - pad * 2), Y = g => H - 26 - g * (H - 60);
  [0, .5, 1].forEach(g => el('line', { x1: pad, y1: Y(g), x2: W - pad, y2: Y(g), stroke: C.rule, 'stroke-width': .7, 'stroke-dasharray': g ? '2 4' : '' }, svg));
  const pts = REC.map((r, k) => [X(k), Y(r[6])]);
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (let k = 1; k < pts.length; k++) { const [x0, y0] = pts[k - 1], [x1, y1] = pts[k], mx = (x0 + x1) / 2; d += ` C${mx} ${y0} ${mx} ${y1} ${x1} ${y1}`; }
  const defs = el('defs', {}, svg), lg = el('linearGradient', { id: 'rg', x1: 0, x2: 0, y1: 0, y2: 1 }, defs);
  el('stop', { offset: 0, 'stop-color': C.teal, 'stop-opacity': .22 }, lg); el('stop', { offset: 1, 'stop-color': C.teal, 'stop-opacity': 0 }, lg);
  el('path', { d: d + ` L${pts[n - 1][0]} ${Y(0)} L${pts[0][0]} ${Y(0)} Z`, fill: 'url(#rg)' }, svg);
  el('path', { d, fill: 'none', stroke: C.ink, 'stroke-width': 1.6 }, svg);
  el('rect', { x: X(4) - 6, y: 18, width: X(5) - X(4) + 12, height: H - 44, fill: C.slate, opacity: .07 }, svg);
  const sl = el('text', { x: (X(4) + X(5)) / 2, y: 30, 'text-anchor': 'middle', 'font-family': 'IBM Plex Mono', 'font-size': 8, fill: C.slate }, svg); sl.textContent = 'ŞOK DÖKÜLME';
  const lab2 = el('text', { x: pad, y: 12, 'font-family': 'IBM Plex Mono', 'font-size': 8.5, fill: C.slate, 'letter-spacing': '.06em' }, svg); lab2.textContent = 'GÖRÜNÜR YOĞUNLUK · TİPİK SEYİR (TEMSİLÎ)';
  el('line', { x1: pts[i][0], y1: 18, x2: pts[i][0], y2: Y(0), stroke: C.teal, 'stroke-width': 1.2 }, svg);
  el('circle', { cx: pts[i][0], cy: pts[i][1], r: 6, fill: '#fff', stroke: C.teal, 'stroke-width': 2.5 }, svg);
}
function recUpdate() {
  const i = +recR.value, r = REC[i]; setRangeFill(recR);
  $('#recDay').textContent = r[1]; $('#recTitle').textContent = r[2]; $('#recText').textContent = r[3];
  $('#recDo').innerHTML = r[4].map(x => `<li>${x}</li>`).join('') || '<li>—</li>';
  $('#recDont').innerHTML = (r[5].length ? r[5] : ['Özel kısıtlama yok']).map(x => `<li>${x}</li>`).join('');
  $$('#recTicks button').forEach((b, k) => b.classList.toggle('on', k === i));
  drawScalp($('#recMap'), { n: 4, mode: 'growth', goal: 'tam', g: r[6], crust: r[7] });
  recCurve(i);
}
recR.addEventListener('input', recUpdate); recUpdate();

/* =========================================================
   HASTA PANELİ
   ========================================================= */
const ps = k => $$('.ps').forEach(p => p.classList.toggle('on', p.dataset.ps === k));
function toast(t) { const e = $('#pToast'); e.textContent = t; e.classList.add('on'); clearTimeout(e._t); e._t = setTimeout(() => e.classList.remove('on'), 2600); }
$('#pFill').addEventListener('click', () => { $('#pCode').value = '2417'; });
$('#pLogin').addEventListener('click', () => {
  if ($('#pCode').value.trim() !== '2417' || !$('#pNo').value.trim()) { $('#pErr').textContent = 'Kod hatalı. Demo kodu: 2417'; $('#pErr').hidden = false; return; }
  $('#pErr').hidden = true; ps('home'); pRender();
});
$('#pOut').addEventListener('click', () => { $('#pCode').value = ''; ps('login'); });
$$('.ptabs button').forEach(b => b.addEventListener('click', () => {
  $$('.ptabs button').forEach(x => x.classList.toggle('on', x === b));
  $$('.pt').forEach(p => p.classList.toggle('on', p.dataset.pt === b.dataset.pt));
}));
const WASH = ['Ellerinizi yıkayın', 'Losyonu ekim alanına sürün, 30 dk bekletin', 'Ilık suyla, basınçsız durulayın', 'Şampuanı avuçta köpürtüp dokunarak uygulayın', 'Kâğıt havluyla tamponlayarak kurulayın'];
const TODAY = [
  [2, 'Dinlenme günleri', 'Başınızı yüksekte tutun, ekim alanına dokunmayın. Yarın ilk yıkama klinikte yapılacak.'],
  [6, 'Günlük yıkama', 'Yıkama sekmesindeki adımları her gün bir kez uygulayın. Hafif şişlik olağandır.'],
  [10, 'Kabuklar yumuşuyor', 'Kaşıntıda losyon kullanın, kabukları koparmayın. Masa başı işe dönebilirsiniz.'],
  [14, 'Kabuklar dökülüyor', 'Bugün bir fotoğraf yükleyin; Dr. Kerem Aydın kabuk durumunu kontrol eder.'],
  [30, 'İlk ay', 'Normal şampuana geçiş doktor onayıyla. 1. ay kontrolü yaklaşıyor.'],
  [90, 'Şok dökülme dönemi', 'Ekilen kılların bir kısmının dökülmesi olağandır. Fotoğraf günlüğünüzü sürdürün.'],
  [180, 'İlk çıkışlar', 'İnce kıllar görülmeye başlar. 6. ay kontrolünüzde karşılaştırmalı fotoğraf çekilir.'],
  [365, 'Olgunlaşma', 'Kıllar kalınlaşıyor. 12. ay kontrolünde sonuç birlikte değerlendirilir.']
];
const CTRL = [[30, '1. ay kontrolü', 'Online'], [90, '3. ay kontrolü', 'Online'], [180, '6. ay kontrolü', 'Klinik / online'], [270, '9. ay kontrolü', 'Online'], [365, '12. ay kontrolü', 'Klinik']];
const pDay = $('#pDaySel');
function pRender() {
  const d = +pDay.value; setRangeFill(pDay);
  $('#pDay').textContent = d;
  $('#pRing').style.strokeDashoffset = 327 * (1 - d / 365);
  const t = TODAY.find(x => d <= x[0]) || TODAY[TODAY.length - 1];
  $('#pTodayH').textContent = t[1]; $('#pTodayP').textContent = t[2];
  const key = 'xp_wash_' + new Date().toDateString(); const st = store.get(key, []);
  $('#pWash').innerHTML = WASH.map((w, i) => `<li><label><input type="checkbox" data-i="${i}" ${st.includes(i) ? 'checked' : ''}><span>${w}</span></label></li>`).join('');
  const wst = () => { const n = $$('#pWash input:checked').length; $('#pWashSt').textContent = n === WASH.length ? 'Bugünkü yıkama tamamlandı · CRM\'e işlendi' : `${n}/${WASH.length} adım`; };
  $$('#pWash input').forEach(c => c.addEventListener('change', () => { const s = $$('#pWash input:checked').map(x => +x.dataset.i); store.set(key, s); wst(); if (s.length === WASH.length) toast('Yıkama kaydı hasta dosyanıza eklendi.'); }));
  wst();
  const op = new Date(); op.setDate(op.getDate() - d);
  let nextSet = false;
  $('#pCtrl').innerHTML = CTRL.map(c => {
    const dt = new Date(op); dt.setDate(dt.getDate() + c[0]);
    let cls = '', lab = '';
    if (d >= c[0]) { cls = 'ok'; lab = 'Yapıldı'; } else if (!nextSet) { nextSet = true; cls = 'next'; lab = 'Ayrıldı · 10:30'; } else lab = 'Planlı';
    return `<li><div><b>${c[1]}</b><br><span class="dim">${dt.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short', year: 'numeric' })} · ${c[2]}</span></div><span class="st ${cls}">${lab}</span></li>`;
  }).join('');
}
pDay.addEventListener('input', pRender);
$('#pUp').addEventListener('change', e => {
  const f = e.target.files && e.target.files[0]; if (!f) return;
  const fig = document.createElement('figure'); fig.innerHTML = `<img alt="Yüklenen fotoğraf" src="${URL.createObjectURL(f)}"><figcaption>GÜN ${pDay.value} · İLETİLDİ</figcaption>`;
  $('#pThumbs').prepend(fig); e.target.value = '';
  toast('Fotoğraf Dr. Kerem Aydın\'a iletildi · hasta dosyası güncellendi.');
});
// örnek eski fotoğraflar
[['img/sac-bakim.jpg', 3], ['img/sac-yakin.jpg', 1]].forEach(([s, g]) => { const f = document.createElement('figure'); f.innerHTML = `<img alt="" src="${s}" loading="lazy"><figcaption>GÜN ${g} · GÖRÜLDÜ</figcaption>`; $('#pThumbs').appendChild(f); });

/* =========================================================
   FİYAT TAHMİNİ
   ========================================================= */
const RATES = { EUR: 1, TRY: 49, GBP: .86, USD: 1.09 };
const SYM = { EUR: '€', TRY: '₺', GBP: '£', USD: '$' };
let cur = 'EUR', ptech = 'fue';
const PT = {
  fue: { name: 'Safir FUE', min: 1000, max: 5000, step: 100, def: 2500, lo: g => 1450 + g * .17 },
  dhi: { name: 'DHI', min: 1000, max: 4500, step: 100, def: 2500, lo: g => 1800 + g * .22 },
  sakal: { name: 'Sakal', min: 1000, max: 4000, step: 100, def: 2000, lo: g => 1150 + g * .17 },
  kas: { name: 'Kaş', min: 200, max: 900, step: 50, def: 400, lo: g => 800 + g * .6 }
};
const pg = $('#pGraft');
function money(eur) {
  const v = eur * RATES[cur]; const step = cur === 'TRY' ? 500 : 10;
  return SYM[cur] + nf(Math.round(v / step) * step);
}
function updatePrice() {
  const t = PT[ptech], g = +pg.value; setRangeFill(pg);
  $('#pGraftOut').textContent = nf(g);
  let lo = t.lo(g), hi = lo * 1.22;
  const rows = [[`${t.name} · ${nf(g)} greft`, `${money(lo)}–${money(hi)}`]];
  if ($('#xHotel').checked) rows.push(['Otel 3 gece + VIP transfer', 'Pakete dahil']); else { lo -= 220; hi -= 220; rows.push(['Otel ve transfer', 'Hariç (−' + money(220) + ')']); }
  if ($('#xPrp').checked) { lo += 180; hi += 180; rows.push(['PRP · 2 seans', '+' + money(180)]); }
  if ($('#xComp').checked) { lo += 140; hi += 140; rows.push(['Refakatçi konaklaması', '+' + money(140)]); }
  rows.push(['Kur (demo)', cur === 'EUR' ? '—' : `1 € = ${RATES[cur]} ${cur}`]);
  $('#prLo').textContent = money(lo); $('#prHi').textContent = money(hi);
  $('#prTable').innerHTML = rows.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('');
  $('#prWa').href = waUrl(`Merhaba, sitenizdeki fiyat aracından yazıyorum: ${t.name}, yaklaşık ${nf(g)} greft. Örnek aralık ${money(lo)}–${money(hi)}. Kesin teklif almak istiyorum.`);
}
$('#pTech').addEventListener('pick', e => {
  ptech = e.detail; const t = PT[ptech];
  pg.min = t.min; pg.max = t.max; pg.step = t.step; pg.value = t.def; updatePrice();
});
pg.addEventListener('input', updatePrice);
['#xHotel', '#xPrp', '#xComp'].forEach(s => $(s).addEventListener('change', updatePrice));
$$('#cur button').forEach(b => b.addEventListener('click', () => { cur = b.dataset.c; $$('#cur button').forEach(x => x.classList.toggle('on', x === b)); updatePrice(); }));
updatePrice();

/* =========================================================
   ONLINE ÖN GÖRÜŞME TAKVİMİ
   ========================================================= */
const book = { day: null, slot: null, type: 'Görüntülü', lang: 'TR' };
$('[data-group=btype]').addEventListener('pick', e => { book.type = e.detail === 'video' ? 'Görüntülü' : 'Klinikte'; calSel(); });
$('[data-group=blang]').addEventListener('pick', e => { book.lang = e.detail; calSel(); });
const days = [];
for (let i = 1; days.length < 14; i++) { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + i); days.push(d); }
$('#calMonth').textContent = days[0].toLocaleDateString('tr-TR', { month: 'long', year: 'numeric' }) + (days[13].getMonth() !== days[0].getMonth() ? ' / ' + days[13].toLocaleDateString('tr-TR', { month: 'long' }) : '');
const calDays = $('#calDays');
days.forEach((d, i) => {
  const b = document.createElement('button'); b.type = 'button';
  b.innerHTML = `<small>${d.toLocaleDateString('tr-TR', { weekday: 'short' })}</small><b>${d.getDate()}</b>`;
  if (d.getDay() === 0) b.disabled = true;
  b.addEventListener('click', () => { book.day = i; book.slot = null; $$('button', calDays).forEach(x => x.classList.toggle('on', x === b)); renderSlots(); calSel(); });
  calDays.appendChild(b);
});
function renderSlots() {
  const wrap = $('#calSlots'); wrap.innerHTML = '';
  const d = days[book.day], r = rng(d.getDate() * 31 + d.getMonth());
  const sat = d.getDay() === 6;
  for (let h = 10; h < (sat ? 14 : 18); h++) for (const m of [0, 30]) {
    const t = `${String(h).padStart(2, '0')}:${m ? '30' : '00'}`;
    const b = document.createElement('button'); b.type = 'button'; b.textContent = t;
    if (r() < .32) b.disabled = true;
    b.addEventListener('click', () => { book.slot = t; $$('button', wrap).forEach(x => x.classList.toggle('on', x === b)); calSel(); });
    wrap.appendChild(b);
  }
}
function calSel() {
  const ok = book.day != null && book.slot;
  $('#calBook').disabled = !ok;
  $('#calSel').textContent = ok ? `${days[book.day].toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', weekday: 'long' })} · ${book.slot} · ${book.type} · ${book.lang}` : (book.day != null ? 'Saat seçin' : 'Gün ve saat seçin');
}
(function pickFirst() { const b = $$('button', calDays).find(x => !x.disabled); b.click(); })();
$('#calBook').addEventListener('click', () => {
  const id = 'R-' + (5100 + Math.floor(Math.random() * 800));
  const when = `${days[book.day].toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', weekday: 'long' })}, ${book.slot}`;
  $('#calOkTxt').innerHTML = `${when} · ${book.type} · ${book.lang}<br>Ref #${id} · Dr. Kerem Aydın<br>XPRIME CRM takvimine işlendi; görüşmeden 1 saat önce hatırlatma gönderilir.`;
  $('#calWa').href = waUrl(`Merhaba, sitenizden ön görüşme ayırdım: ${when} (${book.type}, ${book.lang}). Ref #${id}. Onaylayabilir misiniz?`);
  $('#calOk').hidden = false;
});
$('#calAgain').addEventListener('click', () => $('#calOk').hidden = true);

/* =========================================================
   SSS
   ========================================================= */
const FAQ = [
  ['Saç ekimi ağrılı mı?', 'İşlem lokal anestezi altında yapılır. Anestezi uygulanırken kısa süreli bir his olur; sonrasında işlem boyunca genellikle ağrı hissedilmez. İlk günler için ağrı kesici reçete edilir.'],
  ['Kaç greft gerekir?', 'Gereken greft sayısı açıklığın büyüklüğüne, donör bölgenin yoğunluğuna ve beklentinize göre muayenede belirlenir. Web analizi yalnız bir ön tahmindir.'],
  ['Safir FUE mi, DHI mı?', 'İkisi de FUE ailesindendir; fark, alıcı bölgede kanal açılıp açılmamasıdır. Geniş alanlarda Safir FUE, sıklaştırma ve ön çizgide DHI öne çıkabilir. Karar doktor muayenesiyle verilir; bazı hastalarda ikisi birlikte kullanılır.'],
  ['Tıraşsız ekim mümkün mü?', 'Küçük alanlarda ve uygun adaylarda mümkündür. Uygunluğunuz fotoğraflar ve muayene ile değerlendirilir.'],
  ['İşe ne zaman dönebilirim?', 'Masa başı işlere genellikle birkaç gün içinde dönülebilir. Ağır fiziksel iş ve spor için doktorunuzun vereceği tarihe uyulmalıdır.'],
  ['Sonuç ne zaman görülür?', 'Tipik seyirde ilk çıkışlar 3–4. ayda başlar, değişim 6. ayda belirginleşir ve sonuç 12–18. ayda oturur. Süreç kişiden kişiye değişir.'],
  ['Yurt dışından geliyorum, kaç gün kalmalıyım?', 'Genellikle 3 gece yeterlidir: varış, operasyon, kontrol ve ilk yıkama. Plan uçuş saatlerinize göre koordinatörünüzle yapılır.'],
  ['Ödeme ve kapora nasıl?', 'Kesin tutar, ödeme seçenekleri ve kapora koşulları doktor planından sonra yazılı teklifle iletilir. Teklifte döviz ve TL seçenekleri yer alır.'],
  ['Fotoğraflarım ve bilgilerim nerede saklanıyor?', 'Açık rızanızla, yalnız tedavi süreciniz için kliniğin hasta kayıt sisteminde saklanır. Yetkisiz personel göremez; silinmesini istediğinizde silinir.']
];
$('#faq').innerHTML = FAQ.map((f, i) => `<details${i === 0 ? ' open' : ''}><summary><span class="mono">${String(i + 1).padStart(2, '0')}</span><span>${f[0]}</span></summary><p>${f[1]}</p></details>`).join('');

/* =========================================================
   DİL
   ========================================================= */
const TR = {};
$$('[data-i18n]').forEach(e => { TR[e.dataset.i18n] = TR[e.dataset.i18n] || e.textContent; });
$$('[data-i18n-html]').forEach(e => { TR[e.dataset.i18nHtml] = TR[e.dataset.i18nHtml] || e.innerHTML; });
function setLang(l) {
  LANG = l;
  const D = window.I18N || {};
  const get = k => l === 'tr' ? TR[k] : (D[l] && D[l][k]) || (D.en && D.en[k]) || TR[k];
  $$('[data-i18n]').forEach(e => { const v = get(e.dataset.i18n); if (v != null) e.textContent = v; });
  $$('[data-i18n-html]').forEach(e => { const v = get(e.dataset.i18nHtml); if (v != null) e.innerHTML = v; });
  document.documentElement.lang = l;
  document.documentElement.dir = l === 'ar' ? 'rtl' : 'ltr';
  $$('.lang button').forEach(b => b.classList.toggle('on', b.dataset.lang === l));
  store.set('xp_lang', l);
}
$$('.lang button').forEach(b => b.addEventListener('click', () => setLang(b.dataset.lang)));
const saved = store.get('xp_lang', 'tr'); if (saved !== 'tr') setLang(saved);

// sticky nav gölgesi
const nav = $('#nav');
addEventListener('scroll', () => nav.classList.toggle('scrolled', scrollY > 10), { passive: true });
})();
