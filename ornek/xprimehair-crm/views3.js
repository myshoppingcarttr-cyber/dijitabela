/* XPRIME Hair CRM — ekranlar 3: görevler, arama kaydı, lead düzenleme, toplu işlem, kayıp nedeni, ayarlar */
(function () {
  'use strict';
  const XP = window.XP, S = XP.S, V = XP.views, e = XP.esc;
  const DAY = 864e5, EK = 'xp-crm-ek-v1';
  const $ = s => document.getElementById(s);

  /* ---------- ikonlar ---------- */
  Object.assign(XP._P, {
    task: '<path d="M9 11l2 2 4-4"/><rect x="3" y="4" width="18" height="17" rx="3"/><path d="M8 2v4M16 2v4"/>',
    set: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'
  });

  /* ---------- kalıcılık (ek veriler) ---------- */
  const T0 = new Date(); T0.setHours(0, 0, 0, 0);
  const at = (d, h, m = 0) => { const x = new Date(T0.getTime() + d * DAY); x.setHours(h, m, 0, 0); return x.toISOString(); };
  const seedTasks = () => {
    const pick = (st, n) => S.leads.filter(l => l.stage === st).slice(0, n);
    const T = [], add = (l, title, type, due, done) => T.push({ id: 'T' + (100 + T.length), lead: l.id, title, type, due, owner: l.owner, done: !!done, created: at(-3, 9) });
    pick('offer', 5).forEach((l, i) => add(l, 'Teklif takibi araması', 'call', at([-2, -1, 0, 0, 1][i], [10, 15, 11, 16, 10][i]), false));
    pick('analysis', 4).forEach((l, i) => add(l, 'Eksik fotoğrafları hatırlat (tepe + arka)', 'wa', at([-1, 0, 0, 2][i], [14, 9, 13, 11][i]), false));
    pick('contacted', 4).forEach((l, i) => add(l, 'Ücretsiz analiz randevusu ver', 'call', at([0, 1, 1, 3][i], [12, 10, 15, 11][i]), false));
    pick('deposit', 3).forEach((l, i) => add(l, 'Uçuş ve otel bilgisini al', 'wa', at([0, 2, 4][i], [17, 10, 12][i]), false));
    pick('done', 3).forEach((l, i) => add(l, '1. ay kontrol mesajı + fotoğraf iste', 'control', at([-1, 1, 5][i], [11, 11, 11][i]), false));
    pick('contacted', 7).slice(4).forEach((l, i) => add(l, 'İlk dönüş araması', 'call', at(-1 - i, 10), true));
    return T;
  };
  try { const ek = JSON.parse(localStorage.getItem(EK) || 'null'); if (ek) ['tasks', 'stages', 'templates', 'lostReasons', 'packages', 'settings'].forEach(k => { if (ek[k]) S[k] = ek[k]; }); } catch (x) {}
  if (!S.tasks) S.tasks = seedTasks();
  if (!S.lostReasons) S.lostReasons = ['Fiyat yüksek bulundu', 'Rakip kliniği seçti', 'Ulaşılamadı (5 deneme)', 'Tarihi erteledi', 'Sağlık durumu uygun değil', 'Sadece bilgi almak istedi'];
  if (!S.settings) S.settings = { clinic: 'XPRIME Hair Klinik', sla: 15, hours: '09:00 – 19:00', days: 'Pazartesi – Cumartesi', autoWelcome: true, autoAssign: true, remind: true };
  const save0 = XP.save;
  XP.save = () => { save0(); try { localStorage.setItem(EK, JSON.stringify({ tasks: S.tasks, stages: S.stages, templates: S.templates, lostReasons: S.lostReasons, packages: S.packages, settings: S.settings })); } catch (x) {} };
  const reset0 = XP.resetDemo; if (reset0) XP.resetDemo = (...a) => { try { localStorage.removeItem(EK); } catch (x) {} return reset0(...a); };

  /* ---------- menü & yetkiler ---------- */
  XP.MENU[0][1].push(['tasks', 'Görevler & Hatırlatmalar', 'task']);
  XP.MENU[3][1].push(['settings', 'Ayarlar', 'set']);
  ['Satış Temsilcisi', 'Doktor'].forEach(r => XP.ROLES[r].allow.push('tasks'));
  const myTasks = () => S.tasks.filter(t => XP.role === 'Yönetici' || t.owner === XP.user.id);
  const isLate = t => !t.done && new Date(t.due) < new Date();
  const isToday = t => !t.done && !isLate(t) && new Date(t.due) < new Date(T0.getTime() + DAY);
  XP.menuBadge = id => { if (id !== 'tasks' || !XP.user) return ''; const n = myTasks().filter(t => isLate(t) || isToday(t)).length; const late = myTasks().some(isLate); return n ? `<span class="bd ${late ? 'r' : ''}">${n}</span>` : ''; };
  const TYPES = { call: ['📞', 'Arama'], wa: ['💬', 'WhatsApp'], offer: ['📄', 'Teklif'], control: ['🩺', 'Kontrol'], meet: ['📅', 'Görüşme'], other: ['📌', 'Diğer'] };
  const leadOf = t => S.leads.find(l => l.id === t.lead);
  const dueTxt = t => { const d = new Date(t.due), dd = Math.floor((d - T0) / DAY), hm = d.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }); return (dd === 0 ? 'Bugün' : dd === 1 ? 'Yarın' : dd === -1 ? 'Dün' : XP.date(t.due)) + ' ' + hm; };
  const taskRow = (t, showLead = true) => { const l = leadOf(t) || {}, ow = XP.userById(t.owner), late = isLate(t); return `<div class="tk ${t.done ? 'dn' : ''} ${late ? 'lt' : ''}">
      <button class="ck" title="${t.done ? 'Geri al' : 'Tamamlandı'}" onclick="event.stopPropagation();XP.taskDone('${t.id}')">${t.done ? '✓' : ''}</button>
      <div class="tb1" onclick="${l.id ? `XP.openLead('${l.id}')` : ''}"><div class="tt">${TYPES[t.type] ? TYPES[t.type][0] : '📌'} ${e(t.title)}</div>
      <div class="small muted">${showLead && l.name ? `${XP.flag(l.country)} <b style="color:var(--text)">${e(l.name)}</b> · ${XP.stage(l.stage).name} · ` : ''}${e(ow.name)}</div></div>
      <span class="due ${late ? 'r' : isToday(t) ? 'o' : ''}">${late ? '⚠ ' : '⏰ '}${dueTxt(t)}</span></div>`; };
  XP.taskDone = id => { const t = S.tasks.find(x => x.id === id); if (!t) return; t.done = !t.done; t.doneAt = t.done ? new Date().toISOString() : null; const l = leadOf(t); if (t.done && l) l.notes.unshift({ by: XP.user.id, at: new Date().toISOString(), text: '✓ Görev tamamlandı: ' + t.title }); XP.save(); XP.toast(t.done ? 'Görev tamamlandı' : 'Görev geri alındı', e(t.title), '✓', '#2FA36B'); rerender(); };
  const rerender = () => { if ($('drawer').classList.contains('on') && XP._openLeadId) XP.openLead(XP._openLeadId, XP._openTab); if (['tasks', 'dashboard'].includes(XP.view)) XP.refresh(); else XP.renderMenu(); };

  /* ---------- Görev ekle ---------- */
  XP.taskModal = (leadId, preset = {}) => {
    const tm = new Date(T0.getTime() + DAY); const dflt = preset.date || tm.toISOString().slice(0, 10);
    const leads = XP.myLeads().filter(l => !['lost'].includes(l.stage)).slice(0, 400);
    const l = leadId && S.leads.find(x => x.id === leadId);
    XP.modal(`<div class="mh"><h3>⏰ Görev / hatırlatma ekle</h3><span class="sp"></span><button class="btn ghost" onclick="XP.closeModal()">✕</button></div><div class="mb">
      <div class="fld"><label>Lead / hasta</label>${l ? `<div class="row" style="gap:8px">${XP.av(l.name, 'sm')}<b>${e(l.name)}</b><span class="small muted">${e(l.phone)}</span></div><input type="hidden" id="tkLead" value="${l.id}">` : `<select class="inp" id="tkLead">${leads.map(x => `<option value="${x.id}">${e(x.name)} · ${XP.stage(x.stage).name}</option>`).join('')}</select>`}</div>
      <div class="fld" style="margin-top:10px"><label>Görev</label><input class="inp" id="tkTitle" value="${e(preset.title || '')}" placeholder="Örn. Teklif takibi araması"></div>
      <div class="row wrap" style="gap:6px;margin-top:8px">${['Teklif takibi araması', 'Fotoğrafları hatırlat', 'Kapora için ara', 'Uçuş bilgisini al', 'Kontrol randevusu ver'].map(s => `<button class="btn sm" onclick="document.getElementById('tkTitle').value='${s}'">${s}</button>`).join('')}</div>
      <div class="grid g2" style="gap:12px;margin-top:12px">
        <div class="fld"><label>Tür</label><select class="inp" id="tkType">${Object.entries(TYPES).map(([k, v]) => `<option value="${k}" ${preset.type === k ? 'selected' : ''}>${v[0]} ${v[1]}</option>`).join('')}</select></div>
        <div class="fld"><label>Sorumlu</label><select class="inp" id="tkOwner">${S.users.filter(u => u.role !== 'Pasif').map(u => `<option value="${u.id}" ${(l ? l.owner : XP.user.id) === u.id ? 'selected' : ''}>${u.name}</option>`).join('')}</select></div>
        <div class="fld"><label>Tarih</label><input class="inp" type="date" id="tkDate" value="${dflt}"></div>
        <div class="fld"><label>Saat</label><input class="inp" type="time" id="tkTime" value="${preset.time || '11:00'}"></div></div>
      <div class="row wrap" style="gap:6px;margin-top:8px">${[['Bugün', 0], ['Yarın', 1], ['3 gün sonra', 3], ['1 hafta sonra', 7]].map(([t, d]) => `<button class="btn sm" onclick="document.getElementById('tkDate').value='${new Date(T0.getTime() + d * DAY + 12 * 36e5).toISOString().slice(0, 10)}'">${t}</button>`).join('')}</div>
      <label class="row small" style="gap:8px;margin-top:12px"><input type="checkbox" checked> Zamanı gelince sorumluya bildirim gönder</label><div id="tkMsg"></div></div>
      <div class="mf"><button class="btn" onclick="XP.closeModal()">Vazgeç</button><button class="btn pri" onclick="XP.saveTask()">Görevi kaydet</button></div>`);
  };
  XP.saveTask = () => {
    const g = id => ($(id) || {}).value || '';
    if (g('tkTitle').trim().length < 3) { $('tkMsg').innerHTML = '<div class="note" style="margin-top:10px;color:#E5484D">Görev başlığı yazın.</div>'; return; }
    const [y, m, d] = g('tkDate').split('-').map(Number), [h, mi] = (g('tkTime') || '11:00').split(':').map(Number);
    const t = { id: 'T' + (Date.now() % 1e7), lead: g('tkLead'), title: g('tkTitle').trim(), type: g('tkType'), due: new Date(y, m - 1, d, h, mi).toISOString(), owner: g('tkOwner'), done: false, created: new Date().toISOString() };
    S.tasks.push(t); const l = leadOf(t); if (l) l.notes.unshift({ by: XP.user.id, at: new Date().toISOString(), text: `⏰ Görev oluşturuldu: ${t.title} (${dueTxt(t)})` });
    XP.save(); XP.closeModal(); XP.toast('Görev eklendi', `${e(t.title)} · ${dueTxt(t)} · ${XP.userById(t.owner).name}`, '⏰'); rerender();
  };

  /* ---------- Görevler ekranı ---------- */
  let tkTab = 'today', tkOwner = 'all';
  V.tasks = el => {
    const M = myTasks().filter(t => tkOwner === 'all' || t.owner === tkOwner);
    const late = M.filter(isLate), today = M.filter(isToday), up = M.filter(t => !t.done && !isLate(t) && !isToday(t)), done = M.filter(t => t.done);
    const list = { late, today, up, done }[tkTab].sort((a, b) => tkTab === 'done' ? new Date(b.doneAt || b.due) - new Date(a.doneAt || a.due) : new Date(a.due) - new Date(b.due));
    el.innerHTML = `<div class="grid g4">
      <div class="card kpi"><div class="lb"><span class="ki" style="--c:#E5484D">${XP.ic('task', 17)}</span>Geciken</div><div class="vl" style="color:${late.length ? 'var(--red)' : 'var(--green)'}">${late.length}</div><div class="tr">hemen ilgilenilmeli</div></div>
      <div class="card kpi"><div class="lb"><span class="ki" style="--c:#F0A35E">${XP.ic('task', 17)}</span>Bugün</div><div class="vl">${today.length}</div><div class="tr">bugün yapılacak</div></div>
      <div class="card kpi"><div class="lb"><span class="ki" style="--c:#3B6CF0">${XP.ic('cal', 17)}</span>Yaklaşan</div><div class="vl">${up.length}</div><div class="tr">sonraki günler</div></div>
      <div class="card kpi"><div class="lb"><span class="ki" style="--c:#2FA36B">${XP.ic('task', 17)}</span>Tamamlanan</div><div class="vl">${done.length}</div><div class="tr">bu hafta</div></div></div>
    <div class="card" style="margin-top:18px"><div class="hd"><div class="tabs" style="margin:0;border:0">${[['late', 'Geciken', late.length], ['today', 'Bugün', today.length], ['up', 'Yaklaşan', up.length], ['done', 'Tamamlanan', done.length]].map(([k, t, n]) => `<button class="${tkTab === k ? 'on' : ''}" onclick="XP.tkTab('${k}')">${t} <span class="small muted">${n}</span></button>`).join('')}</div>
      <span class="r row" style="gap:8px">${XP.role === 'Yönetici' ? `<select class="inp" style="height:34px;width:170px" onchange="XP.tkOwner(this.value)"><option value="all">Tüm ekip</option>${S.users.filter(u => u.role !== 'Pasif').map(u => `<option value="${u.id}" ${tkOwner === u.id ? 'selected' : ''}>${u.name}</option>`).join('')}</select>` : ''}<button class="btn gold sm" onclick="XP.taskModal()">＋ Görev ekle</button></span></div>
      <div class="bd tks">${list.map(t => taskRow(t)).join('') || `<div class="muted small" style="padding:26px;text-align:center">Bu listede görev yok 🎉</div>`}</div></div>
    <div class="note" style="margin-top:14px">⏰ Görevler lead kartından, arama kaydından ya da buradan eklenir. Zamanı gelen görev sorumluya bildirim olarak düşer; geciken görevler kırmızı görünür ve yöneticinin panelinde listelenir.</div>`;
  };
  XP.tkTab = k => { tkTab = k; XP.refresh(); };
  XP.tkOwner = k => { tkOwner = k; XP.refresh(); };

  /* ---------- Panel: bugünkü görevlerim ---------- */
  const dash0 = V.dashboard;
  V.dashboard = (el, a) => {
    dash0(el, a);
    const M = myTasks().filter(t => isLate(t) || isToday(t)).sort((x, y) => new Date(x.due) - new Date(y.due));
    const box = document.createElement('div'); box.className = 'card';
    box.innerHTML = `<div class="hd"><h3>⏰ Bugünkü görevlerim</h3><span class="r row" style="gap:8px"><span class="small muted">${M.filter(isLate).length} geciken · ${M.filter(isToday).length} bugün</span><button class="btn sm" onclick="XP.go('tasks')">Tümü →</button></span></div><div class="bd tks">${M.slice(0, 6).map(t => taskRow(t)).join('') || '<div class="small muted">Bugün için görev yok.</div>'}</div>`;
    const slot = el.querySelector('#dashTasks'); if (slot) slot.replaceWith(box); else el.prepend(box);
  };

  /* ---------- Arama kaydı ---------- */
  XP.callModal = id => {
    const l = S.leads.find(x => x.id === id); if (!l) return;
    XP.modal(`<div class="mh"><h3>📞 Arama kaydı</h3><span class="sp"></span><button class="btn ghost" onclick="XP.closeModal()">✕</button></div><div class="mb">
      <div class="row" style="gap:10px;padding:12px;border:1px solid var(--line);border-radius:12px">${XP.av(l.name)}<div style="flex:1"><b>${e(l.name)}</b><div class="small muted">${e(l.phone)} · ${l.countryName}</div></div><a class="btn sm wa" href="tel:${e(l.phone.replace(/\s/g, ''))}">Telefonla ara</a></div>
      <div class="fld" style="margin-top:14px"><label>Sonuç</label><div class="seg" id="clRes">${['Ulaşıldı', 'Ulaşılamadı', 'Meşgul / sonra ara', 'Yanlış numara'].map((r, i) => `<button class="${i === 0 ? 'on' : ''}" onclick="this.parentNode.querySelectorAll('button').forEach(b=>b.classList.remove('on'));this.classList.add('on')">${r}</button>`).join('')}</div></div>
      <div class="grid g2" style="gap:12px;margin-top:10px"><div class="fld"><label>Süre (dk)</label><input class="inp" id="clDur" value="4" inputmode="numeric"></div><div class="fld"><label>Aşamayı güncelle</label><select class="inp" id="clStage"><option value="">Değiştirme</option>${S.stages.map(s => `<option value="${s.id}">${s.name}</option>`).join('')}</select></div></div>
      <div class="fld" style="margin-top:10px"><label>Görüşme notu</label><textarea class="inp" id="clNote" rows="3" style="height:auto;padding:10px" placeholder="Ne konuşuldu? Bütçe, tarih, itiraz…"></textarea></div>
      <label class="row small" style="gap:8px;margin-top:10px"><input type="checkbox" id="clTask" checked> Geri arama görevi oluştur:</label>
      <div class="grid g2" style="gap:12px;margin-top:6px"><input class="inp" type="date" id="clDate" value="${new Date(T0.getTime() + DAY + 12 * 36e5).toISOString().slice(0, 10)}"><input class="inp" type="time" id="clTime" value="11:00"></div></div>
      <div class="mf"><button class="btn" onclick="XP.closeModal()">Vazgeç</button><button class="btn pri" onclick="XP.saveCall('${l.id}')">Aramayı kaydet</button></div>`);
  };
  XP.saveCall = id => {
    const l = S.leads.find(x => x.id === id), res = ($('clRes').querySelector('.on') || {}).textContent || 'Ulaşıldı';
    const note = $('clNote').value.trim(), dur = +$('clDur').value || 0, st = $('clStage').value, now = new Date().toISOString();
    l.calls = l.calls || []; l.calls.unshift({ at: now, by: XP.user.id, res, dur, note });
    l.notes.unshift({ by: XP.user.id, at: now, text: `📞 Arama · ${res}${dur ? ' · ' + dur + ' dk' : ''}${note ? ' — ' + note : ''}` });
    l.lastContact = now; if (l.firstResponseMin == null && res === 'Ulaşıldı') l.firstResponseMin = Math.max(1, Math.round((Date.now() - new Date(l.created)) / 60000));
    if ($('clTask').checked) { const [y, m, d] = $('clDate').value.split('-').map(Number), [h, mi] = $('clTime').value.split(':').map(Number); S.tasks.push({ id: 'T' + (Date.now() % 1e7), lead: l.id, title: res === 'Ulaşıldı' ? 'Takip araması' : 'Tekrar ara (' + res.toLowerCase() + ')', type: 'call', due: new Date(y, m - 1, d, h, mi).toISOString(), owner: l.owner, done: false, created: now }); }
    XP.save(); XP.closeModal();
    if (st && st !== l.stage) XP.moveStage(l.id, st);
    XP.toast('Arama kaydedildi', `${e(l.name)} · ${res}${$('clTask') ? '' : ''}`, '📞', '#2FA36B'); rerender();
  };

  /* ---------- Lead düzenle / sil ---------- */
  XP.editLead = id => {
    const l = S.leads.find(x => x.id === id); if (!l) return;
    XP.modal(`<div class="mh"><h3>✎ Lead bilgilerini düzenle</h3><span class="sp"></span><button class="btn ghost" onclick="XP.closeModal()">✕</button></div><div class="mb"><div class="grid g2" style="gap:12px">
      <div class="fld"><label>Ad Soyad</label><input class="inp" id="edName" value="${e(l.name)}"></div>
      <div class="fld"><label>Telefon</label><input class="inp" id="edPhone" value="${e(l.phone)}"></div>
      <div class="fld"><label>E-posta</label><input class="inp" id="edMail" value="${e(l.email || '')}"></div>
      <div class="fld"><label>Ülke</label><select class="inp" id="edCountry">${S.countries.map(c => `<option value="${c.c}" ${c.c === l.country ? 'selected' : ''}>${c.n}</option>`).join('')}</select></div>
      <div class="fld"><label>Kaynak</label><select class="inp" id="edSrc">${S.sources.map(s => `<option value="${s.id}" ${s.id === l.source ? 'selected' : ''}>${s.name}</option>`).join('')}</select></div>
      <div class="fld"><label>İşlem</label><select class="inp" id="edPkg">${S.packages.map(p => `<option value="${p.id}" ${p.id === l.pkg ? 'selected' : ''}>${p.name}</option>`).join('')}</select></div>
      <div class="fld"><label>Tahmini greft</label><input class="inp" id="edGraft" value="${l.grafts}" inputmode="numeric"></div>
      <div class="fld"><label>Tahmini değer (${l.cur})</label><input class="inp" id="edVal" value="${l.value}" inputmode="numeric"></div>
      <div class="fld"><label>Satışçı</label><select class="inp" id="edOwner">${S.users.filter(u => u.role === 'Satış Temsilcisi' || u.id === l.owner).map(u => `<option value="${u.id}" ${u.id === l.owner ? 'selected' : ''}>${u.name}</option>`).join('')}</select></div>
      <div class="fld"><label>Yaş</label><input class="inp" id="edAge" value="${l.age || ''}" inputmode="numeric"></div></div>
      <div class="fld" style="margin-top:12px"><label>Etiketler</label><div class="row wrap" style="gap:6px" id="edTags">${['Sıcak', 'VIP', 'Taksit', 'Kombine', 'Video görüşme', 'Referans', 'Excel'].map(t => `<button class="btn sm ${l.tags.includes(t) ? 'gold' : ''}" onclick="this.classList.toggle('gold')">${t}</button>`).join('')}</div></div>
      <div class="row" style="gap:16px;margin-top:12px"><label class="row small" style="gap:8px"><input type="checkbox" id="edKvkk" ${l.kvkk ? 'checked' : ''}> KVKK onayı</label><label class="row small" style="gap:8px"><input type="checkbox" id="edIys" ${l.iys ? 'checked' : ''}> İYS izni</label></div>
      <div id="edDel"></div></div>
      <div class="mf"><button class="btn" style="color:#E5484D" onclick="XP.delLead('${l.id}')">🗑 Sil</button><span class="sp"></span><button class="btn" onclick="XP.closeModal()">Vazgeç</button><button class="btn pri" onclick="XP.saveEdit('${l.id}')">Kaydet</button></div>`);
  };
  XP.saveEdit = id => {
    const l = S.leads.find(x => x.id === id), g = k => $(k).value.trim(), co = S.countries.find(c => c.c === g('edCountry'));
    const ch = []; const set = (k, v, lbl) => { if (String(l[k]) !== String(v)) { ch.push(lbl); l[k] = v; } };
    set('name', g('edName') || l.name, 'ad'); set('phone', g('edPhone') || l.phone, 'telefon'); set('email', g('edMail'), 'e-posta'); set('source', g('edSrc'), 'kaynak'); set('pkg', g('edPkg'), 'işlem');
    set('grafts', +g('edGraft').replace(/\D/g, '') || l.grafts, 'greft'); set('value', +g('edVal').replace(/\D/g, '') || l.value, 'değer'); set('owner', g('edOwner'), 'satışçı'); set('age', +g('edAge') || l.age, 'yaş');
    if (co && co.c !== l.country) { l.country = co.c; l.countryName = co.n; l.lang = co.lang; ch.push('ülke'); }
    l.tags = [...$('edTags').querySelectorAll('.gold')].map(b => b.textContent); l.kvkk = $('edKvkk').checked; l.iys = $('edIys').checked;
    if (ch.length) l.notes.unshift({ by: XP.user.id, at: new Date().toISOString(), text: '✎ Bilgiler güncellendi: ' + ch.join(', ') });
    XP.save(); XP.closeModal(); XP.toast('Kaydedildi', `${e(l.name)} · ${ch.length ? ch.join(', ') : 'etiket/izin'} güncellendi`, '✓', '#2FA36B'); rerender(); if (XP.view === 'leads') XP.refresh();
  };
  XP.delLead = (id, sure) => {
    const l = S.leads.find(x => x.id === id); if (!l) return;
    if (!sure) { $('edDel').innerHTML = `<div class="note" style="margin-top:12px;border-color:#E5484D"><b>${e(l.name)}</b> kalıcı olarak silinsin mi? <button class="btn sm" style="margin-left:8px;color:#fff;background:#E5484D;border-color:#E5484D" onclick="XP.delLead('${id}',1)">Evet, sil</button></div>`; return; }
    S.leads.splice(S.leads.indexOf(l), 1); S.tasks = S.tasks.filter(t => t.lead !== id); XP.save(); XP.closeAll(); XP.toast('Lead silindi', e(l.name), '🗑', '#E5484D'); XP.refresh();
  };

  /* ---------- Kayıp nedeni ---------- */
  const move0 = XP.moveStage;
  XP.moveStage = (id, st, reason) => {
    const l = S.leads.find(x => x.id === id); if (!l) return;
    if (st === 'lost' && !reason && l.stage !== 'lost') return XP.lostModal(id);
    move0(id, st);
    if (st === 'lost' && reason) { l.lostReason = reason; l.notes[0] && (l.notes[0].text += ' · Neden: ' + reason); XP.save(); }
    if (XP._openLeadId === id && $('drawer').classList.contains('on')) XP.openLead(id, XP._openTab);
  };
  XP.lostModal = id => {
    const l = S.leads.find(x => x.id === id);
    XP.modal(`<div class="mh"><h3>Kaybedildi olarak işaretle</h3><span class="sp"></span><button class="btn ghost" onclick="XP.closeModal();XP.refresh()">✕</button></div><div class="mb">
      <div class="small muted" style="margin-bottom:10px">${e(l.name)} neden kaybedildi? Nedenler raporlara işlenir.</div>
      <div class="lr">${S.lostReasons.map((r, i) => `<label class="row small"><input type="radio" name="lr" value="${e(r)}" ${i === 0 ? 'checked' : ''}> ${e(r)}</label>`).join('')}</div>
      <label class="row small" style="gap:8px;margin-top:12px"><input type="checkbox" id="lrTask" checked> 3 ay sonra tekrar ulaşma görevi oluştur</label></div>
      <div class="mf"><button class="btn" onclick="XP.closeModal();XP.refresh()">Vazgeç</button><button class="btn pri" style="background:#E5484D;border-color:#E5484D" onclick="XP.saveLost('${id}')">Kaybedildi</button></div>`);
  };
  XP.saveLost = id => {
    const r = (document.querySelector('input[name=lr]:checked') || {}).value || S.lostReasons[0], l = S.leads.find(x => x.id === id);
    if ($('lrTask').checked) S.tasks.push({ id: 'T' + (Date.now() % 1e7), lead: id, title: 'Tekrar ulaş (kaybedilen lead)', type: 'call', due: new Date(T0.getTime() + 90 * DAY + 11 * 36e5).toISOString(), owner: l.owner, done: false, created: new Date().toISOString() });
    XP.closeModal(); XP.moveStage(id, 'lost', r); XP.refresh();
  };

  /* ---------- Toplu işlemler (liste görünümü) ---------- */
  XP.sel = new Set();
  XP.selTog = (id, on) => { on ? XP.sel.add(id) : XP.sel.delete(id); XP.bulkBar(); };
  XP.selAll = (on, ids) => { ids.split(',').forEach(id => on ? XP.sel.add(id) : XP.sel.delete(id)); document.querySelectorAll('#leadBody .rowck').forEach(c => c.checked = on); XP.bulkBar(); };
  XP.bulkBar = () => {
    const b = $('bulkBar'); if (!b) return; const n = XP.sel.size; b.style.display = n ? 'flex' : 'none';
    b.innerHTML = `<b>${n} lead seçildi</b>
      <select class="inp" onchange="XP.bulk('owner',this.value)"><option value="">Satışçıya ata…</option>${S.users.filter(u => u.role === 'Satış Temsilcisi').map(u => `<option value="${u.id}">${u.name}</option>`).join('')}</select>
      <select class="inp" onchange="XP.bulk('stage',this.value)"><option value="">Aşama değiştir…</option>${S.stages.filter(s => s.id !== 'lost').map(s => `<option value="${s.id}">${s.name}</option>`).join('')}</select>
      <select class="inp" onchange="XP.bulk('tag',this.value)"><option value="">Etiket ekle…</option>${['Sıcak', 'VIP', 'Taksit', 'Kampanya'].map(t => `<option>${t}</option>`).join('')}</select>
      <select class="inp" onchange="XP.bulk('wa',this.value)"><option value="">WhatsApp şablonu gönder…</option>${S.templates.filter(t => t.ch === 'WhatsApp').map(t => `<option value="${t.id}">${e(t.name)}</option>`).join('')}</select>
      <button class="btn sm" onclick="XP.bulk('task')">⏰ Görev</button><button class="btn sm" onclick="XP.bulk('export')">⇩ Excel</button>
      <span class="sp"></span><button class="btn sm ghost" onclick="XP.sel.clear();XP.refresh()">Seçimi kaldır</button>`;
  };
  XP.bulk = (k, v) => {
    const L = S.leads.filter(l => XP.sel.has(l.id)), n = L.length, now = new Date().toISOString(); if (!n || (k !== 'task' && k !== 'export' && !v)) return;
    if (k === 'owner') { L.forEach(l => { l.owner = v; l.notes.unshift({ by: XP.user.id, at: now, text: 'Toplu atama → ' + XP.userById(v).name }); }); XP.toast('Toplu atama', `${n} lead → ${XP.userById(v).name}`, '👤'); }
    if (k === 'stage') { L.forEach(l => { l.notes.unshift({ by: XP.user.id, at: now, text: `Aşama: ${XP.stage(l.stage).name} → ${XP.stage(v).name} (toplu)` }); l.stage = v; l.fresh = false; }); XP.toast('Aşama güncellendi', `${n} lead → ${XP.stage(v).name}`, '✓'); }
    if (k === 'tag') { L.forEach(l => { if (!l.tags.includes(v)) l.tags.push(v); }); XP.toast('Etiket eklendi', `${n} lead · ${e(v)}`, '🏷'); }
    if (k === 'wa') { const t = S.templates.find(x => x.id === v); L.forEach(l => l.notes.unshift({ by: XP.user.id, at: now, text: '💬 WhatsApp şablonu gönderildi: ' + t.name })); XP.toast('Toplu WhatsApp', `"${e(t.name)}" ${n} kişiye kuyruğa alındı · İYS izni olmayanlar atlandı (${L.filter(l => !l.iys).length})`, '💬', '#25D366'); }
    if (k === 'task') { L.forEach(l => S.tasks.push({ id: 'T' + Math.floor(Math.random() * 1e7), lead: l.id, title: 'Takip araması', type: 'call', due: new Date(T0.getTime() + DAY + 11 * 36e5).toISOString(), owner: l.owner, done: false, created: now })); XP.toast('Görev oluşturuldu', `${n} lead için yarın 11:00 takip araması`, '⏰'); }
    if (k === 'export') { const keep = XP.myLeads; XP.myLeads = () => L; XP.exportLeads(); XP.myLeads = keep; return; }
    XP.sel.clear(); XP.save(); XP.refresh();
  };

  const leads0 = V.leads; V.leads = (el, a) => { leads0(el, a); XP.bulkBar(); };

  /* ---------- Ayarlar ---------- */
  let stTab = 'stages';
  const COLORS = ['#6C8CFF', '#55B4E8', '#9C7BFF', '#F0A35E', '#D8C15A', '#0E7C86', '#7BC47F', '#E06C6C', '#E0789A', '#4FB3A9'];
  V.settings = el => {
    const tabs = [['stages', 'Satış hunisi aşamaları'], ['templates', 'Mesaj şablonları'], ['prices', 'Fiyat listesi'], ['lost', 'Kayıp nedenleri'], ['general', 'Genel']];
    let body = '';
    if (stTab === 'stages') body = `<div class="small muted" style="margin-bottom:12px">Huni aşamalarının adını, rengini ve sırasını değiştirin; yeni aşama ekleyin. Kanban hemen güncellenir.</div>
      ${S.stages.map((s, i) => `<div class="srow"><span class="dot" style="background:${s.color}"></span><input class="inp" value="${e(s.name)}" onchange="XP.stSet(${i},'name',this.value)"><div class="row" style="gap:4px">${COLORS.map(c => `<button class="cdot ${c === s.color ? 'on' : ''}" style="background:${c}" onclick="XP.stSet(${i},'color','${c}')"></button>`).join('')}</div><span class="small muted" style="width:60px;text-align:right">${S.leads.filter(l => l.stage === s.id).length} lead</span><button class="btn sm ghost" ${i === 0 ? 'disabled' : ''} onclick="XP.stMove(${i},-1)">↑</button><button class="btn sm ghost" ${i === S.stages.length - 1 ? 'disabled' : ''} onclick="XP.stMove(${i},1)">↓</button>${['new', 'lost', 'done'].includes(s.id) || S.leads.some(l => l.stage === s.id) ? '<span style="width:34px"></span>' : `<button class="btn sm ghost" title="Sil" onclick="XP.stDel(${i})">✕</button>`}</div>`).join('')}
      <div class="row" style="gap:8px;margin-top:14px"><input class="inp" id="stNew" placeholder="Yeni aşama adı (ör. Vize / Uçuş bekleniyor)" style="max-width:360px"><button class="btn pri" onclick="XP.stAdd()">＋ Aşama ekle</button></div>`;
    if (stTab === 'templates') body = `<div class="small muted" style="margin-bottom:12px">{ad}, {tarih}, {saat} alanları otomatik doldurulur. Şablonlar lead kartında, toplu gönderimde ve otomasyonlarda kullanılır.</div>
      ${S.templates.map((t, i) => `<div class="tpl"><div class="row" style="gap:8px"><span class="chip ${t.ch === 'WhatsApp' ? 'g' : ''}">${t.ch}</span><input class="inp" style="height:34px;max-width:260px" value="${e(t.name)}" onchange="XP.tpSet(${i},'name',this.value)"><span class="sp"></span><button class="btn sm ghost" onclick="XP.tpDel(${i})">✕</button></div><textarea class="inp" rows="2" style="height:auto;padding:10px;margin-top:8px" onchange="XP.tpSet(${i},'text',this.value)">${e(t.text)}</textarea></div>`).join('')}
      <button class="btn pri" style="margin-top:12px" onclick="XP.tpAdd()">＋ Yeni şablon</button>`;
    if (stTab === 'prices') body = `<div class="small muted" style="margin-bottom:12px">Teklif oluşturucu ve yeni lead tahmini değeri bu listeden hesaplanır.</div><div style="overflow:auto"><table class="tb"><thead><tr><th>İşlem</th>${['TRY', 'EUR', 'USD', 'GBP'].map(c => `<th class="num">${c}</th>`).join('')}</tr></thead><tbody>
      ${S.packages.map((p, i) => `<tr><td><input class="inp" style="height:34px" value="${e(p.name)}" onchange="XP.prSet(${i},'name',this.value)"></td>${['TRY', 'EUR', 'USD', 'GBP'].map(c => `<td class="num"><input class="inp" style="height:34px;width:110px;text-align:right" value="${p.base[c]}" inputmode="numeric" onchange="XP.prSet(${i},'${c}',this.value)"></td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
    if (stTab === 'lost') body = `<div class="small muted" style="margin-bottom:12px">Lead "Kaybedildi" yapılırken bu listeden neden seçilir.</div>${S.lostReasons.map((r, i) => `<div class="srow"><input class="inp" value="${e(r)}" onchange="XP.lrSet(${i},this.value)"><button class="btn sm ghost" onclick="XP.lrDel(${i})">✕</button></div>`).join('')}<div class="row" style="gap:8px;margin-top:12px"><input class="inp" id="lrNew" placeholder="Yeni neden" style="max-width:360px"><button class="btn pri" onclick="XP.lrAdd()">＋ Ekle</button></div>`;
    if (stTab === 'general') { const G = S.settings; body = `<div class="grid g2" style="gap:14px;max-width:760px">
      <div class="fld"><label>Klinik adı</label><input class="inp" value="${e(G.clinic)}" onchange="XP.gSet('clinic',this.value)"></div>
      <div class="fld"><label>İlk dönüş hedefi (dk)</label><input class="inp" value="${G.sla}" inputmode="numeric" onchange="XP.gSet('sla',+this.value||15)"></div>
      <div class="fld"><label>Çalışma saatleri</label><input class="inp" value="${e(G.hours)}" onchange="XP.gSet('hours',this.value)"></div>
      <div class="fld"><label>Çalışma günleri</label><input class="inp" value="${e(G.days)}" onchange="XP.gSet('days',this.value)"></div></div>
      ${[['autoWelcome', 'Yeni lead gelince otomatik WhatsApp karşılaması gönder'], ['autoAssign', 'Yeni lead\'i dile göre satışçıya otomatik ata'], ['remind', 'Geciken görevleri yöneticiye bildir']].map(([k, t]) => `<label class="row small" style="gap:10px;margin-top:12px"><input type="checkbox" ${G[k] ? 'checked' : ''} onchange="XP.gSet('${k}',this.checked)"> ${t}</label>`).join('')}
      <div class="fld" style="margin-top:22px"><label>Görünüm</label><div class="skins">${[['beyaz', 'Beyaz', '#fff'], ['lacivert', 'Lacivert', 'linear-gradient(#0A2347,#021130)'], ['okyanus', 'Okyanus', 'linear-gradient(#064456,#021130)']].map(([k, t, c]) => `<button class="${(document.documentElement.dataset.skin || 'beyaz') === k ? 'on' : ''}" onclick="XP.skin('${k}')"><i><b style="background:${c};border-right:1px solid #E6EAF0"></b><s></s></i>${t}</button>`).join('')}</div></div>
      <div class="row" style="gap:8px;margin-top:20px"><button class="btn" onclick="XP.exportLeads()">⇩ Tüm lead'leri yedekle (Excel)</button><button class="btn" onclick="XP.exportPatients()">⇩ Hastaları yedekle (Excel)</button></div>`; }
    el.innerHTML = `<div class="card"><div class="hd"><div class="tabs" style="margin:0;border:0">${tabs.map(([k, t]) => `<button class="${stTab === k ? 'on' : ''}" onclick="XP.stTab('${k}')">${t}</button>`).join('')}</div></div><div class="bd">${body}</div></div>`;
  };
  const ok = t => { XP.save(); XP.toast('Ayar kaydedildi', t, '⚙'); XP.refresh(); };
  XP.stTab = k => { stTab = k; XP.refresh(); };
  XP.stSet = (i, k, v) => { if (k === 'name' && !v.trim()) return XP.refresh(); S.stages[i][k] = k === 'name' ? v.trim() : v; ok(k === 'name' ? 'Aşama adı güncellendi' : 'Aşama rengi güncellendi'); };
  XP.stMove = (i, d) => { const a = S.stages; [a[i], a[i + d]] = [a[i + d], a[i]]; ok('Aşama sırası güncellendi'); };
  XP.stAdd = () => { const v = $('stNew').value.trim(); if (!v) return; const at = S.stages.findIndex(s => s.id === 'done'); S.stages.splice(at < 0 ? S.stages.length : at, 0, { id: 's' + Date.now(), name: v, color: COLORS[S.stages.length % COLORS.length] }); ok('"' + e(v) + '" aşaması eklendi'); };
  XP.stDel = i => { const s = S.stages.splice(i, 1)[0]; ok('"' + e(s.name) + '" silindi'); };
  XP.tpSet = (i, k, v) => { S.templates[i][k] = v; XP.save(); XP.toast('Şablon kaydedildi', e(S.templates[i].name), '⚙'); };
  XP.tpDel = i => { const t = S.templates.splice(i, 1)[0]; ok('"' + e(t.name) + '" silindi'); };
  XP.tpAdd = () => { S.templates.push({ id: 'tp' + Date.now(), ch: 'WhatsApp', name: 'Yeni şablon', text: 'Merhaba {ad}, ' }); ok('Yeni şablon eklendi'); };
  XP.prSet = (i, k, v) => { if (k === 'name') S.packages[i].name = v; else S.packages[i].base[k] = +String(v).replace(/\D/g, '') || S.packages[i].base[k]; XP.save(); XP.toast('Fiyat güncellendi', S.packages[i].name + (k === 'name' ? '' : ' · ' + k), '⚙'); };
  XP.lrSet = (i, v) => { S.lostReasons[i] = v; XP.save(); };
  XP.lrDel = i => { S.lostReasons.splice(i, 1); ok('Neden silindi'); };
  XP.lrAdd = () => { const v = $('lrNew').value.trim(); if (!v) return; S.lostReasons.push(v); ok('Neden eklendi'); };
  XP.skin = k => { document.documentElement.dataset.skin = k; localStorage.setItem(XP.skinKey, k); XP.refresh(); };
  XP.gSet = (k, v) => { S.settings[k] = v; XP.save(); XP.toast('Ayar kaydedildi', '', '⚙'); };

  /* ---------- Lead kartı: düğmeler + görevler ---------- */
  const open0 = XP.openLead;
  XP.openLead = (id, tab = 'ozet') => {
    open0(id, tab);
    const l = S.leads.find(x => x.id === id) || S.leads.find(x => x.id === (S.patients.find(p => p.id === id) || {}).leadId); if (!l) return;
    XP._openLeadId = l.id; XP._openTab = tab;
    const bar = document.querySelector('#drawer .dh .row.wrap[style*="margin-top:16px"]');
    if (bar) {
      const call = [...bar.querySelectorAll('button')].find(b => b.textContent.includes('Ara')); if (call) call.setAttribute('onclick', `XP.callModal('${l.id}')`);
      const sp = bar.querySelector('.sp'); const mk = (t, f) => { const b = document.createElement('button'); b.className = 'btn sm'; b.style.cssText = 'background:rgba(255,255,255,.1);color:#fff;border-color:rgba(255,255,255,.2)'; b.textContent = t; b.setAttribute('onclick', f); return b; };
      bar.insertBefore(mk('⏰ Görev', `XP.taskModal('${l.id}')`), sp); bar.insertBefore(mk('✎ Düzenle', `XP.editLead('${l.id}')`), sp);
    }
    if (tab === 'ozet') {
      const T = $('ltab'); if (!T) return; const LT = S.tasks.filter(t => t.lead === l.id).sort((a, b) => a.done - b.done || new Date(a.due) - new Date(b.due));
      const box = document.createElement('div'); box.className = 'card'; box.style.marginTop = '16px';
      box.innerHTML = `<div class="hd"><h3>⏰ Görevler</h3><span class="r"><button class="btn sm" onclick="XP.taskModal('${l.id}')">＋ Görev</button></span></div><div class="bd tks">${LT.map(t => taskRow(t, false)).join('') || '<div class="small muted">Bu lead için görev yok. Takip unutulmasın diye bir görev ekleyin.</div>'}</div>`;
      const cards = T.querySelectorAll(':scope > .card'); (cards[0] || T.firstChild) ? T.insertBefore(box, cards[0] || null) : T.appendChild(box);
      if (l.calls && l.calls.length) { const c = document.createElement('div'); c.className = 'card'; c.style.marginTop = '16px'; c.innerHTML = `<div class="hd"><h3>📞 Arama geçmişi</h3><span class="r small muted">${l.calls.length} arama</span></div><div class="bd" style="padding:4px 0"><table class="tb"><tbody>${l.calls.map(x => `<tr><td class="small">${XP.dt(x.at)}</td><td><span class="chip ${x.res === 'Ulaşıldı' ? 'g' : 'o'}">${e(x.res)}</span></td><td class="small">${x.dur ? x.dur + ' dk' : ''}</td><td class="small">${e(x.note || '')}</td><td class="small muted">${XP.userById(x.by).name}</td></tr>`).join('')}</tbody></table></div>`; box.after(c); }
    }
  };

  /* ---------- açılışta hatırlatma ---------- */
  const boot0 = XP.boot;
  XP.boot = (...a) => { boot0(...a); setTimeout(() => { if (!XP.user) return; const late = myTasks().filter(isLate).length, td = myTasks().filter(isToday).length; if (late || td) XP.toast('Görev hatırlatması', `${late ? late + ' geciken, ' : ''}${td} bugünkü görevin var.`, '⏰', late ? '#E5484D' : 'var(--gold)', `<button class="btn sm gold" onclick="XP.go('tasks')">Görevlere git</button>`); }, 2600); };
  XP.boot();
})();
