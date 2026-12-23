// XPRIME Hair · 8-referans ortak betik (menü, analiz kartı, öncesi/sonrası, formlar → CRM köprüsü)
(function () {
  'use strict';
  window.XP_SITE_BOOT = 1; // yükleme denetimi: sayfa sonundaki yedek yükleyici bu bayrak yoksa betiği bir kez daha ister
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const C = window.XP_CONFIG || {}, I = window.XP_I18N || {};
  const F = I.form || {};

  /* bildirim */
  let tT;
  function toast(m) { const t = $('#toast'); if (!t) return; t.textContent = m; t.classList.add('on'); clearTimeout(tT); tT = setTimeout(() => t.classList.remove('on'), 3800); }
  window.XP_TOAST = toast;

  /* başlık gölgesi */
  const hdr = $('.hdr');
  const onS = () => hdr && hdr.classList.toggle('sc', scrollY > 10);
  addEventListener('scroll', onS, { passive: true }); onS();

  /* mobil menü */
  const mnav = $('#mnav'), burger = $('.burger');
  function setMenu(o) {
    if (!mnav) return;
    mnav.classList.toggle('open', o); burger.setAttribute('aria-expanded', o);
    document.body.style.overflow = o ? 'hidden' : '';
    if (o) { const c = $('.mclose', mnav); c && c.focus(); } else burger.focus();
  }
  if (burger) burger.addEventListener('click', () => setMenu(true));
  $$('.mclose').forEach(b => b.addEventListener('click', () => setMenu(false)));
  if (mnav) $$('a', mnav).forEach(a => a.addEventListener('click', () => { if (a.getAttribute('href').includes('#')) setMenu(false); }));
  addEventListener('keydown', e => { if (e.key === 'Escape' && mnav && mnav.classList.contains('open')) setMenu(false); });
  const ml = $('.mlang'); if (ml) ml.addEventListener('click', () => setMenu(true));

  /* dil seçici */
  $$('.lang').forEach(l => {
    const b = $('button', l);
    b.addEventListener('click', e => { e.stopPropagation(); const o = !l.classList.contains('open'); l.classList.toggle('open', o); b.setAttribute('aria-expanded', o); });
  });
  document.addEventListener('click', () => $$('.lang.open').forEach(l => { l.classList.remove('open'); $('button', l).setAttribute('aria-expanded', false); }));

  /* masaüstü açılır menü: dokunmatikte ilk dokunuş açar */
  $$('.nav [data-dd]').forEach(b => b.addEventListener('click', () => { const li = b.parentElement; const o = b.getAttribute('aria-expanded') !== 'true'; b.setAttribute('aria-expanded', o); li.classList.toggle('open', o); }));

  /* yapılandırmadan iletişim bilgileri */
  const waNum = (C.WHATSAPP || '').replace(/[^\d]/g, '');
  const waMsg = encodeURIComponent(I.wa_msg || 'Merhaba, saç ekimi hakkında bilgi almak istiyorum.');
  $$('[data-wa]').forEach(a => {
    if (waNum) { a.href = 'https://wa.me/' + waNum + '?text=' + waMsg; a.target = '_blank'; a.rel = 'noopener'; }
    else a.addEventListener('click', e => { e.preventDefault(); toast(I.wa_toast || 'WhatsApp hattı teslimde kliniğin numarasına bağlanacak. Şimdilik formu kullanabilirsiniz.'); });
  });
  $$('[data-cfg]').forEach(el => {
    const k = el.dataset.cfg, v = C[k];
    const box = el.closest('[data-cfg-box]');
    if (!v) { if (box) box.hidden = true; return; }
    el.textContent = v;
    if (box && box.tagName === 'A') box.href = k === 'PHONE' ? 'tel:' + v.replace(/[^\d+]/g, '') : k === 'EMAIL' ? 'mailto:' + v : box.href;
  });
  $$('[data-ig]').forEach(a => { a.href = 'https://instagram.com/' + (C.INSTAGRAM || ''); a.target = '_blank'; a.rel = 'noopener'; });
  $$('[data-year]').forEach(e => { e.textContent = new Date().getFullYear(); });

  /* öncesi/sonrası kaydırıcı */
  $$('.ba').forEach(b => {
    const r = $('input', b); if (!r) return;
    const set = v => b.style.setProperty('--p', v + '%');
    r.addEventListener('input', () => set(r.value)); set(r.value);
  });

  /* formlar → CRM köprüsü (web/7-kurumsal ile aynı yapı: xp-web-inbox + CRM_API_URL) */
  const isName = v => v.trim().split(/\s+/).length >= 2 && v.trim().length >= 4;
  const asc = v => String(v).replace(/[\u0660-\u0669\u06F0-\u06F9]/g, c => String(c.charCodeAt(0) >= 0x06F0 ? c.charCodeAt(0) - 0x06F0 : c.charCodeAt(0) - 0x0660));
  const isPhoneRaw = v => asc(v).replace(/[^\d]/g, '').length >= 10; // ülke seçici yoksa yedek kural (Arapça-Hint rakamlar dahil)
  const QT = {
    tr: { no_crm0: 'Başvuru sistemi şu an bağlı değil (önizleme sürümü): talebiniz İLETİLMEDİ. Bu önizlemede iletişim bilgisi tanımlanmadığı için başka bir kanal gösterilemiyor.', no_crm: 'Başvuru sistemi şu an bağlı değil (önizleme sürümü): talebiniz İLETİLMEDİ. Lütfen WhatsApp’tan yazın ya da telefonla arayın.', perm: 'Başvurunuz kabul edilmedi. Lütfen telefon/e-posta bilgilerinizi kontrol edip tekrar deneyin ya da WhatsApp’tan yazın.', drop: 'Daha önce gönderilemeyen bir başvurunuz kabul edilmedi ve silindi. Lütfen formu yeniden doldurun ya da WhatsApp’tan yazın.' },
    en: { no_crm0: 'The request system is not connected right now (preview version): your request was NOT sent. No contact details are configured in this preview, so no other channel can be shown.', no_crm: 'The request system is not connected right now (preview version): your request was NOT sent. Please write to us on WhatsApp or call us.', perm: 'Your request was not accepted. Please check your phone/email details and try again, or write to us on WhatsApp.', drop: 'A request that could not be sent earlier was rejected and removed. Please fill in the form again or write to us on WhatsApp.' },
    de: { no_crm0: 'Das Anfragesystem ist derzeit nicht verbunden (Vorschauversion): Ihre Anfrage wurde NICHT gesendet. In dieser Vorschau sind keine Kontaktdaten hinterlegt, daher kann kein anderer Kanal angezeigt werden.', no_crm: 'Das Anfragesystem ist derzeit nicht verbunden (Vorschauversion): Ihre Anfrage wurde NICHT gesendet. Bitte schreiben Sie uns per WhatsApp oder rufen Sie uns an.', perm: 'Ihre Anfrage wurde nicht angenommen. Bitte prüfen Sie Telefonnummer/E-Mail und versuchen Sie es erneut oder schreiben Sie uns per WhatsApp.', drop: 'Eine zuvor nicht gesendete Anfrage wurde abgelehnt und entfernt. Bitte füllen Sie das Formular erneut aus oder schreiben Sie uns per WhatsApp.' },
    ar: { no_crm0: 'نظام الطلبات غير متصل حاليًا (نسخة تجريبية): لم يتم إرسال طلبك. لم يتم تحديد بيانات اتصال في هذه النسخة، لذا لا يمكن عرض قناة أخرى.', no_crm: 'نظام الطلبات غير متصل حاليًا (نسخة تجريبية): لم يتم إرسال طلبك. يرجى مراسلتنا عبر واتساب أو الاتصال بنا هاتفيًا.', perm: 'لم يتم قبول طلبك. يرجى التحقق من رقم الهاتف/البريد الإلكتروني والمحاولة مجددًا أو مراسلتنا عبر واتساب.', drop: 'تم رفض طلب لم يُرسل سابقًا وتمت إزالته. يرجى تعبئة النموذج مجددًا أو مراسلتنا عبر واتساب.' }
  };
  const Q = QT[I.lang] || QT.tr;
  // QA-10 D-5: kalıcı 4xx (408/429 hariç) yeniden denemekle düzelmez → kuyruğa alınmaz/atılır ve bildirilir; 5xx/ağ/429 yeniden denenir; 7 günden eski kayıt atılır
  const permanent = e => !!e && e.status >= 400 && e.status < 500 && e.status !== 408 && e.status !== 429;
  const stale = l => { const t = Date.parse(l && l.created); return Number.isFinite(t) && Date.now() - t > 7 * 864e5; };
  // telefon: ülke seçici (xp-phone.js) varsa "+4915123456789" + ISO-2 ülke gönderilir; yoksa yazıldığı gibi
  const phoneOf = f => { const i = f.elements.phone; return i && i.xpPhone ? { phone: i.xpPhone.value(), country: i.xpPhone.iso() } : { phone: i ? i.value.trim() : '', country: '' }; };
  const isMail = v => !v || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
  const refNo = () => { let r = ''; try { const a = new Uint32Array(2); crypto.getRandomValues(a); r = (a[0].toString(36) + a[1].toString(36)).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6); } catch (e) {} if (r.length < 6) r = (Math.random().toString(36) + '000000').slice(2, 8).toUpperCase(); return 'XP-' + Date.now().toString(36).toUpperCase().slice(-6) + '-' + r; }; // QA-11 D-3: zaman + rastgele bileşen (aynı milisaniyede iki ziyaretçi çakışmaz)
  /* Gönderim: CRM_API_URL boşsa yalnız xp-web-inbox (eski davranış). Doluysa POST; hata olursa
     kayıt xp-web-outbox kuyruğunda bekler; çevrim içi olunca, sayfa açılınca ve 60 sn'de bir yeniden denenir. */
  const OUTBOX = 'xp-web-outbox';
  // QA-10 D-6: bozuk/yabancı localStorage değeri (null, "x", {}) betiği KIRMAZ: yalnız ref'li nesneler kabul edilir
  const readQ = () => { try { const a = JSON.parse(localStorage.getItem(OUTBOX) || '[]'); return Array.isArray(a) ? a.filter(x => x && typeof x === 'object' && x.ref) : []; } catch (e) { return []; } };
  const writeQ = q => { try { localStorage.setItem(OUTBOX, JSON.stringify(q)); } catch (e) {} };
  const dropQ = ref => writeQ(readQ().filter(x => x.ref !== ref));
  function post(lead) {
    const ctl = window.AbortController ? new AbortController() : null;
    const t = ctl ? setTimeout(() => ctl.abort(), 12000) : 0;
    return fetch(C.CRM_API_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(lead), mode: 'cors', signal: ctl ? ctl.signal : undefined })
      .then(r => { clearTimeout(t); if (!r.ok) { const er = new Error('HTTP ' + r.status); er.status = r.status; throw er; } return true; }, e => { clearTimeout(t); throw e; });
  }
  function queue(lead) { const q = readQ().filter(x => x.ref !== lead.ref); q.push(lead); writeQ(q); }
  let flushing = false;
  function flush() {
    if (!C.CRM_API_URL || flushing) return; let q = readQ(); if (!q.length) { try { const raw = localStorage.getItem(OUTBOX); if (raw && raw !== '[]') writeQ([]); } catch (e) {} return; }
    if (q.some(stale)) { q = q.filter(x => !stale(x)); writeQ(q); toast(Q.drop); }
    flushing = true; let halt = false;
    q.reduce((pr, lead) => pr.then(() => halt ? null : post(lead).then(() => dropQ(lead.ref)).catch(e => { if (permanent(e)) { dropQ(lead.ref); toast(Q.drop); } else halt = true; })), Promise.resolve())
      .then(() => { flushing = false; });
  }
  if (C.CRM_API_URL) { flush(); addEventListener('online', flush); setInterval(flush, 60000); }
  function pushLead(lead) {
    if (!C.CRM_API_URL) {
      try { const k = 'xp-web-inbox'; const a = JSON.parse(localStorage.getItem(k) || '[]'); a.push(lead); localStorage.setItem(k, JSON.stringify(a)); } catch (e) {}
      // QA-11 O-3: CRM adresi tanımlı değilse "gönderildi" DENMEZ (talep yalnız bu tarayıcıya yazılır); ziyaretçi WhatsApp/telefona yönlendirilir
      const ne = new Error('CRM_API_URL tanımlı değil'); ne.noCrm = true; return Promise.reject(ne);
    }
    return post(lead).then(() => { dropQ(lead.ref); return true; }).catch(err => { if (permanent(err)) dropQ(lead.ref); else queue(lead); throw err; });
  }
  /* gönder: başarıda "ulaştı" ekranı; hatada hata kutusu (tekrar dene + WhatsApp), "gönderildi" gösterilmez */
  function submitLead(f, lead) {
    const btn = $('button[type=submit]', f); const lbl = btn ? btn.innerHTML : '';
    const old = $('.fail', f.parentElement); if (old) old.parentNode.removeChild(old);
    if (btn) { btn.disabled = true; btn.textContent = F.sending || 'Gönderiliyor…'; }
    pushLead(lead).then(() => { done(f, lead.ref); }).catch(err => {
      if (btn) { btn.disabled = false; btn.innerHTML = lbl; }
      const perm = permanent(err);
      const box = document.createElement('div'); box.className = 'fail'; box.setAttribute('role', 'alert'); box.tabIndex = -1;
      const h = document.createElement('b'); h.textContent = F.fail_h || 'Talebiniz şu an iletilemedi.';
      const p = document.createElement('p'); p.textContent = err && err.noCrm ? ((C.PHONE || C.EMAIL || C.WHATSAPP) ? Q.no_crm + (C.PHONE ? ' ' + C.PHONE : '') + (C.EMAIL ? ' · ' + C.EMAIL : '') : Q.no_crm0) : perm ? Q.perm : (F.fail_p || 'Bağlantı sorunu olabilir. Bilgileriniz bu cihazda saklandı ve otomatik olarak yeniden gönderilecek. İsterseniz tekrar deneyin ya da WhatsApp’tan yazın.');
      const r = document.createElement('button'); r.type = 'button'; r.className = 'btn btn-p btn-sm'; r.textContent = F.retry || 'Tekrar dene';
      r.addEventListener('click', () => { box.parentNode.removeChild(box); submitLead(f, lead); });
      const w = document.createElement('a'); w.href = '#'; w.className = 'btn btn-o btn-sm'; w.textContent = 'WhatsApp';
      if (waNum) { w.href = 'https://wa.me/' + waNum + '?text=' + waMsg; w.target = '_blank'; w.rel = 'noopener'; }
      else w.addEventListener('click', e => { e.preventDefault(); toast(I.wa_toast || ''); });
      const row = document.createElement('div'); row.className = 'btns'; row.style.justifyContent = 'flex-start'; row.append(r, w);
      box.append(h, p, row); f.insertAdjacentElement('afterend', box); box.focus();
    });
  }
  window.XP_PUSH = pushLead;
  function validate(f, only) {
    let ok = true;
    const chk = (name, fn) => {
      if (only && !only.includes(name)) return;
      const i = f.elements[name]; if (!i) return; const fl = i.closest('.fld'); const good = fn(i.value, i);
      if (fl) fl.classList.toggle('err', !good);
      // QA-10 O-4: geçersiz telefonda sebep ziyaretçinin dilinde (çok kısa / çok uzun / geçersiz karakter)
      if (name === 'phone' && fl) { const et = $('.et', fl); if (et) { if (!et.dataset.def) et.dataset.def = et.textContent; et.textContent = (!good && i.xpPhone && i.xpPhone.reason()) || et.dataset.def; } }
      if (!good && ok) { i.focus(); ok = false; }
    };
    chk('name', isName); chk('phone', (v, i) => i.xpPhone ? i.xpPhone.valid() : isPhoneRaw(v)); chk('email', isMail);
    const k = f.elements.kvkk;
    if (k && (!only || only.includes('kvkk'))) { const l = k.closest('.chk'); l.classList.toggle('err', !k.checked); if (!k.checked && ok) { k.focus(); ok = false; } }
    return ok;
  }
  function done(f, ref) {
    const box = $('#ok-' + f.id); f.hidden = true;
    if (f.id === 'f-wizard') $$('.wz-dots i').forEach(d => d.classList.add('on'));
    if (box) { box.classList.add('on'); const r = $('.ref', box); if (r) r.textContent = (F.ref || 'Talep no') + ' · ' + ref; box.focus(); }
  }
  const base = () => ({ source: 'web', site: C.SITE_ID || '8-referans', lang: I.lang || 'tr', page: location.pathname.split('/').pop() || 'index.html', created: new Date().toISOString() });
  $$('form[data-form]').forEach(f => {
    if (f.dataset.form === 'wizard') return;
    f.addEventListener('submit', e => {
      e.preventDefault();
      if ((f.elements.website && f.elements.website.value) || (f.elements.xp_trap && f.elements.xp_trap.value)) return;
      if (!validate(f)) return;
      const g = n => (f.elements[n] ? f.elements[n].value.trim() : ''), ph = phoneOf(f);
      const ref = refNo();
      const lead = Object.assign({ ref, kvkk: true, name: g('name'), phone: ph.phone, country: ph.country, email: g('email'), treatment: g('treatment'), message: g('message'), form: f.dataset.form }, base());
      if (f.dataset.form === 'planlayici' && window.__xp) {
        lead.grafts = window.__xp.total(); lead.zones = window.__xp.zones().map(z => z.name + ' (' + z.grafts + ')'); // okunur metin ("Ön saç çizgisi (1.200)")
        $$('.pl-form .pills').forEach(p => { const s = $('[aria-pressed=true]', p); if (s) lead[p.dataset.key] = s.textContent.trim(); });
      }
      submitLead(f, lead);
    });
    $$('input,select,textarea', f).forEach(i => { i.addEventListener('input', () => { const fl = i.closest('.fld'); if (fl) fl.classList.remove('err'); const c = i.closest('.chk'); if (c) c.classList.remove('err'); }); i.addEventListener('xp-phone', () => { const fl = i.closest('.fld'); if (fl) fl.classList.remove('err'); }); });
  });
  $$('.pills').forEach(p => $$('button', p).forEach(b => b.addEventListener('click', () => { $$('button', p).forEach(x => x.setAttribute('aria-pressed', x === b)); })));

  /* saç ekimi analizi kartı (hero) */
  const wz = $('#f-wizard');
  if (wz) {
    const steps = $$('.wz-step', wz), dots = $$('.wz-dots i', wz.parentElement);
    const st = { gender: '', level: '' };
    const GR = { m: { II: [1500, 2000], III: [2000, 2800], IV: [2800, 3500], V: [3300, 4000], VI: [3800, 4500], VII: [4200, 5000] }, w: { I: [1000, 1600], II: [1600, 2400], III: [2200, 3000] } };
    let s = 0;
    function go(n) {
      s = n; steps.forEach((x, i) => x.classList.toggle('on', i === n)); dots.forEach((d, i) => d.classList.toggle('on', i <= n));
      const t = $('.wz-title', wz.parentElement); if (t) t.hidden = n > 0;
    }
    function levels() {
      const box = $('#wzLv'); box.innerHTML = '';
      const tpl = $('#nw-' + st.gender);
      box.appendChild(tpl.content.cloneNode(true));
      $$('button', box).forEach(b => b.addEventListener('click', () => {
        st.level = b.dataset.lv; $$('button', box).forEach(x => x.setAttribute('aria-pressed', x === b));
        const r = GR[st.gender][st.level]; const nf = new Intl.NumberFormat(I.lang === 'ar' ? 'en-US' : (I.lang || 'tr'));
        $('#wzEst').innerHTML = ''; const sp = document.createElement('span'); sp.textContent = (F.est || 'Tahmini greft aralığı') + ': ';
        const bb = document.createElement('b'); bb.textContent = nf.format(r[0]) + '–' + nf.format(r[1]); const sm = document.createElement('small'); sm.className = 'note'; sm.style.display = 'block'; sm.textContent = F.est_n || 'Ön tahmindir; kesin sayıyı hekim fotoğraflarınızdan belirler.';
        $('#wzEst').append(sp, bb, sm); $('#wzEst').hidden = false;
        setTimeout(() => go(2), 450);
      }));
    }
    $$('.gsel button', wz).forEach(b => b.addEventListener('click', () => {
      st.gender = b.dataset.g; $$('.gsel button', wz).forEach(x => x.setAttribute('aria-pressed', x === b));
      levels(); setTimeout(() => go(1), 250);
    }));
    $$('[data-back]', wz).forEach(b => b.addEventListener('click', () => go(Math.max(0, s - 1))));
    wz.addEventListener('submit', e => {
      e.preventDefault();
      if ((wz.elements.website && wz.elements.website.value) || (wz.elements.xp_trap && wz.elements.xp_trap.value)) return;
      if (!validate(wz)) return;
      const ref = refNo(), ph = phoneOf(wz);
      submitLead(wz, Object.assign({ ref, kvkk: true, name: wz.elements.name.value.trim(), phone: ph.phone, country: ph.country, gender: st.gender === 'w' ? 'Kadın' : 'Erkek', norwood: st.level, treatment: 'Saç ekimi analizi', form: 'analiz' }, base()));
    });
    $$('input', wz).forEach(i => { i.addEventListener('input', () => { const fl = i.closest('.fld'); if (fl) fl.classList.remove('err'); const c = i.closest('.chk'); if (c) c.classList.remove('err'); }); i.addEventListener('xp-phone', () => { const fl = i.closest('.fld'); if (fl) fl.classList.remove('err'); }); });
  }

  /* öncesi-sonrası filtresi */
  const grid = $('#baGrid');
  if (grid) {
    const sels = $$('.filters select');
    const apply = () => {
      let n = 0;
      $$('.ba-item', grid).forEach(it => {
        const ok = sels.every(s => !s.value || (it.dataset[s.name] || '').split(' ').includes(s.value));
        it.hidden = !ok; if (ok) n++;
      });
      $('#baEmpty').hidden = n > 0;
    };
    $('#fApply').addEventListener('click', apply);
    sels.forEach(s => s.addEventListener('change', apply));
    $('#fReset').addEventListener('click', () => { sels.forEach(s => { s.value = ''; }); apply(); });
  }
})();
