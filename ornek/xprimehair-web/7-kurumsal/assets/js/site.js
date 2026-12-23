/* XPRIME Hair · site etkileşimleri */
(function () {
  'use strict';
  window.XP_SITE_BOOT = 1; // yükleme denetimi: sayfa sonundaki yedek yükleyici bu bayrak yoksa betiği bir kez daha ister (geçici ağ/sunucu hatası sihirbazı ölü bırakmasın)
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
  const asc = v => String(v).replace(/[\u0660-\u0669\u06F0-\u06F9]/g, c => String(c.charCodeAt(0) >= 0x06F0 ? c.charCodeAt(0) - 0x06F0 : c.charCodeAt(0) - 0x0660));
  const isPhoneRaw = v => asc(v).replace(/[^\d]/g, '').length >= 10; // ülke seçici yoksa yedek kural (Arapça-Hint rakamlar dahil)
  const isMail = v => !v || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
  const refNo = () => { let r = ''; try { const a = new Uint32Array(2); crypto.getRandomValues(a); r = (a[0].toString(36) + a[1].toString(36)).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6); } catch (e) {} if (r.length < 6) r = (Math.random().toString(36) + '000000').slice(2, 8).toUpperCase(); return 'XP-' + Date.now().toString(36).toUpperCase().slice(-6) + '-' + r; }; // QA-11 D-3: zaman + rastgele bileşen (aynı milisaniyede iki ziyaretçi çakışmaz)
  const TX = {
    tr: { no_crm0: 'Başvuru sistemi şu an bağlı değil (önizleme sürümü): talebiniz İLETİLMEDİ. Bu önizlemede iletişim bilgisi tanımlanmadığı için başka bir kanal gösterilemiyor.', no_crm: 'Başvuru sistemi şu an bağlı değil (önizleme sürümü): talebiniz İLETİLMEDİ. Lütfen WhatsApp’tan yazın ya da telefonla arayın.', q_perm: 'Başvurunuz kabul edilmedi. Lütfen telefon/e-posta bilgilerinizi kontrol edip tekrar deneyin ya da WhatsApp’tan yazın.', q_drop: 'Daha önce gönderilemeyen bir başvurunuz kabul edilmedi ve silindi. Lütfen formu yeniden doldurun ya da WhatsApp’tan yazın.', ph_bad: 'Yalnız JPG, PNG, WEBP veya HEIC ve en fazla 8 MB fotoğraf eklenebilir.', ph_up: 'Fotoğraflar yükleniyor…', ph_fail: 'Fotoğraflarınız yüklenemedi, ancak başvurunuz alındı. Lütfen fotoğraflarınızı WhatsApp’tan gönderin.', ph_wa: 'Fotoğrafları WhatsApp’tan gönder', ph_local: 'Fotoğraflarınızı WhatsApp’tan göndermeniz gerekir.' },
    en: { no_crm0: 'The request system is not connected right now (preview version): your request was NOT sent. No contact details are configured in this preview, so no other channel can be shown.', no_crm: 'The request system is not connected right now (preview version): your request was NOT sent. Please write to us on WhatsApp or call us.', q_perm: 'Your request was not accepted. Please check your phone/email details and try again, or write to us on WhatsApp.', q_drop: 'A request that could not be sent earlier was rejected and removed. Please fill in the form again or write to us on WhatsApp.', ph_bad: 'Only JPG, PNG, WEBP or HEIC photos up to 8 MB can be added.', ph_up: 'Uploading photos…', ph_fail: 'Your photos could not be uploaded, but your request was received. Please send your photos via WhatsApp.', ph_wa: 'Send photos via WhatsApp', ph_local: 'Please send your photos via WhatsApp.' },
    de: { no_crm0: 'Das Anfragesystem ist derzeit nicht verbunden (Vorschauversion): Ihre Anfrage wurde NICHT gesendet. In dieser Vorschau sind keine Kontaktdaten hinterlegt, daher kann kein anderer Kanal angezeigt werden.', no_crm: 'Das Anfragesystem ist derzeit nicht verbunden (Vorschauversion): Ihre Anfrage wurde NICHT gesendet. Bitte schreiben Sie uns per WhatsApp oder rufen Sie uns an.', q_perm: 'Ihre Anfrage wurde nicht angenommen. Bitte prüfen Sie Telefonnummer/E-Mail und versuchen Sie es erneut oder schreiben Sie uns per WhatsApp.', q_drop: 'Eine zuvor nicht gesendete Anfrage wurde abgelehnt und entfernt. Bitte füllen Sie das Formular erneut aus oder schreiben Sie uns per WhatsApp.', ph_bad: 'Es können nur JPG-, PNG-, WEBP- oder HEIC-Fotos bis 8 MB hinzugefügt werden.', ph_up: 'Fotos werden hochgeladen …', ph_fail: 'Ihre Fotos konnten nicht hochgeladen werden, Ihre Anfrage ist aber eingegangen. Bitte senden Sie die Fotos per WhatsApp.', ph_wa: 'Fotos per WhatsApp senden', ph_local: 'Bitte senden Sie Ihre Fotos per WhatsApp.' },
    ar: { no_crm0: 'نظام الطلبات غير متصل حاليًا (نسخة تجريبية): لم يتم إرسال طلبك. لم يتم تحديد بيانات اتصال في هذه النسخة، لذا لا يمكن عرض قناة أخرى.', no_crm: 'نظام الطلبات غير متصل حاليًا (نسخة تجريبية): لم يتم إرسال طلبك. يرجى مراسلتنا عبر واتساب أو الاتصال بنا هاتفيًا.', q_perm: 'لم يتم قبول طلبك. يرجى التحقق من رقم الهاتف/البريد الإلكتروني والمحاولة مجددًا أو مراسلتنا عبر واتساب.', q_drop: 'تم رفض طلب لم يُرسل سابقًا وتمت إزالته. يرجى تعبئة النموذج مجددًا أو مراسلتنا عبر واتساب.', ph_bad: 'يمكن إضافة صور JPG أو PNG أو WEBP أو HEIC فقط وبحجم لا يتجاوز 8 ميغابايت.', ph_up: 'جارٍ رفع الصور…', ph_fail: 'تعذّر رفع صورك، لكن تم استلام طلبك. يرجى إرسال الصور عبر واتساب.', ph_wa: 'أرسل الصور عبر واتساب', ph_local: 'يرجى إرسال صورك عبر واتساب.' }
  };
  const T = TX[I.lang] || TX.tr;
  /* Gönderim: CRM_API_URL boşsa yalnız yerel kutu (xp-web-inbox, eski davranış). Doluysa POST; hata olursa talep xp-web-outbox kuyruğunda bekler ve
     çevrim içi olunca, sayfa açılınca ve 60 sn'de bir yeniden denenir (8-referans ile aynı mantık). Aynı ref → CRM'de tek kayıt (sunucu da ref ile idempotent). Başarıda kişisel veri cihazda tutulmaz. */
  const INBOX = 'xp-web-inbox', OUTBOX = 'xp-web-outbox';
  const readK = k => { try { const a = JSON.parse(localStorage.getItem(k) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } };
  const writeK = (k, a) => { try { localStorage.setItem(k, JSON.stringify(a)); } catch (e) {} };
  const dropQ = ref => writeK(OUTBOX, readK(OUTBOX).filter(x => x.ref !== ref));
  // QA-10 D-5: kalıcı 4xx (400/413/422…; 408 ve 429 hariç) yeniden denemekle düzelmez → kuyruğa alınmaz/kuyruktan atılır ve ziyaretçiye bildirilir; 5xx / ağ / 429 yeniden denenir. 7 günden eski kayıt atılır (kişisel veri cihazda süresiz kalmasın).
  const permanent = e => !!e && e.status >= 400 && e.status < 500 && e.status !== 408 && e.status !== 429;
  const QTTL = 7 * 864e5, stale = l => { const t = Date.parse(l && l.created); return Number.isFinite(t) && Date.now() - t > QTTL; };
  const queue = lead => { const q = readK(OUTBOX).filter(x => x.ref !== lead.ref); q.push(lead); writeK(OUTBOX, q); };
  function post(lead) {
    const ctl = typeof AbortController === 'function' ? new AbortController() : null, to = setTimeout(() => { if (ctl) ctl.abort(); }, 20000);
    return fetch(C.CRM_API_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(lead), mode: 'cors', signal: ctl ? ctl.signal : undefined })
      .then(r => { clearTimeout(to); if (!r.ok) { const er = new Error('HTTP ' + r.status); er.status = r.status; throw er; } return r.json().catch(() => ({})); }, e => { clearTimeout(to); throw e; });
  }
  let flushing = false;
  function flush() {
    if (!C.CRM_API_URL || flushing) return; let q = readK(OUTBOX).filter(x => x && typeof x === 'object' && x.ref); if (!q.length) { if (readK(OUTBOX).length) writeK(OUTBOX, []); return; }
    const old = q.filter(stale); if (old.length) { writeK(OUTBOX, q.filter(x => !stale(x))); q = q.filter(x => !stale(x)); toast(T.q_drop); }
    flushing = true; let halt = false;
    q.reduce((pr, lead) => pr.then(() => halt ? null : post(lead).then(() => dropQ(lead.ref)).catch(e => { if (permanent(e)) { dropQ(lead.ref); toast(T.q_drop); } else halt = true; })), Promise.resolve()).then(() => { flushing = false; });
  }
  if (C.CRM_API_URL) { flush(); addEventListener('online', flush); setInterval(flush, 60000); }
  // Promise<{ok, data}>: CRM bağlı değilse (yalnız yerel kutu) ok:false, noCrm:true (başarı gösterilmez); bağlıysa yalnız sunucu 2xx yanıtında ok:true. Ağ hatası / 4xx / 5xx = ok:false ("gönderildi" gösterilmez, talep kuyrukta bekler).
  function pushLead2(lead) {
    // QA-11 O-3: CRM adresi tanımlı değilse "gönderildi" DENMEZ: talep yalnız bu tarayıcıya yazılır, ziyaretçiye dürüst mesaj + WhatsApp/telefon seçeneği gösterilir
    if (!C.CRM_API_URL) { writeK(INBOX, readK(INBOX).filter(x => x.ref !== lead.ref).concat([Object.assign({}, lead, { crm: 'local' })])); return Promise.resolve({ ok: false, noCrm: true, local: true, data: {} }); }
    return post(lead).then(d => { dropQ(lead.ref); return { ok: true, data: d || {} }; }).catch(e => { if (permanent(e)) { dropQ(lead.ref); return { ok: false, perm: true, status: e.status }; } queue(lead); return { ok: false }; });
  }
  window.XP_PUSH = lead => pushLead2(lead).then(r => r.ok);
  const kvkkOk = f => !!(f.elements.kvkk && f.elements.kvkk.checked);
  // telefon: ülke seçici varsa "+4915123456789" + ISO-2 ülke; yoksa yazıldığı gibi
  const phoneOf = f => { const i = f.elements.phone; return i && i.xpPhone ? { phone: i.xpPhone.value(), country: i.xpPhone.iso() } : { phone: i ? i.value.trim() : '', country: '' }; };
  const waLink = () => (C.WHATSAPP ? 'https://wa.me/' + String(C.WHATSAPP).replace(/\D/g, '') : '');
  // Gönder: başarılıysa ok(data); başarısızsa formda hata + "yeniden dene" (form kapanmaz, kullanıcı verisi kaybolmaz)
  function sendLead(f, lead, ok, btn) {
    if (f.dataset.busy) return;
    const old = btn ? btn.textContent : '', setErr = m => { let p = $('.send-err', f); if (!m) { if (p) p.remove(); return; } if (!p) { p = document.createElement('p'); p.className = 'send-err'; p.setAttribute('role', 'alert'); (btn && btn.parentNode ? btn.parentNode : f).insertBefore(p, btn || null); } p.textContent = m; };
    f.dataset.busy = '1'; setErr(''); if (btn) { btn.disabled = true; btn.textContent = (I.form && I.form.sending) || '…'; }
    pushLead2(lead).then(r => {
      delete f.dataset.busy; if (btn) { btn.disabled = false; btn.textContent = old; }
      if (r.ok) ok(r); else {
        const m = r.noCrm ? ((C.PHONE || C.EMAIL || C.WHATSAPP) ? T.no_crm + (C.PHONE ? ' ' + C.PHONE : '') + (C.EMAIL ? ' · ' + C.EMAIL : '') : T.no_crm0) : r.perm ? T.q_perm : (I.form && I.form.e_send) || 'Gönderilemedi. Lütfen tekrar deneyin.'; setErr(m); if (btn) { btn.textContent = (I.form && I.form.retry) || old; } toast(m);
        if (r.noCrm && waLink()) { const p = $('.send-err', f); if (p) { const a = document.createElement('a'); a.href = waLink(); a.target = '_blank'; a.rel = 'noopener'; a.textContent = ' WhatsApp'; p.appendChild(a); } }
      }
    });
  }
  function validate(f) {
    let ok = true;
    const chk = (name, fn) => {
      const i = f.elements[name]; if (!i) return; const fl = i.closest('.fld'); const good = fn(i.value, i); fl.classList.toggle('err', !good);
      // QA-10 O-4: geçersiz telefonda sebep ziyaretçinin dilinde (çok kısa / çok uzun / geçersiz karakter)
      if (name === 'phone') { const et = $('.err-t', fl); if (et) { if (!et.dataset.def) et.dataset.def = et.textContent; et.textContent = (!good && i.xpPhone && i.xpPhone.reason()) || et.dataset.def; } }
      if (!good && ok) { i.focus(); ok = false; }
    };
    chk('name', isName); chk('phone', (v, i) => i.xpPhone ? i.xpPhone.valid() : isPhoneRaw(v)); chk('email', isMail);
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
      if ((f.elements.website && f.elements.website.value) || (f.elements.xp_trap && f.elements.xp_trap.value)) return;
      if (!validate(f)) return;
      const ref = f.dataset.ref || (f.dataset.ref = refNo()), g = n => (f.elements[n] ? f.elements[n].value.trim() : ''), ph = phoneOf(f); // aynı talep (yeniden dene) aynı numarayla gider
      const lead = { ref, name: g('name'), phone: ph.phone, country: ph.country, email: g('email'), treatment: g('treatment'), message: g('message'), kvkk: kvkkOk(f), source: 'web', site: C.SITE_ID || '7-kurumsal', form: f.dataset.form, lang: I.lang, page: location.pathname.split('/').pop(), created: new Date().toISOString() };
      // planlayıcı bölgeleri okunur metin olarak gider ("Ön saç çizgisi (1.200)"); [object Object] olmaz
      if (f.dataset.form === 'planner' && window.__xp) { lead.grafts = window.__xp.total(); lead.zones = window.__xp.zones().map(z => z.name + ' (' + z.grafts + ')'); lead.form = 'planlayici'; }
      sendLead(f, lead, () => done(f, ref), $('button[type=submit]', f));
    });
    $$('input,select,textarea', f).forEach(i => { i.addEventListener('input', () => { const fl = i.closest('.fld'); if (fl) fl.classList.remove('err'); const c = i.closest('.chk'); if (c) c.classList.remove('err'); }); i.addEventListener('xp-phone', () => { const fl = i.closest('.fld'); if (fl) fl.classList.remove('err'); }); });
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
    /* fotoğraflar: seçimde tür/boyut denetimi (yalnız JPG/PNG/WEBP/HEIC, ≤ 8 MB); gerçek yükleme gönderimde (CRM'e /api/web-lead/photo) */
    const PH_OK = /^(image\/(jpeg|png|webp|heic|heif))$/i, PH_EXT = /\.(jpe?g|png|webp|heic|heif)$/i, PH_MAX = 8 * 1024 * 1024;
    const phOk = f => (PH_OK.test(f.type) || (!f.type && PH_EXT.test(f.name))) && f.size > 0 && f.size <= PH_MAX;
    const phNote = $('#wPhNote') || (() => { const p = document.createElement('p'); p.id = 'wPhNote'; p.className = 'send-err'; p.setAttribute('role', 'alert'); p.hidden = true; const d = $('.drop', wiz); d.parentNode.insertBefore(p, d.nextSibling); return p; })();
    $$('.drop input').forEach(inp => inp.addEventListener('change', () => {
      const f = inp.files && inp.files[0]; const l = inp.closest('label'); const old = $('img', l); if (old) old.remove();
      phNote.hidden = true;
      if (f && !phOk(f)) { inp.value = ''; phNote.textContent = T.ph_bad; phNote.hidden = false; return; }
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
    // fotoğraf yükleme: sıralı; her biri başarısız olabilir, lead zaten kayıtlı. Sonuç /photo-done ile CRM'e bildirilir (başarısızsa nota "Fotoğraf yüklenemedi" düşer).
    function upload(files, data, btn) {
      const base = C.CRM_API_URL.replace(/\/+$/, ''), id = encodeURIComponent(data.id), t = encodeURIComponent(data.photoToken);
      let bad = 0, why = '', i = 0;
      const one = () => {
        if (i >= files.length) return Promise.resolve();
        const f = files[i], n = ++i;
        if (btn) btn.textContent = T.ph_up + ' ' + n + '/' + files.length;
        return fetch(base + '/photo?id=' + id + '&t=' + t + '&slot=' + n + '&name=' + encodeURIComponent(f.name), { method: 'POST', headers: { 'Content-Type': f.type && PH_OK.test(f.type) ? f.type : 'application/octet-stream' }, body: f, mode: 'cors' })
          .then(r => { if (!r.ok) { bad++; why = 'HTTP ' + r.status; } }, e => { bad++; why = 'ağ hatası'; }).then(one);
      };
      return one().then(() => fetch(base + '/photo-done', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: data.id, t: data.photoToken, failed: bad, reason: why }), mode: 'cors' }).catch(() => {})).then(() => bad);
    }
    function photoNotice(show) {
      const box = $('#ok-wiz'); if (!box) return; let p = $('.ph-fail', box); if (p) p.remove(); if (!show) return;
      p = document.createElement('p'); p.className = 'ph-fail'; p.setAttribute('role', 'status'); p.textContent = (C.CRM_API_URL ? T.ph_fail : T.ph_local) + ' ';
      const w = waLink(); if (w) { const a = document.createElement('a'); a.href = w; a.target = '_blank'; a.rel = 'noopener'; a.textContent = T.ph_wa; p.appendChild(a); }
      box.appendChild(p);
    }
    wiz.addEventListener('submit', e => {
      e.preventDefault();
      if ((wiz.elements.website && wiz.elements.website.value) || (wiz.elements.xp_trap && wiz.elements.xp_trap.value)) return;
      if (!validate(wiz)) return;
      const ref = wiz.dataset.ref || (wiz.dataset.ref = refNo()), r = est(), g = n => wiz.elements[n].value.trim(), ph = phoneOf(wiz);
      const files = $$('.drop input').map(i => i.files && i.files[0]).filter(f => f && phOk(f)).slice(0, 4);
      const btn = $('#wSend'), label = btn.textContent;
      sendLead(wiz, { ref, name: g('name'), phone: ph.phone, country: ph.country, email: g('email'), treatment: g('treatment'), kvkk: kvkkOk(wiz), gender, norwood: gender === 'm' ? nw : 'F' + (fw + 1), since: g('since'),
        grafts: Math.round((r[0] + r[1]) / 2), graftRange: r, photos: files.length, channel: ch, source: 'web', site: C.SITE_ID || '7-kurumsal', form: 'analiz', lang: I.lang, page: location.pathname.split('/').pop(), created: new Date().toISOString() }, res => {
        const fin = failed => { $('.wiz-prog').hidden = true; done(wiz, ref); photoNotice(failed); };
        if (!files.length) return fin(false);
        if (res.local || !res.data || !res.data.photoToken) return fin(true); // CRM bağlı değil / yükleme anahtarı yok → "WhatsApp'tan gönderin"
        btn.disabled = true; wiz.dataset.busy = '1';
        upload(files, res.data, btn).then(bad => { delete wiz.dataset.busy; btn.disabled = false; btn.textContent = label; fin(bad > 0); }, () => { delete wiz.dataset.busy; btn.disabled = false; btn.textContent = label; fin(true); });
      }, btn);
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
