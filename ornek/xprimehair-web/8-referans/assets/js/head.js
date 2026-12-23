// XPRIME — 3D baş: tarama, bölge haritası, saç teli simülasyonu
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshSurfaceSampler } from 'three/addons/math/MeshSurfaceSampler.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// Bölgeler (index 1..6 shader ile aynı sırada)
export const ZONES = [
  null,
  { id: 'hairline', name: 'Saç çizgisi', sub: 'Ön hat ve alın', color: '#0AAFA9', area: 30, recipient: true, anchor: [0, 2.78, 1.98] },
  { id: 'mid', name: 'Orta bölge', sub: 'Tepe önü', color: '#2B7FC4', area: 60, recipient: true, anchor: [0, 3.78, 0.55] },
  { id: 'crown', name: 'Tepe', sub: 'Vertex', color: '#3C78B5', area: 43.33, recipient: true, anchor: [0, 3.35, -1.35] },
  { id: 'temples', name: 'Şakaklar', sub: 'İki yan', color: '#2FC4B2', area: 18, recipient: true, anchor: [1.48, 2.6, 0.95] },
  { id: 'donor', name: 'Donör', sub: 'Alım bölgesi', color: '#D99A2B', reserve: 4600, recipient: false, anchor: [0, 1.85, -1.98] },
  { id: 'nape', name: 'Ense', sub: 'Ek alım', color: '#E07A5F', reserve: 900, recipient: false, anchor: [0, 0.62, -1.42] }
];
const CX = -0.06, CZ = 0.06;
const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// saç çizgisi: ortada alçak, şakak köşelerinde hafif çekilme
export const hairL = a => 2.44 + 0.2 * ss(14, 46, a);
export const templeL = a => 2.64 - 0.62 * ss(46, 98, a);

// JS ve GLSL'de birebir aynı bölge kuralı (model uzayı)
export function zoneOf(x, y, z) {
  const a = Math.abs(Math.atan2(x - CX, z - CZ) * 180 / Math.PI);
  if (y > 3.05) return a <= 108 ? 2 : 3;
  if (a <= 46 && y >= hairL(a)) return 1;
  if (a > 100 && y > 2.72) return 3;
  if (a > 46 && a <= 100 && y >= templeL(a)) return 4;
  if (a > 100 && y >= 1.05) return 5;
  if (a > 58 && y >= 1.25 && !(z > -0.45 && z < 0.4 && Math.abs(x - CX) > 1.46 && y < 1.95)) return 5;
  if (a > 124 && y >= 0.12) return 6;
  return 0;
}
const ZONE_GLSL = `
float hairL(float a){ return 2.44 + 0.2*smoothstep(14.0,46.0,a); }
float templeL(float a){ return 2.64 - 0.62*smoothstep(46.0,98.0,a); }
float zoneOf(vec3 p){
  float a = abs(degrees(atan(p.x - (${CX.toFixed(2)}), p.z - (${CZ.toFixed(2)}))));
  float y = p.y;
  if (y > 3.05) return a <= 108.0 ? 2.0 : 3.0;
  if (a <= 46.0 && y >= hairL(a)) return 1.0;
  if (a > 100.0 && y > 2.72) return 3.0;
  if (a > 46.0 && a <= 100.0 && y >= templeL(a)) return 4.0;
  if (a > 100.0 && y >= 1.05) return 5.0;
  if (a > 58.0 && y >= 1.25 && !(p.z > -0.45 && p.z < 0.4 && abs(p.x - (${CX.toFixed(2)})) > 1.46 && y < 1.95)) return 5.0;
  if (a > 124.0 && y >= 0.12) return 6.0;
  return 0.0;
}`;

let assetPromise = null;
export function loadAssets(strandCount) {
  if (assetPromise) return assetPromise;
  assetPromise = new Promise((res, rej) => {
    new GLTFLoader().load((window.XP_BASE||'')+'assets/models/LeePerrySmith.glb', g => {
      let mesh = null; g.scene.traverse(o => { if (o.isMesh && !mesh) mesh = o; });
      const geo = mesh.geometry; geo.computeVertexNormals();
      res({ geo, hair: buildHair(mesh, strandCount) });
    }, undefined, rej);
  });
  return assetPromise;
}

function buildHair(mesh, N) {
  const sampler = new MeshSurfaceSampler(mesh).build();
  const p = new THREE.Vector3(), n = new THREE.Vector3();
  const mats = new Float32Array(N * 16), rnd = new Float32Array(N), zon = new Float32Array(N);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  const crown = new THREE.Vector3(0.05, 3.55, -1.05), down = new THREE.Vector3(0, -1, -0.15).normalize();
  const t = new THREE.Vector3(), d = new THREE.Vector3(), tw = new THREE.Quaternion(), f = new THREE.Vector3();
  let i = 0, guard = 0;
  while (i < N && guard < N * 40) {
    guard++;
    sampler.sample(p, n);
    const z = zoneOf(p.x, p.y, p.z);
    if (!z) continue;
    const a = Math.abs(Math.atan2(p.x - CX, p.z - CZ) * 180 / Math.PI);
    // kenarlarda seyrelme: ön hat, şakak altı, ense — keskin kesim yok
    if (z === 1) { const e = (p.y - hairL(a)) / 0.26 + (Math.random() - 0.5) * 0.25; if (Math.random() > e) continue; }
    if (z === 4) { const lo = templeL(a); if (Math.random() > (p.y - lo) / 0.24) continue; }
    if (z === 5 && a < 100 && p.y < 1.55 && Math.random() > (p.y - 1.25) / 0.3) continue;
    if (z === 5 && a < 70 && Math.random() > (a - 58) / 12) continue;
    if (z === 6 && p.y < 0.6 && Math.random() > (p.y - 0.12) / 0.48) continue;
    // akış: tepe girdabından dışa, yanlarda ve arkada aşağı
    // önde saç geriye taranır (saç çizgisi açık kalır), arkada girdaptan dışa
    if (p.z > crown.z + 0.2) { f.copy(crown).sub(p); f.y = Math.max(f.y, 0) * 0.5; f.x *= 0.6; } else { f.copy(p).sub(crown); f.y *= 0.35; }
    f.normalize();
    const side = smoothstepJS(2.75, 2.1, p.y) * smoothstepJS(55, 95, a);
    f.lerp(down, side).normalize();
    t.copy(f).addScaledVector(n, -f.dot(n)).normalize();
    d.copy(n).multiplyScalar((0.16 + Math.random() * 0.1) * (1 - side * 0.6)).add(t).normalize();
    q.setFromUnitVectors(up, d);
    tw.setFromAxisAngle(d, Math.random() * 6.28); q.premultiply(tw);
    const edge = z === 1 ? ss(hairL(a), hairL(a) + 0.4, p.y) : z === 4 ? ss(templeL(a), templeL(a) + 0.3, p.y) : 1;
    const edgeShort = 0.3 + 0.7 * edge;
    if (edge < 1) d.copy(n).multiplyScalar(0.06 + 0.14 * edge).add(t).normalize(), q.setFromUnitVectors(up, d);
    const sideB = z === 5 && a < 100;
    if (sideB) d.copy(n).multiplyScalar(0.04).add(t).normalize(), q.setFromUnitVectors(up, d), tw.setFromAxisAngle(d, Math.random() * 6.28), q.premultiply(tw);
    const low = sideB ? 0.55 : (z === 4 || z === 5) && p.y < 2.4 ? 0.62 : 1;
    const len = (z === 6 ? 0.2 : z === 5 ? 0.26 : 0.42) * edgeShort * low * (0.8 + Math.random() * 0.4);
    const wd = 0.45 + 0.55 * edge; s.set(wd, len, wd);
    m.compose(p.clone().addScaledVector(n, -0.004), q, s);
    m.toArray(mats, i * 16);
    rnd[i] = Math.random(); zon[i] = z; i++;
  }
  const g = new THREE.CylinderGeometry(0.0015, 0.0075, 1, 3, 4, true);
  g.translate(0, 0.5, 0);
  // hafif kavis: uca doğru aşağı eğilir
  const pos = g.attributes.position;
  for (let k = 0; k < pos.count; k++) { const y = pos.getY(k); pos.setZ(k, pos.getZ(k) - y * y * 0.0); }
  return { geo: g, mats: new THREE.InstancedBufferAttribute(mats, 16), rnd: new THREE.InstancedBufferAttribute(rnd, 1), zon: new THREE.InstancedBufferAttribute(zon, 1), count: i };
}
function smoothstepJS(a, b, x) { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }

function headMaterial() {
  const cols = ZONES.map(z => z ? new THREE.Color(z.color) : new THREE.Color(0));
  return new THREE.ShaderMaterial({
    uniforms: {
      uSkin: { value: 0 }, uZone: { value: 0 }, uScan: { value: 2 }, uScanOn: { value: 0 },
      uSel: { value: [0, 1, 1, 1, 0, 0.6, 0.6] }, uCol: { value: cols }, uHair: { value: 0 }
    },
    vertexShader: `
      varying vec3 vPos; varying vec3 vN; varying vec3 vW;
      void main(){ vPos = position; vN = normalize(mat3(modelMatrix) * normal);
        vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `
      uniform float uSkin, uZone, uScan, uScanOn, uHair; uniform float uSel[7]; uniform vec3 uCol[7];
      varying vec3 vPos; varying vec3 vN; varying vec3 vW;
      ${ZONE_GLSL}
      void main(){
        vec3 N = normalize(vN); vec3 V = normalize(cameraPosition - vW);
        vec3 L = normalize(vec3(0.45, 0.75, 0.55)); vec3 L2 = normalize(vec3(-0.8, 0.15, 0.25)); vec3 L3 = normalize(vec3(0.0,0.3,-1.0));
        float ndl = max(dot(N,L),0.0); float wrap = max((dot(N,L)+0.35)/1.35,0.0);
        float fill = max(dot(N,L2),0.0); float back = max(dot(N,L3),0.0);
        float fr = pow(1.0 - max(dot(N,V),0.0), 2.6);
        vec3 H = normalize(L+V); float sp = pow(max(dot(N,H),0.0), 36.0);
        vec3 skin = vec3(0.86,0.70,0.61);
        vec3 sss = vec3(0.55,0.18,0.10)*(wrap-ndl)*0.55;
        vec3 lit = skin*(0.30 + wrap*0.78) + sss*0.7 + skin*fill*vec3(0.55,0.65,0.72)*0.35 + vec3(0.75,0.95,0.97)*fr*0.22 + vec3(1.0,0.96,0.92)*sp*0.10;
        // tarama gövdesi
        vec3 scan = mix(vec3(0.95,0.98,0.985), vec3(0.80,0.92,0.93), 1.0-wrap) ; scan = mix(scan, vec3(0.02,0.48,0.50), fr*0.75);
        vec3 col = mix(scan, lit, uSkin);
        // saç kökü gölgelemesi (sonuç modunda kafa derisi koyulaşır)
        float zf = zoneOf(vPos); int zi = int(zf + 0.5);
        if (zi > 0) {
          float aa = abs(degrees(atan(vPos.x + 0.06, vPos.z - 0.06)));
          float fe = 1.0;
          if (zi == 1) fe = smoothstep(hairL(aa), hairL(aa) + 0.3, vPos.y);
          if (zi == 4) fe = smoothstep(templeL(aa), templeL(aa) + 0.26, vPos.y);
          if (zi == 5 && aa < 100.0) fe = smoothstep(1.25, 1.55, vPos.y) * smoothstep(58.0, 72.0, aa);
          if (zi == 6) fe = smoothstep(0.12, 0.62, vPos.y);
          col = mix(col, vec3(0.055,0.04,0.032)*(0.6+0.6*wrap), uHair*uSel[zi]*0.92*fe);
          vec3 zc = uCol[zi]; float s = uSel[zi];
          float lat = abs(fract(vPos.y*3.2)-0.5); float lon = abs(fract(atan(vPos.x+0.06, vPos.z-0.06)*5.0)-0.5);
          float grid = (1.0 - smoothstep(0.0, 0.035, lat)) + (1.0 - smoothstep(0.0, 0.035, lon));
          float k = uZone * (0.16 + 0.58*s);
          col = mix(col, mix(zc, vec3(1.0), 0.22)*(0.62 + 0.45*wrap), k);
          col = mix(col, zc*0.75, clamp(grid,0.0,1.0) * uZone * (0.18 + 0.45*s));
        }
        float edge = step(0.001, fwidth(zf));
        col = mix(col, vec3(1.0), edge*uZone*0.5);
        float d = abs(vPos.y - uScan);
        col = mix(col, vec3(0.03,0.62,0.65), clamp(smoothstep(0.09,0.0,d)*0.95 + smoothstep(0.9,0.0,uScan - vPos.y)*step(vPos.y,uScan)*0.10, 0.0, 1.0) * uScanOn);
        gl_FragColor = vec4(col, 1.0);
      }`,
    extensions: { derivatives: true }
  });
}

function hairMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: { uGrow: { value: 0 }, uMask: { value: [0, 1, 1, 1, 1, 1, 1] } },
    vertexShader: `
      attribute float aRand; attribute float aZone; uniform float uGrow; uniform float uMask[7];
      varying float vT; varying vec3 vN; varying vec3 vW; varying float vR;
      void main(){
        int zi = int(aZone + 0.5);
        float g = clamp(uGrow*1.45 - aRand*0.45, 0.0, 1.0) * uMask[zi];
        vec3 p = position; p.y *= g; p.xz *= step(0.002, g);
        vT = position.y; vR = aRand;
        vec4 w = modelMatrix * instanceMatrix * vec4(p,1.0); vW = w.xyz;
        vN = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: `
      varying float vT; varying vec3 vN; varying vec3 vW; varying float vR;
      void main(){
        vec3 N = normalize(vN); vec3 V = normalize(cameraPosition - vW);
        vec3 L = normalize(vec3(0.45,0.75,0.55));
        float dif = 0.35 + 0.65*max((dot(N,L)+0.4)/1.4,0.0);
        vec3 root = vec3(0.045,0.032,0.026), tip = mix(vec3(0.16,0.11,0.075), vec3(0.22,0.15,0.10), vR);
        vec3 c = mix(root, tip, smoothstep(0.0,1.0,vT)) * dif;
        float rim = pow(1.0 - abs(dot(N,V)), 3.0);
        c += vec3(0.85,0.95,0.97)*rim*0.08 + vec3(0.9,0.8,0.7)*pow(max(dot(reflect(-L,N),V),0.0),18.0)*0.12*vT;
        gl_FragColor = vec4(c,1.0);
      }`
  });
}

// Bir görünüm: kendi renderer'ı, sahnesi ve kamerası
export class HeadView {
  constructor(canvas, assets, opts = {}) {
    this.canvas = canvas; this.opts = opts;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    this.renderer.setClearColor(0x000000, 0);
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(opts.fov || 28, 1, 0.1, 100);
    this.group = new THREE.Group(); this.scene.add(this.group);
    this.mat = headMaterial();
    this.head = new THREE.Mesh(assets.geo, this.mat); this.group.add(this.head);
    // tarama tel kafesi + nokta bulutu
    this.wireMat = new THREE.MeshBasicMaterial({ color: 0x017B7E, wireframe: true, transparent: true, opacity: 0, depthWrite: false });
    this.wire = new THREE.Mesh(assets.geo, this.wireMat); this.wire.scale.setScalar(1.003); this.group.add(this.wire);
    this.ptsMat = new THREE.PointsMaterial({ color: 0x089FA6, size: 0.03, transparent: true, opacity: 0, depthWrite: false });
    this.pts = new THREE.Points(assets.geo, this.ptsMat); this.pts.scale.setScalar(1.006); this.group.add(this.pts);
    // saç
    const h = assets.hair;
    this.hairMat = hairMaterial();
    const hg = h.geo.clone();
    hg.setAttribute('aRand', h.rnd); hg.setAttribute('aZone', h.zon);
    this.hair = new THREE.InstancedMesh(hg, this.hairMat, h.count);
    this.hair.instanceMatrix = h.mats; this.hair.frustumCulled = false; this.hair.visible = false;
    this.group.add(this.hair);
    // zemin halkası
    const ring = new THREE.Mesh(new THREE.RingGeometry(2.6, 2.64, 128), new THREE.MeshBasicMaterial({ color: 0x089FA6, transparent: true, opacity: 0.45, side: THREE.DoubleSide, depthWrite: false }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = -3.95; this.scene.add(ring); this.ring = ring;
    const disc = new THREE.Mesh(new THREE.CircleGeometry(4.2, 64), new THREE.MeshBasicMaterial({ color: 0x021130, transparent: true, opacity: 0.045, depthWrite: false }));
    disc.rotation.x = -Math.PI / 2; disc.position.y = -3.97; this.scene.add(disc);
    this.visible = true; this.w = 0; this.h = 0;
    this.labels = [];
    this.resize();
  }
  setLabels(container, withCounts) {
    this.labelBox = container; this.labels = [];
    container.innerHTML = '';
    ZONES.forEach((z, i) => {
      if (!z) return;
      const el = document.createElement('div'); el.className = 'zlabel';
      el.style.color = z.color;
      const zl = (window.XP_I18N && XP_I18N.planner && XP_I18N.planner.zn && XP_I18N.planner.zn[z.id]) ? XP_I18N.planner.zn[z.id][0] : z.name;
      el.innerHTML = `<i></i><span>${zl}${withCounts ? `<b data-lb="${i}"></b>` : ''}</span>`;
      container.appendChild(el);
      const a = new THREE.Vector3(...z.anchor);
      this.labels.push({ el, i, a, n: a.clone().sub(new THREE.Vector3(0, 1.9, 0)).normalize() });
    });
  }
  updateLabels(alpha) {
    if (!this.labels.length) return;
    const v = new THREE.Vector3(), cam = this.camera.position, w = this.w, h = this.h;
    const off = [0, 0];
    this.group.updateMatrixWorld();
    for (const L of this.labels) {
      v.copy(L.a).applyMatrix4(this.group.matrixWorld);
      const n = L.n.clone().transformDirection(this.group.matrixWorld);
      const facing = n.dot(cam.clone().sub(v).normalize());
      const show = alpha * (this.labelMask ? this.labelMask(L.i) : 1) * Math.max(0, Math.min(1, (facing - 0.12) * 4));
      v.project(this.camera);
      const x = (v.x * 0.5 + 0.5) * w + off[0], y = (-v.y * 0.5 + 0.5) * h + off[1];
      let left = x < w * (this.labelSplit || 0.5);
      const lw = L.el.offsetWidth || 120;
      if (!left && x + lw > w - 8) left = true;
      if (left && x - lw < 8) left = false;
      L._p = { x, y, left, lw, show };
    }
    // çakışma önleme: görünen etiketleri yukarıdan aşağı sırala, üst üste binen etiketi aşağı it
    const placed = [];
    this.labels.slice().sort((a, b) => a._p.y - b._p.y).forEach(L => {
      const p = L._p; let y = p.y;
      const x0 = p.left ? p.x - p.lw : p.x, x1 = p.left ? p.x : p.x + p.lw;
      if (p.show > 0.05) {
        for (let k = 0; k < 6; k++) {
          const hit = placed.find(q => x0 < q.x1 && x1 > q.x0 && Math.abs(y - q.y) < 30);
          if (!hit) break; y = hit.y + 30;
        }
        placed.push({ x0, x1, y });
      }
      L.el.classList.toggle('left', p.left);
      L.el.style.transform = `translate(${p.left ? `calc(${p.x}px - 100% + 4px)` : `${p.x - 4}px`}, ${y - 13}px)`;
      L.el.style.opacity = p.show.toFixed(2);
    });
  }
  resize() {
    const r = this.canvas.getBoundingClientRect();
    const w = Math.max(1, Math.round(r.width)), h = Math.max(1, Math.round(r.height));
    if (w === this.w && h === this.h) return;
    this.w = w; this.h = h;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    if (this.opts.offset) { const [ox, oy] = this.opts.offset(w, h); this.camera.setViewOffset(w, h, ox, oy, w, h); }
    this.camera.updateProjectionMatrix();
    this.fit = Math.min(1.75, Math.max(1, 0.9 / this.camera.aspect));
  }
  render() { this.renderer.render(this.scene, this.camera); }
}

export { THREE, OrbitControls };
