// Asya Capital 3D gezinti: kaydırma ile kamera, proje render'larının arasından geçer.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';

const bolum = document.getElementById('uc');
const sahneKutu = bolum.querySelector('.uc-sahne');
const tuval = document.getElementById('uc-tuval');
const paneller = [...bolum.querySelectorAll('.uc-bolum')];
const ilerlemeCubuk = document.getElementById('uc-ilerleme');
const ipucu = bolum.querySelector('.uc-ipucu');
const isik = document.getElementById('uc-isik');

// p: görüntünün kaydırma ilerlemesindeki yeri; o anda kameranın önünde durur
const GORSELLER = [
  // Villalar
  { ad: 'villa-aksam', w: 1920, h: 1072, p: .16, alt: 'Villa cephesi, akşam' },
  { ad: 'villa-cephe', w: 1920, h: 1080, p: .21, alt: 'Villa cephesi' },
  { ad: 'villa-yan', w: 1280, h: 1600, p: .26, alt: 'Villa yan cephe' },
  { ad: 'havuz-teras', w: 1920, h: 1072, p: .31, alt: 'Havuz ve teras' },
  { ad: 'bahce-pergola', w: 1536, h: 1920, p: .36, alt: 'Pergolalı bahçe' },
  { ad: 'cephe-havuz', w: 1920, h: 1080, p: .41, alt: 'Havuzlu bahçe ve taş cephe' },
  // Daireler
  { ad: 'daire-cephe', w: 1536, h: 1920, p: .47, alt: 'Daire bloğu cephesi' },
  { ad: 'giris-tabela', w: 1920, h: 1170, p: .53, alt: 'Proje girişi' },
  { ad: 'd1-balkon', w: 1536, h: 1920, p: .59, alt: 'Daire balkonu' },
  // İç mekân
  { ad: 'villa-salon', w: 1920, h: 1920, p: .67, alt: 'Villa salonu' },
  { ad: 'villa-mutfak', w: 1920, h: 1920, p: .72, alt: 'Villa mutfağı' },
  { ad: 'd1-salon', w: 1920, h: 1356, p: .77, alt: 'Daire salonu' },
  { ad: 'villa-yatak-1', w: 1920, h: 1356, p: .82, alt: 'Villa yatak odası' },
  { ad: 'dz-salon-1', w: 1920, h: 1358, p: .87, alt: 'Bahçe katı daire salonu' },
];
const KAPAK = { ad: 'hero-havadan', w: 1920, h: 1080, alt: 'Projenin havadan görünümü' };
const SON = { ad: 'gece-havadan', w: 1485, h: 1059, alt: 'Projenin gece havadan görünümü' };

const azHareket = matchMedia('(prefers-reduced-motion: reduce)').matches;

function webglVar() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); }
  catch { return false; }
}

function isikAc(src, alt) {
  const img = isik.querySelector('img');
  img.src = src; img.alt = alt || '';
  isik.hidden = false;
  isik.querySelector('button').focus();
}
function isikKapat() { isik.hidden = true; isik.querySelector('img').src = ''; }
isik.addEventListener('click', e => { if (e.target !== isik.querySelector('img')) isikKapat(); });
addEventListener('keydown', e => { if (e.key === 'Escape' && !isik.hidden) isikKapat(); });

function duzGaleri() {
  bolum.classList.add('duz');
  paneller.forEach(p => p.classList.add('acik'));
  const g = document.createElement('div');
  g.className = 'uc-duzgaleri';
  [KAPAK, ...GORSELLER, SON].forEach(o => {
    const a = document.createElement('a');
    a.href = `../site/img/${o.ad}.webp`;
    a.innerHTML = `<img src="../site/img/${o.ad}-k.webp" alt="${o.alt}" loading="lazy" decoding="async">`;
    a.addEventListener('click', e => { e.preventDefault(); isikAc(a.href, o.alt); });
    g.appendChild(a);
  });
  sahneKutu.appendChild(g);
}

if (azHareket || !webglVar()) duzGaleri();
else baslat();

function baslat() {
  const KREM = new THREE.Color('#F6F1E8');
  const UZUNLUK = 70;          // kameranın toplam yolu
  const BASZ = 6;              // kamera başlangıç z

  const renderer = new THREE.WebGLRenderer({ canvas: tuval, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(KREM, 1);

  const sahne = new THREE.Scene();
  sahne.fog = new THREE.Fog(KREM, 5, 24);
  const kamera = new THREE.PerspectiveCamera(45, 1, 0.1, 80);

  const yukleyici = new THREE.TextureLoader();
  const maxAniz = renderer.capabilities.getMaxAnisotropy();
  const dar = () => innerWidth < 760;

  // yumuşak gölge dokusu
  const golgeTuval = document.createElement('canvas');
  golgeTuval.width = golgeTuval.height = 256;
  const gc = golgeTuval.getContext('2d');
  gc.filter = 'blur(22px)'; gc.fillStyle = 'rgba(46,42,37,1)'; gc.fillRect(48, 48, 160, 160);
  const golgeDoku = new THREE.CanvasTexture(golgeTuval);

  const tiklanir = [];
  const gruplar = [];

  function cerceve(o, yukseklik, enFazlaEn, sade) {
    const oran = o.w / o.h;
    let h = yukseklik, w = h * oran;
    if (w > enFazlaEn) { w = enFazlaEn; h = w / oran; }
    const grup = new THREE.Group();
    const doku = yukleyici.load(`../site/img/${dar() && !sade ? o.ad + '-k' : o.ad}.webp`, t => { t.needsUpdate = true; });
    doku.colorSpace = THREE.SRGBColorSpace;
    doku.anisotropy = maxAniz;
    const mat = new THREE.MeshBasicMaterial({ map: doku, transparent: true, fog: !sade });
    const foto = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    foto.userData = { src: `../site/img/${o.ad}.webp`, alt: o.alt, grup };
    grup.add(foto);
    if (!sade) {
      const pasparto = new THREE.Mesh(new THREE.PlaneGeometry(w + .12, h + .12), new THREE.MeshBasicMaterial({ color: '#ECE3D4', transparent: true }));
      pasparto.position.z = -.01; grup.add(pasparto);
      const golge = new THREE.Mesh(new THREE.PlaneGeometry(w * 1.5, h * 1.5),
        new THREE.MeshBasicMaterial({ map: golgeDoku, transparent: true, opacity: .32, depthWrite: false }));
      golge.position.set(.12, -.18, -.06); grup.add(golge);
    }
    grup.userData = { olcek: 1, hedefOlcek: 1, mat, taban: 1, w, h };
    sahne.add(grup); gruplar.push(grup);
    tiklanir.push(foto);
    return grup;
  }

  // kapak: tam ekran havadan görünüm, kamera içinden geçerken çözülür
  const kapak = cerceve(KAPAK, 7.8, 99, true);
  kapak.position.set(0, 0, -3);

  const sonuc = cerceve(SON, 7.8, 99, true);
  sonuc.position.set(0, 0, BASZ - UZUNLUK - 9);

  const galeri = GORSELLER.map((o, i) => {
    const dikey = o.h > o.w;
    const g = cerceve(o, dikey ? 2.7 : 2.25, dar() ? 1.85 : 3.3, false);
    g.userData.taraf = i % 2 ? -1 : 1;
    g.userData.p = o.p;
    g.userData.yOff = ((i * 37) % 5 - 2) * .09;
    return g;
  });

  function yerlestir() {
    const xAc = dar() ? .32 : 1.85;
    galeri.forEach(g => {
      const z = BASZ - g.userData.p * UZUNLUK - 3.8;
      g.position.set(g.userData.taraf * xAc, g.userData.yOff, z);
      g.rotation.y = -g.userData.taraf * (dar() ? .08 : .34);
    });
  }

  function boyutla() {
    const w = sahneKutu.clientWidth, h = sahneKutu.clientHeight;
    renderer.setSize(w, h, false);
    kamera.aspect = w / h;
    // dar ekranda kapak görseli genişliğe sığsın
    kamera.fov = w / h < 1 ? 52 : 45;
    kamera.updateProjectionMatrix();
    // kapak ve son görsel ekranı tam kaplasın (9 birim uzaklıkta)
    const gorH = 2 * 9 * Math.tan(THREE.MathUtils.degToRad(kamera.fov / 2)), gorW = gorH * kamera.aspect;
    [kapak, sonuc].forEach(g => { g.userData.taban = Math.max(gorW / g.userData.w, gorH / g.userData.h) * 1.04; });
    yerlestir();
  }
  boyutla();
  addEventListener('resize', boyutla);

  // girdi
  const fare = new THREE.Vector2(0, 0), fareYumus = new THREE.Vector2(0, 0);
  const isin = new THREE.Raycaster();
  const ndc = new THREE.Vector2(9, 9);
  let uzerinde = null;
  tuval.addEventListener('pointermove', e => {
    const r = tuval.getBoundingClientRect();
    ndc.x = ((e.clientX - r.left) / r.width) * 2 - 1;
    ndc.y = -((e.clientY - r.top) / r.height) * 2 + 1;
    fare.copy(ndc);
  });
  tuval.addEventListener('pointerleave', () => { ndc.set(9, 9); fare.set(0, 0); });
  tuval.addEventListener('click', () => { if (uzerinde) isikAc(uzerinde.userData.src, uzerinde.userData.alt); });

  // kaydırma ilerlemesi
  let hedefP = 0, p = 0;
  function ilerlemeOku() {
    const r = bolum.getBoundingClientRect();
    const yol = r.height - sahneKutu.clientHeight;
    hedefP = Math.min(1, Math.max(0, (-r.top + (parseFloat(getComputedStyle(sahneKutu).top) || 0)) / yol));
  }
  addEventListener('scroll', ilerlemeOku, { passive: true });
  ilerlemeOku();

  function panelleriGuncelle(pp) {
    paneller.forEach(el => {
      const a = +el.dataset.a, b = +el.dataset.b;
      el.classList.toggle('acik', pp >= a && pp < b);
    });
    ipucu.style.opacity = pp > .03 ? 0 : 1;
    ilerlemeCubuk.style.transform = `scaleX(${pp})`;
  }

  // açılış: kamera biraz geriden süzülerek gelir
  let acilis = 0;
  const baslangic = performance.now();

  let gorunur = true;
  new IntersectionObserver(([g]) => { gorunur = g.isIntersecting; }).observe(bolum);

  const bak = new THREE.Vector3();
  function kare(t) {
    requestAnimationFrame(kare);
    if (!gorunur || document.hidden) return;
    acilis = Math.min(1, (t - baslangic) / 2200);
    const giris = 1 - Math.pow(1 - acilis, 4); // üstel yavaşlama

    p += (hedefP - p) * .085;
    fareYumus.lerp(fare.x > 2 ? new THREE.Vector2() : fare, .05);

    const z = BASZ - p * UZUNLUK + (1 - giris) * 2.4;
    kamera.position.set(fareYumus.x * .45, fareYumus.y * .25 + (1 - giris) * .4, z);
    bak.set(fareYumus.x * .9, fareYumus.y * .4, z - 9);
    kamera.lookAt(bak);

    // kapak kamera yaklaşınca çözülür
    const kapakMesafe = kamera.position.z - kapak.position.z;
    kapak.userData.mat.opacity = Math.min(1, Math.max(0, (kapakMesafe - 1.2) / 2.4));
    kapak.visible = kapakMesafe > 1.2;

    // son görsel ancak yaklaşınca belirir (sise girmediği için)
    const sonMesafe = kamera.position.z - sonuc.position.z;
    sonuc.userData.mat.opacity = Math.min(1, Math.max(0, (24 - sonMesafe) / 7));
    sonuc.visible = sonuc.userData.mat.opacity > 0;

    // galeri: kameranın arkasında kalanlar gizlenir
    galeri.forEach(g => {
      const d = kamera.position.z - g.position.z;
      let op = dar() ? Math.min(1, Math.max(0, (d - 2.5) / 1.0)) : Math.min(1, Math.max(0, (d - 1.1) / 1.6));
      if (dar()) op *= Math.min(1, Math.max(0, (7 - d) / 1.2)); // telefonda aynı anda tek görsel
      g.children.forEach(c => { c.material.opacity = c.material.map === golgeDoku ? op * .32 : op; });
      g.visible = op > 0;
    });

    // üzerine gelinen görsel hafif yaklaşır
    uzerinde = null;
    if (ndc.x < 2) {
      isin.setFromCamera(ndc, kamera);
      const vur = isin.intersectObjects(tiklanir.filter(m => m.userData.grup.visible), false)[0];
      if (vur && vur.object.material.opacity > .5) uzerinde = vur.object;
    }
    tuval.classList.toggle('el', !!uzerinde);
    gruplar.forEach(g => {
      g.userData.hedefOlcek = uzerinde && uzerinde.userData.grup === g && g !== kapak && g !== sonuc ? 1.035 : 1;
      g.userData.olcek += (g.userData.hedefOlcek - g.userData.olcek) * .12;
      g.scale.setScalar(g.userData.olcek * g.userData.taban);
    });

    panelleriGuncelle(p);
    renderer.render(sahne, kamera);
  }
  requestAnimationFrame(kare);
}
