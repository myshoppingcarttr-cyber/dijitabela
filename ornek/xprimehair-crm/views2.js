/* XPRIME Hair CRM — ekranlar 2 */
(function () {
  'use strict';
  const XP = window.XP, S = XP.S, U = XP.U, V = XP.views, e = XP.esc;
  const DAY = 864e5;

  /* =================== TEKLİF OLUŞTURUCU =================== */
  const O = { lead: null, pkg: 'sfue', cur: 'EUR', grafts: 3200, add: ['hotel', 'vip'], disc: 0, lang: 'EN', valid: 14 };
  V.offer = (el, leadId) => {
    if (leadId) { const l = S.leads.find(x => x.id === leadId); if (l) { O.lead = l.id; O.cur = l.cur; O.grafts = l.grafts; O.pkg = l.grafts > 3800 ? 'combo' : l.pkg; O.lang = l.lang === 'AR' ? 'EN' : l.lang; } }
    if (!O.lead) { const l = S.leads.find(x => x.stage === 'analysis' && x.country !== 'TR') || S.leads[0]; O.lead = l.id; O.cur = l.cur; O.grafts = l.grafts; O.lang = l.lang === 'AR' ? 'EN' : l.lang; }
    const l = S.leads.find(x => x.id === O.lead);
    el.innerHTML = `<div class="grid" style="grid-template-columns:420px 1fr;align-items:start">
      <div class="card"><div class="hd"><h3>Teklif ayarları</h3></div><div class="bd">
        <div class="fld"><label>Hasta / lead</label><select class="inp" onchange="XP.of('lead',this.value,1)">${S.leads.filter(x => !['done', 'lost'].includes(x.stage)).slice(0, 60).map(x => `<option value="${x.id}" ${x.id === O.lead ? 'selected' : ''}>${XP.flagTxt(x.country)} · ${e(x.name)} · ${x.id}</option>`).join('')}</select></div>
        <div class="fld"><label>Paket</label><select class="inp" onchange="XP.of('pkg',this.value)">${S.packages.map(p => `<option value="${p.id}" ${p.id === O.pkg ? 'selected' : ''}>${p.name}</option>`).join('')}</select></div>
        <div class="grid g2" style="gap:12px"><div class="fld"><label>Greft sayısı</label><input class="inp" type="number" step="100" value="${O.grafts}" onchange="XP.of('grafts',+this.value)"></div>
        <div class="fld"><label>Para birimi</label><div class="seg">${['EUR', 'USD', 'GBP', 'TRY'].map(c => `<button class="${O.cur === c ? 'on' : ''}" onclick="XP.of('cur','${c}')">${XP.sym[c]}</button>`).join('')}</div></div></div>
        <div class="fld"><label>Ek hizmetler</label>${S.addons.map(a => `<label class="row small" style="padding:5px 0;gap:8px"><input type="checkbox" ${O.add.includes(a.id) ? 'checked' : ''} onchange="XP.ofAdd('${a.id}',this.checked)"> ${a.name}<span class="sp"></span><span class="muted">${a.incl ? 'Dahil' : '+' + XP.money(a.price[O.cur], O.cur)}</span></label>`).join('')}</div>
        <div class="grid g2" style="gap:12px"><div class="fld"><label>İndirim %</label><input class="inp" type="number" value="${O.disc}" min="0" max="30" onchange="XP.of('disc',+this.value)"></div>
        <div class="fld"><label>Teklif dili</label><select class="inp" onchange="XP.of('lang',this.value)">${[['TR', 'Türkçe'], ['EN', 'English'], ['DE', 'Deutsch']].map(([k, t]) => `<option value="${k}" ${O.lang === k ? 'selected' : ''}>${t}</option>`).join('')}</select></div></div>
        <div class="note">💱 Güncel kur: 1 € = ₺${S.fx.EUR} · 1 $ = ₺${S.fx.USD} · 1 £ = ₺${S.fx.GBP} (otomatik güncellenir)</div>
        ${O.disc > 10 ? '<div class="note" style="margin-top:8px;border-color:var(--orange);color:var(--orange)">⚠ %10 üzeri indirim yönetici onayına düşer.</div>' : ''}
        <div class="row" style="margin-top:14px;gap:8px"><button class="btn wa" style="flex:1;justify-content:center" onclick="XP.sendOffer()">WhatsApp ile gönder</button><button class="btn" onclick="XP.toast('PDF indirildi','teklif-${O.lead}.pdf','⇩')">⇩ PDF</button></div>
      </div></div>
      <div id="pdfPrev"></div></div>${payTrack()}`;
    XP.renderPdf();
  };
  function payTrack() {
    const P = S.patients.filter(XP.inBranch);
    const tot = P.reduce((s, p) => s + XP.toTRY(p.total, p.cur), 0), paid = P.reduce((s, p) => s + XP.toTRY(p.paid, p.cur), 0);
    const open = P.filter(p => p.total - p.paid > 1).sort((a, b) => new Date(a.opDate) - new Date(b.opDate));
    const offers = S.leads.filter(l => l.stage === 'offer' && XP.inBranch(l));
    const due = p => { const d = Math.round((new Date(p.opDate) - Date.now()) / 864e5); return d < 0 ? `<span class="chip r">Op. sonrası · ${-d} gün</span>` : d <= 7 ? `<span class="chip o">Op.'a ${d} gün</span>` : `<span class="chip">Op.'a ${d} gün</span>`; };
    return `<div class="sect-title" style="margin-top:26px"><h2>💳 Ödeme takibi</h2></div>
    <div class="grid g4">
      <div class="card kpi"><div class="lb">Açık teklif</div><div class="vl">${offers.length}</div><div class="tr">${XP.money(offers.reduce((s, l) => s + XP.toTRY(l.value, l.cur), 0))} hacim</div></div>
      <div class="card kpi"><div class="lb">Toplam satış</div><div class="vl">${XP.money(tot)}</div><div class="tr">${P.length} hasta</div></div>
      <div class="card kpi"><div class="lb">Tahsil edilen</div><div class="vl" style="color:var(--green)">${XP.money(paid)}</div><div class="tr">%${Math.round(100 * paid / Math.max(1, tot))} tahsilat oranı</div></div>
      <div class="card kpi"><div class="lb">Kalan bakiye</div><div class="vl" style="color:var(--orange)">${XP.money(tot - paid)}</div><div class="tr"><b>${open.length}</b> hastada açık ödeme</div></div></div>
    <div class="card" style="margin-top:16px"><div class="hd"><h3>Bakiyesi olan hastalar</h3><span class="r small muted">operasyon tarihine göre sıralı</span></div><div class="bd" style="padding:6px 0;overflow:auto"><table class="tb"><thead><tr><th>Hasta</th><th>Operasyon</th><th class="num">Toplam</th><th class="num">Ödenen</th><th class="num">Kalan</th><th>Durum</th><th></th></tr></thead><tbody>
    ${open.slice(0, 12).map(p => `<tr class="cl" onclick="XP.openLead('${p.leadId}','teklif')"><td><div class="row">${XP.av(p.name, 'sm')}<div><b>${e(p.name)}</b> ${XP.flag(p.country)}<div class="small muted">${p.id} · ${XP.branchName(p.branch)}</div></div></div></td><td class="small">${XP.date(p.opDate)}</td><td class="num">${XP.money(p.total, p.cur)}</td><td class="num" style="color:var(--green)">${XP.money(p.paid, p.cur)}</td><td class="num b">${XP.money(p.total - p.paid, p.cur)}</td><td>${due(p)}</td><td><button class="btn sm" onclick="event.stopPropagation();XP.toast('Hatırlatma gönderildi','${e(p.name)} · WhatsApp ödeme hatırlatması','₺')">Hatırlat</button></td></tr>`).join('')}</tbody></table></div></div>`;
  }
  const T = {
    TR: { t: 'SAÇ EKİMİ TEDAVİ TEKLİFİ', to: 'Sayın', item: 'Hizmet', amt: 'Tutar', tot: 'Toplam', inc: 'Pakete dahil olanlar', valid: 'Teklif geçerlilik süresi', days: 'gün', dep: 'Tarih sabitlemek için kapora', g: 'greft', thanks: 'Sizi XPRIME ailesinde ağırlamaktan mutluluk duyarız.', incl: ['Doktor muayenesi & kan tahlili', 'Operasyon günü öğle yemeği', 'Post-op bakım seti & boyun yastığı', '12 ay ücretsiz kontrol', '7/24 hasta koordinatörü'] },
    EN: { t: 'HAIR TRANSPLANT TREATMENT PROPOSAL', to: 'Dear', item: 'Service', amt: 'Amount', tot: 'Total', inc: 'Included in your package', valid: 'Proposal valid for', days: 'days', dep: 'Deposit to secure your date', g: 'grafts', thanks: 'We look forward to welcoming you to the XPRIME family.', incl: ['Doctor consultation & blood test', 'Lunch on operation day', 'Aftercare kit & neck pillow', '12-month free follow-up', '24/7 personal patient coordinator'] },
    DE: { t: 'BEHANDLUNGSANGEBOT HAARTRANSPLANTATION', to: 'Sehr geehrter', item: 'Leistung', amt: 'Betrag', tot: 'Gesamt', inc: 'Im Paket enthalten', valid: 'Angebot gültig für', days: 'Tage', dep: 'Anzahlung zur Terminsicherung', g: 'Grafts', thanks: 'Wir freuen uns, Sie in der XPRIME-Familie begrüßen zu dürfen.', incl: ['Arztberatung & Bluttest', 'Mittagessen am OP-Tag', 'Nachsorge-Set & Nackenkissen', '12 Monate kostenlose Kontrolle', '24/7 persönlicher Patientenkoordinator'] }
  };
  XP.renderPdf = () => {
    const l = S.leads.find(x => x.id === O.lead), t = T[O.lang], c = O.cur;
    const pkg = S.packages.find(p => p.id === O.pkg);
    const base = Math.round(pkg.base[c] * (O.grafts > 3500 ? 1.15 : 1) * (O.grafts > 4500 ? 1.1 : 1));
    const ads = S.addons.filter(a => O.add.includes(a.id));
    const sub = base + ads.reduce((s, a) => s + a.price[c], 0);
    const disc = Math.round(sub * O.disc / 100), tot = sub - disc;
    O.total = tot;
    document.getElementById('pdfPrev').innerHTML = `<div class="pdf">
      <div class="row" style="align-items:flex-start"><div class="row" style="gap:12px">${XP.logo(56)}<div><div class="serif" style="font-size:20px;font-weight:700;color:#0B1640">XPRIME</div><div style="font-size:9px;letter-spacing:.28em;color:#9C7A2E">HAIR TRANSPLANT CLINIC</div></div></div><span class="sp"></span><div style="text-align:right;font-size:11.5px;color:#6B7189">No: TKL-${O.lead.slice(1)}-${new Date().getDate()}<br>${new Date().toLocaleDateString(O.lang === 'TR' ? 'tr-TR' : O.lang === 'DE' ? 'de-DE' : 'en-GB')}</div></div>
      <h2 style="font-size:15px;letter-spacing:.12em;margin:26px 0 4px;color:#0B1640">${t.t}</h2>
      <div style="color:#6B7189">${t.to} ${e(l.name)} ${XP.flag(l.country)}</div>
      <table><thead><tr><th>${t.item}</th><th style="text-align:right">${t.amt}</th></tr></thead><tbody>
        <tr><td><b>${pkg.name}</b> — ${O.grafts.toLocaleString('tr-TR')} ${t.g}</td><td style="text-align:right">${XP.money(base, c)}</td></tr>
        ${ads.map(a => `<tr><td>${a.name}</td><td style="text-align:right">${a.incl ? '<span style="color:#2FA36B;font-weight:700">✓ ' + (O.lang === 'TR' ? 'Dahil' : O.lang === 'DE' ? 'Inklusive' : 'Included') + '</span>' : XP.money(a.price[c], c)}</td></tr>`).join('')}
        ${disc ? `<tr><td>İndirim / Discount (%${O.disc})</td><td style="text-align:right;color:#D9534F">−${XP.money(disc, c)}</td></tr>` : ''}
        <tr><td style="font-size:15px;font-weight:800;border:0;padding-top:14px">${t.tot}</td><td style="text-align:right;font-size:22px;font-weight:800;color:#0B1640;border:0;padding-top:14px">${XP.money(tot, c)}</td></tr></tbody></table>
      <div style="margin-top:18px;padding:14px 16px;background:#F7F2E4;border-radius:10px"><b style="color:#9C7A2E">${t.inc}</b><div style="display:grid;grid-template-columns:1fr 1fr;gap:5px;margin-top:8px">${t.incl.map(i => `<span>✓ ${i}</span>`).join('')}</div></div>
      <div class="row" style="margin-top:16px;font-size:12px;color:#6B7189"><span>${t.valid}: <b>${O.valid} ${t.days}</b></span><span class="sp"></span><span>${t.dep}: <b style="color:#0B1640">${XP.money(c === 'TRY' ? 10000 : 200, c)}</b></span></div>
      <div style="margin-top:22px;padding-top:14px;border-top:1px solid #eee;font-size:11.5px;color:#6B7189;text-align:center">${t.thanks}<br>XPRIME Hair Transplant Clinic</div></div>`;
  };
  XP.of = (k, v, reload) => { O[k] = v; if (reload) { const l = S.leads.find(x => x.id === v); O.cur = l.cur; O.grafts = l.grafts; O.lang = l.lang === 'AR' ? 'EN' : l.lang; } XP.go('offer'); };
  XP.ofAdd = (id, on) => { O.add = on ? [...O.add, id] : O.add.filter(x => x !== id); XP.renderPdf(); };
  XP.sendOffer = () => {
    const l = S.leads.find(x => x.id === O.lead);
    l.stage = 'offer'; l.value = O.total; l.cur = O.cur; l.lastContact = new Date().toISOString();
    l.notes.unshift({ by: XP.user.id, at: new Date().toISOString(), text: `Teklif gönderildi: ${XP.money(O.total, O.cur)} (${O.lang})` });
    XP.save();
    XP.toast('Teklif gönderildi', `${l.name} · ${XP.money(O.total, O.cur)} · PDF WhatsApp'tan iletildi. 48 saat cevap yoksa takip dizisi başlar.`, '📄', '#25D366');
  };

  /* =================== KAMPANYA & TOPLU MESAJ =================== */
  const C = { seg: 'sg3', ch: 'WhatsApp', tpl: 'tp7' };
  function segCount(i) {
    const s = S.segments[i]; const f = XP.segFilter(i);
    if (f) return S.leads.filter(f).length + [41, 63, 0, 0, 22, 30][i];
    if (s.id === 'sg3') return S.patients.filter(p => p.followups.find(x => x.day === 180 && x.status === 'Gecikti')).length + 52;
    if (s.id === 'sg4') return S.patients.filter(p => p.country === 'TR' && p.stage === 'done').length + 212;
    return 0;
  }
  V.campaigns = el => {
    const segs = S.segments.map((s, i) => ({ ...s, n: segCount(i) }));
    const cur = segs.find(s => s.id === C.seg);
    const tpl = S.templates.find(t => t.id === C.tpl);
    const unitCost = C.ch === 'SMS' ? 0.42 : 0.38;
    el.innerHTML = `<div class="grid g3">
      <div class="card kpi gold"><div class="lb">🔁 Geri kazanılan ciro · 90 gün</div><div class="vl">₺4,82 M</div><div class="tr">eski hasta + kayıp lead kampanyalarından</div></div>
      <div class="card kpi"><div class="lb">Gönderilen mesaj · bu ay</div><div class="vl">18.420</div><div class="tr">WhatsApp %71 · SMS %29 · İYS kontrollü</div></div>
      <div class="card kpi"><div class="lb">Kampanya dönüşümü</div><div class="vl">%6,8</div><div class="tr">yanıt %23 · randevu %9</div></div></div>
    <div class="grid" style="grid-template-columns:1fr 1.15fr;margin-top:18px;align-items:start">
      <div class="card"><div class="hd"><h3>1 · Hedef kitle (akıllı segmentler)</h3></div><div class="bd" style="padding-top:10px">
        ${segs.map(s => `<label class="row" style="padding:10px 12px;border:1px solid ${s.id === C.seg ? 'var(--gold)' : 'var(--line)'};background:${s.id === C.seg ? 'rgba(201,162,75,.08)' : 'transparent'};border-radius:11px;margin-bottom:8px;cursor:pointer"><input type="radio" name="sg" ${s.id === C.seg ? 'checked' : ''} onchange="XP.cmp('seg','${s.id}')"><div style="flex:1"><b class="small">${s.name}</b><div class="small muted">Potansiyel: ${s.pot}</div></div><span class="chip y">${s.n} kişi</span></label>`).join('')}
        <button class="btn sm" onclick="XP.toast('Segment oluşturucu','Ülke, dil, şube, işlem, tarih, harcama, etiket ve aşamaya göre filtreleyin','⚙')">＋ Özel segment oluştur</button></div></div>
      <div class="card"><div class="hd"><h3>2 · Mesaj & kanal</h3></div><div class="bd">
        <div class="row" style="gap:10px;margin-bottom:12px"><div class="seg">${['WhatsApp', 'SMS', 'E-posta'].map(c => `<button class="${C.ch === c ? 'on' : ''}" onclick="XP.cmp('ch','${c}')">${c}</button>`).join('')}</div><select class="inp" style="height:34px" onchange="XP.cmp('tpl',this.value)">${S.templates.map(t => `<option value="${t.id}" ${t.id === C.tpl ? 'selected' : ''}>${t.name} · ${t.ch}</option>`).join('')}</select></div>
        <textarea class="inp" rows="4" id="cmpTxt">${e(tpl.text)}</textarea>
        <div class="small muted" style="margin-top:6px">Değişkenler: {ad} {tarih} {saat} {sube} {greft} · Hasta diline otomatik çeviri ✓ · Ret linki ✓</div>
        <div class="row" style="margin-top:14px;gap:16px;align-items:flex-start">
          <div style="width:230px;background:#E7DED0;border-radius:18px;padding:12px;flex:none"><div style="background:#fff;border-radius:12px 12px 12px 3px;padding:9px 11px;font-size:12px;line-height:1.45;box-shadow:0 1px 1px rgba(0,0,0,.1)">${e(tpl.text.replace('{ad}', 'Mehmet').replace('{tarih}', '20 Ara').replace('{saat}', '11:00').replace('{sube}', 'Eskişehir'))}<div style="text-align:right;font-size:10px;color:#999">10:30</div></div></div>
          <div style="flex:1">${[['Alıcı', cur.n + ' kişi'], ['İYS izni olmayan (çıkarıldı)', Math.round(cur.n * .08) + ' kişi'], ['Gönderilecek', Math.round(cur.n * .92) + ' kişi'], ['Tahmini maliyet', XP.money(Math.round(cur.n * .92 * unitCost * 100) / 100, 'TRY', 2)], ['Tahmini dönüş', '~' + Math.max(1, Math.round(cur.n * .92 * .068)) + ' randevu']].map(r => `<div class="row small" style="padding:5px 0;border-bottom:1px solid var(--line-2)"><span class="muted">${r[0]}</span><span class="sp"></span><b>${r[1]}</b></div>`).join('')}
          <div class="fld" style="margin-top:12px"><label>Gönderim zamanı</label><select class="inp"><option>Hemen</option><option>Yarın 10:30 (en yüksek okunma saati)</option><option>Hasta saat dilimine göre 11:00</option></select></div></div></div>
        <div class="row" style="margin-top:14px;gap:8px"><button class="btn" onclick="XP.toast('Test mesajı','Kendi numaranıza gönderildi','✓')">Test gönder</button><span class="sp"></span><button class="btn gold" onclick="XP.launchCmp(${cur.n})">🚀 Kampanyayı başlat</button></div></div></div></div>
    <div class="card" style="margin-top:18px"><div class="hd"><h3>Geçmiş kampanyalar</h3></div><div class="bd" style="padding:6px 0;overflow:auto"><table class="tb"><thead><tr><th>Kampanya</th><th>Kanal</th><th class="num">Gönderim</th><th class="num">Okunma</th><th class="num">Yanıt</th><th class="num">Randevu</th><th class="num">Ciro</th><th class="num">Mesaj maliyeti</th></tr></thead><tbody>
      ${[['PRP Kış Kampanyası · eski hastalar', 'WhatsApp', 1840, 92, 27, 141, 1269000], ['6. ay kontrol daveti', 'SMS', 620, 88, 34, 188, 0], ['Kayıp lead geri kazanım · Kasım', 'WhatsApp', 412, 94, 19, 31, 2318000], ['Sakal ekimi · Eskişehir yerel', 'SMS', 2300, 81, 6, 44, 1430000], ['Arkadaşını getir · referans', 'WhatsApp', 980, 90, 15, 38, 1885000]].map(r => `<tr><td><b>${r[0]}</b></td><td>${r[1]}</td><td class="num">${r[2].toLocaleString('tr-TR')}</td><td class="num">%${r[3]}</td><td class="num">%${r[4]}</td><td class="num b">${r[5]}</td><td class="num">${r[6] ? XP.money(r[6]) : '—'}</td><td class="num"><span class="chip ${r[6] ? 'g' : ''}">${XP.money(r[2] * .4)}</span></td></tr>`).join('')}</tbody></table></div></div>`;
  };
  XP.cmp = (k, v) => { C[k] = v; XP.refresh(); };
  XP.launchCmp = n => XP.toast('Kampanya kuyruğa alındı', `${Math.round(n * .92)} kişiye gönderim başladı · hız: 40 mesaj/dk (WhatsApp kalite skoru korunur)`, '🚀', '#C9A24B');

  /* =================== OTOMASYONLAR =================== */
  V.automations = el => {
    el.innerHTML = `<div class="row" style="margin-bottom:16px"><div class="note" style="flex:1">⚙ Otomasyonlar 7/24 çalışır: lead karşılama, teklif takibi, post-op bakım, geri kazanım ve ek satış. Her akış hasta diline göre mesaj gönderir ve İYS/KVKK iznini kontrol eder.</div><button class="btn gold" style="margin-left:12px" onclick="XP.flowModal()">＋ Yeni otomasyon</button></div>
    <div class="grid g2">${S.automations.map(a => `<div class="card"><div class="hd"><h3>${e(a.name)}</h3><span class="r"><span class="chip ${a.on ? 'g' : ''}">${a.on ? 'Aktif' : 'Kapalı'}</span><button class="sw ${a.on ? 'on' : ''}" onclick="XP.togAuto('${a.id}')"></button></span></div><div class="bd">
      <div class="flow"><span class="nd trg">⚡ ${e(a.trigger)}</span>${a.actions.map(x => `<span class="ar">➜</span><span class="nd">${e(x)}</span>`).join('')}</div>
      <div class="row small" style="margin-top:12px;gap:16px"><span class="muted">Çalışma: <b style="color:var(--text)">${a.runs.toLocaleString('tr-TR')}</b></span><span class="muted">Sonuç: <b style="color:var(--green)">${e(a.conv)}</b></span><span class="sp"></span><button class="btn sm" onclick="XP.flowModal('${a.id}')">Düzenle</button></div></div></div>`).join('')}</div>`;
  };
  XP.togAuto = id => { const a = S.automations.find(x => x.id === id); a.on = !a.on; XP.save(); XP.refresh(); XP.toast(a.on ? 'Otomasyon açıldı' : 'Otomasyon durduruldu', a.name, a.on ? '▶' : '⏸'); };
  XP.flowModal = id => {
    const a = S.automations.find(x => x.id === id) || { name: 'Yeni otomasyon', trigger: 'Lead aşaması "Teklif Gönderildi" oldu', actions: ['24 saat bekle', 'WhatsApp şablonu gönder'] };
    XP.modal(`<div class="mh"><h3>Otomasyon düzenleyici</h3><span class="sp"></span><button class="btn ghost" onclick="XP.closeModal()">✕</button></div><div class="mb">
      <div class="fld"><label>Ad</label><input class="inp" value="${e(a.name)}"></div>
      <div class="fld"><label>Tetikleyici</label><select class="inp">${['Yeni lead geldi (Meta/Google/TikTok/Web)', 'Lead aşaması değişti', 'Teklif gönderildi + X saat cevap yok', 'Operasyon tamamlandı', 'Randevuya gelmedi', 'Ödeme vadesi yaklaştı', 'Doğum günü', 'Kaybedildi + X gün'].map(t => `<option>${t}</option>`).join('')}</select></div>
      <label class="small muted b" style="text-transform:uppercase;letter-spacing:.06em">Adımlar</label>
      ${a.actions.map((x, i) => `<div class="step"><span class="n">${i + 1}</span><input class="inp" value="${e(x)}"></div>`).join('')}
      <div class="row wrap" style="gap:6px;margin-top:8px">${['＋ Bekle', '＋ WhatsApp', '＋ SMS', '＋ E-posta', '＋ Görev ata', '＋ Aşama değiştir', '＋ Etiket', '＋ YZ çağrı', '＋ Koşul (eğer/değilse)'].map(b => `<button class="btn sm">${b}</button>`).join('')}</div></div>
      <div class="mf"><button class="btn" onclick="XP.closeModal()">Vazgeç</button><button class="btn pri" onclick="XP.closeModal();XP.toast('Otomasyon kaydedildi','Akış yayında','✓')">Kaydet & yayınla</button></div>`, true);
  };

  /* =================== TRANSFER & KONAKLAMA =================== */
  V.transfers = el => {
    const days = [-1, 0, 1, 2, 3, 4, 5, 6];
    el.innerHTML = `<div class="grid g4">
      <div class="card kpi"><div class="lb">Bugün transfer</div><div class="vl">${S.transfers.filter(t => t.day === 0).length}</div><div class="tr">${S.transfers.filter(t => t.day === 0 && t.status === 'Yolda').length} araç yolda</div></div>
      <div class="card kpi"><div class="lb">Otelde konaklayan</div><div class="vl">11</div><div class="tr">4 anlaşmalı otel</div></div>
      <div class="card kpi"><div class="lb">Bu hafta gelecek</div><div class="vl">${S.transfers.filter(t => t.kind.startsWith('Havalimanı') && t.day > 0).length}</div><div class="tr">uluslararası hasta</div></div>
      <div class="card kpi"><div class="lb">Uçuş takibi</div><div class="vl" style="color:var(--orange)">1</div><div class="tr">rötar uyarısı (PC 1176 +45 dk)</div></div></div>
    <div class="card" style="margin-top:18px"><div class="hd"><h3>Günlük operasyon listesi</h3><span class="r"><button class="btn sm" onclick="XP.toast('Şoför listesi gönderildi','Yarınki program 3 şoföre WhatsApp\\'tan iletildi','🚐')">🚐 Şoförlere gönder</button><button class="btn sm" onclick="XP.toast('Otel listesi gönderildi','Check-in listesi otellere e-postalandı','🏨')">🏨 Otellere gönder</button></span></div>
    <div class="bd" style="padding:6px 0;overflow:auto"><table class="tb"><thead><tr><th>Gün · Saat</th><th>Hasta</th><th>Güzergâh</th><th>Uçuş</th><th>Otel</th><th>Şoför / Araç</th><th>Tercüman</th><th>Durum</th></tr></thead><tbody>
    ${S.transfers.map(t => `<tr><td><b>${t.day === 0 ? 'Bugün' : t.day === 1 ? 'Yarın' : t.day < 0 ? 'Dün' : new Date(Date.now() + t.day * DAY).toLocaleDateString('tr-TR', { weekday: 'short', day: 'numeric' })}</b> ${t.time}</td><td>${XP.flag(t.country)} ${e(t.patient)} <span class="small muted">· ${t.pax} kişi</span></td><td>${t.kind} <span class="chip">${t.airport}</span></td><td class="small">${t.flight}${t.flight.startsWith('PC') ? ' <span class="chip o">+45 dk</span>' : ''}</td><td class="small">${e(t.hotel)}</td><td class="small">${t.driver}</td><td class="small">${t.interpreter}</td><td><span class="chip ${t.status === 'Tamamlandı' ? 'g' : t.status === 'Yolda' ? 'b' : ''}">${t.status === 'Yolda' ? '🚐 ' : ''}${t.status}</span></td></tr>`).join('')}</tbody></table></div></div>
    <div class="grid g3" style="margin-top:18px">${[['Hilton Bomonti', 5, 4, '€89'], ['Radisson Blu Şişli', 4, 3, '€74'], ['Ramada Plaza', 2, 2, '€61']].map(h => `<div class="card"><div class="bd"><div class="row"><b>🏨 ${h[0]}</b><span class="sp"></span><span class="chip y">${h[3]}/gece</span></div><div class="small muted" style="margin:6px 0 10px">Anlaşmalı · ${h[1]} oda bloke · ${h[2]} dolu</div><div class="bar"><i style="width:${100 * h[2] / h[1]}%"></i></div></div></div>`).join('')}</div>`;
  };

  /* =================== STOK =================== */
  V.stock = el => {
    const low = S.stock.filter(s => s.qty < s.min);
    el.innerHTML = `${low.length ? `<div class="note" style="border-color:var(--orange);background:rgba(224,138,46,.08);margin-bottom:16px">⚠ <b>${low.length} kalem kritik seviyenin altında:</b> ${low.map(s => s.name).join(', ')}. <a style="cursor:pointer;font-weight:700;color:var(--gold-dark)" onclick="XP.toast('Sipariş taslağı','Tedarikçiye ${low.length} kalemlik sipariş e-postası hazırlandı','📦')">Sipariş taslağı oluştur →</a></div>` : ''}
    <div class="card"><div class="hd"><h3>Sarf malzeme & stok</h3><span class="r small muted">Operasyon tamamlandığında greft sayısına göre otomatik düşer</span></div><div class="bd" style="padding:6px 0;overflow:auto"><table class="tb"><thead><tr><th>Ürün</th><th>Şube</th><th class="num">Stok</th><th>Seviye</th><th class="num">Birim maliyet</th><th class="num">Stok değeri</th><th></th></tr></thead><tbody>
    ${S.stock.map(s => `<tr><td><b>${s.name}</b></td><td>${XP.branchName(s.branch)}</td><td class="num b" style="color:${s.qty < s.min ? 'var(--red)' : ''}">${s.qty} ${s.unit}</td><td style="width:180px"><div class="bar"><i style="width:${Math.min(100, 100 * s.qty / (s.min * 2))}%;background:${s.qty < s.min ? 'var(--red)' : ''}"></i></div><div class="small muted">min ${s.min}</div></td><td class="num">${XP.money(s.cost)}</td><td class="num">${XP.money(s.qty * s.cost)}</td><td><button class="btn sm" onclick="XP.stockIn('${s.id}')">＋ Giriş</button></td></tr>`).join('')}</tbody></table></div></div>
    <div class="card" style="margin-top:18px"><div class="hd"><h3>Operasyon başı maliyet analizi</h3></div><div class="bd">${XP.chart.bars([{ l: 'Safir uç', v: 850 }, { l: 'Punch', v: 420 }, { l: 'Solüsyon', v: 620 }, { l: 'Anestezi', v: 290 }, { l: 'Bakım seti', v: 210 }, { l: 'Yastık', v: 160 }, { l: 'Diğer', v: 380 }], { h: 200, color: '#2A3F9E', fmt: v => '₺' + Math.round(v) })}<div class="small muted" style="margin-top:6px">Ortalama sarf maliyeti: <b>₺2.930 / operasyon</b> · kârlılık raporuna otomatik yansır.</div></div></div>`;
  };
  XP.stockIn = id => { const s = S.stock.find(x => x.id === id); s.qty += s.min; XP.save(); XP.refresh(); XP.toast('Stok girişi', `${s.name} +${s.min} ${s.unit}`, '📦'); };

  /* =================== ÖN MUHASEBE =================== */
  let finTab = 'ozet';
  V.finance = el => {
    const tx = S.tx.filter(XP.inBranch);
    const ms = new Date(U.today0.getFullYear(), U.today0.getMonth(), 1);
    const m = tx.filter(t => new Date(t.date) >= ms);
    const inc = m.filter(t => t.type === 'Gelir').reduce((s, t) => s + XP.toTRY(t.amount, t.cur), 0) + (XP.branch === 'all' ? 2850000 : 640000);
    const exp = m.filter(t => t.type === 'Gider').reduce((s, t) => s + t.amount, 0);
    const recv = S.patients.filter(XP.inBranch).reduce((s, p) => s + XP.toTRY(Math.max(0, p.total - p.paid), p.cur), 0);
    const kasa = { TRY: 1284500, EUR: 18640, USD: 7210, GBP: 4980 };
    const months = [], ii = [], oo = [];
    for (let i = 5; i >= 0; i--) { const a = new Date(U.today0.getFullYear(), U.today0.getMonth() - i, 1), b = new Date(U.today0.getFullYear(), U.today0.getMonth() - i + 1, 1); months.push(a.toLocaleDateString('tr-TR', { month: 'short' })); ii.push(tx.filter(t => t.type === 'Gelir' && new Date(t.date) >= a && new Date(t.date) < b).reduce((s, t) => s + XP.toTRY(t.amount, t.cur), 0) + 2.4e6 + i * 1.1e5); oo.push(tx.filter(t => t.type === 'Gider' && new Date(t.date) >= a && new Date(t.date) < b).reduce((s, t) => s + t.amount, 0)); }
    el.innerHTML = `<div class="grid g4">
      <div class="card kpi gold"><div class="lb">Bu ay gelir</div><div class="vl">${XP.money(inc)}</div><div class="tr">dövizler güncel kurla ₺</div></div>
      <div class="card kpi"><div class="lb">Bu ay gider</div><div class="vl">${XP.money(exp)}</div><div class="tr">reklam %${Math.round(100 * m.filter(t => t.cat === 'Reklam').reduce((s, t) => s + t.amount, 0) / Math.max(1, exp))} pay</div></div>
      <div class="card kpi"><div class="lb">Net kâr (tahmini)</div><div class="vl" style="color:var(--green)">${XP.money(inc - exp)}</div><div class="tr">marj %${Math.round(100 * (inc - exp) / inc)}</div></div>
      <div class="card kpi"><div class="lb">Bekleyen tahsilat</div><div class="vl" style="color:var(--orange)">${XP.money(recv)}</div><div class="tr">${S.patients.filter(p => p.total > p.paid).length} hasta · ödeme linkleri hazır</div></div></div>
    <div class="tabs" style="margin-top:18px">${[['ozet', 'Gelir-Gider'], ['kasa', 'Kasa & Döviz'], ['hareket', 'Hareketler'], ['prim', 'Temsilci Primleri'], ['fatura', 'Fatura']].map(([k, t]) => `<button class="${finTab === k ? 'on' : ''}" onclick="XP.finTab('${k}')">${t}</button>`).join('')}<span class="sp"></span><button class="btn sm gold" style="margin:6px 0" onclick="XP.expModal()">＋ Gelir / Gider ekle</button></div>
    <div id="finBody"></div>`;
    const B = el.querySelector('#finBody');
    if (finTab === 'ozet') B.innerHTML = `<div class="grid g21"><div class="card"><div class="hd"><h3>6 aylık gelir / gider</h3><div class="r legend"><span><i style="background:#C9A24B"></i>Gelir</span><span><i style="background:#2A3F9E"></i>Gider</span></div></div><div class="bd">${XP.chart.bars(months.map((l, i) => ({ l, v: ii[i], v2: oo[i] })), { color: '#C9A24B', color2: '#2A3F9E', h: 240 })}</div></div>
      <div class="card"><div class="hd"><h3>Gider dağılımı · bu ay</h3></div><div class="bd">${['Personel', 'Reklam', 'Konaklama', 'Kira', 'Prim', 'Sarf Malzeme', 'Transfer'].map((c, i) => { const v = m.filter(t => t.cat === c).reduce((s, t) => s + t.amount, 0); return `<div style="margin-bottom:9px"><div class="row small"><span>${c}</span><span class="sp"></span><b>${XP.money(v)}</b></div><div class="bar"><i style="width:${100 * v / Math.max(1, exp)}%;background:${['#2A3F9E', '#C9A24B', '#7B5CE0', '#55B4E8', '#E0789A', '#2FA36B', '#F0A35E'][i]}"></i></div></div>`; }).join('')}</div></div></div>`;
    else if (finTab === 'kasa') B.innerHTML = `<div class="grid g4">${Object.entries(kasa).map(([c, v]) => `<div class="card kpi"><div class="lb">${c} kasası</div><div class="vl">${XP.money(v, c)}</div><div class="tr">${c === 'TRY' ? 'Banka + nakit' : '≈ ' + XP.money(v * S.fx[c])}</div></div>`).join('')}</div>
      <div class="card" style="margin-top:16px"><div class="hd"><h3>Şube kasaları</h3></div><div class="bd" style="padding:6px 0"><table class="tb"><thead><tr><th>Şube</th><th class="num">Nakit ₺</th><th class="num">POS ₺</th><th class="num">Döviz (₺ karşılığı)</th><th>Gün sonu</th></tr></thead><tbody>${S.branches.map((b, i) => `<tr><td><b>${b.name}</b></td><td class="num">${XP.money([84200, 41500, 52800, 18900][i])}</td><td class="num">${XP.money([412000, 168000, 221000, 64000][i])}</td><td class="num">${XP.money([1520000, 0, 86000, 0][i])}</td><td>${i < 3 ? '<span class="chip g">Kapatıldı ✓</span>' : '<button class="btn sm">Gün sonu al</button>'}</td></tr>`).join('')}</tbody></table></div></div>`;
    else if (finTab === 'hareket') B.innerHTML = `<div class="card"><div class="bd" style="padding:6px 0;overflow:auto"><table class="tb"><thead><tr><th>Tarih</th><th>Tür</th><th>Kategori</th><th>Açıklama</th><th>Yöntem</th><th>Şube</th><th class="num">Tutar</th><th class="num">₺ karşılığı</th></tr></thead><tbody>${tx.slice(0, 60).map(t => `<tr><td>${XP.date(t.date)}</td><td><span class="chip ${t.type === 'Gelir' ? 'g' : 'r'}">${t.type}</span></td><td>${t.cat}</td><td>${e(t.desc)}</td><td class="small">${t.method}</td><td class="small">${XP.branchName(t.branch)}</td><td class="num b" style="color:${t.type === 'Gelir' ? 'var(--green)' : 'var(--red)'}">${t.type === 'Gelir' ? '+' : '−'}${XP.money(t.amount, t.cur)}</td><td class="num muted">${XP.money(XP.toTRY(t.amount, t.cur))}</td></tr>`).join('')}</tbody></table></div></div>`;
    else if (finTab === 'prim') B.innerHTML = `<div class="card"><div class="hd"><h3>Prim hesabı · bu ay</h3><span class="r small muted">Kural: tahsil edilen operasyon cirosunun %3'ü + hedef aşımında %1 bonus</span></div><div class="bd" style="padding:6px 0"><table class="tb"><thead><tr><th>Temsilci</th><th class="num">Satış</th><th class="num">Tahsil edilen</th><th>Hedef</th><th class="num">Prim</th></tr></thead><tbody>${S.users.filter(u => u.role === 'Satış Temsilcisi').map((u, i) => { const c = [2140000, 1860000, 980000, 760000][i] || 500000, h = [2000000, 2000000, 1200000, 900000][i] || 800000; return `<tr><td><div class="row">${XP.av(u.name, 'sm', u.color)} ${u.name}</div></td><td class="num">${[14, 11, 9, 7][i]}</td><td class="num">${XP.money(c)}</td><td style="width:200px"><div class="bar"><i style="width:${Math.min(100, 100 * c / h)}%"></i></div><div class="small muted">%${Math.round(100 * c / h)} · hedef ${XP.money(h)}</div></td><td class="num b">${XP.money(c * .03 + (c > h ? c * .01 : 0))}</td></tr>`; }).join('')}</tbody></table></div></div>`;
    else B.innerHTML = `<div class="grid g2"><div class="card"><div class="hd"><h3>e-Fatura / e-Arşiv</h3><span class="r chip o">Entegratör bağlantısı bekliyor</span></div><div class="bd small" style="line-height:1.7">Tahsilat kaydedildiğinde e-Arşiv fatura otomatik oluşturulur ve hastaya e-posta ile gönderilir. Yurt dışı hastalar için döviz cinsinden fatura + günün TCMB kuru işlenir. Entegratör bilgileri girildiğinde canlıya alınır.<div style="margin-top:12px"><button class="btn sm pri" onclick="XP.go('integrations')">Entegrasyonu kur →</button></div></div></div>
      <div class="card"><div class="hd"><h3>Son faturalar</h3></div><div class="bd" style="padding:6px 0"><table class="tb"><tbody>${S.tx.filter(t => t.type === 'Gelir').slice(0, 6).map((t, i) => `<tr><td class="small">XPR2026${String(1840 - i).padStart(6, '0')}</td><td class="small">${e(t.desc.split(' · ')[0])}</td><td class="num">${XP.money(t.amount, t.cur)}</td><td><span class="chip g">e-Arşiv</span></td></tr>`).join('')}</tbody></table></div></div></div>`;
  };
  XP.finTab = k => { finTab = k; XP.refresh(); };
  XP.expModal = () => XP.modal(`<div class="mh"><h3>Gelir / gider kaydı</h3><span class="sp"></span><button class="btn ghost" onclick="XP.closeModal()">✕</button></div><div class="mb"><div class="grid g2" style="gap:12px">
    <div class="fld"><label>Tür</label><select class="inp" id="exT"><option>Gider</option><option>Gelir</option></select></div><div class="fld"><label>Kategori</label><select class="inp" id="exC">${['Reklam', 'Personel', 'Kira', 'Konaklama', 'Transfer', 'Sarf Malzeme', 'Prim', 'Diğer'].map(c => `<option>${c}</option>`).join('')}</select></div>
    <div class="fld"><label>Tutar (₺)</label><input class="inp" id="exA" value="18500"></div><div class="fld"><label>Şube</label><select class="inp" id="exB">${S.branches.map(b => `<option value="${b.id}">${b.name}</option>`).join('')}</select></div></div>
    <div class="fld"><label>Açıklama</label><input class="inp" id="exD" value="Instagram reklam harcaması"></div><div class="note">📎 Fiş/fatura fotoğrafı ekleyebilirsiniz; tutar ve tarih otomatik okunur.</div></div>
    <div class="mf"><button class="btn" onclick="XP.closeModal()">Vazgeç</button><button class="btn pri" onclick="XP.saveExp()">Kaydet</button></div>`);
  XP.saveExp = () => { const g = k => document.getElementById(k).value; S.tx.unshift({ id: 'F' + Date.now(), date: new Date().toISOString(), type: g('exT'), cat: g('exC'), desc: g('exD'), amount: +g('exA'), cur: 'TRY', method: 'Havale/EFT', branch: g('exB') }); XP.save(); XP.closeModal(); finTab = 'hareket'; XP.refresh(); XP.toast('Kaydedildi', g('exT') + ' · ' + XP.money(+g('exA')), '✓'); };

  /* =================== RAPORLAR / REKLAM ROI =================== */
  V.reports = el => {
    const rows = S.campaigns.map(c => {
      const ls = S.leads.filter(l => l.campaign === c.id);
      const won = ls.filter(l => ['deposit', 'scheduled', 'done'].includes(l.stage));
      const rev = won.reduce((s, l) => s + XP.toTRY(l.value, l.cur), 0) * 4.2;
      const spendTRY = c.spend * S.fx.EUR;
      const nL = ls.length * 6 + 12, nW = won.length * 4 + 1;
      return { c, nL, nW, rev, spendTRY, cpl: spendTRY / nL, cac: spendTRY / nW, roas: rev / spendTRY };
    }).sort((a, b) => b.roas - a.roas);
    const tot = rows.reduce((s, r) => ({ sp: s.sp + r.spendTRY, rev: s.rev + r.rev, l: s.l + r.nL, w: s.w + r.nW }), { sp: 0, rev: 0, l: 0, w: 0 });
    el.innerHTML = `<div class="grid g4">
      <div class="card kpi gold"><div class="lb">ROAS (reklam getirisi)</div><div class="vl">${(tot.rev / tot.sp).toFixed(1)}x</div><div class="tr">₺1 reklam → ₺${(tot.rev / tot.sp).toFixed(1)} ciro</div></div>
      <div class="card kpi"><div class="lb">Reklam harcaması · 30 gün</div><div class="vl">${XP.money(tot.sp)}</div><div class="tr">Meta · Google · TikTok otomatik çekilir</div></div>
      <div class="card kpi"><div class="lb">Lead başı maliyet (CPL)</div><div class="vl">${XP.money(tot.sp / tot.l)}</div><div class="tr">${tot.l} lead</div></div>
      <div class="card kpi"><div class="lb">Hasta başı maliyet (CAC)</div><div class="vl">${XP.money(tot.sp / tot.w)}</div><div class="tr">${tot.w} kapanan satış</div></div></div>
    <div class="card" style="margin-top:18px"><div class="hd"><h3>Kampanya bazlı gerçek getiri</h3><span class="r small muted">Satış verisi reklam platformlarına geri gönderilir (Conversions API / offline dönüşüm)</span></div><div class="bd" style="padding:6px 0;overflow:auto"><table class="tb"><thead><tr><th>Kampanya</th><th>Platform</th><th>Durum</th><th class="num">Harcama</th><th class="num">Lead</th><th class="num">CPL</th><th class="num">Satış</th><th class="num">CAC</th><th class="num">Ciro</th><th class="num">ROAS</th></tr></thead><tbody>
    ${rows.map(r => `<tr><td><b>${e(r.c.name)}</b></td><td>${XP.srcChip(r.c.source)}</td><td><span class="chip ${r.c.status === 'Aktif' ? 'g' : 'o'}">${r.c.status}</span></td><td class="num">${XP.money(r.spendTRY)}</td><td class="num">${r.nL}</td><td class="num">${XP.money(r.cpl)}</td><td class="num b">${r.nW}</td><td class="num">${XP.money(r.cac)}</td><td class="num">${XP.money(r.rev)}</td><td class="num"><span class="chip ${r.roas > 5 ? 'g' : r.roas > 2.5 ? 'y' : 'r'}">${r.roas.toFixed(1)}x</span></td></tr>`).join('')}</tbody></table></div></div>
    <div class="grid g2" style="margin-top:18px">
      <div class="card"><div class="hd"><h3>Kaynak bazlı satış</h3><span class="r small muted">kapora + operasyon</span></div><div class="bd">${XP.chart.bars(S.sources.map(so => ({ l: so.short, v: S.leads.filter(l => l.source === so.id && ['deposit', 'scheduled', 'done'].includes(l.stage)).length, c: so.color })).filter(x => x.v), { h: 220, fmt: v => Math.round(v) + ' satış' })}</div></div>
      <div class="card"><div class="hd"><h3>Ülke bazlı dönüşüm</h3></div><div class="bd" style="padding:6px 0"><table class="tb"><tbody>${XP.U.countries.map(c => { const ls = S.leads.filter(l => l.country === c.c); const w = ls.filter(l => ['deposit', 'scheduled', 'done'].includes(l.stage)).length; return { c, n: ls.length, w }; }).sort((a, b) => b.n - a.n).map(r => `<tr><td>${XP.flag(r.c.c)} ${r.c.n}</td><td class="num">${r.n} lead</td><td style="width:160px"><div class="bar"><i style="width:${100 * r.w / Math.max(1, r.n)}%"></i></div></td><td class="num b">%${Math.round(100 * r.w / Math.max(1, r.n))}</td></tr>`).join('')}</tbody></table></div></div></div>`;
  };

  /* =================== YZ ÇAĞRI & RESEPSİYON =================== */
  let aiSel = 'C1';
  V.ai = el => {
    const c = S.aiCalls.find(x => x.id === aiSel);
    el.innerHTML = `<div class="note" style="margin-bottom:16px;border-color:var(--gold)">🤖 <b>Opsiyonel modül.</b> Sesli yapay zekâ asistanı (Defne) gelen aramaları 7/24 dört dilde karşılar, fiyat/paket sorularını yanıtlar, randevu verir, lead kartını kendisi açar ve görüşmeyi özetler. Aylık kullanım bazlı ücretlendirilir; istenirse kapatılır.</div>
    <div class="grid g4"><div class="card kpi gold"><div class="lb">Karşılanan çağrı · 30 gün</div><div class="vl">1.142</div><div class="tr">kaçan çağrı: 0</div></div><div class="card kpi"><div class="lb">Mesai dışı çağrı</div><div class="vl">%38</div><div class="tr">eskiden sesli mesaja düşüyordu</div></div><div class="card kpi"><div class="lb">Açılan lead</div><div class="vl">284</div><div class="tr">%61'ine randevu verildi</div></div><div class="card kpi"><div class="lb">Ort. görüşme</div><div class="vl">2:36</div><div class="tr">memnuniyet 4,7/5</div></div></div>
    <div class="grid" style="grid-template-columns:1fr 1.2fr;margin-top:18px;align-items:start">
      <div class="card"><div class="hd"><h3>Son çağrılar</h3></div><div class="bd" style="padding:6px 0">${S.aiCalls.map(x => `<div class="row" style="padding:11px 16px;border-bottom:1px solid var(--line-2);cursor:pointer;background:${x.id === aiSel ? 'var(--soft)' : ''}" onclick="XP.aiSel('${x.id}')"><span class="av sm" style="background:var(--navy-800);color:var(--gold-2)">${x.lang}</span><div style="flex:1;min-width:0"><b class="small">${x.intent}</b><div class="small muted" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${x.result}</div></div><div style="text-align:right"><div class="small">${x.dur}</div><div class="small muted">${XP.ago(new Date(Date.now() + x.at * 60000).toISOString())}</div></div></div>`).join('')}</div></div>
      <div class="card"><div class="hd"><h3>Görüşme dökümü</h3><span class="r"><span class="chip ${c.sentiment === 'Olumlu' ? 'g' : ''}">${c.sentiment}</span><button class="btn sm" onclick="XP.toast('Ses kaydı','Kayıt oynatılıyor (demo)','▶')">▶ Dinle</button></span></div><div class="bd">
        <div class="row small muted" style="margin-bottom:12px">${c.caller} · ${c.dur} · ${c.lang}</div>
        <div style="display:flex;flex-direction:column;gap:8px">${c.transcript.map(([w, t]) => `<div class="bub ${w === 'ai' ? 'out' : 'in'}" style="max-width:85%" ${/[؀-ۿ]/.test(t) ? 'dir="rtl"' : ''}>${w === 'ai' ? '<b style="color:var(--gold-2)">Defne (YZ): </b>' : ''}${e(t)}</div>`).join('')}</div>
        <div class="note" style="margin-top:14px">✅ <b>Sonuç:</b> ${c.result}</div></div></div></div>
    <div class="grid g3" style="margin-top:18px">
      <div class="card"><div class="hd"><h3>Asistan ayarları</h3></div><div class="bd small">${[['Ad & ses', 'Defne · sıcak, profesyonel kadın sesi'], ['Diller', 'TR · EN · DE · AR (otomatik algılar)'], ['Çalışma', '7/24 · mesai içinde 3 çalıştan sonra'], ['Bilgi kaynağı', 'Paketler, fiyat aralıkları, SSS, şube adresleri'], ['Yönlendirme', 'Tıbbi soru → doktor · şikâyet → yönetici']].map(r => `<div class="row" style="padding:6px 0;border-bottom:1px solid var(--line-2)"><span class="muted">${r[0]}</span><span class="sp"></span><b style="text-align:right">${r[1]}</b></div>`).join('')}</div></div>
      <div class="card"><div class="hd"><h3>Yapabildikleri</h3></div><div class="bd small" style="line-height:1.8">✓ Fiyat aralığı & paket bilgisi<br>✓ Şube/saat uygunluğuna göre randevu<br>✓ Lead kartı açma, temsilciye atama<br>✓ Post-op sorularını doktora aktarma<br>✓ Giden arama: no-show, kontrol daveti<br>✓ WhatsApp'tan onay & konum gönderme</div></div>
      <div class="card"><div class="hd"><h3>Canlı dene</h3></div><div class="bd"><div class="small muted" style="margin-bottom:10px">Asistanın bir aramayı nasıl karşıladığını görün.</div><button class="btn gold" style="width:100%;justify-content:center" onclick="XP.aiDemo()">📞 Test çağrısı simüle et</button></div></div></div>`;
  };
  XP.aiSel = id => { aiSel = id; XP.refresh(); };
  XP.aiDemo = () => {
    XP.toast('Gelen çağrı · +90 532 *** ** 44', 'Defne (YZ) karşıladı · dil: Türkçe', '📞', '#C9A24B');
    setTimeout(() => XP.toast('Görüşme sürüyor', '"Bursa şubesinde sakal ekimi için randevu istiyorum"', '🎙', '#C9A24B'), 2200);
    setTimeout(() => { const l = XP.simLead('ai'); XP.toast('Randevu verildi', 'Bursa · Perşembe 14:00 · onay WhatsApp\'tan gitti', '✅', '#2FA36B'); }, 4600);
  };

  /* =================== ENTEGRASYONLAR =================== */
  const intIc = { meta: ['#1877F2', 'f'], google: ['#EA4335', 'G'], tiktok: ['#111', '♪'], web: ['#5C6784', '</>'], wa: ['#25D366', 'WA'], ig: ['linear-gradient(45deg,#F58529,#DD2A7B,#8134AF)', 'IG'], sms: ['#5C6784', 'SMS'], iys: ['#0B6E4F', 'İYS'], inv: ['#9C7A2E', 'e-F'], pay: ['#2A3F9E', '₺'], ai: ['#0B1640', 'YZ'] };
  V.integrations = el => {
    const INT = S.integrations.filter(i => ['meta', 'capi', 'gads', 'gconv', 'tiktok', 'webform', 'ig', 'wa'].includes(i.id)).map(i => ({ ...i, cat: ['wa', 'ig'].includes(i.id) ? 'WhatsApp & Instagram' : 'Reklam lead formları' }));
    const cats = [...new Set(INT.map(i => i.cat))];
    el.innerHTML = `<div class="card" style="margin-bottom:18px;background:linear-gradient(135deg,var(--navy-800),var(--navy-600));color:#fff;border:0"><div class="bd row wrap" style="gap:18px">
      <div style="flex:1;min-width:280px"><div class="serif" style="color:var(--gold-2);font-size:13px">REKLAMDAN CRM'E · 0 SANİYE</div><h2 style="margin:6px 0 8px;font-size:21px">Facebook, Instagram, Google ve TikTok reklam formunu dolduran her kişi anında CRM'e düşer.</h2><div style="color:#C0C7E6;font-size:13px;line-height:1.6">Lead → kaynak ve kampanya etiketiyle kaydedilir → dile göre temsilciye atanır → hasta dilinde WhatsApp karşılaması gider → satış olduğunda reklam platformuna geri bildirilir ve reklamlar "satın alan" kişileri hedeflemeyi öğrenir.</div></div>
      <div class="flow" style="flex:1;min-width:300px"><span class="nd trg">📣 Reklam formu</span><span class="ar">➜</span><span class="nd" style="background:rgba(255,255,255,.1);color:#fff;border-color:rgba(255,255,255,.2)">Webhook</span><span class="ar">➜</span><span class="nd" style="background:rgba(255,255,255,.1);color:#fff;border-color:rgba(255,255,255,.2)">XPRIME CRM</span><span class="ar">➜</span><span class="nd" style="background:rgba(255,255,255,.1);color:#fff;border-color:rgba(255,255,255,.2)">WhatsApp + Temsilci</span><span class="ar">➜</span><span class="nd trg">₺ Satış → CAPI</span>
      <div style="width:100%;margin-top:10px"><button class="btn gold" onclick="XP.simLead('meta')">⚡ Test: Meta'dan lead gönder</button> <button class="btn" style="background:rgba(255,255,255,.1);color:#fff;border-color:rgba(255,255,255,.25)" onclick="XP.simLead('google')">Google'dan test lead</button></div></div></div></div>
    ${cats.map(cat => `<div class="sect-title"><h2>${cat}</h2></div><div class="grid g3" style="margin-bottom:22px">${INT.filter(i => i.cat === cat).map(i => `<div class="card int-card"><div class="int-ic" style="background:${intIc[i.icon][0]}">${intIc[i.icon][1]}</div><div style="flex:1;min-width:0"><div class="row"><b>${i.name}</b></div><div class="small muted" style="margin:3px 0 8px">${i.sub}</div><div class="row" style="gap:8px"><span class="chip ${i.status === 'Bağlı' ? 'g' : i.status === 'Pasif' ? '' : 'o'}">${i.status === 'Bağlı' ? '● ' : ''}${i.status}</span><span class="small muted" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${i.detail}</span><span class="sp"></span><button class="btn sm" onclick="XP.intSetup('${i.id}')">${i.status === 'Bağlı' ? 'Ayarlar' : 'Kur'}</button></div></div></div>`).join('')}</div>`).join('')}`;
  };
  const guides = {
    meta: { steps: ['Meta Business Suite\'te XPRIME Hair sayfasına yönetici olarak giriş yapın.', '"Facebook ile bağlan" butonuna basın ve sayfa + reklam hesabı izinlerini onaylayın (leads_retrieval, pages_manage_metadata).', 'Listeden lead formlarınızı seçin: her formun alanları CRM alanlarıyla otomatik eşleşir.', 'Sistem sayfanıza "leadgen" webhook aboneliği açar; yeni form doldurulduğu anda lead CRM\'e düşer.', '"Test lead gönder" ile Meta\'nın Lead Ads Testing Tool\'undan deneme yapın.'], webhook: true, map: [['full_name', 'Ad Soyad'], ['phone_number', 'Telefon (E.164)'], ['email', 'E-posta'], ['country', 'Ülke → dil + temsilci'], ['hair_loss_level', 'Norwood'], ['ad_name / campaign_name', 'Kampanya etiketi']] },
    capi: { steps: ['Meta Events Manager\'da pikselinizi seçin, "Conversions API" erişim anahtarı oluşturun.', 'Anahtarı aşağıya yapıştırın.', 'Olay eşleştirme: Lead → "Lead", Kapora → "Purchase (deposit)", Operasyon → "Purchase".', 'Satış olduğunda olay, lead\'in Meta lead_id\'si ile gönderilir; Meta optimizasyonu satın alan kitleye göre öğrenir.'], key: 'EAAG••••••••••••••••••Zx9' },
    gads: { steps: ['Google Ads → Öğeler → Potansiyel müşteri formu → "Webhook entegrasyonu"na gidin.', 'Aşağıdaki Webhook URL\'sini ve anahtarı yapıştırın.', '"Test verisi gönder"e basın; CRM\'de test lead görünür.', 'GCLID otomatik saklanır; satış olduğunda offline dönüşüm olarak Google Ads\'e yüklenir.'], webhook: true, map: [['FULL_NAME', 'Ad Soyad'], ['PHONE_NUMBER', 'Telefon'], ['EMAIL', 'E-posta'], ['gcl_id', 'GCLID (dönüşüm için)'], ['campaign_id', 'Kampanya']] },
    wa: { steps: ['Meta Business hesabınızda WhatsApp Business Platform (Cloud API) numaranızı doğrulayın.', 'Kalıcı erişim anahtarı ve Phone Number ID\'yi girin.', 'Mesaj şablonları (karşılama, randevu, ödeme, post-op) Meta onayına gönderilir.', 'Tüm temsilciler aynı numaradan, kendi ekranından yazışır; hiçbir sohbet kişisel telefonda kalmaz.'], key: 'Phone Number ID: 1048••••••2217' },
    sms: { steps: ['SMS sağlayıcınızı seçin (Netgsm, İletimerkezi, Mutlucell…).', 'API kullanıcı adı / şifre ve onaylı başlığınızı (XPRIMEHAIR) girin.', 'İYS entegrasyonu açıkken ticari iletiler yalnız izinli numaralara gider.'], key: 'Başlık: XPRIMEHAIR' }
  };
  XP.intSetup = id => {
    const i = S.integrations.find(x => x.id === id);
    const g = guides[id] || { steps: ['Sağlayıcı panelinden API bilgilerini alın.', 'Bilgileri aşağıya girin ve "Bağlantıyı test et"e basın.', 'Test başarılı olduğunda entegrasyon canlıya alınır.'], key: '' };
    const hook = 'https://api.xprimehair-crm.app/hooks/' + id + '/a7f3c91e';
    XP.drawer(`<div class="dh" style="position:relative"><button class="x" onclick="XP.closeAll()">✕</button><div class="row" style="gap:14px"><div class="int-ic" style="background:${intIc[i.icon][0]};width:52px;height:52px">${intIc[i.icon][1]}</div><div><h2 style="margin:0;font-size:20px">${i.name}</h2><div style="color:#C0C7E6;font-size:13px">${i.sub}</div></div></div></div>
      <div class="db"><div class="row" style="margin-bottom:16px"><span class="chip ${i.status === 'Bağlı' ? 'g' : 'o'}">${i.status}</span><span class="sp"></span><button class="sw ${i.status === 'Bağlı' ? 'on' : ''}" onclick="XP.togInt('${id}')"></button></div>
      <div class="card"><div class="hd"><h3>Kurulum adımları</h3></div><div class="bd">${g.steps.map((s, k) => `<div class="step"><span class="n">${k + 1}</span><div class="small" style="line-height:1.6">${s}</div></div>`).join('')}</div></div>
      ${g.webhook ? `<div class="card" style="margin-top:14px"><div class="hd"><h3>Webhook bilgileri</h3></div><div class="bd"><div class="fld"><label>Webhook URL</label><div class="row"><input class="inp" value="${hook}" readonly><button class="btn sm" onclick="XP.toast('Kopyalandı','Webhook URL panoya kopyalandı','⧉')">Kopyala</button></div></div><div class="fld"><label>Doğrulama anahtarı (verify token)</label><input class="inp" value="xp_vt_••••••••••••3e1" readonly></div>
        <div class="small muted b" style="margin:10px 0 6px">Örnek gelen veri</div><div class="code">{
  "source": "${id === 'gads' ? 'google_ads' : 'meta_lead_ads'}",
  "form_id": "${id === 'gads' ? '7811902' : '1094476623'}",
  "campaign": "DE · Safir FUE All-Inclusive",
  "full_name": "Lukas Hoffmann",
  "phone_number": "+4915712345678",
  "country": "DE",
  "created_time": "${new Date().toISOString()}"
}</div></div></div>
      <div class="card" style="margin-top:14px"><div class="hd"><h3>Alan eşleştirme</h3></div><div class="bd" style="padding:6px 0"><table class="tb"><tbody>${g.map.map(m => `<tr><td class="small"><code>${m[0]}</code></td><td>→</td><td class="small b">${m[1]}</td><td><span class="chip g">✓</span></td></tr>`).join('')}</tbody></table></div></div>` : ''}
      ${g.key ? `<div class="card" style="margin-top:14px"><div class="bd"><div class="fld"><label>Bağlantı bilgisi</label><input class="inp" value="${g.key}"></div></div></div>` : ''}
      <div class="card" style="margin-top:14px"><div class="hd"><h3>Atama kuralları</h3></div><div class="bd small" style="line-height:1.8">1. Dil = DE / EN / AR → <b>Selin Arslan</b><br>2. Dil = TR → <b>Emre Koç</b><br>3. Yoğunlukta → sıradaki uygun satışçı (yük dengesi)<br>4. 15 dk içinde dönüş yoksa → <b>Ahmet Şahin</b>'e bildirim</div></div>
      <div class="row" style="margin-top:16px;gap:8px"><button class="btn" onclick="XP.toast('Bağlantı testi başarılı','Yanıt süresi 184 ms · 200 OK','✓','#2FA36B')">Bağlantıyı test et</button>${['meta', 'gads', 'tiktok', 'webform'].includes(id) ? `<button class="btn gold" onclick="XP.closeAll();XP.simLead('${id === 'gads' ? 'google' : id === 'webform' ? 'web' : id}')">⚡ Test lead gönder</button>` : ''}<span class="sp"></span><button class="btn pri" onclick="XP.closeAll();XP.toast('Kaydedildi','${i.name} ayarları güncellendi','✓')">Kaydet</button></div></div>`);
  };
  XP.togInt = id => { const i = S.integrations.find(x => x.id === id); i.status = i.status === 'Bağlı' ? 'Pasif' : 'Bağlı'; XP.save(); XP.intSetup(id); XP.toast(i.name, i.status === 'Bağlı' ? 'Bağlantı açıldı' : 'Bağlantı durduruldu', i.status === 'Bağlı' ? '●' : '○'); };

  /* =================== EKİP & YETKİLER =================== */
  V.team = el => {
    const perms = [['Lead görme', 'y', 'p', 'n'], ['Lead atama / devretme', 'y', 'n', 'n'], ['Hasta kartı & fotoğraf', 'y', 'p', 'y'], ['Saç analizi & doktor notu', 'y', 'n', 'y'], ['Teklif oluşturma', 'y', 'y', 'y'], ['%10 üzeri indirim', 'y', 'n', 'n'], ['Tahsilat girme', 'y', 'p', 'n'], ['Randevu verme', 'y', 'y', 'y'], ['WhatsApp yazışma', 'y', 'p', 'n'], ['Raporlar', 'y', 'p', 'n'], ['Entegrasyon & ayarlar', 'y', 'n', 'n'], ['Excel dışa aktarım', 'y', 'n', 'n']];
    const TU = S.users.filter(u => ['Yönetici', 'Doktor', 'Satış Temsilcisi'].includes(u.role));
    el.innerHTML = `<div class="grid g12" style="align-items:start"><div class="card"><div class="hd"><h3>Kullanıcılar (${TU.length})</h3><span class="r"><button class="btn sm gold" onclick="XP.toast('Davet gönderildi','Yeni kullanıcıya giriş daveti e-postalandı','✉')">＋ Davet et</button></span></div><div class="bd" style="padding:6px 0">
      ${TU.map(u => `<div class="row" style="padding:10px 16px;border-bottom:1px solid var(--line-2)">${XP.av(u.name, '', u.color)}<div style="flex:1;min-width:0"><b class="small">${u.name}</b><div class="small muted">${u.title} · ${u.branch === 'all' ? 'Tüm şubeler' : XP.branchName(u.branch)}</div></div><div style="text-align:right"><span class="chip">${u.role}</span><div class="small muted" style="margin-top:3px">${u.langs.join(' · ')}</div></div></div>`).join('')}</div></div>
      <div class="card"><div class="hd"><h3>Rol bazlı yetki matrisi</h3><span class="r small muted"><span class="ck y">✓</span> tam &nbsp;<span class="ck p">◐</span> yalnız kendi kayıtları &nbsp;<span class="ck n">–</span> yok</span></div><div class="bd" style="padding:6px 0;overflow:auto"><table class="tb perm"><thead><tr><th>Yetki</th><th>Yönetici</th><th>Satışçı</th><th>Doktor</th></tr></thead><tbody>
      ${perms.map(p => `<tr><td class="small">${p[0]}</td>${p.slice(1).map(v => `<td><span class="ck ${v}" style="cursor:pointer" onclick="this.className='ck '+(this.classList.contains('y')?'p':this.classList.contains('p')?'n':'y');this.textContent=this.classList.contains('y')?'✓':this.classList.contains('p')?'◐':'–'">${v === 'y' ? '✓' : v === 'p' ? '◐' : '–'}</span></td>`).join('')}</tr>`).join('')}</tbody></table>
      <div class="note" style="margin:12px 16px 6px">🔐 Her işlem kayıt altındadır (kim, ne zaman, neyi değiştirdi). İki adımlı doğrulama ve IP kısıtlaması açılabilir. Hasta verisi KVKK'ya uygun şekilde şifreli saklanır.</div></div></div></div>
    <div class="card" style="margin-top:18px"><div class="hd"><h3>İşlem kayıtları (audit log)</h3></div><div class="bd" style="padding:6px 0"><table class="tb"><tbody>${[['Selin Arslan', 'Lukas Hoffmann teklifini güncelledi (€2.390 → €2.290)', 12], ['Ahmet Şahin', 'Selin Arslan\'a %12 indirim yetkisi verdi', 48], ['Emre Koç', '2 Google lead\'ini aradı, aşamayı güncelledi', 130], ['Dr. Kerem Aydın', 'Serkan Yıldız saç analizine not ekledi', 190], ['Dr. Kerem Aydın', 'James Walker analizine not ekledi', 260]].map(r => `<tr><td style="width:40px">${XP.av(r[0], 'sm')}</td><td class="small"><b>${r[0]}</b> ${r[1]}</td><td class="small muted num">${XP.ago(new Date(Date.now() - r[2] * 60000).toISOString())}</td></tr>`).join('')}</tbody></table></div></div>`;
  };

  /* =================== MODÜL YÖNETİMİ =================== */
  V.modules = el => {
    const on = S.modules.filter(m => m.on !== false).length;
    el.innerHTML = `<div class="note" style="margin-bottom:16px">🧩 Sistem modülerdir: kliniğinizde kullanmayacağınız modülleri kapatabilir, ihtiyaç oldukça açabilirsiniz. <b>Temel</b> modüller her pakette vardır; <b>YZ</b> etiketli modüller aylık kullanım bazlıdır.</div>
    <div class="row" style="margin-bottom:14px"><b>${on} / ${S.modules.length} modül aktif</b><span class="sp"></span><span class="chip y">YZ modülleri: ${S.modules.filter(m => m.ai && m.on !== false).length} açık</span></div>
    <div class="grid g3">${S.modules.map(m => `<div class="card"><div class="bd row" style="align-items:flex-start"><div style="flex:1"><b>${m.name}</b><div class="row" style="gap:6px;margin-top:8px">${m.core ? '<span class="chip b">Temel</span>' : '<span class="chip">Ek modül</span>'}${m.ai ? '<span class="chip y">YZ · aylık</span>' : ''}</div></div>${m.core ? '<span class="chip g">Dahil</span>' : `<button class="sw ${m.on !== false ? 'on' : ''}" onclick="XP.togMod('${m.id}')"></button>`}</div></div>`).join('')}</div>`;
  };
  XP.togMod = id => { const m = S.modules.find(x => x.id === id); m.on = m.on === false; XP.save(); XP.refresh(); XP.toast(m.name, m.on ? 'Modül açıldı' : 'Modül kapatıldı', m.on ? '＋' : '−'); };

  /* =================== HASTA MOBİL PORTALI =================== */
  V.mobile = el => {
    el.innerHTML = `<div class="row wrap" style="gap:34px;align-items:flex-start;justify-content:center">
      <div class="mobile-frame"><div class="scr">
        <div style="background:linear-gradient(160deg,#0B1640,#1A2B78);color:#fff;padding:34px 18px 18px"><div class="row">${XP.logo(34)}<div><div class="serif" style="color:#E3C77A;font-size:13px">XPRIME</div><div style="font-size:8px;letter-spacing:.2em;color:#aab">MY JOURNEY</div></div><span class="sp"></span><span style="font-size:18px">🔔</span></div>
        <div style="margin-top:16px;font-size:12px;color:#C0C7E6">Hi Oliver 👋</div><div style="font-size:19px;font-weight:800">Day 186 of your journey</div>
        <div style="margin-top:10px;background:rgba(255,255,255,.1);border-radius:10px;height:8px;overflow:hidden"><i style="display:block;height:100%;width:51%;background:linear-gradient(90deg,#E3C77A,#C9A24B)"></i></div><div style="font-size:10.5px;color:#C0C7E6;margin-top:5px">6-month check ✓ · next: 12-month final result</div></div>
        <div style="padding:14px;display:flex;flex-direction:column;gap:10px;overflow:auto;flex:1">
          <div style="background:#fff;border-radius:14px;padding:12px;box-shadow:0 2px 8px rgba(0,0,0,.05)"><b style="font-size:12.5px">📸 Upload progress photos</b><div style="font-size:11px;color:#6B7189;margin-top:3px">Front · Top · Crown — Dr. Kerem will review</div><div class="row" style="gap:6px;margin-top:8px">${[1, 2, 3].map(() => '<div style="flex:1;height:46px;border-radius:8px;background:#F1ECE0;display:grid;place-items:center;color:#9C7A2E">＋</div>').join('')}</div></div>
          <div style="background:#fff;border-radius:14px;padding:12px;box-shadow:0 2px 8px rgba(0,0,0,.05)"><b style="font-size:12.5px">💊 Aftercare</b><div style="font-size:11px;color:#6B7189;margin-top:3px">Minoxidil reminder · 21:00 daily</div></div>
          <div style="background:#fff;border-radius:14px;padding:12px;box-shadow:0 2px 8px rgba(0,0,0,.05)"><b style="font-size:12.5px">🎁 Special for you: PRP x3</b><div style="font-size:11px;color:#6B7189;margin-top:3px">Strengthen new grafts — 25% off</div><div style="margin-top:8px;background:#0B1640;color:#E3C77A;text-align:center;border-radius:8px;padding:7px;font-size:11.5px;font-weight:700">Book now</div></div>
          <div style="background:#fff;border-radius:14px;padding:12px;box-shadow:0 2px 8px rgba(0,0,0,.05)"><b style="font-size:12.5px">💬 Chat with coordinator</b><div style="font-size:11px;color:#6B7189;margin-top:3px">Elif · usually replies in 5 min</div></div>
          <div style="background:#fff;border-radius:14px;padding:12px;box-shadow:0 2px 8px rgba(0,0,0,.05)"><b style="font-size:12.5px">🤝 Invite a friend</b><div style="font-size:11px;color:#6B7189;margin-top:3px">You both get a free PRP session</div></div></div>
        <div class="row" style="justify-content:space-around;padding:10px 0 16px;background:#fff;border-top:1px solid #eee;font-size:16px"><span>🏠</span><span>📅</span><span>📸</span><span>💬</span><span>👤</span></div></div></div>
      <div style="max-width:460px"><h2 style="margin-top:0">Hasta mobil portalı</h2><p class="muted" style="line-height:1.7">Her hasta, operasyon sonrası 12 aylık yolculuğunu telefonundan takip eder. Uygulama indirmeye gerek yok: WhatsApp'tan gelen kişisel bağlantıyla açılır, ana ekrana eklenebilir.</p>
        ${[['📸', 'İlerleme fotoğrafları', 'Hasta 3/6/12. ayda fotoğraf yükler; doğrudan hasta kartına ve doktora düşer.'], ['📅', 'Randevu & kontrol', 'Kontrol ve PRP randevusunu kendisi seçer, hatırlatmalar otomatik.'], ['💳', 'Ödeme & belgeler', 'Bakiye, ödeme linki, faturalar ve onam formları tek yerde.'], ['🎁', 'Ek satış & referans', 'Kişiye özel PRP/eksozom teklifleri ve "arkadaşını getir" kodu.'], ['🌐', '4 dil', 'Türkçe, English, Deutsch, العربية — hastanın diline göre açılır.']].map(r => `<div class="row" style="align-items:flex-start;padding:10px 0;border-bottom:1px solid var(--line-2)"><div style="font-size:22px">${r[0]}</div><div><b>${r[1]}</b><div class="small muted">${r[2]}</div></div></div>`).join('')}
        <button class="btn gold" style="margin-top:16px" onclick="XP.toast('Portal bağlantısı gönderildi','Oliver Taylor · WhatsApp','📲','#25D366')">📲 Hastaya portal bağlantısı gönder</button></div></div>`;
  };

  // başlat
  XP.boot();
  setTimeout(() => { if (XP.user && XP.role === 'Yönetici' && !window.__noAutoLead) XP.simLead(); }, 26000);
})();
