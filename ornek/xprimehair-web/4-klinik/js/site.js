/* XPRIME Hair · Klinik sitesi (prototip 4) */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  requestAnimationFrame(() => document.documentElement.classList.add('ready'));

  // Header gölgesi
  const hdr = $('#hdr');
  const onScroll = () => hdr.classList.toggle('scrolled', scrollY > 10);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // Açılır menüler (tıklama + klavye; hover CSS'te)
  $$('.dd > button').forEach(b => b.addEventListener('click', e => {
    const li = b.parentElement, open = !li.classList.contains('open');
    $$('.dd.open').forEach(x => { x.classList.remove('open'); x.firstElementChild.setAttribute('aria-expanded', 'false'); });
    li.classList.toggle('open', open); b.setAttribute('aria-expanded', String(open)); e.stopPropagation();
  }));
  document.addEventListener('click', () => $$('.dd.open').forEach(x => { x.classList.remove('open'); x.firstElementChild.setAttribute('aria-expanded', 'false'); }));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { $$('.dd.open').forEach(x => x.classList.remove('open')); closeMenu(); } });

  // Mobil menü
  const burger = $('.burger'), mnav = $('#mnav');
  const closeMenu = () => { mnav.hidden = true; burger.setAttribute('aria-expanded', 'false'); burger.setAttribute('aria-label', 'Menüyü aç'); document.body.style.overflow = ''; };
  burger.addEventListener('click', () => {
    const open = mnav.hidden; mnav.hidden = !open;
    burger.setAttribute('aria-expanded', String(open)); burger.setAttribute('aria-label', open ? 'Menüyü kapat' : 'Menüyü aç');
    document.body.style.overflow = open ? 'hidden' : '';
  });
  $$('#mnav a').forEach(a => a.addEventListener('click', closeMenu));

  // Öncesi / sonrası kaydırıcılar
  $$('.ba').forEach(ba => {
    const r = $('.ba-range', ba);
    const set = v => ba.style.setProperty('--pos', v + '%');
    r.addEventListener('input', () => set(r.value));
    set(r.value);
  });
  // Hero kaydırıcısı ilk açılışta bir kez yavaşça gezinir
  const heroBa = $('.ba-hero');
  if (heroBa && !reduce) {
    const r = $('.ba-range', heroBa); let t0 = null, touched = false;
    r.addEventListener('pointerdown', () => touched = true, { once: true });
    const anim = t => {
      if (touched) return; if (!t0) t0 = t; const k = (t - t0) / 2600; if (k > 1) return;
      const v = 50 + Math.sin(k * Math.PI * 2) * 16 * (1 - k); r.value = v; heroBa.style.setProperty('--pos', v + '%'); requestAnimationFrame(anim);
    };
    setTimeout(() => requestAnimationFrame(anim), 1100);
  }

  // Sayaçlar
  const fmt = n => n.toLocaleString('tr-TR');
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; io.unobserve(e.target);
    const el = e.target, to = +el.dataset.count, suf = el.dataset.suffix || '';
    if (reduce) { el.textContent = fmt(to) + suf; return; }
    const t0 = performance.now(), d = 1400;
    const step = t => { const k = Math.min(1, (t - t0) / d), v = Math.round(to * (1 - Math.pow(1 - k, 4))); el.textContent = fmt(v) + suf; if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }), { threshold: .6 });
  $$('[data-count]').forEach(el => io.observe(el));

  // CRM'e aktarım: aynı alan adındaki XPRIME CRM bu kutuyu okur
  const inbox = lead => {
    try {
      const k = 'xp-web-inbox', a = JSON.parse(localStorage.getItem(k) || '[]');
      a.push(Object.assign({ grafts: null, source: 'web', site: '4-klinik', created: new Date().toISOString() }, lead));
      localStorage.setItem(k, JSON.stringify(a)); return true;
    } catch (e) { return false; }
  };
  const phoneOk = v => v.replace(/\D/g, '').length >= 10;
  const check = (field, ok) => { field.classList.toggle('bad', !ok); const er = $('.err', field); if (er) er.hidden = ok; return ok; };

  // Norwood seçici (tepeden görünüm, ön taraf yukarıda)
  const BALD = {
    2: '<path d="M8 10 L17 6 L15 15 Z M40 10 L31 6 L33 15 Z"/>',
    3: '<path d="M6 6 H42 V9 L34 8 L32 19 L28 10 H20 L16 19 L14 8 L6 9 Z"/>',
    4: '<path d="M6 6 H42 V10 L35 9 L33 22 L24 17 L15 22 L13 9 L6 10 Z"/><ellipse cx="24" cy="38" rx="6" ry="5.5"/>',
    5: '<path d="M6 6 H42 V12 L36 11 L34 27 L24 24 L14 27 L12 11 L6 12 Z"/><ellipse cx="24" cy="37" rx="9" ry="8"/>',
    6: '<path d="M6 6 H42 V14 L37 14 L36 38 Q24 48 12 38 L11 14 L6 14 Z"/>',
    7: '<path d="M6 6 H42 V18 L38 18 L37 40 Q24 52 11 40 L10 18 L6 18 Z"/>'
  };
  const nw = $('#norwood');
  nw.innerHTML = Object.keys(BALD).map(n => `<label><input type="radio" name="norwood" value="${n}"><span><svg viewBox="0 0 48 54" aria-hidden="true"><defs><clipPath id="hc${n}"><ellipse cx="24" cy="29" rx="17" ry="22"/></clipPath></defs><ellipse cx="24" cy="29" rx="17" ry="22" fill="#3A4659"/><g clip-path="url(#hc${n})" fill="#F1D7C4">${BALD[n]}</g><ellipse cx="24" cy="29" rx="17" ry="22" fill="none" stroke="#0B1734" stroke-opacity=".18"/><path d="M21 5.5 L24 2.5 L27 5.5" fill="none" stroke="#5E6B80" stroke-width="1.2"/></svg>Evre ${n}</span></label>`).join('');

  // Analiz sihirbazı
  const card = $('#analiz'), data = {};
  const go = n => {
    $$('.astep', card).forEach(s => s.classList.toggle('on', +s.dataset.step === n));
    $$('.steps i', card).forEach((i, k) => i.classList.toggle('on', k < Math.min(n, 3)));
    const f = $(`.astep[data-step="${n}"] input, .astep[data-step="${n}"] button`, card);
    if (f && n > 1) f.focus({ preventScroll: true });
  };
  $$('input[name="gender"]', card).forEach(i => i.addEventListener('change', () => { data.gender = i.value; setTimeout(() => go(2), 220); }));
  card.addEventListener('change', e => { if (e.target.name === 'norwood') { data.norwood = +e.target.value; setTimeout(() => go(3), 220); } });
  $$('.back', card).forEach(b => b.addEventListener('click', () => go(+b.closest('.astep').dataset.step - 1)));
  card.addEventListener('submit', e => {
    e.preventDefault();
    const n = $('#aName'), p = $('#aPhone'), kv = $('input[name="kvkk"]', card);
    const a = check(n.parentElement, n.value.trim().length > 1), b = check(p.parentElement, phoneOk(p.value));
    $('.err-kvkk', card).hidden = kv.checked;
    if (!a || !b || !kv.checked) return;
    inbox({ name: n.value.trim(), phone: p.value.trim(), gender: data.gender || null, norwood: data.norwood || null, message: `Online saç analizi · ${data.gender || '-'} · Norwood ${data.norwood || '-'}` });
    go(4);
  });
  $('.again', card).addEventListener('click', () => { card.reset(); go(1); });

  // Başvuru bandı
  $$('form[data-site-form]').forEach(f => f.addEventListener('submit', e => {
    e.preventDefault();
    const n = $('input[name="name"]', f), p = $('input[name="phone"]', f);
    const a = check(n.parentElement, n.value.trim().length > 1), b = check(p.parentElement, phoneOk(p.value));
    if (!a || !b) return;
    inbox({ name: n.value.trim(), phone: p.value.trim(), gender: null, norwood: null, message: 'Hemen Başvur formu (traşsız ekim)' });
    $('.ok', f).hidden = false; f.querySelector('button[type="submit"]').disabled = true;
    f.querySelector('button[type="submit"]').textContent = 'Gönderildi';
  }));
})();
