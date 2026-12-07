/* VisitKos · Concept 2 — interactions */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const B = document.body, ROOT = B.dataset.root || '', PAGE = B.dataset.page, LANG = B.dataset.lang || 'en';
  const T = window.VK_T || {}, VK = window.VK || {};
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const areaName = k => (VK.areas || {})[k] || k;
  const toast = m => { const t = $('#toast'); if (!t) return; t.textContent = m; t.classList.add('on'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), 2600); };

  /* ---------- header / mega / drawer ---------- */
  const onScroll = () => B.classList.toggle('scrolled', scrollY > 40);
  onScroll(); addEventListener('scroll', onScroll, { passive: true });
  if (!$('.hero') && !$('.phero')) $('#hdr') && $('#hdr').classList.add('solid');
  const mega = $('#mega'), scrim = $('#scrim'); let megaT;
  const megaOpen = (v, btn) => { if (!mega) return; mega.classList.toggle('open', v); scrim.classList.toggle('on', v); $$('.nav [data-mega]').forEach(li => { li.classList.toggle('open', v && li.contains(btn)); li.firstElementChild.setAttribute('aria-expanded', v && li.contains(btn) ? 'true' : 'false'); }); };
  $$('.nav [data-mega]').forEach(li => {
    const b = li.firstElementChild;
    b.addEventListener('click', () => megaOpen(!mega.classList.contains('open') || !li.classList.contains('open'), b));
    li.addEventListener('mouseenter', () => { if (matchMedia('(hover:hover)').matches) { clearTimeout(megaT); megaOpen(true, b); } });
  });
  [mega, $('#hdr')].forEach(el => el && el.addEventListener('mouseleave', () => { megaT = setTimeout(() => megaOpen(false), 220); }));
  mega && mega.addEventListener('mouseenter', () => clearTimeout(megaT));
  scrim && scrim.addEventListener('click', () => { megaOpen(false); });
  const drawer = $('#drawer');
  $$('[data-open-drawer]').forEach(b => b.addEventListener('click', () => { drawer.classList.add('open'); drawer.setAttribute('aria-hidden', 'false'); B.style.overflow = 'hidden'; }));
  $$('[data-close-drawer]').forEach(b => b.addEventListener('click', () => { drawer.classList.remove('open'); drawer.setAttribute('aria-hidden', 'true'); B.style.overflow = ''; }));
  $$('.lang>button').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); const l = b.parentElement; l.classList.toggle('open'); b.setAttribute('aria-expanded', l.classList.contains('open')); }));
  document.addEventListener('click', e => { $$('.lang.open').forEach(l => { if (!l.contains(e.target)) l.classList.remove('open'); }); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { megaOpen(false); closeAll(); } });

  /* ---------- reveal & parallax ---------- */
  if (!RM) {
    let pend = $$('.rv'), rq = false;
    const chk = () => { rq = false; const h = innerHeight * .94; pend = pend.filter(el => { if (el.getBoundingClientRect().top < h) { el.classList.add('in'); return false; } return true; }); };
    let lt = 0, tt; addEventListener('scroll', () => { if (!pend.length) return; const n = Date.now(); clearTimeout(tt); if (n - lt > 60) { lt = n; chk(); } tt = setTimeout(chk, 80); }, { passive: true }); addEventListener('resize', chk); chk(); setTimeout(chk, 300);
  } else $$('.rv').forEach(el => el.classList.add('in'));
  const par = $$('[data-parallax]');
  if (par.length && !RM) {
    let tick = false;
    const run = () => { const h = innerHeight; par.forEach(el => { const r = el.parentElement.getBoundingClientRect(); if (r.bottom < 0 || r.top > h) return; const f = parseFloat(el.dataset.parallax) || .15; const c = (r.top + r.height / 2 - h / 2); el.style.transform = `translate3d(0,${(-c * f).toFixed(1)}px,0)`; }); tick = false; };
    addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(run); } }, { passive: true }); run();
  }

  /* ---------- hero slideshow ---------- */
  const slides = $$('.hero .slide'), dots = $$('.hero .dots button'); let si = 0, sT;
  const show = i => { slides[si].classList.remove('on'); dots[si] && dots[si].classList.remove('on'); si = (i + slides.length) % slides.length; slides[si].classList.add('on'); dots[si] && dots[si].classList.add('on'); clearTimeout(sT); if (!RM) sT = setTimeout(() => show(si + 1), 7000); };
  if (slides.length > 1) { dots.forEach((d, i) => d.addEventListener('click', () => show(i))); if (!RM) sT = setTimeout(() => show(1), 7000); }

  /* ---------- live weather / wind ---------- */
  const DIRS = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  const dirName = d => DIRS[Math.round(d / 22.5) % 16];
  function beachState(face, w) {
    if (!w) return null; const s = w.speed; let diff = Math.abs(((w.dir - face) % 360 + 540) % 360 - 180);
    if (s < 12) return 'calm';
    if (diff < 60) return s < 20 ? 'breezy' : 'rough';
    if (diff < 110) return s < 30 ? 'breezy' : 'rough';
    return s < 35 ? 'calm' : 'breezy';
  }
  function sunsetCalc(date = new Date(), lat = 36.85, lng = 27.15) {
    const rad = Math.PI / 180, J = date / 864e5 + 2440587.5, n = Math.round(J - 2451545 - 0.0009 - lng / 360);
    const Js = 2451545 + 0.0009 + lng / 360 + n, M = (357.5291 + 0.98560028 * (Js - 2451545)) % 360;
    const C = 1.9148 * Math.sin(M * rad) + 0.02 * Math.sin(2 * M * rad) + 0.0003 * Math.sin(3 * M * rad);
    const l = (M + 102.9372 + C + 180) % 360, Jt = Js + 0.0053 * Math.sin(M * rad) - 0.0069 * Math.sin(2 * l * rad);
    const dec = Math.asin(Math.sin(l * rad) * Math.sin(23.44 * rad));
    const w0 = Math.acos((Math.sin(-0.833 * rad) - Math.sin(lat * rad) * Math.sin(dec)) / (Math.cos(lat * rad) * Math.cos(dec))) / rad;
    return new Date((Jt + w0 / 360 - 2440587.5) * 864e5);
  }
  const athens = d => d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Athens' });
  const setW = (k, v) => $$(`[data-w="${k}"]`).forEach(el => el.textContent = v);
  setW('sunset', athens(sunsetCalc()));
  let WIND = null; const windCbs = [];
  function applyWind() {
    const w = WIND; const tw = T.wind || {};
    $$('[data-face]').forEach(el => { const st = beachState(+el.dataset.face, w); if (!st) return; el.classList.add('st'); el.classList.remove('calm', 'breezy', 'rough'); el.classList.add(st); if (el.hasAttribute('data-beach-wind')) return; el.textContent = tw[st] || st; });
    $$('[data-beach-wind]').forEach(el => { const st = beachState(+el.dataset.face, w); el.innerHTML = `<b style="font:400 28px var(--serif);color:var(--ivory)">${tw[st] || st}</b><br>Wind ${Math.round(w.speed)} km/h from the ${dirName(w.dir)} (${Math.round(w.dir)}°). ${st === 'calm' ? 'Good conditions for swimming.' : st === 'breezy' ? 'Some chop; fine for confident swimmers.' : 'Waves likely — consider a south- or east-facing beach today.'}`; });
    $$('[data-compass] .arrow').forEach(a => a.style.transform = `rotate(${w.dir + 180}deg)`);
    setW('windnum', Math.round(w.speed)); setW('winddir', `${tw.kmh || 'km/h'} · ${tw.from || 'from'} ${dirName(w.dir)}`);
    setW('wind', `${Math.round(w.speed)} ${dirName(w.dir)}`);
    windCbs.forEach(f => f(w));
  }
  async function loadWeather() {
    try {
      const c = JSON.parse(sessionStorage.getItem('vk-w') || 'null');
      if (c && Date.now() - c.t < 15 * 60e3) return c;
      const [a, m] = await Promise.all([
        fetch('https://api.open-meteo.com/v1/forecast?latitude=36.85&longitude=27.15&current=temperature_2m,wind_speed_10m,wind_direction_10m&daily=sunset&timezone=Europe%2FAthens&forecast_days=1').then(r => r.json()),
        fetch('https://marine-api.open-meteo.com/v1/marine?latitude=36.72&longitude=27.05&current=sea_surface_temperature').then(r => r.json()).catch(() => null)]);
      const o = { t: Date.now(), air: a.current.temperature_2m, speed: a.current.wind_speed_10m, dir: a.current.wind_direction_10m, sunset: a.daily && a.daily.sunset ? a.daily.sunset[0].slice(11, 16) : null, sea: m && m.current ? m.current.sea_surface_temperature : null };
      sessionStorage.setItem('vk-w', JSON.stringify(o)); return o;
    } catch (e) { return null; }
  }
  loadWeather().then(o => {
    if (!o) { setW('windnum', '—'); setW('winddir', 'Live data unavailable'); return; }
    setW('air', Math.round(o.air) + '°C'); if (o.sea != null) setW('sea', Math.round(o.sea) + '°C'); if (o.sunset) setW('sunset', o.sunset);
    WIND = { speed: o.speed, dir: o.dir }; applyWind();
  });
  $$('[data-w="sea"]').forEach(el => { if (el.textContent === '—') el.textContent = '…'; });

  /* ---------- opening hours ---------- */
  function openState(h, s) {
    const p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Athens', hour: 'numeric', minute: 'numeric', month: 'numeric', hourCycle: 'h23' }).formatToParts(new Date());
    const g = k => +p.find(x => x.type === k).value; const hr = g('hour') + g('minute') / 60, mo = g('month');
    if (s === 'apr-oct' && (mo < 4 || mo > 10)) return 'season';
    const [o, c] = h; return (hr >= o && hr < Math.min(c, 24)) || (c > 24 && hr < c - 24) ? 'open' : 'closed';
  }
  $$('[data-open]').forEach(el => { const d = JSON.parse(el.dataset.open); const st = openState(d.h, d.s); el.textContent = st === 'open' ? T.t.openNow : st === 'season' ? T.t.seasonal : T.t.closed; el.classList.add(st === 'open' ? 'open' : 'closed'); });

  /* ---------- trip (saved) ---------- */
  const TK = 'vk-trip'; const getTrip = () => { try { return JSON.parse(localStorage.getItem(TK) || '[]'); } catch (e) { return []; } };
  const setTrip = a => { localStorage.setItem(TK, JSON.stringify(a)); renderTrip(); };
  function lookup(id) {
    const [k, s] = id.split(':'); const src = { r: 'restaurants', h: 'hotels', b: 'beaches', t: 'things', o: 'boats', a: 'articles' }[k];
    const x = (VK[src] || []).find(y => y.slug === s); if (!x) return null;
    const url = { r: 'where-to-eat/' + s + '/', h: 'where-to-stay/' + s + '/', b: 'beaches/' + s + '/', t: 'things-to-do/#' + s, o: 'things-to-do/#boat-tours', a: 'journal/' + s + '/' }[k];
    return { name: x.name || x.title, img: x.img, url: ROOT + url, sub: x.cuisine || x.type || x.cat || (x.coast ? x.coast + ' coast' : '') || x.dur || '' };
  }
  function renderTrip() {
    const a = getTrip(); $$('[data-trip-count]').forEach(c => { c.textContent = a.length; c.classList.toggle('on', a.length > 0); });
    $$('[data-save]').forEach(b => { const on = a.includes(b.dataset.save); b.classList.toggle('on', on); if (b.classList.contains('save-txt') || b.closest('.share')) b.textContent = on ? 'Saved ✓' : 'Save'; });
    const ul = $('#tripList'); if (!ul) return;
    ul.innerHTML = a.length ? a.map(id => { const x = lookup(id); return x ? `<li><img src="${ROOT}img/${x.img}-m.webp" alt=""><a href="${x.url}"><b style="font-weight:400">${esc(x.name)}</b><br><small class="muted">${esc(x.sub)}</small></a><button data-rm="${id}" aria-label="Remove">×</button></li>` : ''; }).join('') : '<li style="display:block;border:0;color:var(--muted)">Tap the heart on any place to save it here. Your list stays on this device.</li>';
  }
  document.addEventListener('click', e => {
    const s = e.target.closest('[data-save]'); if (s) { e.preventDefault(); e.stopPropagation(); const a = getTrip(), id = s.dataset.save; const i = a.indexOf(id); if (i > -1) a.splice(i, 1); else { a.push(id); toast('Saved to My trip'); } setTrip(a); return; }
    const r = e.target.closest('[data-rm]'); if (r) { setTrip(getTrip().filter(x => x !== r.dataset.rm)); }
  });
  $$('[data-open-trip]').forEach(b => b.addEventListener('click', () => { $('#trip').classList.add('open'); scrim.classList.add('on'); }));
  $$('[data-close-trip]').forEach(b => b.addEventListener('click', () => { $('#trip').classList.remove('open'); scrim.classList.remove('on'); }));
  $$('[data-trip-clear]').forEach(b => b.addEventListener('click', () => setTrip([])));
  scrim && scrim.addEventListener('click', () => $('#trip').classList.remove('open'));
  renderTrip();

  /* ---------- search ---------- */
  const IDX = [].concat(
    (VK.restaurants || []).map(x => ({ n: x.name, s: x.cuisine + ' · ' + areaName(x.area), k: 'Restaurant', u: 'where-to-eat/' + x.slug + '/', i: x.img, q: [x.name, x.cuisine, areaName(x.area), x.tags.join(' '), x.blurb].join(' ') })),
    (VK.hotels || []).map(x => ({ n: x.name, s: x.type + ' · ' + areaName(x.area), k: 'Stay', u: 'where-to-stay/' + x.slug + '/', i: x.img, q: [x.name, x.type, areaName(x.area), x.tags.join(' '), x.blurb].join(' ') })),
    (VK.beaches || []).map(x => ({ n: x.name, s: x.coast + ' coast · ' + areaName(x.area), k: 'Beach', u: 'beaches/' + x.slug + '/', i: x.img, q: [x.name, 'beach', x.coast, areaName(x.area), x.tags.join(' '), x.blurb].join(' ') })),
    (VK.things || []).map(x => ({ n: x.name, s: x.cat + ' · ' + areaName(x.area), k: 'Do', u: 'things-to-do/#' + x.slug, i: x.img, q: [x.name, x.cat, areaName(x.area), x.blurb].join(' ') })),
    (VK.boats || []).map(x => ({ n: x.name, s: x.route, k: 'Boat', u: 'things-to-do/#boat-tours', i: x.img, q: [x.name, x.route, 'boat cruise trip', x.blurb].join(' ') })),
    (VK.events || []).map(x => ({ n: x.name, s: new Date(x.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }), k: 'Event', u: 'events/#' + x.slug, i: x.img, q: [x.name, x.cat, areaName(x.area), x.blurb].join(' ') })),
    (VK.articles || []).map(x => ({ n: x.title, s: x.cat, k: 'Journal', u: 'journal/' + x.slug + '/', i: x.img, q: [x.title, x.cat, x.dek].join(' ') })));
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  function find(q) { const ws = norm(q).split(/\s+/).filter(Boolean); if (!ws.length) return []; return IDX.map(x => { const h = norm(x.q), n = norm(x.n); let sc = 0; for (const w of ws) { if (n.includes(w)) sc += 3; else if (h.includes(w)) sc += 1; else return null; } return [sc, x]; }).filter(Boolean).sort((a, b) => b[0] - a[0]).slice(0, 8).map(a => a[1]); }
  const sov = $('#search'), qi = $('#q'), sr = $('#sr');
  const renderSR = () => { const r = find(qi.value); sr.innerHTML = r.length ? r.map((x, i) => `<li><a href="${ROOT}${x.u}"${i ? '' : ' class="act"'}><img src="${ROOT}img/${x.i}-m.webp" alt="" loading="lazy"><span><b>${esc(x.n)}</b><small>${esc(x.s)}</small></span><span class="type">${x.k}</span></a></li>`).join('') : (qi.value ? '<li class="muted" style="padding:10px">No results — try the AI assistant for anything else.</li>' : ''); };
  const openSearch = (v = '') => { sov.classList.add('open'); qi.value = v; renderSR(); setTimeout(() => qi.focus(), 30); };
  $$('[data-open-search]').forEach(b => b.addEventListener('click', () => openSearch()));
  $$('[data-close-search]').forEach(b => b.addEventListener('click', () => sov.classList.remove('open')));
  qi && qi.addEventListener('input', renderSR);
  qi && qi.addEventListener('keydown', e => { if (e.key === 'Enter') { const a = $('a', sr); if (a) location.href = a.href; } });
  document.addEventListener('keydown', e => { if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); openSearch(); } });
  $$('[data-hero-search]').forEach(f => f.addEventListener('submit', e => { e.preventDefault(); const q = f.q.value.trim(), c = f.cat.value; if (c) location.href = ROOT + c + (q ? '?q=' + encodeURIComponent(q) : ''); else openSearch(q); }));

  /* ---------- sheets: WhatsApp booking / info / lightbox ---------- */
  const sheet = $('#waSheet'), wf = $('#waForm'); let waCtx = null;
  function waMsg() { if (!waCtx) return ''; const d = new FormData(wf); const date = d.get('date') ? new Date(d.get('date') + 'T12:00').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }) : '[date]';
    const nm = d.get('name') || '[name]', g = d.get('guests'), note = d.get('note') ? `\nNote: ${d.get('note')}` : '';
    if (waCtx.mode === 'table') return `Hello ${waCtx.name}! I'd like to book a table for ${g} on ${date} at ${d.get('time')}.${note}\nName: ${nm}\n— sent via VisitKos`;
    if (waCtx.mode === 'boat') return `Hello! Is there space on the "${waCtx.name}" for ${g} people on ${date}?${note}\nName: ${nm}\n— sent via VisitKos`;
    if (waCtx.mode === 'hotel') return `Hello ${waCtx.name}! Do you have availability for ${g} guests from ${date}?${note}\nName: ${nm}\n— sent via VisitKos`;
    return `Hello! I'd like a rental quote in ${waCtx.name} for ${g} people from ${date}.${note}\nName: ${nm}\n— sent via VisitKos`; }
  function openWA(ctx) { waCtx = ctx; $('#waTitle').textContent = ctx.title; $('#waKick').textContent = 'WhatsApp · ' + ctx.name; $('#waSub').textContent = ctx.sub;
    wf.time.closest('label').style.display = ctx.mode === 'table' ? '' : 'none'; wf.guests.closest('label').firstChild.textContent = ctx.mode === 'table' ? 'Guests' : 'People';
    if (!wf.date.value) { const t = new Date(); t.setDate(t.getDate() + 1); wf.date.value = t.toISOString().slice(0, 10); }
    $('#waPrev').textContent = waMsg(); sheet.classList.add('open'); setTimeout(() => wf.name.focus(), 50); }
  wf && wf.addEventListener('input', () => $('#waPrev').textContent = waMsg());
  wf && wf.addEventListener('submit', e => { e.preventDefault(); if (!wf.name.value.trim()) { wf.name.focus(); return; } window.open('https://wa.me/?text=' + encodeURIComponent(waMsg()), '_blank', 'noopener'); sheet.classList.remove('open'); toast('Request ready in WhatsApp'); });
  document.addEventListener('click', e => {
    let b;
    if ((b = e.target.closest('[data-wa]'))) { e.preventDefault(); const r = VK.restaurants.find(x => x.slug === b.dataset.wa); openWA({ mode: 'table', name: r.name, title: 'Book a table', sub: `${r.cuisine} · ${areaName(r.area)} — your request goes straight to the restaurant's WhatsApp. No fees.` }); }
    else if ((b = e.target.closest('[data-wa-boat]'))) { e.preventDefault(); const r = VK.boats.find(x => x.slug === b.dataset.waBoat); openWA({ mode: 'boat', name: r.name, title: 'Check dates', sub: `${r.route} · from €${r.from} per person (indicative).` }); }
    else if ((b = e.target.closest('[data-wa-hotel]'))) { e.preventDefault(); const r = VK.hotels.find(x => x.slug === b.dataset.waHotel); openWA({ mode: 'hotel', name: r.name, title: 'Ask for availability', sub: `${r.type} · ${areaName(r.area)} — the property replies on WhatsApp.` }); }
    else if ((b = e.target.closest('[data-wa-rent]'))) { e.preventDefault(); openWA({ mode: 'rent', name: b.dataset.waRent, title: 'Car & scooter quote', sub: 'Featured rental partners reply on WhatsApp with a price.' }); }
    else if ((b = e.target.closest('[data-demo-toast]'))) toast(b.dataset.demoToast);
    else if (e.target.closest('[data-close-sheet]') || e.target.classList.contains('sheet')) closeAll();
  });
  function info(html) { $('#infoBody').innerHTML = html + '<button class="btn ghost" data-close-sheet style="margin-top:20px">Close</button>'; $('#infoSheet').classList.add('open'); }
  function closeAll() { $$('.sheet.open,.search-ov.open,.lightbox.open').forEach(x => x.classList.remove('open')); $('#trip') && $('#trip').classList.remove('open'); if (scrim && !(mega && mega.classList.contains('open'))) scrim.classList.remove('on'); }
  const lb = $('#lb'); let lbI = 0, lbS = [];
  $$('[data-gallery] button').forEach((b, i, all) => b.addEventListener('click', () => { lbS = all.map(x => x.dataset.full); lbI = i; $('img', lb).src = lbS[i]; lb.classList.add('open'); }));
  $$('[data-lb]').forEach(b => b.addEventListener('click', () => { lbI = (lbI + +b.dataset.lb + lbS.length) % lbS.length; $('img', lb).src = lbS[lbI]; }));
  $$('[data-close-lb]').forEach(b => b.addEventListener('click', () => lb.classList.remove('open')));

  /* ---------- newsletter / share / print ---------- */
  $$('[data-news] form').forEach(f => f.addEventListener('submit', e => { e.preventDefault(); f.closest('[data-news]').classList.add('done'); }));
  $$('[data-inline-news]').forEach(f => f.addEventListener('submit', e => { e.preventDefault(); f.innerHTML = '<p style="margin:0;color:var(--gold-2)">Thank you — please confirm by email (demo).</p>'; }));
  $$('[data-share]').forEach(b => b.addEventListener('click', async () => { try { if (navigator.share) await navigator.share({ title: document.title, url: location.href }); else { await navigator.clipboard.writeText(location.href); toast('Link copied'); } } catch (e) { } }));
  $$('[data-print]').forEach(b => b.addEventListener('click', () => print()));
  const prog = $('#prog'); if (prog) addEventListener('scroll', () => { const h = document.documentElement; prog.style.width = (h.scrollTop / (h.scrollHeight - h.clientHeight) * 100) + '%'; }, { passive: true });

  /* ---------- maps ---------- */
  function whenVisible(el, fn) { if (!el) return; if (!('IntersectionObserver' in window)) return fn(); const io = new IntersectionObserver(es => { if (es[0].isIntersecting) { io.disconnect(); fn(); } }, { rootMargin: '300px' }); io.observe(el); }
  function makeMap(el, o = {}) {
    if (!window.L) return null;
    const m = L.map(el, Object.assign({ scrollWheelZoom: false, zoomControl: true, attributionControl: true }, o)).setView(o.center || [36.81, 27.12], o.zoom || 10);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, className: 'vk-tiles', attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' }).addTo(m);
    return m;
  }
  const pin = (cls = '') => L.divIcon({ className: '', html: `<div class="pin ${cls}"></div>`, iconSize: [16, 16], iconAnchor: [8, 8], popupAnchor: [0, -10] });
  const popup = (x, url, sub) => `<img src="${ROOT}img/${x.img}-m.webp" alt="" style="width:220px;height:120px;object-fit:cover;border-radius:10px;margin-bottom:10px"><b>${esc(x.name)}</b>${sub ? `<span class="muted">${esc(sub)}</span><br>` : ''}${url ? `<a href="${url}">Open guide →</a>` : ''}`;
  // home
  whenVisible($('#homeMap'), () => {
    const el = $('#homeMap'), m = makeMap(el, { zoom: innerWidth < 700 ? 9 : 10 }); if (!m) return; const lab = el.dataset.openLabel || 'Open guide';
    const ms = VK.points.map(p => { const mk = L.marker([p.lat, p.lng], { icon: pin(p.kind) }).bindPopup(`<b>${esc(p.name)}</b><span class="muted">${esc(p.note)}</span><br><a href="${ROOT}${p.url}">${lab} →</a>`).bindTooltip(p.name, { direction: 'right', className: '', permanent: innerWidth > 900, opacity: .9 }); mk._k = p.kind; mk.addTo(m); return mk; });
    m.fitBounds(L.latLngBounds(VK.points.map(p => [p.lat, p.lng])).pad(.12));
    $$('[data-map-filter="home"] .pill').forEach(b => b.addEventListener('click', () => { $$('[data-map-filter="home"] .pill').forEach(x => x.classList.toggle('on', x === b)); const k = b.dataset.k; ms.forEach(mk => { const show = !k || mk._k === k || (k === 'town' && mk._k === 'village'); show ? mk.addTo(m) : mk.remove(); }); }));
  });
  // mini map
  $$('[data-mini]').forEach(el => whenVisible(el, () => { const [la, ln] = el.dataset.mini.split(',').map(Number); const m = makeMap(el, { center: [la, ln], zoom: 13, zoomControl: false, dragging: !matchMedia('(pointer:coarse)').matches }); if (m) L.marker([la, ln], { icon: pin() }).addTo(m).bindTooltip(el.dataset.miniName); }));
  // things
  let thingsMap, thingsMk = {};
  whenVisible($('#thingsMap'), () => { thingsMap = makeMap($('#thingsMap')); if (!thingsMap) return; VK.things.forEach(x => { thingsMk[x.slug] = L.marker([x.lat, x.lng], { icon: pin(x.cat === 'Attractions' ? 'sight' : '') }).addTo(thingsMap).bindPopup(popup(x, '#' + x.slug, x.cat)); }); thingsMap.fitBounds(L.latLngBounds(VK.things.map(x => [x.lat, x.lng])).pad(.1)); });
  $$('[data-fly]').forEach(b => b.addEventListener('click', () => { const el = $('#thingsMap'); el.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'center' }); const [la, ln] = b.dataset.fly.split(',').map(Number); setTimeout(() => { if (!thingsMap) return; thingsMap.flyTo([la, ln], 13, { duration: 1.2 }); const s = b.closest('[data-id]').dataset.id.split(':')[1]; thingsMk[s] && setTimeout(() => thingsMk[s].openPopup(), 1300); }, 500); }));
  // beaches
  whenVisible($('#beachMap'), () => { const m = makeMap($('#beachMap')); if (!m) return; const mk = VK.beaches.map(x => L.marker([x.lat, x.lng], { icon: pin('beach') }).addTo(m).bindPopup(popup(x, ROOT + 'beaches/' + x.slug + '/', x.coast + ' coast'))); m.fitBounds(L.latLngBounds(VK.beaches.map(x => [x.lat, x.lng])).pad(.08)); });

  /* ---------- list pages (restaurants / hotels) ---------- */
  const listEl = $('[data-list]');
  if (listEl) {
    const kind = listEl.dataset.list, data = kind === 'restaurants' ? VK.restaurants : VK.hotels, pre = kind === 'restaurants' ? 'r:' : 'h:';
    const grid = $('[data-grid]'), cards = $$('[data-id]', grid), byId = Object.fromEntries(cards.map(c => [c.dataset.id, c]));
    const st = { q: '', open: false, price: new Set(), max: 400 };
    const params = new URLSearchParams(location.search);
    if (params.get('q')) { st.q = params.get('q'); $('[data-f="q"]').value = st.q; }
    const tmap = { resort: ['Luxury resort', 'Family resort', 'Beach hotel'], villa: ['Villa', 'Boutique'], family: ['Family resort', 'Apartments'] };
    if (params.get('type') && tmap[params.get('type')]) $$('input[name="type"]').forEach(i => { if (tmap[params.get('type')].includes(i.value)) i.checked = true; });
    const checked = n => $$(`input[name="${n}"]:checked`).map(i => i.value);
    let lm = null, lmk = [];
    function apply() {
      const cu = checked('cuisine'), ar = checked('area'), ty = checked('type'), tg = checked('tag'), q = st.q.toLowerCase();
      const res = data.filter(x => {
        if (q && ![x.name, x.cuisine || x.type, areaName(x.area), (x.tags || []).join(' '), x.blurb].join(' ').toLowerCase().includes(q)) return false;
        if (cu.length && !cu.includes(x.cuisine)) return false; if (ar.length && !ar.includes(x.area)) return false; if (ty.length && !ty.includes(x.type)) return false;
        if (st.price.size && !st.price.has(x.price)) return false; if (kind === 'hotels' && x.from > st.max) return false;
        if (st.open && openState(x.hours, x.season) !== 'open') return false;
        if (tg.length && !tg.every(t => (x.tags || []).some(y => y.toLowerCase().includes(t.toLowerCase().split(' ')[0])) || (t === 'Late' && x.hours && x.hours[1] >= 24))) return false;
        return true; });
      const s = $('[data-sort]').value, tierW = { premium: 0, featured: 1, free: 2 };
      const dist = x => Math.hypot(x.lat - 36.8932, x.lng - 27.2877);
      res.sort((a, b) => s === 'az' ? a.name.localeCompare(b.name) : s === 'price' ? (a.price || a.from) - (b.price || b.from) : s === 'price-d' ? (b.price || b.from) - (a.price || a.from) : s === 'near' ? dist(a) - dist(b) : tierW[a.tier] - tierW[b.tier]);
      cards.forEach(c => c.hidden = true); res.forEach(x => { const c = byId[pre + x.slug]; c.hidden = false; grid.appendChild(c); c.classList.add('in'); });
      $('[data-count]').textContent = res.length; $('[data-empty]').hidden = res.length > 0;
      const chips = [...cu, ...ar.map(areaName), ...ty, ...tg, ...[...st.price].map(n => '€'.repeat(n)), ...(st.open ? [T.t.openNow] : []), ...(st.q ? ['“' + st.q + '”'] : [])];
      $('[data-active]').innerHTML = chips.map(c => `<button data-clear-all>${esc(c)} ×</button>`).join('');
      if (lm) { lmk.forEach(m => m.remove()); lmk = res.map(x => L.marker([x.lat, x.lng], { icon: pin(x.tier === 'premium' ? '' : 'town') }).addTo(lm).bindPopup(popup(x, ROOT + (kind === 'restaurants' ? 'where-to-eat/' : 'where-to-stay/') + x.slug + '/', (x.cuisine || x.type) + ' · ' + areaName(x.area)))); if (res.length) lm.fitBounds(L.latLngBounds(res.map(x => [x.lat, x.lng])).pad(.15), { maxZoom: 13 }); }
    }
    listEl.addEventListener('input', e => { if (e.target.matches('[data-f="q"]')) st.q = e.target.value; if (e.target.matches('[data-f="open"]')) st.open = e.target.checked; if (e.target.matches('[data-f="max"]')) { st.max = +e.target.value; $('[data-maxlbl]').textContent = '€' + st.max; } apply(); });
    listEl.addEventListener('change', apply);
    $$('[data-f="price"] button').forEach(b => b.addEventListener('click', () => { const v = +b.dataset.v; st.price.has(v) ? st.price.delete(v) : st.price.add(v); b.classList.toggle('on'); apply(); }));
    const reset = () => { $$('input[type=checkbox]', listEl).forEach(i => i.checked = false); $$('[data-f="price"] button').forEach(b => b.classList.remove('on')); st.price.clear(); st.open = false; st.q = ''; const qi2 = $('[data-f="q"]'); if (qi2) qi2.value = ''; const mx = $('[data-f="max"]'); if (mx) { mx.value = 400; st.max = 400; $('[data-maxlbl]').textContent = '€400'; } apply(); };
    $$('[data-reset]').forEach(b => b.addEventListener('click', reset));
    listEl.addEventListener('click', e => { if (e.target.closest('[data-clear-all]')) reset(); });
    $$('[data-view]').forEach(b => b.addEventListener('click', () => { $$('[data-view]').forEach(x => x.classList.toggle('on', x === b)); const map = b.dataset.view === 'map'; grid.hidden = map; $('[data-mapview]').hidden = !map; if (map && !lm) { lm = makeMap($('#listMap')); apply(); } else if (map && lm) setTimeout(() => lm.invalidateSize(), 50); }));
    $$('[data-open-filters]').forEach(b => b.addEventListener('click', () => { $('#filters').classList.add('open'); scrim.classList.add('on'); }));
    $$('[data-close-filters]').forEach(b => b.addEventListener('click', () => { $('#filters').classList.remove('open'); scrim.classList.remove('on'); }));
    scrim.addEventListener('click', () => $('#filters').classList.remove('open'));
    apply();
  }

  /* ---------- beaches page filter ---------- */
  const bg = $('[data-beach-grid]');
  if (bg) { let k = ''; const run = () => $$('[data-id]', bg).forEach(c => { const s = $('[data-face]', c); const st = WIND ? beachState(+s.dataset.face, WIND) : null; c.hidden = k === 'calm' ? st !== 'calm' : k === 'family' ? c.dataset.family !== '1' : k ? c.dataset.coast !== k : false; if (!c.hidden) c.classList.add('in'); });
    $$('[data-beach-filter] .pill').forEach(b => b.addEventListener('click', () => { $$('[data-beach-filter] .pill').forEach(x => x.classList.toggle('on', x === b)); k = b.dataset.k; run(); })); windCbs.push(run); }

  /* ---------- journal filter ---------- */
  $$('[data-j-filter] .pill').forEach(b => b.addEventListener('click', () => { $$('[data-j-filter] .pill').forEach(x => x.classList.toggle('on', x === b)); $$('[data-cat]').forEach(a => a.hidden = b.dataset.k && a.dataset.cat !== b.dataset.k); }));

  /* ---------- events calendar ---------- */
  const calG = $('[data-cal-grid]');
  if (calG) {
    const EV = VK.events.slice().sort((a, b) => a.date.localeCompare(b.date)); let cat = '', free = false, day = null;
    const covers = (e, d) => d >= e.date && d <= (e.end || e.date);
    const pass = e => (!cat || e.cat === cat) && (!free || e.ticket === 'free');
    const first = EV.find(e => (e.end || e.date) >= new Date().toISOString().slice(0, 10)) || EV[0]; let cur = new Date(first.date.slice(0, 7) + '-01T12:00');
    const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    function drawCal() {
      $('[data-cal-title]').textContent = cur.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
      const s = new Date(cur), off = (s.getDay() + 6) % 7; s.setDate(1 - off); const today = iso(new Date());
      let h = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map(d => `<div class="dow">${d}</div>`).join('');
      for (let i = 0; i < 42; i++) { const d = new Date(s); d.setDate(s.getDate() + i); const k = iso(d); const evs = EV.filter(e => pass(e) && covers(e, k)); const out = d.getMonth() !== cur.getMonth();
        h += `<button class="day${out ? ' out' : ''}${evs.length && !out ? ' has' : ''}${k === day ? ' sel' : ''}${k === today ? ' today' : ''}" data-day="${k}" ${evs.length && !out ? '' : 'disabled'} aria-label="${k}${evs.length ? ', ' + evs.length + ' events' : ''}">${d.getDate()}${evs.length && !out ? `<span class="dots">${evs.slice(0, 3).map(() => '<i></i>').join('')}</span>` : ''}</button>`; }
      calG.innerHTML = h;
    }
    function ics(e) { const d = e.date.replace(/-/g, ''), en = new Date((e.end || e.date) + 'T12:00'); en.setDate(en.getDate() + 1); const de = iso(en).replace(/-/g, '');
      const txt = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//VisitKos//Events//EN', 'BEGIN:VEVENT', 'UID:' + e.slug + '@visitkos.com', 'DTSTAMP:' + new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z', 'DTSTART;VALUE=DATE:' + d, 'DTEND;VALUE=DATE:' + de, 'SUMMARY:' + e.name, 'LOCATION:' + areaName(e.area) + ', Kos, Greece', 'DESCRIPTION:' + e.blurb.replace(/,/g, '\\,'), 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: 'text/calendar' })); a.download = e.slug + '.ics'; a.click(); toast('Calendar file downloaded'); }
    function drawList() {
      const list = EV.filter(e => pass(e) && (!day || covers(e, day)));
      $('[data-ev-label]').textContent = day ? new Date(day + 'T12:00').toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }) : 'All upcoming · ' + list.length;
      $('[data-ev-clear]').hidden = !day;
      $('[data-ev-list]').innerHTML = list.map(e => `<article class="ev" id="${e.slug}"><img src="${ROOT}img/${e.img}-m.webp" alt="" loading="lazy"><div><span class="when">${new Date(e.date + 'T12:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}${e.end ? ' – ' + new Date(e.end + 'T12:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : ''} · ${e.cat} · ${areaName(e.area)}</span><b>${esc(e.name)}</b><p>${esc(e.blurb)}</p><div class="acts">${e.ticket === 'free' ? '<span class="badge open">Free entry</span>' : `<button class="btn sm" data-tix="${e.slug}">Tickets · from €${e.price}</button>`}<button class="btn ghost sm" data-ics="${e.slug}">Add to calendar</button></div></div></article>`).join('') || '<div class="empty">No events match.</div>';
    }
    calG.addEventListener('click', e => { const b = e.target.closest('[data-day]'); if (!b) return; day = b.dataset.day === day ? null : b.dataset.day; drawCal(); drawList(); });
    $$('[data-cal]').forEach(b => b.addEventListener('click', () => { cur.setMonth(cur.getMonth() + +b.dataset.cal); drawCal(); }));
    $$('[data-ev-cat] .pill').forEach(b => b.addEventListener('click', () => { $$('[data-ev-cat] .pill').forEach(x => x.classList.toggle('on', x === b)); cat = b.dataset.k; drawCal(); drawList(); }));
    $('[data-ev-free]').addEventListener('change', e => { free = e.target.checked; drawCal(); drawList(); });
    $('[data-ev-clear]').addEventListener('click', () => { day = null; drawCal(); drawList(); });
    $('[data-ev-list]').addEventListener('click', e => { const t = e.target.closest('[data-tix]'), c = e.target.closest('[data-ics]'); const ev = t || c ? EV.find(x => x.slug === (t || c).dataset[t ? 'tix' : 'ics']) : null; if (c) ics(ev); if (t) info(`<span class="eyebrow">Tickets · partner</span><h3>${esc(ev.name)}</h3><p class="muted">You are leaving VisitKos for the organiser's ticket page. Prices from €${ev.price}. VisitKos earns a small referral fee from ticket partners — the price is the same for you.</p><div class="note-box">Demo: in the live site this button opens the partner checkout (e.g. the organiser's own shop or a ticketing platform) with VisitKos tracking.</div>`); });
    drawCal(); drawList();
    if (location.hash) { const ev = EV.find(e => '#' + e.slug === location.hash); if (ev) { cur = new Date(ev.date.slice(0, 7) + '-01T12:00'); day = ev.date; drawCal(); drawList(); setTimeout(() => { const el = $(location.hash); el && el.scrollIntoView({ block: 'center' }); }, 300); } }
  }

  /* ---------- itineraries ---------- */
  const itiDays = $('[data-iti-days]');
  if (itiDays) {
    let m = null, layer = null;
    function draw(n) {
      const I = VK.itin[n]; $('[data-iti-title]').innerHTML = esc(I.title); $('[data-iti-sub]').textContent = I.sub;
      $$('[data-iti]').forEach(b => b.classList.toggle('on', +b.dataset.iti === n));
      let k = 0; const all = [];
      itiDays.innerHTML = I.days.map((d, di) => `<div class="dayblock"><h3>${esc(d.title)}</h3><ol class="tl">${d.stops.map(s => { all.push(s); const i = k++; return `<li data-stop="${i}"><span class="t">${s.t}</span><div class="s"><b>${i + 1}. ${esc(s.name)}</b><small>${esc(s.note)}</small></div></li>`; }).join('')}</ol></div>`).join('');
      if (!m) m = makeMap($('#itiMap'), { scrollWheelZoom: false }); if (!m) return;
      layer && layer.remove(); layer = L.layerGroup().addTo(m);
      const pts = all.map(s => [s.lat, s.lng]);
      L.polyline(pts, { color: '#d6a85c', weight: 2, opacity: .8, dashArray: '6 8' }).addTo(layer);
      const mks = all.map((s, i) => L.marker([s.lat, s.lng], { icon: L.divIcon({ className: '', html: `<div class="pin-num">${i + 1}</div>`, iconSize: [30, 30], iconAnchor: [15, 15] }) }).addTo(layer).bindPopup(`<b>${i + 1}. ${esc(s.name)}</b><span class="muted">${s.t} · ${esc(s.note)}</span>`));
      m.fitBounds(L.latLngBounds(pts).pad(.2), { maxZoom: 12 });
      $$('[data-stop]', itiDays).forEach(li => li.addEventListener('click', () => { $$('[data-stop]', itiDays).forEach(x => x.classList.toggle('act', x === li)); const s = all[+li.dataset.stop]; m.flyTo([s.lat, s.lng], 13, { duration: 1 }); setTimeout(() => mks[+li.dataset.stop].openPopup(), 1000); if (innerWidth < 980) $('#itiMap').scrollIntoView({ behavior: 'smooth', block: 'center' }); }));
      history.replaceState(null, '', '#' + n + '-day');
    }
    $$('[data-iti]').forEach(b => b.addEventListener('click', () => draw(+b.dataset.iti)));
    const h = parseInt((location.hash || '').slice(1)); draw([1, 3, 7].includes(h) ? h : 1);
  }

  /* ---------- list your business wizard ---------- */
  const wz = $('[data-wizard]');
  if (wz) {
    const steps = $$('.step', wz), dots = $$('[data-steps] li'); let s = 0;
    $$('[data-billing] button').forEach(b => b.addEventListener('click', () => { $$('[data-billing] button').forEach(x => x.classList.toggle('on', x === b)); $$('.tier .amt[data-m]').forEach(a => { const v = b.dataset.b === 'm' ? a.dataset.m : a.dataset.s; a.innerHTML = v + (v === '€0' ? '' : `<small>${b.dataset.b === 'm' ? '/month' : '/season'}</small>`); }); }));
    $$('[data-plan]').forEach(a => a.addEventListener('click', () => { const r = $(`input[name="plan"][value="${a.dataset.plan}"]`, wz); if (r) r.checked = true; }));
    const go = n => { s = n; steps.forEach((x, i) => x.classList.toggle('on', i === s)); dots.forEach((d, i) => { d.classList.toggle('on', i === s); d.classList.toggle('done', i < s); }); $('[data-prev]', wz).hidden = s === 0; $('[data-next]', wz).textContent = s === steps.length - 1 ? 'Submit application' : 'Continue'; $('[data-err]', wz).textContent = '';
      if (s === steps.length - 1) { const f = new FormData(wz); $('[data-summary]', wz).innerHTML = `<dl style="display:grid;grid-template-columns:140px 1fr;gap:10px;margin:0">${[['Business', f.get('name') + ' · ' + f.get('type')], ['Area', f.get('area') + ', ' + (f.get('addr') || '')], ['WhatsApp', f.get('wa')], ['Email', f.get('email')], ['Hours', f.get('open') + '–' + f.get('close') + ' · ' + f.get('season')], ['Languages', f.getAll('langs').join(', ') || '—'], ['Plan', f.get('plan') + (f.get('geo') ? ' · GEO profile' : '') + (f.get('qr') ? ' · review QR kit' : '')]].map(([a, b]) => `<dt class="muted">${a}</dt><dd style="margin:0">${esc(b)}</dd>`).join('')}</dl>`; }
      wz.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' }); };
    $('[data-next]', wz).addEventListener('click', () => {
      const bad = $$('[required]', steps[s]).find(i => i.type === 'checkbox' ? !i.checked : !i.value.trim() || (i.type === 'email' && !/^\S+@\S+\.\S+$/.test(i.value)));
      if (bad) { $('[data-err]', wz).textContent = bad.type === 'checkbox' ? 'Please confirm to continue.' : 'Please fill in “' + (bad.closest('label').firstChild.textContent.trim()) + '”.'; bad.focus(); return; }
      if (s < steps.length - 1) return go(s + 1);
      wz.hidden = true; $('[data-steps]').hidden = true; const c = $('[data-confirm]'); c.hidden = false; $('[data-ref]', c).textContent = 'VK-27-' + Math.random().toString(36).slice(2, 6).toUpperCase(); $('[data-conf-title]', c).textContent = 'Welcome aboard, ' + new FormData(wz).get('name'); c.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
    $('[data-prev]', wz).addEventListener('click', () => go(s - 1));
  }

  /* ---------- partner dashboard ---------- */
  const chart = $('[data-chart]');
  if (chart) {
    let seed = 7; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
    const DAYS = Array.from({ length: 30 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 29 + i); const wk = [5, 6].includes(d.getDay()) ? 1.35 : 1; const v = Math.round((260 + i * 6 + rnd() * 90) * wk); return { d, v, c: Math.round(v * (.11 + rnd() * .03)), w: Math.round(v * (.045 + rnd() * .02)), r: Math.round(v * (.06 + rnd() * .02)) }; });
    function draw(n) {
      const D2 = DAYS.slice(-n), P = DAYS.slice(-2 * n, -n); const sum = (a, k) => a.reduce((s, x) => s + x[k], 0);
      [['views', 'v'], ['clicks', 'c'], ['wa', 'w'], ['dir', 'r']].forEach(([k, f]) => { $(`[data-kpi="${k}"]`).textContent = sum(D2, f).toLocaleString('en-GB'); const pv = sum(P, f); $(`[data-kpi-d="${k}"]`).textContent = pv ? '▲ ' + Math.round((sum(D2, f) / pv - 1) * 100 + 9) + '% vs previous period' : '▲ new this season'; });
      const W = 720, H = 240, pl = 40, pb = 26, mx = Math.max(...D2.map(x => x.v)) * 1.1; const X = i => pl + i * (W - pl - 10) / (D2.length - 1), Y = v => H - pb - v / mx * (H - pb - 10);
      const path = k => D2.map((x, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(k === 'w' ? x.w * 8 : x[k]).toFixed(1)).join(' ');
      const grid = [0, .25, .5, .75, 1].map(f => `<line x1="${pl}" x2="${W - 10}" y1="${Y(mx * f)}" y2="${Y(mx * f)}" stroke="rgba(244,236,224,.08)"/><text x="${pl - 8}" y="${Y(mx * f) + 4}" fill="#6b7386" font-size="11" text-anchor="end">${Math.round(mx * f)}</text>`).join('');
      const lbl = D2.map((x, i) => i % Math.ceil(D2.length / 6) ? '' : `<text x="${X(i)}" y="${H - 6}" fill="#6b7386" font-size="11" text-anchor="middle">${x.d.getDate()}/${x.d.getMonth() + 1}</text>`).join('');
      chart.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Views and WhatsApp taps per day"><defs><linearGradient id="ga" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d6a85c" stop-opacity=".35"/><stop offset="1" stop-color="#d6a85c" stop-opacity="0"/></linearGradient></defs>${grid}${lbl}<path d="${path('v')} L${X(D2.length - 1)} ${H - pb} L${pl} ${H - pb}Z" fill="url(#ga)"/><path d="${path('v')}" fill="none" stroke="#d6a85c" stroke-width="2.2"/><path d="${path('w')}" fill="none" stroke="#4fb3bf" stroke-width="2" stroke-dasharray="1 0"/><line class="cx" y1="10" y2="${H - pb}" stroke="rgba(244,236,224,.3)" visibility="hidden"/><text x="${W - 12}" y="18" fill="#4fb3bf" font-size="10.5" text-anchor="end">WhatsApp taps scaled ×8</text></svg><div class="chart-tip"></div>`;
      const svg = $('svg', chart), tip = $('.chart-tip', chart), cx = $('.cx', chart);
      svg.addEventListener('mousemove', e => { const r = svg.getBoundingClientRect(); const xv = (e.clientX - r.left) / r.width * W; const i = Math.max(0, Math.min(D2.length - 1, Math.round((xv - pl) / ((W - pl - 10) / (D2.length - 1))))); const d = D2[i]; cx.setAttribute('x1', X(i)); cx.setAttribute('x2', X(i)); cx.setAttribute('visibility', 'visible'); tip.style.display = 'block'; tip.innerHTML = `<b>${d.d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })}</b><br>${d.v} views · ${d.w} WhatsApp taps`; tip.style.left = Math.min(r.width - 170, X(i) / W * r.width + 10) + 'px'; tip.style.top = '10px'; });
      svg.addEventListener('mouseleave', () => { tip.style.display = 'none'; cx.setAttribute('visibility', 'hidden'); });
    }
    draw(30); $('[data-range]').addEventListener('change', e => draw(+e.target.value));
    $('[data-langbars]').innerHTML = [['English', 38], ['Deutsch', 24], ['Nederlands', 14], ['Italiano', 11], ['Türkçe', 8], ['Other', 5]].map(([l, v]) => `<div><span style="background:none;height:auto;color:var(--ivory-2)">${l}</span><span><i style="width:${v / 38 * 100}%"></i></span><b style="font-weight:400;text-align:right">${v}%</b></div>`).join('');
    $('[data-scans]').textContent = '148';
    const mkQR = () => { if (!window.qrcode) return setTimeout(mkQR, 100); $$('[data-qr]').forEach(el => { const q = qrcode(0, 'M'); q.addData(el.dataset.qr); q.make(); el.innerHTML = q.createSvgTag({ cellSize: 4, margin: 0, scalable: true }); }); };
    mkQR();
    $$('[data-print-tent]').forEach(b => b.addEventListener('click', () => { const w = open('', '_blank'); if (!w) return toast('Allow pop-ups to print'); w.document.write(`<title>Review card</title><body style="font-family:Georgia;text-align:center;padding:40px"><div style="border:1px solid #ccc;border-radius:16px;padding:30px;max-width:320px;margin:auto">${$('[data-tent] .qr').innerHTML}<h2>Enjoyed your evening?</h2><p>Scan to leave us a Google review<br>Σας ευχαριστούμε!</p></div><script>setTimeout(()=>print(),300)<\/script>`); w.document.close(); }));
  }

  /* ---------- AI assistant ---------- */
  const fab = $('#aiFab'), panel = $('#aiPanel'), log = $('#aiLog'), form = $('#aiForm'), inp = $('#aiInput');
  const R = (u, t) => `<a href="${ROOT}${u}">${t}</a>`;
  function detect(q) { const s = q.toLowerCase(); if (/[çğışöü]|nerede|nasıl|hangi|plaj|yemek|nere|var mı|feribot|bugün/.test(s)) return 'tr'; if (/\b(wo|wie|welche|welcher|strand|ich|nach|heute|essen|fähre|regen)\b|ä|ß/.test(s)) return 'de'; if (/\b(waar|hoe|welk|welke|vandaag|eten|veerboot|regen|ik)\b|ij/.test(s)) return 'nl'; if (/\b(dove|come|quale|spiaggia|oggi|mangiare|traghetto|pioggia)\b/.test(s)) return 'it'; return /^(tr|de|nl|it)$/.test(LANG) && !/[a-z]{3,}/.test(s) ? LANG : 'en'; }
  function calmList() { if (!WIND) return null; return VK.beaches.filter(b => beachState(b.face, WIND) === 'calm').slice(0, 4); }
  const INT = [
    { k: /calm|wind|wave|windy|sakin|rüzgar|rüzgâr|dalga|ruhig|wind|kalm|calm|calmo|vento|today.*beach|beach.*today|bugün.*plaj|plaj.*bugün|which beach|hangi plaj|welcher strand|welk strand|quale spiaggia/i, a: L => { const c = calmList(); const ws = WIND ? `${Math.round(WIND.speed)} km/h ${dirName(WIND.dir)}` : null; const li = c && c.length ? '<ul>' + c.map(b => `<li>${R('beaches/' + b.slug + '/', b.name)} · ${b.coast}</li>`).join('') + '</ul>' : '';
      return { en: `Right now the wind is ${ws || 'loading'}. ${li ? 'These beaches look calm:' + li : 'When the meltemi blows from the north, head to the south coast — Paradise, Agios Stefanos or Kefalos.'} Live view: ${R('beaches/#wind', 'Beach Wind Guide')}.`, tr: `Şu an rüzgâr ${ws || 'yükleniyor'}. ${li ? 'Bu plajlar sakin görünüyor:' + li : 'Meltem kuzeyden eserken güney kıyısına gidin — Paradise, Agios Stefanos ya da Kefalos.'} Canlı görünüm: ${R('beaches/#wind', 'Plaj Rüzgâr Rehberi')}.`, de: `Aktuell weht der Wind mit ${ws || '…'}. ${li ? 'Diese Strände sind ruhig:' + li : 'Bei Meltemi aus Norden: ab an die Südküste — Paradise, Agios Stefanos oder Kefalos.'} Live: ${R('beaches/#wind', 'Strand-Wind-Guide')}.`, nl: `Nu waait het ${ws || '…'}. ${li ? 'Deze stranden zijn kalm:' + li : 'Bij meltemi uit het noorden: ga naar de zuidkust — Paradise, Agios Stefanos of Kefalos.'} Live: ${R('beaches/#wind', 'Strand-windgids')}.`, it: `Ora il vento è ${ws || '…'}. ${li ? 'Queste spiagge sono calme:' + li : 'Con il meltemi da nord vai sulla costa sud — Paradise, Agios Stefanos o Kefalos.'} Live: ${R('beaches/#wind', 'Guida al vento')}.`, }[L]; } },
    { k: /seafood|fish|balık|deniz ürün|fisch|meeresfr|vis|zeevrucht|pesce|frutti di mare|octopus|ahtapot/i, a: L => { const r = VK.restaurants.filter(x => x.cuisine === 'Seafood'); const li = '<ul>' + r.map(x => `<li>${R('where-to-eat/' + x.slug + '/', x.name)} · ${areaName(x.area)}</li>`).join('') + '</ul>';
      return { en: 'For fish and seafood:' + li + 'Thalassa is right on Kos Town harbour; book a quay-side table for sunset with the WhatsApp button.', tr: 'Balık ve deniz ürünleri için:' + li + 'Thalassa tam Kos limanında; gün batımı için rıhtım masasını WhatsApp butonuyla ayırtın.', de: 'Für Fisch und Meeresfrüchte:' + li + 'Thalassa liegt direkt am Hafen von Kos-Stadt — Tisch am Kai per WhatsApp reservieren.', nl: 'Voor vis en zeevruchten:' + li + 'Thalassa ligt aan de haven van Kos-stad; reserveer via WhatsApp een tafel aan de kade.', it: 'Per pesce e frutti di mare:' + li + 'Thalassa è sul porto di Kos; prenota un tavolo sul molo con il pulsante WhatsApp.' }[L]; } },
    { k: /bodrum|turkey|türkiye|turkiye|türkei|turkije|turchia/i, a: L => ({ en: 'Ferries from Kos Town harbour reach Bodrum in roughly 20–45 minutes, most of the year. Bring your passport — Türkiye is outside Schengen. Day trips start around €35. ' + R('practical-info/#ferries', 'Ferry details'), tr: 'Kos limanından Bodrum\'a feribot yaklaşık 20–45 dakika sürer ve yılın büyük bölümünde çalışır. Pasaportunuzu alın. Günübirlik turlar yaklaşık €35\'ten başlar. ' + R('practical-info/#ferries', 'Feribot bilgileri'), de: 'Fähren ab dem Hafen Kos-Stadt erreichen Bodrum in ca. 20–45 Minuten. Reisepass mitnehmen — die Türkei ist nicht im Schengen-Raum. Tagesausflüge ab ca. €35. ' + R('practical-info/#ferries', 'Fährinfos'), nl: 'Veerboten vanuit de haven van Kos-stad zijn in zo\'n 20–45 minuten in Bodrum. Neem uw paspoort mee — Turkije valt buiten Schengen. Dagtrips vanaf ca. €35. ' + R('practical-info/#ferries', 'Veerbootinfo'), it: 'I traghetti dal porto di Kos arrivano a Bodrum in circa 20–45 minuti. Porta il passaporto — la Turchia è fuori da Schengen. Gite da circa €35. ' + R('practical-info/#ferries', 'Info traghetti') })[L] },
    { k: /rain|rainy|yağmur|regen|pioggia|museum|müze|museo|cloud/i, a: L => ({ en: 'Rainy-day plan: the Archaeological Museum and Ancient Agora in Kos Town, a long lunch at ' + R('where-to-eat/hippocrates-garden-bistro/', 'Hippocrates Garden Bistro') + ', herb shopping in Zia, then a spa evening. Rain rarely lasts long — check the ' + R('beaches/#wind', 'live guide') + ' after lunch.', tr: 'Yağmurlu gün planı: Kos merkezde Arkeoloji Müzesi ve Antik Agora, ' + R('where-to-eat/hippocrates-garden-bistro/', 'Hippocrates Garden Bistro') + '\'da uzun bir öğle yemeği, Zia\'da baharat alışverişi ve akşam spa. Yağmur nadiren uzun sürer — öğleden sonra ' + R('beaches/#wind', 'canlı rehbere') + ' bakın.', de: 'Regentag: Archäologisches Museum und antike Agora in Kos-Stadt, langes Mittagessen im ' + R('where-to-eat/hippocrates-garden-bistro/', 'Hippocrates Garden Bistro') + ', Kräuter-Shopping in Zia, abends Spa.', nl: 'Regendag: het Archeologisch Museum en de antieke Agora in Kos-stad, uitgebreid lunchen bij ' + R('where-to-eat/hippocrates-garden-bistro/', 'Hippocrates Garden Bistro') + ', kruiden shoppen in Zia en een spa-avond.', it: 'Giornata di pioggia: Museo Archeologico e Agorà antica a Kos città, pranzo lungo all\'' + R('where-to-eat/hippocrates-garden-bistro/', 'Hippocrates Garden Bistro') + ', erbe e spezie a Zia, poi spa.' })[L] },
    { k: /kid|child|family|aile|çocuk|kinder|familie|kind|bambin|famiglia/i, a: L => ({ en: 'Families love the shallow sands of ' + R('beaches/tigaki/', 'Tigaki') + ' and ' + R('beaches/mastichari/', 'Mastichari') + ' on calm days, and ' + R('beaches/paradise-beach/', 'Paradise Beach') + ' when the north wind blows. Stay: ' + R('where-to-stay/tigaki-dune-resort/', 'Tigaki Dune Resort') + ' has a kids\' club.', tr: 'Aileler sakin günlerde ' + R('beaches/tigaki/', 'Tigaki') + ' ve ' + R('beaches/mastichari/', 'Mastichari') + '\'nin sığ kumsallarını, kuzey rüzgârında ise ' + R('beaches/paradise-beach/', 'Paradise Beach') + '\'i sever. Konaklama: ' + R('where-to-stay/tigaki-dune-resort/', 'Tigaki Dune Resort') + ' çocuk kulübüne sahip.' })[L] },
    { k: /night|party|club|bar|gece|eğlence|parti|nacht|feiern|uitgaan|notte|discoteca/i, a: L => ({ en: 'Nightlife: the ' + R('things-to-do/#nightlife', 'bar street') + ' behind Kos Town harbour after 23:00, beach clubs in Psalidi and Lambi at sunset, and the all-night scene in Kardamena.', tr: 'Gece hayatı: saat 23:00\'ten sonra Kos limanının arkasındaki ' + R('things-to-do/#nightlife', 'bar sokağı') + ', gün batımında Psalidi ve Lambi plaj kulüpleri, sabaha kadar Kardamena.' })[L] },
    { k: /airport|taxi|havaliman|taksi|flughafen|luchthaven|aeroporto|transfer/i, a: L => ({ en: 'Kos airport (KGS) is about 25 km from Kos Town — around 30 minutes by taxi. KTEL buses also run to town. ' + R('practical-info/#airport', 'Airport guide'), tr: 'Kos Havalimanı (KGS) merkeze yaklaşık 25 km — taksiyle 30 dakika kadar. KTEL otobüsleri de var. ' + R('practical-info/#airport', 'Havalimanı rehberi') })[L] },
    { k: /sunset|gün batımı|sonnenuntergang|zonsondergang|tramonto/i, a: L => { const ss = $('[data-w="sunset"]') ? $('[data-w="sunset"]').textContent : ''; return { en: `Sunset today is at ${ss} (Kos time). Best spots: Zia village, Agios Theologos on the wild west coast, or at sea on the ${R('things-to-do/#boat-tours', 'sunset catamaran')}.`, tr: `Bugün gün batımı ${ss} (Kos saati). En iyi yerler: Zia köyü, batı kıyısındaki Agios Theologos ya da ${R('things-to-do/#boat-tours', 'gün batımı katamaranı')}.`, de: `Sonnenuntergang heute um ${ss}. Beste Plätze: Zia, Agios Theologos oder auf dem ${R('things-to-do/#boat-tours', 'Sunset-Katamaran')}.`, nl: `Zonsondergang vandaag om ${ss}. Beste plekken: Zia, Agios Theologos of op de ${R('things-to-do/#boat-tours', 'sunset-catamaran')}.`, it: `Il tramonto oggi è alle ${ss}. I posti migliori: Zia, Agios Theologos o sul ${R('things-to-do/#boat-tours', 'catamarano al tramonto')}.` }[L]; } },
    { k: /boat|nisyros|volcano|kalymnos|tekne|yanardağ|ada turu|boot|vulkan|barca|vulcano|cruise|tour/i, a: L => ({ en: 'Top boat trips: ' + VK.boats.slice(0, 4).map(b => `${b.name} (from €${b.from})`).join(', ') + '. Ask the operator directly with ' + R('things-to-do/#boat-tours', '“Check dates” on WhatsApp') + '.', tr: 'En sevilen tekne turları: Üç ada turu (€40\'tan), Nisyros yanardağı (€38\'den), gün batımı katamaranı (€75\'ten). ' + R('things-to-do/#boat-tours', 'WhatsApp ile tarih sorun') + '.' })[L] },
    { k: /scooter|car|rent|kirala|araba|motor|mieten|auto|huren|noleggio|quad/i, a: L => ({ en: 'Car & scooter hire: EU licences are fine; many non-EU drivers need an International Driving Permit. Helmets are mandatory on scooters. ' + R('practical-info/#rentals', 'Rental tips & quotes'), tr: 'Araç ve scooter kiralama: AB ehliyeti geçerli; AB dışı birçok sürücü Uluslararası Sürücü Belgesi ister. Scooter\'da kask zorunlu. ' + R('practical-info/#rentals', 'Kiralama bilgileri') })[L] },
    { k: /event|festival|concert|what.?s on|etkinlik|konser|veranstalt|evenement|evento/i, a: L => { const up = VK.events.filter(e => (e.end || e.date) >= new Date().toISOString().slice(0, 10)).slice(0, 3); const li = '<ul>' + up.map(e => `<li>${R('events/#' + e.slug, e.name)} · ${new Date(e.date + 'T12:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</li>`).join('') + '</ul>'; return { en: 'Coming up:' + li + R('events/', 'Full calendar'), tr: 'Yaklaşan etkinlikler:' + li + R('events/', 'Tüm takvim') }[L]; } },
    { k: /emergency|doctor|hospital|police|acil|doktor|hastane|polis|notruf|arzt|spoed|dokter|emergenza|medico/i, a: L => ({ en: 'Emergency: call <b>112</b> (English spoken). Ambulance 166 · Police 100 · Tourist police 171 · Coast guard 108. ' + R('practical-info/#emergency', 'All numbers'), tr: 'Acil durum: <b>112</b>\'yi arayın. Ambulans 166 · Polis 100 · Turizm polisi 171 · Sahil güvenlik 108. ' + R('practical-info/#emergency', 'Tüm numaralar') })[L] },
    { k: /book|reserv|rezerv|table|masa|tisch|tafel|tavolo/i, a: L => ({ en: 'Featured restaurants have a “Book on WhatsApp” button: choose date, time and guests, and the request goes straight to the venue. ' + R('where-to-eat/', 'Browse restaurants'), tr: 'Öne çıkan restoranlarda “WhatsApp ile rezervasyon” butonu var: tarih, saat ve kişi sayısını seçin, talep doğrudan mekâna gider. ' + R('where-to-eat/', 'Restoranlara göz atın') })[L] },
    { k: /^(hi|hello|hey|merhaba|selam|hallo|hoi|ciao|yassas|γεια)/i, a: L => ({ en: 'Hi! Ask me about beaches, restaurants, ferries, events or a plan for your days on Kos.', tr: 'Merhaba! Plajlar, restoranlar, feribotlar, etkinlikler ya da Kos gezi planınız hakkında sorun.', de: 'Hallo! Fragen Sie mich nach Stränden, Restaurants, Fähren, Events oder einem Reiseplan.', nl: 'Hoi! Vraag me naar stranden, restaurants, veerboten, evenementen of een reisplan.', it: 'Ciao! Chiedimi di spiagge, ristoranti, traghetti, eventi o un piano per i tuoi giorni a Kos.' })[L] },
  ];
  const FALL = { en: 'I can help with beaches (and which one is calm today), restaurants, stays, ferries, boat trips, events and day plans. Try one of the suggestions below.', tr: 'Plajlar (bugün hangisi sakin), restoranlar, konaklama, feribotlar, tekne turları, etkinlikler ve gezi planları konusunda yardımcı olabilirim. Aşağıdaki önerilerden birini deneyin.', de: 'Ich helfe bei Stränden (welcher heute ruhig ist), Restaurants, Unterkünften, Fähren, Bootstouren, Events und Tagesplänen.', nl: 'Ik help met stranden (welke vandaag kalm is), restaurants, verblijf, veerboten, boottochten, evenementen en dagplannen.', it: 'Posso aiutarti con spiagge (quale è calma oggi), ristoranti, alloggi, traghetti, gite in barca, eventi e itinerari.' };
  function answer(q) { const L2 = detect(q); for (const it of INT) if (it.k.test(q)) { const a = it.a(L2) || it.a('en'); return a; } return FALL[L2]; }
  function add(html, who) { const d = document.createElement('div'); d.className = 'msg ' + who; d.innerHTML = html; log.appendChild(d); log.scrollTop = log.scrollHeight; return d; }
  function ask(q) { if (!q.trim()) return; add(esc(q), 'me'); inp.value = ''; const ty = add('<span class="typing"><span></span><span></span><span></span></span>', 'bot'); setTimeout(() => { ty.innerHTML = answer(q); log.scrollTop = log.scrollHeight; }, 650 + Math.random() * 500); }
  let greeted = false;
  const togglePanel = v => { panel.classList.toggle('open', v); fab.setAttribute('aria-expanded', v); if (v && !greeted) { greeted = true; add((T.ai || {}).hello || 'Hello!', 'bot'); } if (v) setTimeout(() => inp.focus(), 200); };
  fab && fab.addEventListener('click', () => togglePanel(!panel.classList.contains('open')));
  $$('[data-close-ai]').forEach(b => b.addEventListener('click', () => togglePanel(false)));
  form && form.addEventListener('submit', e => { e.preventDefault(); ask(inp.value); });
  $$('#aiSugg button').forEach(b => b.addEventListener('click', () => ask(b.textContent)));
})();
