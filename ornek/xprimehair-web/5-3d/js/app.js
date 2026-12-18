// XPRIME Hair — 3D Deneyim: sayfa davranışları
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const MOBILE = matchMedia('(max-width: 760px)').matches;
const fmt = n => Math.round(n).toLocaleString('tr-TR');
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;

/* ---------- toast ---------- */
let toastT;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 3600); }
$$('[data-wa]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); toast('Prototip: WhatsApp butonu kliniğin numarasına bağlanacak.'); }));

/* ---------- header, progress, menü ---------- */
const hdr = $('#hdr'), prog = $('#progress');
function onScrollUI() {
  const y = scrollY, H = document.documentElement.scrollHeight - innerHeight;
  hdr.classList.toggle('solid', y > innerHeight * 2.9 || (y > 40 && y > $('#top').offsetHeight - innerHeight));
  prog.style.transform = `scaleX(${H > 0 ? y / H : 0})`;
}
addEventListener('scroll', onScrollUI, { passive: true }); onScrollUI();
const burger = $('#burger'), mnav = $('#mnav');
function setMenu(o) { burger.setAttribute('aria-expanded', o); burger.setAttribute('aria-label', o ? 'Menüyü kapat' : 'Menüyü aç'); mnav.classList.toggle('open', o); document.body.style.overflow = o ? 'hidden' : ''; }
burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
$$('a', mnav).forEach(a => a.addEventListener('click', () => setMenu(false)));
addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

/* ---------- hero perdeleri ---------- */
const hero = $('#top'), acts = $$('.act'), dots = $$('.hero-dots button[data-go]');
const locNames = ['Tarama', 'Plan', 'Sonuç'];
let heroP = 0, actI = 0;
function heroProgress() {
  const r = hero.getBoundingClientRect(); const span = r.height - innerHeight;
  return clamp(-r.top / span, 0, 1);
}
function setAct(i) {
  if (i === actI) return; actI = i;
  acts.forEach((a, k) => { a.classList.toggle('on', k === i); a.removeAttribute('data-enter'); });
  dots.forEach((d, k) => d.classList.toggle('on', k === i));
  $('#heroLocT').textContent = locNames[i];
}
function onHeroScroll() {
  heroP = heroProgress();
  setAct(heroP < 0.34 ? 0 : heroP < 0.68 ? 1 : 2);
  $('#heroBar').style.transform = `scaleX(${heroP})`;
}
addEventListener('scroll', onHeroScroll, { passive: true }); onHeroScroll();
dots.forEach(d => d.addEventListener('click', () => {
  const i = +d.dataset.go; const span = hero.offsetHeight - innerHeight;
  scrollTo({ top: hero.offsetTop + span * [0, 0.5, 0.9][i], behavior: RM ? 'auto' : 'smooth' });
}));

/* ---------- plan durumu ---------- */
const AREAS = { 1: 30, 2: 60, 3: 43.33, 4: 18 };
const RESERVE = { 5: 4600, 6: 900 };
const RES_TOTAL = 5500;
const st = { sel: new Set([1, 2, 3]), density: 30, zones: true, rotate: !RM, sim: false, norwood: 'IV' };
const NW = {
  II: { z: [1, 4], d: 30 }, III: { z: [1, 4, 2], d: 30 }, IV: { z: [1, 2, 3], d: 30 },
  V: { z: [1, 4, 2, 3], d: 32 }, VI: { z: [1, 4, 2, 3], d: 38 }, VII: { z: [1, 4, 2, 3], d: 45 }
};
const zoneGrafts = i => Math.round(AREAS[i] * st.density / 10) * 10;
const total = () => [...st.sel].reduce((s, i) => s + zoneGrafts(i), 0);
let ZONES = null; // head.js'ten

// Norwood seçici
const nwBox = $('#nw');
const nwBald = { II: 'M10 9 Q18 5 26 9 L24 13 Q18 10 12 13Z', III: 'M9 9 Q18 3 27 9 L25 17 Q18 12 11 17Z', IV: 'M9 9 Q18 3 27 9 L25 18 Q18 14 11 18Z M14 26 a4 3.5 0 1 0 8 0 a4 3.5 0 1 0 -8 0', V: 'M8 10 Q18 2 28 10 L26 22 Q18 17 10 22Z M13 27 a5 4.5 0 1 0 10 0 a5 4.5 0 1 0 -10 0', VI: 'M7 11 Q18 1 29 11 L28 29 Q18 34 8 29Z', VII: 'M6 12 Q18 0 30 12 L30 31 Q18 37 6 31Z' };
Object.keys(NW).forEach(k => {
  const b = document.createElement('button'); b.type = 'button'; b.dataset.nw = k; b.setAttribute('aria-pressed', k === st.norwood);
  b.setAttribute('aria-label', `Norwood ${k}`);
  b.innerHTML = `<svg viewBox="0 0 36 42" aria-hidden="true"><ellipse cx="18" cy="21" rx="14" ry="17.5" fill="rgba(80,111,137,.18)" stroke="currentColor" stroke-width="1"/><path d="${nwBald[k]}" fill="currentColor" opacity=".55"/><path d="M15 38.5h6" stroke="currentColor" stroke-width="1"/></svg>${k}`;
  b.addEventListener('click', () => {
    st.norwood = k; st.sel = new Set(NW[k].z); st.density = NW[k].d; $('#density').value = st.density;
    $$('button', nwBox).forEach(x => x.setAttribute('aria-pressed', x === b));
    update(); toast(`Norwood ${k} uygulandı · bölgeler ve yoğunluk güncellendi`);
  });
  nwBox.appendChild(b);
});

// Bölge listesi
const zlist = $('#zlist');
function buildList() {
  zlist.innerHTML = '';
  ZONES.forEach((z, i) => {
    if (!z) return;
    const li = document.createElement('li');
    const b = document.createElement('button'); b.type = 'button'; b.className = 'zrow' + (z.recipient ? '' : ' res');
    b.dataset.z = i; b.style.color = z.color;
    b.innerHTML = `<span class="dot"></span><span class="nm">${z.name}${z.recipient ? '' : '<span class="rtag">rezerv</span>'}<small>${z.sub}</small></span><span class="cm num">${z.recipient ? Math.round(AREAS[i]) + ' cm²' : ''}</span><span class="gr" data-g="${i}"></span>`;
    b.addEventListener('click', () => toggleZone(i));
    li.appendChild(b); zlist.appendChild(li);
  });
}
function toggleZone(i) {
  const z = ZONES[i];
  if (!z.recipient) { toast(`${z.name}: greftlerin alındığı rezerv bölge · yaklaşık ${fmt(RESERVE[i])} greft`); flash[i] = 1; return; }
  st.sel.has(i) ? st.sel.delete(i) : st.sel.add(i);
  st.norwood = null; $$('button', nwBox).forEach(x => x.setAttribute('aria-pressed', 'false'));
  update();
}
const flash = [0, 0, 0, 0, 0, 0, 0];
let shownTotal = 4000, targetTotal = 4000;
function update() {
  targetTotal = total();
  $('#dVal').textContent = st.density;
  const dr = $('#density'); dr.style.setProperty('--v', ((st.density - dr.min) / (dr.max - dr.min) * 100) + '%');
  if (ZONES) ZONES.forEach((z, i) => {
    if (!z) return;
    const row = $(`.zrow[data-z="${i}"]`); if (!row) return;
    const on = z.recipient ? st.sel.has(i) : true;
    row.setAttribute('aria-pressed', on);
    $(`[data-g="${i}"]`, row).textContent = z.recipient ? fmt(zoneGrafts(i)) : '~' + fmt(RESERVE[i]);
  });
  const use = targetTotal / RES_TOTAL;
  $('#dUse').textContent = Math.round(use * 100);
  $('#donorBar i').style.transform = `scaleX(${clamp(use, 0, 1)})`;
  $('#donorBar').classList.toggle('over', use > 1);
  $('#donorTxt').textContent = `Bu taramada donör ve ense yaklaşık ${fmt(RES_TOTAL)} greft taşıyor.`;
  const w = $('#warn');
  if (use > 1) { w.textContent = `Planınız ${fmt(targetTotal)} greft gerektiriyor. Bu büyüklükte bir plan genellikle iki seansa bölünür ya da yoğunluk yeniden dağıtılır. Kendi donör bölgenizin neye izin verdiğini ekibimiz netleştirir.`; w.classList.add('on'); }
  else w.classList.remove('on');
  const names = [...st.sel].sort().map(i => ZONES ? ZONES[i].name : '').join(' · ');
  $('#sumZ').textContent = names || 'Henüz bölge seçilmedi';
  $$('[data-lb]').forEach(b => { const i = +b.dataset.lb; b.textContent = ZONES[i].recipient ? (st.sel.has(i) ? fmt(zoneGrafts(i)) : '') : '~' + fmt(RESERVE[i]); });
  if (RM) shownTotal = targetTotal;
}
function tickTotal() {
  if (Math.abs(shownTotal - targetTotal) > 0.5) shownTotal = lerp(shownTotal, targetTotal, 0.16); else shownTotal = targetTotal;
  const s = fmt(Math.round(shownTotal / 10) * 10);
  $('#plTotal').textContent = s; $('#sumN').textContent = s;
}
$('#density').addEventListener('input', e => { st.density = +e.target.value; st.norwood = null; $$('button', nwBox).forEach(x => x.setAttribute('aria-pressed', 'false')); update(); });
$('#zAll').addEventListener('click', () => { st.sel = new Set([1, 2, 3, 4]); update(); });
$('#zNone').addEventListener('click', () => { st.sel.clear(); update(); });
const tg = (id, key, cb) => $(id).addEventListener('click', e => { st[key] = !st[key]; e.currentTarget.setAttribute('aria-pressed', st[key]); cb && cb(); });
tg('#tgZones', 'zones'); tg('#tgRotate', 'rotate'); tg('#tgSim', 'sim');
$('#tgRotate').setAttribute('aria-pressed', st.rotate);

/* ---------- formlar ---------- */
$$('.chips').forEach(g => $$('.chip', g).forEach(c => c.addEventListener('click', () => { $$('.chip', g).forEach(x => x.setAttribute('aria-pressed', x === c)); })));
const photos = {};
$$('.ph-slot input').forEach(inp => inp.addEventListener('change', () => {
  const f = inp.files && inp.files[0]; if (!f) return;
  const slot = inp.closest('.ph-slot'); let img = $('img', slot);
  if (!img) { img = document.createElement('img'); img.alt = ''; slot.appendChild(img); }
  img.src = URL.createObjectURL(f); photos[inp.dataset.slot] = f.name;
}));
function validate(form, ids, kvkk) {
  let ok = true, first = null;
  ids.forEach(([id, test]) => {
    const el = $('#' + id, form), fld = el.closest('.fld'); const good = test(el.value.trim());
    fld.classList.toggle('err', !good); el.setAttribute('aria-invalid', !good);
    if (!good && !first) first = el; ok = ok && good;
  });
  const k = $('#' + kvkk, form); const kl = k.closest('.check'); kl.classList.toggle('err', !k.checked);
  if (!k.checked) { ok = false; first = first || k; }
  if (first) first.focus();
  return ok;
}
const isName = v => v.length >= 3, isPhone = v => v.replace(/\D/g, '').length >= 10, isMail = v => !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
function pushInbox(o) {
  try { const k = 'xp-web-inbox'; const a = JSON.parse(localStorage.getItem(k) || '[]'); a.push(o); localStorage.setItem(k, JSON.stringify(a)); } catch (e) {}
}
function refNo() { return 'XP-' + Date.now().toString(36).toUpperCase().slice(-6); }
$('#planForm').addEventListener('submit', e => {
  e.preventDefault(); const f = e.currentTarget;
  if (!validate(f, [['fName', isName], ['fPhone', isPhone], ['fMail', isMail]], 'fKvkk')) return;
  const btn = $('#planSubmit'); btn.setAttribute('aria-busy', 'true'); btn.lastChild.textContent = 'Gönderiliyor…';
  const chip = n => { const c = $(`.chips[data-name="${n}"] [aria-pressed="true"]`, f); return c ? c.textContent : ''; };
  const ref = refNo();
  pushInbox({ ref, name: $('#fName').value.trim(), phone: $('#fPhone').value.trim(), email: $('#fMail').value.trim(), norwood: st.norwood, grafts: total(), density: st.density,
    zones: [...st.sel].sort().map(i => ({ id: ZONES[i].id, name: ZONES[i].name, grafts: zoneGrafts(i) })),
    since: chip('since'), before: chip('before'), contactTime: chip('when'), photos: Object.values(photos),
    message: $('#fMsg').value.trim(), source: 'web', site: '5-3d', form: '3d-plan', created: new Date().toISOString() });
  setTimeout(() => {
    f.style.display = 'none'; const ok = $('#planOk'); ok.classList.add('on');
    $('#okTxt').textContent = `${fmt(total())} greftlik planınız (${[...st.sel].sort().map(i => ZONES[i].name).join(', ') || 'bölge seçilmedi'}) hasta koordinatörümüze iletildi. Doktorumuzla birlikte inceleyip size dönecek.`;
    $('#okRef').textContent = 'Talep no · ' + ref; ok.focus();
  }, 700);
});
$('#ctForm').addEventListener('submit', e => {
  e.preventDefault(); const f = e.currentTarget;
  if (!validate(f, [['cName', isName], ['cPhone', isPhone], ['cMail', isMail]], 'cKvkk')) return;
  const ref = refNo();
  pushInbox({ ref, name: $('#cName').value.trim(), phone: $('#cPhone').value.trim(), email: $('#cMail').value.trim(), treatment: $('#cTreat').value, message: $('#cMsg').value.trim(), source: 'web', site: '5-3d', form: 'analiz', created: new Date().toISOString() });
  f.style.display = 'none'; const ok = $('#ctOk'); ok.classList.add('on'); $('#ctRef').textContent = 'Talep no · ' + ref; ok.focus();
});
$$('.fld input').forEach(i => i.addEventListener('input', () => i.closest('.fld').classList.remove('err')));
$$('.check input').forEach(i => i.addEventListener('change', () => i.closest('.check').classList.remove('err')));

/* ---------- çizilen diyagram ---------- */
const diag = $('#diag');
new IntersectionObserver((es, o) => es.forEach(en => { if (en.isIntersecting) { diag.classList.add('in'); o.disconnect(); } }), { threshold: 0.35 }).observe(diag);

/* ---------- 3D ---------- */
function glOK() { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } }
async function init3D() {
  if (!glOK()) throw new Error('webgl yok');
  const H = await import('./head.js');
  ZONES = H.ZONES; buildList(); update();
  const assets = await H.loadAssets(MOBILE ? 14000 : 32000);
  const { THREE, OrbitControls, HeadView } = H;
  document.documentElement.classList.add('loaded');

  // HERO görünümü
  const hv = new HeadView($('#heroCanvas'), assets, {
    fov: 26,
    offset: (w, h) => w > 760 ? [-w * 0.2, -h * 0.02] : [0, h * 0.2]
  });
  hv.setLabels($('#heroLabels'), false);
  hv.labelSplit = innerWidth > 760 ? 0.62 : 0.5;
  const hcam = hv.camera, target = new THREE.Vector3(0, 1.1, 0);
  // PLANLAYICI görünümü
  const pv = new HeadView($('#plCanvas'), assets, { fov: 30 });
  if (innerWidth < 760) pv.fit *= 1.2;
  pv.setLabels($('#plLabels'), true);
  pv.labelMask = i => (innerWidth < 760 ? 0 : ZONES[i].recipient ? 1 : 0.8);
  pv.mat.uniforms.uSkin.value = 1; pv.mat.uniforms.uZone.value = 1;
  const pcam = pv.camera; pcam.position.set(0, 4.4, 12.6).sub(new THREE.Vector3(0, 1.75, 0)).multiplyScalar(pv.fit).add(new THREE.Vector3(0, 1.75, 0));
  const ctr = new OrbitControls(pcam, pv.canvas);
  ctr.target.set(0, 1.75, 0); ctr.enablePan = false; ctr.enableDamping = true; ctr.dampingFactor = 0.08;
  ctr.minDistance = 7.5; ctr.maxDistance = 19 * pv.fit; ctr.enableZoom = false; ctr.rotateSpeed = 0.7;
  ctr.minPolarAngle = 0.15; ctr.maxPolarAngle = 2.0; ctr.update();
  const home = { pos: pcam.position.clone() };
  let camTween = null;
  function goView(v) {
    const d = pcam.position.distanceTo(ctr.target);
    const dirs = { front: [0, 0.35, 1], side: [1, 0.3, 0.12], back: [0, 0.45, -1], top: [0, 1, -0.12] };
    let to;
    if (v === 'reset') to = home.pos.clone();
    else to = new THREE.Vector3(...dirs[v]).normalize().multiplyScalar(d).add(ctr.target);
    camTween = { from: pcam.position.clone(), to, t: 0 };
    $$('.pl-tools [data-view]').forEach(b => b.classList.toggle('on', b.dataset.view === v && v !== 'reset'));
    if (v === 'reset') $('.pl-tools [data-view="front"]').classList.add('on');
  }
  $$('.pl-tools [data-view]').forEach(b => b.addEventListener('click', () => goView(b.dataset.view)));
  $$('.pl-tools [data-zoom]').forEach(b => b.addEventListener('click', () => {
    const dir = pcam.position.clone().sub(ctr.target); const len = clamp(dir.length() * (b.dataset.zoom === 'in' ? 0.82 : 1.2), ctr.minDistance, ctr.maxDistance);
    camTween = { from: pcam.position.clone(), to: dir.setLength(len).add(ctr.target), t: 0 };
  }));
  // tıklama ile bölge seçimi
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(); let down = null;
  pv.canvas.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
  pv.canvas.addEventListener('pointerup', e => {
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return;
    const r = pv.canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, pcam);
    const hit = ray.intersectObject(pv.head, false)[0];
    if (!hit) return;
    const p = pv.head.worldToLocal(hit.point.clone());
    const z = H.zoneOf(p.x, p.y, p.z);
    if (z) { toggleZone(z); flash[z] = 1; }
  });
  pv.canvas.addEventListener('pointermove', e => {
    if (e.buttons) return;
    const r = pv.canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, pcam); const hit = ray.intersectObject(pv.head, false)[0];
    let z = 0; if (hit) { const p = pv.head.worldToLocal(hit.point.clone()); z = H.zoneOf(p.x, p.y, p.z); }
    pv.canvas.style.cursor = z ? 'pointer' : 'grab'; hover = z;
  });
  let hover = 0;

  // görünürlük
  const vis = new Map();
  const io = new IntersectionObserver(es => es.forEach(en => vis.set(en.target, en.isIntersecting)), { rootMargin: '100px' });
  io.observe($('#heroPin')); io.observe($('#plStage'));
  addEventListener('resize', () => { hv.resize(); pv.resize(); hv.labelSplit = innerWidth > 760 ? 0.62 : 0.5; });

  // durum değişkenleri
  let sp = heroP; const sel = [0, 1, 1, 1, 0, 0.6, 0.6], hsel = [0, 1, 1, 1, 1, 1, 1];
  let yaw = 0, last = performance.now(), simG = 0, zoneA = 1;
  const camPos = new THREE.Vector3();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    tickTotal();
    // ---- hero
    if (vis.get($('#heroPin')) !== false) {
      sp = RM ? heroP : lerp(sp, heroP, 1 - Math.pow(0.0015, dt));
      const wire = 1 - smooth(0.2, 0.38, sp);
      const skin = smooth(0.22, 0.4, sp);
      const zones = smooth(0.3, 0.44, sp) * (1 - smooth(0.62, 0.76, sp));
      const grow = smooth(0.7, 0.95, sp);
      const u = hv.mat.uniforms;
      u.uSkin.value = skin; u.uZone.value = zones; u.uHair.value = grow;
      for (let i = 1; i < 7; i++) u.uSel.value[i] = i >= 5 ? 0.7 : 1;
      hv.wireMat.opacity = wire * 0.16; hv.ptsMat.opacity = wire * 0.55;
      hv.wire.visible = wire > 0.01; hv.pts.visible = wire > 0.01;
      const scanT = (now / 1000 * 0.55) % 1;
      u.uScan.value = 4.2 - scanT * 8.4; u.uScanOn.value = wire;
      hv.hair.visible = grow > 0.001; hv.hairMat.uniforms.uGrow.value = grow;
      if (!RM) yaw += dt * 0.32 * (1 - smooth(0.25, 0.4, sp));
      // perde 1: dönen tarama; perde 2: üstten; perde 3: üç çeyrek
      const ang = (1 - smooth(0.25, 0.42, sp)) * yaw + smooth(0.25, 0.42, sp) * (0.5 * (1 - smooth(0.62, 0.8, sp)) + 0.42 * smooth(0.62, 0.8, sp));
      hv.group.rotation.y = ang;
      const el = lerp(0.12, 0.62, smooth(0.25, 0.42, sp) * (1 - smooth(0.62, 0.8, sp))) + 0.08 * smooth(0.62, 0.8, sp);
      const dist = lerp(23, 13.5, smooth(0.25, 0.42, sp)) * hv.fit;
      const ty = lerp(0.6, 2.2, smooth(0.2, 0.42, sp));
      target.set(0, ty, 0);
      camPos.set(0, Math.sin(el) * dist, Math.cos(el) * dist).add(target);
      hcam.position.copy(camPos); hcam.lookAt(target);
      hv.ring.material.opacity = 0.35 * (1 - smooth(0.25, 0.42, sp));
      hv.resize(); hv.render();
      hv.updateLabels(zones);
    }
    // ---- planlayıcı
    if (vis.get($('#plStage'))) {
      const u = pv.mat.uniforms;
      for (let i = 1; i < 7; i++) {
        const z = ZONES[i]; let t = z.recipient ? (st.sel.has(i) ? 1 : 0) : 0.55;
        if (hover === i) t = Math.min(1.15, t + 0.35);
        t += flash[i] * 0.6; flash[i] *= 0.92;
        sel[i] = lerp(sel[i], t, 0.18); u.uSel.value[i] = sel[i];
        hsel[i] = z.recipient ? lerp(hsel[i], st.sel.has(i) ? 1 : 0, 0.15) : 1;
        pv.hairMat.uniforms.uMask.value[i] = hsel[i];
      }
      zoneA = lerp(zoneA, st.zones && !st.sim ? 1 : 0, 0.15); u.uZone.value = zoneA;
      simG = lerp(simG, st.sim ? 1 : 0, 0.06); pv.hairMat.uniforms.uGrow.value = simG; u.uHair.value = simG;
      pv.hair.visible = simG > 0.002;
      ctr.autoRotate = st.rotate && !camTween; ctr.autoRotateSpeed = 0.7;
      if (camTween) {
        camTween.t = Math.min(1, camTween.t + dt * 1.6); const e = 1 - Math.pow(1 - camTween.t, 3);
        const a = camTween.from.clone().sub(ctr.target), b = camTween.to.clone().sub(ctr.target);
        const len = lerp(a.length(), b.length(), e); const dir = a.normalize().lerp(b.normalize(), e).normalize();
        pcam.position.copy(dir.multiplyScalar(len).add(ctr.target));
        if (camTween.t >= 1) camTween = null;
      }
      ctr.update();
      pv.resize(); pv.render(); pv.updateLabels(zoneA);
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  window.__xp = { st, update, toggleZone, total, ready: true };
}
init3D().catch(err => {
  console.warn('3D başlatılamadı:', err);
  document.documentElement.classList.add('no-gl', 'loaded');
  import('./head.js').then(H => { ZONES = H.ZONES; buildList(); update(); }).catch(() => {});
  $('#plStage').style.background = 'url(img/hero-fallback.jpg) 50% 40%/cover no-repeat, #031030';
  setInterval(tickTotal, 50);
  window.__xp = { st, update, toggleZone, total, ready: true };
});
