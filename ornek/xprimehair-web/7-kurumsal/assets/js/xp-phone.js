/* XPRIME Hair · telefon alanı ülke kodu seçici (7-kurumsal ve 8-referans'ta aynı dosya)
   Varsayılan ülke sayfa diline göre: TR→+90, DE→+49, EN→+44, AR→+966; ziyaretçi değiştirebilir, liste aranabilir.
   Gönderim: value() → "+4915123456789" (E.164'e yakın), iso() → ISO-2 ("DE"). Satır içi olay işleyici yok.
   QA-10: Arapça-Hint/Farsça rakamlar ASCII'ye çevrilir; numaradaki +kod seçiciyle çelişirse numara kazanır ve seçici güncellenir; KZ/RU (+7) ve BR (alan kodu 55) ulusal biçimi;
   seçici ARIA combobox/listbox, Tab/Esc ile kapanır; geçersiz numarada sebep sayfa dilinde (reason()). */
(function () {
  'use strict';
  const DIAL = { TR: '90', XC: '90', DE: '49', GB: '44', SA: '966', AE: '971', NL: '31', FR: '33', AT: '43', CH: '41', US: '1', CA: '1', AZ: '994', RU: '7', KZ: '7', IQ: '964', KW: '965', QA: '974', BH: '973', OM: '968', JO: '962', EG: '20', LB: '961', SY: '963', YE: '967', PS: '970', IL: '972', IR: '98', LY: '218', DZ: '213', MA: '212', TN: '216', SD: '249',
    BE: '32', SE: '46', DK: '45', NO: '47', FI: '358', IE: '353', IT: '39', ES: '34', PT: '351', GR: '30', PL: '48', CZ: '420', SK: '421', HU: '36', RO: '40', BG: '359', HR: '385', RS: '381', BA: '387', XK: '383', AL: '355', MK: '389', SI: '386', ME: '382', LT: '370', LV: '371', EE: '372', LU: '352', MT: '356', IS: '354', CY: '357', MD: '373', BY: '375', UA: '380', GE: '995', AM: '374',
    UZ: '998', TM: '993', KG: '996', TJ: '992', AF: '93', PK: '92', IN: '91', BD: '880', LK: '94', NP: '977', CN: '86', JP: '81', KR: '82', TW: '886', HK: '852', SG: '65', MY: '60', TH: '66', ID: '62', PH: '63', VN: '84', AU: '61', NZ: '64',
    NG: '234', GH: '233', KE: '254', ET: '251', TZ: '255', UG: '256', SN: '221', CI: '225', CM: '237', GN: '224', NE: '227', ML: '223', SO: '252', ZA: '27', MR: '222', DJ: '253', CD: '243', AO: '244', ZW: '263', ZM: '260',
    BR: '55', MX: '52', AR: '54', CL: '56', CO: '57', PE: '51', VE: '58', EC: '593', CU: '53' };
  const TOP = ['TR', 'DE', 'GB', 'SA', 'AE', 'NL', 'FR', 'AT', 'CH', 'US', 'AZ', 'RU', 'IQ', 'KW', 'QA', 'BH', 'OM', 'JO', 'EG', 'BE', 'SE', 'DK', 'NO', 'IT', 'ES'];
  const DEF = { tr: 'TR', de: 'DE', en: 'GB', ar: 'SA' };
  const XCN = { tr: 'KKTC', en: 'Northern Cyprus (TRNC)', de: 'Nordzypern (KKTC)', ar: 'شمال قبرص' };
  const TX = {
    tr: { cc: 'Ülke kodu', search: 'Ülke ara', none: 'Sonuç yok', bad: 'Telefon yalnızca rakam içermeli (+, boşluk, ( ) ve - kullanılabilir).', short: 'Numara çok kısa. Ülke kodunu seçip numaranızı eksiksiz yazın.', long: 'Numara çok uzun. Lütfen kontrol edin.' },
    en: { cc: 'Country code', search: 'Search country', none: 'No results', bad: 'The phone number may only contain digits (+, spaces, ( ) and - are allowed).', short: 'This number is too short. Choose your country code and enter the full number.', long: 'This number is too long. Please check it.' },
    de: { cc: 'Ländervorwahl', search: 'Land suchen', none: 'Keine Treffer', bad: 'Die Telefonnummer darf nur Ziffern enthalten (+, Leerzeichen, ( ) und - sind erlaubt).', short: 'Diese Nummer ist zu kurz. Wählen Sie die Ländervorwahl und geben Sie die vollständige Nummer ein.', long: 'Diese Nummer ist zu lang. Bitte prüfen Sie sie.' },
    ar: { cc: 'رمز الدولة', search: 'ابحث عن دولة', none: 'لا نتائج', bad: 'يجب أن يحتوي رقم الهاتف على أرقام فقط (يُسمح بـ + والمسافات والأقواس و -).', short: 'الرقم قصير جدًا. اختر رمز الدولة وأدخل الرقم كاملًا.', long: 'الرقم طويل جدًا. يرجى التحقق منه.' }
  };
  const lang0 = () => { const l = String((window.XP_I18N && window.XP_I18N.lang) || document.documentElement.lang || 'tr').toLowerCase().slice(0, 2); return TX[l] ? l : 'tr'; };
  const fold = s => String(s).toLocaleLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ı/g, 'i').replace(/ß/g, 'ss');
  // Arapça-Hint (٠-٩) ve Farsça (۰-۹) rakamlar → ASCII; Arapça ondalık/binlik ayraçları boşluk olur
  const ascii = s => String(s == null ? '' : s).replace(/[\u0660-\u0669\u06F0-\u06F9]/g, c => String(c.charCodeAt(0) >= 0x06F0 ? c.charCodeAt(0) - 0x06F0 : c.charCodeAt(0) - 0x0660)).replace(/[\u066B\u066C]/g, ' ');
  const isoByDigits = d => { let b = '', bl = 0; for (const k of Object.keys(DIAL)) { const c = DIAL[k]; if (k !== 'XC' && d.startsWith(c) && c.length > bl) { b = k; bl = c.length; } } return b; };
  function nameMap(lang) {
    const m = {}; let dn = null; try { dn = new Intl.DisplayNames([lang], { type: 'region' }); } catch (e) {}
    Object.keys(DIAL).forEach(k => { let n = ''; if (k === 'XC') n = XCN[lang]; else if (dn) { try { n = dn.of(k) || ''; } catch (e) {} } m[k] = n && n !== k ? n : k; });
    return m;
  }
  const el = (t, c, a) => { const e = document.createElement(t); if (c) e.className = c; if (a) Object.keys(a).forEach(k => e.setAttribute(k, a[k])); return e; };

  let UID = 0;
  function enhance(input, opt) {
    if (!input || input.xpPhone) return input && input.xpPhone;
    const lang = (opt && opt.lang) || lang0(), T = TX[lang], names = nameMap(lang);
    const wrap = el('div', 'pf'), btn = el('button', 'pf-b', { type: 'button', 'aria-haspopup': 'listbox', 'aria-expanded': 'false', 'aria-label': T.cc });
    const bi = el('span', 'pf-i'), bd = el('span', 'pf-d'), panel = el('div', 'pf-p'), search = el('input', 'pf-s', { type: 'search', placeholder: T.search, 'aria-label': T.search, autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false' }), list = el('ul', 'pf-l', { role: 'listbox', 'aria-label': T.cc, id: 'pfl' + (++UID) });
    search.setAttribute('role', 'combobox'); search.setAttribute('aria-expanded', 'false'); search.setAttribute('aria-controls', list.id); search.setAttribute('aria-autocomplete', 'list'); btn.setAttribute('aria-controls', list.id);
    panel.hidden = true; btn.append(bi, bd); panel.append(search, list);
    input.parentNode.insertBefore(wrap, input); wrap.append(btn, input, panel);
    let iso = DEF[lang] || 'TR', open = false, act = -1;
    const order = () => { const rest = Object.keys(DIAL).filter(k => !TOP.includes(k)).sort((a, b) => names[a].localeCompare(names[b], lang)); return TOP.concat(rest); };
    const ISOS = order();
    function paint() { bi.textContent = iso === 'XC' ? 'KKTC' : iso; bd.textContent = '+' + DIAL[iso]; btn.title = names[iso] + ' +' + DIAL[iso]; }
    function render(q) {
      const f = fold(q || ''), fd = String(q || '').replace(/\D/g, ''); list.textContent = ''; act = -1; search.removeAttribute('aria-activedescendant');
      const rows = ISOS.filter(k => !f || fold(names[k]).includes(f) || fold(k) === f || (fd && DIAL[k].startsWith(fd)));
      rows.forEach(k => { const li = el('li', '', { role: 'option', 'data-iso': k, id: list.id + '-' + k, 'aria-selected': String(k === iso) }); const n = el('span', 'pf-n'), d = el('span', 'pf-d'); n.textContent = names[k]; d.textContent = '+' + DIAL[k]; li.append(n, d); list.appendChild(li); });
      if (!rows.length) { const li = el('li', 'pf-none', { 'aria-disabled': 'true' }); li.textContent = T.none; list.appendChild(li); }
    }
    function mark(i) { const lis = [...list.querySelectorAll('li[data-iso]')]; lis.forEach((x, j) => x.classList.toggle('on', j === i)); act = i; if (lis[i]) { lis[i].scrollIntoView({ block: 'nearest' }); search.setAttribute('aria-activedescendant', lis[i].id); } else search.removeAttribute('aria-activedescendant'); }
    // numara "+kod…" / "00kod…" ile başlıyorsa ülke NUMARADAN gelir (seçiciyle çelişirse numara kazanır, seçici güncellenir)
    const numIso = () => { const r = ascii(input.value).replace(/\(\s*0\s*\)/g, '').trim(); if (!/^(\+|00)/.test(r)) return ''; const d = r.replace(/\D/g, '').replace(/^00/, ''), k = isoByDigits(d); return k && DIAL[k] === DIAL[iso] ? iso : k; };
    function pick(k) { const n = numIso(); iso = n || k; paint(); close(); input.focus(); fire(); }
    function openP() { if (open) return; open = true; panel.hidden = false; btn.setAttribute('aria-expanded', 'true'); search.setAttribute('aria-expanded', 'true'); search.value = ''; render(''); const s = list.querySelector('[aria-selected=true]'); if (s) s.scrollIntoView({ block: 'nearest' }); search.focus(); }
    function close() { if (!open) return; open = false; panel.hidden = true; btn.setAttribute('aria-expanded', 'false'); search.setAttribute('aria-expanded', 'false'); search.removeAttribute('aria-activedescendant'); }
    const fire = () => input.dispatchEvent(new Event('xp-phone', { bubbles: true }));
    btn.addEventListener('click', () => (open ? close() : openP()));
    search.addEventListener('input', () => render(search.value));
    search.addEventListener('keydown', e => {
      const n = list.querySelectorAll('li[data-iso]').length;
      if (e.key === 'ArrowDown') { e.preventDefault(); mark(Math.min(n - 1, act + 1)); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); mark(Math.max(0, act - 1)); }
      else if (e.key === 'Enter') { e.preventDefault(); const li = list.querySelectorAll('li[data-iso]')[Math.max(0, act)]; if (li) pick(li.dataset.iso); }
      else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); btn.focus(); }
      else if (e.key === 'Tab') close(); // odak doğal olarak sonraki alana geçer; liste açık kalıp e-posta alanını örtmez
    });
    btn.addEventListener('keydown', e => { if (e.key === 'Escape' && open) { e.preventDefault(); e.stopPropagation(); close(); } else if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && !open) { e.preventDefault(); openP(); } });
    list.addEventListener('mousedown', e => e.preventDefault()); // listeye tıklayınca arama kutusunun odağı kaybolup liste kapanmasın
    wrap.addEventListener('focusout', e => { if (open && !(e.relatedTarget && wrap.contains(e.relatedTarget))) setTimeout(() => { if (open && !wrap.contains(document.activeElement)) close(); }, 0); });
    list.addEventListener('click', e => { const li = e.target.closest('li[data-iso]'); if (li) pick(li.dataset.iso); });
    document.addEventListener('click', e => { if (open && !wrap.contains(e.target)) close(); });
    // "+49 …" / "0049 …" yazılırsa ülke seçici de eşleşir
    input.addEventListener('input', () => {
      const v0 = input.value;
      if (/[\u0660-\u0669\u06F0-\u06F9\u066B\u066C]/.test(v0)) { const p = input.selectionStart; input.value = ascii(v0); try { input.setSelectionRange(p, p); } catch (e) {} } // Arapça klavye rakamları anında Latin'e
      const n = numIso(); if (n && n !== iso) { iso = n; paint(); }
    });
    const inst = {
      el: input, wrap,
      iso: () => numIso() || iso,
      // "+4915123456789": +/00 ile yazılmışsa olduğu gibi; ulusal yazılmışsa baştaki 0 atılıp seçili ülke kodu eklenir ("+49" seçiliyken "0151 234567" → +49151234567)
      value() {
        const r = ascii(input.value).replace(/\(\s*0\s*\)/g, '').trim(); if (!r) return '';
        let d = r.replace(/\D/g, '');
        if (/^\+/.test(r)) return '+' + d;
        if (/^00/.test(r)) return '+' + d.slice(2);
        const c = DIAL[iso];
        if (c === '7') { if (d.length === 11 && (d[0] === '8' || d[0] === '7')) d = d.slice(1); return '+7' + d.replace(/^0+/, ''); } // KZ/RU: 8 701…, 7 701…, 701… → +7701…
        d = iso === 'IT' ? d : d.replace(/^0+/, '');
        if (c === '55' && d.length <= 11) return '+55' + d; // Brezilya alan kodu 55 ülke kodu sanılmaz
        return d.startsWith(c) && d.length >= c.length + 9 ? '+' + d : '+' + c + d;
      },
      // '' = geçerli; aksi hâlde sayfa dilinde sebep ('bad' / 'short' / 'long'); boş alan için 'empty' (çağıran genel iletiyi kullanır)
      why() {
        const r = ascii(input.value).replace(/\(\s*0\s*\)/g, '').trim(); if (!r) return 'empty';
        if (/[^\d\s+().\-‎‏]/.test(r)) return 'bad';
        const v = inst.value().replace(/\D/g, ''); if (/^(\+|00)/.test(r)) return v.length < 8 ? 'short' : v.length > 15 ? 'long' : '';
        return v.length - DIAL[iso].length < 6 ? 'short' : v.length > 15 ? 'long' : '';
      },
      valid() { return inst.why() === ''; },
      reason() { const w = inst.why(); return w && w !== 'empty' ? T[w] : ''; }
    };
    paint(); render('');
    input.xpPhone = inst; input.setAttribute('autocomplete', 'tel-national');
    return inst;
  }
  window.XP_PHONE_UI = { enhance, DIAL };
  const auto = () => document.querySelectorAll('input[name=phone][type=tel]').forEach(i => enhance(i));
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', auto); else auto();
})();
