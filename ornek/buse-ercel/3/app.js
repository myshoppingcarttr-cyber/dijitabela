/* Buse Ercel · Tasarım 3 · Apple tarzı sahne */
import * as THREE from './vendor/three.module.min.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const WA = 'https://wa.me/905316297377?text=';
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- nav / menü ---------- */
const nav = $('#nav'), burger = $('#burger'), sheet = $('#sheet');
burger.addEventListener('click', () => {
  const open = burger.getAttribute('aria-expanded') !== 'true';
  burger.setAttribute('aria-expanded', open); burger.setAttribute('aria-label', open ? 'Menüyü kapat' : 'Menüyü aç');
  sheet.hidden = !open; document.body.style.overflow = open ? 'hidden' : '';
});
$$('a', sheet).forEach(a => a.addEventListener('click', () => { burger.click(); }));

/* ---------- reveal & sayaç ---------- */
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add('in'); io.unobserve(e.target);
  $$('[data-count]', e.target).forEach(countUp);
}), { threshold: .15, rootMargin: '0px 0px -6% 0px' });
$$('.rv,.rv2').forEach(el => io.observe(el));
function countUp(el) {
  if (el.dataset.done) return; el.dataset.done = 1;
  const to = parseFloat(el.dataset.count), dec = +el.dataset.dec || 0, t0 = performance.now(), d = reduce ? 1 : 1400;
  const fmt = v => v.toFixed(dec).replace('.', ',');
  (function f(t) { const k = clamp((t - t0) / d, 0, 1), e = 1 - Math.pow(1 - k, 3); el.textContent = fmt(to * e); if (k < 1) requestAnimationFrame(f); })(t0);
}

/* ---------- bölümler: tema + sahne ilerlemesi ---------- */
const chaps = $$('.chap');
const themed = $$('section.dark,section.light');
const hero = $('[data-hero]');
let vh = innerHeight, vw = innerWidth;
const state = { heroVis: 1, chap: chaps.map(() => 0) };

function updateScroll() {
  vh = innerHeight; vw = innerWidth;
  let light = false;
  chaps.forEach((c, i) => {
    const r = c.getBoundingClientRect();
    const p = -r.top / Math.max(1, r.height - vh);
    state.chap[i] = p;
    if (r.top <= vh * .95 && r.bottom > 0) light = c.classList.contains('light');
    c.classList.toggle('t1', p > .1); c.classList.toggle('t2', p > .34); c.classList.toggle('t3', p > .56);
  });
  document.body.classList.toggle('is-light', light);
  state.heroVis = 1 - sstep(.15 * vh, .85 * vh, scrollY);
  let onLight = false;
  for (const s of themed) { const r = s.getBoundingClientRect(); if (r.top <= 28 && r.bottom > 28) { onLight = s.classList.contains('light'); break; } }
  nav.classList.toggle('on-light', onLight);
}
addEventListener('scroll', updateScroll, { passive: true });
addEventListener('resize', updateScroll);
updateScroll();

/* ---------- SSS tek açık ---------- */
$$('#acc details').forEach(d => d.addEventListener('toggle', () => { if (d.open) $$('#acc details').forEach(o => { if (o !== d) o.open = false; }); }));

/* ---------- Ayşe demo ---------- */
const QA = {
  sure: ['Hydrafacial ne kadar sürer?', 'Hydrafacial işlemi ortalama 30–45 dakika sürer. İşlem sonrası günlük yaşama hemen dönebilirsiniz.'],
  lazer: ['Lazer acı verir mi?', 'Alexandrite ve Diode buz lazer teknolojileri sayesinde işlem konforlu uygulanır. Hissedilen seviye cilt yapısına ve ağrı eşiğine göre değişebilir.'],
  tirnak: ['Protez tırnak ne kadar dayanır?', 'Kullanım alışkanlığına bağlı olarak ortalama 3–4 hafta. Daha uzun kullanım için düzenli bakım önerilir.'],
  adres: ['Neredesiniz?', 'Ana şubemiz Kepez/Antalya\'da: Emek Mah. Sakarya Bulvarı, Tekin Apt. No: 334/A. Diğer şubeler için WhatsApp\'tan yazabilirsiniz.'],
  randevu: ['Randevu almak istiyorum', 'Memnuniyetle. Hangi hizmet için ve hangi gün size uygun? WhatsApp\'tan yazarsanız ekibimiz hemen yardımcı olur: <a href="' + WA + encodeURIComponent('Merhaba, randevu almak istiyorum.') + '" target="_blank" rel="noopener">WhatsApp\'ı aç</a>'],
};
const chatBody = $('#chatBody');
$$('#chatChips button').forEach(b => b.addEventListener('click', () => {
  const [q, a] = QA[b.dataset.q];
  const me = document.createElement('div'); me.className = 'msg me'; me.textContent = q; chatBody.appendChild(me);
  const bot = document.createElement('div'); bot.className = 'msg bot'; bot.innerHTML = '…'; chatBody.appendChild(bot);
  chatBody.scrollTop = chatBody.scrollHeight;
  setTimeout(() => { bot.innerHTML = a; chatBody.scrollTop = chatBody.scrollHeight; }, reduce ? 0 : 650);
}));

/* ---------- harita ---------- */
const BRANCHES = [
  { id: 'kepez', n: 'Kepez', sub: 'Ana şube', il: 'Antalya', lon: 30.66, lat: 36.99, main: true, adr: 'Emek Mah. Sakarya Bulvarı, Tekin Apt. No: 334/A, Kepez / Antalya', tel: '0531 629 73 77', tag: 'Ana şube' },
  { id: 'antalya', n: 'Antalya', sub: 'Muratpaşa bölgesi', il: 'Antalya', lon: 30.78, lat: 36.86 },
  { id: 'alanya', n: 'Alanya', sub: '', il: 'Antalya', lon: 32.0, lat: 36.55 },
  { id: 'urfa', n: 'Şanlıurfa', sub: '', il: 'Şanlıurfa', lon: 38.79, lat: 37.16 },
  { id: 'tarsus', n: 'Tarsus', sub: 'Mersin', il: 'Mersin', lon: 34.89, lat: 36.92 },
  { id: 'aydin', n: 'Aydın', sub: '', il: 'Aydın', lon: 27.84, lat: 37.85 },
];
const norm = s => s.toLocaleLowerCase('tr').replace(/[^a-zçğıöşü]/g, '');
(async function buildMap() {
  const svg = $('#trmap'), list = $('#branches'), card = $('#bcard');
  try {
    const M = await (await fetch('assets/data/tr-iller.json')).json();
    const NS = 'http://www.w3.org/2000/svg';
    const have = new Set(BRANCHES.map(b => norm(b.il)));
    const g = document.createElementNS(NS, 'g'); svg.appendChild(g);
    M.il.forEach(il => { const p = document.createElementNS(NS, 'path'); p.setAttribute('d', il.d); p.setAttribute('class', 'il' + (have.has(norm(il.n)) ? ' has' : '')); p.dataset.k = norm(il.n); g.appendChild(p); });
    const X = lon => (lon - M.lon0) * M.k * M.sx, Y = lat => (M.lat1 - lat) * M.sx;
    const labs = { kepez: [-10, -14, 'end', 'Antalya'], alanya: [12, 20, 'start', 'Alanya'], urfa: [0, -16, 'middle', 'Şanlıurfa'], tarsus: [0, 22, 'middle', 'Tarsus'], aydin: [0, -16, 'middle', 'Aydın'] };
    BRANCHES.forEach(b => {
      const pg = document.createElementNS(NS, 'g'); pg.setAttribute('class', 'pin'); pg.dataset.id = b.id; pg.setAttribute('tabindex', '0'); pg.setAttribute('role', 'button'); pg.setAttribute('aria-label', b.n + ' şubesi');
      const x = X(b.lon), y = Y(b.lat);
      pg.innerHTML = `<circle class="halo" cx="${x}" cy="${y}" r="7"/><circle class="dot" cx="${x}" cy="${y}" r="${b.main ? 6.5 : 5}"/><circle cx="${x}" cy="${y}" r="16" fill="transparent"/>`;
      const l = labs[b.id]; if (l) { const t = document.createElementNS(NS, 'text'); t.setAttribute('class', 'lab'); t.setAttribute('x', x + l[0]); t.setAttribute('y', y + l[1]); t.setAttribute('text-anchor', l[2]); t.textContent = l[3]; pg.appendChild(t); }
      svg.appendChild(pg);
      pg.addEventListener('click', () => select(b.id)); pg.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(b.id); } });
    });
    BRANCHES.forEach(b => { const li = document.createElement('li'); li.innerHTML = `<button type="button" data-id="${b.id}"><span>${b.n}</span><small>${b.sub || ''}</small></button>`; list.appendChild(li); li.firstChild.addEventListener('click', () => select(b.id)); });
  } catch (e) {
    BRANCHES.forEach(b => { const li = document.createElement('li'); li.innerHTML = `<button type="button" data-id="${b.id}"><span>${b.n}</span><small>${b.sub || ''}</small></button>`; list.appendChild(li); li.firstChild.addEventListener('click', () => select(b.id)); });
    svg.parentElement.style.display = 'none';
  }
  function select(id) {
    const b = BRANCHES.find(x => x.id === id);
    $$('.pin', svg).forEach(p => p.classList.toggle('sel', p.dataset.id === id));
    $$('button', list).forEach(p => p.classList.toggle('sel', p.dataset.id === id));
    $$('.il', svg).forEach(p => p.classList.toggle('sel', p.dataset.k === norm(b.il)));
    const msg = encodeURIComponent(b.n + ' şubesi için bilgi ve randevu almak istiyorum.');
    card.innerHTML = `<div>${b.main ? '<span class="tag">Ana şube</span>' : '<span class="tag">Adres bilgisi yakında</span>'}<h3>Buse Ercel · ${b.n}</h3><p>${b.main ? b.adr + ' · ' + b.tel : 'Bu şube için adres ve çalışma saatlerini WhatsApp\'tan hemen paylaşıyoruz.'}</p></div><a class="cta solid" href="${WA + msg}" target="_blank" rel="noopener"><svg class="ic"><use href="#i-wa"/></svg><span>WhatsApp'tan yaz</span></a>`;
  }
  select('kepez');
})();

/* ---------- 3B ortak yardımcılar ---------- */
function makeRenderer(canvas, alpha = true) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: vw >= 900, alpha, powerPreference: 'high-performance' });
  const lite = vw < 900 || navigator.hardwareConcurrency <= 4; r.userData = { lite }; r.setPixelRatio(Math.min(devicePixelRatio, lite ? 1.25 : 2));
  r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
  r.setClearColor(0x000000, 0);
  return r;
}
function makeEnv(renderer) {
  const s = new THREE.Scene();
  s.add(new THREE.Mesh(new THREE.BoxGeometry(30, 30, 30), new THREE.MeshBasicMaterial({ color: 0x1a1612, side: THREE.BackSide })));
  const panel = (w, h, x, y, z, c, ry = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide })); m.position.set(x, y, z); m.rotation.y = ry; s.add(m); };
  panel(14, 3, 0, 9, 4, new THREE.Color(9, 9, 9.5)); panel(2, 14, -9, 0, 3, new THREE.Color(7, 6.4, 5.4), Math.PI / 2.4);
  panel(2, 14, 9, 1, 2, new THREE.Color(4.5, 4.8, 5.4), -Math.PI / 2.4); panel(10, 2, 0, -6, 6, new THREE.Color(3, 2.5, 1.9));
  panel(3, 3, 0, 2, -9, new THREE.Color(5, 4.2, 3));
  const pm = new THREE.PMREMGenerator(renderer);
  const tex = pm.fromScene(s, 0.03).texture; pm.dispose(); return tex;
}
const MAT = {
  glass: () => new THREE.MeshPhysicalMaterial({ color: 0xe8eef0, roughness: .05, metalness: 0, transparent: true, opacity: .3, clearcoat: 1, clearcoatRoughness: .04, envMapIntensity: 1.8, depthWrite: false }),
  gold: () => new THREE.MeshStandardMaterial({ color: 0xc9a45a, metalness: 1, roughness: .22, envMapIntensity: 1.5 }),
  goldSoft: () => new THREE.MeshStandardMaterial({ color: 0xb08d4d, metalness: .9, roughness: .38, envMapIntensity: 1.3 }),
  liquid: (c = 0xd9a86a) => new THREE.MeshPhysicalMaterial({ color: c, roughness: .15, metalness: 0, clearcoat: .6, transparent: true, opacity: .9, envMapIntensity: 1 }),
  black: () => new THREE.MeshStandardMaterial({ color: 0x151515, roughness: .35, metalness: .2, envMapIntensity: 1 }),
};
function labelTex(top, bottom) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512; const x = c.getContext('2d');
  x.fillStyle = '#f4ede0'; x.fillRect(0, 0, 512, 512);
  x.strokeStyle = '#b08d4d'; x.lineWidth = 3; x.strokeRect(22, 22, 468, 468);
  x.fillStyle = '#7d6638'; x.textAlign = 'center';
  x.font = '700 62px Georgia, serif'; x.fillText('BUSE', 256, 190); x.fillText('ERCEL', 256, 258);
  x.font = '500 26px Arial, sans-serif'; x.fillText('beauty & wellness', 256, 300);
  x.fillStyle = '#9a8052'; x.fillRect(196, 332, 120, 2);
  x.font = '600 34px Arial, sans-serif'; x.fillText(top, 256, 392);
  if (bottom) { x.font = '400 22px Arial, sans-serif'; x.fillText(bottom, 256, 430); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
const lathe = (pts, seg = 64) => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), seg);

function bottle({ liquid = 0xd9a86a, label = 'SERUM', sub = '', dropper = false, tall = 1 } = {}) {
  const g = new THREE.Group(), H = 1.9 * tall;
  const body = lathe([[0, 0], [.52, 0], [.6, .06], [.62, .2], [.62, H - .3], [.5, H - .1], [.3, H + .05], [.27, H + .25]]);
  g.add(new THREE.Mesh(body, MAT.glass()));
  const liq = new THREE.Mesh(lathe([[0, .06], [.5, .06], [.56, .14], [.57, .2], [.57, H * .62], [0, H * .62]]), MAT.liquid(liquid)); g.add(liq);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(.3, .3, dropper ? .22 : .5, 48), MAT.gold()); cap.position.y = H + .25 + (dropper ? .11 : .25); g.add(cap);
  if (dropper) { const bulb = new THREE.Mesh(new THREE.CapsuleGeometry(.17, .36, 8, 24), MAT.black()); bulb.position.y = H + .25 + .22 + .3; g.add(bulb); }
  const lab = new THREE.Mesh(new THREE.CylinderGeometry(.626, .626, .8, 48, 1, true, -1.1, 2.2), new THREE.MeshStandardMaterial({ map: labelTex(label, sub), roughness: .6, metalness: 0, side: THREE.DoubleSide, envMapIntensity: .5 }));
  lab.position.y = H * .38; g.add(lab);
  g.userData.h = H + .9; g.position.y = -g.userData.h / 2; const w = new THREE.Group(); w.add(g); return w;
}
function jar({ label = 'KREM', sub = '' } = {}) {
  const g = new THREE.Group();
  const jb = new THREE.Mesh(new THREE.CylinderGeometry(.95, .95, .85, 64), MAT.glass()); jb.position.y = .425; g.add(jb);
  const cr = new THREE.Mesh(new THREE.CylinderGeometry(.88, .88, .7, 64), new THREE.MeshStandardMaterial({ color: 0xf1e6d2, roughness: .45, envMapIntensity: .8 })); cr.position.y = .4; g.add(cr);
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, .34, 64), MAT.gold()); lid.position.y = 1.02; g.add(lid);
  const lab = new THREE.Mesh(new THREE.CylinderGeometry(.955, .955, .6, 48, 1, true, -1.2, 2.4), new THREE.MeshStandardMaterial({ map: labelTex(label, sub), roughness: .6, side: THREE.DoubleSide, envMapIntensity: .5 })); lab.position.y = .42; g.add(lab);
  g.position.y = -.6; const w = new THREE.Group(); w.add(g); return w;
}
function crystal() {
  const g = new THREE.Group();
  const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1.25, 0), new THREE.MeshPhysicalMaterial({ color: 0xf2dcae, metalness: .35, roughness: .08, flatShading: true, clearcoat: 1, transparent: true, opacity: .82, envMapIntensity: 2.2 })); g.add(m);
  const inner = new THREE.Mesh(new THREE.OctahedronGeometry(.62, 0), MAT.gold()); g.add(inner);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.8, .018, 12, 120), MAT.gold()); ring.rotation.x = Math.PI / 2.3; g.add(ring);
  g.userData.spin = [m, inner, ring]; return g;
}
function lashes() {
  const g = new THREE.Group(), mat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: .3, metalness: .3, envMapIntensity: 1.2 });
  for (let i = 0; i < 17; i++) {
    const a = (i / 16 - .5) * 1.9, len = 1.5 + Math.cos(a * 1.4) * .6 + (i % 2) * .15;
    const c = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(Math.sin(a) * len * .5, Math.cos(a) * len * .5, .15), new THREE.Vector3(Math.sin(a) * len * 1.0 + .25 * Math.sign(a), Math.cos(a) * len * .95, .55)]);
    const t = new THREE.Mesh(new THREE.TubeGeometry(c, 32, .032, 8), mat); g.add(t);
  }
  const base = new THREE.Mesh(new THREE.TorusGeometry(.62, .035, 10, 80, Math.PI), MAT.gold()); base.rotation.z = Math.PI; base.position.y = .02; base.scale.set(1.1, .55, 1); g.add(base);
  g.position.y = -.9; const w = new THREE.Group(); w.add(g); return w;
}
function nails() {
  const g = new THREE.Group();
  const cols = [0xc9a45a, 0xe8c9b8, 0xb5656b, 0xf0e2d4, 0xc9a45a];
  cols.forEach((c, i) => {
    const n = new THREE.Mesh(new THREE.CapsuleGeometry(.24, .62, 12, 32), new THREE.MeshPhysicalMaterial({ color: c, roughness: .12, metalness: .15, clearcoat: 1, clearcoatRoughness: .03, envMapIntensity: 1.8 }));
    n.scale.set(1, 1, .42); const a = (i - 2) * .34; n.position.set(Math.sin(a) * 1.7, Math.cos(a) * 1.7 - 1.7 + (i === 2 ? .15 : 0), 0); n.rotation.z = -a; g.add(n);
  });
  g.position.y = -.35; return g;
}
function lipstick() {
  const g = new THREE.Group();
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(.55, .55, 1.5, 64), MAT.gold()); tube.position.y = -.5; g.add(tube);
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(.5, .55, .22, 64), MAT.black()); collar.position.y = .36; g.add(collar);
  const bullet = new THREE.Mesh(lathe([[0, 0], [.44, 0], [.44, .75], [.3, 1.15], [0, 1.2]]), new THREE.MeshPhysicalMaterial({ color: 0xa3263b, roughness: .25, clearcoat: .8, envMapIntensity: 1.2 })); bullet.position.y = .45; bullet.rotation.z = .12; g.add(bullet);
  g.position.y = -.4; return g;
}
function rings() {
  const g = new THREE.Group();
  for (let i = 0; i < 5; i++) { const t = new THREE.Mesh(new THREE.TorusGeometry(1.0 + Math.sin(i / 4 * Math.PI) * .45, .1, 24, 96), i % 2 ? MAT.goldSoft() : MAT.gold()); t.rotation.x = Math.PI / 2; t.position.y = (i - 2) * .46; g.add(t); }
  g.userData.rings = g.children.slice(); return g;
}
function pilatesRing() {
  const g = new THREE.Group();
  const r = new THREE.Mesh(new THREE.TorusGeometry(1.4, .09, 24, 120), MAT.gold()); g.add(r);
  const r2 = new THREE.Mesh(new THREE.TorusGeometry(1.4, .24, 24, 120, Math.PI * .5), new THREE.MeshStandardMaterial({ color: 0x1a1a1c, roughness: .55, metalness: .1, envMapIntensity: 1 })); r2.rotation.z = Math.PI * .75; g.add(r2);
  const r3 = r2.clone(); r3.rotation.z = -Math.PI * .25; g.add(r3);
  g.rotation.x = .3; return g;
}

/* ---------- ana sahne ---------- */
let GL_OK = false;
function initScene() {
  const canvas = $('#gl');
  const renderer = makeRenderer(canvas);
  const scene = new THREE.Scene(); scene.environment = makeEnv(renderer);
  const cam = new THREE.PerspectiveCamera(32, 1, .1, 100); cam.position.set(0, 0, 8.4);
  const key = new THREE.DirectionalLight(0xfff0d6, 1.2); key.position.set(3, 4, 5); scene.add(key);

  const items = [
    { o: bottle({ label: 'SERUM', sub: 'cilt bakım', tall: 1.35, liquid: 0xd8a45e }), scale: 1.1 },
    { o: bottle({ label: 'SAÇ', sub: 'bakım yağı', dropper: true, liquid: 0xc98d4a }), scale: 1.25 },
    { o: jar({ label: 'CİLT', sub: 'bakım kremi' }), scale: 1.5 },
    { o: crystal(), scale: 1.15 },
    { o: lashes(), scale: 1.3 },
    { o: nails(), scale: 1.7 },
    { o: lipstick(), scale: 1.25 },
    { o: rings(), scale: 1.15 },
    { o: pilatesRing(), scale: 1.2 },
  ];
  // item 0 = hero; 1..8 = bölümler (saç,cilt,lazer,kirpik,tırnak,makyaj,bölgesel,reformer)
  const map = [0, 1, 2, 3, 4, 5, 6, 7, 8];
  items.forEach(it => { it.pivot = new THREE.Group(); it.pivot.add(it.o); it.pivot.visible = false; scene.add(it.pivot); });

  const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
  addEventListener('pointermove', e => { mouse.x = e.clientX / vw * 2 - 1; mouse.y = e.clientY / vh * 2 - 1; }, { passive: true });
  function resize() {
    const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
  }
  resize(); addEventListener('resize', resize);

  const perf = { n: 0, t: performance.now(), down: 0 };
  let t0 = performance.now(), run = true;
  document.addEventListener('visibilitychange', () => { run = !document.hidden; if (run) requestAnimationFrame(frame); });
  function frame(now) {
    if (!run) return; requestAnimationFrame(frame);
    perf.n++; if (now - perf.t > 1000) { window.__fps = Math.round(perf.n * 1000 / (now - perf.t)); if (window.__fps < 30 && !perf.down) { perf.down = 1; renderer.setPixelRatio(1); resize(); } perf.n = 0; perf.t = now; }
    const time = (now - t0) / 1000, aspect = cam.aspect, mob = aspect < .9;
    mouse.sx += (mouse.x - mouse.sx) * .06; mouse.sy += (mouse.y - mouse.sy) * .06;
    const fit = clamp(aspect * 1.05, .52, 1.0);
    const halfW = Math.tan(THREE.MathUtils.degToRad(16)) * cam.position.z * aspect;
    items.forEach((it, i) => {
      let vis, side, prog = 0;
      if (i === 0) { vis = state.heroVis; side = 1; prog = scrollY / vh; }
      else { const ci = i - 1, p = state.chap[ci]; vis = sstep(-.1, .08, p) * (1 - sstep(.9, 1.0, p)); side = +chaps[ci].dataset.side; prog = p; }
      it.pivot.visible = vis > .01;
      if (!it.pivot.visible) return;
      const s = it.scale * .78 * (.35 + .65 * vis) * (mob ? fit * .78 : Math.min(1, fit));
      it.pivot.scale.setScalar(s);
      const px = mob ? 0 : side * halfW * .52, py = mob ? 1.15 : 0;
      it.pivot.position.set(px + mouse.sx * .25 * (mob ? 0 : 1), py - mouse.sy * .12 + Math.sin(time * 1.2 + i) * .06 + (1 - vis) * -.7, 0);
      const ry = time * .35 + prog * Math.PI * 2.2 + mouse.sx * .5;
      it.o.rotation.y = ry; it.o.rotation.x = Math.sin(time * .7 + i) * .05 + mouse.sy * .12;
      const u = it.o.userData;
      if (u.spin) { u.spin[0].rotation.set(time * .3, time * .4, 0); u.spin[1].rotation.set(-time * .6, time * .5, 0); u.spin[2].rotation.z = time * .3; }
      if (u.rings) u.rings.forEach((r, k) => { r.rotation.z = Math.sin(time * .8 + k) * .12; r.scale.setScalar(1 + Math.sin(time * 1.1 + k * .7) * .05); });
    });
    renderer.render(scene, cam);
  }
  requestAnimationFrame(frame);
  GL_OK = true;
}

/* ---------- koleksiyon sahnesi ---------- */
function initCollection() {
  const host = $('#collStage'); const canvas = document.createElement('canvas'); host.appendChild(canvas);
  const renderer = makeRenderer(canvas);
  const scene = new THREE.Scene(); scene.environment = makeEnv(renderer);
  const cam = new THREE.PerspectiveCamera(30, 1, .1, 100); cam.position.set(0, .2, 9.5);
  const key = new THREE.DirectionalLight(0xfff0d6, 1.1); key.position.set(3, 4, 5); scene.add(key);
  const prods = [bottle({ label: 'SERUM', sub: 'cilt bakım', tall: 1.25, liquid: 0xd8a45e }), jar({ label: 'KREM', sub: 'cilt bakım' }), bottle({ label: 'SAÇ', sub: 'bakım yağı', dropper: true, liquid: 0xc98d4a })];
  const xs = [-2.9, 0, 2.9], sc = [1.15, 1.4, 1.25];
  const group = new THREE.Group(); scene.add(group);
  prods.forEach((p, i) => { p.position.x = xs[i]; p.scale.setScalar(sc[i]); group.add(p); });
  const floor = new THREE.Mesh(new THREE.CircleGeometry(5.2, 64), new THREE.MeshBasicMaterial({ color: 0x2a2217, transparent: true, opacity: .55 })); floor.rotation.x = -Math.PI / 2; floor.position.y = -1.9; scene.add(floor);
  let rotY = 0, vel = 0, drag = false, lx = 0, visible = false;
  host.addEventListener('pointerdown', e => { drag = true; lx = e.clientX; host.setPointerCapture(e.pointerId); });
  host.addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - lx; lx = e.clientX; vel = dx * .01; rotY += vel; });
  const up = () => { drag = false; }; host.addEventListener('pointerup', up); host.addEventListener('pointercancel', up);
  function resize() { const w = host.clientWidth, h = host.clientHeight; renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); group.scale.setScalar(clamp(cam.aspect / 1.7, .4, 1)); }
  resize(); addEventListener('resize', resize);
  new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) requestAnimationFrame(loop); }).observe(host);
  function loop(now) {
    if (!visible) return; requestAnimationFrame(loop);
    if (!drag) { vel *= .94; rotY += vel + .004; }
    prods.forEach((p, i) => { p.rotation.y = rotY + i * .9; p.position.y = Math.sin(now / 900 + i * 1.7) * .08; });
    renderer.render(scene, cam);
  }
}

try {
  const test = document.createElement('canvas');
  if (!(test.getContext('webgl2') || test.getContext('webgl'))) throw new Error('no webgl');
  initScene(); initCollection();
} catch (e) {
  console.warn('WebGL yok, görsel yedek kullanılıyor', e);
  document.documentElement.classList.add('no-gl');
}
