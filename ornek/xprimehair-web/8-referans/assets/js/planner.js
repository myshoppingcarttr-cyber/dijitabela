// XPRIME Hair · 3D planlayıcı (head.js modelini kullanır)
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const I = window.XP_I18N || {}, P = I.planner || {};
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const MOBILE = matchMedia('(max-width: 760px)').matches;
const NF = new Intl.NumberFormat(I.lang === 'ar' ? 'en-US' : (I.lang || 'tr'));
const fmt = n => NF.format(Math.round(n));
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const toast = m => window.XP_TOAST && window.XP_TOAST(m);

const AREAS = { 1: 30, 2: 60, 3: 43.33, 4: 18 };
const RESERVE = { 5: 4600, 6: 900 };
const RES_TOTAL = 5500;
const st = { sel: new Set([1, 2, 3]), density: 30, zones: true, rotate: !RM, sim: false };
const zoneGrafts = i => Math.round(AREAS[i] * st.density / 10) * 10;
const total = () => [...st.sel].reduce((s, i) => s + zoneGrafts(i), 0);
let ZONES = null;
const zn = z => (P.zn && P.zn[z.id]) || [z.name, z.sub];
const flash = [0, 0, 0, 0, 0, 0, 0];
let shown = 0, target = 0;

const zlist = $('#zlist');
function buildList() {
  zlist.innerHTML = '';
  ZONES.forEach((z, i) => {
    if (!z) return;
    const [nm, sub] = zn(z);
    const li = document.createElement('li'); if (!z.recipient) li.className = 'res';
    const b = document.createElement('button'); b.type = 'button'; b.dataset.z = i; b.style.setProperty('--c', z.color);
    const i1 = document.createElement('i'); const sp = document.createElement('span'); const bb = document.createElement('b'); bb.textContent = nm; const sm = document.createElement('small'); sm.textContent = z.recipient ? sub : sub + ' · ' + (P.reserve || '');
    sp.append(bb, sm);
    const ar = document.createElement('span'); ar.className = 'ar2 num'; ar.textContent = z.recipient ? Math.round(AREAS[i]) + ' cm²' : '';
    const gr = document.createElement('span'); gr.className = 'gr num'; gr.dataset.g = i;
    b.append(i1, sp, ar, gr);
    b.addEventListener('click', () => toggleZone(i));
    li.appendChild(b); zlist.appendChild(li);
  });
}
function toggleZone(i) {
  const z = ZONES[i];
  if (!z.recipient) { flash[i] = 1; toast(zn(z)[0] + ' · ~' + fmt(RESERVE[i])); return; }
  st.sel.has(i) ? st.sel.delete(i) : st.sel.add(i); update();
}
function update() {
  target = total();
  $('#dVal').textContent = st.density;
  if (ZONES) ZONES.forEach((z, i) => {
    if (!z) return; const row = $(`#zlist [data-z="${i}"]`); if (!row) return;
    row.setAttribute('aria-pressed', z.recipient ? st.sel.has(i) : true);
    $(`[data-g="${i}"]`, row).textContent = z.recipient ? fmt(zoneGrafts(i)) : '~' + fmt(RESERVE[i]);
  });
  const use = target / RES_TOTAL;
  $('#dUse').textContent = Math.round(use * 100);
  $('#donorBar i').style.width = clamp(use, 0, 1) * 100 + '%';
  $('#donorBar').classList.toggle('hi', use > .85);
  $('#donorTxt').textContent = (P.donor_t || '').replace('{n}', fmt(RES_TOTAL));
  $('#warn').textContent = use > .85 ? P.warn : '';
  const names = [...st.sel].sort().map(i => ZONES ? zn(ZONES[i])[0] : '').join(' · ');
  $('#sumZ').textContent = names || '—';
  $$('[data-lb]').forEach(b => { const i = +b.dataset.lb; b.textContent = ZONES[i].recipient ? (st.sel.has(i) ? fmt(zoneGrafts(i)) : '') : '~' + fmt(RESERVE[i]); });
  if (RM) shown = target;
}
function tick() {
  shown = Math.abs(shown - target) > .5 ? lerp(shown, target, .16) : target;
  const s = fmt(Math.round(shown / 10) * 10); $('#plTotal').textContent = s; $('#sumN').textContent = s;
}
$('#density').addEventListener('input', e => { st.density = +e.target.value; update(); });
$('#zAll').addEventListener('click', () => { st.sel = new Set([1, 2, 3, 4]); update(); });
$('#zNone').addEventListener('click', () => { st.sel.clear(); update(); });
const tg = (id, key) => $(id).addEventListener('click', e => { st[key] = !st[key]; e.currentTarget.setAttribute('aria-pressed', st[key]); });
tg('#tgZones', 'zones'); tg('#tgRotate', 'rotate'); tg('#tgSim', 'sim');
$('#tgRotate').setAttribute('aria-pressed', st.rotate);
window.__xp = { st, update, total, zones: () => [...st.sel].sort().map(i => ({ id: ZONES[i].id, name: zn(ZONES[i])[0], grafts: zoneGrafts(i) })), ready: false };

function glOK() { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } }
async function init3D() {
  if (!glOK()) throw new Error('webgl yok');
  const H = await import('./head.js');
  ZONES = H.ZONES; buildList(); update();
  const assets = await H.loadAssets(MOBILE ? 14000 : 30000);
  const { THREE, OrbitControls, HeadView } = H;
  const pv = new HeadView($('#plCanvas'), assets, { fov: 30 });
  if (innerWidth < 760) pv.fit *= 1.15;
  pv.setLabels($('#plLabels'), true);
  pv.labelMask = i => (innerWidth < 760 ? 0 : ZONES[i].recipient ? 1 : .8);
  pv.mat.uniforms.uSkin.value = 1; pv.mat.uniforms.uZone.value = 1;
  const cam = pv.camera; cam.position.set(0, 4.4, 12.6).sub(new THREE.Vector3(0, 1.75, 0)).multiplyScalar(pv.fit).add(new THREE.Vector3(0, 1.75, 0));
  const ctr = new OrbitControls(cam, pv.canvas);
  ctr.target.set(0, 1.75, 0); ctr.enablePan = false; ctr.enableDamping = true; ctr.dampingFactor = .08;
  ctr.minDistance = 7.5; ctr.maxDistance = 19 * pv.fit; ctr.enableZoom = false; ctr.rotateSpeed = .7; ctr.minPolarAngle = .15; ctr.maxPolarAngle = 2.0; ctr.update();
  const home = cam.position.clone(); let tw = null;
  function goView(v) {
    const d = cam.position.distanceTo(ctr.target), dirs = { front: [0, .35, 1], side: [1, .3, .12], back: [0, .45, -1], top: [0, 1, -.12] };
    const to = v === 'reset' ? home.clone() : new THREE.Vector3(...dirs[v]).normalize().multiplyScalar(d).add(ctr.target);
    tw = { from: cam.position.clone(), to, t: 0 };
    $$('.pl-tools [data-view]').forEach(b => b.classList.toggle('on', b.dataset.view === (v === 'reset' ? 'front' : v)));
  }
  $$('.pl-tools [data-view]').forEach(b => b.addEventListener('click', () => goView(b.dataset.view)));
  $$('.pl-tools [data-zoom]').forEach(b => b.addEventListener('click', () => {
    const dir = cam.position.clone().sub(ctr.target), len = clamp(dir.length() * (b.dataset.zoom === 'in' ? .82 : 1.2), ctr.minDistance, ctr.maxDistance);
    tw = { from: cam.position.clone(), to: dir.setLength(len).add(ctr.target), t: 0 };
  }));
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(); let down = null, hover = 0;
  const pick = e => { const r = pv.canvas.getBoundingClientRect(); ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ndc, cam); const h = ray.intersectObject(pv.head, false)[0]; if (!h) return 0; const p = pv.head.worldToLocal(h.point.clone()); return H.zoneOf(p.x, p.y, p.z); };
  pv.canvas.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
  pv.canvas.addEventListener('pointerup', e => { if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return; const z = pick(e); if (z) { toggleZone(z); flash[z] = 1; } });
  pv.canvas.addEventListener('pointermove', e => { if (e.buttons) return; const z = pick(e); pv.canvas.style.cursor = z ? 'pointer' : 'grab'; hover = z; });
  let vis = true; new IntersectionObserver(es => es.forEach(en => { vis = en.isIntersecting; }), { rootMargin: '100px' }).observe($('#plStage'));
  addEventListener('resize', () => pv.resize());
  const sel = [0, 1, 1, 1, 0, .6, .6], hsel = [0, 1, 1, 1, 1, 1, 1]; let last = performance.now(), simG = 0, zoneA = 1;
  function frame(now) {
    const dt = Math.min(.05, (now - last) / 1000); last = now; tick();
    if (vis) {
      const u = pv.mat.uniforms;
      for (let i = 1; i < 7; i++) {
        const z = ZONES[i]; let t = z.recipient ? (st.sel.has(i) ? 1 : 0) : .55;
        if (hover === i) t = Math.min(1.15, t + .35); t += flash[i] * .6; flash[i] *= .92;
        sel[i] = lerp(sel[i], t, .18); u.uSel.value[i] = sel[i];
        hsel[i] = z.recipient ? lerp(hsel[i], st.sel.has(i) ? 1 : 0, .15) : 1; pv.hairMat.uniforms.uMask.value[i] = hsel[i];
      }
      zoneA = lerp(zoneA, st.zones && !st.sim ? 1 : 0, .15); u.uZone.value = zoneA;
      simG = lerp(simG, st.sim ? 1 : 0, .06); pv.hairMat.uniforms.uGrow.value = simG; u.uHair.value = simG; pv.hair.visible = simG > .002;
      ctr.autoRotate = st.rotate && !tw; ctr.autoRotateSpeed = .7;
      if (tw) { tw.t = Math.min(1, tw.t + dt * 1.6); const e = 1 - Math.pow(1 - tw.t, 3); const a = tw.from.clone().sub(ctr.target), b = tw.to.clone().sub(ctr.target); const len = lerp(a.length(), b.length(), e); cam.position.copy(a.normalize().lerp(b.normalize(), e).normalize().multiplyScalar(len).add(ctr.target)); if (tw.t >= 1) tw = null; }
      ctr.update(); pv.resize(); pv.render(); pv.updateLabels(zoneA);
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  window.__xp.ready = true;
}
init3D().catch(err => {
  console.warn('3D başlatılamadı:', err && err.message);
  document.documentElement.classList.add('no-gl');
  import('./head.js').then(H => { ZONES = H.ZONES; buildList(); update(); }).catch(() => {});
  const s = $('#plStage'); s.style.background = 'url('+(window.XP_BASE||'')+'assets/img/planner-still.webp) 50% 50%/contain no-repeat, #F2EFE9';
  const p = document.createElement('p'); p.className = 'note'; p.style.cssText = 'position:absolute;bottom:80px;left:0;right:0;text-align:center'; p.textContent = P.nogl || ''; s.appendChild(p);
  setInterval(tick, 50);
});
