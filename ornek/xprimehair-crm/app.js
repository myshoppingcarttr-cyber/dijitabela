/* XPRIME Hair CRM — çekirdek */
(function () {
  'use strict';
  const S = JSON.parse(JSON.stringify(window.XP_SEED, (k, v) => typeof v === 'function' ? undefined : v));
  const segFilters = window.XP_SEED.segments.map(s => s.filter);
  const U = window.XP_UTIL;
  const KEY = 'xp-crm-demo-v1';
  const XP = window.XP = { S, U, view: 'dashboard', branch: 'all', user: null, role: null, views: {} };

  // ---------- kalıcılık (demo) ----------
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (saved && saved.leads) { Object.assign(S, saved); }
  } catch (e) {}
  XP.save = () => { try { localStorage.setItem(KEY, JSON.stringify({ leads: S.leads, patients: S.patients, tx: S.tx, threads: S.threads, automations: S.automations, integrations: S.integrations, modules: S.modules, appts: S.appts, stock: S.stock, transfers: S.transfers })); } catch (e) {} };
  XP.resetDemo = () => { localStorage.removeItem(KEY); localStorage.removeItem('xp-session'); location.reload(); };
  XP.segFilter = i => segFilters[i];

  // ---------- yardımcılar ----------
  const $ = (s, r = document) => r.querySelector(s);
  XP.$ = $;
  XP.esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const sym = { TRY: '₺', EUR: '€', USD: '$', GBP: '£' };
  XP.sym = sym;
  XP.money = (v, cur = 'TRY', dec = 0) => (cur === 'TRY' ? '₺' : sym[cur]) + Number(v || 0).toLocaleString('tr-TR', { minimumFractionDigits: dec, maximumFractionDigits: dec });
  XP.toTRY = (v, cur) => v * (S.fx[cur] || 1);
  XP.kfmt = v => v >= 1e6 ? (v / 1e6).toLocaleString('tr-TR', { maximumFractionDigits: 2 }) + ' M' : v >= 1e3 ? Math.round(v / 1e3).toLocaleString('tr-TR') + ' B' : Math.round(v).toLocaleString('tr-TR');
  XP.flag = cc => cc ? `<img class="fl" src="https://flagcdn.com/w40/${cc.toLowerCase()}.png" alt="${cc}" title="${cc}">` : '';
  XP.flagTxt = cc => cc || '';
  XP.initials = n => n.replace(/^Dr\. /, '').split(' ').map(x => x[0]).slice(0, 2).join('').toUpperCase();
  const avColors = ['#1A2B78', '#2A3F9E', '#9C7A2E', '#4F6BD8', '#7B5CE0', '#2FA36B', '#C9A24B', '#E0789A', '#3B8BB0'];
  XP.av = (n, cls = '', col) => `<span class="av ${cls}" style="background:${col || avColors[[...n].reduce((s, c) => s + c.charCodeAt(0), 0) % avColors.length]}">${XP.esc(XP.initials(n))}</span>`;
  XP.userById = id => S.users.find(u => u.id === id) || { name: '—', color: '#999' };
  XP.src = id => S.sources.find(s => s.id === id) || { name: id, short: id, color: '#999' };
  XP.stage = id => S.stages.find(s => s.id === id) || {};
  XP.branchName = id => (S.branches.find(b => b.id === id) || { name: 'Tümü' }).name;
  XP.pkgName = id => (S.packages.find(p => p.id === id) || { name: id }).name;
  XP.ago = iso => {
    if (!iso) return '—';
    const m = Math.round((Date.now() - new Date(iso)) / 60000);
    if (m < 1) return 'şimdi'; if (m < 60) return m + ' dk önce';
    const h = Math.round(m / 60); if (h < 24) return h + ' sa önce';
    const dd = Math.round(h / 24); if (dd < 30) return dd + ' gün önce';
    const mo = Math.round(dd / 30); return mo < 12 ? mo + ' ay önce' : Math.round(mo / 12) + ' yıl önce';
  };
  XP.date = (iso, opt) => iso ? new Date(iso).toLocaleDateString('tr-TR', opt || { day: '2-digit', month: 'short', year: 'numeric' }) : '—';
  XP.dt = iso => iso ? new Date(iso).toLocaleString('tr-TR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) : '—';
  XP.srcChip = id => { const s = XP.src(id); return `<span class="chip"><i style="background:${s.color}"></i>${XP.esc(s.short)}</span>`; };
  XP.stageChip = id => { const s = XP.stage(id); return `<span class="chip" style="color:${s.color};border-color:${s.color}55;background:${s.color}14"><i style="background:${s.color}"></i>${XP.esc(s.name)}</span>`; };
  XP.inBranch = o => XP.branch === 'all' || o.branch === XP.branch;
  XP.myLeads = () => S.leads.filter(l => XP.inBranch(l) && (XP.role !== 'Satış Temsilcisi' || l.owner === XP.user.id));
  XP.slaChip = l => {
    if (l.stage !== 'new') return '';
    if (l.firstResponseMin != null) return `<span class="sla ok">✓ ${l.firstResponseMin} dk'da dönüldü</span>`;
    const m = Math.round((Date.now() - new Date(l.created)) / 60000);
    const c = m < 15 ? 'ok' : m < 60 ? 'warn' : 'bad';
    return `<span class="sla ${c}">⏱ ${m < 60 ? m + ' dk' : Math.round(m / 60) + ' sa'} cevapsız</span>`;
  };

  // ---------- ikonlar ----------
  const P = {
    dash: '<path d="M3 13h8V3H3zM13 21h8V11h-8zM3 21h8v-6H3zM13 3v6h8V3z"/>',
    lead: '<path d="M3 4h18l-7 8v6l-4 2v-8z"/>',
    pat: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
    cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    inbox: '<path d="M21 12a8 8 0 0 1-11.5 7.2L4 21l1.8-5.5A8 8 0 1 1 21 12z"/>',
    offer: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/>',
    plane: '<path d="M10.5 13.5 3 11l1.5-1.5 8 1L17 6c1-1 3-1.5 3.5-1S20 7.5 19 8.5l-4.5 4.5 1 8L14 22.5 11.5 15"/>',
    camp: '<path d="M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1z"/><path d="M16 8a5 5 0 0 1 0 8M19 5a9 9 0 0 1 0 14"/>',
    auto: '<path d="M4 4v6h6M20 20v-6h-6"/><path d="M20 10A8 8 0 0 0 6 6L4 10M4 14a8 8 0 0 0 14 4l2-4"/>',
    fin: '<rect x="2" y="6" width="20" height="13" rx="2"/><path d="M2 10h20M6 15h4"/>',
    stock: '<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>',
    rep: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    ai: '<path d="M12 2a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z"/><path d="M19 10v1a7 7 0 0 1-14 0v-1M12 18v4M8 22h8"/>',
    int: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
    team: '<circle cx="9" cy="8" r="3.5"/><path d="M2 20c1-3.5 3.8-5 7-5s6 1.5 7 5"/><circle cx="17.5" cy="9" r="2.5"/><path d="M17 14.5c2.4.2 4.2 1.6 5 4.5"/>',
    mod: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><path d="M17.5 14v7M14 17.5h7"/>',
    phone: '<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/>',
    set: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    out: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>'
  };
  XP.ic = (n, w = 18) => `<svg viewBox="0 0 24 24" width="${w}" height="${w}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${P[n] || ''}</svg>`;

  XP.logo = (size = 44) => `<svg width="${size}" height="${size}" viewBox="0 0 100 100" aria-label="XPRIME">
    <defs><linearGradient id="lg${size}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F4E3B0"/><stop offset=".5" stop-color="#C9A24B"/><stop offset="1" stop-color="#8E6B22"/></linearGradient>
    <radialGradient id="rg${size}" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="#22358F"/><stop offset="1" stop-color="#0A1440"/></radialGradient></defs>
    <circle cx="50" cy="50" r="48" fill="url(#rg${size})" stroke="url(#lg${size})" stroke-width="2.2"/>
    <path d="M34 30l5-9 5.5 6.5L50 18l5.5 9.5L61 21l5 9z" fill="url(#lg${size})"/>
    <text x="50" y="69" text-anchor="middle" font-family="Cinzel,Georgia,serif" font-weight="700" font-size="33" fill="url(#lg${size})">XP</text>
    <text x="50" y="82" text-anchor="middle" font-family="Cinzel,Georgia,serif" font-weight="600" font-size="7.5" letter-spacing="1.6" fill="#E3C77A">XPRIME</text></svg>`;

  // ---------- roller & menü ----------
  XP.ROLES = {
    'Yönetici': { user: 'u1', allow: '*' },
    'Satış Temsilcisi': { user: 'u4', allow: ['dashboard', 'leads', 'inbox', 'patients', 'offer', 'calendar', 'campaigns', 'mobile'] },
    'Doktor': { user: 'u2', allow: ['dashboard', 'calendar', 'patients', 'offer', 'mobile'] },
    'Hasta Koordinatörü': { user: 'u7', allow: ['dashboard', 'transfers', 'calendar', 'patients', 'inbox', 'mobile'] },
    'Muhasebe': { user: 'u8', allow: ['dashboard', 'finance', 'stock', 'reports', 'patients'] }
  };
  XP.MENU = [
    ['Genel', [['dashboard', 'Kontrol Paneli', 'dash'], ['leads', 'Lead & Satış Hunisi', 'lead'], ['inbox', 'Ortak Gelen Kutusu', 'inbox'], ['patients', 'Hastalar', 'pat'], ['calendar', 'Takvim & Operasyon', 'cal']]],
    ['Satış', [['offer', 'Teklif Oluşturucu', 'offer'], ['campaigns', 'Kampanya & Toplu Mesaj', 'camp'], ['automations', 'Otomasyonlar', 'auto']]],
    ['Operasyon', [['transfers', 'Transfer & Konaklama', 'plane'], ['stock', 'Stok & Sarf', 'stock']]],
    ['Finans & Analiz', [['finance', 'Ön Muhasebe & Kasa', 'fin'], ['reports', 'Reklam ROI & Raporlar', 'rep']]],
    ['Yapay Zeka', [['ai', 'YZ Çağrı & Resepsiyon', 'ai']]],
    ['Sistem', [['integrations', 'Entegrasyonlar', 'int'], ['team', 'Ekip & Yetkiler', 'team'], ['modules', 'Modül Yönetimi', 'mod'], ['mobile', 'Hasta Mobil Portalı', 'phone']]]
  ];
  XP.can = v => { const r = XP.ROLES[XP.role]; return r && (r.allow === '*' || r.allow.includes(v)); };
  XP.title = v => { for (const [, items] of XP.MENU) for (const [id, t] of items) if (id === v) return t; return ''; };

  function renderMenu() {
    const newCount = XP.myLeads().filter(l => l.stage === 'new' && l.firstResponseMin == null).length;
    const unread = S.threads.reduce((s, t) => s + (t.unread || 0), 0);
    $('#menu').innerHTML = XP.MENU.map(([g, items]) => {
      const vis = items.filter(([id]) => XP.can(id));
      if (!vis.length) return '';
      return `<div class="grp">${g}</div>` + vis.map(([id, t, ic]) => `<a data-v="${id}" class="${XP.view === id ? 'on' : ''}" onclick="XP.go('${id}')">${XP.ic(ic)}<span>${t}</span>${id === 'leads' && newCount ? `<span class="bd r">${newCount}</span>` : ''}${id === 'inbox' && unread ? `<span class="bd">${unread}</span>` : ''}${id === 'ai' ? '<span class="ai">YZ</span>' : ''}</a>`).join('');
    }).join('');
  }
  XP.renderMenu = renderMenu;

  XP.go = (v, arg) => {
    if (!XP.can(v)) { XP.toast('Yetki yok', 'Bu modül rolünüz için kapalı. Yetkiler: Ekip & Yetkiler.', '🔒'); return; }
    XP.view = v; XP.arg = arg;
    if (location.hash !== '#' + v) history.replaceState(null, '', '#' + v);
    $('#pgTitle').textContent = XP.title(v);
    $('#pgCrumb').textContent = (XP.branch === 'all' ? 'Tüm şubeler' : XP.branchName(XP.branch) + ' şubesi') + ' · ' + new Date().toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long' });
    renderMenu();
    const fn = XP.views[v];
    $('#view').innerHTML = '';
    $('#view').scrollTop = 0;
    if (fn) fn($('#view'), arg);
    $('#side').classList.remove('on');
  };
  XP.refresh = () => XP.go(XP.view, XP.arg);

  // ---------- toast / modal / drawer ----------
  XP.toast = (title, text, icon = '✓', color = 'var(--gold)', actions) => {
    const t = document.createElement('div');
    t.className = 'toast';
    t.innerHTML = `<div class="ti" style="background:${color};color:#0B1640">${icon}</div><div style="flex:1"><b>${title}</b><span>${text || ''}</span>${actions ? `<div class="ta">${actions}</div>` : ''}</div>`;
    $('#toasts').appendChild(t);
    setTimeout(() => { t.style.transition = '.3s'; t.style.opacity = 0; t.style.transform = 'translateY(10px)'; setTimeout(() => t.remove(), 300); }, actions ? 9000 : 4200);
  };
  XP.modal = (html, wide) => { const m = $('#modal'); m.className = 'modal on' + (wide ? ' wide' : ''); m.innerHTML = html; $('#ovl').classList.add('on'); };
  XP.drawer = html => { const d = $('#drawer'); d.innerHTML = html; d.classList.add('on'); $('#ovl').classList.add('on'); d.querySelector('.db') && (d.querySelector('.db').scrollTop = 0); };
  XP.closeModal = () => { $('#modal').className = 'modal'; if (!$('#drawer').classList.contains('on')) $('#ovl').classList.remove('on'); };
  XP.closeAll = () => { $('#modal').className = 'modal'; $('#drawer').classList.remove('on'); $('#ovl').classList.remove('on'); $('#cmdk').classList.remove('on'); };
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') XP.closeAll();
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); XP.cmdk(); }
  });

  // ---------- hızlı arama ----------
  XP.cmdk = () => {
    const box = $('#cmdk'); box.classList.add('on'); $('#ovl').classList.add('on');
    const inp = $('#cmdkIn'); inp.value = ''; inp.focus();
    const run = () => {
      const q = inp.value.toLowerCase().trim();
      const pages = XP.MENU.flatMap(([, it]) => it).filter(([id, t]) => XP.can(id) && (!q || t.toLowerCase().includes(q))).slice(0, 5)
        .map(([id, t, ic]) => `<div class="r" onclick="XP.closeAll();XP.go('${id}')">${XP.ic(ic)}<span>${t}</span><span class="sp"></span><span class="small muted">Sayfa</span></div>`);
      const ppl = q ? S.leads.filter(l => (l.name + l.phone + l.id + l.email).toLowerCase().includes(q)).slice(0, 8)
        .map(l => `<div class="r" onclick="XP.closeAll();XP.openLead('${l.id}')">${XP.av(l.name, 'sm')}<span><b>${XP.esc(l.name)}</b> <span class="flag">${XP.flag(l.country)}</span><div class="small muted">${l.phone} · ${l.id}</div></span><span class="sp"></span>${XP.stageChip(l.stage)}</div>`) : [];
      $('#cmdkRes').innerHTML = ppl.join('') + pages.join('') || '<div class="empty">Sonuç yok</div>';
    };
    inp.oninput = run; run();
  };

  // ---------- grafikler (bağımlılıksız SVG) ----------
  XP.chart = {
    area(series, labels, { h = 220, colors = ['#C9A24B', '#2A3F9E'], fmt = XP.kfmt } = {}) {
      const W = 640, H = h, pl = 46, pr = 12, pt = 14, pb = 26;
      const max = Math.max(...series.flatMap(s => s.data)) * 1.12 || 1;
      const x = i => pl + i * (W - pl - pr) / (labels.length - 1);
      const y = v => pt + (H - pt - pb) * (1 - v / max);
      let g = '';
      for (let k = 0; k <= 4; k++) { const v = max * k / 4; g += `<line x1="${pl}" x2="${W - pr}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)" stroke-dasharray="3 4"/><text x="${pl - 8}" y="${y(v) + 4}" text-anchor="end" font-size="10.5" fill="var(--muted)">${fmt(v)}</text>`; }
      labels.forEach((l, i) => { if (labels.length < 14 || i % 2 === 0) g += `<text x="${x(i)}" y="${H - 6}" text-anchor="middle" font-size="10.5" fill="var(--muted)">${l}</text>`; });
      series.forEach((s, si) => {
        const c = colors[si];
        const pts = s.data.map((v, i) => [x(i), y(v)]);
        const line = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
        g += `<defs><linearGradient id="ga${si}${c.slice(1)}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${c}" stop-opacity=".28"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></linearGradient></defs>`;
        g += `<path d="${line} L${x(s.data.length - 1)} ${y(0)} L${x(0)} ${y(0)}Z" fill="url(#ga${si}${c.slice(1)})"/><path d="${line}" fill="none" stroke="${c}" stroke-width="2.4" stroke-linejoin="round"/>`;
        pts.forEach((p, i) => { if (i === pts.length - 1) g += `<circle cx="${p[0]}" cy="${p[1]}" r="4.5" fill="${c}" stroke="var(--card)" stroke-width="2"/>`; });
      });
      return `<svg viewBox="0 0 ${W} ${H}" width="100%" preserveAspectRatio="none" style="display:block">${g}</svg>`;
    },
    bars(items, { h = 220, color = '#2A3F9E', fmt = XP.kfmt, color2 } = {}) {
      const W = 640, H = h, pl = 40, pb = 28, pt = 12;
      const max = Math.max(...items.map(i => Math.max(i.v, i.v2 || 0))) * 1.15 || 1;
      const bw = (W - pl - 10) / items.length;
      let g = '';
      for (let k = 0; k <= 4; k++) { const v = max * k / 4, yy = pt + (H - pt - pb) * (1 - k / 4); g += `<line x1="${pl}" x2="${W}" y1="${yy}" y2="${yy}" stroke="var(--line)" stroke-dasharray="3 4"/><text x="${pl - 6}" y="${yy + 4}" text-anchor="end" font-size="10.5" fill="var(--muted)">${fmt(v)}</text>`; }
      items.forEach((it, i) => {
        const hh = (H - pt - pb) * it.v / max, xx = pl + i * bw + bw * 0.18, ww = bw * (color2 ? 0.3 : 0.64);
        g += `<rect x="${xx}" y="${H - pb - hh}" width="${ww}" height="${hh}" rx="5" fill="${it.c || color}"><title>${it.l}: ${fmt(it.v)}</title></rect>`;
        if (color2) { const h2 = (H - pt - pb) * it.v2 / max; g += `<rect x="${xx + ww + 3}" y="${H - pb - h2}" width="${ww}" height="${h2}" rx="5" fill="${color2}"/>`; }
        g += `<text x="${pl + i * bw + bw / 2}" y="${H - 9}" text-anchor="middle" font-size="10.5" fill="var(--muted)">${it.l}</text>`;
      });
      return `<svg viewBox="0 0 ${W} ${H}" width="100%" style="display:block">${g}</svg>`;
    },
    donut(items, { size = 170, label = '', sub = '' } = {}) {
      const tot = items.reduce((s, i) => s + i.v, 0) || 1, r = 64, c = 2 * Math.PI * r;
      let off = 0, g = '';
      items.forEach(it => { const len = c * it.v / tot; g += `<circle r="${r}" cx="85" cy="85" fill="none" stroke="${it.c}" stroke-width="22" stroke-dasharray="${len} ${c - len}" stroke-dashoffset="${-off}" transform="rotate(-90 85 85)"><title>${it.l}: ${it.v}</title></circle>`; off += len; });
      return `<svg viewBox="0 0 170 170" width="${size}" height="${size}">${g}<text x="85" y="84" text-anchor="middle" font-size="24" font-weight="800" fill="var(--text)">${label}</text><text x="85" y="104" text-anchor="middle" font-size="11" fill="var(--muted)">${sub}</text></svg>`;
    },
    spark(data, color = '#C9A24B', w = 90, h = 32) {
      const max = Math.max(...data), min = Math.min(...data);
      const pts = data.map((v, i) => `${(i * w / (data.length - 1)).toFixed(1)},${(h - 3 - (h - 6) * (v - min) / ((max - min) || 1)).toFixed(1)}`).join(' ');
      return `<svg width="${w}" height="${h}" class="spark"><polyline points="${pts}" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
    }
  };

  // ---------- canlı lead simülasyonu (Meta/Google webhook) ----------
  const simPool = [
    { name: 'Jonas Becker', country: 'DE', countryName: 'Almanya', lang: 'DE', source: 'meta', campaign: 'c1', cur: 'EUR', owner: 'u4', q: 'Wie viele Grafts brauche ich?' },
    { name: 'Callum Evans', country: 'GB', countryName: 'İngiltere', lang: 'EN', source: 'google', campaign: 'c5', cur: 'GBP', owner: 'u4', q: 'Price for 4000 grafts incl. hotel?' },
    { name: 'Volkan Aksoy', country: 'TR', countryName: 'Türkiye', lang: 'TR', source: 'meta', campaign: 'c3', cur: 'TRY', owner: 'u6', q: 'Eskişehir şubesinde ücretsiz analiz' },
    { name: 'Khalid Al-Otaibi', country: 'SA', countryName: 'S. Arabistan', lang: 'AR', source: 'tiktok', campaign: 'c6', cur: 'USD', owner: 'u5', q: 'كم السعر؟' },
    { name: 'Onur Polat', country: 'TR', countryName: 'Türkiye', lang: 'TR', source: 'google', campaign: 'c8', cur: 'TRY', owner: 'u9', q: 'Sakal ekimi fiyatı' }
  ];
  let simI = 0;
  XP.simLead = (srcOverride) => {
    const base = simPool[simI++ % simPool.length];
    const p = Object.assign({}, base);
    if (srcOverride) { p.source = srcOverride; p.campaign = S.campaigns.find(c => c.source === srcOverride)?.id || null; }
    const norwood = U.ri(3, 5);
    const l = { id: 'L' + (3000 + S.leads.length), name: p.name, country: p.country, countryName: p.countryName, lang: p.lang, phone: U.mkPhone(p.country), email: p.name.toLowerCase().replace(/[^a-z]/g, '.') + '@mail.com', source: p.source, campaign: p.campaign, stage: 'new', created: new Date().toISOString(), owner: p.owner, branch: p.country === 'TR' ? (p.owner === 'u9' ? 'brs' : 'esk') : 'ist', norwood, grafts: norwood * 700, pkg: 'sfue', cur: p.cur, value: S.packages[0].base[p.cur], score: U.ri(64, 91), age: U.ri(25, 48), gender: 'E', lastContact: null, firstResponseMin: null, notes: [{ by: 'sys', at: new Date().toISOString(), text: 'Form cevabı: "' + p.q + '"' }], tags: ['Yeni'], kvkk: true, iys: true, fresh: true };
    S.leads.unshift(l); XP.save();
    const s = XP.src(l.source); const owner = XP.userById(l.owner);
    XP.toast(`Yeni lead · ${s.name}`, `${XP.flag(l.country)} ${l.name} — ${p.q}<br>→ ${owner.name}'a otomatik atandı · WhatsApp karşılaması gönderildi`, '⚡', s.color, `<button class="btn sm gold" onclick="XP.openLead('${l.id}')">Lead'i aç</button>`);
    renderMenu();
    if (XP.view === 'leads' || XP.view === 'dashboard') XP.refresh();
    return l;
  };

  // ---------- giriş ----------
  function boot() {
    $('#lgLogo').innerHTML = XP.logo(58); $('#sbLogo').innerHTML = XP.logo(40);
    const rp = $('#rolePick');
    let picked = 'Yönetici';
    rp.innerHTML = Object.keys(XP.ROLES).map(r => `<button type="button" class="${r === picked ? 'on' : ''}" data-r="${r}">${r}</button>`).join('');
    rp.onclick = e => { const b = e.target.closest('button'); if (!b) return; picked = b.dataset.r; rp.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); $('#lgUser').value = 'demo@xprimehair'; $('#lgPass').value = 'Xprime2026'; };
    $('#lgForm').onsubmit = e => {
      e.preventDefault();
      const u = $('#lgUser').value.trim().toLowerCase().replace(/\s+/g, ''), p = $('#lgPass').value.trim().toLowerCase();
      const okU = !u || u === 'demo' || u.indexOf('demo@xprime') === 0, okP = !p || p === 'xprime2026';
      if (!okU || !okP) { $('#lgErr').textContent = 'Kullanıcı adı veya şifre hatalı. Demo bilgilerini aşağıda bulabilirsiniz.'; return; }
      login(picked);
    };
    $('#branchSel').innerHTML = '<option value="all">Tüm Şubeler (4)</option>' + S.branches.map(b => `<option value="${b.id}">${b.name} · ${b.district}</option>`).join('');
    $('#branchSel').onchange = e => { XP.branch = e.target.value; XP.refresh(); };
    const sess = localStorage.getItem('xp-session');
    if (sess && XP.ROLES[sess]) login(sess, true);
    if (localStorage.getItem('xp-theme') === 'dark') document.documentElement.dataset.theme = 'dark';
  }
  function login(role, silent) {
    XP.role = role; XP.user = XP.userById(XP.ROLES[role].user);
    localStorage.setItem('xp-session', role);
    $('#login').style.display = 'none'; $('#app').classList.add('on');
    if (XP.user.branch !== 'all' && role !== 'Satış Temsilcisi') { XP.branch = 'all'; }
    $('#meBox').innerHTML = `${XP.av(XP.user.name, '', XP.user.color)}<div style="min-width:0"><div class="nm">${XP.user.name}</div><div class="rl">${role}</div></div><span class="sp"></span><button class="icon-btn" style="background:transparent;border-color:rgba(255,255,255,.12);color:#C9CFEA" title="Çıkış" onclick="XP.logout()">${XP.ic('out', 16)}</button>`;
    const want = location.hash.slice(1);
    XP.go(want && XP.views[want] && XP.can(want) ? want : 'dashboard');
    if (!silent) setTimeout(() => XP.toast('Hoş geldiniz, ' + XP.user.name.split(' ')[0] + (XP.user.name.startsWith('Dr') ? ' ' + XP.user.name.split(' ')[1] : '') + ' 👋', role === 'Yönetici' ? 'Bugün 3 yeni lead cevap bekliyor, 2 operasyon ve 4 transfer var.' : 'Rolünüze göre ekranlar hazırlandı.', '★'), 500);
  }
  XP.logout = () => { localStorage.removeItem('xp-session'); location.hash = ''; location.reload(); };
  XP.theme = () => { const d = document.documentElement; d.dataset.theme = d.dataset.theme === 'dark' ? '' : 'dark'; localStorage.setItem('xp-theme', d.dataset.theme); };
  XP.boot = boot;
})();
