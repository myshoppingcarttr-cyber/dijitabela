/* XPRIME Hair · Prototip 1 · etkileşimler */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const WA = '905000000000';
  const waLink = (msg) => 'https://wa.me/' + WA + '?text=' + encodeURIComponent(msg);

  /* ---------------- dil ---------------- */
  let LANG = 'tr';
  try { LANG = localStorage.getItem('xp_lang') || 'tr'; } catch (e) {}
  const LOC = { tr: 'tr-TR', en: 'en-GB', de: 'de-DE', ar: 'ar' };
  const t = (k, v) => {
    let s = (I18N[LANG] && I18N[LANG][k]) || I18N.tr[k] || k;
    if (v) Object.keys(v).forEach((x) => { s = s.replace('{' + x + '}', v[x]); });
    return s;
  };
  const fmt = (n) => Math.round(n).toLocaleString(LANG === 'ar' ? 'en-US' : LOC[LANG]);
  function applyLang(l) {
    LANG = I18N[l] ? l : 'tr';
    try { localStorage.setItem('xp_lang', LANG); } catch (e) {}
    const html = document.documentElement;
    html.lang = LANG;
    html.dir = LANG === 'ar' ? 'rtl' : 'ltr';
    $$('[data-i18n]').forEach((el) => { el.innerHTML = t(el.dataset.i18n); });
    $$('.lang button').forEach((b) => b.classList.toggle('on', b.dataset.lang === LANG));
    if (typeof renderMap === 'function') renderMap();
    if (typeof renderWizNav === 'function') renderWizNav();
    if (typeof renderCal === 'function') renderCal();
  }
  $$('.lang button').forEach((b) => b.addEventListener('click', () => applyLang(b.dataset.lang)));

  /* ---------------- üst bar ---------------- */
  const bar = $('#bar');
  const onScroll = () => bar.classList.toggle('solid', window.scrollY > 30);
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  const burger = $('#burger'), nav = $('#nav');
  burger.addEventListener('click', () => {
    const o = !nav.classList.contains('open');
    nav.classList.toggle('open', o); burger.setAttribute('aria-expanded', o);
  });
  $$('#nav a').forEach((a) => a.addEventListener('click', () => { nav.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); }));

  /* ---------------- saç derisi haritası ---------------- */
  const ZR = { frontal: [900, 1400], templeL: [200, 380], templeR: [200, 380], mid: [800, 1300], crown: [700, 1300] };
  const ORDER = ['frontal', 'templeL', 'templeR', 'mid', 'crown'];
  const NW = {
    '2': { z: ['frontal', 'templeL', 'templeR'], f: 0.45, n: 'II' },
    '3': { z: ['frontal', 'templeL', 'templeR'], f: 1, n: 'III' },
    '3v': { z: ['frontal', 'templeL', 'templeR', 'crown'], f: 1, n: 'III V' },
    '4': { z: ['frontal', 'templeL', 'templeR', 'mid'], f: 0.95, n: 'IV' },
    '5': { z: ['frontal', 'templeL', 'templeR', 'mid', 'crown'], f: 1, n: 'V' },
    '6': { z: ['frontal', 'templeL', 'templeR', 'mid', 'crown'], f: 1.12, n: 'VI' },
    '7': { z: ['frontal', 'templeL', 'templeR', 'mid', 'crown'], f: 1.25, n: 'VII' }
  };
  const map = { nw: '3', zones: new Set(NW['3'].z), custom: false, lo: 0, hi: 0 };
  const zoneEls = $$('#zones .zone');
  const folG = $('#follicles');
  const SVGNS = 'http://www.w3.org/2000/svg';

  // tohumlu rastgele
  function rng(seed) { return function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }
  // her bölgeye folikül noktaları
  (function seedFollicles() {
    const r = rng(7);
    zoneEls.forEach((p) => {
      const z = p.dataset.z, bb = p.getBBox();
      const area = bb.width * bb.height, n = Math.round(area / 58);
      for (let i = 0; i < n; i++) {
        const x = bb.x + r() * bb.width, y = bb.y + r() * bb.height;
        let inside = true;
        try { inside = p.isPointInFill(new DOMPoint(x, y)); } catch (e) {
          try { const pt = $('#scalpSvg').createSVGPoint(); pt.x = x; pt.y = y; inside = p.isPointInFill(pt); } catch (e2) { inside = true; }
        }
        if (!inside) continue;
        // ellips kafa sınırı
        if (((x - 150) ** 2) / (118 ** 2) + ((y - 190) ** 2) / (152 ** 2) > 0.93) continue;
        const c = document.createElementNS(SVGNS, 'circle');
        c.setAttribute('cx', x.toFixed(1)); c.setAttribute('cy', y.toFixed(1));
        c.setAttribute('r', (0.9 + r() * 0.9).toFixed(2));
        c.setAttribute('class', 'fol'); c.dataset.z = z;
        c.style.transitionDelay = (r() * 0.35).toFixed(2) + 's';
        folG.appendChild(c);
      }
    });
  })();
  const fols = $$('#follicles .fol');

  function calc() {
    const f = NW[map.nw].f; let lo = 0, hi = 0;
    map.zones.forEach((z) => { lo += ZR[z][0] * f; hi += ZR[z][1] * f; });
    const r50 = (x) => Math.round(x / 50) * 50;
    map.lo = r50(lo); map.hi = r50(hi);
  }
  window.renderMap = function () {
    calc();
    zoneEls.forEach((p) => p.classList.toggle('on', map.zones.has(p.dataset.z)));
    fols.forEach((c) => {
      const on = map.zones.has(c.dataset.z);
      c.setAttribute('fill', on ? '#4FC7C9' : '#506F89');
      c.style.opacity = on ? 1 : 0.28;
    });
    $$('#nwRow button').forEach((b) => { const on = b.dataset.nw === map.nw; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
    $('#mapNo').textContent = map.custom ? NW[map.nw].n + '*' : NW[map.nw].n;
    const zl = $('#zlist'); zl.innerHTML = '';
    if (!map.zones.size) { zl.innerHTML = '<li class="empty">' + t('z.none') + '</li>'; }
    ORDER.filter((z) => map.zones.has(z)).forEach((z) => {
      const li = document.createElement('li'); li.textContent = t('z.' + z); li.title = '×';
      li.addEventListener('click', () => toggleZone(z)); zl.appendChild(li);
    });
    $('#gLo').textContent = map.zones.size ? fmt(map.lo) : '0';
    $('#gHi').textContent = map.zones.size ? fmt(map.hi) : '0';
    const MAX = 6200;
    const bar = $('#gBar');
    bar.style.insetInlineStart = (map.lo / MAX * 100) + '%';
    bar.style.width = Math.max(1.5, (map.hi - map.lo) / MAX * 100) + '%';
    $('.gauge__bar em').style.left = (4000 / MAX * 100) + '%';
    let sess = t('f.none'), nights = 0;
    if (map.zones.size) {
      if (map.hi <= 3000) { sess = t('f.day1'); nights = 3; }
      else if (map.hi <= 4200) { sess = t('f.day1l'); nights = 3; }
      else { sess = t('f.day2'); nights = 4; }
    }
    $('#fSess').textContent = sess;
    $('#fStay').textContent = nights ? t('f.nights', { n: nights }) : t('f.none');
    const onlyFront = map.zones.size && !map.zones.has('mid') && !map.zones.has('crown');
    $('#fTech').textContent = !map.zones.size ? t('f.none') : (onlyFront && map.hi <= 2200 ? 'DHI' : 'Safir FUE');
  };
  function toggleZone(z) {
    map.zones.has(z) ? map.zones.delete(z) : map.zones.add(z);
    map.custom = true; renderMap();
  }
  zoneEls.forEach((p) => {
    p.addEventListener('click', () => toggleZone(p.dataset.z));
    p.addEventListener('mouseenter', () => { const tip = $('#ziptip'); tip.textContent = t('z.' + p.dataset.z); tip.classList.add('show'); });
    p.addEventListener('mouseleave', () => $('#ziptip').classList.remove('show'));
  });
  $$('#nwRow button').forEach((b) => b.addEventListener('click', () => {
    map.nw = b.dataset.nw; map.zones = new Set(NW[map.nw].z); map.custom = false; renderMap();
  }));
  $('#mapCta').addEventListener('click', () => { wiz.data.nw = map.nw; wiz.data.mapZones = Array.from(map.zones); wiz.data.mapRange = map.lo + '–' + map.hi; markNwPick(); });

  /* ---------------- yolculuk ---------------- */
  const jrItems = $$('#jrList li');
  jrItems.forEach((li, i) => li.querySelector('button').addEventListener('click', () => {
    jrItems.forEach((x) => x.classList.toggle('on', x === li));
    const img = $('#jrImg');
    img.classList.add('fade');
    setTimeout(() => { img.src = li.dataset.img; img.alt = li.dataset.alt; img.onload = () => img.classList.remove('fade'); setTimeout(() => img.classList.remove('fade'), 400); }, 220);
    $('#jrCap').textContent = String(i + 1).padStart(2, '0') + ' / 06';
  }));

  /* ---------------- analiz sihirbazı ---------------- */
  const wiz = { step: 1, data: { photos: {} } };
  const steps = $$('.wz__step');
  // Norwood seçici: haritadaki bölge şekilleriyle mini başlar
  const zonePaths = zoneEls.map((p) => [p.dataset.z, p.getAttribute('d')]);
  const nwPick = $('#nwPick');
  Object.keys(NW).forEach((k) => {
    const b = document.createElement('button'); b.type = 'button'; b.dataset.v = k;
    const paths = zonePaths.map(([z, d]) => '<path d="' + d + '" fill="' + (NW[k].z.includes(z) ? 'rgba(79,199,201,' + (0.25 + 0.4 * Math.min(1, NW[k].f)) + ')' : 'rgba(80,111,137,.55)') + '" stroke="#021130" stroke-width="3"/>').join('');
    b.innerHTML = '<svg viewBox="0 0 300 360"><defs><clipPath id="mc' + k + '"><ellipse cx="150" cy="190" rx="118" ry="152"/></clipPath></defs><ellipse cx="150" cy="190" rx="118" ry="152" fill="#506F89"/><g clip-path="url(#mc' + k + ')">' + paths + '</g><ellipse cx="150" cy="190" rx="118" ry="152" fill="none" stroke="#93A6BC" stroke-width="3"/></svg><b>' + NW[k].n + '</b>';
    b.addEventListener('click', () => { wiz.data.nw = k; markNwPick(); });
    nwPick.appendChild(b);
  });
  const unsure = document.createElement('button'); unsure.type = 'button'; unsure.dataset.v = '?';
  unsure.innerHTML = '<svg viewBox="0 0 300 360"><ellipse cx="150" cy="190" rx="118" ry="152" fill="none" stroke="#93A6BC" stroke-width="3" stroke-dasharray="10 10"/><text x="150" y="215" text-anchor="middle" font-size="90" fill="#93A6BC" font-family="Red Hat Display, sans-serif">?</text></svg><b>Emin değilim</b>';
  unsure.addEventListener('click', () => { wiz.data.nw = '?'; markNwPick(); });
  nwPick.appendChild(unsure);
  function markNwPick() { $$('#nwPick button').forEach((b) => b.classList.toggle('on', b.dataset.v === wiz.data.nw)); }

  $$('.chips').forEach((g) => $$('button', g).forEach((b) => b.addEventListener('click', () => {
    $$('button', g).forEach((x) => x.classList.toggle('on', x === b));
    wiz.data[g.dataset.name] = b.dataset.v;
    setTimeout(() => { if (wiz.step < 3) go(1); }, 220);
  })));
  $$('.up').forEach((u) => {
    const inp = $('input', u), img = $('img', u);
    u.dataset.ok = $('.up__ph b', u).textContent;
    inp.addEventListener('change', () => {
      const f = inp.files && inp.files[0]; if (!f) return;
      if (img.dataset.url) URL.revokeObjectURL(img.dataset.url);
      const url = URL.createObjectURL(f); img.src = url; img.dataset.url = url; img.alt = u.dataset.ok;
      u.classList.add('has'); wiz.data.photos[u.dataset.k] = f.name;
    });
  });
  function renderWiz() {
    steps.forEach((s) => s.classList.toggle('on', +s.dataset.step === wiz.step));
    $('#wzCount').textContent = wiz.step + ' / 5';
    $('#wzProg').style.width = (wiz.step * 20) + '%';
    $$('#anSteps li').forEach((li, i) => { li.classList.toggle('on', i + 1 === wiz.step); li.classList.toggle('ok', i + 1 < wiz.step); });
    renderWizNav();
  }
  window.renderWizNav = function () {
    $('#wzBack').style.visibility = wiz.step > 1 ? 'visible' : 'hidden';
    $('#wzNext').textContent = wiz.step === 5 ? t('w.submit') : t('w.next');
  };
  function valid() {
    const e = $('#wzErr'); e.textContent = '';
    if (wiz.step === 1 && !wiz.data.age) return flash('Lütfen yaş aralığınızı seçin.');
    if (wiz.step === 2 && !wiz.data.duration) return flash('Lütfen bir süre seçin.');
    if (wiz.step === 3 && !wiz.data.nw) return flash('Size en yakın görünümü seçin.');
    if (wiz.step === 5) {
      const f = $('#wz'); let bad = false;
      const name = f.name.value.trim(), ph = f.phone.value.replace(/\D/g, '');
      f.name.closest('.fld').classList.toggle('bad', name.length < 3); if (name.length < 3) bad = true;
      f.phone.closest('.fld').classList.toggle('bad', ph.length < 7); if (ph.length < 7) bad = true;
      if (bad) { e.textContent = 'Ad soyad ve telefon numaranızı kontrol edin.'; return false; }
      if (!f.kvkk.checked) { e.textContent = 'Devam etmek için KVKK onayı gereklidir.'; return false; }
    }
    return true;
  }
  function flash(msg) {
    const st = steps[wiz.step - 1]; let p = $('.wz__flash', st);
    if (!p) { p = document.createElement('p'); p.className = 'err wz__flash'; p.setAttribute('role', 'alert'); st.appendChild(p); }
    p.textContent = msg; return false;
  }
  function go(d) {
    if (d > 0 && !valid()) return;
    $$('.wz__flash').forEach((x) => { x.textContent = ''; });
    if (d > 0 && wiz.step === 5) return submit();
    wiz.step = Math.min(5, Math.max(1, wiz.step + d)); renderWiz();
    if (window.innerWidth < 960) $('#wz').scrollIntoView({ block: 'start', behavior: 'smooth' });
  }
  $('#wzNext').addEventListener('click', () => go(1));
  $('#wzBack').addEventListener('click', () => go(-1));
  function submit() {
    const f = $('#wz');
    const ref = 'L-' + (4100 + Math.floor(Math.random() * 5800));
    const lang = f.lang.value;
    const agent = lang === 'TR' ? { n: 'Emre Koç', r: 'Yurt içi hasta danışmanı' } : { n: 'Selin Arslan', r: 'Uluslararası hasta danışmanı' };
    const nPh = Object.keys(wiz.data.photos).length;
    const lead = { ref, at: new Date().toISOString(), source: 'Web sitesi · Online analiz', name: f.name.value.trim(), phone: f.cc.value + ' ' + f.phone.value.trim(), email: f.email.value.trim(), lang, age: wiz.data.age, duration: wiz.data.duration, norwood: wiz.data.nw, mapZones: wiz.data.mapZones || [], photos: nPh, prior: f.prior.checked, meds: f.meds.checked, iys: f.iys.checked, assigned: agent.n, stage: 'Yeni lead' };
    try { const a = JSON.parse(localStorage.getItem('xprime_leads') || '[]'); a.push(lead); localStorage.setItem('xprime_leads', JSON.stringify(a)); } catch (e) {}
    $('#doneRef').textContent = ref;
    $('#cf1').textContent = 'Kaynak: Web sitesi · Online analiz · Norwood ' + (NW[wiz.data.nw] ? NW[wiz.data.nw].n : '?') + ' · ' + nPh + ' fotoğraf';
    $('#cf2').textContent = agent.n + ' · ' + agent.r + ' (' + lang + ')';
    const msg = {
      TR: 'Merhaba, web sitenizden online saç analizi gönderdim. Talep no: #' + ref + '. Adım: ' + lead.name + '.',
      EN: 'Hello, I sent an online hair analysis on your website. Request no: #' + ref + '. My name: ' + lead.name + '.',
      DE: 'Hallo, ich habe auf Ihrer Website eine Online-Haaranalyse gesendet. Anfrage-Nr.: #' + ref + '. Mein Name: ' + lead.name + '.',
      AR: 'مرحبًا، أرسلت تحليل الشعر عبر موقعكم. رقم الطلب: #' + ref + '. اسمي: ' + lead.name + '.'
    }[lang];
    $('#doneWa').href = waLink(msg);
    steps.forEach((s) => s.classList.remove('on'));
    $('#wzNav').hidden = true; $('.wz__top').hidden = true;
    const done = $('#wzDone'); done.hidden = false;
    $$('#crmFlow li').forEach((li) => { li.style.animation = 'none'; li.offsetHeight; li.style.animation = ''; });
    $$('#anSteps li').forEach((li) => { li.classList.remove('on'); li.classList.add('ok'); });
    $('#wz').scrollIntoView({ block: 'start', behavior: 'smooth' });
  }
  $('#wzReset').addEventListener('click', () => {
    const f = $('#wz'); f.reset(); wiz.step = 1; wiz.data = { photos: {} };
    $$('.chips button, #nwPick button').forEach((b) => b.classList.remove('on'));
    $$('.up').forEach((u) => { u.classList.remove('has'); $('img', u).removeAttribute('src'); });
    $('#wzDone').hidden = true; $('#wzNav').hidden = false; $('.wz__top').hidden = false; renderWiz();
  });
  const dlg = $('#kvkkDlg');
  [$('#kvkkOpen'), $('#kvkkOpen2')].forEach((b) => b.addEventListener('click', (e) => { e.preventDefault(); if (dlg.showModal) dlg.showModal(); }));

  /* ---------------- teknikler ---------------- */
  $$('#techList .tr').forEach((a) => $('.tr__h', a).addEventListener('click', () => {
    const was = a.classList.contains('on');
    $$('#techList .tr').forEach((x) => x.classList.remove('on'));
    if (!was) a.classList.add('on');
  }));

  /* ---------------- önce / sonra (illüstrasyon) ---------------- */
  function drawScalp(cv, dense) {
    const c = cv.getContext('2d'), W = cv.width, H = cv.height, cx = W * 0.5, cy = H * 0.54;
    const g = c.createRadialGradient(cx, cy, 20, cx, cy, W * 0.62);
    g.addColorStop(0, '#d9b49b'); g.addColorStop(0.6, '#c99f86'); g.addColorStop(1, '#a87c66');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    const r = rng(dense ? 11 : 11);
    const N = dense ? 17000 : 17000;
    for (let i = 0; i < N; i++) {
      const a = r() * Math.PI * 2, d = Math.sqrt(r()) * W * 0.75;
      const x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d;
      // seyrek: tepede açıklık
      const keep = dense ? 0.97 : Math.min(1, Math.max(0, (d - 70) / 420)) * 0.42 + 0.03;
      if (r() > keep) continue;
      const ang = a + 1.15 + (r() - 0.5) * 0.35;
      const len = 26 + r() * 46;
      const cx1 = x + Math.cos(ang) * len * 0.5 + Math.cos(ang + 1.2) * 6;
      const cy1 = y + Math.sin(ang) * len * 0.5 + Math.sin(ang + 1.2) * 6;
      const shade = 18 + Math.floor(r() * 30);
      c.strokeStyle = 'rgba(' + (shade + 14) + ',' + (shade + 4) + ',' + shade + ',' + (0.75 + r() * 0.25) + ')';
      c.lineWidth = 1.2 + r() * 1.3;
      c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(cx1, cy1, x + Math.cos(ang) * len, y + Math.sin(ang) * len); c.stroke();
    }
    // hafif ışık
    const s = c.createRadialGradient(W * 0.38, H * 0.3, 10, W * 0.38, H * 0.3, W * 0.6);
    s.addColorStop(0, 'rgba(255,255,255,.10)'); s.addColorStop(1, 'rgba(0,0,0,.18)');
    c.fillStyle = s; c.fillRect(0, 0, W, H);
  }
  drawScalp($('#cvBefore'), false); drawScalp($('#cvAfter'), true);
  const cmp = $('#cmp');
  $('#cmpR').addEventListener('input', (e) => cmp.style.setProperty('--p', e.target.value + '%'));

  /* ---------------- paket ---------------- */
  const PRICE = { fue: ['Safir FUE', 1950], dhi: ['DHI', 2450], beard: ['Sakal ekimi', 1450], brow: ['Kaş ekimi', 950] };
  const RATE = { EUR: 1, TRY: 49.5, GBP: 0.86, USD: 1.17 };
  const pk = { tech: 'fue', nights: 3, vip: true, tr: false, prp: 1, cur: 'EUR' };
  const money = (eur) => {
    let v = eur * RATE[pk.cur]; v = pk.cur === 'TRY' ? Math.round(v / 100) * 100 : Math.round(v / 5) * 5;
    try { return new Intl.NumberFormat(LANG === 'ar' ? 'en-US' : LOC[LANG], { style: 'currency', currency: pk.cur, maximumFractionDigits: 0 }).format(v); }
    catch (e) { return v + ' ' + pk.cur; }
  };
  function renderPkg() {
    const L = [[PRICE[pk.tech][0] + ' · operasyon, ilaçlar, ilk yıkama', PRICE[pk.tech][1]]];
    L.push([pk.nights + ' gece otel · kahvaltı', pk.nights * 70]);
    if (pk.vip) L.push(['VIP transfer', 60]);
    if (pk.tr) L.push(['Kişisel tercüman', 120]);
    if (pk.prp) L.push([pk.prp + ' × PRP seansı', pk.prp * 60]);
    L.push(['12 ay online takip', 0]);
    const tot = L.reduce((s, x) => s + x[1], 0);
    $('#rxLines').innerHTML = L.map((x) => '<li><span>' + x[0] + '</span><span' + (x[1] ? '' : ' class="inc"') + '>' + (x[1] ? money(x[1]) : 'dahil') + '</span></li>').join('');
    $('#rxTot').textContent = money(tot);
    $('#pkNights').textContent = pk.nights; $('#pkPrp').textContent = pk.prp;
    $$('#cur button').forEach((b) => b.classList.toggle('on', b.dataset.c === pk.cur));
    const msg = 'Merhaba, web sitenizdeki paket oluşturucudan teklif istiyorum:\n• ' + L.map((x) => x[0]).join('\n• ') + '\nÖrnek toplam: ' + money(tot) + ' (' + pk.cur + ')';
    $('#pkCta').href = waLink(msg);
  }
  $$('#pkTech input').forEach((i) => i.addEventListener('change', () => { pk.tech = i.value; renderPkg(); }));
  $$('[data-d]').forEach((b) => b.addEventListener('click', () => { pk.nights = Math.min(7, Math.max(0, pk.nights + +b.dataset.d)); renderPkg(); }));
  $$('[data-p]').forEach((b) => b.addEventListener('click', () => { pk.prp = Math.min(3, Math.max(0, pk.prp + +b.dataset.p)); renderPkg(); }));
  $('#pkVip').addEventListener('change', (e) => { pk.vip = e.target.checked; renderPkg(); });
  $('#pkTr').addEventListener('change', (e) => { pk.tr = e.target.checked; renderPkg(); });
  $$('#cur button').forEach((b) => b.addEventListener('click', () => { pk.cur = b.dataset.c; renderPkg(); }));

  /* ---------------- iyileşme ---------------- */
  const REC = [
    { k: 'GÜN 1', t: 'Operasyon ertesi', len: 5, crust: 1, p: 'Ekim alanında hafif kızarıklık ve küçük kabuklar olur. Bandaj ertesi gün kontrolde çıkarılır.', d: ['Yarı oturur pozisyonda uyuyun', 'Ekim alanına dokunmayın', 'Verilen ilaçları saatinde kullanın'] },
    { k: 'GÜN 3', t: 'İlk yıkama', len: 6, crust: 1, p: 'İlk yıkama klinikte yapılır ve size evde nasıl yıkayacağınız adım adım gösterilir.', d: ['Losyonu tarif edildiği gibi uygulayın', 'Duşta suyu doğrudan ekim alanına tutmayın', 'Şapka takmadan önce danışın'] },
    { k: 'GÜN 10', t: 'Kabuklar düşer', len: 7, crust: 0, p: 'Kabuklar yumuşak yıkamalarla kendiliğinden düşer. Kızarıklık çoğu hastada azalır.', d: ['Kabukları zorla koparmayın', 'Hafif yürüyüşe dönebilirsiniz', 'Güneşten korunun'] },
    { k: 'HAFTA 3–8', t: 'Şok dökülme', len: 0, crust: 0, shed: 1, p: 'Ekilen kılların bir kısmı dökülür. Kökler yerinde kalır; bu beklenen bir dönemdir, endişe etmeyin.', d: ['Fotoğraf çekip bize gönderin', 'Spora hekiminizin izniyle dönün', 'Sorularınızı WhatsApp\'tan yazın'] },
    { k: 'AY 3–4', t: 'İlk çıkış', len: 18, crust: 0, p: 'Yeni saçlar ince ve yumuşak teller halinde çıkmaya başlar. Kaşıntı ve tek tük sivilce görülebilir.', d: ['3. ay fotoğraf kontrolü', 'Kaşıntıda hekime danışın', 'Saç kesimi için makas kullanılabilir'] },
    { k: 'AY 6', t: 'Belirgin değişim', len: 46, crust: 0, p: 'Çoğu hastada yoğunluk aynada belirgin hale gelir. Teller kalınlaşmaya devam eder.', d: ['6. ay fotoğraf kontrolü', 'Gerekirse PRP desteği konuşulur'] },
    { k: 'AY 9', t: 'Kalınlaşma', len: 68, crust: 0, p: 'Saçlar kalınlaşır ve doğal yönünü alır; şekil vermek kolaylaşır.', d: ['9. ay fotoğraf kontrolü', 'Boya ve şekillendirici serbesttir'] },
    { k: 'AY 12', t: 'Son görünüme yakın', len: 88, crust: 0, p: 'Ön bölgede sonuç büyük ölçüde oturur. Tepe bölgesinde olgunlaşma 12–18 aya kadar sürebilir.', d: ['12. ay hekim değerlendirmesi', 'Sonuç fotoğraflarınız dosyanıza eklenir'] }
  ];
  $('#rcTicks').innerHTML = REC.map((r, i) => '<li data-i="' + i + '">' + r.k + '</li>').join('');
  const hairs = $('#rcHairs');
  function renderRec(i) {
    const s = REC[i], rr = rng(3); let h = '';
    for (let n = 0; n < 9; n++) {
      const x = 36 + n * 46 + (rr() - 0.5) * 10, tilt = 10 + rr() * 8, L = s.len * (0.8 + rr() * 0.4);
      h += '<path d="M' + x + ' 236 Q ' + (x + 2) + ' 205 ' + (x + 4) + ' 170" stroke="#506F89" stroke-width="1.5" fill="none"/>';
      h += '<ellipse cx="' + x + '" cy="238" rx="5" ry="8" fill="#A46F5F"/>';
      if (L > 0) h += '<path d="M' + (x + 4) + ' 170 q ' + tilt * 0.4 + ' ' + (-L * 0.55) + ' ' + tilt + ' ' + (-L) + '" stroke="#E8EDF3" stroke-width="' + (1.2 + Math.min(1.6, s.len / 70)) + '" fill="none" stroke-linecap="round"/>';
      if (s.crust) h += '<circle cx="' + (x + 4) + '" cy="168" r="3.2" fill="#8a4b3c"/>';
      if (s.shed) h += '<path d="M' + (x + 12) + ' 166 q 8 -3 18 -1" stroke="#93A6BC" stroke-width="1.2" fill="none" opacity=".7"/>';
    }
    hairs.innerHTML = h;
    $('#rcK').textContent = s.k; $('#rcT').textContent = s.t; $('#rcP').textContent = s.p;
    $('#rcDo').innerHTML = s.d.map((x) => '<li>' + x + '</li>').join('');
    $$('#rcTicks li').forEach((li, j) => li.classList.toggle('on', j === i));
    const R = $('#rcR'); R.value = i; R.style.setProperty('--rp', (i / 7 * 100) + '%');
  }
  $('#rcR').addEventListener('input', (e) => renderRec(+e.target.value));
  $$('#rcTicks li').forEach((li) => li.addEventListener('click', () => renderRec(+li.dataset.i)));

  /* ---------------- yorumlar ---------------- */
  const tr = $('#rvTrack');
  const stepW = () => (tr.firstElementChild ? tr.firstElementChild.getBoundingClientRect().width + 20 : 320);
  $('#rvNext').addEventListener('click', () => tr.scrollBy({ left: (document.dir === 'rtl' ? -1 : 1) * stepW(), behavior: 'smooth' }));
  $('#rvPrev').addEventListener('click', () => tr.scrollBy({ left: (document.dir === 'rtl' ? 1 : -1) * stepW(), behavior: 'smooth' }));

  /* ---------------- online görüşme ---------------- */
  const cal = { day: 0, slot: null, ch: 'WhatsApp görüntülü' };
  const days = [];
  (function () { const d = new Date(); d.setHours(12, 0, 0, 0); while (days.length < 6) { d.setDate(d.getDate() + 1); if (d.getDay() !== 0) days.push(new Date(d)); } })();
  const SLOTS = ['10:00', '10:30', '11:00', '11:30', '12:00', '13:30', '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00', '17:30', '18:00'];
  const busy = (di, si) => ((di * 7 + si * 13 + days[di].getDate()) % 5) === 0;
  window.renderCal = function () {
    const loc = LOC[LANG];
    $('#calDays').innerHTML = days.map((d, i) => '<button type="button" data-i="' + i + '" class="' + (i === cal.day ? 'on' : '') + '"><span class="mono">' + d.toLocaleDateString(loc, { weekday: 'short' }) + '</span><b>' + d.getDate() + '</b><span class="mono">' + d.toLocaleDateString(loc, { month: 'short' }) + '</span></button>').join('');
    $('#calSlots').innerHTML = SLOTS.map((s, i) => '<button type="button" data-s="' + s + '"' + (busy(cal.day, i) ? ' disabled aria-label="' + s + ' dolu"' : '') + ' class="' + (cal.slot === s ? 'on' : '') + '">' + s + '</button>').join('');
    $$('#calDays button').forEach((b) => b.addEventListener('click', () => { cal.day = +b.dataset.i; cal.slot = null; renderCal(); }));
    $$('#calSlots button').forEach((b) => b.addEventListener('click', () => { cal.slot = b.dataset.s; renderCal(); }));
    const cta = $('#calCta');
    if (cal.slot) {
      const d = days[cal.day];
      const ds = d.toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long' });
      $('#calSel').textContent = d.toLocaleDateString(loc, { weekday: 'long', day: 'numeric', month: 'long' }) + ' · ' + cal.slot + ' (GMT+3)';
      cta.setAttribute('aria-disabled', 'false');
      cta.href = waLink('Merhaba, ' + ds + ' saat ' + cal.slot + ' (İstanbul saati) için ' + cal.ch + ' ön görüşme talep ediyorum.');
    } else {
      $('#calSel').textContent = t('cs.pick'); cta.setAttribute('aria-disabled', 'true'); cta.removeAttribute('href');
    }
  };
  $$('#csCh button').forEach((b) => b.addEventListener('click', () => {
    cal.ch = b.dataset.v; $$('#csCh button').forEach((x) => x.classList.toggle('on', x === b)); renderCal();
  }));

  /* ---------------- başlat ---------------- */
  renderWiz(); renderPkg(); renderRec(0);
  applyLang(LANG);
})();
