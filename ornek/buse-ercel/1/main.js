/* Buse Ercel Beauty & Wellness — v2 "Sıvı ışık heykeli"
   Binlerce ince ipek tel + parçacık; scroll ile hizmetlere göre dönüşür; fare ışığı çeker.
   Tamamen prosedürel (shader + hesap). Telifli model yok. Three.js yerel kopya. */
import * as THREE from './vendor/three.module.min.js';
import { setupV3 } from './v3.js';

const P = new URLSearchParams(location.search);
const reduce = P.has('reduce') || matchMedia('(prefers-reduced-motion: reduce)').matches;
const isMobile = P.has('mobile') || matchMedia('(max-width:860px)').matches;
const lite = P.has('lite') || isMobile || (navigator.hardwareConcurrency || 8) <= 4;
const TAU = Math.PI * 2;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
if (reduce) document.documentElement.classList.add('reduce');

const loader = $('#loader'), ldBar = $('.ld-bar i');
let loadPct = 0; const ldn = $('#ldn');
const setLoad = p => { loadPct = Math.max(loadPct, p); ldBar.style.width = (loadPct * 100) + '%'; if (ldn) ldn.textContent = String(Math.round(loadPct * 100)).padStart(3, '0'); };
setLoad(.1);

const STAGES = 6;
const NP = lite ? 6000 : 20000;       // parçacık
const NR = lite ? 1100 : 3400;        // ince tel sayısı (v1: 190 kalın şerit)
const KR = lite ? 30 : 44;            // tel başına parça

/* ------------------------------------------------------------------ logo noktaları */
async function logoPoints(n, rnd) {
  const img = new Image(); img.src = 'assets/logo.png';
  await img.decode().catch(() => {});
  const W = 520, H = Math.round(W * img.naturalHeight / img.naturalWidth) || 182;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0, W, H);
  const d = x.getImageData(0, 0, W, H).data, idx = [];
  for (let i = 0; i < W * H; i++) if (d[i * 4 + 3] > 150) idx.push(i);
  const out = new Float32Array(n * 3), SW = 5.6, SH = SW * H / W;
  for (let i = 0; i < n; i++) {
    const k = idx[(rnd() * idx.length) | 0] || 0;
    out[i * 3] = ((k % W) / W - .5) * SW + (rnd() - .5) * .012;
    out[i * 3 + 1] = -(((k / W) | 0) / H - .5) * SH + (rnd() - .5) * .012 + .1;
    out[i * 3 + 2] = (rnd() - .5) * .10;
  }
  return out;
}

/* ------------------------------------------------------------------ hedef şekiller (parçacık) */
function genTargets(n, logo) {
  const T = Array.from({ length: STAGES }, () => new Float32Array(n * 3));
  const r = rng(7);
  const set = (k, i, x, y, z) => { T[k][i * 3] = x; T[k][i * 3 + 1] = y; T[k][i * 3 + 2] = z; };
  for (let i = 0; i < n; i++) {
    /* 0 · soyut büst (yatay kontur halkaları: ışık heykeli) */
    {
      const u = r(); let x, y, z;
      if (u < .48) {
        const v = (Math.floor(r() * 52) / 51) * 2 - 1, rad = Math.sqrt(Math.max(0, 1 - v * v)), a = r() * TAU;
        y = 1.25 + v * .98; x = Math.cos(a) * .78 * rad; z = Math.sin(a) * .84 * rad;
        const nose = Math.exp(-Math.pow(a - 1.5708, 2) / .018) * Math.exp(-Math.pow(v + .02, 2) / .035);
        z += nose * .2; if (Math.sin(a) > .5 && v < -.45) z -= .05;
      } else if (u < .58) {
        const y0 = -.15 + r() * .85, a = r() * TAU; x = Math.cos(a) * .27; z = Math.sin(a) * .27 + .02; y = y0;
      } else {
        const v = (Math.floor(r() * 30) / 29) * 1.15 - .15, rad = Math.sqrt(Math.max(0, 1 - v * v)), a = r() * TAU;
        y = -.55 + v * .55; x = Math.cos(a) * 1.55 * rad; z = Math.sin(a) * .82 * rad;
      }
      set(0, i, x, y, z);
    }
    /* 1 · damla + sis + halkalar */
    {
      const u = r(); let x, y, z;
      if (u < .62) {
        const yy = -1.1 + r() * 2.7, a = r() * TAU; let rad;
        if (yy < .25) rad = Math.sqrt(Math.max(0, .92 * .92 - Math.pow((yy + .2) / 1, 2) * .55 - Math.pow(yy - -.2, 2) * .0));
        else rad = .92 * Math.pow(Math.max(0, (1.6 - yy) / 1.35), 1.25);
        if (yy < .25) rad = Math.sqrt(Math.max(0, .85 * .85 - Math.pow((yy + .2) * 1.0, 2) * 1.0));
        x = Math.cos(a) * rad; z = Math.sin(a) * rad; y = yy;
      } else if (u < .82) {
        const a = r() * TAU, b = Math.acos(2 * r() - 1), R = 1.5 + Math.pow(r(), 1.6) * 1.2;
        x = Math.sin(b) * Math.cos(a) * R; y = Math.cos(b) * R * .85; z = Math.sin(b) * Math.sin(a) * R * .8;
      } else {
        const ring = (r() * 3) | 0, R = 1.2 + ring * .6, a = r() * TAU;
        x = Math.cos(a) * R; z = Math.sin(a) * R; y = -1.35 + (r() - .5) * .02;
      }
      set(1, i, x, y, z);
    }
    /* 2 · ışın demetleri */
    {
      const u = r(); let x, y, z;
      if (u < .8) {
        const j = (r() * 56) | 0, rr = rng(j * 977 + 13), tilt = .1 + .62 * rr(), a = rr() * TAU, L = Math.pow(r(), .8) * 3.4;
        x = Math.sin(tilt) * Math.cos(a) * L; y = 1.9 - Math.cos(tilt) * L; z = Math.sin(tilt) * Math.sin(a) * L;
        x += (r() - .5) * .02; z += (r() - .5) * .02;
      } else {
        const R = Math.sqrt(r()) * 2.6, a = r() * TAU; x = Math.cos(a) * R; z = Math.sin(a) * R; y = -1.4 + (r() - .5) * .02;
      }
      set(2, i, x, y, z);
    }
    /* 3 · inci + kirpik yelpazesi */
    {
      const u = r(); let x, y, z;
      if (u < .55) {
        const k = (r() * 9) | 0, a = -1.05 + k * .26, rad = .2 + .1 * Math.sin(k * 1.7) + .05;
        const cx = Math.sin(a) * 2.1, cy = Math.cos(a) * 1.0 - .35;
        const th = Math.acos(2 * r() - 1), ph = r() * TAU;
        x = cx + rad * Math.sin(th) * Math.cos(ph); y = cy + rad * Math.cos(th); z = rad * Math.sin(th) * Math.sin(ph);
      } else {
        const j = (r() * 46) | 0, rr = rng(j * 313 + 5), x0 = (rr() - .5) * 3.4, L = .6 + .8 * rr(), t = Math.pow(r(), .9);
        const y0 = .5 * (1 - Math.pow(Math.abs(x0) / 1.7, 2)) - .1, phi = x0 * .35;
        x = x0 + Math.sin(phi) * t * L + Math.sign(x0 || 1) * .25 * t * t * L; y = y0 + 0.4 + Math.cos(phi) * t * L + .35 * t * t * L; z = (rr() - .5) * .5;
      }
      set(3, i, x, y, z);
    }
    /* 4 · akışkan halka (denge) */
    {
      const u = r(); let x, y, z;
      if (u < .62) {
        const t = r() * TAU, p = 2, q = 3, R = 1.25, rr = .13, a = r() * TAU;
        const rad = 1 + .35 * Math.cos(q * t), cx = R * rad * Math.cos(p * t), cz = R * rad * Math.sin(p * t), cy = R * .5 * Math.sin(q * t);
        x = cx + Math.cos(a) * rr; y = cy + Math.sin(a) * rr; z = cz + Math.cos(a * 2) * rr * .4;
      } else {
        const R = 2.0 + (r() - .5) * .05 + ((r() * 3) | 0) * .28, a = r() * TAU, tilt = ((r() * 3) | 0) * .5 - .5;
        const qx = Math.cos(a) * R, qy = (r() - .5) * .04, qz = Math.sin(a) * R;
        x = qx; y = qy * Math.cos(tilt) - qz * Math.sin(tilt) * .55; z = qy * Math.sin(tilt) + qz * Math.cos(tilt) * .55;
      }
      set(4, i, x, y, z);
    }
    /* 5 · logo */
    set(5, i, logo[i * 3], logo[i * 3 + 1], logo[i * 3 + 2]);
  }
  return T;
}

/* ------------------------------------------------------------------ shader'lar */
const CURVES = /* glsl */`
float bustR(float y){
  float rh=.80*sqrt(max(0.,1.-pow((y-1.30)/.84,2.)));
  float rs=mix(.27,1.58,smoothstep(.25,-.62,y));
  return y>.5 ? max(rh,.27) : rs;
}
vec3 curveS(int s, float t, vec4 r, float time){
  float TAU=6.2831853; vec3 res=vec3(0.);
  if(s==0){ // ipek perde: büstü saran paralel ince teller
    float a=r.x*TAU;
    float y=2.08-t*(3.05+.9*r.z);
    float rad=bustR(y)*(1.0+.05*r.y+.035*sin(a*3.0+t*4.0+time*.35));
    rad*=1.0+.38*smoothstep(.72,1.,t)*(.5+.5*sin(a*4.0+time*.5+r.w*2.0));
    vec3 p=vec3(cos(a)*rad, y, sin(a)*rad*.80);
    p.y+=sin(a*2.0+t*3.0+time*.45)*.06*t;
    p.x+=sin(t*6.0+a*2.0+time*.5)*.05*t;
    return p;
  }
  if(s==1){ // Hydrafacial girdabı: süzülen ipek huni
    float a=r.x*TAU+t*4.4+r.y*.35+time*.30;
    float R=(.20+1.50*pow(1.0-t,1.55))*(.82+.34*r.z);
    return vec3(cos(a)*R, 2.0-t*3.5, sin(a)*R);
  }
  if(s==2){ // lazer ışınları: ince yelpaze
    float tilt=.10+.66*r.y, a=r.x*TAU;
    vec3 d=vec3(sin(tilt)*cos(a),-cos(tilt),sin(tilt)*sin(a));
    vec3 p=vec3(0.,1.9,0.)+d*t*3.7;
    p+=vec3(sin(t*20.+r.w*30.+time*3.0))*.010*t;
    return p;
  }
  if(s==3){ // kirpik / yaprak yelpazesi
    float x0=(r.x-.5)*3.5, L=.6+.8*r.y;
    float y0=.5*(1.0-pow(abs(x0)/1.75,2.0))-.1+.4, phi=x0*.35;
    vec3 p=vec3(x0,y0,(r.z-.5)*.5);
    p.x+=sin(phi)*t*L+sign(x0)*.25*t*t*L;
    p.y+=cos(phi)*t*L+.35*t*t*L;
    p.z+=sin(t*3.0+time*.7+r.w*TAU)*.08*t;
    return p;
  }
  if(s==4){ // denge halkaları (jiroskop)
    float u=r.x*TAU+t*TAU*.85;
    float R=1.40+.62*r.z, tilt=(r.w-.5)*1.5;
    vec3 q=vec3(cos(u)*R, sin(u*2.0+r.w*TAU+time*.5)*.30*(.4+r.y), sin(u)*R);
    return vec3(q.x, q.y*cos(tilt)-q.z*sin(tilt)*.5, q.y*sin(tilt)+q.z*cos(tilt)*.5);
  }
  // 5 · logoya toplanan girdap
  float a=r.x*TAU+t*(4.0+1.2*r.y)+time*.12;
  float R=(2.9-2.6*t)*(.68+.46*r.z)+.18;
  return vec3(cos(a)*R, sin(a)*R*.62+.1, (r.w-.5)*.8-t*.5);
}`;

const particleMat = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending,
  uniforms: { uA: { value: 0 }, uB: { value: 0 }, uF: { value: 0 }, uTime: { value: 0 }, uPixK: { value: 600 }, uDpr: { value: 1 },
    uMouse: { value: new THREE.Vector3() }, uMouseOn: { value: 0 }, uVel: { value: 0 }, uEnergy: { value: 1 }, uAlpha: { value: 1 }, uTint: { value: new THREE.Vector3(1, 1, 1) } },
  vertexShader: /* glsl */`
    attribute vec3 aT0,aT1,aT2,aT3,aT4,aT5; attribute vec4 aR;
    uniform int uA,uB; uniform float uF,uTime,uPixK,uDpr,uMouseOn,uVel,uEnergy,uAlpha; uniform vec3 uMouse,uTint;
    varying vec3 vCol; varying float vA;
    vec3 pick(int i){ if(i==0) return aT0; if(i==1) return aT1; if(i==2) return aT2; if(i==3) return aT3; if(i==4) return aT4; return aT5; }
    void main(){
      vec3 p=mix(pick(uA),pick(uB),uF);
      float morph=sin(3.14159*uF);
      float ph=aR.x*6.2832;
      vec3 n=vec3(sin(uTime*.6+ph*3.0+p.y*1.3),cos(uTime*.5+ph*2.0+p.x*1.1),sin(uTime*.55+ph*4.0+p.z*1.2));
      p+=n*(.012+.55*morph*aR.y+uVel*.35*aR.z);
      float sw=morph*1.7*(aR.w-.5); float cs=cos(sw), sn=sin(sw);
      p.xz=mat2(cs,-sn,sn,cs)*p.xz;
      vec4 wp=modelMatrix*vec4(p,1.0);
      vec3 d=uMouse-wp.xyz; float dist=length(d);
      float pull=exp(-dist*dist*.32)*uMouseOn;
      wp.xyz+=d*pull*.34*(.35+aR.y);
      vec4 mv=viewMatrix*wp; gl_Position=projectionMatrix*mv;
      float size=(.008+aR.z*.016)*uPixK/max(-mv.z,.1)*(1.0+pull*1.6);
      gl_PointSize=max(size,1.4*uDpr);
      vec3 base=mix(mix(vec3(.60,.50,.32),vec3(.83,.64,.36),aR.y),vec3(1.0,.92,.72),pow(aR.z,3.0));
      vCol=base*uTint;
      vA=uAlpha*uEnergy*(.22+.55*aR.w)*(1.0+pull*1.4);
    }`,
  fragmentShader: /* glsl */`
    varying vec3 vCol; varying float vA;
    void main(){ vec2 c=gl_PointCoord-.5; float d=length(c); if(d>.5) discard; float g=smoothstep(.5,.0,d); g*=g;
      gl_FragColor=vec4(vCol*1.15,g*vA); }`
});

const mkRibbon = (glow) => new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  uniforms: { uA: { value: 0 }, uB: { value: 0 }, uF: { value: 0 }, uTime: { value: 0 }, uRes: { value: new THREE.Vector2(1, 1) }, uWidth: { value: 1.5 },
    uMouse: { value: new THREE.Vector3() }, uMouseOn: { value: 0 }, uVel: { value: 0 }, uAlpha: { value: 1 }, uTint: { value: new THREE.Vector3(1, 1, 1) },
    uFocus: { value: 9 }, uGlow: { value: glow ? 1 : 0 } },
  vertexShader: /* glsl */`
    attribute vec2 aSeg; attribute vec4 aRand;
    uniform int uA,uB; uniform float uF,uTime,uWidth,uMouseOn,uVel,uAlpha,uFocus,uGlow; uniform vec2 uRes; uniform vec3 uMouse;
    varying float vT,vSide,vWy,vK; varying vec4 vR;
    ${CURVES}
    vec3 wpos(float t){
      vec3 p=mix(curveS(uA,t,aRand,uTime),curveS(uB,t,aRand,uTime),uF);
      float morph=sin(3.14159*uF);
      float ph=aRand.x*6.2832;
      p+=vec3(sin(uTime*.5+ph+t*3.0),cos(uTime*.45+ph*1.7+t*2.0),sin(uTime*.4+ph*2.3+t*2.5))*(.02+.5*morph*aRand.y+uVel*.4*aRand.z)*(.3+t);
      vec4 w=modelMatrix*vec4(p,1.0);
      vec3 d=uMouse-w.xyz; float dist=length(d);
      w.xyz+=d*exp(-dist*dist*.32)*uMouseOn*.30*(.4+aRand.y);
      return w.xyz;
    }
    void main(){
      float t=aSeg.x; float e=.012;
      vec3 w0=wpos(max(t-e,0.)), w1=wpos(min(t+e,1.)), wc=wpos(t);
      vec4 c0=projectionMatrix*viewMatrix*vec4(w0,1.0);
      vec4 c1=projectionMatrix*viewMatrix*vec4(w1,1.0);
      vec4 c=projectionMatrix*viewMatrix*vec4(wc,1.0);
      vec2 n0=c0.xy/c0.w, n1=c1.xy/c1.w;
      vec2 dir=(n1-n0)*uRes; float L=length(dir); dir=L>1e-5?dir/L:vec2(1.,0.);
      vec2 perp=vec2(-dir.y,dir.x);
      float taper=pow(sin(3.14159*clamp(t,.001,.999)),.5);
      float dof=abs(c.w-uFocus)/uFocus*3.2;          // alan derinliği
      float w=uWidth*taper*(.7+.6*aRand.y)*(1.0+dof*1.5);
      w*=mix(1.0,7.0,uGlow);                          // parıltı katmanı: geniş + sönük
      vec2 ndc=c.xy/c.w+perp*aSeg.y*w/uRes;
      gl_Position=vec4(ndc*c.w,c.z,c.w);
      vT=t; vSide=aSeg.y; vR=aRand; vWy=wc.y;
      vK=(1.0/(1.0+dof*1.3))*clamp(1.35-(c.w-uFocus)*.07,.35,1.5)*mix(1.0,.05,uGlow);  // uzak sönük, yakın parlak
    }`,
  fragmentShader: /* glsl */`
    uniform float uTime,uAlpha; uniform vec3 uTint; varying float vT,vSide,vWy,vK; varying vec4 vR;
    void main(){
      float u=fract(vT*.9-uTime*.08*(.6+vR.z)+vR.x*9.0);
      float pulse=exp(-pow((u-.5)*7.0,2.0));
      // ipek: anizotropik parlama — kayan geniş yansıma bantları
      float sh=.5+.5*sin(vWy*1.55-uTime*.22+vR.x*37.0);
      float sheen=pow(sh,7.0);
      vec3 base=mix(vec3(.46,.37,.23),vec3(.86,.68,.40),vR.y);
      base=mix(base,vec3(.92,.74,.66),step(.82,vR.w)*.55);          // bazı teller gül altını
      vec3 col=base*uTint+vec3(1.0,.93,.80)*(sheen*1.15+pulse*.55);
      float edge=smoothstep(1.0,.2,abs(vSide));
      float a=uAlpha*edge*(.020+.030*vR.w)*(.5+sheen*2.4+pulse*1.2)*vK*smoothstep(.0,.07,vT)*smoothstep(1.0,.82,vT);
      gl_FragColor=vec4(col,a);
    }`
});
const ribbonMat = mkRibbon(false), glowMat = mkRibbon(true);

const dustMat = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  uniforms: { uTime: { value: 0 }, uPixK: { value: 600 }, uPar: { value: new THREE.Vector2() }, uAlpha: { value: 1 } },
  vertexShader: `attribute vec4 aR; uniform float uTime,uPixK; uniform vec2 uPar; varying float vA;
    void main(){ vec3 p=position; p.y+=mod(uTime*.05*(.3+aR.x)+aR.y*20.0,14.0)-7.0; p.x+=sin(uTime*.2+aR.z*20.)*.4;
      p.xy+=uPar*(.3+aR.w); vec4 mv=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*mv;
      gl_PointSize=max((.010+aR.w*.02)*uPixK/max(-mv.z,.1),1.2); vA=.25+.5*aR.x; }`,
  fragmentShader: `varying float vA; uniform float uAlpha; void main(){ vec2 c=gl_PointCoord-.5; float d=length(c); if(d>.5)discard; float g=smoothstep(.5,0.,d); gl_FragColor=vec4(vec3(.85,.7,.45),g*g*vA*.5*uAlpha);}`
});

/* sahne başına renk tonu (ışık + CSS parıltısı) */
const TONES = [
  { t: [1.00, 1.00, 1.00], g: '201,164,90', g2: '154,128,82' },     // 0 şampanya altın
  { t: [.72, .98, 1.02], g: '110,196,196', g2: '70,130,140' },      // 1 inci-aqua (Hydrafacial)
  { t: [1.14, .78, .64], g: '232,138,104', g2: '160,86,70' },       // 2 gül-bakır (lazer)
  { t: [1.10, .80, .92], g: '226,150,172', g2: '150,96,110' },      // 3 pudra pembe (kirpik/tırnak)
  { t: [.86, 1.00, .80], g: '150,186,118', g2: '96,120,80' },       // 4 adaçayı-bronz (pilates)
  { t: [1.00, .96, .88], g: '201,164,90', g2: '154,128,82' },       // 5 altın (logo)
];

/* ------------------------------------------------------------------ sahne kurulumu */
let renderer, scene, camera, group, hasGL = true;
const state = { stage: 0, A: 0, B: 0, F: 0, ox: 2.5, oy: -.4, dim: 0, az: 0, el: 0, dist: 9, energy: 1, rib: 1, tint: [1, 1, 1], g: [201, 164, 90], g2: [154, 128, 82] };
const mouse = { x: 0, y: 0, sx: 0, sy: 0, on: 0, moved: 0 };
const world = new THREE.Vector3(); const ray = new THREE.Vector3();
let particles, ribbons, glowRibbons, dust, aurora;
const stats = { fps: 60, frames: 0, t0: performance.now(), lowCount: 0, quality: 1 };

async function init() {
  const canvas = $('#gl');
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: 'high-performance' });
  } catch (e) { hasGL = false; document.documentElement.classList.add('no-gl'); return; }
  const maxDpr = lite ? 1.5 : 2;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, maxDpr));
  renderer.setClearColor(0x000000, 0);
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(35, 1, .1, 60);
  camera.position.set(0, .35, 9);
  group = new THREE.Group(); scene.add(group);

  setLoad(.25);
  const rnd = rng(99);
  const logo = await logoPoints(NP, rnd); setLoad(.5);
  const T = genTargets(NP, logo); setLoad(.7);

  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(NP * 3), 3));
  T.forEach((a, k) => g.setAttribute('aT' + k, new THREE.BufferAttribute(a, 3)));
  const R = new Float32Array(NP * 4); for (let i = 0; i < R.length; i++) R[i] = rnd();
  g.setAttribute('aR', new THREE.BufferAttribute(R, 4));
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 50);
  particles = new THREE.Points(g, particleMat); particles.frustumCulled = false; group.add(particles);

  /* binlerce ince tel: komşu teller benzer parametre (r.x sıralı) → akışkan kumaş perdesi */
  const nv = (KR + 1) * 2, pos = new Float32Array(NR * nv * 3), seg = new Float32Array(NR * nv * 2), rr = new Float32Array(NR * nv * 4);
  const idx = new Uint32Array(NR * KR * 6);
  for (let i = 0; i < NR; i++) {
    const r4 = [(i + rnd() * .9) / NR, rnd(), rnd(), rnd()];
    for (let k = 0; k <= KR; k++) for (let s = 0; s < 2; s++) {
      const v = i * nv + k * 2 + s;
      seg[v * 2] = k / KR; seg[v * 2 + 1] = s ? 1 : -1;
      rr.set(r4, v * 4);
    }
    for (let k = 0; k < KR; k++) {
      const v = i * nv + k * 2, o = (i * KR + k) * 6;
      idx.set([v, v + 1, v + 2, v + 1, v + 3, v + 2], o);
    }
  }
  const rg = new THREE.BufferGeometry();
  rg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  rg.setAttribute('aSeg', new THREE.BufferAttribute(seg, 2));
  rg.setAttribute('aRand', new THREE.BufferAttribute(rr, 4));
  rg.setIndex(new THREE.BufferAttribute(idx, 1));
  rg.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 50);
  ribbons = new THREE.Mesh(rg, ribbonMat); ribbons.frustumCulled = false; group.add(ribbons);
  if (!lite) { glowRibbons = new THREE.Mesh(rg, glowMat); glowRibbons.frustumCulled = false; group.add(glowRibbons); }

  const nd = lite ? 240 : 700, dg = new THREE.BufferGeometry(), dp = new Float32Array(nd * 3), dr = new Float32Array(nd * 4);
  for (let i = 0; i < nd; i++) { dp[i * 3] = (rnd() - .5) * 18; dp[i * 3 + 1] = (rnd() - .5) * 14; dp[i * 3 + 2] = (rnd() - .5) * 10 - 1; dr.set([rnd(), rnd(), rnd(), rnd()], i * 4); }
  dg.setAttribute('position', new THREE.BufferAttribute(dp, 3)); dg.setAttribute('aR', new THREE.BufferAttribute(dr, 4));
  dust = new THREE.Points(dg, dustMat); dust.frustumCulled = false; scene.add(dust);

  if (!lite) {
    const au = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
      transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending,
      uniforms: { uTime: { value: 0 }, uTint: { value: new THREE.Vector3(1, .8, .45) }, uMouse: { value: new THREE.Vector2() } },
      vertexShader: 'varying vec2 vU; void main(){ vU=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }',
      fragmentShader: 'varying vec2 vU; uniform float uTime; uniform vec3 uTint; uniform vec2 uMouse; void main(){ vec2 p=vU; float w=sin(p.x*3.2+uTime*.22+sin(p.y*2.4-uTime*.15)*1.6)*.5+.5; float w2=sin(p.x*6.1-uTime*.17+p.y*4.0)*.5+.5; float band=smoothstep(.0,.9,1.-abs(p.y-(.28+.18*w))*3.0); float m=exp(-length(p-(uMouse*.5+.5))*3.2); float a=(band*.045+w2*.012+m*.05)*(.6+.4*w); gl_FragColor=vec4(uTint*a,a); }'
    }));
    au.frustumCulled = false; au.renderOrder = -10; scene.add(au); aurora = au;
  }
  resize(); setLoad(.9);
  renderer.render(scene, camera);
  setLoad(1);
}

function resize() {
  if (!renderer) return;
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h; camera.updateProjectionMatrix();
  const dpr = renderer.getPixelRatio(), pixK = (h * dpr) / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2));
  particleMat.uniforms.uPixK.value = pixK; dustMat.uniforms.uPixK.value = pixK; particleMat.uniforms.uDpr.value = dpr;
  for (const m of [ribbonMat, glowMat]) { m.uniforms.uRes.value.set(w * dpr, h * dpr); m.uniforms.uWidth.value = (lite ? 1.25 : 1.35) * dpr; }
}

/* ------------------------------------------------------------------ scroll → sahne durumu */
let anchors = [];
function buildAnchors() {
  anchors = $$('[data-stage]').map(el => {
    const r = el.getBoundingClientRect(), top = r.top + scrollY;
    return { y: top + r.height * .5, stage: +el.dataset.stage, ox: el.dataset.ox !== undefined ? +el.dataset.ox : 0, dim: el.dataset.dim ? parseFloat(el.dataset.dim) : 0, oy: el.dataset.oy !== undefined ? +el.dataset.oy : null, el };
  }).sort((a, b) => a.y - b.y);
}
const KF = [ // sahne başına kamera/nesne duruşu: yatay dönüş, eğim, mesafe
  { az: -.30, el: .04, d: 9.4, E: 1.00, R: 1.00 },
  { az: .35, el: .12, d: 9.0, E: 1.05, R: 1.00 },
  { az: .05, el: .22, d: 9.2, E: 1.05, R: .90 },
  { az: -.45, el: .06, d: 8.6, E: 1.10, R: 1.00 },
  { az: .75, el: .18, d: 9.6, E: 1.05, R: 1.00 },
  { az: 0, el: 0, d: 8.4, E: 1.25, R: .60 },
];
const forceStage = P.has('force') ? parseFloat(P.get('force')) : null;
function computeState(dt) {
  const sc = scrollY + innerHeight * .5;
  let i = 0; while (i < anchors.length - 1 && anchors[i + 1].y <= sc) i++;
  const a = anchors[i] || { stage: 0, ox: 0, dim: 0 }, b = anchors[i + 1] || a;
  let f = a === b ? 0 : clamp((sc - a.y) / (b.y - a.y)); f = smooth(.18, .82, f);
  let stage = lerp(a.stage, b.stage, f);
  let ox = isMobile ? 0 : lerp(a.ox, b.ox, f), dim = lerp(a.dim, b.dim, f);
  if (forceStage !== null) { stage = forceStage; ox = isMobile ? 0 : 2.4; dim = 0; }
  const A = Math.min(Math.floor(stage), STAGES - 1), B = Math.min(A + 1, STAGES - 1), F = A === B ? 0 : stage - A;
  const ka = KF[A], kb = KF[B];
  const k = key => lerp(ka[key], kb[key], F);
  const baseOy = isMobile ? 1.0 : -.35, oyA = a.oy ?? baseOy, oyB = b.oy ?? baseOy;
  const tgt = { stage, A, B, F, ox, oy: lerp(oyA, oyB, f), dim, az: k('az'), el: k('el'), dist: k('d'), energy: k('E'), rib: k('R') };
  const s = reduce ? 1 : 1 - Math.exp(-dt * 7);
  for (const key of ['ox', 'oy', 'dim', 'az', 'el', 'dist', 'energy', 'rib']) state[key] = lerp(state[key], tgt[key], s);
  state.stage = stage; state.A = A; state.B = B; state.F = F;
  const ta = TONES[A], tb = TONES[B], parse = s => s.split(',').map(Number);
  for (let q = 0; q < 3; q++) {
    state.tint[q] = lerp(state.tint[q], lerp(ta.t[q], tb.t[q], F), s);
    state.g[q] = lerp(state.g[q], lerp(parse(ta.g)[q], parse(tb.g)[q], F), s * .6);
    state.g2[q] = lerp(state.g2[q], lerp(parse(ta.g2)[q], parse(tb.g2)[q], F), s * .6);
  }
}

/* ------------------------------------------------------------------ döngü */
let last = performance.now(), time = 0, lastScroll = scrollY, vel = 0, fcount = 0;
const rootStyle = document.documentElement.style;
function frame(now) {
  const dt = Math.min((now - last) / 1000, .05); last = now;
  if (!reduce) time += dt;
  const sv = (scrollY - lastScroll) / Math.max(dt, .001) / innerHeight; lastScroll = scrollY;
  vel = lerp(vel, clamp(Math.abs(sv), 0, 3), 1 - Math.exp(-dt * 5));
  computeState(dt);

  mouse.sx = lerp(mouse.sx, mouse.x, 1 - Math.exp(-dt * 6)); mouse.sy = lerp(mouse.sy, mouse.y, 1 - Math.exp(-dt * 6));
  const idle = (performance.now() - mouse.moved) / 1000;
  mouse.on = lerp(mouse.on, idle < 3 && !reduce ? 1 : 0, 1 - Math.exp(-dt * 3));

  if (hasGL) {
    const sc = isMobile ? .64 : .94;
    group.position.set(state.ox, state.oy, 0); group.scale.setScalar(sc);
    group.rotation.y = state.az + mouse.sx * .30 + time * .035;
    group.rotation.x = state.el - mouse.sy * .12;
    camera.position.z = state.dist; camera.position.x = mouse.sx * .25; camera.position.y = .35 + mouse.sy * .12;
    camera.lookAt(0, .2, 0);
    ray.set(mouse.sx, mouse.sy, .5).unproject(camera).sub(camera.position).normalize();
    world.copy(camera.position).addScaledVector(ray, -camera.position.z / ray.z);
    const dimMul = 1 - state.dim;
    for (const m of [particleMat, ribbonMat, glowMat]) {
      const u = m.uniforms; u.uA.value = state.A; u.uB.value = state.B; u.uF.value = state.F; u.uTime.value = time;
      u.uMouse.value.copy(world); u.uMouseOn.value = mouse.on; u.uVel.value = vel; u.uTint.value.set(state.tint[0], state.tint[1], state.tint[2]);
    }
    ribbonMat.uniforms.uFocus.value = glowMat.uniforms.uFocus.value = state.dist;
    particleMat.uniforms.uEnergy.value = state.energy * dimMul;
    ribbonMat.uniforms.uAlpha.value = glowMat.uniforms.uAlpha.value = state.rib * dimMul;
    if (aurora) { const u = aurora.material.uniforms; u.uTime.value = time; u.uTint.value.set(state.tint[0], state.tint[1], state.tint[2]); u.uMouse.value.set(mouse.sx, mouse.sy); }
    dustMat.uniforms.uTime.value = time; dustMat.uniforms.uPar.value.set(mouse.sx * .5, mouse.sy * .3);
    renderer.render(scene, camera);
    if ((fcount++ & 3) === 0) {   // sahne rengi: sayfa parıltısı da aynı tonla değişir
      rootStyle.setProperty('--glow', state.g.map(Math.round).join(','));
      rootStyle.setProperty('--glow2', state.g2.map(Math.round).join(','));
    }
  }
  updateUI(dt);
  stats.frames++;
  if (now - stats.t0 > 1000) {
    stats.fps = stats.frames * 1000 / (now - stats.t0); stats.frames = 0; stats.t0 = now;
    if (stats.fps < 38 && document.visibilityState === 'visible') stats.lowCount++; else stats.lowCount = Math.max(0, stats.lowCount - 1);
    if (stats.lowCount >= 3 && stats.quality > 0 && hasGL) {
      stats.quality--; stats.lowCount = 0;
      renderer.setPixelRatio(1); resize();
      particles.geometry.setDrawRange(0, Math.floor(NP * .6));
      ribbons.geometry.setDrawRange(0, Math.floor(NR * .6) * KR * 6);
      if (glowRibbons) glowRibbons.visible = false;
    }
    if (fpsEl) fpsEl.textContent = stats.fps.toFixed(0) + ' fps · q' + stats.quality;
  }
  if (!reduce) requestAnimationFrame(frame);
}
const fpsEl = P.has('fps') ? Object.assign(document.body.appendChild(document.createElement('div')), { style: 'position:fixed;top:70px;left:12px;z-index:999;font:12px monospace;color:#c9a45a;background:#000a;padding:4px 8px;border-radius:6px' }) : null;
window.__bt = { stats, state, get fps() { return stats.fps; }, mouse, lite: () => lite, mobile: () => isMobile, reduce: () => reduce, counts: () => ({ NP, NR, KR }) };

/* ------------------------------------------------------------------ arayüz */
const nav = $('#nav'), sp = $('#sp');
let dots = [], frames = [], bigs = [];
function buildDots() {
  frames = $$('.frame').map(el => ({ el, img: $('img', el) }));
  bigs = $$('.bignum');
}
function updateUI() {
  nav.classList.toggle('solid', scrollY > 40);
  const max = document.documentElement.scrollHeight - innerHeight; sp.style.width = (scrollY / Math.max(max, 1) * 100) + '%';
  if (reduce) return;
  // hafif paralaks: fotoğraf çerçevesi, çerçevenin içindeki görsel, dev rakamlar
  const H = innerHeight;
  for (const f of frames) {
    const r = f.el.getBoundingClientRect(); if (r.bottom < -100 || r.top > H + 100) continue;
    const p = clamp(((r.top + r.height / 2) - H / 2) / H, -1, 1);
    f.el.style.transform = `translateY(${(p * -26).toFixed(1)}px)`;
    if (f.img) f.img.style.transform = `translateY(${(-9 + p * -8).toFixed(2)}%)`;
  }
  if (!isMobile) for (const b of bigs) {
    const r = b.parentElement.getBoundingClientRect(); if (r.bottom < -100 || r.top > H + 100) continue;
    const p = clamp(((r.top + r.height / 2) - H / 2) / H, -1.2, 1.2);
    b.style.transform = `translateY(calc(-62% + ${(p * -16).toFixed(1)}vh))`;
  }
}

/* satır satır maskeli metin açılışı */
function splitWords(el) {
  let n = 0;
  const walk = node => {
    [...node.childNodes].forEach(c => {
      if (c.nodeType === 3) {
        const frag = document.createDocumentFragment();
        c.textContent.split(/(\s+)/).forEach(tok => {
          if (!tok) return;
          if (/^\s+$/.test(tok)) { frag.appendChild(document.createTextNode(' ')); return; }
          const w = document.createElement('span'); w.className = 'w';
          const wi = document.createElement('span'); wi.className = 'wi'; wi.textContent = tok; wi.style.transitionDelay = (n++ * .055) + 's';
          w.appendChild(wi); frag.appendChild(w);
        });
        c.replaceWith(frag);
      } else if (c.nodeType === 1) walk(c);
    });
  };
  walk(el);
}
function setupReveal() {
  $$('[data-split]').forEach(splitWords);
  const targets = $$('[data-split], .rv, .frame');
  if (reduce) { targets.forEach(t => t.classList.add('in')); return; }
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12, rootMargin: '0px 0px -6% 0px' });
  targets.forEach(el => io.observe(el));
}
function setupCursor() {
  const c = $('#cursor'); if (!matchMedia('(hover:hover) and (pointer:fine)').matches) return;
  document.body.classList.add('has-cursor');
  let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y;
  const peek = $('#peek'), pimg = $('img', peek);
  addEventListener('pointermove', e => { x = e.clientX; y = e.clientY; });
  (function loop() { cx = lerp(cx, x, .2); cy = lerp(cy, y, .2); c.style.transform = `translate(${cx}px,${cy}px)`; peek.style.transform = `translate(${cx + 28}px,${cy - 110}px) rotate(${(x - cx) * .08}deg)`; requestAnimationFrame(loop); })();
  document.addEventListener('pointerover', e => {
    c.classList.toggle('big', !!e.target.closest('a,button,summary,input,.idx li,#pcanvas,.ba-box,.hc'));
    const li = e.target.closest('.idx li');
    if (li) { const src = li.dataset.img; if (pimg.getAttribute('src') !== src) pimg.src = src; peek.classList.add('on'); } else peek.classList.remove('on');
  });
}
function setupMagnetic() {
  if (!matchMedia('(hover:hover)').matches || reduce) return;
  $$('.magnetic').forEach(b => {
    b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .25}px,${(e.clientY - r.top - r.height / 2) * .35}px)`; });
    b.addEventListener('pointerleave', () => { b.style.transform = ''; });
  });
}
/* yumuşak kaydırma (kendi lerp'imiz; hareket azaltma/dokunmatikte kapalı) */
let goTo = y => scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
function setupSmooth() {
  if (reduce || P.has('native') || !matchMedia('(hover:hover) and (pointer:fine)').matches) return;
  let target = scrollY, cur = scrollY, active = false;
  const max = () => document.documentElement.scrollHeight - innerHeight;
  const step = () => { cur = lerp(cur, target, .105); if (Math.abs(target - cur) < .5) { cur = target; active = false; } scrollTo(0, cur); if (active) requestAnimationFrame(step); };
  const kick = () => { if (!active) { active = true; requestAnimationFrame(step); } };
  addEventListener('wheel', e => {
    if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    if (e.target.closest && e.target.closest('#pcanvas')) { /* ürün tuvali sayfayı kaydırabilir */ }
    e.preventDefault();
    target = clamp(target + e.deltaY * (e.deltaMode === 1 ? 34 : 1), 0, max()); kick();
  }, { passive: false });
  addEventListener('scroll', () => { if (!active) { target = cur = scrollY; } }, { passive: true });
  goTo = y => { target = clamp(y, 0, max()); kick(); };
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => { const el = $(a.getAttribute('href')); if (el) { e.preventDefault(); goTo(el.getBoundingClientRect().top + scrollY); } }));
}
function setupReviews() {
  const qs = $$('#rq blockquote'); if (!qs.length) return; let i = 0, timer;
  const show = n => { qs[i].classList.remove('on'); i = (n + qs.length) % qs.length; qs[i].classList.add('on'); $('#rnum').textContent = String(i + 1).padStart(2, '0') + ' / ' + String(qs.length).padStart(2, '0'); };
  $('#rprev').addEventListener('click', () => { show(i - 1); reset(); }); $('#rnext').addEventListener('click', () => { show(i + 1); reset(); });
  const reset = () => { clearInterval(timer); if (!reduce) timer = setInterval(() => show(i + 1), 7500); }; reset();
}
/* ------------------------------------------------------------------ ürünler: gerçekçi cam + sıvı (ayrı küçük tuval) */
async function productScene() {
  const cv = $('#pcanvas'); if (!cv) return;
  let r2; try { r2 = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); } catch (e) { return; }
  r2.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  r2.toneMapping = THREE.ACESFilmicToneMapping; r2.toneMappingExposure = 1.05;
  const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, .1, 60); cam.position.set(0, .35, 8);
  /* yansıma ortamı: stüdyo yumuşak kutuları (prosedürel; harici HDR yok) */
  const pm = new THREE.PMREMGenerator(r2), envS = new THREE.Scene();
  envS.add(new THREE.Mesh(new THREE.BoxGeometry(30, 30, 30), new THREE.MeshBasicMaterial({ color: 0x1a150e, side: THREE.BackSide })));
  const panel = (w, h, pos, col, k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(...pos); m.lookAt(0, 0, 0); envS.add(m); };
  panel(12, 4, [0, 10, 5], 0xfff0d2, 9); panel(4, 14, [-10, 1, 3], 0xffdca0, 6); panel(3, 12, [10, 0, 4], 0xffffff, 5); panel(14, 2, [0, -8, 4], 0xc9a45a, 3); panel(8, 8, [0, 2, -12], 0xe8c27a, 2.5);
  sc.environment = pm.fromScene(envS, .035).texture;
  /* arka plan: kırılmanın görüneceği sıcak ışıklı dikey şeritler */
  const bc = document.createElement('canvas'); bc.width = 1024; bc.height = 640; const bx = bc.getContext('2d');
  const gr = bx.createRadialGradient(512, 300, 40, 512, 320, 560); gr.addColorStop(0, '#6a5230'); gr.addColorStop(.55, '#2b2113'); gr.addColorStop(1, '#0f0d09');
  bx.fillStyle = gr; bx.fillRect(0, 0, 1024, 640);
  for (let i = 0; i < 9; i++) { const x = 90 + i * 105; const lg = bx.createLinearGradient(x, 0, x + 26, 0); lg.addColorStop(0, 'rgba(244,226,180,0)'); lg.addColorStop(.5, 'rgba(244,226,180,.34)'); lg.addColorStop(1, 'rgba(244,226,180,0)'); bx.fillStyle = lg; bx.fillRect(x, 0, 26, 640); }
  const btex = new THREE.CanvasTexture(bc); btex.colorSpace = THREE.SRGBColorSpace;
  const back = new THREE.Mesh(new THREE.PlaneGeometry(16, 10), new THREE.MeshBasicMaterial({ map: btex })); back.position.z = -4.2; sc.add(back);

  const glass = () => new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: .03, metalness: 0, transmission: 1, thickness: 1.2, ior: 1.52, attenuationColor: new THREE.Color('#f3dcae'), attenuationDistance: 3.2, envMapIntensity: 1.5, clearcoat: 1, clearcoatRoughness: .02, specularIntensity: 1 });
  const frosted = () => Object.assign(glass(), { roughness: .32, thickness: 1.6 });
  const liquid = (c) => new THREE.MeshPhysicalMaterial({ color: new THREE.Color(c), roughness: .08, transmission: .82, thickness: 1.8, ior: 1.36, attenuationColor: new THREE.Color(c), attenuationDistance: .9, envMapIntensity: 1.2, clearcoat: .6 });
  const goldM = () => new THREE.MeshStandardMaterial({ color: 0xc9a45a, metalness: 1, roughness: .2, envMapIntensity: 1.5 });
  const darkM = () => new THREE.MeshStandardMaterial({ color: 0x14100b, metalness: .2, roughness: .35, envMapIntensity: 1 });
  const creamM = () => new THREE.MeshStandardMaterial({ color: 0xf1e4cc, metalness: 0, roughness: .42, envMapIntensity: .8 });
  const lathe = (pts, mat) => new THREE.Mesh(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), 96), mat);
  const scalePts = (pts, sx, sy, dy = 0) => pts.map(p => [p[0] * sx, p[1] * sy + dy]);
  const photoOf = n => new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = `assets/img/urun/urun-${n}.webp`; });
  async function label(name, n) {
    const ph = await photoOf(n);
    if (ph) { const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const x = c.getContext('2d'); x.fillStyle = '#f2e9d8'; x.fillRect(0, 0, 1024, 512); const k = Math.max(1024 / ph.width, 512 / ph.height); x.drawImage(ph, (1024 - ph.width * k) / 2, (512 - ph.height * k) / 2, ph.width * k, ph.height * k); const t = new THREE.CanvasTexture(c); t.anisotropy = 8; t.colorSpace = THREE.SRGBColorSpace; return t; }
    await document.fonts.load('600 54px "Cormorant Garamond"').catch(() => {});
    const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const x = c.getContext('2d');
    x.fillStyle = '#f2e9d8'; x.fillRect(0, 0, 1024, 512); x.strokeStyle = '#9a8052'; x.lineWidth = 4; x.strokeRect(20, 20, 984, 472);
    x.fillStyle = '#7a5f2c'; x.textAlign = 'center'; x.font = '600 76px "Cormorant Garamond",Georgia,serif'; x.fillText('BUSE ERCEL', 512, 170);
    x.font = '400 34px Jost,sans-serif'; x.fillStyle = '#9a8052'; x.fillText('beauty & wellness', 512, 222);
    x.beginPath(); x.moveTo(380, 262); x.lineTo(644, 262); x.stroke();
    x.fillStyle = '#171717'; x.font = 'italic 500 62px "Cormorant Garamond",Georgia,serif'; x.fillText(name, 512, 350);
    x.fillStyle = '#9a8052'; x.font = '400 22px Jost,sans-serif'; x.fillText('KONSEPT · ÜRÜN FOTOĞRAFI GELİNCE DEĞİŞİR', 512, 430);
    const tex = new THREE.CanvasTexture(c); tex.anisotropy = 8; tex.colorSpace = THREE.SRGBColorSpace; return tex;
  }
  const mkLabel = (tex, r, h, arc = 2.3) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 64, 1, true, Math.PI - arc / 2, arc), new THREE.MeshStandardMaterial({ map: tex, roughness: .55, metalness: 0, envMapIntensity: .6, side: THREE.FrontSide })); return m; };
  const disc = (y, r = 1.7) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.04, .08, 80), goldM()); m.position.y = y - .04; return m; };
  const prods = [];
  /* 0 · serum şişesi (damlalıklı) */
  { const g = new THREE.Group();
    const body = [[0, -1.2], [.62, -1.2], [.7, -1.1], [.72, -.9], [.72, .45], [.66, .75], [.3, .95], [.24, 1.0], [.24, 1.1], [0, 1.1]];
    g.add(lathe(body, glass()));
    g.add(lathe(scalePts(body.slice(0, 5).concat([[.7, .02], [0, .02]]), .91, .98, -.02), liquid('#e3a640')));
    g.add(lathe([[0, 1.05], [.31, 1.05], [.31, 1.5], [.0, 1.5]], goldM()));
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(.22, 40, 28), darkM()); bulb.position.y = 1.74; bulb.scale.y = 1.45; g.add(bulb);
    const l = mkLabel(await label('Işıltı Serum', 1), .735, .95); l.position.y = -.35; g.add(l);
    g.add(disc(-1.2)); g.userData.y = -.05; prods.push(g); }
  /* 1 · krem kavanozu (buzlu cam + altın kapak) */
  { const g = new THREE.Group();
    const jar = [[0, -.7], [1.05, -.7], [1.15, -.6], [1.15, .15], [1.05, .22], [0, .22]];
    g.add(lathe(jar, frosted()));
    g.add(lathe([[0, -.62], [1.0, -.62], [1.08, -.52], [1.08, .02], [0, .02]], creamM()));
    g.add(lathe([[0, .2], [1.12, .2], [1.17, .3], [1.17, .74], [1.05, .84], [0, .84]], goldM()));
    const l = mkLabel(await label('İpek Nem Kremi', 2), 1.165, .55, 2.5); l.position.y = .52; g.add(l);
    g.add(disc(-.7)); g.userData.y = -.1; prods.push(g); }
  /* 2 · saç yağı (amber sıvı + altın pompa) */
  { const g = new THREE.Group();
    const body = [[0, -1.35], [.5, -1.35], [.58, -1.25], [.6, -1.1], [.6, .65], [.5, .98], [.22, 1.18], [.22, 1.4], [0, 1.4]];
    g.add(lathe(body, glass()));
    g.add(lathe(scalePts(body.slice(0, 5).concat([[.58, .5], [0, .5]]), .92, .98, -.02), liquid('#c9741f')));
    g.add(lathe([[0, 1.35], [.3, 1.35], [.3, 1.9], [.2, 2.02], [0, 2.02]], goldM()));
    const pump = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, .5, 24), goldM()); pump.position.set(.14, 2.25, 0); g.add(pump);
    const l = mkLabel(await label('Altın Saç Yağı', 3), .605, .95, 2.3); l.position.y = -.3; g.add(l);
    g.add(disc(-1.35)); g.userData.y = -.4; prods.push(g); }
  prods.forEach(g => { g.visible = false; sc.add(g); });
  prods[0].visible = true;
  // altın toz
  const dn = 140, dgeo = new THREE.BufferGeometry(), dpp = new Float32Array(dn * 3); for (let i = 0; i < dn; i++) { dpp[i * 3] = (Math.random() - .5) * 8; dpp[i * 3 + 1] = (Math.random() - .5) * 5; dpp[i * 3 + 2] = (Math.random() - .5) * 3 - 1; }
  dgeo.setAttribute('position', new THREE.BufferAttribute(dpp, 3));
  const dpts = new THREE.Points(dgeo, new THREE.PointsMaterial({ color: 0xe8c27a, size: .035, transparent: true, opacity: .6, depthWrite: false })); sc.add(dpts);

  let cur = 0, rotY = .5, rotV = .004, drag = false, lx = 0, vis = false, spin = 0;
  const rows = $$('.prow');
  const sel = i => { if (i === cur) return; spin = 6.28; rows[cur].classList.remove('active'); cur = i; rows[i].classList.add('active'); prods.forEach((g, k) => g.visible = k === i); };
  rows.forEach((c, i) => c.addEventListener('click', () => sel(i)));
  cv.addEventListener('pointerdown', e => { drag = true; lx = e.clientX; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e => { if (drag) { rotV = (e.clientX - lx) * .01; rotY += rotV; lx = e.clientX; } });
  cv.addEventListener('pointerup', () => { drag = false; });
  function rs() { const w = cv.clientWidth, h = cv.clientHeight; r2.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
  addEventListener('resize', rs); rs();
  new IntersectionObserver(es => es.forEach(e => vis = e.isIntersecting)).observe(cv);
  let t = 0;
  const draw = () => {
    const g = prods[cur]; g.rotation.y = rotY + spin; g.position.y = g.userData.y + (reduce ? 0 : Math.sin(t) * .05);
    dpts.rotation.y = t * .05; r2.render(sc, cam);
  };
  (function loop() {
    requestAnimationFrame(loop); if (!vis) return; t += .016;
    if (!drag) { rotV = lerp(rotV, reduce ? 0 : .006, .04); rotY += rotV; }
    spin = lerp(spin, 0, .06);
    draw();
  })();
}

/* ------------------------------------------------------------------ başlat */
addEventListener('pointermove', e => { mouse.x = e.clientX / innerWidth * 2 - 1; mouse.y = -(e.clientY / innerHeight * 2 - 1); mouse.moved = performance.now(); }, { passive: true });
addEventListener('touchmove', e => { const t = e.touches[0]; if (t) { mouse.x = t.clientX / innerWidth * 2 - 1; mouse.y = -(t.clientY / innerHeight * 2 - 1); mouse.moved = performance.now(); } }, { passive: true });
addEventListener('resize', () => { resize(); buildAnchors(); });
addEventListener('load', () => setTimeout(buildAnchors, 50));

(async function boot() {
  buildDots(); setupReveal(); setupCursor(); setupMagnetic(); setupSmooth(); setupReviews(); setupV3({ reduce, isMobile, goTo: y => goTo(y) });
  await document.fonts.ready.catch(() => {});
  await init();
  buildAnchors();
  if (!reduce) requestAnimationFrame(frame); else { frame(performance.now()); addEventListener('scroll', () => requestAnimationFrame(frame), { passive: true }); }
  productScene().catch(e => console.warn('ürün sahnesi', e));
  setTimeout(() => { loader.classList.add('done'); document.documentElement.classList.add('ready'); document.body.classList.add('ready'); }, 500);
})();
