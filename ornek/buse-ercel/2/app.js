(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const WA = 'https://wa.me/905316297377?text=';
  const wa = t => WA + encodeURIComponent(t);
  document.documentElement.classList.add('js');

  /* menü */
  const burger = $('#burger'), sheet = $('#sheet');
  const setSheet = on => { sheet.classList.toggle('open', on); burger.setAttribute('aria-expanded', on); sheet.setAttribute('aria-hidden', !on); burger.setAttribute('aria-label', on ? 'Menüyü kapat' : 'Menüyü aç'); document.body.style.overflow = on ? 'hidden' : ''; document.body.classList.toggle('menu-open', on); };
  burger.addEventListener('click', () => setSheet(!sheet.classList.contains('open')));
  $$('a', sheet).forEach(a => a.addEventListener('click', () => setSheet(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape') setSheet(false); });

  /* scroll: ilerleme, üst bar, parallax */
  const prog = $('#progress'), top = $('#top'), par = $$('[data-par]');
  let ticking = false;
  const onScroll = () => {
    const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
    prog.style.width = (h > 0 ? y / h * 100 : 0) + '%';
    top.classList.toggle('solid', y > 40);
    if (!reduce && innerWidth > 700) par.forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.bottom < -100 || r.top > innerHeight + 100) return;
      const d = (r.top + r.height / 2 - innerHeight / 2) * parseFloat(el.dataset.par);
      el.style.transform = `translate3d(0,${d.toFixed(1)}px,0)`;
    });
    ticking = false;
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  /* açılış animasyonları */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12, rootMargin: '0px 0px -6% 0px' });
  $$('.rv,.rvimg').forEach(el => io.observe(el));

  /* sayaçlar */
  const fmt = (n, d) => n.toFixed(d).replace('.', ',');
  const co = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; co.unobserve(e.target);
    const el = e.target, end = parseFloat(el.dataset.count), d = +(el.dataset.dec || 0);
    if (reduce) { el.textContent = fmt(end, d); return; }
    const t0 = performance.now(), dur = 1400;
    const step = t => { const p = Math.min(1, (t - t0) / dur), v = end * (1 - Math.pow(1 - p, 3)); el.textContent = fmt(v, d); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }), { threshold: .6 });
  $$('[data-count]').forEach(el => co.observe(el));

  /* içindekiler: imleçle fotoğraf önizleme (yalnız masaüstü) */
  const tocp = $('#tocp');
  if (tocp && matchMedia('(hover:hover) and (min-width:960px)').matches) {
    const im = $('img', tocp);
    $$('#toc a').forEach(a => {
      a.addEventListener('mouseenter', () => { im.src = a.dataset.img; tocp.classList.add('on'); });
      a.addEventListener('mouseleave', () => tocp.classList.remove('on'));
      a.addEventListener('mousemove', e => { tocp.style.left = (e.clientX + 30) + 'px'; tocp.style.top = (e.clientY - 150) + 'px'; });
    });
  }

  /* yorumlar */
  const rail = $('#rail'), rn = $('#rnum');
  if (rail) {
    const cards = $$('figure', rail), pad = n => String(n).padStart(2, '0');
    const cur = () => { const x = rail.scrollLeft; let best = 0, bd = 1e9; cards.forEach((c, i) => { const d = Math.abs(c.offsetLeft - rail.offsetLeft - x); if (d < bd) { bd = d; best = i; } }); return best; };
    const go = i => { i = (i + cards.length) % cards.length; rail.scrollTo({ left: cards[i].offsetLeft - rail.offsetLeft, behavior: reduce ? 'auto' : 'smooth' }); };
    const upd = () => { rn.textContent = `${pad(cur() + 1)} / ${pad(cards.length)}`; };
    rail.addEventListener('scroll', () => requestAnimationFrame(upd), { passive: true });
    $('#rprev').addEventListener('click', () => go(cur() - 1));
    $('#rnext').addEventListener('click', () => go(cur() + 1));
    rail.addEventListener('keydown', e => { if (e.key === 'ArrowRight') go(cur() + 1); if (e.key === 'ArrowLeft') go(cur() - 1); });
    upd();
  }

  /* şube haritası */
  const BRANCHES = [
    { id: 'kepez', c: 'Kepez · Antalya', il: 'antalya', ad: 'Emek Mah. Sakarya Bulvarı, Tekin Apt. No: 334/A, Kepez / Antalya', tel: '0531 629 73 77', lon: 30.71, lat: 36.93, real: true, main: true, dx: -10, dy: -9, anchor: 'end', maps: 'https://www.google.com/maps/place/Buse+Ercel+Beauty+%26+Wellness+Kepez+G%C3%BCzellik+Merkezi/data=!4m2!3m1!1s0x0:0x5ed4991612f186f8' },
    { id: 'alanya', c: 'Alanya', il: 'antalya', ad: 'Alanya / Antalya · açık adres doğrulanmadı, WhatsApp\'tan sorun', tel: '0531 629 73 77', lon: 32.0, lat: 36.55, real: false, dx: 8, dy: 14, anchor: 'start' },
    { id: 'tarsus', c: 'Tarsus · Mersin', il: 'mersin', ad: 'Tarsus / Mersin · açık adres doğrulanmadı, WhatsApp\'tan sorun', tel: '0531 629 73 77', lon: 34.89, lat: 36.92, real: false, dx: 0, dy: -12, anchor: 'middle' },
    { id: 'urfa', c: 'Şanlıurfa', il: 'sanliurfa', ad: 'Karaköprü, Mehmet Hafız Bulvarı, Güllübağ Mah. No: 119/B', tel: '0501 566 46 63', lon: 38.79, lat: 37.16, real: true, dx: 0, dy: -12, anchor: 'middle', hours: 'Her gün 09:00 – 19:00 (üçüncü taraf rehber kaydı, teyit edilecek)' },
    { id: 'aydin', c: 'Aydın', il: 'aydin', ad: 'Aydın · açık adres doğrulanmadı, WhatsApp\'tan sorun', tel: '0531 629 73 77', lon: 27.84, lat: 37.85, real: false, dx: 0, dy: -12, anchor: 'middle' }
  ];
  const asc = t => t.toLowerCase().replace(/ı/g, 'i').replace(/ş/g, 's').replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ö/g, 'o').replace(/ç/g, 'c').replace(/i̇/g, 'i');
  const bt = $('#btable'), dots = $('#mapdots'), info = $('#binfo'), ilg = $('#mapil'), tip = $('#maptip');
  if (bt && dots) {
    const ns = 'http://www.w3.org/2000/svg', nodes = {};
    BRANCHES.forEach(b => {
      const li = document.createElement('li');
      li.innerHTML = '<button type="button"><span class="c"></span><span class="a"></span><em class="badge"></em></button>';
      $('.c', li).textContent = b.c; $('.a', li).textContent = b.ad;
      const bd = $('.badge', li); bd.textContent = b.main ? 'ana şube' : b.real ? 'açık adres' : 'adres yok'; if (!b.main && !b.real) bd.classList.add('dim');
      bt.appendChild(li); nodes[b.id] = { li };
      $('button', li).addEventListener('click', () => select(b.id));
    });
    function select(id) {
      const b = BRANCHES.find(x => x.id === id);
      Object.entries(nodes).forEach(([k, n]) => { const on = k === id; n.li.classList.toggle('on', on); if (n.c) { n.c.classList.toggle('on', on); n.ping.classList.toggle('on', on); } });
      $$('#mapil .il').forEach(p => p.classList.toggle('sel', p.dataset.k === b.il));
      info.innerHTML = '';
      const tag = document.createElement('span'); tag.className = 'tag'; tag.textContent = b.real ? 'Doğrulanmış bilgi' : 'Adres doğrulanmadı'; info.appendChild(tag);
      const h = document.createElement('h3'); h.textContent = b.c + (b.main ? ' · ana şube' : ''); info.appendChild(h);
      const p = document.createElement('p'); p.textContent = b.ad + (b.hours ? ' · ' + b.hours : ''); info.appendChild(p);
      const mk = (href, svg, txt) => { const a = document.createElement('a'); a.href = href; if (/^http/.test(href)) { a.target = '_blank'; a.rel = 'noopener'; } a.innerHTML = `<svg class="ic"><use href="#${svg}"/></svg><span></span>`; $('span', a).textContent = txt; info.appendChild(a); };
      mk('tel:+9' + b.tel.replace(/\s/g, ''), 'i-phone', b.tel);
      mk(wa(`Merhaba, ${b.c} şubesi için randevu almak istiyorum.`), 'i-wa', 'WhatsApp');
      if (b.maps) mk(b.maps, 'i-pin', 'Yol tarifi');
    }
    select('kepez');
    fetch('assets/data/tr-iller.json').then(r => r.json()).then(M => {
      const X = lon => (lon - M.lon0) * M.k * M.sx, Y = lat => (M.lat1 - lat) * M.sx, have = new Set(BRANCHES.map(b => b.il));
      M.il.forEach(il => { const k = asc(il.n), p = document.createElementNS(ns, 'path'); p.setAttribute('d', il.d); p.setAttribute('class', 'il' + (have.has(k) ? ' has' : '')); p.dataset.k = k; p.dataset.n = il.n; ilg.appendChild(p); });
      const box = $('.mapbox');
      ilg.addEventListener('pointermove', e => { const p = e.target.closest('.il'); if (!p) { tip.classList.remove('on'); return; } const r = box.getBoundingClientRect(); tip.textContent = p.dataset.n; tip.style.left = (e.clientX - r.left + 12) + 'px'; tip.style.top = (e.clientY - r.top - 8) + 'px'; tip.classList.add('on'); });
      ilg.addEventListener('pointerleave', () => tip.classList.remove('on'));
      BRANCHES.forEach(b => {
        const gx = X(b.lon), gy = Y(b.lat), ping = document.createElementNS(ns, 'circle'), c = document.createElementNS(ns, 'circle'), t = document.createElementNS(ns, 'text');
        ping.setAttribute('cx', gx); ping.setAttribute('cy', gy); ping.setAttribute('r', 5); ping.setAttribute('class', 'mp');
        c.setAttribute('cx', gx); c.setAttribute('cy', gy); c.setAttribute('r', b.main ? 8 : 6.5); c.setAttribute('class', 'md' + (b.main ? ' main' : '') + (b.real ? '' : ' demo')); c.setAttribute('tabindex', '0'); c.setAttribute('role', 'button'); c.setAttribute('aria-label', b.c + ' şubesi');
        t.setAttribute('x', gx + b.dx); t.setAttribute('y', gy + b.dy); t.setAttribute('text-anchor', b.anchor); t.setAttribute('class', 'ml'); t.textContent = b.c.split(' · ')[0];
        c.addEventListener('click', () => select(b.id)); c.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(b.id); } });
        dots.append(ping, c, t); Object.assign(nodes[b.id], { c, ping });
      });
      if (innerWidth < 700) $('#map').setAttribute('viewBox', '40 70 760 360');
      select('kepez');
    }).catch(() => { info.insertAdjacentHTML('beforeend', '<p>Harita yüklenemedi, şube listesini kullanabilirsiniz.</p>'); });
  }

  /* Ayşe demo sohbet (yalnız doğrulanmış bilgiler) */
  const log = $('#clog');
  const ANS = {
    hiz: { q: 'Hangi hizmetler var?', a: 'Saç tasarımı, cilt bakımı, lazer epilasyon, kirpik, protez tırnak ve manikür, kalıcı makyaj, bölgesel incelme ve reformer pilates. Hangisi için bilgi vermemi istersiniz?' },
    lazer: { q: 'Lazer acı verir mi?', a: 'Buz başlıklı lazer sistemiyle konforlu bir uygulama hedefleniyor. His kişiden kişiye değişir; işlem öncesinde uzmanımız neler hissedebileceğinizi anlatır.' },
    randevu: { q: 'Randevu nasıl alırım?', a: 'WhatsApp\'tan hangi hizmeti istediğinizi ve uygun günleri yazmanız yeterli. Ekibimiz saati netleştirir. <a href="' + wa('Merhaba, randevu almak istiyorum.') + '" target="_blank" rel="noopener">WhatsApp\'ı aç</a>' },
    fiyat: { q: 'Fiyatlar nedir?', a: 'Fiyat uygulamaya, bölgeye ve seans planına göre değişiyor. Yanlış bilgi vermemek için güncel fiyatı ekibimizden WhatsApp\'ta alabilirsiniz.' },
    sube: { q: 'Şubeler nerede?', a: 'Ana şubemiz Kepez / Antalya\'da: Emek Mah. Sakarya Bulvarı, Tekin Apt. No: 334/A. Alanya, Tarsus, Aydın ve Şanlıurfa şubeleri de var; Kepez dışındaki şubelerin açık adresi için WhatsApp\'tan yazabilirsiniz.' }
  };
  const add = (cls, html) => { const d = document.createElement('div'); d.className = 'msg ' + cls; d.innerHTML = html; log.appendChild(d); log.scrollTo({ top: log.scrollHeight, behavior: reduce ? 'auto' : 'smooth' }); };
  let busy = false;
  $$('#cchips button').forEach(b => b.addEventListener('click', () => {
    if (busy) return; busy = true;
    const a = ANS[b.dataset.q]; add('user', a.q);
    setTimeout(() => { add('bot', a.a); busy = false; }, reduce ? 0 : 650);
  }));

  /* SSS: aynı anda tek açık */
  $$('#acc details').forEach(d => d.addEventListener('toggle', () => { if (d.open) $$('#acc details').forEach(o => { if (o !== d) o.open = false; }); }));
})();
