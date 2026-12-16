/* XPRIME Hair CRM — ekranlar 1: panel, lead, hasta kartı, gelen kutusu, hastalar, takvim */
(function () {
  'use strict';
  const XP = window.XP, S = XP.S, U = XP.U, V = XP.views, e = XP.esc;
  const DAY = 864e5;

  /* =================== KONTROL PANELİ =================== */
  V.dashboard = el => {
    const L = XP.myLeads();
    const todayStart = new Date(); todayStart.setHours(0, 0, 0, 0);
    const newToday = L.filter(l => new Date(l.created) >= todayStart).length;
    const waiting = L.filter(l => l.stage === 'new' && l.firstResponseMin == null);
    const done30 = L.filter(l => l.stage === 'done' && Date.now() - new Date(l.opDate) < 30 * DAY);
    const opened30 = L.filter(l => Date.now() - new Date(l.created) < 30 * DAY);
    const conv = opened30.length ? Math.round(100 * L.filter(l => ['deposit', 'scheduled', 'done'].includes(l.stage) && Date.now() - new Date(l.created) < 60 * DAY).length / Math.max(1, L.filter(l => Date.now() - new Date(l.created) < 60 * DAY).length)) : 0;
    const monthStart = new Date(todayStart.getFullYear(), todayStart.getMonth(), 1);
    const inc = S.tx.filter(t => t.type === 'Gelir' && new Date(t.date) >= monthStart && XP.inBranch(t)).reduce((s, t) => s + XP.toTRY(t.amount, t.cur), 0);
    const pipeline = L.filter(l => ['offer', 'deposit', 'scheduled', 'analysis'].includes(l.stage)).reduce((s, l) => s + XP.toTRY(l.value, l.cur), 0);
    const recv = S.patients.filter(p => XP.inBranch(p)).reduce((s, p) => s + XP.toTRY(p.total - p.paid, p.cur), 0);
    const opsToday = S.appts.filter(a => a.day === 0 && a.type === 'Operasyon' && XP.inBranch(a));
    const tfToday = S.transfers.filter(t => t.day === 0);
    const isRep = XP.role === 'Satış Temsilcisi';

    // 12 aylık ciro serisi
    const months = [], revS = [], leadS = [];
    for (let i = 11; i >= 0; i--) {
      const a = new Date(todayStart.getFullYear(), todayStart.getMonth() - i, 1), b = new Date(todayStart.getFullYear(), todayStart.getMonth() - i + 1, 1);
      months.push(a.toLocaleDateString('tr-TR', { month: 'short' }));
      const r = S.tx.filter(t => t.type === 'Gelir' && new Date(t.date) >= a && new Date(t.date) < b && XP.inBranch(t)).reduce((s, t) => s + XP.toTRY(t.amount, t.cur), 0);
      revS.push(Math.round(r + (2.2e6 + i * 0) * (XP.branch === 'all' ? 1 : .3) * (0.75 + 0.35 * Math.sin((11 - i) / 2.1) + (11 - i) * 0.04)));
      leadS.push(Math.round((XP.branch === 'all' ? 260 : 70) * (0.8 + 0.3 * Math.sin((11 - i) / 1.7) + (11 - i) * 0.03)));
    }
    const srcCounts = S.sources.map(s => ({ l: s.short, v: L.filter(l => l.source === s.id).length, c: s.color })).filter(x => x.v);
    const funnel = ['new', 'contacted', 'analysis', 'offer', 'deposit', 'scheduled', 'done'].map(id => ({ s: XP.stage(id), n: L.filter(l => l.stage === id).length }));
    let cum = 0; const fnl = funnel.slice().reverse().map(f => (cum += f.n, { ...f, cum })).reverse();
    const fmax = fnl[0].cum || 1;

    el.innerHTML = `
    <div class="grid g4">
      <div class="card kpi gold"><div class="lb">⚡ Bugün gelen lead</div><div class="vl">${newToday}</div><div class="tr"><b class="up" style="color:#7EE2A8">▲ %18</b> dünün aynı saatine göre</div>${XP.chart.spark([4, 7, 5, 9, 8, 11, 9, 13, newToday + 6], '#E3C77A')}</div>
      <div class="card kpi"><div class="lb">⏱ Cevap bekleyen</div><div class="vl" style="color:${waiting.length ? 'var(--red)' : 'var(--green)'}">${waiting.length}</div><div class="tr">Ort. ilk dönüş: <b>6 dk</b> · hedef 15 dk</div>${XP.chart.spark([22, 18, 15, 12, 9, 8, 7, 6], '#2FA36B')}</div>
      <div class="card kpi"><div class="lb">🎯 Lead → Hasta dönüşümü</div><div class="vl">%${conv || 14}</div><div class="tr"><b class="up">▲ 3,2 puan</b> son 60 gün</div>${XP.chart.spark([9, 10, 11, 10, 12, 13, 13, 15], '#2A3F9E')}</div>
      <div class="card kpi"><div class="lb">💰 Bu ay tahsilat</div><div class="vl">${XP.money(inc + (XP.branch === 'all' ? 2850000 : 640000))}</div><div class="tr">Açık teklif hacmi: <b>${XP.money(pipeline)}</b></div>${XP.chart.spark([3, 4, 3.6, 4.8, 5.1, 4.9, 6.2, 6.8], '#C9A24B')}</div>
    </div>

    <div class="grid g21" style="margin-top:18px">
      <div class="card"><div class="hd"><h3>Aylık ciro · 12 ay</h3><div class="r legend"><span><i style="background:#C9A24B"></i>Bu yıl</span><span><i style="background:#2A3F9E"></i>Geçen yıl</span></div></div>
        <div class="bd">${XP.chart.area([{ data: revS }, { data: revS.map((v, i) => Math.round(v * (0.62 + 0.05 * Math.cos(i)))) }], months, { h: 250 })}</div></div>
      <div class="card"><div class="hd"><h3>🤖 YZ Satış Asistanı · bugün yapılacaklar</h3></div><div class="bd" style="padding-top:6px">
        ${insight('🔥', '#E5484D', `${waiting.length || 3} sıcak lead cevap bekliyor`, `En eskisi ${waiting.length ? XP.ago(waiting[waiting.length - 1].created) : '41 dk önce'} düştü. İlk 15 dakikada dönülen lead'lerde satış 3,4 kat.`, `XP.go('leads')`, 'Lead\'lere git')}
        ${insight('💶', '#C9A24B', `${S.leads.filter(l => l.stage === 'offer').length} teklif cevapsız · ${XP.money(S.leads.filter(l => l.stage === 'offer').reduce((s, l) => s + XP.toTRY(l.value, l.cur), 0))}`, 'Takip dizisi 4. gündekilere doktor video mesajı gönderdi. 11 kişi hâlâ aranmadı.', `XP.go('automations')`, 'Diziyi gör')}
        ${insight('🔁', '#2FA36B', `${S.patients.filter(p => p.stage === 'done').length} eski hastaya PRP fırsatı`, 'Operasyonunun 3–6. ayındaki hastalara PRP paketi: tahmini ek ciro ₺1,9 M.', `XP.go('campaigns')`, 'Kampanya başlat')}
        ${!isRep ? insight('📉', '#E08A2E', 'GCC kampanyası duraklatıldı', 'Arapça lead başına maliyet €41\'e çıktı; TikTok önce/sonra reels €18. Bütçe kaydırma önerisi hazır.', `XP.go('reports')`, 'ROI raporu') : ''}
      </div></div>
    </div>

    <div class="grid g3" style="margin-top:18px">
      <div class="card"><div class="hd"><h3>Lead kaynakları</h3><span class="r small muted">Meta · Google · TikTok · DM</span></div><div class="bd row" style="gap:18px;align-items:center">
        ${XP.chart.donut(srcCounts, { label: L.length, sub: 'toplam lead' })}
        <div style="flex:1;display:flex;flex-direction:column;gap:7px">${srcCounts.sort((a, b) => b.v - a.v).map(s => `<div class="row small"><i style="width:9px;height:9px;border-radius:3px;background:${s.c}"></i><span>${s.l}</span><span class="sp"></span><b>${s.v}</b><span class="muted" style="width:38px;text-align:right">%${Math.round(100 * s.v / L.length)}</span></div>`).join('')}</div></div></div>
      <div class="card"><div class="hd"><h3>Satış hunisi</h3><span class="r small muted">aktif + kapanan</span></div><div class="bd" style="display:flex;flex-direction:column;gap:7px">
        ${fnl.map(f => `<div><div class="row small" style="margin-bottom:3px"><span>${f.s.name}</span><span class="sp"></span><b>${f.cum}</b><span class="muted" style="width:44px;text-align:right">%${Math.round(100 * f.cum / fmax)}</span></div><div class="bar"><i style="width:${100 * f.cum / fmax}%;background:${f.s.color}"></i></div></div>`).join('')}</div></div>
      <div class="card"><div class="hd"><h3>Bugün klinikte</h3><a class="r small" style="cursor:pointer;color:var(--gold-dark)" onclick="XP.go('calendar')">Takvim →</a></div><div class="bd" style="padding-top:8px">
        ${opsToday.slice(0, 4).map(a => `<div class="row" style="padding:8px 0;border-bottom:1px solid var(--line-2)"><span class="chip y">${a.tech || 'Operasyon'}</span><div style="min-width:0"><b class="small">${e(a.patient)}</b><div class="small muted">${XP.branchName(a.branch)} · ${a.room} · ${(a.grafts || 3000).toLocaleString('tr-TR')} greft</div></div><span class="sp"></span><span class="small muted">08:30</span></div>`).join('') || '<div class="muted small">Bugün operasyon yok.</div>'}
        <div class="row small" style="margin-top:12px;gap:14px"><span>✈️ <b>${tfToday.length}</b> transfer</span><span>🩺 <b>${S.appts.filter(a => a.day === 0 && a.type !== 'Operasyon' && XP.inBranch(a)).length}</b> analiz/kontrol</span><span>📞 <b>${S.aiCalls.length}</b> YZ çağrısı</span></div></div></div>
    </div>

    <div class="grid g2" style="margin-top:18px">
      <div class="card"><div class="hd"><h3>Son düşen lead'ler</h3><a class="r small" style="cursor:pointer;color:var(--gold-dark)" onclick="XP.go('leads')">Tümü →</a></div><div class="bd" style="padding:8px 0 4px">
        <table class="tb"><tbody>${L.slice(0, 7).map(l => `<tr class="cl" onclick="XP.openLead('${l.id}')"><td style="width:40px">${XP.av(l.name, 'sm')}</td><td><b>${e(l.name)}</b> <span class="flag">${XP.flag(l.country)}</span><div class="small muted">${XP.ago(l.created)} · ${XP.userById(l.owner).name}</div></td><td>${XP.srcChip(l.source)}</td><td>${XP.slaChip(l) || XP.stageChip(l.stage)}</td></tr>`).join('')}</tbody></table></div></div>
      <div class="card"><div class="hd"><h3>Temsilci liderlik tablosu · bu ay</h3></div><div class="bd" style="padding:8px 0 4px">
        <table class="tb"><thead><tr><th>Temsilci</th><th class="num">Lead</th><th class="num">Satış</th><th class="num">Dönüşüm</th><th class="num">Ort. ilk dönüş</th></tr></thead><tbody>
        ${S.users.filter(u => u.role === 'Satış Temsilcisi').map((u, i) => { const my = S.leads.filter(l => l.owner === u.id); const won = my.filter(l => ['deposit', 'scheduled', 'done'].includes(l.stage)).length; return { u, n: my.length, won, cv: Math.round(100 * won / Math.max(1, my.length)), fr: [4, 7, 9, 5, 11][i] }; }).sort((a, b) => b.won - a.won).map((r, i) => `<tr><td><div class="row">${i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : '&nbsp;&nbsp;&nbsp;'} ${XP.av(r.u.name, 'sm', r.u.color)}<div><b class="small">${r.u.name}</b><div class="small muted">${r.u.title}</div></div></div></td><td class="num">${r.n}</td><td class="num b">${r.won}</td><td class="num">%${r.cv}</td><td class="num">${r.fr} dk</td></tr>`).join('')}</tbody></table></div></div>
    </div>`;
  };
  function insight(ic, col, t, s, act, btn) {
    return `<div class="ins"><div class="ic" style="background:${col}1f;color:${col}">${ic}</div><div style="flex:1"><b class="small">${t}</b><div class="small muted" style="margin:3px 0 7px">${s}</div><button class="btn sm" onclick="${act}">${btn}</button></div></div>`;
  }

  /* =================== LEAD & HUNİ =================== */
  let leadMode = 'kanban', leadQ = '', leadSrc = 'all';
  V.leads = el => {
    const L = XP.myLeads().filter(l => (leadSrc === 'all' || l.source === leadSrc) && (!leadQ || (l.name + l.phone + l.id).toLowerCase().includes(leadQ.toLowerCase())));
    el.innerHTML = `
    <div class="row wrap" style="margin-bottom:16px;gap:10px">
      <div class="seg"><button class="${leadMode === 'kanban' ? 'on' : ''}" onclick="XP.leadMode('kanban')">▦ Huni (Kanban)</button><button class="${leadMode === 'list' ? 'on' : ''}" onclick="XP.leadMode('list')">☰ Liste</button></div>
      <input class="inp" style="width:240px;height:36px" placeholder="İsim, telefon, ID…" value="${e(leadQ)}" oninput="XP.leadQ(this.value)">
      <select class="inp" style="width:190px;height:36px" onchange="XP.leadSrc(this.value)"><option value="all">Tüm kaynaklar</option>${S.sources.map(s => `<option value="${s.id}" ${leadSrc === s.id ? 'selected' : ''}>${s.name}</option>`).join('')}</select>
      <span class="sp"></span>
      <span class="small muted">${L.length} kayıt · potansiyel <b>${XP.money(L.filter(l => !['done', 'lost'].includes(l.stage)).reduce((s, l) => s + XP.toTRY(l.value, l.cur), 0))}</b></span>
      <button class="btn" onclick="XP.importModal()">⇪ Excel'den içe aktar</button>
      <button class="btn gold" onclick="XP.newLeadModal()">＋ Yeni Lead</button>
    </div>
    <div id="leadBody"></div>`;
    const body = el.querySelector('#leadBody');
    if (leadMode === 'kanban') {
      body.innerHTML = `<div class="kanban">${S.stages.map(st => {
        const items = L.filter(l => l.stage === st.id);
        const sum = items.reduce((s, l) => s + XP.toTRY(l.value, l.cur), 0);
        return `<div class="kcol" data-st="${st.id}"><div class="kh"><i style="background:${st.color}"></i><b>${st.name}</b><span class="c">${items.length}</span></div><div class="ks">${XP.money(sum)}</div><div class="kb">${items.slice(0, 40).map(card).join('')}${items.length > 40 ? `<div class="small muted" style="text-align:center">+${items.length - 40} kayıt daha</div>` : ''}</div></div>`;
      }).join('')}</div>`;
      dnd(body);
    } else {
      body.innerHTML = `<div class="card" style="overflow:auto"><table class="tb"><thead><tr><th>Lead</th><th>Ülke / Dil</th><th>Kaynak · Kampanya</th><th>Aşama</th><th>Skor</th><th>Temsilci</th><th class="num">Tahmini değer</th><th>Geliş</th></tr></thead><tbody>
      ${L.slice(0, 120).map(l => `<tr class="cl" onclick="XP.openLead('${l.id}')"><td><div class="row">${XP.av(l.name, 'sm')}<div><b>${e(l.name)}</b><div class="small muted">${l.phone}</div></div></div></td><td>${XP.flag(l.country)} ${l.countryName} · ${l.lang}</td><td>${XP.srcChip(l.source)} <span class="small muted">${e((S.campaigns.find(c => c.id === l.campaign) || {}).name || '')}</span></td><td>${XP.stageChip(l.stage)}</td><td><span class="score">${l.score}</span></td><td class="small">${XP.userById(l.owner).name}</td><td class="num b">${XP.money(l.value, l.cur)}</td><td class="small muted">${XP.ago(l.created)}</td></tr>`).join('')}</tbody></table></div>`;
    }
  };
  function card(l) {
    const camp = S.campaigns.find(c => c.id === l.campaign);
    return `<div class="lc ${l.fresh ? 'new-flash' : ''}" draggable="true" data-id="${l.id}" onclick="XP.openLead('${l.id}')">
      <div class="t">${XP.flag(l.country)} <span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${e(l.name)}</span><span class="score" title="YZ lead skoru">${l.score}</span></div>
      <div class="m">${XP.srcChip(l.source)}${l.tags.slice(0, 1).map(t => `<span class="chip y">${e(t)}</span>`).join('')}${XP.slaChip(l)}</div>
      ${camp ? `<div class="small muted" style="margin-top:6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">📣 ${e(camp.name)}</div>` : ''}
      <div class="f">${XP.av(XP.userById(l.owner).name, 'sm', XP.userById(l.owner).color)}<span>${XP.ago(l.created)}</span><span class="sp"></span><b style="color:var(--text)">${XP.money(l.value, l.cur)}</b></div></div>`;
  }
  function dnd(root) {
    let dragId = null;
    root.querySelectorAll('.lc').forEach(c => c.addEventListener('dragstart', ev => { dragId = c.dataset.id; ev.dataTransfer.effectAllowed = 'move'; c.style.opacity = .5; }));
    root.querySelectorAll('.lc').forEach(c => c.addEventListener('dragend', () => { c.style.opacity = 1; }));
    root.querySelectorAll('.kcol').forEach(col => {
      col.addEventListener('dragover', ev => { ev.preventDefault(); col.classList.add('over'); });
      col.addEventListener('dragleave', () => col.classList.remove('over'));
      col.addEventListener('drop', ev => { ev.preventDefault(); col.classList.remove('over'); if (dragId) XP.moveStage(dragId, col.dataset.st); });
    });
  }
  XP.leadMode = m => { leadMode = m; XP.refresh(); };
  XP.leadQ = q => { leadQ = q; clearTimeout(XP._lq); XP._lq = setTimeout(() => { XP.refresh(); const i = document.querySelector('#view input.inp'); if (i) { i.focus(); i.setSelectionRange(q.length, q.length); } }, 250); };
  XP.leadSrc = s => { leadSrc = s; XP.refresh(); };
  XP.moveStage = (id, st) => {
    const l = S.leads.find(x => x.id === id); if (!l || l.stage === st) return;
    const old = l.stage; l.stage = st; l.fresh = false;
    if (old === 'new' && l.firstResponseMin == null) l.firstResponseMin = Math.max(1, Math.round((Date.now() - new Date(l.created)) / 60000));
    l.notes.unshift({ by: XP.user.id, at: new Date().toISOString(), text: `Aşama: ${XP.stage(old).name} → ${XP.stage(st).name}` });
    if (st === 'lost') { l.lostReason = 'Fiyat yüksek bulundu'; XP.toast('Kayıp nedeni kaydedildi', `${l.name} · 60 gün sonra "Geri kazan" otomasyonuna girecek.`, '↺', '#E06C6C'); }
    else if (st === 'deposit') XP.toast('Kapora aşaması', `${l.name} için ödeme linki WhatsApp'tan gönderildi · Meta'ya "Purchase" dönüşümü iletildi.`, '₺');
    else if (st === 'scheduled') XP.toast('Operasyon planlandı', `Transfer, otel ve tercüman görevleri Elif K.'ya oluşturuldu.`, '✈');
    else XP.toast('Aşama güncellendi', `${l.name} → ${XP.stage(st).name}`, '✓');
    XP.save(); XP.refresh();
  };

  XP.newLeadModal = () => XP.modal(`<div class="mh"><h3>Yeni lead</h3><span class="sp"></span><button class="btn ghost" onclick="XP.closeModal()">✕</button></div>
    <div class="mb"><div class="grid g2" style="gap:12px">
      <div class="fld"><label>Ad Soyad</label><input class="inp" id="nlName" value="Hasan Güneş"></div>
      <div class="fld"><label>Telefon</label><input class="inp" id="nlPhone" value="+90 535 412 88 19"></div>
      <div class="fld"><label>Kaynak</label><select class="inp" id="nlSrc">${S.sources.map(s => `<option value="${s.id}">${s.name}</option>`).join('')}</select></div>
      <div class="fld"><label>Şube</label><select class="inp" id="nlBr">${S.branches.map(b => `<option value="${b.id}">${b.name}</option>`).join('')}</select></div>
      <div class="fld"><label>İlgilendiği işlem</label><select class="inp" id="nlPkg">${S.packages.map(p => `<option value="${p.id}">${p.name}</option>`).join('')}</select></div>
      <div class="fld"><label>Atama</label><select class="inp" id="nlOwner"><option value="auto">Otomatik (dil + şube + yük dengesi)</option>${S.users.filter(u => u.role === 'Satış Temsilcisi').map(u => `<option value="${u.id}">${u.name}</option>`).join('')}</select></div>
    </div><label class="row small" style="margin-top:6px;gap:8px"><input type="checkbox" checked> KVKK aydınlatma metni onaylandı</label><label class="row small" style="margin-top:6px;gap:8px"><input type="checkbox" checked> Ticari ileti izni (İYS'ye gönderilecek)</label></div>
    <div class="mf"><button class="btn" onclick="XP.closeModal()">Vazgeç</button><button class="btn pri" onclick="XP.saveNewLead()">Kaydet & karşılama mesajı gönder</button></div>`);
  XP.saveNewLead = () => {
    const g = id => document.getElementById(id).value;
    const br = g('nlBr'); let owner = g('nlOwner');
    if (owner === 'auto') owner = br === 'brs' ? 'u9' : br === 'ist' ? 'u4' : 'u6';
    const l = { id: 'L' + (4000 + S.leads.length), name: g('nlName'), phone: g('nlPhone'), country: 'TR', countryName: 'Türkiye', lang: 'TR', email: '', source: g('nlSrc'), campaign: null, stage: 'new', created: new Date().toISOString(), owner, branch: br, norwood: 3, grafts: 2500, pkg: g('nlPkg'), cur: 'TRY', value: S.packages.find(p => p.id === g('nlPkg')).base.TRY, score: 70, age: 34, gender: 'E', notes: [], tags: [], kvkk: true, iys: true, fresh: true };
    S.leads.unshift(l); XP.save(); XP.closeModal();
    XP.toast('Lead oluşturuldu', `${l.name} → ${XP.userById(owner).name} · WhatsApp karşılaması gönderildi`, '✓');
    XP.go('leads');
  };
  XP.importModal = () => XP.modal(`<div class="mh"><h3>Excel / CSV'den içe aktar</h3><span class="sp"></span><button class="btn ghost" onclick="XP.closeModal()">✕</button></div><div class="mb">
    <div style="border:2px dashed var(--line);border-radius:14px;padding:30px;text-align:center"><div style="font-size:34px">📄</div><b>eski-hastalar-2024.xlsx</b><div class="small muted">1.284 satır · 9 sütun algılandı</div></div>
    <table class="tb" style="margin-top:14px"><thead><tr><th>Excel sütunu</th><th>CRM alanı</th><th>Durum</th></tr></thead><tbody>
    ${[['Ad Soyad', 'Ad Soyad'], ['Cep Tel', 'Telefon (otomatik +90)'], ['Ekim Tarihi', 'Operasyon tarihi'], ['Greft', 'Greft sayısı'], ['Ücret', 'Toplam tutar'], ['Şube', 'Şube']].map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td><td><span class="chip g">✓ eşlendi</span></td></tr>`).join('')}
    <tr><td>Telefon (tekrar)</td><td>—</td><td><span class="chip o">37 mükerrer kayıt birleştirilecek</span></td></tr></tbody></table>
    <div class="note" style="margin-top:12px">💡 Eski hastalar içeri alındığında "Geri kazan" ve "PRP fırsatı" segmentlerine otomatik düşer.</div></div>
    <div class="mf"><button class="btn" onclick="XP.closeModal()">Vazgeç</button><button class="btn pri" onclick="XP.closeModal();XP.toast('İçe aktarım tamamlandı','1.247 kişi eklendi · 37 mükerrer birleştirildi','⇪')">İçe aktar</button></div>`);

  /* =================== LEAD / HASTA KARTI 360° =================== */
  XP.openLead = (id, tab = 'ozet') => {
    const l = S.leads.find(x => x.id === id) || S.leads.find(x => x.id === (S.patients.find(p => p.id === id) || {}).leadId);
    if (!l) return;
    if (l.fresh) { l.fresh = false; XP.save(); }
    const p = S.patients.find(x => x.leadId === l.id);
    const owner = XP.userById(l.owner);
    const tabs = [['ozet', 'Özet'], ['analiz', 'Saç Analizi & Greft'], ['mesaj', 'Mesajlar'], ['teklif', 'Teklif & Ödeme'], ['postop', 'Post-op Takip'], ['belge', 'Fotoğraf & Onam'], ['akt', 'Aktivite']];
    XP.drawer(`<div class="dh" style="position:relative"><button class="x" onclick="XP.closeAll()">✕</button>
      <div class="row" style="gap:14px">${XP.av(l.name, 'lg')}<div><div class="row" style="gap:8px"><h2 style="margin:0;font-size:21px">${e(l.name)}</h2><span class="flag" style="font-size:20px">${XP.flag(l.country)}</span><span class="score" style="background:var(--gold);color:var(--navy-900)">YZ ${l.score}</span></div>
      <div style="color:#C0C7E6;font-size:12.5px;margin-top:4px">${l.id}${p ? ' · ' + p.id : ''} · ${l.countryName} · ${l.lang} · ${l.age} yaş · ${XP.branchName(l.branch)} şubesi</div>
      <div class="row wrap" style="margin-top:10px;gap:6px">${XP.stageChip(l.stage)}${XP.srcChip(l.source)}${l.tags.map(t => `<span class="chip y">${e(t)}</span>`).join('')}${l.kvkk ? '<span class="chip g">KVKK ✓</span>' : '<span class="chip r">KVKK onayı yok</span>'}${l.iys ? '<span class="chip g">İYS ✓</span>' : ''}</div></div></div>
      <div class="row wrap" style="margin-top:16px;gap:8px">
        <button class="btn sm wa" onclick="XP.openLead('${l.id}','mesaj')">WhatsApp</button>
        <button class="btn sm" style="background:rgba(255,255,255,.1);color:#fff;border-color:rgba(255,255,255,.2)" onclick="XP.toast('Arama başlatıldı','${e(l.phone)} · çağrı kaydı karta eklenecek','📞')">📞 Ara</button>
        <button class="btn sm" style="background:rgba(255,255,255,.1);color:#fff;border-color:rgba(255,255,255,.2)" onclick="XP.closeAll();XP.go('offer','${l.id}')">📄 Teklif hazırla</button>
        <button class="btn sm" style="background:rgba(255,255,255,.1);color:#fff;border-color:rgba(255,255,255,.2)" onclick="XP.apptModal('${l.id}')">📅 Randevu ver</button>
        <span class="sp"></span>
        <select class="btn sm" style="background:var(--gold);color:var(--navy-900);border-color:var(--gold)" onchange="XP.moveStage('${l.id}',this.value);XP.openLead('${l.id}','${tab}')">${S.stages.map(s => `<option value="${s.id}" ${s.id === l.stage ? 'selected' : ''}>${s.name}</option>`).join('')}</select>
      </div></div>
      <div class="db"><div class="tabs">${tabs.map(([k, t]) => `<button class="${k === tab ? 'on' : ''}" onclick="XP.openLead('${l.id}','${k}')">${t}</button>`).join('')}</div><div id="ltab"></div></div>`);
    const T = document.getElementById('ltab');
    const camp = S.campaigns.find(c => c.id === l.campaign);
    if (tab === 'ozet') {
      T.innerHTML = `<div class="grid g2">
        <div class="card"><div class="bd">${kv([['Telefon', e(l.phone)], ['E-posta', e(l.email || '—')], ['Temsilci', XP.av(owner.name, 'sm', owner.color) + ' ' + owner.name], ['Kaynak', XP.src(l.source).name], ['Kampanya', camp ? e(camp.name) : '—'], ['Geliş', XP.dt(l.created) + ' · ' + XP.ago(l.created)], ['İlk dönüş', l.firstResponseMin != null ? l.firstResponseMin + ' dk' : '<b style="color:var(--red)">Henüz dönülmedi</b>']])}</div></div>
        <div class="card"><div class="bd">${kv([['İşlem', XP.pkgName(l.pkg)], ['Norwood', 'Tip ' + l.norwood], ['Tahmini greft', l.grafts.toLocaleString('tr-TR')], ['Tahmini değer', '<b>' + XP.money(l.value, l.cur) + '</b> ≈ ' + XP.money(XP.toTRY(l.value, l.cur))], ['Operasyon', l.opDate ? XP.dt(l.opDate) : '—'], ['Kayıp nedeni', l.lostReason || '—']])}</div></div>
      </div>
      <div class="card" style="margin-top:16px;border-color:var(--gold)"><div class="hd"><h3>🤖 YZ özeti & sonraki en iyi adım</h3></div><div class="bd small" style="line-height:1.6">
        ${l.stage === 'new' ? `<b>Sıcak lead.</b> ${l.countryName} kaynaklı, ${XP.src(l.source).name} üzerinden geldi. Benzer profildeki lead'lerin %${l.score > 75 ? 34 : 21}'i satışa döndü. <b>Öneri:</b> hasta dilinde (${l.lang}) WhatsApp'tan 3 fotoğraf isteyin, 15 dakika içinde doktor ön değerlendirmesi planlayın.`
          : l.stage === 'offer' ? `Teklif ${XP.ago(l.lastContact)} gönderildi. <b>Öneri:</b> fiyat itirazı olasılığı yüksek — kapora ile tarih sabitleme ve 3 seans PRP hediyesi ile geri dönün.`
          : l.stage === 'done' ? `Operasyon tamamlandı. <b>Öneri:</b> 3. ay PRP teklifi ve "arkadaşını getir" referans kampanyası için uygun. Memnuniyet puanı yüksekse Google yorum ricası 12. ayda otomatik gider.`
          : l.stage === 'lost' ? `Kayıp nedeni: ${l.lostReason}. <b>Öneri:</b> 60. günde "Geri kazan" dizisi yeni dönem sonuçlarıyla otomatik tekrar temas kuracak.`
          : `Süreç ilerliyor. <b>Öneri:</b> eksik fotoğraf/belge varsa hatırlatma gönderin; operasyon tarihi yaklaşırsa transfer ve otel görevlerini kontrol edin.`}</div></div>
      <div class="card" style="margin-top:16px"><div class="hd"><h3>Notlar</h3></div><div class="bd">
        <div class="row" style="gap:8px;margin-bottom:12px"><input class="inp" id="noteIn" placeholder="Not ekle… (@ ile ekip arkadaşını etiketle)"><button class="btn pri" onclick="XP.addNote('${l.id}')">Ekle</button></div>
        ${l.notes.map(n => `<div class="row" style="align-items:flex-start;padding:8px 0;border-top:1px solid var(--line-2)">${n.by === 'sys' ? '<span class="av sm" style="background:var(--gold)">⚡</span>' : XP.av(XP.userById(n.by).name, 'sm', XP.userById(n.by).color)}<div><div class="small"><b>${n.by === 'sys' ? 'Sistem' : XP.userById(n.by).name}</b> <span class="muted">· ${XP.ago(n.at)}</span></div><div class="small">${e(n.text)}</div></div></div>`).join('') || '<div class="small muted">Henüz not yok.</div>'}</div></div>`;
    } else if (tab === 'analiz') {
      T.innerHTML = analysisTab(l);
      XP.calcGraft(l.id);
    } else if (tab === 'mesaj') {
      const th = S.threads.find(t => t.lead === l.id);
      const msgs = th ? th.msgs : [['out', welcome(l), -30]];
      T.innerHTML = `<div class="card" style="overflow:hidden"><div class="row" style="padding:12px 14px;border-bottom:1px solid var(--line)"><span class="chip g">WhatsApp Business API</span><span class="chip">${l.lang} · otomatik çeviri açık</span><span class="sp"></span><span class="small muted">${e(l.phone)}</span></div>
        <div class="msgs" style="padding:18px;display:flex;flex-direction:column;gap:10px;background:var(--soft);min-height:260px">${msgs.map(m => bubble(m, l.lang)).join('')}</div>
        <div class="ai-sug" style="margin:12px"><b>🤖 Önerilen yanıt (${l.lang}):</b><div style="margin-top:6px">${e(suggest(l))}</div><div class="row" style="margin-top:8px;gap:6px"><button class="btn sm gold" onclick="document.getElementById('cmpIn').value=${e(JSON.stringify(suggest(l)))}">Kullan</button><button class="btn sm">Kısalt</button><button class="btn sm">Daha resmi</button></div></div>
        <div class="compose"><select class="inp" style="width:150px;height:38px" onchange="if(this.value)document.getElementById('cmpIn').value=this.value.replace('{ad}','${e(l.name.split(' ')[0])}')"><option value="">Şablon…</option>${S.templates.map(t => `<option value="${e(t.text)}">${e(t.name)}</option>`).join('')}</select><textarea class="inp" id="cmpIn" rows="2" placeholder="Mesaj yazın… (Türkçe yazın, ${l.lang} gönderilsin)"></textarea><button class="btn wa" onclick="XP.sendMsg('${l.id}')">Gönder</button></div></div>`;
    } else if (tab === 'teklif') {
      const total = p ? p.total : l.value, paid = p ? p.paid : 0;
      T.innerHTML = `<div class="grid g3"><div class="card kpi"><div class="lb">Teklif tutarı</div><div class="vl">${XP.money(total, l.cur)}</div><div class="tr">≈ ${XP.money(XP.toTRY(total, l.cur))}</div></div><div class="card kpi"><div class="lb">Tahsil edilen</div><div class="vl" style="color:var(--green)">${XP.money(paid, l.cur)}</div></div><div class="card kpi"><div class="lb">Kalan bakiye</div><div class="vl" style="color:${total - paid > 0 ? 'var(--orange)' : 'var(--green)'}">${XP.money(total - paid, l.cur)}</div></div></div>
      <div class="card" style="margin-top:16px"><div class="hd"><h3>Ödeme hareketleri</h3><span class="r"><button class="btn sm" onclick="XP.toast('Ödeme linki gönderildi','Sanal POS linki WhatsApp\\'tan iletildi','₺')">Ödeme linki gönder</button><button class="btn sm pri" onclick="XP.payModal('${l.id}')">＋ Tahsilat ekle</button></span></div><div class="bd" style="padding:8px 0">
      <table class="tb"><tbody>${S.tx.filter(t => p && t.patient === p.id).map(t => `<tr><td>${XP.date(t.date)}</td><td>${e(t.cat)}</td><td>${e(t.method)}</td><td class="num b" style="color:var(--green)">+${XP.money(t.amount, t.cur)}</td><td><span class="chip">e-Arşiv ✓</span></td></tr>`).join('') || '<tr><td class="muted small" style="padding:16px">Henüz tahsilat yok.</td></tr>'}</tbody></table></div></div>
      <div class="note" style="margin-top:14px">📄 Teklifler ${S.fx ? 'EUR · USD · GBP · TRY' : ''} para birimlerinde, güncel kurla PDF olarak hazırlanır ve hasta dilinde WhatsApp'tan gönderilir. <a style="cursor:pointer;color:var(--gold-dark);font-weight:700" onclick="XP.closeAll();XP.go('offer','${l.id}')">Teklif oluşturucuyu aç →</a></div>`;
    } else if (tab === 'postop') {
      const fol = p ? p.followups : S.postopPlan.map(x => ({ ...x, due: null, status: 'Operasyon sonrası başlar' }));
      T.innerHTML = `<div class="card"><div class="hd"><h3>12 aylık bakım yolculuğu</h3><span class="r chip ${p && p.followups.some(f => f.status === 'Gecikti') ? 'r' : 'g'}">${p ? p.followups.filter(f => f.status === 'Tamamlandı').length + '/6 tamamlandı' : 'Henüz başlamadı'}</span></div><div class="bd"><div class="timeline">
        ${fol.map(f => `<div class="tl ${f.status === 'Tamamlandı' ? 'done' : f.status === 'Gecikti' ? 'late' : ''}"><div class="h">${f.t}</div><div class="s">${f.due ? XP.date(f.due) : ''} · ${f.status === 'Gecikti' ? '<b style="color:var(--red)">Gecikti — hatırlatma + YZ arama planlandı</b>' : f.status}</div><div class="s">Otomatik: ${f.day === 1 ? 'yıkama videosu (hasta dilinde)' : f.day === 365 ? 'final foto + Google yorum ricası' : f.day === 30 ? 'şok dökülme bilgilendirmesi' : 'WhatsApp foto isteği + doktora iletim'}</div></div>`).join('')}</div></div></div>
        ${p && p.satisfaction ? `<div class="card" style="margin-top:14px"><div class="bd row"><div style="font-size:30px">⭐</div><div><b>Memnuniyet: ${p.satisfaction}/10</b><div class="small muted">10. gün anketinden · Google yorum ricası 12. ayda tüm hastalara aynı şekilde gönderilir.</div></div></div></div>` : ''}`;
    } else if (tab === 'belge') {
      T.innerHTML = `<div class="grid g3">${['Ön', 'Tepe', 'Arka (donör)', 'Op. sonrası 1. gün', '3. ay', '6. ay'].map((t, i) => `<div class="card" style="overflow:hidden"><div style="height:130px;background:linear-gradient(135deg,#1A2B78,#0B1640);display:grid;place-items:center;color:var(--gold-2);position:relative">${headSvg(i)}<span class="chip" style="position:absolute;left:8px;top:8px;background:rgba(0,0,0,.4);color:#fff;border:0">${t}</span></div><div class="bd small row" style="padding:10px 12px"><span>${i < 3 ? XP.date(l.created) : p && i < 5 ? XP.date(p.followups[i === 3 ? 0 : 3].due) : 'Bekleniyor'}</span><span class="sp"></span>${i < 3 || (p && i < 5) ? '<span class="chip g">yüklendi</span>' : '<span class="chip">—</span>'}</div></div>`).join('')}</div>
      <div class="card" style="margin-top:16px"><div class="hd"><h3>Dijital onam & belgeler</h3></div><div class="bd" style="padding:6px 0"><table class="tb"><tbody>
      ${[['Saç ekimi aydınlatılmış onam formu', p ? 'İmzalandı (e-imza)' : 'Gönderilmedi'], ['KVKK aydınlatma metni', l.kvkk ? 'Onaylandı' : 'Bekliyor'], ['Fotoğraf kullanım izni (sosyal medya)', 'Hasta tercihi: Hayır'], ['Kan tahlili sonuçları', p ? 'Yüklendi (PDF)' : '—'], ['Pasaport kopyası', l.country !== 'TR' ? 'Yüklendi' : '—']].map(r => `<tr><td>📄 ${r[0]}</td><td><span class="chip ${/İmza|Onay|Yüklendi/.test(r[1]) ? 'g' : ''}">${r[1]}</span></td><td class="num"><button class="btn sm" onclick="XP.toast('Onam linki gönderildi','Hasta telefonundan imzalayabilir','✍')">${/Gönderilmedi|Bekliyor/.test(r[1]) ? 'İmzaya gönder' : 'Görüntüle'}</button></td></tr>`).join('')}</tbody></table></div></div>`;
    } else {
      const acts = [[l.created, '⚡', `Lead oluştu · ${XP.src(l.source).name}${camp ? ' · ' + camp.name : ''}`], [new Date(new Date(l.created).getTime() + 60000).toISOString(), '💬', 'Otomatik WhatsApp karşılaması gönderildi (' + l.lang + ')'], [new Date(new Date(l.created).getTime() + 90000).toISOString(), '👤', 'Otomatik atama → ' + owner.name + ' (dil + yük dengesi)']];
      if (l.firstResponseMin) acts.push([new Date(new Date(l.created).getTime() + l.firstResponseMin * 60000).toISOString(), '📞', 'İlk temas: ' + owner.name]);
      if (['offer', 'deposit', 'scheduled', 'done'].includes(l.stage)) acts.push([new Date(new Date(l.created).getTime() + 2 * DAY).toISOString(), '📄', 'Teklif PDF gönderildi (' + l.cur + ')']);
      if (['deposit', 'scheduled', 'done'].includes(l.stage)) acts.push([new Date(new Date(l.created).getTime() + 4 * DAY).toISOString(), '₺', 'Kapora alındı · Meta CAPI + Google offline dönüşüm iletildi']);
      if (l.stage === 'done') acts.push([l.opDate, '✂', 'Operasyon tamamlandı · post-op yolculuğu başladı']);
      T.innerHTML = `<div class="timeline">${acts.sort((a, b) => new Date(b[0]) - new Date(a[0])).map(a => `<div class="tl done"><div class="h">${a[1]} ${e(a[2])}</div><div class="s">${XP.dt(a[0])}</div></div>`).join('')}</div>`;
    }
  };
  const kv = rows => `<table style="width:100%;font-size:13px">${rows.map(r => `<tr><td class="muted" style="padding:6px 0;width:40%">${r[0]}</td><td style="padding:6px 0">${r[1]}</td></tr>`).join('')}</table>`;
  const welcome = l => S.templates.find(t => t.name.includes(l.lang === 'DE' ? 'DE' : l.lang === 'AR' ? 'AR' : l.lang === 'EN' ? 'EN' : 'TR')).text.replace('{ad}', l.name.split(' ')[0]);
  const trMap = { 'Hallo! Ich habe Ihre Anzeige gesehen. Was kostet eine Haartransplantation mit 3000 Grafts?': 'Merhaba! Reklamınızı gördüm. 3000 greft saç ekimi ne kadar?', 'Ist das Hotel inklusive?': 'Otel dahil mi?', 'السلام عليكم، كم سعر زراعة الشعر بتقنية DHI؟': 'Selamün aleyküm, DHI tekniğiyle saç ekimi fiyatı nedir?', 'متى يمكنني السفر بعد العملية؟': 'Operasyondan sonra ne zaman seyahat edebilirim?', 'Hi, do you offer payment in installments?': 'Merhaba, taksitli ödeme var mı?', 'Sounds good, tomorrow 6pm UK time?': 'Güzel, yarın İngiltere saatiyle 18:00?', 'Really happy with the result so far!': 'Şu ana kadarki sonuçtan çok memnunum!' };
  function bubble(m, lang) {
    const [dir, text, mins] = m;
    const tr = dir === 'in' && trMap[text] ? `<div class="tr">🌐 TR: ${e(trMap[text])}</div>` : '';
    return `<div class="bub ${dir}" ${/[؀-ۿ]/.test(text) ? 'dir="rtl"' : ''}>${e(text)}${tr}<div class="tm">${XP.ago(new Date(Date.now() + mins * 60000).toISOString())}${dir === 'out' ? ' ✓✓' : ''}</div></div>`;
  }
  function suggest(l) {
    if (l.lang === 'DE') return `Hallo ${l.name.split(' ')[0]}! Für ca. ${l.grafts} Grafts liegt unser Safir-FUE-Paket bei ${XP.money(l.value, l.cur)} — inkl. 3 Nächte 5★-Hotel, VIP-Transfer und Nachsorge-Set. Senden Sie uns 3 Fotos für eine genaue Analyse?`;
    if (l.lang === 'AR') return `أهلاً ${l.name.split(' ')[0]}! باقة DHI تبدأ من ${XP.money(l.value, l.cur)} وتشمل الفندق 5 نجوم والنقل VIP. أرسل لنا 3 صور لتحليل مجاني.`;
    if (l.lang === 'EN') return `Hi ${l.name.split(' ')[0]}! For around ${l.grafts} grafts our Sapphire FUE package is ${XP.money(l.value, l.cur)}, incl. 3 nights 5★ hotel, VIP transfers and aftercare kit. Could you send 3 photos for an exact plan?`;
    return `Merhaba ${l.name.split(' ')[0]} Bey, ücretsiz analiz için ${XP.branchName(l.branch)} şubemizde Cumartesi 11:00 veya 14:00 uygun. Hangisini ayıralım? Ön, tepe ve arka bölgeden 3 fotoğraf gönderirseniz doktorumuz önceden inceleyebilir.`;
  }
  XP.sendMsg = id => {
    const l = S.leads.find(x => x.id === id); const v = document.getElementById('cmpIn').value.trim(); if (!v) return;
    let th = S.threads.find(t => t.lead === id);
    if (!th) { th = { id: 'm' + Date.now(), channel: 'whatsapp', name: l.name, lang: l.lang, unread: 0, lead: id, msgs: [] }; S.threads.unshift(th); }
    th.msgs.push(['out', v, 0]);
    if (l.stage === 'new') { l.firstResponseMin = Math.max(1, Math.round((Date.now() - new Date(l.created)) / 60000)); l.stage = 'contacted'; }
    XP.save(); XP.openLead(id, 'mesaj'); XP.toast('Mesaj iletildi', 'WhatsApp Business API · teslim edildi ✓✓', '💬', '#25D366');
  };
  XP.addNote = id => { const l = S.leads.find(x => x.id === id); const v = document.getElementById('noteIn').value.trim(); if (!v) return; l.notes.unshift({ by: XP.user.id, at: new Date().toISOString(), text: v }); XP.save(); XP.openLead(id, 'ozet'); };
  function headSvg(i) {
    const hair = i === 1 ? '<ellipse cx="50" cy="40" rx="26" ry="20" fill="#E3C77A" opacity=".18"/>' : '';
    return `<svg width="90" height="90" viewBox="0 0 100 100"><ellipse cx="50" cy="52" rx="28" ry="34" fill="#E8C9A8" opacity=".85"/>${hair}<path d="M24 44c2-18 14-28 26-28s24 10 26 28c-6-8-14-12-26-12s-20 4-26 12z" fill="#3a2a1a" opacity="${i >= 3 ? .9 : .45}"/></svg>`;
  }

  // ---- saç analizi & greft hesaplayıcı ----
  const zones = [
    { id: 'z1', n: 'Ön saç çizgisi', d: 45, area: 18 }, { id: 'z2', n: 'Orta bölge', d: 38, area: 32 },
    { id: 'z3', n: 'Tepe (vertex)', d: 34, area: 30 }, { id: 'z4', n: 'Şakaklar', d: 40, area: 10 }
  ];
  function analysisTab(l) {
    const sel = l.zones || (l.norwood >= 5 ? ['z1', 'z2', 'z3', 'z4'] : l.norwood >= 4 ? ['z1', 'z2', 'z4'] : ['z1', 'z4']);
    l.zones = sel;
    return `<div class="grid g2"><div class="card"><div class="hd"><h3>Bölge seçimi</h3><span class="r small muted">Tıklayarak ekleyin/çıkarın</span></div><div class="bd" style="display:flex;justify-content:center">
      <svg viewBox="0 0 220 240" width="250">
        <ellipse cx="110" cy="130" rx="86" ry="100" fill="#F1DCC3" stroke="#d8bfa3"/>
        <path class="zone" data-z="z1" onclick="XP.toggleZone('${l.id}','z1')" d="M58 70 Q110 30 162 70 L156 88 Q110 62 64 88Z" fill="${sel.includes('z1') ? '#C9A24B' : '#e9d6bd'}" stroke="#fff" stroke-width="2"/>
        <path class="zone" data-z="z2" onclick="XP.toggleZone('${l.id}','z2')" d="M64 88 Q110 62 156 88 L150 128 Q110 112 70 128Z" fill="${sel.includes('z2') ? '#B38B36' : '#e9d6bd'}" stroke="#fff" stroke-width="2"/>
        <path class="zone" data-z="z3" onclick="XP.toggleZone('${l.id}','z3')" d="M70 128 Q110 112 150 128 Q150 168 110 176 Q70 168 70 128Z" fill="${sel.includes('z3') ? '#9C7A2E' : '#e9d6bd'}" stroke="#fff" stroke-width="2"/>
        <path class="zone" data-z="z4" onclick="XP.toggleZone('${l.id}','z4')" d="M40 92 L58 72 L64 90 L54 120Z M180 92 L162 72 L156 90 L166 120Z" fill="${sel.includes('z4') ? '#D9B868' : '#e9d6bd'}" stroke="#fff" stroke-width="2"/>
        <path d="M30 150 Q110 225 190 150 Q186 200 110 228 Q34 200 30 150Z" fill="#4a3624" opacity=".85"/>
        <text x="110" y="214" text-anchor="middle" font-size="10" fill="#F4E3B0">DONÖR BÖLGE</text>
        <text x="110" y="20" text-anchor="middle" font-size="10" fill="var(--muted)">ÜSTTEN GÖRÜNÜM</text></svg></div></div>
      <div class="card"><div class="hd"><h3>Greft hesaplayıcı</h3></div><div class="bd">
        <div class="fld"><label>Norwood skalası</label><div class="seg">${[2, 3, 4, 5, 6, 7].map(n => `<button class="${l.norwood === n ? 'on' : ''}" onclick="XP.setNorwood('${l.id}',${n})">${n}</button>`).join('')}</div></div>
        <div class="fld"><label>Hedef yoğunluk (greft/cm²)</label><input type="range" min="25" max="55" value="${l.density || 40}" style="width:100%;accent-color:#C9A24B" oninput="XP.setDensity('${l.id}',this.value)"><div class="small muted"><span id="denV">${l.density || 40}</span> greft/cm²</div></div>
        <div class="fld"><label>Donör kalitesi</label><div class="seg"><button class="on">Çok iyi</button><button>İyi</button><button>Orta</button></div></div>
        <div id="graftOut"></div></div></div></div>`;
  }
  XP.toggleZone = (id, z) => { const l = S.leads.find(x => x.id === id); l.zones = l.zones.includes(z) ? l.zones.filter(x => x !== z) : [...l.zones, z]; XP.save(); XP.openLead(id, 'analiz'); };
  XP.setNorwood = (id, n) => { const l = S.leads.find(x => x.id === id); l.norwood = n; l.zones = null; XP.save(); XP.openLead(id, 'analiz'); };
  XP.setDensity = (id, v) => { const l = S.leads.find(x => x.id === id); l.density = +v; document.getElementById('denV').textContent = v; XP.calcGraft(id); };
  XP.calcGraft = id => {
    const l = S.leads.find(x => x.id === id); const dens = l.density || 40;
    const sc = 0.55 + l.norwood * 0.16;
    const rows = zones.filter(z => l.zones.includes(z.id)).map(z => ({ ...z, g: Math.round(z.area * sc * dens * (z.d / 40) / 10) * 10 }));
    const total = rows.reduce((s, r) => s + r.g, 0);
    const sessions = total > 4500 ? 2 : 1;
    l.grafts = total; XP.save();
    const pkg = total > 3800 ? S.packages[4] : S.packages[0];
    document.getElementById('graftOut').innerHTML = `<table class="tb"><tbody>${rows.map(r => `<tr><td>${r.n}</td><td class="num">${r.area} cm²</td><td class="num b">${r.g.toLocaleString('tr-TR')}</td></tr>`).join('')}</tbody></table>
      <div class="row" style="margin-top:12px;padding:14px;border-radius:12px;background:var(--navy-800);color:#fff"><div><div class="small" style="color:var(--gold-3)">Toplam tahmini greft</div><div style="font-size:26px;font-weight:800;color:var(--gold-2)">${total.toLocaleString('tr-TR')}</div><div class="small" style="color:#C0C7E6">${sessions} seans · ~${(total * 2.2 / 1000).toFixed(1)}k saç teli · Önerilen: ${pkg.name}</div></div><span class="sp"></span><button class="btn gold" onclick="XP.closeAll();XP.go('offer','${l.id}')">Teklife aktar →</button></div>
      <div class="small muted" style="margin-top:8px">Ön değerlendirmedir; kesin plan doktor muayenesiyle yapılır.</div>`;
  };
  XP.payModal = id => {
    const l = S.leads.find(x => x.id === id);
    XP.modal(`<div class="mh"><h3>Tahsilat ekle · ${e(l.name)}</h3><span class="sp"></span><button class="btn ghost" onclick="XP.closeModal()">✕</button></div><div class="mb"><div class="grid g2" style="gap:12px">
      <div class="fld"><label>Tutar</label><input class="inp" id="pyAmt" value="${l.cur === 'TRY' ? 10000 : 200}"></div><div class="fld"><label>Para birimi</label><select class="inp" id="pyCur">${['TRY', 'EUR', 'USD', 'GBP'].map(c => `<option ${c === l.cur ? 'selected' : ''}>${c}</option>`).join('')}</select></div>
      <div class="fld"><label>Yöntem</label><select class="inp" id="pyM"><option>Kredi Kartı</option><option>Nakit</option><option>Havale/EFT</option><option>Ödeme Linki</option></select></div><div class="fld"><label>Tür</label><select class="inp" id="pyT"><option>Kapora</option><option>Operasyon</option><option>Taksit</option><option>Ek hizmet (PRP)</option></select></div>
      </div><label class="row small" style="gap:8px"><input type="checkbox" checked> e-Arşiv fatura kes ve hastaya e-posta ile gönder</label><label class="row small" style="gap:8px;margin-top:6px"><input type="checkbox" checked> Temsilci primine işle (${XP.userById(l.owner).name})</label></div>
      <div class="mf"><button class="btn" onclick="XP.closeModal()">Vazgeç</button><button class="btn pri" onclick="XP.savePay('${id}')">Kaydet</button></div>`);
  };
  XP.savePay = id => {
    const l = S.leads.find(x => x.id === id); const g = k => document.getElementById(k).value;
    let p = S.patients.find(x => x.leadId === id);
    if (!p) { p = { id: 'H' + (6000 + S.patients.length), leadId: id, name: l.name, country: l.country, lang: l.lang, phone: l.phone, branch: l.branch, doctor: 'u2', opDate: new Date(Date.now() + 10 * DAY).toISOString(), pkg: l.pkg, grafts: l.grafts, cur: l.cur, total: l.value, paid: 0, stage: 'deposit', followups: S.postopPlan.map(x => ({ ...x, due: new Date(Date.now() + (10 + x.day) * DAY).toISOString(), status: 'Bekliyor' })), technique: 'Safir FUE' }; S.patients.unshift(p); }
    const amt = +g('pyAmt'); p.paid += amt * (S.fx[g('pyCur')] / S.fx[p.cur]);
    S.tx.unshift({ id: 'F' + Date.now(), date: new Date().toISOString(), type: 'Gelir', cat: g('pyT'), desc: l.name + ' · ' + g('pyT'), amount: amt, cur: g('pyCur'), method: g('pyM'), branch: l.branch, patient: p.id });
    if (['new', 'contacted', 'analysis', 'offer'].includes(l.stage)) l.stage = 'deposit';
    XP.save(); XP.closeModal(); XP.openLead(id, 'teklif');
    XP.toast('Tahsilat kaydedildi', `${XP.money(amt, g('pyCur'))} · e-Arşiv fatura oluşturuldu · Meta & Google'a dönüşüm iletildi`, '₺', '#2FA36B');
  };
  XP.apptModal = id => {
    const l = S.leads.find(x => x.id === id);
    XP.modal(`<div class="mh"><h3>Randevu ver · ${e(l.name)}</h3><span class="sp"></span><button class="btn ghost" onclick="XP.closeModal()">✕</button></div><div class="mb"><div class="grid g2" style="gap:12px">
      <div class="fld"><label>Tür</label><select class="inp" id="apT"><option>Ücretsiz Analiz</option><option>Online Görüşme</option><option>Operasyon</option><option>Kontrol</option><option>PRP Seansı</option></select></div>
      <div class="fld"><label>Şube</label><select class="inp" id="apB">${S.branches.map(b => `<option value="${b.id}" ${b.id === l.branch ? 'selected' : ''}>${b.name}</option>`).join('')}</select></div>
      <div class="fld"><label>Gün</label><select class="inp" id="apD">${[1, 2, 3, 4, 5].map(i => `<option value="${i}">${new Date(Date.now() + i * DAY).toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'short' })}</option>`).join('')}</select></div>
      <div class="fld"><label>Saat</label><select class="inp" id="apH"><option value="11">11:00 (uygun)</option><option value="14">14:00 (uygun)</option><option value="16">16:00 (uygun)</option></select></div></div>
      <div class="note">📲 Onay mesajı hastaya hemen, hatırlatma 24 saat ve 2 saat önce WhatsApp/SMS ile otomatik gider.</div></div>
      <div class="mf"><button class="btn" onclick="XP.closeModal()">Vazgeç</button><button class="btn pri" onclick="XP.saveAppt('${id}')">Randevuyu oluştur</button></div>`);
  };
  XP.saveAppt = id => {
    const l = S.leads.find(x => x.id === id); const g = k => document.getElementById(k).value;
    S.appts.push({ id: 'A' + Date.now(), type: g('apT'), branch: g('apB'), day: +g('apD'), hour: +g('apH'), dur: g('apT') === 'Operasyon' ? 7 : .75, room: 'Danışma', patient: l.name, doctor: 'u2' });
    if (['new', 'contacted'].includes(l.stage)) l.stage = 'analysis';
    XP.save(); XP.closeModal(); XP.toast('Randevu oluşturuldu', `${l.name} · ${g('apT')} · onay mesajı gönderildi`, '📅');
  };

  /* =================== ORTAK GELEN KUTUSU =================== */
  let curThread = null, chFilter = 'all';
  const chIc = { whatsapp: ['#25D366', 'WA'], instagram: ['#E1306C', 'IG'], messenger: ['#4C7DFF', 'FB'], sms: ['#7B8199', 'SMS'] };
  V.inbox = el => {
    const list = S.threads.filter(t => chFilter === 'all' || t.channel === chFilter);
    if (!curThread || !list.find(t => t.id === curThread)) curThread = list[0] && list[0].id;
    const th = S.threads.find(t => t.id === curThread);
    if (th) th.unread = 0; XP.save(); XP.renderMenu();
    const l = th && th.lead ? S.leads.find(x => x.id === th.lead) : null;
    el.innerHTML = `<div class="card chat">
      <div class="list"><div style="padding:12px;border-bottom:1px solid var(--line)"><div class="seg" style="width:100%">${[['all', 'Tümü'], ['whatsapp', 'WhatsApp'], ['instagram', 'Instagram'], ['messenger', 'Messenger'], ['sms', 'SMS']].map(([k, t]) => `<button class="${chFilter === k ? 'on' : ''}" style="flex:1;padding:6px 4px" onclick="XP.chF('${k}')">${t}</button>`).join('')}</div></div>
        ${list.map(t => { const last = t.msgs[t.msgs.length - 1]; return `<div class="it ${t.id === curThread ? 'on' : ''}" onclick="XP.openThread('${t.id}')"><div style="position:relative">${XP.av(t.name)}<span style="position:absolute;right:-4px;bottom:-3px;background:${chIc[t.channel][0]};color:#fff;font-size:8px;font-weight:800;border-radius:6px;padding:1px 3px;border:2px solid var(--card)">${chIc[t.channel][1]}</span></div><div style="min-width:0;flex:1"><div class="row"><span class="nm">${e(t.name)}</span><span class="sp"></span><span class="small muted">${XP.ago(new Date(Date.now() + last[2] * 60000).toISOString())}</span></div><div class="pv">${last[0] === 'out' ? '✓✓ ' : ''}${e(last[1])}</div></div>${t.unread ? `<span class="bd" style="background:var(--gold);color:var(--navy-900);font-size:11px;font-weight:800;border-radius:20px;padding:1px 7px">${t.unread}</span>` : ''}</div>`; }).join('')}</div>
      <div class="conv">${th ? `<div class="row" style="padding:12px 16px;border-bottom:1px solid var(--line)">${XP.av(th.name, 'sm')}<b>${e(th.name)}</b><span class="chip" style="color:${chIc[th.channel][0]}">${th.channel}</span><span class="chip">${th.lang}</span><span class="sp"></span>${l ? `<button class="btn sm" onclick="XP.openLead('${l.id}')">Kartı aç</button>` : `<button class="btn sm gold" onclick="XP.toast('Lead oluşturuldu','Sohbet karta bağlandı','✓')">＋ Lead'e çevir</button>`}<button class="btn sm" onclick="XP.toast('Sohbet devredildi','Lina H. bilgilendirildi','↪')">Devret</button></div>
        <div class="msgs">${th.msgs.map(m => bubble(m, th.lang)).join('')}</div>
        ${th.msgs[th.msgs.length - 1][0] === 'in' ? `<div class="ai-sug"><b>🤖 YZ önerisi:</b> ${e(l ? suggest(l) : th.lang === 'EN' ? 'Great! I have booked a video call with Dr. Kerem for tomorrow 18:00 UK time. You will receive the link 15 minutes before.' : 'Teşekkürler, bilgileri temsilcimize ilettim; kısa süre içinde dönüş yapılacak.')}<div style="margin-top:8px"><button class="btn sm gold" onclick="XP.$('#ibIn').value=this.parentNode.parentNode.childNodes[1].textContent.trim()">Kullan</button></div></div>` : ''}
        <div class="compose"><button class="btn sm" title="Şablon" onclick="XP.$('#ibIn').value=XP.S.templates[0].text.replace('{ad}','${e(th.name.split(' ')[0])}')">⚡ Şablon</button><textarea class="inp" id="ibIn" rows="2" placeholder="Yanıt yazın…"></textarea><button class="btn pri" onclick="XP.ibSend()">Gönder</button></div>` : '<div class="empty">Sohbet seçin</div>'}</div>
      <div class="side-info">${l ? `<div style="text-align:center">${XP.av(l.name, 'lg')}<h3 style="margin:8px 0 2px">${e(l.name)}</h3><div class="small muted">${XP.flag(l.country)} ${l.countryName} · ${l.phone}</div><div style="margin:10px 0">${XP.stageChip(l.stage)}</div></div>${kv([['Kaynak', XP.src(l.source).short], ['Greft', l.grafts], ['Değer', XP.money(l.value, l.cur)], ['Temsilci', XP.userById(l.owner).name], ['Skor', '<span class="score">' + l.score + '</span>']])}<button class="btn gold" style="width:100%;justify-content:center;margin-top:12px" onclick="XP.go('offer','${l.id}')">📄 Teklif gönder</button>` : '<div class="note">Bu kişi henüz CRM\'de kayıtlı değil. "Lead\'e çevir" ile tek tıkla karta dönüştürün; geçmiş mesajlar karta işlenir.</div>'}</div></div>`;
    const m = el.querySelector('.msgs'); if (m) m.scrollTop = m.scrollHeight;
  };
  XP.chF = k => { chFilter = k; curThread = null; XP.refresh(); };
  XP.openThread = id => { curThread = id; XP.refresh(); };
  XP.ibSend = () => { const v = XP.$('#ibIn').value.trim(); if (!v) return; S.threads.find(t => t.id === curThread).msgs.push(['out', v, 0]); XP.save(); XP.refresh(); XP.toast('Gönderildi', 'Mesaj iletildi ✓✓', '💬', '#25D366'); };

  /* =================== HASTALAR =================== */
  let patTab = 'all';
  V.patients = el => {
    const P = S.patients.filter(XP.inBranch);
    const late = P.filter(p => p.followups.some(f => f.status === 'Gecikti'));
    const list = patTab === 'late' ? late : patTab === 'upcoming' ? P.filter(p => p.stage !== 'done') : patTab === 'debt' ? P.filter(p => p.total - p.paid > 0) : P;
    el.innerHTML = `<div class="grid g4">
      <div class="card kpi"><div class="lb">Toplam hasta</div><div class="vl">${P.length}</div><div class="tr">${P.filter(p => p.country !== 'TR').length} uluslararası</div></div>
      <div class="card kpi"><div class="lb">Planlı operasyon</div><div class="vl">${P.filter(p => p.stage !== 'done').length}</div><div class="tr">önümüzdeki 30 gün</div></div>
      <div class="card kpi"><div class="lb">Kontrol uyumu</div><div class="vl">%${Math.round(100 * (1 - late.length / Math.max(1, P.length)))}</div><div class="tr"><b class="dn">${late.length}</b> hastanın kontrolü gecikti</div></div>
      <div class="card kpi"><div class="lb">Ort. memnuniyet</div><div class="vl">${(P.filter(p => p.satisfaction).reduce((s, p) => s + p.satisfaction, 0) / Math.max(1, P.filter(p => p.satisfaction).length)).toFixed(1)}<span class="small muted">/10</span></div><div class="tr">10. gün anketi</div></div></div>
    <div class="card" style="margin-top:18px"><div class="hd"><div class="tabs" style="margin:0;border:0">${[['all', 'Tümü'], ['upcoming', 'Planlı operasyonlar'], ['late', 'Kontrolü gecikenler'], ['debt', 'Bakiyesi olanlar']].map(([k, t]) => `<button class="${patTab === k ? 'on' : ''}" onclick="XP.patTab('${k}')">${t}</button>`).join('')}</div><span class="r"><button class="btn sm" onclick="XP.toast('Dışa aktarıldı','hastalar.xlsx indirildi','⇩')">⇩ Excel</button></span></div>
    <div class="bd" style="padding:6px 0;overflow:auto"><table class="tb"><thead><tr><th>Hasta</th><th>Operasyon</th><th>Teknik · Greft</th><th>Doktor</th><th>Post-op</th><th class="num">Toplam</th><th class="num">Bakiye</th></tr></thead><tbody>
    ${list.slice(0, 80).map(p => { const dn = p.followups.filter(f => f.status === 'Tamamlandı').length; const lt = p.followups.some(f => f.status === 'Gecikti'); return `<tr class="cl" onclick="XP.openLead('${p.leadId}','${lt ? 'postop' : 'ozet'}')"><td><div class="row">${XP.av(p.name, 'sm')}<div><b>${e(p.name)}</b> ${XP.flag(p.country)}<div class="small muted">${p.id} · ${XP.branchName(p.branch)}</div></div></div></td><td>${XP.date(p.opDate)}<div class="small muted">${p.stage === 'done' ? XP.ago(p.opDate) : 'planlandı'}</div></td><td>${p.technique}<div class="small muted">${p.grafts.toLocaleString('tr-TR')} greft</div></td><td class="small">${XP.userById(p.doctor).name}</td><td><div class="row" style="gap:3px">${p.followups.map(f => `<i title="${f.t}" style="width:12px;height:12px;border-radius:4px;background:${f.status === 'Tamamlandı' ? 'var(--green)' : f.status === 'Gecikti' ? 'var(--red)' : 'var(--line)'}"></i>`).join('')}</div><div class="small muted">${dn}/6</div></td><td class="num">${XP.money(p.total, p.cur)}</td><td class="num ${p.total - p.paid > 0 ? 'b' : 'muted'}" style="color:${p.total - p.paid > 0 ? 'var(--orange)' : ''}">${p.total - p.paid > 0 ? XP.money(p.total - p.paid, p.cur) : '—'}</td></tr>`; }).join('')}</tbody></table></div></div>`;
  };
  XP.patTab = k => { patTab = k; XP.refresh(); };

  /* =================== TAKVİM =================== */
  let calBr = 'ist', calOff = 0;
  V.calendar = el => {
    if (XP.branch !== 'all') calBr = XP.branch;
    const days = []; let i = calOff;
    while (days.length < 6) { const dt = new Date(U.today0.getTime() + i * DAY); if (dt.getDay() !== 0) days.push({ off: i, dt }); i++; }
    const hours = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18];
    const A = S.appts.filter(a => a.branch === calBr);
    const cls = t => t === 'Operasyon' ? 'op' : t === 'Kontrol' ? 'ctrl' : t === 'PRP Seansı' ? 'prp' : 'cons';
    el.innerHTML = `<div class="row wrap" style="margin-bottom:14px;gap:10px">
      <div class="seg">${S.branches.map(b => `<button class="${calBr === b.id ? 'on' : ''}" onclick="XP.calBr('${b.id}')">${b.name}</button>`).join('')}</div>
      <button class="btn sm" onclick="XP.calOff(-6)">‹</button><button class="btn sm" onclick="XP.calOff(0,1)">Bugün</button><button class="btn sm" onclick="XP.calOff(6)">›</button>
      <b>${days[0].dt.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' })} – ${days[5].dt.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' })}</b>
      <span class="sp"></span><div class="legend"><span><i style="background:var(--gold)"></i>Operasyon</span><span><i style="background:var(--blue)"></i>Analiz/Görüşme</span><span><i style="background:var(--green)"></i>Kontrol</span><span><i style="background:var(--purple)"></i>PRP</span></div>
      <span class="chip g">Google Takvim senkron ✓</span></div>
    <div class="grid" style="grid-template-columns:1fr 280px">
    <div class="cal"><div class="ch" style="border-left:0"></div>${days.map(d => `<div class="ch ${d.off === 0 ? 'today' : ''}">${d.dt.toLocaleDateString('tr-TR', { weekday: 'short', day: 'numeric' })}</div>`).join('')}
      <div class="tm" style="height:auto;padding-top:10px;font-weight:700">Op.</div>${days.map(d => `<div class="cell" style="height:auto;min-height:60px;padding:5px;display:flex;flex-direction:column;gap:5px;background:rgba(201,162,75,.05)">${A.filter(a => a.day === d.off && a.type === 'Operasyon').map(a => `<div class="ev op" style="position:static;cursor:pointer" onclick="XP.toast('Operasyon · ${e(a.patient)}','${a.tech} · ${(a.grafts || 0).toLocaleString('tr-TR')} greft · ${a.room} · 08:30–15:30 · ${XP.userById(a.doctor).name}','✂')"><b>✂ ${e(a.patient)}</b>${a.tech} · ${(a.grafts || 0).toLocaleString('tr-TR')} greft<br><span class="muted">${a.room} · 08:30–15:30</span></div>`).join('') || '<span class="small muted" style="padding:6px">Boş</span>'}</div>`).join('')}
      ${hours.map(h => `<div class="tm">${String(h).padStart(2, '0')}:00</div>${days.map(d => `<div class="cell">${h === 8 ? A.filter(a => a.day === d.off && a.type !== 'Operasyon').map(a => { const top = (a.hour - 8) * 52 + 3, ht = a.dur * 52 - 6; return `<div class="ev ${cls(a.type)}" style="top:${top}px;height:${ht}px;left:4px;right:4px" onclick="XP.toast('${e(a.type)} · ${e(a.patient)}','${XP.branchName(a.branch)} · ${String(a.hour).padStart(2, '0')}:00 · ${XP.userById(a.doctor).name}','📅')"><b>${e(a.patient)}</b>${a.type}</div>`; }).join('') : ''}</div>`).join('')}`).join('')}</div>
    <div style="display:flex;flex-direction:column;gap:14px">
      <div class="card"><div class="hd"><h3>Oda doluluğu · bu hafta</h3></div><div class="bd">${Array.from({ length: S.branches.find(b => b.id === calBr).rooms }, (_, k) => { const v = [86, 72, 54][k] || 40; return `<div style="margin-bottom:10px"><div class="row small"><span>Oda ${k + 1}</span><span class="sp"></span><b>%${v}</b></div><div class="bar"><i style="width:${v}%"></i></div></div>`; }).join('')}</div></div>
      <div class="card"><div class="hd"><h3>Boş operasyon günleri</h3></div><div class="bd small">${[3, 5, 9].map(k => `<div class="row" style="padding:6px 0"><span>📅 ${new Date(Date.now() + k * DAY).toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'short' })}</span><span class="sp"></span><span class="chip o">1 oda boş</span></div>`).join('')}<button class="btn sm gold" style="margin-top:8px" onclick="XP.toast('Last-minute kampanya hazır','Teklif aşamasındaki 23 lead\\'e boş gün için %8 indirim mesajı taslaklandı','⚡')">Boşlukları doldur (YZ)</button></div></div>
      <div class="card"><div class="hd"><h3>Hatırlatmalar</h3></div><div class="bd small muted" style="line-height:1.7">✓ 24 saat önce WhatsApp onayı<br>✓ 2 saat önce SMS<br>✓ Gelmeyene aynı gün yeni saat önerisi<br>✓ Operasyon günü sabah transfer bilgisi</div></div>
    </div></div>`;
  };
  XP.calBr = b => { calBr = b; XP.refresh(); };
  XP.calOff = (d, reset) => { calOff = reset ? 0 : calOff + d; XP.refresh(); };
})();
