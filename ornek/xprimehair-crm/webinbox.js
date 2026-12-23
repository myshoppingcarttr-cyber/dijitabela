/* Web sitesi formları → CRM (aynı alan adında localStorage 'xp-web-inbox') */
(function () {
  'use strict';
  const XP = window.XP, S = XP.S, IN = 'xp-web-inbox';
  const SITE = { '4-klinik': 'Klinik sitesi', '5-3d': '3D planlayıcı sitesi', '6-premium': 'Premium site', '7-kurumsal': 'Kurumsal site' };
  const CC = [['+49', 'DE', 'Almanya', 'DE', 'EUR'], ['+44', 'GB', 'İngiltere', 'EN', 'GBP'], ['+966', 'SA', 'S. Arabistan', 'AR', 'USD'], ['+971', 'AE', 'BAE', 'AR', 'USD'], ['+31', 'NL', 'Hollanda', 'EN', 'EUR'], ['+33', 'FR', 'Fransa', 'EN', 'EUR'], ['+1', 'US', 'ABD', 'EN', 'USD']];
  const nextId = () => 'L' + (Math.max(4000, ...S.leads.map(l => +String(l.id).slice(1) || 0)) + 1);
  function take() {
    if (!XP.user) return;
    let box; try { box = JSON.parse(localStorage.getItem(IN) || '[]'); } catch (e) { box = []; }
    if (!Array.isArray(box) || !box.length) return;
    localStorage.setItem(IN, '[]');
    box.forEach(w => {
      const ph = String(w.phone || '').replace(/[^\d+]/g, '');
      const c = CC.find(x => ph.startsWith(x[0])) || [null, 'TR', 'Türkiye', 'TR', 'TRY'];
      const grafts = +w.grafts || (w.norwood ? Math.max(1500, Math.min(5000, (+w.norwood) * 650)) : 2500);
      const now = w.created || new Date().toISOString();
      const pkg = S.packages[0];
      const txt = ['Web formu · ' + (SITE[w.site] || 'Web sitesi'),
        w.norwood ? 'Norwood ' + w.norwood : '', w.gender ? 'Cinsiyet: ' + w.gender : '',
        w.zones && w.zones.length ? 'Bölgeler: ' + w.zones.join(', ') : '', w.grafts ? 'Planlanan greft: ' + w.grafts : '',
        w.message ? '"' + w.message + '"' : ''].filter(Boolean).join(' · ');
      const l = { id: nextId(), name: String(w.name || 'Web ziyaretçisi').trim(), phone: w.phone || '', email: w.email || '', country: c[1], countryName: c[2], lang: c[3], source: 'web', campaign: null, stage: 'new', created: now, lastContact: null, firstResponseMin: null, owner: c[3] === 'TR' ? 'u6' : 'u4', branch: S.branches[0].id, norwood: +w.norwood || Math.max(2, Math.min(7, Math.round(grafts / 650))), grafts, pkg: pkg.id, cur: c[4], value: pkg.base[c[4]], score: 78, age: 0, gender: /kad/i.test(w.gender || '') ? 'K' : 'E', notes: [{ by: 'sys', at: now, text: txt }], tags: ['Web', 'Yeni'], kvkk: true, iys: false, fresh: true };
      S.leads.unshift(l);
      const owner = XP.userById(l.owner);
      XP.toast('Web sitesinden yeni talep', `${l.name} — ${SITE[w.site] || 'web formu'}<br>→ ${owner ? owner.name : 'satış'}'a otomatik atandı`, '⚡', '#089FA6', `<button class="btn sm gold" onclick="XP.openLead('${l.id}')">Lead'i aç</button>`);
    });
    XP.save();
    if (XP.view === 'leads' || XP.view === 'dashboard') XP.refresh();
  }
  setInterval(take, 2000);
  window.addEventListener('storage', e => { if (e.key === IN) take(); });
})();
