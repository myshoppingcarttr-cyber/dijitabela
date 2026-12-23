/* XPRIME Hair · site etkileşimleri */
(function () {
  'use strict';
  const I = window.XP_I18N || {}, C = window.XP_CONFIG || {};
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.documentElement, body = document.body;
  const RTL = root.dir === 'rtl';

  /* dil tercihi */
  try { localStorage.setItem('xp-lang', I.lang); } catch (e) {}
  $$('[data-lang-set]').forEach(a => a.addEventListener('click', () => { try { localStorage.setItem('xp-lang', a.dataset.langSet); } catch (e) {} }));

  /* toast */
  let tt; function toast(m) { const t = $('#toast'); if (!t) return; t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 4200); }
  window.XP_TOAST = toast;

  /* WhatsApp */
  $$('[data-wa]').forEach(a => {
    if (C.WHATSAPP) { a.href = 'https://wa.me/' + C.WHATSAPP; a.target = '_blank'; a.rel = 'noopener'; }
    else a.addEventListener('click', e => { e.preventDefault(); toast(I.wa_toast); });
  });

  /* başlık: hero üstünde şeffaf → kaydırınca dolu */
  const hdr = $('#hdr'), onHero = root.classList.contains('on-hero');
  function onScroll() {
    const y = scrollY;
    if (onHero) {
      const lim = (($('.hero') || {}).offsetHeight || 600) - 120;
      root.classList.toggle('on-hero', y < lim);
      root.classList.toggle('scrolled', y > 36);
    }
    const mb = $('#mbar'); if (mb) mb.classList.toggle('on', y > 500);
  }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* mega menü */
  const mm = $('#mm');
  if (mm) {
    const b = $('button', mm); let tm;
    const open = v => { mm.classList.toggle('open', v); b.setAttribute('aria-expanded', v); };
    b.addEventListener('click', () => open(!mm.classList.contains('open')));
    mm.addEventListener('mouseenter', () => { clearTimeout(tm); if (matchMedia('(hover:hover)').matches) open(true); });
    mm.addEventListener('mouseleave', () => { tm = setTimeout(() => open(false), 180); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') { open(false); b.focus(); } });
    document.addEventListener('click', e => { if (!mm.contains(e.target)) open(false); });
  }
  /* mobil menü */
  const burger = $('.burger');
  if (burger) burger.addEventListener('click', () => {
    const v = !body.classList.contains('menu-open'); body.classList.toggle('menu-open', v); burger.setAttribute('aria-expanded', v);
    if (window.__lenis) v ? window.__lenis.stop() : window.__lenis.start();
  });

  /* hero video: masaüstü/mobil kaynak, durdur düğmesi */
  const hv = $('#heroVid');
  if (hv) {
    const mob = matchMedia('(max-width:720px)').matches;
    if (mob) hv.poster = hv.dataset.posterM;
    const saveData = navigator.connection && navigator.connection.saveData;
    if (!RM && !saveData) {
      if (mob) hv.innerHTML = `<source src="${hv.dataset.srcM}" type="video/mp4">`;
      else hv.innerHTML = `<source src="${hv.dataset.srcD}" type="video/mp4"><source src="${hv.dataset.srcDw}" type="video/webm">`;
      hv.load(); const p = hv.play(); if (p && p.catch) p.catch(() => {});
    } else hv.removeAttribute('autoplay');
    const vb = $('#vctl');
    if (vb) {
      if (RM || saveData) vb.hidden = true;
      vb.addEventListener('click', () => {
        if (hv.paused) { hv.play(); vb.innerHTML = '<svg aria-hidden="true"><use href="#i-pause"/></svg>'; vb.setAttribute('aria-label', vb.dataset.lPause); }
        else { hv.pause(); vb.innerHTML = '<svg aria-hidden="true"><use href="#i-play"/></svg>'; vb.setAttribute('aria-label', vb.dataset.lPlay); }
      });
    }
  }
  /* tembel video (tedavi sayfası) */
  const lv = $$('video[data-lazyvid]');
  if (lv.length && 'IntersectionObserver' in window && !RM) {
    const io = new IntersectionObserver(es => es.forEach(en => {
      const v = en.target;
      if (en.isIntersecting) { if (!v.src) v.src = v.dataset.lazyvid; v.play().catch(() => {}); } else if (v.src) v.pause();
    }), { rootMargin: '200px' });
    lv.forEach(v => io.observe(v));
  }

  /* tedavi dizini: üzerine gelince yüzen görsel */
  const txi = $('#txIndex');
  if (txi && matchMedia('(hover:hover) and (min-width:1181px)').matches) {
    const fl = $('.tx-float', txi), imgs = $$('img', fl);
    let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
    const loop = () => { cx += (tx - cx) * .14; cy += (ty - cy) * .14; fl.style.top = cy + 'px'; raf = requestAnimationFrame(loop); };
    $$('.tx-row', txi).forEach(r => {
      r.addEventListener('mouseenter', () => { imgs.forEach(i => i.classList.toggle('on', i.dataset.k === r.dataset.k)); fl.classList.add('on'); if (!raf) raf = requestAnimationFrame(loop); });
    });
    txi.addEventListener('mousemove', e => { const b = txi.getBoundingClientRect(); ty = e.clientY - b.top - fl.offsetHeight / 2; });
    txi.addEventListener('mouseleave', () => { fl.classList.remove('on'); cancelAnimationFrame(raf); raf = 0; });
  }

  /* öncesi/sonrası */
  $$('[data-ba]').forEach(b => {
    const r = $('input', b); const set = v => b.style.setProperty('--p', v + '%');
    r.addEventListener('input', () => set(r.value)); set(r.value);
  });

  /* para birimi */
  function fmt(n, c) {
    const loc = { tr: 'tr-TR', en: 'en-GB', de: 'de-DE', ar: 'ar' }[I.lang] || 'en';
    return new Intl.NumberFormat(loc === 'ar' ? 'en-US' : loc, { style: 'currency', currency: c, maximumFractionDigits: 0 }).format(n);
  }
  function setCur(c) {
    try { localStorage.setItem('xp-cur', c); } catch (e) {}
    $$('[data-cur]').forEach(b => b.setAttribute('aria-pressed', b.dataset.cur === c));
    $$('[data-price]').forEach(el => {
      let v = +el.dataset.price * (I.rates[c] || 1);
      v = c === 'TRY' ? Math.round(v / 500) * 500 : Math.round(v / 10) * 10;
      el.textContent = fmt(v, c);
    });
  }
  if ($('[data-price]')) {
    let c = I.defcur; try { c = localStorage.getItem('xp-cur') || c; } catch (e) {}
    setCur(c); $$('[data-cur]').forEach(b => b.addEventListener('click', () => setCur(b.dataset.cur)));
  }

  /* sonuç filtresi */
  const cases = $('#cases');
  if (cases) $$('[data-filter]').forEach(b => b.addEventListener('click', () => {
    const f = b.dataset.filter;
    $$('[data-filter]').forEach(x => x.setAttribute('aria-pressed', x === b));
    $$('.case', cases).forEach(c => { c.hidden = !(f === 'all' || c.dataset.cat === f || c.dataset.cat === 'all'); });
  }));

  /* formlar → CRM köprüsü */
  const isName = v => v.trim().split(/\s+/).length >= 2 && v.trim().length >= 4;
  const isPhone = v => v.replace(/[^\d]/g, '').length >= 10;
  const isMail = v => !v || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
  const refNo = () => 'XP-' + Date.now().toString(36).toUpperCase().slice(-6);
  function pushLead(lead) {
    try { const k = 'xp-web-inbox'; const a = JSON.parse(localStorage.getItem(k) || '[]'); a.push(lead); localStorage.setItem(k, JSON.stringify(a)); } catch (e) {}
    if (C.CRM_API_URL) {
      try { fetch(C.CRM_API_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(lead), mode: 'cors', keepalive: true }).catch(() => {}); } catch (e) {}
    }
  }
  window.XP_PUSH = pushLead;
  function validate(f) {
    let ok = true;
    const chk = (name, fn) => { const i = f.elements[name]; if (!i) return; const fl = i.closest('.fld'); const good = fn(i.value); fl.classList.toggle('err', !good); if (!good && ok) { i.focus(); ok = false; } };
    chk('name', isName); chk('phone', isPhone); chk('email', isMail);
    const k = f.elements.kvkk; if (k) { const l = k.closest('.chk'); l.classList.toggle('err', !k.checked); if (!k.checked && ok) { k.focus(); ok = false; } }
    return ok;
  }
  function done(f, ref) {
    const box = $('#ok-' + f.dataset.form); f.style.display = 'none';
    if (box) { box.classList.add('on'); $('.ref', box).textContent = I.form.ref + ' · ' + ref; box.focus(); }
  }
  window.XP_VALIDATE = validate; window.XP_DONE = done; window.XP_REF = refNo;
  $$('form[data-form]').forEach(f => {
    if (f.dataset.form === 'wiz') return;
    f.addEventListener('submit', e => {
      e.preventDefault();
      if (f.elements.website && f.elements.website.value) return;
      if (!validate(f)) return;
      const ref = refNo(), g = n => (f.elements[n] ? f.elements[n].value.trim() : '');
      const lead = { ref, name: g('name'), phone: g('phone'), email: g('email'), treatment: g('treatment'), message: g('message'), source: 'web', site: C.SITE_ID || '7-kurumsal', form: f.dataset.form, lang: I.lang, page: location.pathname.split('/').pop(), created: new Date().toISOString() };
      if (f.dataset.form === 'planner' && window.__xp) { lead.grafts = window.__xp.total(); lead.zones = window.__xp.zones(); lead.form = 'planlayici'; }
      pushLead(lead); done(f, ref);
    });
    $$('input,select,textarea', f).forEach(i => i.addEventListener('input', () => { const fl = i.closest('.fld'); if (fl) fl.classList.remove('err'); const c = i.closest('.chk'); if (c) c.classList.remove('err'); }));
  });

  /* analiz sihirbazı */
  const wiz = $('#f-wiz');
  if (wiz) {
    const steps = $$('.wiz-step', wiz), bars = $$('.wiz-prog i'), next = $('#wNext'), back = $('#wBack'), send = $('#wSend');
    let s = 0, gender = 'm', nw = 'III', fw = 1, ch = '';
    const NWG = { II: [1000, 1800], III: [1800, 2600], IV: [2600, 3300], V: [3200, 3900], VI: [3800, 4500], VII: [4200, 5000] };
    const FWG = [[900, 1500], [1500, 2200], [1800, 2600], [2200, 3000]];
    const nwBald = { II: 'M10 9 Q18 5 26 9 L24 13 Q18 10 12 13Z', III: 'M9 9 Q18 3 27 9 L25 17 Q18 12 11 17Z', IV: 'M9 9 Q18 3 27 9 L25 18 Q18 14 11 18Z M14 26 a4 3.5 0 1 0 8 0 a4 3.5 0 1 0 -8 0', V: 'M8 10 Q18 2 28 10 L26 22 Q18 17 10 22Z M13 27 a5 4.5 0 1 0 10 0 a5 4.5 0 1 0 -10 0', VI: 'M7 11 Q18 1 29 11 L28 29 Q18 34 8 29Z', VII: 'M6 12 Q18 0 30 12 L30 31 Q18 37 6 31Z' };
    const box = $('#nwM');
    Object.keys(nwBald).forEach(k => {
      const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-pressed', k === nw); b.setAttribute('aria-label', 'Norwood ' + k);
      b.innerHTML = `<svg viewBox="0 0 36 42" aria-hidden="true"><ellipse cx="18" cy="21" rx="14" ry="17.5" fill="#3B2A20" stroke="currentColor" stroke-width=".8"/><path d="${nwBald[k]}" fill="#EBD3C2"/></svg>${k}`;
      b.addEventListener('click', () => { nw = k; $$('button', box).forEach(x => x.setAttribute('aria-pressed', x === b)); est(); });
      box.appendChild(b);
    });
    $$('#wGender .chip').forEach(b => b.addEventListener('click', () => {
      gender = b.dataset.g; $$('#wGender .chip').forEach(x => x.setAttribute('aria-pressed', x === b));
      $('#nwM').hidden = gender !== 'm'; $('#nwF').hidden = gender !== 'f';
      const sel = $('#w-t'); if (gender === 'f' && sel.selectedIndex === 0) sel.selectedIndex = 4; est();
    }));
    $$('#nwF .chip').forEach(b => b.addEventListener('click', () => { fw = +b.dataset.fw; $$('#nwF .chip').forEach(x => x.setAttribute('aria-pressed', x === b)); est(); }));
    $$('#wCh .chip').forEach(b => b.addEventListener('click', () => { ch = b.dataset.ch; $$('#wCh .chip').forEach(x => x.setAttribute('aria-pressed', x === b)); }));
    ch = ($('#wCh .chip') || {}).dataset ? $('#wCh .chip').dataset.ch : '';
    const nf = new Intl.NumberFormat(I.lang === 'ar' ? 'en-US' : I.lang);
    function est() { const r = gender === 'm' ? NWG[nw] : FWG[fw]; $('#estN').textContent = nf.format(r[0]) + '–' + nf.format(r[1]); return r; }
    est();
    $$('.drop input').forEach(inp => inp.addEventListener('change', () => {
      const f = inp.files && inp.files[0]; const l = inp.closest('label'); const old = $('img', l); if (old) old.remove();
      if (f) { const im = document.createElement('img'); im.alt = ''; im.src = URL.createObjectURL(f); l.appendChild(im); }
    }));
    function go(n) {
      s = Math.max(0, Math.min(steps.length - 1, n));
      steps.forEach((x, i) => x.classList.toggle('on', i === s)); bars.forEach((x, i) => x.classList.toggle('on', i <= s));
      back.hidden = s === 0; next.hidden = s === steps.length - 1; send.hidden = s !== steps.length - 1;
      const h = $('h2', steps[s]); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
      const w = $('#wiz'); if (w.getBoundingClientRect().top < 60) w.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' });
    }
    next.addEventListener('click', () => go(s + 1)); back.addEventListener('click', () => go(s - 1));
    wiz.addEventListener('submit', e => {
      e.preventDefault();
      if (wiz.elements.website.value) return;
      if (!validate(wiz)) return;
      const ref = refNo(), r = est(), g = n => wiz.elements[n].value.trim();
      const photos = $$('.drop input').filter(i => i.files && i.files.length).length;
      pushLead({ ref, name: g('name'), phone: g('phone'), email: g('email'), treatment: g('treatment'), gender, norwood: gender === 'm' ? nw : 'F' + (fw + 1), since: g('since'),
        grafts: Math.round((r[0] + r[1]) / 2), graftRange: r, photos, channel: ch, source: 'web', site: C.SITE_ID || '7-kurumsal', form: 'analiz', lang: I.lang, created: new Date().toISOString() });
      $('.wiz-prog').hidden = true; done(wiz, ref);
    });
  }

  /* sayfa geçişi */
  const pt = $('#pt');
  if (pt && !RM) {
    addEventListener('pageshow', () => pt.classList.remove('on'));
    document.addEventListener('click', e => {
      const a = e.target.closest('a'); if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank' || a.hasAttribute('download')) return;
      const h = a.getAttribute('href'); if (!h || h.startsWith('#') || h.startsWith('http') || h.startsWith('mailto') || h.startsWith('tel') || !/\.html($|[?#])/.test(h)) return;
      e.preventDefault(); pt.classList.add('on'); setTimeout(() => { location.href = a.href; }, 320);
    });
  }

  /* hareket: Lenis + GSAP */
  function motion() {
    if (RM) { root.classList.add('rm'); return; }
    if (window.Lenis) {
      const L = new window.Lenis({ lerp: .1, smoothWheel: true });
      window.__lenis = L;
      if (window.gsap && window.ScrollTrigger) { L.on('scroll', window.ScrollTrigger.update); gsap.ticker.add(t => L.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
      else { const f = t => { L.raf(t); requestAnimationFrame(f); }; requestAnimationFrame(f); }
      $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => { const t = $(a.getAttribute('href')); if (t && a.getAttribute('href').length > 1) { e.preventDefault(); L.scrollTo(t, { offset: -90 }); } }));
    }
    const G = window.gsap, ST = window.ScrollTrigger;
    if (!G || !ST) { $$('[data-rv],[data-in],[data-up]').forEach(el => { el.style.clipPath = 'none'; el.style.opacity = 1; el.style.transform = 'none'; }); return; }
    G.registerPlugin(ST);
    // hero girişi (bir kez)
    const ins = $$('.hero [data-in]');
    if (ins.length) G.to(ins, { opacity: 1, y: 0, duration: 1.1, ease: 'expo.out', stagger: .09, delay: .15 });
    if (hv) G.to(hv, { scale: 1.08, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    // görsel açılışları (yalnız büyük görseller)
    $$('[data-rv]').forEach(el => {
      const im = $('img', el);
      ST.create({ trigger: el, start: 'top 88%', once: true, onEnter: () => {
        G.to(el, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.2, ease: 'expo.out' });
        if (im) G.fromTo(im, { scale: 1.12 }, { scale: 1, duration: 1.6, ease: 'expo.out' });
      } });
    });
    // sayaçlar
    $$('[data-count]').forEach(el => {
      const raw = el.textContent.trim(), m = raw.match(/^([^\d]*)([\d.,]+)(.*)$/); if (!m) return;
      const num = parseFloat(m[2].replace(/\./g, '').replace(',', '.')); if (!isFinite(num) || num < 2) return;
      const o = { v: 0 };
      ST.create({ trigger: el, start: 'top 90%', once: true, onEnter: () => G.to(o, { v: num, duration: 1.6, ease: 'expo.out', onUpdate: () => { el.textContent = m[1] + Math.round(o.v) + m[3]; } }) });
    });
    // yöntem sahnesi: adımlar ilerledikçe görsel değişir
    const mm2 = $('#mMedia');
    if (mm2) {
      const st = $$('.m-step'), ims = $$('img', mm2), cap = $('#mCap');
      st.forEach((s, i) => ST.create({ trigger: s, start: 'top 60%', end: 'bottom 60%', onToggle: self => {
        if (!self.isActive) return;
        st.forEach((x, j) => x.classList.toggle('on', j === i));
        ims.forEach((im, j) => { im.classList.toggle('on', j <= i); });
        if (cap && I.caps) cap.textContent = I.caps[i];
      } }));
    }
    addEventListener('load', () => ST.refresh());
  }
  motion();
  // GSAP yüklenemezse içerik gizli kalmasın
  setTimeout(() => { if (!window.gsap) $$('[data-rv],[data-in],[data-up]').forEach(el => { el.style.clipPath = 'none'; el.style.opacity = 1; el.style.transform = 'none'; }); }, 2500);
})();
