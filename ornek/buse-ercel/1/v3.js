/* Buse Ercel v3 — dolu sayfa bileşenleri: bükülen başlık, yatay galeri, önce/sonra, ritüel, sihirbaz, harita, sohbet, program, sadakat */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const WA = 'https://wa.me/905316297377';
const wa = t => WA + '?text=' + encodeURIComponent(t);

export const BRANCHES = [
  { id: 'kepez', c: 'Kepez · Antalya', il: 'antalya', ad: 'Emek Mah. Sakarya Bulvarı, Tekin Apt. No: 334/A, Kepez / Antalya', tel: '0531 629 73 77', lon: 30.71, lat: 36.93, real: true, main: true, dx: -10, dy: -9, anchor: 'end', maps: 'https://www.google.com/maps/place/Buse+Ercel+Beauty+%26+Wellness+Kepez+G%C3%BCzellik+Merkezi/data=!4m2!3m1!1s0x0:0x5ed4991612f186f8' },
  { id: 'alanya', c: 'Alanya', il: 'antalya', ad: 'Alanya / Antalya · açık adres için WhatsApp\'tan yazın', tel: '0531 629 73 77', lon: 32.0, lat: 36.55, real: false, dx: 8, dy: 12, anchor: 'start' },
  { id: 'tarsus', c: 'Tarsus · Mersin', il: 'mersin', ad: 'Tarsus / Mersin · açık adres için WhatsApp\'tan yazın', tel: '0531 629 73 77', lon: 34.89, lat: 36.92, real: false, dx: 0, dy: -12, anchor: 'middle' },
  { id: 'urfa', c: 'Şanlıurfa', il: 'sanliurfa', ad: 'Karaköprü, Mehmet Hafız Bulvarı, Güllübağ Mah. No: 119/B (TED Yapı altı)', tel: '0501 566 46 63', lon: 38.79, lat: 37.16, real: true, dx: 0, dy: -12, anchor: 'middle', hours: 'Her gün 09:00 – 19:00 (üçüncü taraf rehber kaydı, teyit önerilir)' },
  { id: 'aydin', c: 'Aydın', il: 'aydin', ad: 'Aydın · açık adres için WhatsApp\'tan yazın', tel: '0531 629 73 77', lon: 27.84, lat: 37.85, real: false, dx: 0, dy: -12, anchor: 'middle' },
];
const asc = t => t.toLowerCase().replace(/ı/g, 'i').replace(/ş/g, 's').replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ö/g, 'o').replace(/ç/g, 'c').replace(/i̇/g, 'i');

export function setupV3({ reduce, isMobile, goTo }) {
  const H = () => innerHeight;
  const pagePos = el => { const r = el.getBoundingClientRect(); return { top: r.top, h: r.height }; };

  /* ---- arka plan fotoğrafları (bulanık, katmanlı) ---- */
  $$('[data-bg]').forEach(el => el.style.setProperty('--bg', `url(${el.dataset.bg})`));

  /* ---- video yuvaları: dosya yoksa fotoğrafa düşer ---- */
  const hasVideo = async name => { try { const r = await fetch(`../v5/assets/video/${name}.mp4`, { method: 'HEAD' }); return r.ok; } catch (e) { return false; } };
  $$('video[data-video]').forEach(async v => {
    if (!(await hasVideo(v.dataset.video))) return;
    v.poster = `../v5/assets/video/${v.dataset.video}.jpg`; v.src = `../v5/assets/video/${v.dataset.video}.mp4`; v.closest('section').classList.add('has-vid');
    if (reduce) return;
    new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); })).observe(v);
  });
  const vc = $('#vcard'), dlg = $('#vmodal'), mv = $('#vmv');
  if (vc) {
    hasVideo(vc.dataset.video).then(ok => { if (!ok) { vc.classList.add('novid'); vc.disabled = true; vc.setAttribute('aria-label', 'Karşılama videosu yakında'); } });
    vc.addEventListener('click', () => { mv.src = `../v5/assets/video/${vc.dataset.video}.mp4`; if (dlg.showModal) dlg.showModal(); mv.play().catch(() => {}); });
    const close = () => { mv.pause(); mv.removeAttribute('src'); dlg.close(); };
    $('#vclose').addEventListener('click', close); dlg.addEventListener('click', e => { if (e.target === dlg) close(); });
  }

  /* ---- sayaçlar ---- */
  const fmt = (v, dec) => v.toFixed(dec).replace('.', ',');
  const counters = $$('[data-count]');
  const setC = (el, k) => { const to = parseFloat(el.dataset.count), dec = +(el.dataset.dec || 0); el.textContent = (el.dataset.pre || '') + fmt(to * k, dec) + (el.dataset.suf || ''); };
  if (reduce) counters.forEach(el => setC(el, 1));
  else {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return; io.unobserve(e.target); const el = e.target, t0 = performance.now(), D = 1600;
      (function s(now) { const k = clamp((now - t0) / D), ease = 1 - Math.pow(1 - k, 3); setC(el, ease); if (k < 1) requestAnimationFrame(s); })(t0);
    }), { threshold: .5 });
    counters.forEach(el => io.observe(el));
  }

  /* ---- bükülen başlık ---- */
  const bends = $$('[data-bend]');
  bends.forEach(l => { const t = l.textContent; l.textContent = ''; [...t].forEach(ch => { const s = document.createElement('span'); s.className = 'ch'; s.textContent = ch === ' ' ? ' ' : ch; l.appendChild(s); }); });
  const chars = $$('.bl .ch');
  if (!reduce && matchMedia('(hover:hover) and (pointer:fine)').matches && chars.length) {
    let mx = -9999, my = -9999, raf = 0;
    const run = () => {
      raf = 0;
      for (const c of chars) {
        const r = c.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, dx = mx - cx, dy = my - cy, d = Math.hypot(dx, dy), k = Math.max(0, 1 - d / 280);
        c.style.transform = k > 0 ? `translate(${(dx * .16 * k).toFixed(1)}px,${(dy * .22 * k).toFixed(1)}px) skewX(${(-dx / 40 * k).toFixed(1)}deg) scale(${(1 + k * .16).toFixed(3)})` : '';
      }
    };
    addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; if (!raf && scrollY < H() * 1.1) raf = requestAnimationFrame(run); }, { passive: true });
  }

  /* ---- manifesto: kelime kelime aydınlanır ---- */
  const mf = $('#mf');
  if (mf) {
    const words = mf.textContent.trim().split(/\s+/); mf.textContent = '';
    const spans = words.map(w => { const s = document.createElement('span'); s.className = 'mw'; s.textContent = w + ' '; mf.appendChild(s); return s; });
    const upd = () => { const r = mf.getBoundingClientRect(), p = clamp((H() * .82 - r.top) / (r.height + H() * .35)); const n = Math.round(p * spans.length); spans.forEach((s, i) => s.classList.toggle('lit', i < n)); };
    if (reduce) spans.forEach(s => s.classList.add('lit')); else { addEventListener('scroll', upd, { passive: true }); upd(); }
  }

  /* ---- yatay galeri (masaüstü) ---- */
  const hs = $('.hs'), track = $('#hstrack'), bar = $('#hsbar');
  function hsUpdate() {
    if (!hs || matchMedia('(max-width:860px)').matches) { if (track) track.style.transform = ''; return; }
    const r = hs.getBoundingClientRect(), total = hs.offsetHeight - H(), p = clamp(-r.top / total);
    const dist = Math.max(0, track.scrollWidth - innerWidth);
    track.style.transform = `translate3d(${(-p * dist).toFixed(1)}px,0,0)`; if (bar) bar.style.width = (p * 100) + '%';
  }
  addEventListener('scroll', hsUpdate, { passive: true }); addEventListener('resize', hsUpdate); hsUpdate();

  /* ---- önce / sonra ---- */
  const A = $('#ba-a'), B = $('#ba-b'), range = $('#ba-r');
  if (A && B) {
    const W = 1000, Hh = 500; [A, B].forEach(c => { c.width = W; c.height = Hh; });
    let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const a = A.getContext('2d'), b = B.getContext('2d');
    // önce: mat, gözenekli, düz
    let g = a.createLinearGradient(0, 0, W, Hh); g.addColorStop(0, '#6e6358'); g.addColorStop(1, '#4d443b'); a.fillStyle = g; a.fillRect(0, 0, W, Hh);
    for (let i = 0; i < 5200; i++) { const x = rnd() * W, y = rnd() * Hh, r = .6 + rnd() * 2.2; a.fillStyle = `rgba(${rnd() < .5 ? '20,16,12' : '160,148,132'},${.08 + rnd() * .16})`; a.beginPath(); a.arc(x, y, r, 0, 7); a.fill(); }
    for (let i = 0; i < 26; i++) { a.strokeStyle = 'rgba(30,24,18,.14)'; a.lineWidth = 1; a.beginPath(); const y = rnd() * Hh; a.moveTo(0, y); for (let x = 0; x <= W; x += 60) a.lineTo(x, y + (rnd() - .5) * 18); a.stroke(); }
    // sonra: pürüzsüz, sıcak ışıltı
    g = b.createLinearGradient(0, 0, W, Hh); g.addColorStop(0, '#e9cf98'); g.addColorStop(.5, '#c9a45a'); g.addColorStop(1, '#8c6a2e'); b.fillStyle = g; b.fillRect(0, 0, W, Hh);
    const rg = b.createRadialGradient(W * .62, Hh * .3, 10, W * .62, Hh * .3, 520); rg.addColorStop(0, 'rgba(255,248,226,.85)'); rg.addColorStop(1, 'rgba(255,248,226,0)'); b.fillStyle = rg; b.fillRect(0, 0, W, Hh);
    for (let i = 0; i < 18; i++) { const y = rnd() * Hh; const lg = b.createLinearGradient(0, y, W, y + 40); lg.addColorStop(0, 'rgba(255,255,255,0)'); lg.addColorStop(.5, 'rgba(255,255,255,.16)'); lg.addColorStop(1, 'rgba(255,255,255,0)'); b.fillStyle = lg; b.fillRect(0, y, W, 28); }
    for (let i = 0; i < 90; i++) { const x = rnd() * W, y = rnd() * Hh, r = 1 + rnd() * 2.6; b.fillStyle = `rgba(255,252,238,${.35 + rnd() * .5})`; b.beginPath(); b.arc(x, y, r, 0, 7); b.fill(); }
    const clip = $('#ba-clip'), h = $('#ba-h'), setBA = v => { clip.style.clipPath = `inset(0 0 0 ${v}%)`; h.style.left = v + '%'; };
    range.addEventListener('input', () => setBA(+range.value)); setBA(50);
  }

  /* ---- ritüel zaman çizgisi ---- */
  const tl = $('#tl'), tli = $$('#tl li');
  const tlUpd = () => { if (!tl) return; const r = tl.getBoundingClientRect(), p = clamp((H() * .65 - r.top) / r.height); tl.style.setProperty('--p', p.toFixed(3)); tli.forEach(li => { const q = li.getBoundingClientRect(); li.classList.toggle('on', q.top < H() * .68); }); };
  if (reduce) { tl && tl.style.setProperty('--p', 1); tli.forEach(l => l.classList.add('on')); } else { addEventListener('scroll', tlUpd, { passive: true }); tlUpd(); }

  /* ---- mozaik paralaks ---- */
  const mz = $$('.mzi');
  const mzUpd = () => { if (reduce || isMobile) return; mz.forEach(el => { const r = el.getBoundingClientRect(); if (r.bottom < -200 || r.top > H() + 200) return; const p = clamp(((r.top + r.height / 2) - H() / 2) / H(), -1, 1); el.style.transform = `translateY(${(p * +el.dataset.sp).toFixed(1)}px)`; }); };
  addEventListener('scroll', mzUpd, { passive: true }); mzUpd();

  /* ---- reformer programı (demo) ---- */
  const tb = $('#sched tbody');
  if (tb) {
    const days = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'], times = ['09:30', '11:00', '13:00', '17:30', '19:00'];
    const open = [[1, 1, 1, 1, 1, 0], [1, 0, 1, 0, 1, 1], [0, 1, 1, 1, 0, 1], [1, 1, 0, 1, 1, 0], [1, 1, 1, 1, 1, 0]], full = { '2-1': 1, '4-3': 1 };
    times.forEach((t, r) => {
      const tr = document.createElement('tr'), th = document.createElement('td'); th.textContent = t; tr.appendChild(th);
      days.forEach((d, c) => { const td = document.createElement('td'); if (open[r][c]) { const bt = document.createElement('button'); bt.type = 'button'; const isFull = full[r + '-' + c]; bt.textContent = isFull ? 'dolu' : 'reformer'; if (isFull) bt.className = 'full'; bt.setAttribute('aria-label', `${d} ${t} reformer pilates${isFull ? ' (dolu)' : ''}`); bt.dataset.s = d + ' ' + t; td.appendChild(bt); } else td.textContent = '·'; tr.appendChild(td); });
      tb.appendChild(tr);
    });
    const go = document.createElement('a'); go.className = 'tlink'; go.id = 'schedgo'; go.target = '_blank'; go.rel = 'noopener'; go.hidden = true; go.style.marginTop = '18px'; go.style.display = 'none';
    $('.tbl-wrap').after(go);
    tb.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.classList.contains('full')) return; $$('#sched button.on').forEach(x => x.classList.remove('on')); b.classList.add('on'); go.innerHTML = `${b.dataset.s} için WhatsApp'tan yer ayırt <svg class="ic"><use href="#i-arrow"/></svg>`; go.href = wa(`Merhaba, ${b.dataset.s} reformer pilates dersi için yer ayırtmak istiyorum.`); go.style.display = 'inline-flex'; go.hidden = false; });
  }

  /* ---- sadakat ---- */
  const lr = $('#lr'), lrv = $('#lrv');
  if (lr) { const tiers = $$('.tier'), up = () => { const n = +lr.value; lrv.textContent = n; tiers.forEach(t => t.classList.remove('on')); tiers[n >= 10 ? 2 : n >= 5 ? 1 : 0].classList.add('on'); }; lr.addEventListener('input', up); up(); }

  /* ---- randevu sihirbazı ---- */
  const wz = $('#wz');
  if (wz) {
    const body = $('#wzb'), steps = $$('.wz-steps li'), go = $('#wzgo'), back = $('#wzback'), sel = {};
    const svc = ['Saç tasarımı', 'Cilt bakımı / Hydrafacial', 'Lazer epilasyon', 'Kirpik', 'Tırnak', 'Kalıcı makyaj', 'Bölgesel incelme', 'Reformer pilates'];
    const nextDays = () => { const o = []; const d = new Date(); for (let i = 1; o.length < 6; i++) { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate() + i); if (x.getDay() === 0) continue; o.push(x.toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long' })); } return o; };
    const defs = [
      { k: 'svc', q: 'Hangi hizmet için geliyorsunuz?', o: () => svc },
      { k: 'sube', q: 'Hangi şubeyi tercih edersiniz?', o: () => BRANCHES.map(b => b.c) },
      { k: 'gun', q: 'Hangi gün size uygun?', o: nextDays },
      { k: 'saat', q: 'Hangi saat aralığı?', o: () => ['10:00 – 12:00', '12:00 – 14:00', '14:00 – 16:00', '16:00 – 18:00'] },
    ];
    let step = 0;
    const render = () => {
      steps.forEach((s, i) => { s.classList.toggle('on', i === step); s.classList.toggle('done', i < step); });
      wz.classList.toggle('has-back', step > 0); wz.classList.toggle('ready', step >= defs.length);
      body.innerHTML = '';
      if (step < defs.length) {
        const d = defs[step], q = document.createElement('p'); q.className = 'wz-q'; q.textContent = d.q; body.appendChild(q);
        const box = document.createElement('div'); box.className = 'opts';
        d.o().forEach(v => { const b = document.createElement('button'); b.type = 'button'; b.textContent = v; if (sel[d.k] === v) b.className = 'on'; b.addEventListener('click', () => { sel[d.k] = v; step++; render(); }); box.appendChild(b); });
        body.appendChild(box);
      } else {
        const p = document.createElement('p'); p.className = 'wz-sum'; p.innerHTML = `<em>${sel.svc}</em> için <em>${sel.sube}</em> şubesinde <em>${sel.gun}</em>, <em>${sel.saat}</em> arası bir randevu istiyorsunuz. Mesajı WhatsApp'ta ekibimize gönderin; boş saati teyit edelim.`;
        body.appendChild(p);
        go.href = wa(`Merhaba, ${sel.sube} şubesinde ${sel.gun}, ${sel.saat} arası ${sel.svc} için randevu almak istiyorum.`);
      }
    };
    back.addEventListener('click', () => { if (step > 0) { step--; render(); } });
    render();
  }

  /* ---- şube haritası: gerçek il sınırları (GeoJSON → SVG) ---- */
  const bt = $('#btable'), dots = $('#mapdots'), info = $('#mapinfo'), ilg = $('#mapil'), tip = $('#maptip');
  if (bt && dots) {
    const ns = 'http://www.w3.org/2000/svg', nodes = {};
    BRANCHES.forEach(b => {
      const li = document.createElement('li'); li.dataset.b = b.id;
      li.innerHTML = `<button type="button"><span class="c"></span><span class="a"></span>${b.main ? '<em class="badge">ana şube</em>' : b.real ? '<em class="badge">açık adres</em>' : '<em class="badge dim">adres yakında</em>'}</button>`;
      $('.c', li).textContent = b.c; $('.a', li).textContent = b.ad; bt.appendChild(li); nodes[b.id] = { li };
      li.querySelector('button').addEventListener('click', () => select(b.id));
    });
    function select(id) {
      const b = BRANCHES.find(x => x.id === id);
      Object.entries(nodes).forEach(([k, n]) => { const on = k === id; n.li.classList.toggle('on', on); if (n.c) { n.c.classList.toggle('on', on); n.ping.classList.toggle('on', on); n.g.classList.toggle('on', on); } });
      $$('#mapil .il').forEach(p => p.classList.toggle('sel', p.dataset.k === b.il));
      info.innerHTML = '';
      const tag = document.createElement('span'); tag.className = 'tag'; tag.textContent = b.real ? 'Doğrulanmış bilgi' : 'Demo: adres doğrulanmadı · WhatsApp\'tan sorun'; info.appendChild(tag);
      const h = document.createElement('h3'); h.textContent = b.c + (b.main ? ' · ana şube' : ''); info.appendChild(h);
      const p = document.createElement('p'); p.textContent = b.ad + (b.hours ? ' · ' + b.hours : ''); info.appendChild(p);
      const mk = (href, svg, txt) => { const a = document.createElement('a'); a.href = href; if (/^http/.test(href)) { a.target = '_blank'; a.rel = 'noopener'; } a.innerHTML = `<svg class="ic"><use href="#${svg}"/></svg><span></span>`; $('span', a).textContent = txt; info.appendChild(a); };
      mk('tel:+9' + b.tel.replace(/\s/g, ''), 'i-phone', b.tel); mk(wa(`Merhaba, ${b.c} şubesi için randevu almak istiyorum.`), 'i-wa', 'WhatsApp');
      if (b.maps) mk(b.maps, 'i-pin', 'Yol tarifi');
    }
    fetch('assets/data/tr-iller.json').then(r => r.json()).then(M => {
      const X = lon => (lon - M.lon0) * M.k * M.sx, Y = lat => (M.lat1 - lat) * M.sx, have = new Set(BRANCHES.map(b => b.il));
      M.il.forEach(il => { const k = asc(il.n), p = document.createElementNS(ns, 'path'); p.setAttribute('d', il.d); p.setAttribute('class', 'il' + (have.has(k) ? ' has' : '')); p.dataset.k = k; p.dataset.n = il.n; ilg.appendChild(p); });
      const box = $('.mapbox');
      ilg.addEventListener('pointermove', e => { const p = e.target.closest('.il'); if (!p) { tip.classList.remove('on'); return; } const r = box.getBoundingClientRect(); tip.textContent = p.dataset.n; tip.style.left = (e.clientX - r.left + 12) + 'px'; tip.style.top = (e.clientY - r.top - 8) + 'px'; tip.classList.add('on'); });
      ilg.addEventListener('pointerleave', () => tip.classList.remove('on'));
      BRANCHES.forEach(b => {
        const gx = X(b.lon), gy = Y(b.lat), g = document.createElementNS(ns, 'g'), ping = document.createElementNS(ns, 'circle'), c = document.createElementNS(ns, 'circle'), t = document.createElementNS(ns, 'text');
        ping.setAttribute('cx', gx); ping.setAttribute('cy', gy); ping.setAttribute('r', 5); ping.setAttribute('class', 'mp' + (b.main ? ' main' : ''));
        c.setAttribute('cx', gx); c.setAttribute('cy', gy); c.setAttribute('r', b.main ? 7 : 5.5); c.setAttribute('class', 'md' + (b.main ? ' main' : '') + (b.real ? '' : ' demo')); c.setAttribute('tabindex', '0'); c.setAttribute('role', 'button'); c.setAttribute('aria-label', b.c + ' şubesi');
        t.setAttribute('x', gx + b.dx); t.setAttribute('y', gy + b.dy); t.setAttribute('text-anchor', b.anchor); t.setAttribute('class', 'ml'); t.textContent = b.c.split(' · ')[0];
        g.append(ping, c, t); dots.appendChild(g); Object.assign(nodes[b.id], { c, ping, g });
        c.addEventListener('click', () => select(b.id)); c.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(b.id); } });
      });
      select('kepez');
    }).catch(() => select('kepez'));
  }

  /* ---- Ayşe sohbet (çipli) ---- */
  const chat = $('#chat'), chips = $('#chips');
  if (chat && chips) {
    const ans = {
      sure: ['Hydrafacial ne kadar sürer?', 'Hydrafacial ortalama 30–45 dakika sürer. İşlem sonrası günlük yaşamınıza hemen dönebilirsiniz.'],
      randevu: ['Randevu almak istiyorum.', 'Elbette! Hangi hizmet için? Aşağıdaki "Randevu planlayıcı" ile dört adımda seçebilir ya da WhatsApp\'tan yazabilirsiniz. Randevudan 2 saat önce hatırlatma gönderirim.'],
      adres: ['Neredesiniz?', 'Ana şubemiz Antalya Kepez\'de: Emek Mah. Sakarya Bulvarı, Tekin Apt. No: 334/A. Diğer şubelerimizi "Şubeler" bölümünde görebilirsiniz.'],
      lazer: ['Lazer acı verir mi?', 'Alexandrite ve Diode buz lazer teknolojileriyle işlem konforlu uygulanır. Hissedilen seviye cilt yapınıza ve ağrı eşiğinize göre değişir.'],
    };
    const wait = ms => new Promise(r => setTimeout(r, reduce ? 0 : ms));
    const add = (who, text) => { const m = document.createElement('div'); m.className = 'msg ' + who; m.textContent = text; chat.appendChild(m); chat.scrollTop = chat.scrollHeight; return m; };
    add('a', 'Merhaba! Ben Ayşe, Buse Ercel Beauty & Wellness\'in yapay zekâ asistanıyım. Aşağıdan bir soru seçin.');
    let busy = false;
    chips.addEventListener('click', async e => {
      const b = e.target.closest('button'); if (!b || busy) return; busy = true; const [q, a] = ans[b.dataset.q];
      add('u', q); await wait(500); const t = document.createElement('div'); t.className = 'msg t'; t.innerHTML = '<i></i><i></i><i></i>'; chat.appendChild(t); chat.scrollTop = chat.scrollHeight; await wait(1000); t.remove(); add('a', a); busy = false;
    });
  }

  /* ---- blog rehber kartları → SSS aç ---- */
  $$('a[data-open]').forEach(a => a.addEventListener('click', () => { const d = $$('#acc details')[+a.dataset.open]; if (d) d.open = true; }));

  /* ---- mobil menü ---- */
  const burger = $('#burger'), navEl = $('#nav');
  if (burger) {
    const set = o => { navEl.classList.toggle('open', o); burger.setAttribute('aria-expanded', o); burger.setAttribute('aria-label', o ? 'Menüyü kapat' : 'Menüyü aç'); $('use', burger).setAttribute('href', o ? '#i-close' : '#i-menu'); };
    burger.addEventListener('click', () => set(!navEl.classList.contains('open')));
    $$('#mainnav a').forEach(a => a.addEventListener('click', () => set(false)));
    addEventListener('keydown', e => { if (e.key === 'Escape') set(false); });
  }

  /* ---- sol numaralı bölüm menüsü ---- */
  const side = $('#sidenav');
  if (side) {
    const secs = $$('main > section[data-label]'), items = secs.map((s, i) => { const a = document.createElement('a'); a.href = '#' + (s.id || (s.id = 'bolum-' + (i + 1))); a.innerHTML = `<b>${String(i + 1).padStart(2, '0')}</b><i></i><span>${s.dataset.label}</span>`; a.setAttribute('aria-label', `${i + 1}. ${s.dataset.label}`); side.appendChild(a); return a; });
    const upd = () => { let cur = 0; secs.forEach((s, i) => { const r = s.getBoundingClientRect(); if (r.top < H() * .5 && r.bottom > H() * .5) cur = i; }); items.forEach((a, i) => a.classList.toggle('on', i === cur)); };
    addEventListener('scroll', upd, { passive: true }); upd();
  }
}
