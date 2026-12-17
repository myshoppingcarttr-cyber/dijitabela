/* XPRIME Hair CRM — demo veri katmanı (tamamı kurgusal) */
(function () {
  'use strict';
  let seed = 20261217;
  const rnd = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
  const pick = a => a[Math.floor(rnd() * a.length)];
  const ri = (a, b) => Math.floor(a + rnd() * (b - a + 1));
  const DAY = 864e5;
  const now = new Date(); now.setSeconds(0, 0);
  const today0 = new Date(now); today0.setHours(0, 0, 0, 0);
  const d = (days, h = 10, m = 0) => { const x = new Date(today0.getTime() + days * DAY); x.setHours(h, m, 0, 0); return x.toISOString(); };

  const branches = [
    { id: 'ist', name: 'İstanbul', short: 'İST', district: 'Şişli', rooms: 3 },
    { id: 'brs', name: 'Bursa', short: 'BRS', district: 'Nilüfer', rooms: 2 },
    { id: 'esk', name: 'Eskişehir', short: 'ESK', district: 'Tepebaşı', rooms: 2 },
    { id: 'boz', name: 'Bozüyük', short: 'BOZ', district: 'Merkez', rooms: 1 }
  ];

  const users = [
    { id: 'u1', name: 'Ahmet Şahin', role: 'Yönetici', title: 'Genel Müdür', branch: 'all', langs: ['TR', 'EN'], color: '#0E7C86' },
    { id: 'u2', name: 'Dr. Kerem Aydın', role: 'Doktor', title: 'Medikal Direktör', branch: 'ist', langs: ['TR', 'EN'], color: '#6C8CFF' },
    { id: 'u3', name: 'Dr. Burak Tekin', role: 'Doktor', title: 'Uzman Hekim', branch: 'esk', langs: ['TR'], color: '#4FB3A9' },
    { id: 'u4', name: 'Selin Arslan', role: 'Satış Temsilcisi', title: 'Uluslararası Satış (EN/DE)', branch: 'ist', langs: ['TR', 'EN', 'DE'], color: '#E0789A' },
    { id: 'u5', name: 'Lina Haddad', role: 'Satış Temsilcisi', title: 'Arap Pazarı', branch: 'ist', langs: ['AR', 'EN', 'TR'], color: '#9C7BFF' },
    { id: 'u6', name: 'Emre Koç', role: 'Satış Temsilcisi', title: 'Yurt İçi Satış', branch: 'esk', langs: ['TR'], color: '#55B4E8' },
    { id: 'u7', name: 'Elif Kaya', role: 'Hasta Koordinatörü', title: 'Transfer & Konaklama', branch: 'ist', langs: ['TR', 'EN'], color: '#F0A35E' },
    { id: 'u8', name: 'Murat Öztürk', role: 'Muhasebe', title: 'Ön Muhasebe', branch: 'all', langs: ['TR'], color: '#7BC47F' },
    { id: 'u9', name: 'Zeynep Ak', role: 'Satış Temsilcisi', title: 'Yurt İçi Satış', branch: 'brs', langs: ['TR', 'EN'], color: '#D8C15A' }
  ];
  const salesReps = users.filter(u => u.role === 'Satış Temsilcisi');

  const countries = [
    { c: 'DE', n: 'Almanya', lang: 'DE', cur: 'EUR', w: 16, first: ['Lukas', 'Jonas', 'Maximilian', 'Felix', 'Tobias', 'Stefan', 'Markus', 'Daniel'], last: ['Müller', 'Schmidt', 'Schneider', 'Fischer', 'Weber', 'Becker', 'Wagner', 'Hoffmann'] },
    { c: 'GB', n: 'İngiltere', lang: 'EN', cur: 'GBP', w: 14, first: ['James', 'Oliver', 'Harry', 'George', 'Jack', 'Thomas', 'Ryan', 'Callum'], last: ['Smith', 'Jones', 'Taylor', 'Brown', 'Wilson', 'Evans', 'Walker', 'Wright'] },
    { c: 'NL', n: 'Hollanda', lang: 'EN', cur: 'EUR', w: 6, first: ['Daan', 'Sem', 'Lars', 'Bram', 'Thijs'], last: ['de Jong', 'Jansen', 'de Vries', 'Bakker', 'Visser'] },
    { c: 'SA', n: 'S. Arabistan', lang: 'AR', cur: 'USD', w: 9, first: ['Abdullah', 'Faisal', 'Khalid', 'Saud', 'Turki', 'Nasser'], last: ['Al-Harbi', 'Al-Qahtani', 'Al-Otaibi', 'Al-Shammari', 'Al-Dosari'] },
    { c: 'AE', n: 'BAE', lang: 'AR', cur: 'USD', w: 5, first: ['Hamdan', 'Rashid', 'Saeed', 'Majid', 'Omar'], last: ['Al-Mansoori', 'Al-Nuaimi', 'Al-Ketbi', 'Al-Hammadi'] },
    { c: 'FR', n: 'Fransa', lang: 'EN', cur: 'EUR', w: 5, first: ['Louis', 'Hugo', 'Arthur', 'Nathan', 'Théo'], last: ['Martin', 'Bernard', 'Dubois', 'Lefebvre', 'Moreau'] },
    { c: 'US', n: 'ABD', lang: 'EN', cur: 'USD', w: 4, first: ['Michael', 'Chris', 'Brandon', 'Tyler', 'Kevin'], last: ['Johnson', 'Miller', 'Davis', 'Garcia', 'Anderson'] },
    { c: 'TR', n: 'Türkiye', lang: 'TR', cur: 'TRY', w: 41, first: ['Mehmet', 'Mustafa', 'Ahmet', 'Ali', 'Hüseyin', 'Hasan', 'İbrahim', 'Emre', 'Burak', 'Onur', 'Serkan', 'Volkan', 'Kadir', 'Gökhan', 'Fatih', 'Cem', 'Uğur', 'Tolga', 'Barış', 'Can', 'Yasin', 'Oğuz', 'Halil', 'Erkan'], last: ['Yılmaz', 'Kaya', 'Demir', 'Çelik', 'Şahin', 'Yıldız', 'Yıldırım', 'Öztürk', 'Aydın', 'Özdemir', 'Arslan', 'Doğan', 'Kılıç', 'Aslan', 'Çetin', 'Kara', 'Koç', 'Kurt', 'Özkan', 'Şimşek', 'Polat', 'Erdem', 'Güneş', 'Aksoy'] }
  ];
  const wCountry = () => { const t = countries.reduce((s, c) => s + c.w, 0); let r = rnd() * t; for (const c of countries) { if ((r -= c.w) < 0) return c; } return countries[7]; };

  const sources = [
    { id: 'meta', name: 'Meta Lead Ads', short: 'Meta', w: 34, color: '#4C7DFF' },
    { id: 'google', name: 'Google Ads', short: 'Google', w: 22, color: '#F2B441' },
    { id: 'instagram', name: 'Instagram DM', short: 'Instagram', w: 15, color: '#E1306C' },
    { id: 'whatsapp', name: 'WhatsApp', short: 'WhatsApp', w: 11, color: '#25D366' },
    { id: 'tiktok', name: 'TikTok Lead Ads', short: 'TikTok', w: 7, color: '#8EF0F0' },
    { id: 'web', name: 'Web Formu', short: 'Web', w: 6, color: '#A7B0C8' },
    { id: 'ref', name: 'Tavsiye', short: 'Tavsiye', w: 2, color: '#7BC47F' },
    { id: 'phone', name: 'Telefon Araması', short: 'Telefon', w: 0, color: '#089FA6' },
    { id: 'walkin', name: 'Kliniğe Gelen', short: 'Klinik', w: 0, color: '#B08CFF' },
    { id: 'excel', name: 'Excel İçe Aktarım', short: 'Excel', w: 0, color: '#21A366' }
  ];
  const wSource = () => { const t = sources.reduce((s, c) => s + c.w, 0); let r = rnd() * t; for (const c of sources) { if ((r -= c.w) < 0) return c.id; } return 'meta'; };

  const campaigns = [
    { id: 'c1', source: 'meta', name: 'DE · Safir FUE All-Inclusive', market: 'DE', status: 'Aktif', spend: 4850, cur: 'EUR' },
    { id: 'c2', source: 'meta', name: 'UK · Hair Transplant Package', market: 'GB', status: 'Aktif', spend: 4210, cur: 'EUR' },
    { id: 'c3', source: 'meta', name: 'TR · Ücretsiz Saç Analizi', market: 'TR', status: 'Aktif', spend: 1620, cur: 'EUR' },
    { id: 'c4', source: 'google', name: 'Arama · saç ekimi istanbul', market: 'TR', status: 'Aktif', spend: 2380, cur: 'EUR' },
    { id: 'c5', source: 'google', name: 'Search · hair transplant turkey', market: 'INT', status: 'Aktif', spend: 3940, cur: 'EUR' },
    { id: 'c6', source: 'tiktok', name: 'TikTok · Önce/Sonra Reels', market: 'INT', status: 'Aktif', spend: 1290, cur: 'EUR' },
    { id: 'c7', source: 'meta', name: 'GCC · زراعة الشعر', market: 'AR', status: 'Duraklatıldı', spend: 2100, cur: 'EUR' },
    { id: 'c8', source: 'google', name: 'Arama · sakal ekimi', market: 'TR', status: 'Aktif', spend: 640, cur: 'EUR' }
  ];
  const campFor = (src, cc) => {
    const list = campaigns.filter(c => c.source === src);
    if (!list.length) return null;
    const m = list.find(c => c.market === cc) || list.find(c => c.market === (cc === 'TR' ? 'TR' : 'INT')) || list.find(c => c.market === (['SA', 'AE'].includes(cc) ? 'AR' : 'x'));
    return (m || pick(list)).id;
  };

  const stages = [
    { id: 'new', name: 'Yeni Lead', color: '#6C8CFF' },
    { id: 'contacted', name: 'İletişime Geçildi', color: '#55B4E8' },
    { id: 'analysis', name: 'Fotoğraf & Analiz', color: '#9C7BFF' },
    { id: 'offer', name: 'Teklif Gönderildi', color: '#F0A35E' },
    { id: 'deposit', name: 'Kapora Alındı', color: '#D8C15A' },
    { id: 'scheduled', name: 'Operasyon Planlandı', color: '#0E7C86' },
    { id: 'done', name: 'Operasyon Tamam', color: '#7BC47F' },
    { id: 'lost', name: 'Kaybedildi', color: '#E06C6C' }
  ];

  const packages = [
    { id: 'sfue', name: 'Safir FUE Saç Ekimi', base: { TRY: 85000, EUR: 2190, USD: 2390, GBP: 1890 } },
    { id: 'dhi', name: 'DHI Saç Ekimi', base: { TRY: 105000, EUR: 2690, USD: 2890, GBP: 2290 } },
    { id: 'beard', name: 'Sakal Ekimi', base: { TRY: 55000, EUR: 1490, USD: 1590, GBP: 1290 } },
    { id: 'brow', name: 'Kaş Ekimi', base: { TRY: 38000, EUR: 990, USD: 1090, GBP: 890 } },
    { id: 'combo', name: 'Safir FUE + DHI Kombine', base: { TRY: 120000, EUR: 2990, USD: 3190, GBP: 2590 } }
  ];
  const addons = [
    { id: 'hotel', name: '5★ Otel (3 gece)', price: { TRY: 0, EUR: 0, USD: 0, GBP: 0 }, incl: true },
    { id: 'vip', name: 'VIP Havalimanı Transferi', price: { TRY: 0, EUR: 0, USD: 0, GBP: 0 }, incl: true },
    { id: 'prp', name: 'PRP Seansı (x3)', price: { TRY: 9000, EUR: 240, USD: 260, GBP: 210 } },
    { id: 'exo', name: 'Eksozom Tedavisi', price: { TRY: 14000, EUR: 360, USD: 390, GBP: 310 } },
    { id: 'meso', name: 'Saç Mezoterapisi (x4)', price: { TRY: 7500, EUR: 190, USD: 210, GBP: 170 } },
    { id: 'extra', name: 'Ek Gece Konaklama', price: { TRY: 4500, EUR: 120, USD: 130, GBP: 100 } }
  ];
  const fx = { TRY: 1, EUR: 49.42, USD: 42.18, GBP: 56.73 };

  const notesPool = [
    'Fotoğrafları WhatsApp\'tan gönderdi, tepe bölgesi seyrek.', 'Fiyatı eşiyle konuşacak, cuma tekrar aranacak.',
    'Daha önce başka klinikte ekim olmuş, donör kontrol edilmeli.', 'Ocak ayında izinli, tarih esnek.',
    'Kredi kartına taksit soruyor.', 'Sakal ekimi de düşünüyor, kombine teklif istendi.', 'Rakip klinikten 1.850 € teklif almış.',
    'Video görüşme talep etti.', 'Arkadaşı bizde ektirmiş, referansla geldi.', 'Sadece fiyat soruyor, sıcaklığı düşük.'
  ];

  const leads = [];
  let lid = 1001;
  const stageWeights = [['new', 14], ['contacted', 16], ['analysis', 12], ['offer', 14], ['deposit', 6], ['scheduled', 8], ['done', 22], ['lost', 8]];
  const wStage = () => { let r = rnd() * 100; for (const [s, w] of stageWeights) { if ((r -= w) < 0) return s; } return 'new'; };

  function mkPhone(cc) {
    const p = { TR: '+90 5' + ri(30, 59) + ' ' + ri(100, 999) + ' ' + ri(10, 99) + ' ' + ri(10, 99), DE: '+49 15' + ri(1, 9) + ' ' + ri(1000000, 9999999), GB: '+44 7' + ri(100, 999) + ' ' + ri(100000, 999999), NL: '+31 6 ' + ri(10000000, 99999999), SA: '+966 5' + ri(0, 9) + ' ' + ri(100, 999) + ' ' + ri(1000, 9999), AE: '+971 5' + ri(0, 9) + ' ' + ri(100, 999) + ' ' + ri(1000, 9999), FR: '+33 6 ' + ri(10, 99) + ' ' + ri(10, 99) + ' ' + ri(10, 99) + ' ' + ri(10, 99), US: '+1 ' + ri(201, 989) + ' ' + ri(200, 999) + ' ' + ri(1000, 9999) };
    return p[cc];
  }

  for (let i = 0; i < 168; i++) {
    const co = wCountry();
    const src = wSource();
    let stage = wStage();
    const ageDays = stage === 'new' ? ri(0, 2) : stage === 'contacted' ? ri(1, 9) : stage === 'done' ? ri(20, 330) : stage === 'lost' ? ri(10, 120) : ri(3, 45);
    const created = new Date(now.getTime() - ageDays * DAY - ri(0, 600) * 60000);
    const isTR = co.c === 'TR';
    const rep = isTR ? pick(salesReps.filter(r => r.langs.includes('TR') && r.id !== 'u5')) : co.lang === 'AR' ? users.find(u => u.id === 'u5') : users.find(u => u.id === 'u4');
    const branch = isTR ? pick(['ist', 'brs', 'esk', 'boz', 'esk', 'ist']) : 'ist';
    const norwood = ri(2, 6);
    const grafts = norwood * 650 + ri(-300, 500);
    const pkg = rnd() < 0.12 ? 'beard' : rnd() < 0.3 ? 'dhi' : rnd() < 0.08 ? 'combo' : 'sfue';
    const cur = co.cur;
    const price = packages.find(p => p.id === pkg).base[cur] * (1 + (grafts > 3500 ? 0.15 : 0)) ;
    const first = pick(co.first), last = pick(co.last);
    const score = Math.min(99, Math.max(8, Math.round((stage === 'new' ? 45 : stage === 'contacted' ? 55 : stage === 'analysis' ? 66 : stage === 'offer' ? 72 : stage === 'lost' ? 18 : 88) + ri(-14, 12))));
    const l = {
      id: 'L' + (lid++), name: first + ' ' + last, country: co.c, countryName: co.n, lang: co.lang, phone: mkPhone(co.c),
      email: (first + '.' + last).toLowerCase().replace(/[^a-z.]/g, '') + ri(1, 99) + '@mail.com',
      source: src, campaign: campFor(src, co.c), stage, created: created.toISOString(), owner: rep.id, branch,
      norwood, grafts, pkg, cur, value: Math.round(price / 10) * 10, score,
      age: ri(23, 56), gender: rnd() < 0.9 ? 'E' : 'K',
      lastContact: new Date(created.getTime() + ri(0, Math.max(1, ageDays)) * DAY * 0.6).toISOString(),
      firstResponseMin: stage === 'new' && ageDays === 0 ? null : ri(2, 95),
      notes: [], tags: [], kvkk: rnd() < 0.85, iys: rnd() < 0.7
    };
    if (rnd() < 0.6) l.notes.push({ by: rep.id, at: new Date(created.getTime() + 3600e3).toISOString(), text: pick(notesPool) });
    if (stage === 'lost') l.lostReason = pick(['Fiyat yüksek bulundu', 'Rakip kliniği seçti', 'Ulaşılamadı (5 deneme)', 'Tarihi erteledi', 'Sağlık durumu uygun değil']);
    if (['scheduled', 'deposit'].includes(stage)) l.opDate = d(ri(1, 24), 8, 30);
    if (stage === 'done') { l.opDate = new Date(created.getTime() + ri(5, 25) * DAY).toISOString(); if (new Date(l.opDate) > now) l.opDate = d(-ri(15, 300), 8, 30); }
    if (rnd() < 0.25) l.tags.push(pick(['Sıcak', 'VIP', 'Taksit', 'Kombine', 'Video görüşme', 'Referans']));
    leads.push(l);
  }
  // Yeni lead'leri en üste, saat sırası
  leads.sort((a, b) => new Date(b.created) - new Date(a.created));
  // Birkaç vitrin lead'i garanti et
  const showcase = [
    { name: 'Lukas Hoffmann', country: 'DE', countryName: 'Almanya', lang: 'DE', source: 'meta', campaign: 'c1', stage: 'new', mins: 6, grafts: 3200, norwood: 4, cur: 'EUR', value: 2390, owner: 'u4', score: 82 },
    { name: 'Abdullah Al-Harbi', country: 'SA', countryName: 'S. Arabistan', lang: 'AR', source: 'instagram', campaign: null, stage: 'new', mins: 18, grafts: 4000, norwood: 5, cur: 'USD', value: 3290, owner: 'u5', score: 77 },
    { name: 'Serkan Yıldız', country: 'TR', countryName: 'Türkiye', lang: 'TR', source: 'google', campaign: 'c4', stage: 'new', mins: 41, grafts: 2800, norwood: 3, cur: 'TRY', value: 85000, owner: 'u6', score: 69 }
  ];
  showcase.forEach((s, i) => {
    const l = leads[i];
    Object.assign(l, s, { email: s.name.toLowerCase().replace(/[^a-z ]/g, '').replace(' ', '.') + '@mail.com', age: [34, 41, 38][i], id: 'L' + (2001 + i), created: new Date(now.getTime() - s.mins * 60000).toISOString(), lastContact: null, firstResponseMin: null, branch: s.country === 'TR' ? 'esk' : 'ist', phone: mkPhone(s.country), pkg: 'sfue', tags: ['Sıcak'], notes: [] });
  });

  // Hastalar = operasyonu tamamlanmış / planlanmış lead'ler
  const postopPlan = [
    { day: 1, t: '1. gün kontrol & ilk yıkama' }, { day: 10, t: '10. gün kabuk kontrolü' }, { day: 30, t: '1. ay şok dökülme bilgilendirmesi' },
    { day: 90, t: '3. ay fotoğraf kontrolü' }, { day: 180, t: '6. ay gelişim kontrolü' }, { day: 365, t: '12. ay final sonuç + yorum ricası' }
  ];
  const patients = leads.filter(l => ['done', 'scheduled', 'deposit'].includes(l.stage)).map((l, i) => {
    const opDate = new Date(l.opDate);
    const paidRatio = l.stage === 'done' ? (rnd() < 0.86 ? 1 : 0.7) : l.stage === 'scheduled' ? 0.3 : 0.2;
    const fol = postopPlan.map(p => {
      const due = new Date(opDate.getTime() + p.day * DAY);
      let st = due < now ? (rnd() < 0.82 ? 'Tamamlandı' : 'Gecikti') : 'Bekliyor';
      return { ...p, due: due.toISOString(), status: st };
    });
    return {
      id: 'H' + (5001 + i), leadId: l.id, name: l.name, country: l.country, lang: l.lang, phone: l.phone, branch: l.branch, doctor: l.branch === 'esk' || l.branch === 'boz' ? 'u3' : 'u2',
      opDate: l.opDate, pkg: l.pkg, grafts: l.grafts, cur: l.cur, total: l.value, paid: Math.round(l.value * paidRatio), stage: l.stage, followups: fol,
      satisfaction: l.stage === 'done' && rnd() < 0.7 ? ri(8, 10) : null, technique: l.pkg === 'dhi' ? 'DHI' : l.pkg === 'beard' ? 'Sakal (FUE)' : 'Safir FUE',
      donor: pick(['Çok iyi', 'İyi', 'Orta']), hotel: l.country === 'TR' ? null : pick(['Hilton Bomonti', 'Radisson Blu Şişli', 'Ramada Plaza', 'Divan İstanbul']),
      birthday: d(ri(-200, 200)).slice(5, 10)
    };
  });

  // Bu haftanın takvimi
  const appts = [];
  const opPatients = patients.filter(p => p.stage !== 'done');
  let aid = 1;
  for (let day = -2; day <= 12; day++) {
    const dt = new Date(today0.getTime() + day * DAY);
    if (dt.getDay() === 0) continue;
    branches.forEach(b => {
      const nOps = Math.min(b.rooms, b.id === 'ist' ? ri(1, 3) : b.id === 'boz' ? ri(0, 1) : ri(0, 2));
      const hrs = [10, 11, 13, 14, 15, 16, 17].sort(() => rnd() - 0.5);
      for (let k = 0; k < nOps; k++) {
        const p = opPatients.length ? opPatients[(aid * 7) % opPatients.length] : null;
        appts.push({ id: 'A' + (aid++), type: 'Operasyon', branch: b.id, start: d(day, 8 + k * 0, 30).replace(/T.*/, '') + 'T0' + (8) + ':30:00', day, hour: 8.5, dur: 7, room: 'Oda ' + (k + 1), patient: p ? p.name : 'Hasta', grafts: p ? p.grafts : 3000, doctor: b.id === 'esk' || b.id === 'boz' ? 'u3' : 'u2', tech: p ? p.technique : 'Safir FUE' });
      }
      const nCons = b.id === 'ist' ? ri(2, 4) : ri(1, 3);
      for (let k = 0; k < nCons; k++) {
        const h = hrs[k];
        appts.push({ id: 'A' + (aid++), type: pick(['Ücretsiz Analiz', 'Ücretsiz Analiz', 'Kontrol', 'PRP Seansı', 'Online Görüşme']), branch: b.id, day, hour: h, dur: 0.75, room: 'Danışma', patient: pick(countries[7].first) + ' ' + pick(countries[7].last), doctor: b.id === 'esk' || b.id === 'boz' ? 'u3' : 'u2' });
      }
    });
  }

  // Transfer & konaklama (yabancı hastalar)
  const intl = patients.filter(p => p.country !== 'TR' && p.stage !== 'done');
  const flights = ['TK 1724 · Frankfurt', 'PC 1176 · London STN', 'TK 1958 · London LHR', 'XQ 581 · Düsseldorf', 'SV 262 · Riyadh', 'EK 123 · Dubai', 'TK 1824 · Paris CDG', 'TK 1952 · Amsterdam'];
  const transfers = [];
  const drivers = ['Hakan (VIP Vito 34 XP 101)', 'Cengiz (VIP Vito 34 XP 102)', 'Orhan (Sprinter 34 XP 103)'];
  for (let i = 0; i < 14; i++) {
    const p = intl[i % Math.max(1, intl.length)] || patients[i];
    const day = ri(-1, 6);
    transfers.push({ id: 'T' + (701 + i), patient: p.name, country: p.country, kind: i % 3 === 2 ? 'Klinik → Otel' : i % 2 ? 'Otel → Havalimanı' : 'Havalimanı → Otel', day, time: pick(['06:40', '09:15', '11:50', '13:20', '15:45', '18:10', '21:35']), flight: pick(flights), airport: pick(['IST', 'SAW']), hotel: p.hotel || 'Radisson Blu Şişli', driver: pick(drivers), interpreter: p.lang === 'AR' ? 'Lina H.' : p.lang === 'DE' ? 'Selin A.' : '—', status: day < 0 ? 'Tamamlandı' : day === 0 ? pick(['Yolda', 'Planlandı', 'Tamamlandı']) : 'Planlandı', pax: ri(1, 2) });
  }
  transfers.sort((a, b) => a.day - b.day || a.time.localeCompare(b.time));

  // Gelen kutusu
  const threads = [
    { id: 'm1', channel: 'whatsapp', name: 'Lukas Hoffmann', lang: 'DE', unread: 2, lead: 'L2001', msgs: [['in', 'Hallo! Ich habe Ihre Anzeige gesehen. Was kostet eine Haartransplantation mit 3000 Grafts?', -9], ['in', 'Ist das Hotel inklusive?', -8]] },
    { id: 'm2', channel: 'instagram', name: 'Abdullah Al-Harbi', lang: 'AR', unread: 1, lead: 'L2002', msgs: [['in', 'السلام عليكم، كم سعر زراعة الشعر بتقنية DHI؟', -18]] },
    { id: 'm3', channel: 'whatsapp', name: 'Serkan Yıldız', lang: 'TR', unread: 1, lead: 'L2003', msgs: [['in', 'Merhaba, kliniğinizde ücretsiz analiz için cumartesi uygun mu?', -40]] },
    { id: 'm4', channel: 'messenger', name: 'James Walker', lang: 'EN', unread: 0, msgs: [['in', 'Hi, do you offer payment in installments?', -190], ['out', 'Hi James! Yes — you can pay a 200 € deposit now and the rest on the operation day. Would you like a quick video call with our doctor?', -175], ['in', 'Sounds good, tomorrow 6pm UK time?', -160]] },
    { id: 'm5', channel: 'sms', name: 'Mehmet Kara', lang: 'TR', unread: 0, msgs: [['out', 'Sayın Mehmet Bey, yarın 10:00 kontrol randevunuzu hatırlatırız. XPRIME Hair', -300], ['in', 'Teşekkürler geleceğim', -280]] },
    { id: 'm6', channel: 'whatsapp', name: 'Oliver Taylor', lang: 'EN', unread: 0, msgs: [['out', 'Hi Oliver, it has been 6 months since your operation 🎉 Could you send us 3 photos (front, top, crown) so Dr. Kerem can review your progress?', -1500], ['in', '[3 fotoğraf]', -1400], ['in', 'Really happy with the result so far!', -1399]] },
    { id: 'm7', channel: 'instagram', name: 'Burak Doğan', lang: 'TR', unread: 0, msgs: [['in', 'Sakal ekimi fiyatı nedir?', -2200], ['out', 'Merhaba Burak Bey 👋 Sakal ekimi için ücretsiz analiz yapıyoruz; 3 fotoğraf gönderirseniz greft ve fiyatı netleştirelim.', -2190]] },
    { id: 'm8', channel: 'whatsapp', name: 'Faisal Al-Qahtani', lang: 'AR', unread: 0, msgs: [['in', 'متى يمكنني السفر بعد العملية؟', -3000], ['out', 'يمكنك السفر بعد 3 أيام من العملية. سنرتب لك النقل إلى المطار ✈️', -2980]] }
  ];

  // Finans hareketleri
  const tx = [];
  let tid = 9001;
  patients.forEach(p => {
    if (p.paid > 0) {
      const dep = Math.min(p.paid, p.cur === 'TRY' ? 10000 : 200);
      tx.push({ id: 'F' + (tid++), date: new Date(new Date(p.opDate).getTime() - ri(7, 30) * DAY).toISOString(), type: 'Gelir', cat: 'Kapora', desc: p.name + ' · kapora', amount: dep, cur: p.cur, method: pick(['Kredi Kartı', 'Havale/EFT', 'PayTR Link']), branch: p.branch, patient: p.id });
      if (p.paid > dep) tx.push({ id: 'F' + (tid++), date: p.opDate, type: 'Gelir', cat: 'Operasyon', desc: p.name + ' · ' + p.technique + ' bakiye', amount: p.paid - dep, cur: p.cur, method: pick(['Nakit', 'Kredi Kartı', 'Havale/EFT']), branch: p.branch, patient: p.id });
    }
  });
  const expCats = [['Reklam', 'Meta Ads aylık harcama', 120000, 260000], ['Reklam', 'Google Ads aylık harcama', 80000, 190000], ['Personel', 'Maaş ödemeleri', 380000, 420000], ['Kira', 'Şube kirası', 45000, 95000], ['Konaklama', 'Otel anlaşması faturası', 60000, 140000], ['Transfer', 'VIP transfer hizmeti', 25000, 55000], ['Sarf Malzeme', 'Safir uç, punch, solüsyon', 30000, 70000], ['Prim', 'Satış primleri', 40000, 90000]];
  for (let m = 0; m < 6; m++) {
    expCats.forEach(([cat, desc, a, b]) => {
      const dt = new Date(today0.getFullYear(), today0.getMonth() - m, m === 0 ? ri(1, Math.max(1, today0.getDate() - 1)) : ri(1, 26), 12);
      if (dt > now) return;
      tx.push({ id: 'F' + (tid++), date: dt.toISOString(), type: 'Gider', cat, desc, amount: ri(a, b), cur: 'TRY', method: 'Havale/EFT', branch: pick(['ist', 'ist', 'esk', 'brs', 'boz']) });
    });
  }
  tx.sort((a, b) => new Date(b.date) - new Date(a.date));

  const stock = [
    { id: 'S1', name: 'Safir Uç Seti (0.6–1.0 mm)', unit: 'set', qty: 46, min: 30, branch: 'ist', cost: 850 },
    { id: 'S2', name: 'FUE Punch 0.8 mm', unit: 'adet', qty: 120, min: 80, branch: 'ist', cost: 140 },
    { id: 'S3', name: 'DHI Choi İmplanter Kalem', unit: 'adet', qty: 14, min: 18, branch: 'ist', cost: 2400 },
    { id: 'S4', name: 'Greft Saklama Solüsyonu (HypoThermosol)', unit: 'şişe', qty: 9, min: 12, branch: 'ist', cost: 3100 },
    { id: 'S5', name: 'PRP Kiti', unit: 'kit', qty: 62, min: 40, branch: 'esk', cost: 380 },
    { id: 'S6', name: 'Lokal Anestezi (Lidokain)', unit: 'kutu', qty: 38, min: 20, branch: 'esk', cost: 290 },
    { id: 'S7', name: 'Post-op Bakım Seti (şampuan+losyon)', unit: 'set', qty: 75, min: 50, branch: 'brs', cost: 210 },
    { id: 'S8', name: 'Boyun Yastığı + Bandana (XPRIME logolu)', unit: 'adet', qty: 22, min: 40, branch: 'boz', cost: 160 }
  ];

  const aiCalls = [
    { id: 'C1', at: -14, caller: '+90 532 *** ** 18', dur: '2:41', lang: 'TR', intent: 'Fiyat + randevu', result: 'Lead açıldı · Analiz randevusu verildi (Cmt 11:00 ESK)', sentiment: 'Olumlu', transcript: [['ai', 'XPRIME Hair, ben dijital asistanınız Defne. Size nasıl yardımcı olabilirim?'], ['c', 'Merhaba, saç ekimi fiyatlarını öğrenmek istiyorum.'], ['ai', 'Elbette. Fiyat greft sayısına göre değişiyor; ücretsiz analizle netleştiriyoruz. Hangi şubemize daha yakınsınız: İstanbul, Bursa, Eskişehir ya da Bozüyük?'], ['c', 'Eskişehir.'], ['ai', 'Cumartesi 11:00 veya 14:00 uygun. Hangisini ayırayım?'], ['c', '11 olsun.'], ['ai', 'Kaydınızı oluşturdum, onay mesajı WhatsApp\'tan geliyor. Görüşmek üzere!']] },
    { id: 'C2', at: -95, caller: '+49 157 *** 2291', dur: '3:58', lang: 'DE', intent: 'Paket bilgisi (otel/transfer)', result: 'Lead açıldı · Selin A.\'ya atandı · Teklif şablonu hazırlandı', sentiment: 'Olumlu', transcript: [['ai', 'XPRIME Hair, Ihre digitale Assistentin. Wie kann ich helfen?'], ['c', 'Ist das Hotel im Paket enthalten?'], ['ai', 'Ja — 3 Nächte im 5-Sterne-Hotel und VIP-Transfer sind inklusive. Darf ich Ihnen per WhatsApp ein Angebot schicken?']] },
    { id: 'C3', at: -260, caller: '+90 541 *** ** 07', dur: '1:12', lang: 'TR', intent: 'Post-op soru (kızarıklık)', result: 'Doktora aktarıldı · Acil değil · 10. gün kontrolü öne alındı', sentiment: 'Nötr', transcript: [['c', 'Ekimden sonra hâlâ kızarıklık var, normal mi?'], ['ai', 'İlk haftalarda hafif kızarıklık beklenen bir durum. Yine de kaydınızı Dr. Kerem Aydın\'a ilettim; bugün içinde sizi arayacak.']] },
    { id: 'C4', at: -420, caller: '+966 55 *** 4412', dur: '2:05', lang: 'AR', intent: 'Fiyat + seyahat', result: 'Lead açıldı · Lina H.\'ya atandı', sentiment: 'Olumlu', transcript: [['ai', 'مرحباً بك في XPRIME Hair، كيف أستطيع مساعدتك؟'], ['c', 'أريد معرفة السعر والإقامة'], ['ai', 'الباقة تشمل الفندق والنقل. سأرسل لك عرضاً على واتساب.']] },
    { id: 'C5', at: -600, caller: '+90 505 *** ** 63', dur: '0:48', lang: 'TR', intent: 'Mesai dışı arama', result: 'Geri arama görevi oluşturuldu (09:00 Emre K.)', sentiment: 'Nötr', transcript: [['ai', 'Şu an mesai dışındayız ama talebinizi kaydedebilirim.'], ['c', 'Yarın aranmak istiyorum.'], ['ai', 'Yarın sabah 09:00\'da temsilcimiz sizi arayacak.']] }
  ];

  const automations = [
    { id: 'au1', on: true, name: 'Yeni lead → 60 sn içinde karşılama', trigger: 'Meta / Google / TikTok lead düştüğünde', actions: ['Dile göre temsilciye ata', 'WhatsApp karşılama şablonu (hasta dilinde)', 'Temsilciye push + e-posta', '15 dk dönüş yoksa yöneticiye uyarı'], runs: 1284, conv: '+%31 ilk temas hızı' },
    { id: 'au2', on: true, name: 'Teklif sonrası takip dizisi', trigger: 'Teklif gönderildi, 48 saat cevap yok', actions: ['2. gün: önce/sonra galerisi', '4. gün: doktor video mesajı', '7. gün: sınırlı süreli PRP hediyesi', '10. gün: temsilci araması görevi'], runs: 412, conv: '%18 geri dönüş' },
    { id: 'au3', on: true, name: 'Post-op bakım yolculuğu (12 ay)', trigger: 'Operasyon tamamlandı', actions: ['1. gün yıkama videosu', '10. gün kabuk hatırlatma', '1. ay şok dökülme bilgisi', '3/6/12. ay foto isteği', '12. ay Google yorum ricası (herkese)'], runs: 956, conv: '%92 kontrol katılımı' },
    { id: 'au4', on: true, name: 'Kayıp hastayı geri kazan', trigger: 'Kaybedildi + 60 gün geçti', actions: ['Kişiye özel indirimli yeni teklif', 'Yeni dönem önce/sonra sonuçları', 'Cevap gelirse lead\'i yeniden aç'], runs: 188, conv: '27 hasta geri kazanıldı' },
    { id: 'au5', on: true, name: 'Ek hizmet satışı (PRP / Eksozom)', trigger: 'Operasyondan 30 / 90 gün sonra', actions: ['PRP paketi teklifi', 'Randevu linki', 'Eskişehir/Bursa yerel hastaya şube daveti'], runs: 341, conv: '₺612.000 ek ciro' },
    { id: 'au6', on: true, name: 'Doğum günü & yıl dönümü', trigger: 'Hastanın doğum günü / ekim yıl dönümü', actions: ['Kutlama mesajı', 'Arkadaşını getir: iki tarafa PRP hediye'], runs: 223, conv: '19 referans lead' },
    { id: 'au7', on: false, name: 'Randevuya gelmeyen (No-show) kurtarma', trigger: 'Analiz randevusuna gelmedi', actions: ['Aynı gün SMS: yeni saat önerisi', 'Ertesi gün YZ çağrı ile arama'], runs: 76, conv: '%44 yeniden randevu' },
    { id: 'au8', on: true, name: 'Ödeme hatırlatma', trigger: 'Taksit / bakiye vadesi 3 gün kaldı', actions: ['WhatsApp ödeme linki', 'Vade günü SMS', 'Gecikmede muhasebeye görev'], runs: 158, conv: '%96 zamanında tahsilat' }
  ];

  const templates = [
    { id: 'tp1', ch: 'WhatsApp', name: 'Karşılama (TR)', text: 'Merhaba {ad} 👋 XPRIME Hair\'e hoş geldiniz! Ücretsiz saç analiziniz için ön, tepe ve arka bölgeden 3 fotoğraf gönderebilir misiniz? Uzman ekibimiz 30 dk içinde size dönecek.' },
    { id: 'tp2', ch: 'WhatsApp', name: 'Welcome (EN)', text: 'Hi {ad} 👋 Welcome to XPRIME Hair! Please send us 3 photos (front, top, back) for your free hair analysis — our team will reply within 30 minutes.' },
    { id: 'tp3', ch: 'WhatsApp', name: 'Willkommen (DE)', text: 'Hallo {ad} 👋 Willkommen bei XPRIME Hair! Senden Sie uns bitte 3 Fotos (vorne, oben, hinten) für Ihre kostenlose Haaranalyse.' },
    { id: 'tp4', ch: 'WhatsApp', name: 'ترحيب (AR)', text: 'مرحباً {ad} 👋 أهلاً بك في XPRIME Hair! أرسل لنا 3 صور (أمام، أعلى، خلف) لتحليل مجاني لشعرك.' },
    { id: 'tp5', ch: 'SMS', name: 'Randevu hatırlatma', text: 'Sayın {ad}, {tarih} {saat} {sube} şubemizdeki randevunuzu hatırlatırız. Değişiklik için yanıtlayın. XPRIME Hair' },
    { id: 'tp6', ch: 'SMS', name: '6. ay kontrol daveti', text: 'Sayın {ad}, ekiminizin 6. ayı doldu! Ücretsiz gelişim kontrolünüz için randevu alın. XPRIME Hair' },
    { id: 'tp7', ch: 'WhatsApp', name: 'PRP kampanyası', text: '{ad} Bey, ekim sonrası saçlarınızı güçlendirmek için 3 seans PRP paketinde size özel %25 indirim tanımladık 🎁 Randevu için yanıtlamanız yeterli.' }
  ];

  const segments = [
    { id: 'sg1', name: 'Teklif aldı, 30+ gündür dönmedi', count: 0, filter: l => l.stage === 'offer' && (now - new Date(l.created)) / DAY > 30, pot: 'yüksek' },
    { id: 'sg2', name: 'Kaybedilen (fiyat nedeniyle)', count: 0, filter: l => l.stage === 'lost' && /Fiyat/.test(l.lostReason || ''), pot: 'orta' },
    { id: 'sg3', name: '6. ay kontrolü gelmeyen hastalar', count: 0, filter: null, pot: 'yüksek' },
    { id: 'sg4', name: 'PRP almamış eski hastalar (TR)', count: 0, filter: null, pot: 'yüksek' },
    { id: 'sg5', name: 'Almanca konuşan sıcak lead\'ler', count: 0, filter: l => l.lang === 'DE' && ['contacted', 'analysis', 'offer'].includes(l.stage), pot: 'orta' },
    { id: 'sg6', name: 'Sakal ekimi soran ama ektirmeyen', count: 0, filter: l => l.pkg === 'beard' && !['done', 'scheduled'].includes(l.stage), pot: 'orta' }
  ];

  const integrations = [
    { id: 'meta', name: 'Meta Lead Ads', sub: 'Facebook & Instagram form reklamları', cat: 'Reklam', status: 'Bağlı', icon: 'meta', detail: 'XPRIME Hair · 4 form · son lead 6 dk önce' },
    { id: 'capi', name: 'Meta Conversions API', sub: 'Satışı reklama geri bildir (offline dönüşüm)', cat: 'Reklam', status: 'Bağlı', icon: 'meta', detail: 'Kapora + Operasyon olayları gönderiliyor' },
    { id: 'gads', name: 'Google Ads Lead Formları', sub: 'Webhook ile anlık lead', cat: 'Reklam', status: 'Bağlı', icon: 'google', detail: '3 kampanya · webhook doğrulandı' },
    { id: 'gconv', name: 'Google Ads Offline Dönüşüm', sub: 'GCLID ile satış eşleştirme', cat: 'Reklam', status: 'Bağlı', icon: 'google', detail: 'Günlük 03:00 yükleme' },
    { id: 'tiktok', name: 'TikTok Lead Generation', sub: 'Instant Form leadleri', cat: 'Reklam', status: 'Bağlı', icon: 'tiktok', detail: '1 form' },
    { id: 'webform', name: 'Web Sitesi Formu', sub: 'Siteye gömülü form + UTM yakalama', cat: 'Reklam', status: 'Bağlı', icon: 'web', detail: 'Spam filtresi açık' },
    { id: 'wa', name: 'WhatsApp Business API', sub: 'Resmi Cloud API · çoklu temsilci', cat: 'Mesajlaşma', status: 'Bağlı', icon: 'wa', detail: '2 numara · 7 onaylı şablon' },
    { id: 'ig', name: 'Instagram DM', sub: 'DM gelen kutusu + otomatik yanıt', cat: 'Mesajlaşma', status: 'Bağlı', icon: 'ig', detail: '@xprimesacekim' },
    { id: 'msg', name: 'Facebook Messenger', sub: 'Sayfa mesajları', cat: 'Mesajlaşma', status: 'Bağlı', icon: 'meta', detail: '' },
    { id: 'sms', name: 'Toplu SMS (Netgsm / İletimerkezi)', sub: 'Başlıklı SMS · İYS uyumlu', cat: 'Mesajlaşma', status: 'Bağlı', icon: 'sms', detail: 'Başlık: XPRIMEHAIR' },
    { id: 'iys', name: 'İYS (İleti Yönetim Sistemi)', sub: 'Ticari ileti izinleri senkronu', cat: 'Uyum', status: 'Bağlı', icon: 'iys', detail: 'Günlük senkron' },
    { id: 'efatura', name: 'e-Fatura / e-Arşiv', sub: 'Entegratör bağlantısı', cat: 'Finans', status: 'Kurulum bekliyor', icon: 'inv', detail: '' },
    { id: 'paytr', name: 'Sanal POS / Ödeme Linki', sub: 'Kapora için ödeme linki', cat: 'Finans', status: 'Bağlı', icon: 'pay', detail: '' },
    { id: 'gcal', name: 'Google Takvim', sub: 'Doktor takvimi çift yönlü', cat: 'Operasyon', status: 'Bağlı', icon: 'google', detail: '' },
    { id: 'aivoice', name: 'YZ Çağrı Merkezi & Resepsiyon', sub: '7/24 sesli asistan · TR/EN/DE/AR', cat: 'Yapay Zeka', status: 'Bağlı', icon: 'ai', detail: 'Opsiyonel modül' },
    { id: 'zapier', name: 'Zapier / Webhook', sub: 'Dış sistemlere veri aktarımı', cat: 'Diğer', status: 'Pasif', icon: 'web', detail: '' }
  ];

  const modules = [
    { id: 'm-lead', name: 'Lead & Satış Hunisi', core: true }, { id: 'm-patient', name: 'Hasta Kartı 360°', core: true }, { id: 'm-cal', name: 'Randevu & Operasyon Takvimi', core: true },
    { id: 'm-offer', name: 'Teklif Oluşturucu (çok dövizli PDF)', core: true }, { id: 'm-inbox', name: 'Ortak Gelen Kutusu (WA/IG/SMS)', core: false }, { id: 'm-bulk', name: 'Toplu SMS & WhatsApp Kampanyaları', core: false },
    { id: 'm-auto', name: 'Otomasyonlar & Geri Kazanım', core: false }, { id: 'm-transfer', name: 'Transfer & Konaklama', core: false }, { id: 'm-fin', name: 'Ön Muhasebe & Kasa', core: false },
    { id: 'm-stock', name: 'Stok & Sarf Malzeme', core: false }, { id: 'm-report', name: 'Reklam ROI & Raporlar', core: false }, { id: 'm-ads', name: 'Meta/Google/TikTok Lead Entegrasyonu', core: false },
    { id: 'm-ai', name: 'YZ Çağrı Merkezi & Resepsiyon', core: false, ai: true }, { id: 'm-aiassist', name: 'YZ Satış Asistanı (yanıt önerisi, skor)', core: false, ai: true }, { id: 'm-portal', name: 'Hasta Mobil Portalı', core: false }
  ];

  // ---- TEK KLİNİK + KÜÇÜK EKİP (Ahmet Bey: 1 şube, yeni başlıyoruz) ----
  const OWN = { u5: 'u4', u9: 'u6', u3: 'u2', u7: 'u4', u8: 'u1' };
  branches.splice(0, branches.length, { id: 'ist', name: 'XPRIME Klinik', short: 'XP', district: 'Merkez', rooms: 3 });
  users.forEach(u => { if (OWN[u.id]) u.role = 'Pasif'; if (u.branch !== 'all') u.branch = 'ist'; });
  const fixO = o => { if (o.owner && OWN[o.owner]) o.owner = OWN[o.owner]; if (o.doctor && OWN[o.doctor]) o.doctor = OWN[o.doctor]; if (o.branch && o.branch !== 'all') o.branch = 'ist'; };
  for (let k = appts.length - 1; k >= 0; k--) if (appts[k].branch !== 'ist') appts.splice(k, 1);
  [leads, patients, appts, tx, transfers].forEach(arr => arr.forEach(fixO));
  leads.forEach(l => (l.notes || []).forEach(n => { if (OWN[n.by]) n.by = OWN[n.by]; }));
  window.XP_SEED = { branches, users, countries, sources, campaigns, stages, packages, addons, fx, leads, patients, appts, transfers, threads, tx, stock, aiCalls, automations, templates, segments, integrations, modules, postopPlan };
  window.XP_UTIL = { rnd, pick, ri, DAY, now, today0, mkPhone, countries };
})();
