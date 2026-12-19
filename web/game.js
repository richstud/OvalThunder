(() => {
'use strict';
const T = THREE;
const isTouch = ('ontouchstart' in window) || navigator.maxTouchPoints > 0;
const $ = id => document.getElementById(id);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const PI = Math.PI, TAU = PI * 2;
const wrapA = a => { while (a > PI) a -= TAU; while (a < -PI) a += TAU; return a; };
const fmtTime = t => { if (!isFinite(t) || t <= 0) return '--:--.--'; const m = Math.floor(t / 60), s = t - m * 60; return m + ':' + (s < 10 ? '0' : '') + s.toFixed(2); };
const fmtCash = n => '$' + Math.round(n).toLocaleString('en-US');
const rnd = (a, b) => a + Math.random() * (b - a);

/* ================= DATA ================= */
const CARS = [
  { id: 'thunder', name: 'Thunder V8', cls: 'Stock Car', price: 0, top: 78, acc: 15, grip: 1.0, color: '#d0121b', color2: '#ffffff', num: 24, shape: 'stock', rim: 0xc0c4cc },
  { id: 'rogue', name: 'Rogue 440', cls: 'Muscle Car', price: 4000, top: 79.5, acc: 16.5, grip: 0.98, color: '#ffd400', color2: '#121212', num: 33, shape: 'muscle', rim: 0xc0c4cc },
  { id: 'blaze', name: 'Blaze SS', cls: 'Stock Car', price: 8000, top: 81, acc: 16, grip: 1.05, color: '#ff7a00', color2: '#121212', num: 8, shape: 'stock', rim: 0x222222 },
  { id: 'rhino', name: 'Rhino 4x4', cls: 'Off-Roader', price: 12000, top: 82, acc: 19, grip: 1.02, color: '#4b5a32', color2: '#121212', num: 4, shape: 'rhino', rim: 0x1a1a1a },
  { id: 'viper', name: 'Viper GT-R', cls: 'Grand Tourer', price: 18000, top: 84, acc: 17, grip: 1.1, color: '#11a84a', color2: '#ffe600', num: 51, shape: 'gt', rim: 0xd9d9d9 },
  { id: 'storm', name: 'Storm RS', cls: 'Stock Car', price: 25000, top: 85, acc: 18, grip: 1.12, color: '#00b3c7', color2: '#ffffff', num: 17, shape: 'stock', rim: 0x1a1a1a },
  { id: 'phantom', name: 'Phantom X', cls: 'Grand Tourer', price: 32000, top: 86, acc: 18.5, grip: 1.13, color: '#16161b', color2: '#d4a73f', num: 7, shape: 'gt', rim: 0xd4a73f },
  { id: 'kaiju', name: 'Kaiju Turbo', cls: 'Muscle Car', price: 40000, top: 87, acc: 19.5, grip: 1.14, color: '#6a1bd6', color2: '#ffd400', num: 77, shape: 'muscle', rim: 0xffd400 },
  { id: 'titan', name: 'Titan Super', cls: 'Super Stock', price: 50000, top: 88.5, acc: 19.5, grip: 1.18, color: '#1546d6', color2: '#ff2d55', num: 99, shape: 'stock', rim: 0xeeeeee },
  { id: 'kestrel', name: 'Kestrel S', cls: 'Luxury Sport Sedan', price: 58000, top: 89, acc: 20.5, grip: 1.2, color: '#0f2f6b', color2: '#e8e8f0', num: 3, shape: 'sedan', rim: 0x9aa0a8 },
  { id: 'apex', name: 'Apex LMP', cls: 'Prototype', price: 65000, top: 90, acc: 21, grip: 1.23, color: '#ff2d87', color2: '#16161b', num: 6, shape: 'proto', rim: 0x1a1a1a },
  { id: 'nova', name: 'Nova Hyper EV', cls: 'Hypercar', price: 80000, top: 92, acc: 22, grip: 1.25, color: '#e8e8f0', color2: '#00d5ff', num: 1, shape: 'hyper', rim: 0x1a1a1a },
];
const PAINTS = ['#d0121b', '#ff7a00', '#ffd400', '#11a84a', '#00b3c7', '#1546d6', '#6a1bd6', '#ff2d87', '#e8e8f0', '#16161b', '#d4a73f', '#7a7f87'];
const TRACKS = [
  { id: 'sunset', name: 'Sunset Bowl', type: 'Oval', straight: 360, radius: 160, bulge: 0, bank: 24, theme: 'sunset', mult: 1 },
  { id: 'midnight', name: 'Midnight Ring', type: 'Short track • Night', straight: 170, radius: 95, bulge: 0, bank: 28, theme: 'night', mult: 1.1 },
  { id: 'dune', name: 'Dune Superspeedway', type: 'Tri-oval', straight: 520, radius: 230, bulge: 60, bank: 31, theme: 'day', mult: 1.3 },
  { id: 'monsoon', name: 'Monsoon Speedway', type: 'Oval • Rain', straight: 280, radius: 130, bulge: 0, bank: 20, theme: 'rain', mult: 1.2 },
];
const CAREER = [
  { n: 'Rookie Sprint', t: 0, l: 3, d: 0, b: 2000 }, { n: 'Under the Lights', t: 1, l: 3, d: 0, b: 2500 }, { n: 'Monsoon Debut', t: 3, l: 3, d: 0, b: 3000 },
  { n: 'Desert Draft', t: 2, l: 3, d: 1, b: 3500 }, { n: 'Sunset Duel', t: 0, l: 3, d: 1, b: 4000, duel: 1 }, { n: 'Short Track Brawl', t: 1, l: 5, d: 1, b: 5000 },
  { n: 'Rain Masters', t: 3, l: 5, d: 1, b: 6000 }, { n: 'Superspeedway 500', t: 2, l: 5, d: 1, b: 7000 }, { n: 'Midnight Duel', t: 1, l: 3, d: 2, b: 8000, duel: 1 },
  { n: 'Golden Hour Classic', t: 0, l: 8, d: 2, b: 10000 }, { n: 'Storm Endurance', t: 3, l: 8, d: 2, b: 12000 }, { n: 'Thunder Finale', t: 2, l: 8, d: 2, b: 20000 },
];
const DRIVERS = ['R. Kapoor', 'J. Miller', 'A. Singh', 'T. Brooks', 'M. Rossi', 'K. Tanaka', 'D. Evans', 'S. Iyer', 'L. Carter', 'V. Mehta', 'C. Novak', 'B. Hayes', 'N. Rao', 'P. Silva'];
const PRIZES = [6000, 4500, 3500, 2800, 2200, 1800, 1400, 1000];
const POINTS = [25, 20, 16, 13, 11, 10, 9, 8];
const THEMES = {
  sunset: { skyTop: 0x1d2b64, skyBot: 0xff9a5c, fog: 0xe0906a, fogNear: 260, fogFar: 1800, sun: 0xffc890, sunI: 2.6, hemiSky: 0xffd6b0, hemiGround: 0x4a3a2a, hemiI: 0.95, sunDir: [-0.55, 0.3, -0.75], ground: '#557d30', ground2: '#46692a', hill: 0x3b3350, tree: 0x24401c, night: false, exp: 1.0, sunSize: 320, sunCol: '#ffcf8a' },
  night: { skyTop: 0x01020a, skyBot: 0x0e1a3c, fog: 0x0a1228, fogNear: 220, fogFar: 1300, sun: 0xdde8ff, sunI: 2.2, hemiSky: 0x9fb4ff, hemiGround: 0x262b36, hemiI: 1.0, sunDir: [0.25, 1, 0.15], ground: '#2f5323', ground2: '#28471e', hill: 0x0b1122, tree: 0x0f1e10, night: true, exp: 1.15, sunSize: 110, sunCol: '#e8eeff' },
  rain: { skyTop: 0x3a4250, skyBot: 0x8d97a3, fog: 0x7f8996, fogNear: 110, fogFar: 950, sun: 0xdde4ee, sunI: 1.3, hemiSky: 0xc6d0dc, hemiGround: 0x3e4638, hemiI: 1.35, sunDir: [0.2, 1, 0.3], ground: '#3f6a2c', ground2: '#355c25', hill: 0x55606c, tree: 0x1f3a1a, night: false, exp: 1.05, sunSize: 0, sunCol: '#ffffff', rain: true, grip: 0.9 },
  day: { skyTop: 0x2a6fd6, skyBot: 0xcfe6ff, fog: 0xd9e7f2, fogNear: 450, fogFar: 2600, sun: 0xfff4e0, sunI: 3.0, hemiSky: 0xc4ddff, hemiGround: 0x8a6a40, hemiI: 1.0, sunDir: [0.5, 0.75, 0.35], ground: '#c9a66b', ground2: '#b8955c', hill: 0xb38c5a, tree: 0x8a6440, night: false, exp: 1.0, sunSize: 200, sunCol: '#fffbe8' },
};
const W = 16, A = 5, HW = W / 2;
const dMax = HW - 1.0, dMin = -HW - A + 1.1;
const surfY = (b, d) => d > -HW ? (d + HW) * Math.tan(b) : 0;

/* ================= SAVE ================= */
const SAVE_KEY = 'ovalthunder_v1';
let save = {
  cash: 3000, career: {}, daily: { last: '', streak: 0 }, owned: ['thunder'], sel: 'thunder', paint: {}, stripe: {}, num: {}, up: {}, best: {}, wins: 0, races: 0,
  settings: { steer: 'buttons', invertTilt: 0, autoGas: isTouch ? 1 : 0, assist: 1, diff: 1, quality: isTouch ? 0 : 1, sound: 1 }
};
try { const s = JSON.parse(localStorage.getItem(SAVE_KEY)); if (s) { const st = Object.assign({}, save.settings, s.settings || {}); save = Object.assign(save, s); save.settings = st; } } catch (e) { }
const persist = () => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) { } };
const carById = id => CARS.find(c => c.id === id) || CARS[0];
const upg = id => save.up[id] || (save.up[id] = { e: 0, t: 0, n: 0 });
function statsFor(spec, u) { u = u || { e: 0, t: 0, n: 0 }; return { top: spec.top + u.e * 2.2, acc: spec.acc * (1 + u.e * 0.06), grip: spec.grip + u.t * 0.06, ncap: 1 + u.n * 0.35 }; }
const looks = id => { const s = carById(id); return { paint: save.paint[id] || s.color, stripe: save.stripe[id] || s.color2, num: save.num[id] != null ? save.num[id] : s.num }; };

/* ================= RENDERER ================= */
const canvas = $('c');
const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.outputColorSpace = T.SRGBColorSpace;
renderer.toneMapping = T.ACESFilmicToneMapping;
renderer.shadowMap.type = T.PCFSoftShadowMap;
function applyQuality() {
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, save.settings.quality ? 1.75 : 1.15));
  renderer.shadowMap.enabled = !!save.settings.quality;
  renderer.setSize(innerWidth, innerHeight, false);
}
applyQuality();
const maxAniso = renderer.capabilities.getMaxAnisotropy();

function canvasTex(w, h, draw, opts = {}) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const g = cv.getContext('2d'); draw(g, w, h);
  const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = maxAniso;
  if (opts.repeat) { t.wrapS = t.wrapT = T.RepeatWrapping; }
  if (opts.wrapT) t.wrapT = T.RepeatWrapping;
  if (opts.wrapS) t.wrapS = T.RepeatWrapping;
  return t;
}
const glowTex = canvasTex(128, 128, (g, w, h) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.3, 'rgba(255,255,255,.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const blobTex = canvasTex(128, 256, (g, w, h) => { const gr = g.createRadialGradient(64, 128, 10, 64, 128, 120); gr.addColorStop(0, 'rgba(0,0,0,.75)'); gr.addColorStop(0.6, 'rgba(0,0,0,.35)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const beamTex = canvasTex(128, 256, (g, w, h) => { const gr = g.createRadialGradient(64, 250, 5, 64, 200, 200); gr.addColorStop(0, 'rgba(255,240,200,.55)'); gr.addColorStop(1, 'rgba(255,240,200,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });

/* environment map for shiny paint */
const envTex = (() => {
  const s = new T.Scene();
  const geo = new T.SphereGeometry(50, 32, 16); const cols = []; const p = geo.attributes.position;
  const c0 = new T.Color(0x1a1c22), c1 = new T.Color(0xcfd9ef), c = new T.Color();
  for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 50; c.lerpColors(c0, c1, clamp(y * 0.7 + 0.45, 0, 1)); cols.push(c.r, c.g, c.b); }
  geo.setAttribute('color', new T.Float32BufferAttribute(cols, 3));
  s.add(new T.Mesh(geo, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide })));
  const pm = new T.MeshBasicMaterial({ color: new T.Color(3, 3, 3), side: T.DoubleSide });
  const add = (w, h, x, y, z, rx, ry) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), pm); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); s.add(m); };
  add(40, 8, 0, 35, 0, PI / 2, 0); add(30, 6, 35, 12, 0, 0, -PI / 2); add(20, 5, -35, 10, 10, 0, PI / 2); add(25, 4, 0, 8, -36, 0, 0);
  const pmrem = new T.PMREMGenerator(renderer); const tex = pmrem.fromScene(s, 0.02).texture; pmrem.dispose(); return tex;
})();

function disposeObj(o) {
  o.traverse(m => {
    if (m.geometry) m.geometry.dispose();
    if (m.material) (Array.isArray(m.material) ? m.material : [m.material]).forEach(mt => { for (const k in mt) { const v = mt[k]; if (v && v.isTexture && v !== envTex && v !== glowTex && v !== blobTex && v !== beamTex) v.dispose(); } mt.dispose(); });
  });
}

/* ================= CAR MODEL ================= */
function bodyShape(type) {
  const s = new T.Shape();
  if (type === 'stock') {
    s.moveTo(-2.42, 0.28); s.lineTo(2.32, 0.28); s.quadraticCurveTo(2.56, 0.3, 2.55, 0.5); s.quadraticCurveTo(2.52, 0.66, 2.18, 0.7);
    s.lineTo(0.95, 0.84); s.lineTo(-1.95, 0.88); s.lineTo(-2.46, 0.92); s.lineTo(-2.5, 0.5); s.quadraticCurveTo(-2.5, 0.28, -2.42, 0.28);
  } else if (type === 'gt') {
    s.moveTo(-2.4, 0.25); s.lineTo(2.3, 0.25); s.quadraticCurveTo(2.64, 0.27, 2.6, 0.42); s.quadraticCurveTo(2.55, 0.58, 2.0, 0.62);
    s.lineTo(0.75, 0.77); s.lineTo(-1.9, 0.82); s.lineTo(-2.45, 0.86); s.lineTo(-2.5, 0.45); s.quadraticCurveTo(-2.5, 0.25, -2.4, 0.25);
  } else if (type === 'muscle') {
    s.moveTo(-2.45, 0.3); s.lineTo(2.4, 0.3); s.quadraticCurveTo(2.6, 0.32, 2.58, 0.55); s.lineTo(2.52, 0.8); s.lineTo(0.7, 0.86);
    s.lineTo(-1.7, 0.9); s.lineTo(-2.5, 0.92); s.lineTo(-2.53, 0.5); s.quadraticCurveTo(-2.53, 0.3, -2.45, 0.3);
  } else if (type === 'sedan') {
    s.moveTo(-2.45, 0.28); s.lineTo(2.35, 0.28); s.quadraticCurveTo(2.62, 0.3, 2.6, 0.48); s.quadraticCurveTo(2.56, 0.64, 2.2, 0.68); s.lineTo(0.95, 0.8);
    s.lineTo(-1.85, 0.86); s.quadraticCurveTo(-2.45, 0.86, -2.5, 0.74); s.lineTo(-2.52, 0.45); s.quadraticCurveTo(-2.52, 0.28, -2.45, 0.28);
  } else if (type === 'rhino') {
    s.moveTo(-2.2, 0.6); s.lineTo(2.18, 0.6); s.lineTo(2.28, 0.76); s.lineTo(2.26, 1.24); s.lineTo(0.9, 1.3); s.lineTo(-2.2, 1.32); s.lineTo(-2.25, 0.76); s.lineTo(-2.2, 0.6);
  } else if (type === 'proto') {
    s.moveTo(-2.45, 0.2); s.lineTo(2.4, 0.2); s.quadraticCurveTo(2.78, 0.21, 2.72, 0.3); s.quadraticCurveTo(2.5, 0.5, 1.6, 0.6); s.lineTo(0.9, 0.62);
    s.lineTo(-1.2, 0.76); s.lineTo(-2.45, 0.73); s.lineTo(-2.5, 0.35); s.quadraticCurveTo(-2.5, 0.2, -2.45, 0.2);
  } else {
    s.moveTo(-2.4, 0.22); s.lineTo(2.35, 0.22); s.quadraticCurveTo(2.7, 0.23, 2.66, 0.34); s.quadraticCurveTo(2.58, 0.48, 2.0, 0.53);
    s.lineTo(0.6, 0.66); s.lineTo(-1.85, 0.75); s.lineTo(-2.45, 0.8); s.lineTo(-2.5, 0.4); s.quadraticCurveTo(-2.5, 0.22, -2.4, 0.22);
  }
  return s;
}
const CABIN = {
  stock: { pts: [[0.95, 0.83], [0.15, 1.28], [-0.95, 1.3], [-1.95, 0.87]], w: 1.58, roof: [-0.95, 0.15, 1.3] },
  gt: { pts: [[0.75, 0.76], [-0.1, 1.12], [-0.9, 1.13], [-1.9, 0.81]], w: 1.56, roof: [-0.9, -0.1, 1.13] },
  hyper: { pts: [[0.6, 0.65], [-0.2, 1.0], [-0.9, 1.0], [-1.8, 0.74]], w: 1.5, roof: [-0.9, -0.2, 1.0] },
  muscle: { pts: [[0.7, 0.85], [-0.05, 1.3], [-1.05, 1.31], [-1.7, 0.89]], w: 1.6, roof: [-1.05, -0.05, 1.31] },
  sedan: { pts: [[0.95, 0.79], [0.2, 1.22], [-1.0, 1.24], [-1.9, 0.85]], w: 1.56, roof: [-1.0, 0.2, 1.24] },
  rhino: { pts: [[0.9, 1.28], [0.62, 1.95], [-2.0, 1.95], [-2.15, 1.3]], w: 1.72, roof: [-2.0, 0.62, 1.96] },
  proto: { pts: [[0.9, 0.6], [0.2, 1.0], [-0.6, 1.02], [-1.4, 0.75]], w: 1.2, roof: [-0.6, 0.2, 1.02] },
};
const BODYW = { stock: 1.95, gt: 2.0, hyper: 2.05, muscle: 2.0, proto: 2.0, sedan: 1.98, rhino: 2.0 };
const WHEEL = { rhino: { r: 0.52, w: 0.42, z: 1.45 }, sedan: { r: 0.37, w: 0.3, z: 1.55 } };
const TAILZ = { rhino: -2.28 };
const TWIN = t => t === 'hyper' || t === 'proto';
function extrudeProfile(shape, width, bevel) {
  const bt = bevel ? 0.07 : 0;
  const g = new T.ExtrudeGeometry(shape, { depth: width - 2 * bt, bevelEnabled: !!bevel, bevelThickness: bt, bevelSize: bevel ? 0.05 : 0, bevelSegments: 3, curveSegments: 10 });
  g.translate(0, 0, -(width - 2 * bt) / 2); g.rotateY(-PI / 2); return g;
}
function numberTex(num, paintHex, square) {
  return canvasTex(square ? 256 : 256, square ? 256 : 128, (g, w, h) => {
    g.fillStyle = '#fff'; const r = 18; g.beginPath(); g.roundRect ? g.roundRect(4, 4, w - 8, h - 8, r) : g.rect(4, 4, w - 8, h - 8); g.fill();
    g.fillStyle = '#111'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = `italic 900 ${square ? 170 : 92}px Arial Black, Arial, sans-serif`;
    g.lineWidth = 8; g.strokeStyle = paintHex; g.strokeText(String(num), w / 2, square ? h / 2 + 6 : h / 2 - 8); g.fillText(String(num), w / 2, square ? h / 2 + 6 : h / 2 - 8);
    if (!square) { g.font = 'bold 20px Arial'; g.fillStyle = '#b8862b'; g.fillText('GrowWWW', w / 2, h - 18); }
  });
}
function liveryTex(paint, stripe, style) {
  const CW = 1024, CH = 256;
  const px = x => (x / 5.4 + 0.5) * CW, py = y => (1 - (y - 0.2) / 1.2) * CH;
  const t = canvasTex(CW, CH, g => {
    g.fillStyle = paint; g.fillRect(0, 0, CW, CH);
    g.fillStyle = stripe;
    g.beginPath(); g.moveTo(px(2.7), py(0.3)); g.lineTo(px(1.3), py(0.3)); g.lineTo(px(-2.7), py(style === 1 ? 0.55 : 0.64)); g.lineTo(px(-2.7), py(style === 1 ? 0.95 : 0.82)); g.lineTo(px(-0.6), py(0.62)); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 6; g.beginPath(); g.moveTo(px(2.6), py(0.62)); g.lineTo(px(-2.7), py(style === 1 ? 1.0 : 0.88)); g.stroke();
    g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(0, py(0.36), CW, CH - py(0.36));
    // panel lines
    g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 2; [0.95, -0.85].forEach(x => { g.beginPath(); g.moveTo(px(x), py(0.36)); g.lineTo(px(x), py(0.86)); g.stroke(); });
  });
  t.repeat.set(1 / 5.4, 1 / 1.2); t.offset.set(0.5, -0.2 / 1.2); return t;
}
function makeCar(carId, look, opts = {}) {
  const spec = carById(carId); const type = spec.shape; const bw = BODYW[type];
  const grp = new T.Group(); grp.rotation.order = 'YXZ';
  const paintMat = new T.MeshPhysicalMaterial({ color: look.paint, metalness: 0.45, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.2 });
  const livMat = new T.MeshPhysicalMaterial({ map: liveryTex(look.paint, look.stripe, CARS.indexOf(spec) % 2), metalness: 0.4, roughness: 0.34, clearcoat: 1, clearcoatRoughness: 0.08 });
  const stripeMat = new T.MeshPhysicalMaterial({ color: look.stripe, metalness: 0.4, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.08 });
  const black = new T.MeshStandardMaterial({ color: 0x0d0d0f, roughness: 0.6, metalness: 0.3 });
  const glass = new T.MeshPhysicalMaterial({ color: 0x0a0f1c, metalness: 0.3, roughness: 0.04, clearcoat: 1 });
  const shape = bodyShape(type);
  const body = new T.Mesh(extrudeProfile(shape, bw, true), [livMat, paintMat]); body.castShadow = true; grp.add(body);
  const sg = extrudeProfile(shape, TWIN(type) ? 0.36 : 0.5, true); sg.scale(1, 1.012, 1.005);
  const stripeM = new T.Mesh(sg, stripeMat); grp.add(stripeM);
  if (TWIN(type)) { const s2 = stripeM.clone(); s2.position.x = 0.55; const s3 = stripeM.clone(); s3.position.x = -0.55; s2.scale.set(0.5, 1, 1); s3.scale.set(0.5, 1, 1); grp.remove(stripeM); grp.add(s2, s3); }
  const cab = CABIN[type]; const cs = new T.Shape(); cs.moveTo(...cab.pts[0]); for (let i = 1; i < cab.pts.length; i++) cs.lineTo(...cab.pts[i]); cs.closePath();
  const cabin = new T.Mesh(extrudeProfile(cs, cab.w, false), glass); grp.add(cabin);
  const [r0, r1, ry] = cab.roof; const roof = new T.Mesh(new T.BoxGeometry(cab.w + 0.04, 0.05, r1 - r0 + 0.06), paintMat); roof.position.set(0, ry + 0.01, (r0 + r1) / 2); roof.castShadow = true; grp.add(roof);
  const rn = new T.Mesh(new T.PlaneGeometry(0.9, 0.9), new T.MeshStandardMaterial({ map: numberTex(look.num, look.paint, true), roughness: 0.5, polygonOffset: true, polygonOffsetFactor: -2 }));
  rn.rotation.set(-PI / 2, 0, PI / 2); rn.position.set(0, ry + 0.04, (r0 + r1) / 2); if (!TWIN(type)) grp.add(rn);
  const dMat = new T.MeshStandardMaterial({ map: numberTex(look.num, look.paint, false), roughness: 0.45, polygonOffset: true, polygonOffsetFactor: -2 });
  const doorY = { stock: 0.6, muscle: 0.62, gt: 0.52, hyper: 0.46, proto: 0.44, sedan: 0.56, rhino: 0.98 }[type], dh = TWIN(type) ? 0.34 : 0.46;
  [1, -1].forEach(sd => { const d = new T.Mesh(new T.PlaneGeometry(dh * 2, dh), dMat); d.position.set(sd * (bw / 2 + 0.006), doorY, -0.25); d.rotation.y = sd * PI / 2; grp.add(d); });
  // details
  const hlMat = new T.MeshStandardMaterial({ color: 0xfff2c0, emissive: 0xfff0c0, emissiveIntensity: opts.night ? 3 : 0.6 });
  const tlMat = new T.MeshStandardMaterial({ color: 0x550000, emissive: 0xff1010, emissiveIntensity: 1.2 });
  const noseX = { stock: 2.5, muscle: 2.55, gt: 2.5, hyper: 2.6, proto: 2.6, sedan: 2.55, rhino: 2.28 }[type], hly = { stock: 0.6, muscle: 0.66, gt: 0.5, hyper: 0.42, proto: 0.38, sedan: 0.56, rhino: 1.05 }[type];
  const chrome = new T.MeshStandardMaterial({ color: 0xdfe3e8, metalness: 1, roughness: 0.15 });
  const tz = TAILZ[type] || -2.52, custom = type === 'sedan' || type === 'rhino';
  [1, -1].forEach(sd => {
    if (!custom) { const h = new T.Mesh(new T.BoxGeometry(0.42, 0.1, 0.08), hlMat); h.position.set(sd * 0.6, hly, noseX); h.rotation.x = -0.4; grp.add(h); }
    const tl = new T.Mesh(new T.BoxGeometry(0.5, 0.1, 0.05), tlMat); tl.position.set(sd * 0.58, { stock: 0.8, muscle: 0.8, gt: 0.7, hyper: 0.66, proto: 0.62, sedan: 0.74, rhino: 1.12 }[type], tz); grp.add(tl);
    // mirrors
    const mx = cab.pts[0][0] - 0.3, my = cab.pts[0][1] + 0.08; const mir = new T.Mesh(new T.BoxGeometry(0.14, 0.11, 0.2), paintMat); mir.position.set(sd * (bw / 2 + 0.06), my, mx); grp.add(mir);
    // exhaust tips
    if (type !== 'rhino') { const ex = (type === 'sedan') ? [0.52, 0.74] : [0.6]; ex.forEach(x => { const e = new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 0.18, 12, 1, true), chrome); e.rotation.x = PI / 2; e.position.set(sd * x, 0.34, -2.52); grp.add(e); }); }
  });
  const grille = new T.Mesh(new T.BoxGeometry(type === 'rhino' ? 1.3 : 1.0, type === 'rhino' ? 0.36 : 0.14, 0.06), black); grille.position.set(0, type === 'rhino' ? 0.98 : 0.4, noseX + 0.02); grp.add(grille);
  const split = new T.Mesh(new T.BoxGeometry(bw - 0.1, 0.06, 0.35), black); split.position.set(0, type === 'rhino' ? 0.58 : 0.22, noseX - 0.08); grp.add(split);
  const detach = [];
  if (type === 'sedan') {
    const ringM = new T.MeshStandardMaterial({ color: 0xffffff, emissive: 0xcfe6ff, emissiveIntensity: opts.night ? 4 : 1.6 });
    [1, -1].forEach(sd => [0.46, 0.74].forEach(x => { const rg = new T.Mesh(new T.TorusGeometry(0.1, 0.022, 8, 24), ringM); rg.position.set(sd * x, 0.56, 2.5 - (x - 0.46) * 0.25); rg.rotation.y = sd * 0.25; grp.add(rg); const lens = new T.Mesh(new T.CircleGeometry(0.075, 18), hlMat); lens.position.copy(rg.position); lens.rotation.y = rg.rotation.y; grp.add(lens); }));
    [-0.12, 0.12].forEach(x => { const gs = new T.Mesh(new T.BoxGeometry(0.03, 0.12, 0.04), chrome); gs.position.set(x * 3, 0.42, noseX + 0.06); grp.add(gs); });
    const lip = new T.Mesh(new T.BoxGeometry(1.5, 0.05, 0.16), stripeMat); lip.position.set(0, 0.9, -2.38); lip.rotation.x = 0.25; grp.add(lip); detach.push(lip);
    [1, -1].forEach(sd => { const sk = new T.Mesh(new T.BoxGeometry(0.06, 0.1, 2.4), black); sk.position.set(sd * (bw / 2 + 0.02), 0.3, 0); grp.add(sk); });
    const intake = new T.Mesh(new T.BoxGeometry(1.6, 0.12, 0.05), black); intake.position.set(0, 0.3, noseX + 0.02); grp.add(intake);
  } else if (type === 'rhino') {
    [1, -1].forEach(sd => {
      const hl = new T.Mesh(new T.CylinderGeometry(0.16, 0.16, 0.08, 20), hlMat); hl.rotation.x = PI / 2; hl.position.set(sd * 0.72, 1.02, noseX + 0.02); grp.add(hl);
      const bez = new T.Mesh(new T.TorusGeometry(0.17, 0.03, 8, 24), chrome); bez.position.set(sd * 0.72, 1.02, noseX + 0.07); grp.add(bez);
      [1.45, -1.45].forEach(z => { const fl = new T.Mesh(new T.BoxGeometry(0.28, 0.12, 1.3), black); fl.position.set(sd * (bw / 2 + 0.06), 1.12, z); grp.add(fl); });
      const step = new T.Mesh(new T.BoxGeometry(0.22, 0.06, 1.3), black); step.position.set(sd * (bw / 2 + 0.06), 0.62, 0); grp.add(step);
      const rail = new T.Mesh(new T.BoxGeometry(0.05, 0.05, 2.4), black); rail.position.set(sd * 0.72, 2.02, -0.7); grp.add(rail);
    });
    [-0.36, -0.12, 0.12, 0.36].forEach(y => { const bar = new T.Mesh(new T.BoxGeometry(1.2, 0.04, 0.04), chrome); bar.position.set(0, 0.98 + y * 0.4, noseX + 0.07); grp.add(bar); });
    const bull = new T.Group(); const tube = new T.Mesh(new T.BoxGeometry(1.7, 0.08, 0.08), black); tube.position.set(0, 0.78, noseX + 0.25); bull.add(tube);
    [-0.6, 0.6].forEach(x => { const up = new T.Mesh(new T.BoxGeometry(0.08, 0.5, 0.08), black); up.position.set(x, 0.95, noseX + 0.22); bull.add(up); }); grp.add(bull);
    const lb = new T.Group(); const bar = new T.Mesh(new T.BoxGeometry(1.4, 0.12, 0.14), black); bar.position.set(0, 2.06, 0.45); lb.add(bar);
    for (let i = 0; i < 6; i++) { const l = new T.Mesh(new T.BoxGeometry(0.18, 0.08, 0.02), hlMat); l.position.set(-0.55 + i * 0.22, 2.06, 0.53); lb.add(l); } grp.add(lb);
    const sp = new T.Group(); const st = new T.Mesh(new T.CylinderGeometry(0.46, 0.46, 0.32, 22), new T.MeshStandardMaterial({ color: 0x111111, roughness: 0.85 })); st.rotation.x = PI / 2; sp.add(st);
    const cv = new T.Mesh(new T.CircleGeometry(0.34, 22), stripeMat); cv.position.z = -0.17; cv.rotation.y = PI; sp.add(cv); sp.position.set(0, 1.15, tz - 0.2); grp.add(sp);
    detach.push(lb, bull);
  } else if (type === 'stock' || type === 'muscle') {
    const sp = new T.Mesh(new T.BoxGeometry(1.75, 0.26, 0.03), type === 'muscle' ? stripeMat : black); sp.position.set(0, 1.02, -2.44); sp.rotation.x = 0.55; grp.add(sp); detach.push(sp);
    if (type === 'muscle') { const sc = new T.Mesh(new T.BoxGeometry(0.6, 0.14, 0.9), black); sc.position.set(0, 0.88, 1.5); sc.rotation.x = -0.03; grp.add(sc); }
  } else {
    const wy = { gt: 1.15, hyper: 1.28, proto: 1.12 }[type], wz = { gt: -2.15, hyper: -2.05, proto: -2.15 }[type], ww = type === 'gt' ? 1.9 : 2.05;
    const wingG = new T.Group();
    const wing = new T.Mesh(new T.BoxGeometry(ww, 0.04, 0.42), type === 'gt' ? black : stripeMat); wing.position.set(0, wy, wz); wing.rotation.x = 0.12; wing.castShadow = true; wingG.add(wing);
    [1, -1].forEach(sd => { const st = new T.Mesh(new T.BoxGeometry(0.05, wy - 0.7, 0.14), black); st.position.set(sd * 0.55, (wy + 0.7) / 2, wz); wingG.add(st); });
    if (TWIN(type)) [1, -1].forEach(sd => { const ep = new T.Mesh(new T.BoxGeometry(0.04, 0.3, 0.55), black); ep.position.set(sd * ww / 2, wy, wz); wingG.add(ep); });
    grp.add(wingG); detach.push(wingG);
    if (type === 'proto') { const fin = new T.Mesh(new T.BoxGeometry(0.04, 0.36, 1.5), stripeMat); fin.position.set(0, 0.92, -1.5); grp.add(fin); }
  }
  detach.push(split);
  if (TWIN(type)) { const ug = new T.Mesh(new T.BoxGeometry(1.7, 0.02, 3.8), new T.MeshBasicMaterial({ color: look.stripe })); ug.position.y = 0.1; grp.add(ug); }
  // wheels
  const tireM = new T.MeshStandardMaterial({ color: 0x111111, roughness: 0.85 });
  const rimM = new T.MeshStandardMaterial({ color: spec.rim, metalness: 0.9, roughness: 0.25 });
  const WP = WHEEL[type] || { r: 0.36, w: 0.3, z: 1.5 };
  const tireG = new T.CylinderGeometry(WP.r, WP.r, WP.w, 24); tireG.rotateZ(PI / 2);
  const rimG = new T.CylinderGeometry(WP.r * 0.69, WP.r * 0.69, WP.w + 0.01, 18); rimG.rotateZ(PI / 2);
  const spokeG = new T.BoxGeometry(0.02, WP.r * 1.28, 0.07);
  const wheels = [], fronts = [];
  [[1, WP.z], [-1, WP.z], [1, -WP.z], [-1, -WP.z]].forEach(([sx, z]) => {
    const pivot = new T.Group(); pivot.position.set(sx * (bw / 2 - 0.1), WP.r, z);
    const spin = new T.Group(); pivot.add(spin);
    const t = new T.Mesh(tireG, tireM); t.castShadow = true; spin.add(t); spin.add(new T.Mesh(rimG, rimM));
    for (let k = 0; k < 3; k++) { const sp = new T.Mesh(spokeG, black); sp.position.x = sx * (WP.w / 2 + 0.01); sp.rotation.x = k * PI / 3; spin.add(sp); }
    grp.add(pivot); wheels.push(spin); if (z > 0) fronts.push(pivot);
  });
  const blob = new T.Mesh(new T.PlaneGeometry(2.6, 5.6), new T.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false }));
  blob.rotation.x = -PI / 2; blob.position.y = 0.03; grp.add(blob);
  const flameM = new T.MeshBasicMaterial({ color: 0x5ab0ff, transparent: true, opacity: 0.85, blending: T.AdditiveBlending, depthWrite: false });
  const flames = []; [0.45, -0.45].forEach(x => { const f = new T.Mesh(new T.ConeGeometry(0.12, 0.9, 8), flameM); f.rotation.x = -PI / 2; f.position.set(x, type === 'rhino' ? 0.7 : 0.38, tz - 0.43); f.visible = false; grp.add(f); flames.push(f); });
  if (opts.night) { const beam = new T.Mesh(new T.PlaneGeometry(9, 26), new T.MeshBasicMaterial({ map: beamTex, transparent: true, blending: T.AdditiveBlending, depthWrite: false })); beam.rotation.x = -PI / 2; beam.position.set(0, 0.06, 15.5); grp.add(beam); }
  grp.userData = { wheels, fronts, flames, tlMat, detach, wr: WP.r, camY: type === 'rhino' ? 1.85 : 1.33 };
  return grp;
}

/* ================= TRACK ================= */
function boxBlur(a, w) { const n = a.length, h = (w - 1) / 2, o = new Float64Array(n); let s = 0; for (let k = -h; k <= h; k++) s += a[(k + n) % n]; for (let i = 0; i < n; i++) { o[i] = s / w; s += a[(i + h + 1) % n] - a[(i - h + n) % n]; } return o; }
function makeTrack(cfg) {
  const S = cfg.straight, R = cfg.radius, B = cfg.bulge || 0, M = 6000, Lr = 2 * S + 2 * PI * R;
  let X = new Float64Array(M), Z = new Float64Array(M);
  for (let i = 0; i < M; i++) {
    const u = i / M * Lr; let x, z;
    if (u < S) { x = -S / 2 + u; z = -R - B * Math.sin(PI * u / S) ** 2; }
    else if (u < S + PI * R) { const a = -PI / 2 + (u - S) / R; x = S / 2 + R * Math.cos(a); z = R * Math.sin(a); }
    else if (u < 2 * S + PI * R) { x = S / 2 - (u - S - PI * R); z = R; }
    else { const a = PI / 2 + (u - 2 * S - PI * R) / R; x = -S / 2 + R * Math.cos(a); z = R * Math.sin(a); }
    X[i] = x; Z[i] = z;
  }
  let w = Math.round(M * 45 / Lr); if (w % 2 === 0) w++;
  for (let p = 0; p < 3; p++) { X = boxBlur(X, w); Z = boxBlur(Z, w); }
  const cum = new Float64Array(M + 1); for (let i = 0; i < M; i++) cum[i + 1] = cum[i] + Math.hypot(X[(i + 1) % M] - X[i], Z[(i + 1) % M] - Z[i]);
  const L = cum[M], N = Math.round(L / 1.2), ds = L / N;
  let px = new Float64Array(N), pz = new Float64Array(N);
  for (let k = 0, j = 0; k < N; k++) { const t0 = k * ds; while (cum[j + 1] < t0) j++; const t = (t0 - cum[j]) / (cum[j + 1] - cum[j]); px[k] = lerp(X[j], X[(j + 1) % M], t); pz[k] = lerp(Z[j], Z[(j + 1) % M], t); }
  let k0 = 0; for (let k = 1; k < N; k++) if (pz[k] < pz[k0]) k0 = k;
  const rot = a => { const o = new Float64Array(N); for (let k = 0; k < N; k++) o[k] = a[(k + k0) % N]; return o; };
  px = rot(px); pz = rot(pz);
  const heading = () => { const th = new Float64Array(N); for (let k = 0; k < N; k++) { const a = (k - 1 + N) % N, b = (k + 1) % N; th[k] = Math.atan2(px[b] - px[a], pz[b] - pz[a]); } return th; };
  let th = heading(); let turn = 0; for (let k = 0; k < N; k++) turn += wrapA(th[(k + 1) % N] - th[k]);
  if (turn < 0) { const rv = a => { const o = new Float64Array(N); for (let k = 0; k < N; k++) o[k] = a[(N - k) % N]; return o; }; px = rv(px); pz = rv(pz); th = heading(); }
  let kap = new Float64Array(N); for (let k = 0; k < N; k++) kap[k] = wrapA(th[(k + 1) % N] - th[(k - 1 + N) % N]) / (2 * ds);
  kap = boxBlur(kap, 5);
  let kmax = 0; for (let k = 0; k < N; k++) kmax = Math.max(kmax, Math.abs(kap[k]));
  let bank = new Float64Array(N); const bmax = cfg.bank * PI / 180, bmin = 0.06;
  for (let k = 0; k < N; k++) bank[k] = lerp(bmin, bmax, clamp(Math.abs(kap[k]) / kmax, 0, 1) ** 0.9);
  let bw = Math.round(30 / ds); if (bw % 2 === 0) bw++; bank = boxBlur(bank, bw);
  const tr = { N, L, ds, px, pz, th, kap, bank, kmax, cfg };
  tr.frame = (s, o) => {
    s = ((s % L) + L) % L; const f = s / ds; let i = Math.floor(f); const t = f - i; i %= N; const j = (i + 1) % N;
    o.x = px[i] + (px[j] - px[i]) * t; o.z = pz[i] + (pz[j] - pz[i]) * t; o.th = th[i] + wrapA(th[j] - th[i]) * t;
    o.k = kap[i] + (kap[j] - kap[i]) * t; o.b = bank[i] + (bank[j] - bank[i]) * t; o.nx = -Math.cos(o.th); o.nz = Math.sin(o.th); return o;
  };
  return tr;
}
const trackLengthMi = cfg => ((2 * cfg.straight + 2 * PI * cfg.radius + cfg.bulge * 0.6) / 1609).toFixed(2);

function ribbon(tr, prof, mat, opts = {}) {
  const { N, ds } = tr, P = prof.length, i0 = opts.i0 || 0, i1 = opts.i1 != null ? opts.i1 : N;
  const cnt = i1 - i0 + 1, pos = new Float32Array(cnt * P * 3), uv = new Float32Array(cnt * P * 2), idx = [];
  for (let r = 0; r < cnt; r++) {
    const i = (i0 + r) % N, th = tr.th[i], nx = -Math.cos(th), nz = Math.sin(th), b = tr.bank[i];
    for (let c = 0; c < P; c++) {
      const p = prof[c], d = typeof p.d === 'function' ? p.d(b, i) : p.d, y = p.y(b, i), o = (r * P + c);
      pos[o * 3] = tr.px[i] + nx * d; pos[o * 3 + 1] = y; pos[o * 3 + 2] = tr.pz[i] + nz * d;
      const along = (opts.flipU ? -1 : 1) * (i0 + r) * ds / (opts.vs || 10);
      if (opts.alongU) { uv[o * 2] = along; uv[o * 2 + 1] = p.u; } else { uv[o * 2] = p.u; uv[o * 2 + 1] = along; }
    }
  }
  for (let r = 0; r < cnt - 1; r++) for (let c = 0; c < P - 1; c++) { const a = r * P + c, b = a + 1, c2 = a + P, d2 = c2 + 1; idx.push(a, b, c2, b, d2, c2); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const m = new T.Mesh(g, mat); m.receiveShadow = !!opts.recv; return m;
}
function noise(g, w, h, n, base, spread, size) { for (let i = 0; i < n; i++) { const v = base + (Math.random() - 0.5) * spread; g.fillStyle = `rgb(${v | 0},${v | 0},${(v + 2) | 0})`; g.fillRect(Math.random() * w, Math.random() * h, size, size); } }
function buildWorld(scene, tr, th) {
  const roadTex = canvasTex(512, 512, (g, w, h) => {
    const ua = A / (A + W) * w;
    g.fillStyle = '#6f6f72'; g.fillRect(0, 0, ua, h); noise(g, ua, h, 2500, 112, 28, 2);
    g.fillStyle = '#2b2c30'; g.fillRect(ua, 0, w - ua, h); g.save(); g.translate(ua, 0); noise(g, w - ua, h, 9000, 44, 22, 2); g.restore();
    g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(ua + 30, 0, 120, h);
    g.fillStyle = 'rgba(0,0,0,.12)'; for (let i = 0; i < 6; i++) g.fillRect(ua + 20 + Math.random() * 200, 0, 3, h);
    g.fillStyle = '#f2c200'; g.fillRect(ua - 9, 0, 6, h); g.fillRect(ua - 1, 0, 6, h);
    g.fillStyle = '#eeeeee'; g.fillRect(w - 14, 0, 7, h);
  }, { wrapT: true });
  const roadMat = new T.MeshStandardMaterial({ map: roadTex, roughness: th.rain ? 0.32 : 0.88, metalness: th.rain ? 0.25 : 0.05, envMapIntensity: th.rain ? 1.4 : 1 });
  const road = ribbon(tr, [{ d: -HW - A, y: () => 0.03, u: 0 }, { d: -HW, y: () => 0.03, u: A / (A + W) }, { d: HW, y: b => W * Math.tan(b) + 0.03, u: 1 }], roadMat, { vs: 14, recv: true });
  scene.add(road);
  const top = b => W * Math.tan(b);
  const ads = ['GrowWWW', 'OVAL THUNDER', 'TURBO OIL', 'GROWWWW.IN', 'SPEEDLINE', 'NITRO+', 'PITSTOP TYRES', 'APEX FUEL'];
  const wallTex = canvasTex(2048, 64, (g, w, h) => {
    g.fillStyle = '#f1f1f1'; g.fillRect(0, 0, w, h); const seg = w / ads.length;
    const cols = ['#111', '#c8101e', '#1546d6', '#111', '#ffcc00', '#0b8a3a', '#222', '#ff6a00'];
    ads.forEach((a, i) => { g.fillStyle = cols[i]; g.fillRect(i * seg + 6, 8, seg - 12, h - 16); g.fillStyle = (cols[i] === '#ffcc00') ? '#111' : (a === 'GrowWWW' ? '#d4a73f' : '#fff'); g.font = 'italic 900 34px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(a, i * seg + seg / 2, h / 2 + 1); });
    g.fillStyle = '#1546d6'; g.fillRect(0, h - 5, w, 5);
  }, { wrapS: true });
  const wallMat = new T.MeshStandardMaterial({ map: wallTex, roughness: 0.6, side: T.DoubleSide });
  const dw = HW + 0.25;
  scene.add(ribbon(tr, [{ d: dw, y: b => top(b) - 0.6, u: 0 }, { d: dw, y: b => top(b) + 1.25, u: 1 }], wallMat, { alongU: true, vs: 160, flipU: true }));
  const concrete = new T.MeshStandardMaterial({ color: 0xa9a9ad, roughness: 0.9, side: T.DoubleSide });
  scene.add(ribbon(tr, [{ d: dw, y: b => top(b) + 1.25, u: 0 }, { d: dw + 0.5, y: b => top(b) + 1.25, u: 1 }, { d: dw + 0.5, y: b => top(b) - 0.3, u: 0 }], concrete));
  const fenceTex = canvasTex(128, 128, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = 'rgba(200,205,210,0.9)'; g.lineWidth = 2; for (let i = -w; i < w * 2; i += 16) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + h, h); g.stroke(); g.beginPath(); g.moveTo(i, h); g.lineTo(i + h, 0); g.stroke(); } g.fillStyle = '#9aa0a8'; g.fillRect(0, 0, 6, h); g.fillRect(0, 0, w, 5); }, { repeat: true });
  fenceTex.repeat.set(1, 1);
  const fenceMat = new T.MeshStandardMaterial({ map: fenceTex, transparent: true, alphaTest: 0.3, side: T.DoubleSide, roughness: 0.5, metalness: 0.6 });
  scene.add(ribbon(tr, [{ d: dw + 0.35, y: b => top(b) + 1.25, u: 0 }, { d: dw + 0.9, y: b => top(b) + 5.5, u: 1 }], fenceMat, { alongU: true, vs: 4.5 }));
  const emb = b => Math.max(3, top(b) * 1.6);
  const groundCol = new T.Color(th.ground2);
  scene.add(ribbon(tr, [{ d: dw + 0.5, y: b => top(b) - 0.3, u: 0 }, { d: b => dw + 0.5 + emb(b), y: () => -0.05, u: 1 }], new T.MeshStandardMaterial({ color: groundCol, roughness: 1, side: T.DoubleSide }), { recv: true }));
  const iw = -HW - A - 0.3;
  const pitTex = canvasTex(256, 32, (g, w, h) => { g.fillStyle = '#dcdcdc'; g.fillRect(0, 0, w, h); g.fillStyle = '#c8101e'; for (let i = 0; i < w; i += 64) g.fillRect(i, 0, 32, h); }, { wrapS: true });
  scene.add(ribbon(tr, [{ d: iw, y: () => -0.1, u: 0 }, { d: iw, y: () => 0.95, u: 1 }, { d: iw - 0.4, y: () => 0.95, u: 1 }, { d: iw - 0.4, y: () => -0.1, u: 0 }], new T.MeshStandardMaterial({ map: pitTex, roughness: 0.8, side: T.DoubleSide }), { alongU: true, vs: 8 }));
  // start/finish checker
  const chk = canvasTex(256, 32, (g, w, h) => { const s = 16; for (let x = 0; x < w / s; x++) for (let y = 0; y < h / s; y++) { g.fillStyle = (x + y) % 2 ? '#111' : '#fff'; g.fillRect(x * s, y * s, s, s); } });
  scene.add(ribbon(tr, [{ d: -HW, y: () => 0.045, u: 0 }, { d: HW, y: b => W * Math.tan(b) + 0.045, u: 1 }], new T.MeshBasicMaterial({ map: chk }), { i0: 0, i1: 2, vs: 2.4 }));
  const F = tr.frame(0, {});
  const gantry = new T.Group(); const poleM = new T.MeshStandardMaterial({ color: 0x30333a, metalness: 0.7, roughness: 0.4 });
  const outerY = W * Math.tan(tr.bank[0]); const dIn = -HW - A - 1.2, dOut = HW + 1.4, gy = 13;
  [[dIn, 0], [dOut, outerY]].forEach(([d, y0]) => { const p = new T.Mesh(new T.BoxGeometry(0.6, gy - y0 + 1, 0.6), poleM); p.position.set(F.x + F.nx * d, (gy + 1 + y0) / 2, F.z + F.nz * d); gantry.add(p); });
  const banTex = canvasTex(1024, 128, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1a1a1f'); gr.addColorStop(1, '#000'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#d4a73f'; g.fillRect(0, 0, w, 6); g.fillRect(0, h - 6, w, 6); g.font = 'italic 900 58px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText('OVAL THUNDER', w * 0.36, h / 2); g.fillStyle = '#d4a73f'; g.fillText('GrowWWW', w * 0.8, h / 2); });
  const banMat = new T.MeshStandardMaterial({ map: banTex, emissive: 0xffffff, emissiveMap: banTex, emissiveIntensity: th.night ? 0.9 : 0.25 });
  const span = dOut - dIn; const ban = new T.Mesh(new T.BoxGeometry(span, 2.4, 0.5), [poleM, poleM, poleM, poleM, banMat, banMat]);
  const mid = (dIn + dOut) / 2; ban.position.set(F.x + F.nx * mid, gy, F.z + F.nz * mid); ban.rotation.y = F.th; gantry.add(ban); scene.add(gantry);
  // grandstands along front straight
  const crowdTex = canvasTex(512, 256, (g, w, h) => {
    g.fillStyle = '#3a3e48'; g.fillRect(0, 0, w, h);
    for (let r = 0; r < 16; r++) { g.fillStyle = r % 2 ? '#4b505c' : '#2f333c'; g.fillRect(0, r * 16, w, 16); for (let x = 0; x < 64; x++) { if (Math.random() < 0.82) { g.fillStyle = `hsl(${Math.random() * 360},${25 + Math.random() * 35}%,${30 + Math.random() * 30}%)`; g.fillRect(x * 8 + 1, r * 16 + 5, 6, 9); g.fillStyle = '#d9a88a'; g.fillRect(x * 8 + 2, r * 16 + 1, 4, 4); } } }
  }, { repeat: true });
  crowdTex.repeat.set(3, 1);
  const crowdMat = new T.MeshStandardMaterial({ map: crowdTex, roughness: 0.9, side: T.DoubleSide });
  const standMat = new T.MeshStandardMaterial({ color: 0x8b8f99, roughness: 0.8 });
  const roofMat = new T.MeshStandardMaterial({ color: 0xe8e8e8, roughness: 0.5, metalness: 0.3 });
  const half = Math.min(tr.cfg.straight * 0.45, 260);
  for (let s = -half; s <= half; s += 52) {
    const fr = tr.frame(s, {}); const d = HW + 0.75 + emb(fr.b) + 3;
    const grp = new T.Group(); grp.position.set(fr.x + fr.nx * d, 0, fr.z + fr.nz * d); grp.rotation.y = fr.th;
    const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute([0, 2, -25, 0, 2, 25, -26, 17, 25, -26, 17, -25], 3)); q.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); q.setIndex([0, 1, 2, 0, 2, 3]); q.computeVertexNormals();
    grp.add(new T.Mesh(q, crowdMat));
    const back = new T.Mesh(new T.BoxGeometry(1.5, 18, 50), standMat); back.position.set(-26.5, 9, 0); grp.add(back);
    const front = new T.Mesh(new T.BoxGeometry(1, 2.2, 50), standMat); front.position.set(0.3, 1.1, 0); grp.add(front);
    const rf = new T.Mesh(new T.BoxGeometry(30, 0.6, 51), roofMat); rf.position.set(-14, 24, 0); rf.rotation.z = -0.08; grp.add(rf);
    [-24, 0, 24].forEach(z => { const c = new T.Mesh(new T.BoxGeometry(0.6, 8, 0.6), poleM); c.position.set(-26, 20, z); grp.add(c); });
    scene.add(grp);
  }
  // light towers
  const headMat = new T.MeshStandardMaterial({ color: 0x777777, emissive: 0xffffff, emissiveIntensity: th.night ? 4 : 0 });
  for (let s = 60; s < tr.L - 60; s += 110) {
    const fr = tr.frame(s, {}); if (Math.abs(s - 0) < half + 30 || Math.abs(s - tr.L) < half + 30) continue;
    const d = HW + 0.75 + emb(fr.b) + 6; const x = fr.x + fr.nx * d, z = fr.z + fr.nz * d;
    const p = new T.Mesh(new T.CylinderGeometry(0.35, 0.6, 36, 8), poleM); p.position.set(x, 18, z); scene.add(p);
    const hd = new T.Mesh(new T.BoxGeometry(7, 3.5, 0.8), headMat); hd.position.set(x, 36, z); hd.rotation.y = fr.th + PI / 2; hd.rotation.x = 0; scene.add(hd);
    if (th.night) { const sp = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: 0xdfe8ff, transparent: true, blending: T.AdditiveBlending, depthWrite: false })); sp.scale.set(26, 26, 1); sp.position.set(x, 36, z); scene.add(sp); }
  }
  // ground
  const gtex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = th.ground; g.fillRect(0, 0, w, h); for (let i = 0; i < 4000; i++) { g.fillStyle = Math.random() < 0.5 ? th.ground2 : 'rgba(255,255,255,0.06)'; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); } }, { repeat: true });
  gtex.repeat.set(500, 500);
  const ground = new T.Mesh(new T.PlaneGeometry(8000, 8000), new T.MeshStandardMaterial({ map: gtex, roughness: 1 })); ground.rotation.x = -PI / 2; ground.position.y = -0.06; ground.receiveShadow = true; scene.add(ground);
  // infield logo
  const lw = Math.min(tr.cfg.straight * 0.85, 300), lh = lw * 0.3;
  const logo = canvasTex(1024, 308, (g, w, h) => { g.clearRect(0, 0, w, h); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = 'italic 900 150px Arial'; g.fillStyle = 'rgba(255,255,255,.82)'; g.fillText('OVAL THUNDER', w / 2, h * 0.38); g.font = 'italic 900 80px Arial'; g.fillStyle = 'rgba(212,167,63,.95)'; g.fillText('GrowWWW', w / 2, h * 0.82); });
  const lg = new T.PlaneGeometry(lw, lh); lg.rotateX(-PI / 2); lg.rotateY(PI);
  const lm = new T.Mesh(lg, new T.MeshStandardMaterial({ map: logo, transparent: true, roughness: 1, depthWrite: false })); lm.position.set(0, 0.02, -tr.cfg.radius * 0.35); scene.add(lm);
  // hills
  const RR = Math.max(tr.cfg.straight, tr.cfg.radius * 2) * 1.4 + 650, hp = [], hc = [];
  const seg = 72; for (let k = 0; k <= seg; k++) { const a = k / seg * TAU, hgt = 40 + Math.abs(Math.sin(k * 1.7) * 60 + Math.sin(k * 0.6) * 50) + (k % seg) * 0; hp.push(Math.cos(a) * RR, -5, Math.sin(a) * RR, Math.cos(a) * RR, hgt, Math.sin(a) * RR); }
  const hg = new T.BufferGeometry(); hg.setAttribute('position', new T.Float32BufferAttribute(hp, 3)); const hi = []; for (let k = 0; k < seg; k++) { const a = k * 2; hi.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } hg.setIndex(hi);
  scene.add(new T.Mesh(hg, new T.MeshBasicMaterial({ color: th.hill, side: T.DoubleSide })));
  // trees / rocks
  const treeG = th.ground === THEMES.day.ground ? new T.DodecahedronGeometry(5, 0) : new T.ConeGeometry(5, 16, 7);
  if (!(th.ground === THEMES.day.ground)) treeG.translate(0, 8, 0); else treeG.scale(1, 0.55, 1);
  const trees = new T.InstancedMesh(treeG, new T.MeshStandardMaterial({ color: th.tree, roughness: 1, flatShading: true }), 320);
  const mtx = new T.Matrix4(), q = new T.Quaternion(), sc = new T.Vector3(), pv = new T.Vector3(); let n = 0;
  for (let tries = 0; tries < 3000 && n < 320; tries++) {
    const a = Math.random() * TAU, r = rnd(60, RR - 80), x = Math.cos(a) * r * 1.0, z = Math.sin(a) * r * 0.85;
    let ok = true; for (let i = 0; i < tr.N; i += 15) { if (Math.hypot(tr.px[i] - x, tr.pz[i] - z) < 75) { ok = false; break; } }
    if (!ok) continue; if (Math.abs(x) < tr.cfg.straight / 2 + 40 && Math.abs(z) < tr.cfg.radius - 30) continue;
    const s = rnd(0.7, 1.6); q.setFromAxisAngle(new T.Vector3(0, 1, 0), Math.random() * TAU); sc.set(s, s, s); pv.set(x, 0, z); mtx.compose(pv, q, sc); trees.setMatrixAt(n++, mtx);
  }
  trees.count = n; scene.add(trees);
}
function buildSky(scene, th) {
  const geo = new T.SphereGeometry(2900, 32, 16); const p = geo.attributes.position; const cols = []; const ct = new T.Color(th.skyTop), cb = new T.Color(th.skyBot), c = new T.Color();
  for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 2900; c.lerpColors(cb, ct, clamp(y, 0, 1) ** 0.55); cols.push(c.r, c.g, c.b); }
  geo.setAttribute('color', new T.Float32BufferAttribute(cols, 3));
  const sky = new T.Mesh(geo, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide, fog: false, depthWrite: false })); sky.renderOrder = -1; scene.add(sky);
  if (th.sunSize) { const sun = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: th.sunCol, fog: false, transparent: true, blending: T.AdditiveBlending, depthWrite: false }));
  const dir = new T.Vector3(...th.sunDir).normalize(); sun.position.copy(dir).multiplyScalar(2600); sun.scale.set(th.sunSize, th.sunSize, 1); sky.add(sun); }
  if (th.night) { const sp = []; for (let i = 0; i < 900; i++) { const a = Math.random() * TAU, e = Math.acos(Math.random() * 0.9); const r = 2700; sp.push(Math.cos(a) * Math.sin(e) * r, Math.cos(e) * r, Math.sin(a) * Math.sin(e) * r); } const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.Float32BufferAttribute(sp, 3)); sky.add(new T.Points(sg, new T.PointsMaterial({ color: 0xffffff, size: 2.2, sizeAttenuation: false, fog: false }))); }
  return sky;
}

/* ================= PARTICLES ================= */
class Particles {
  constructor(scene, n, size, color, additive, opacity) {
    this.n = n; this.pos = new Float32Array(n * 3).fill(0); this.vel = new Float32Array(n * 3); this.life = new Float32Array(n); this.max = new Float32Array(n); this.col = new Float32Array(n * 3); this.base = new T.Color(color); this.i = 0;
    for (let i = 0; i < n; i++) this.pos[i * 3 + 1] = -999;
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(this.pos, 3)); g.setAttribute('color', new T.BufferAttribute(this.col, 3)); this.g = g;
    this.pts = new T.Points(g, new T.PointsMaterial({ size, map: glowTex, vertexColors: true, transparent: true, opacity, depthWrite: false, blending: additive ? T.AdditiveBlending : T.NormalBlending }));
    this.pts.frustumCulled = false; scene.add(this.pts);
  }
  emit(x, y, z, vx, vy, vz, life) { const i = this.i; this.i = (i + 1) % this.n; this.pos.set([x, y, z], i * 3); this.vel.set([vx, vy, vz], i * 3); this.life[i] = this.max[i] = life; }
  update(dt, grav, fade) {
    for (let i = 0; i < this.n; i++) {
      if (this.life[i] <= 0) continue; this.life[i] -= dt;
      if (this.life[i] <= 0) { this.pos[i * 3 + 1] = -999; continue; }
      this.vel[i * 3 + 1] -= grav * dt; for (let k = 0; k < 3; k++) this.pos[i * 3 + k] += this.vel[i * 3 + k] * dt;
      const f = fade ? this.life[i] / this.max[i] : 1; this.col[i * 3] = this.base.r * f; this.col[i * 3 + 1] = this.base.g * f; this.col[i * 3 + 2] = this.base.b * f;
    }
    this.g.attributes.position.needsUpdate = true; this.g.attributes.color.needsUpdate = true;
  }
}

/* ================= SOUND ================= */
const Snd = {
  ctx: null, ok: false,
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    try {
      const C = window.AudioContext || window.webkitAudioContext; const ctx = this.ctx = new C();
      this.master = ctx.createGain(); this.master.gain.value = save.settings.sound ? 0.7 : 0; this.master.connect(ctx.destination);
      this.eg = ctx.createGain(); this.eg.gain.value = 0; this.ef = ctx.createBiquadFilter(); this.ef.type = 'lowpass'; this.ef.frequency.value = 900; this.ef.Q.value = 4;
      this.o1 = ctx.createOscillator(); this.o1.type = 'sawtooth'; this.o2 = ctx.createOscillator(); this.o2.type = 'square'; this.o3 = ctx.createOscillator(); this.o3.type = 'sawtooth';
      const g2 = ctx.createGain(); g2.gain.value = 0.5; const g3 = ctx.createGain(); g3.gain.value = 0.35;
      this.o1.connect(this.ef); this.o2.connect(g2).connect(this.ef); this.o3.connect(g3).connect(this.ef); this.ef.connect(this.eg).connect(this.master);
      [this.o1, this.o2, this.o3].forEach(o => o.start());
      const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; this.noiseBuf = buf;
      const ns = ctx.createBufferSource(); ns.buffer = buf; ns.loop = true; this.wf = ctx.createBiquadFilter(); this.wf.type = 'bandpass'; this.wf.frequency.value = 600; this.wf.Q.value = 0.6; this.wg = ctx.createGain(); this.wg.gain.value = 0;
      ns.connect(this.wf).connect(this.wg).connect(this.master); ns.start(); this.ok = true;
    } catch (e) { this.ok = false; }
  },
  setMute() { if (this.ok) this.master.gain.value = save.settings.sound ? 0.7 : 0; },
  engine(freq, load, speed) {
    if (!this.ok) return; const t = this.ctx.currentTime;
    this.o1.frequency.setTargetAtTime(freq, t, 0.05); this.o2.frequency.setTargetAtTime(freq * 0.5, t, 0.05); this.o3.frequency.setTargetAtTime(freq * 1.005 + 1.5, t, 0.05);
    this.ef.frequency.setTargetAtTime(500 + load * 1400 + freq * 2, t, 0.08); this.eg.gain.setTargetAtTime(0.11 + load * 0.08, t, 0.1);
    this.wg.gain.setTargetAtTime(Math.min(0.12, speed / 700), t, 0.2); this.wf.frequency.setTargetAtTime(300 + speed * 10, t, 0.2);
  },
  stopEngine() { if (!this.ok) return; const t = this.ctx.currentTime; this.eg.gain.setTargetAtTime(0, t, 0.1); this.wg.gain.setTargetAtTime(0, t, 0.1); },
  hit(power) {
    if (!this.ok) return; const ctx = this.ctx, t = ctx.currentTime; const s = ctx.createBufferSource(); s.buffer = this.noiseBuf; const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1200 + power * 60; const g = ctx.createGain();
    g.gain.setValueAtTime(Math.min(0.9, 0.15 + power / 30), t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.35); s.connect(f).connect(g).connect(this.master); s.start(t, Math.random()); s.stop(t + 0.4);
  },
  beep(freq, dur) {
    if (!this.ok) return; const ctx = this.ctx, t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'square'; o.frequency.value = freq; g.gain.setValueAtTime(0.18, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur); o.connect(g).connect(this.master); o.start(t); o.stop(t + dur);
  },
  click() { this.beep(900, 0.05); }
};

/* ================= GARAGE SCENE ================= */
const gScene = new T.Scene(); gScene.background = new T.Color(0x060608); gScene.environment = envTex; gScene.fog = new T.Fog(0x060608, 14, 34);
const gCam = new T.PerspectiveCamera(38, innerWidth / innerHeight, 0.1, 100);
(() => {
  const floor = new T.Mesh(new T.CircleGeometry(30, 64), new T.MeshStandardMaterial({ color: 0x0e0f13, roughness: 0.35, metalness: 0.6 })); floor.rotation.x = -PI / 2; floor.receiveShadow = true; gScene.add(floor);
  const tt = new T.Mesh(new T.CylinderGeometry(3.7, 3.8, 0.12, 64), new T.MeshStandardMaterial({ color: 0x17181d, roughness: 0.3, metalness: 0.8 })); tt.position.y = 0.06; tt.receiveShadow = true; gScene.add(tt);
  const ring = new T.Mesh(new T.TorusGeometry(3.78, 0.035, 8, 120), new T.MeshBasicMaterial({ color: 0xd4a73f })); ring.rotation.x = PI / 2; ring.position.y = 0.12; gScene.add(ring);
  const ring2 = new T.Mesh(new T.TorusGeometry(6.5, 0.02, 8, 160), new T.MeshBasicMaterial({ color: 0x6b5520 })); ring2.rotation.x = PI / 2; ring2.position.y = 0.01; gScene.add(ring2);
  gScene.add(new T.HemisphereLight(0xbfd0ff, 0x101010, 0.5));
  const key = new T.DirectionalLight(0xffffff, 2.4); key.position.set(4, 9, 5); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); Object.assign(key.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 25 }); gScene.add(key);
  const rim = new T.DirectionalLight(0xffc870, 1.4); rim.position.set(-6, 3, -6); gScene.add(rim);
  const rim2 = new T.DirectionalLight(0x6fa8ff, 1.0); rim2.position.set(6, 2, -4); gScene.add(rim2);
  for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; const l = new T.Mesh(new T.BoxGeometry(0.12, 6, 0.12), new T.MeshBasicMaterial({ color: 0x2a2416 })); l.position.set(Math.cos(a) * 14, 3, Math.sin(a) * 14); gScene.add(l); }
})();
let gCar = null, gCarId = null, gRot = 0.6, gDrag = null;
function showGarageCar(id, look) {
  if (gCar) { gScene.remove(gCar); disposeObj(gCar); }
  gCar = makeCar(id, look || looks(id)); gCar.position.y = 0.12; gCar.rotation.y = gRot; gScene.add(gCar); gCarId = id;
}

/* ================= RACE ================= */
let race = null;
const F = {}, F2 = {};
const camera = new T.PerspectiveCamera(62, innerWidth / innerHeight, 0.3, 6000);
function buildRace(trackIdx, mode, laps, roster) {
  if (race) { disposeObj(race.scene); race = null; }
  while (camera.children.length) camera.remove(camera.children[0]);
  applyQuality();
  const cfg = TRACKS[trackIdx], th = THEMES[cfg.theme];
  const scene = new T.Scene(); scene.environment = envTex; scene.fog = new T.Fog(th.fog, th.fogNear, th.fogFar); scene.background = new T.Color(th.fog);
  const tr = makeTrack(cfg);
  const sky = buildSky(scene, th);
  buildWorld(scene, tr, th);
  scene.add(new T.HemisphereLight(th.hemiSky, th.hemiGround, th.hemiI));
  const sunL = new T.DirectionalLight(th.sun, th.sunI); sunL.castShadow = true; sunL.shadow.mapSize.set(1024, 1024);
  Object.assign(sunL.shadow.camera, { left: -45, right: 45, top: 45, bottom: -45, near: 1, far: 500 }); sunL.shadow.bias = -0.0006; sunL.shadow.normalBias = 0.03;
  scene.add(sunL); scene.add(sunL.target);
  if (th.night) { const fill = new T.DirectionalLight(0xbfd0ff, 0.9); fill.position.set(-0.4, 1, -0.3); scene.add(fill); }
  renderer.toneMappingExposure = th.exp;
  const sparks = new Particles(scene, 500, 0.45, 0xffb347, true, 1);
  const smoke = new Particles(scene, 160, 4, 0x8a8a8a, false, 0.35);
  const cars = [];
  const mk = (def, isPlayer) => {
    const spec = carById(def.carId); const st = statsFor(spec, def.up);
    if (!isPlayer) { st.top *= def.skill; st.acc *= def.skill; }
    const mesh = makeCar(def.carId, def.look, { night: th.night }); scene.add(mesh);
    const c = { name: def.name, carId: def.carId, spec, st, mesh, look: def.look, isPlayer, s: 0, d: 0, phi: 0, v: 0, dist: 0, lapsDone: -1, lapStart: 0, best: Infinity, last: 0, nitro: 1, nitroOn: false, damage: 0, drafting: false, steer: 0, steerVis: 0, heading: 0, finished: false, finishT: 0, finishPos: 0, ctrl: { thr: 0, brk: 0, steer: 0, follow: 1, yawX: 0, nitro: false }, ai: { home: def.lane, lane: def.lane, laneT: 0, nT: 0, skill: def.skill }, wallT: 0, pos: [0, 0, 0] };
    cars.push(c); return c;
  };
  const pl = looks(save.sel);
  const player = mk({ name: 'YOU', carId: save.sel, look: pl, up: upg(save.sel), skill: 1, lane: 0 }, true);
  roster.forEach(r => mk(r, false));
  // grid
  if (mode === 'hotlap') { player.dist = -160; player.s = tr.L - 160; player.v = 55; player.d = 2; }
  else {
    const order = cars.filter(c => !c.isPlayer); order.splice(Math.min(5, order.length), 0, player);
    order.forEach((c, i) => { const row = Math.floor(i / 2), col = i % 2; c.dist = -12 - row * 10; c.s = tr.L + c.dist; c.d = col ? 3.2 : -3.2; c.ai.lane = c.ai.home = c.d; });
  }
  race = { scene, tr, cfg, th, sky, sunL, sunDir: new T.Vector3(...th.sunDir).normalize(), sparks, smoke, cars, player, mode, laps, t: 0, raceT: 0, state: mode === 'hotlap' ? 'racing' : 'intro', introT: 0, debris: [], cd: 3.6, cdLast: 4, paused: false, shake: 0, camH: 0, camMode: race_cam, finishTimer: 0, finishOrder: 0, msgs: {}, trackIdx, rosterRef: roster };
  race.spray = new Particles(scene, 260, 3.2, 0xc8d2dc, false, 0.28);
  if (th.rain) {
    const n = 1400, rp = new Float32Array(n * 6); for (let i = 0; i < n; i++) { const x = rnd(-40, 40), y = rnd(-5, 40), z = rnd(-40, 40); rp.set([x, y, z, x - 0.15, y - 1.6, z], i * 6); }
    const rg = new T.BufferGeometry(); rg.setAttribute('position', new T.BufferAttribute(rp, 3));
    race.rain = new T.LineSegments(rg, new T.LineBasicMaterial({ color: 0xc8d4e2, transparent: true, opacity: 0.45, fog: false })); race.rain.frustumCulled = false; scene.add(race.rain);
  }
  const sl = new Float32Array(70 * 6); const slg = new T.BufferGeometry(); slg.setAttribute('position', new T.BufferAttribute(sl, 3));
  race.lines = new T.LineSegments(slg, new T.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, fog: false, depthWrite: false }));
  race.lineSeed = Array.from({ length: 70 }, () => ({ a: rnd(0, TAU), r: rnd(2.4, 6), z: rnd(-45, -2) })); race.lines.frustumCulled = false;
  camera.add(race.lines); scene.add(camera);
  if (mode === 'hotlap') { showMsg('HOT LAP — GO!', 1.4, 'gold'); }
  cars.forEach(placeCar);
  race.camH = player.heading; camera.position.set(0, 0, 0);
  buildMinimap(tr);
}
let race_cam = 0;

function placeCar(c) {
  const tr = race.tr; tr.frame(c.s, F);
  const y = surfY(F.b, c.d) + 0.03; const x = F.x + F.nx * c.d, z = F.z + F.nz * c.d;
  c.heading = F.th + c.phi; c.bank = F.b;
  const g = c.mesh; g.position.set(x, y, z);
  const rf = clamp((c.d + HW) / 1.5 + 0.5, 0, 1);
  g.rotation.set(0, c.heading, -F.b * rf * Math.cos(c.phi));
  c.pos[0] = x; c.pos[1] = y; c.pos[2] = z;
  const ud = g.userData; ud.fronts.forEach(p => p.rotation.y = c.steerVis * 0.35);
}

function alatFor(c, b, onApron) { return 34 * (race.th.grip || 1) * c.st.grip * (1 + 1.2 * Math.sin(b)) * (1 - c.damage * 0.1) * (onApron ? 0.85 : 1); }

function stepCar(c, dt) {
  const tr = race.tr; tr.frame(c.s, F);
  const ct = c.ctrl; const onApron = c.d < -HW;
  let vtop = c.st.top * (1 - c.damage * 0.12) * (onApron ? 0.97 : 1), acc = c.st.acc;
  if (c.drafting) { vtop *= 1.055; acc *= 1.15; }
  c.nitroOn = ct.nitro && c.nitro > 0.01 && race.state === 'racing';
  if (c.nitroOn) { vtop *= 1.14; acc *= 1.9; c.nitro = Math.max(0, c.nitro - dt / (3.2 * c.st.ncap)); }
  else c.nitro = Math.min(1, c.nitro + dt * (0.018 + (c.drafting ? 0.05 : 0)));
  let a;
  if (race.state === 'countdown' || race.state === 'intro') a = -c.v * 2;
  else if (ct.brk) a = -26;
  else if (ct.thr > 0) a = Math.max(-8, acc * ct.thr * (1 - (c.v / vtop) ** 2));
  else a = -2 - 0.0007 * c.v * c.v;
  c.v = Math.max(0, c.v + a * dt);
  const kap = F.k, vs = c.v * Math.cos(c.phi) / (1 + kap * c.d);
  const alat = alatFor(c, F.b, onApron), yawMax = alat / Math.max(c.v, 8);
  let yaw = ct.follow * kap * vs + ct.steer * yawMax + ct.yawX;
  if (Math.abs(yaw) > yawMax) { c.v = Math.max(0, c.v - (Math.abs(yaw) - yawMax) * c.v * 0.35 * dt); yaw = Math.sign(yaw) * yawMax; c.slide = 1; } else c.slide = 0;
  const dsd = vs * dt; c.s += dsd; c.dist += dsd; if (c.s >= tr.L) c.s -= tr.L; if (c.s < 0) c.s += tr.L;
  c.phi = clamp(c.phi + (yaw - kap * vs) * dt, -0.7, 0.7);
  c.d += -c.v * Math.sin(c.phi) * dt;
  // walls
  c.wallT -= dt;
  if (c.d > dMax || c.d < dMin) {
    const out = c.d > dMax; c.d = out ? dMax : dMin;
    const into = out ? c.phi < 0 : c.phi > 0; const ang = Math.abs(Math.sin(c.phi));
    if (into) {
      const impact = c.v * ang;
      if (impact > 3 && c.wallT <= 0) {
        c.wallT = 0.25; c.v *= 1 - Math.min(0.35, ang * 1.2); c.damage = Math.min(1, c.damage + impact * 0.004);
        if (c.isPlayer && impact > 5) { Snd.hit(impact); race.shake = Math.min(1, impact / 18); vibrate(30); }
        if (c.v > 8) emitSparks(c, out ? -1 : 1, 10);
      }
      c.phi = (out ? 1 : -1) * 0.015;
    }
    c.v = Math.max(0, c.v - 3 * dt);
    if (c.v > 12 && Math.random() < 0.5) emitSparks(c, out ? -1 : 1, 1);
  }
  c.steerVis = lerp(c.steerVis, clamp(ct.steer + (c.phi * 1.5), -1, 1), 1 - Math.exp(-dt * 8));
  placeCar(c);
  const ud = c.mesh.userData; ud.wheels.forEach(w => w.rotation.x += c.v * dt / ud.wr);
  ud.flames.forEach(f => { f.visible = c.nitroOn; if (c.nitroOn) f.scale.set(1, 0.7 + Math.random() * 0.6, 1); });
  ud.tlMat.emissiveIntensity = ct.brk ? 4 : 1.2;
  if (c.slide && c.v > 18 && Math.random() < 0.5) { const h = c.heading; race.smoke.emit(c.pos[0] - Math.sin(h) * 2, c.pos[1] + 0.3, c.pos[2] - Math.cos(h) * 2, rnd(-1, 1), rnd(0.5, 1.5), rnd(-1, 1), 0.9); }
  if (race.th.rain && c.v > 30 && Math.random() < 0.35) { const h = c.heading; race.spray.emit(c.pos[0] - Math.sin(h) * 2.8 + rnd(-0.8, 0.8), c.pos[1] + 0.4, c.pos[2] - Math.cos(h) * 2.8 + rnd(-0.8, 0.8), -Math.sin(h) * c.v * 0.3 + rnd(-1, 1), rnd(1, 2.5), -Math.cos(h) * c.v * 0.3 + rnd(-1, 1), 0.7); }
  const dt2 = c.mesh.userData.detach; if (dt2 && dt2.length && c.damage > (dt2.length === 2 ? 0.4 : 0.75)) detachPart(c, dt2.shift());
  if (c.damage > 0.45 && Math.random() < dt * (c.damage * 14)) { race.smoke.emit(c.pos[0], c.pos[1] + 1, c.pos[2], rnd(-1, 1), rnd(1, 3), rnd(-1, 1), 1.2); }
}
const _r = new T.Vector3();
function detachPart(c, part) {
  if (!part || !part.parent) return; race.scene.attach(part); const h = c.heading;
  race.debris.push({ o: part, vx: Math.sin(h) * c.v * 0.6 + rnd(-4, 4), vy: rnd(5, 9), vz: Math.cos(h) * c.v * 0.6 + rnd(-4, 4), rx: rnd(-8, 8), ry: rnd(-8, 8), life: 7 });
  if (c.isPlayer) { showMsg(part.isGroup ? 'WING GONE!' : 'BUMPER LOST!', 1.2, 'red'); Snd.hit(18); }
}
function updateDebris(dt) {
  const r = race; for (let i = r.debris.length - 1; i >= 0; i--) {
    const d = r.debris[i]; d.life -= dt; d.vy -= 18 * dt; d.o.position.x += d.vx * dt; d.o.position.y += d.vy * dt; d.o.position.z += d.vz * dt;
    d.o.rotation.x += d.rx * dt; d.o.rotation.y += d.ry * dt;
    if (d.o.position.y < 0.2) { d.o.position.y = 0.2; d.vy = Math.abs(d.vy) * 0.3; d.vx *= 0.7; d.vz *= 0.7; d.rx *= 0.6; d.ry *= 0.6; }
    if (d.life <= 0) { r.scene.remove(d.o); r.debris.splice(i, 1); }
  }
}
function emitSparks(c, side, n) {
  const h = c.heading, fx = Math.sin(h), fz = Math.cos(h), rx = -Math.cos(h), rz = Math.sin(h);
  for (let i = 0; i < n; i++) { const sd = side * -1; race.sparks.emit(c.pos[0] + rx * sd * 1.0 + fx * rnd(-2, 2), c.pos[1] + 0.4, c.pos[2] + rz * sd * 1.0 + fz * rnd(-2, 2), -fx * rnd(5, 15) + rnd(-3, 3), rnd(2, 6), -fz * rnd(5, 15) + rnd(-3, 3), rnd(0.25, 0.6)); }
}
function vibrate(ms) { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) { } }

function aiDrive(c, dt) {
  const tr = race.tr, ai = c.ai, ct = c.ctrl, cars = race.cars;
  let ahead = null, gap = 1e9;
  for (const o of cars) { if (o === c) continue; const g = o.dist - c.dist; if (g > 0 && g < 32 && Math.abs(o.d - c.d) < 2.4 && g < gap) { ahead = o; gap = g; } }
  ai.laneT -= dt;
  if (ahead && ahead.v < c.v + 4 && ai.laneT <= 0) {
    const opts = [ahead.d - 4.2, ahead.d + 4.2].filter(d => d > dMin + 1.5 && d < dMax - 0.3);
    opts.sort((a, b) => a - b);
    for (const d of opts) { let free = true; for (const o of cars) { if (o === c || o === ahead) continue; const g = o.dist - c.dist; if (g > -9 && g < 26 && Math.abs(o.d - d) < 2.5) { free = false; break; } } if (free) { ai.lane = d; ai.laneT = 2.5; break; } }
    if (ai.laneT <= 0) ai.laneT = 0.6;
  } else if (!ahead && ai.laneT <= 0) { ai.lane = lerp(ai.lane, ai.home, 0.4); ai.laneT = 1.2; }
  // speed target from upcoming curvature
  let vt = 999;
  for (const look of [0, 25, 55, 95, 150]) {
    tr.frame(c.s + look, F2); const k = Math.abs(F2.k) / (1 + F2.k * ai.lane);
    if (k > 1e-5) { const vc = Math.sqrt(alatFor(c, F2.b, ai.lane < -HW) * 0.94 / k); vt = Math.min(vt, Math.sqrt(vc * vc + 2 * 18 * look)); }
  }
  if (ahead && gap < 9 && Math.abs(ahead.d - c.d) < 2.1) vt = Math.min(vt, ahead.v + (gap - 6) * 1.2);
  // rubber band vs player
  const pd = race.player.dist - c.dist; let rb = 1; if (pd > 160) rb = 1.03; else if (pd < -220) rb = 0.975;
  ct.thr = c.v < vt - 0.5 ? rb : 0; ct.brk = c.v > vt + 3.5 ? 1 : 0;
  if (race.state !== 'racing') { ct.thr = 0; ct.brk = 0; }
  const ddDes = clamp((ai.lane - c.d) * 0.9, -6, 6);
  const phiDes = -Math.asin(clamp(ddDes / Math.max(c.v, 6), -0.45, 0.45));
  ct.follow = 1; ct.steer = 0; ct.yawX = (phiDes - c.phi) * 4;
  ai.nT -= dt;
  if (ai.nT <= 0 && c.nitro > 0.7 && Math.abs(F2.k) < 0.001 && Math.random() < 0.02) ai.nT = 2.2;
  ct.nitro = ai.nT > 0 && race.state === 'racing';
}

function collide(a, b) {
  const L = race.tr.L; let ds = b.s - a.s; if (ds > L / 2) ds -= L; else if (ds < -L / 2) ds += L;
  if (Math.abs(ds) > 4.9) return; const dd = b.d - a.d; if (Math.abs(dd) > 2.05) return;
  const penS = 4.9 - Math.abs(ds), penD = 2.05 - Math.abs(dd);
  let impact = 0;
  if (penD < penS * 0.7) {
    const sg = Math.sign(dd || 1), push = penD / 2 + 0.01; a.d -= push * sg; b.d += push * sg;
    impact = Math.abs(a.v * Math.sin(a.phi) - b.v * Math.sin(b.phi)) + 2;
    a.phi += 0.05 * sg; b.phi -= 0.05 * sg; a.v *= 0.997; b.v *= 0.997;
  } else {
    const front = ds > 0 ? b : a, rear = ds > 0 ? a : b; const sep = penS + 0.01;
    rear.s -= sep * 0.6; rear.dist -= sep * 0.6; front.s += sep * 0.4; front.dist += sep * 0.4;
    if (rear.s < 0) rear.s += L; if (front.s >= L) front.s -= L;
    const rv = rear.v - front.v; if (rv > 0) { rear.v -= rv * 0.6; front.v += rv * 0.35; impact = rv; }
  }
  if (impact > 3) {
    a.damage = Math.min(1, a.damage + impact * 0.002); b.damage = Math.min(1, b.damage + impact * 0.002);
    const mx = (a.pos[0] + b.pos[0]) / 2, my = (a.pos[1] + b.pos[1]) / 2 + 0.5, mz = (a.pos[2] + b.pos[2]) / 2;
    for (let i = 0; i < 6; i++) race.sparks.emit(mx, my, mz, rnd(-6, 6), rnd(1, 6), rnd(-6, 6), rnd(0.2, 0.5));
    if ((a.isPlayer || b.isPlayer) && impact > 4) { Snd.hit(impact); race.shake = Math.min(0.8, impact / 18); vibrate(20); }
  }
}

/* ================= INPUT ================= */
const keys = {}; const touch = { left: 0, right: 0, gas: 0, brake: 0, nitro: 0 }; let tilt = 0, tiltZero = null;
addEventListener('keydown', e => {
  keys[e.code] = true;
  if (race && race.state !== 'results') {
    if (e.code === 'KeyC') cycleCam();
    if (e.code === 'Escape' || e.code === 'KeyP') togglePause();
  }
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code) && race) e.preventDefault();
});
addEventListener('keyup', e => { keys[e.code] = false; });
document.querySelectorAll('[data-k]').forEach(el => {
  const k = el.dataset.k;
  const on = e => { e.preventDefault(); touch[k] = 1; el.classList.add('down'); Snd.init(); };
  const off = e => { e.preventDefault(); touch[k] = 0; el.classList.remove('down'); };
  el.addEventListener('pointerdown', on); el.addEventListener('pointerup', off); el.addEventListener('pointercancel', off); el.addEventListener('pointerleave', off);
  el.addEventListener('contextmenu', e => e.preventDefault());
});
function onOrient(e) {
  const ang = (screen.orientation && screen.orientation.angle != null) ? screen.orientation.angle : (window.orientation || 0);
  let v = (ang === 90) ? e.beta : (ang === 270 || ang === -90) ? -e.beta : e.gamma; if (v == null) return;
  tilt = v;
}
function enableTilt() {
  const go = () => window.addEventListener('deviceorientation', onOrient);
  try { if (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission === 'function') DeviceOrientationEvent.requestPermission().then(r => { if (r === 'granted') go(); }).catch(() => { }); else go(); } catch (e) { go(); }
}
if (save.settings.steer === 'tilt') enableTilt();

function playerInput(c, dt) {
  const ct = c.ctrl, s = save.settings;
  let st = 0;
  if (s.steer === 'tilt' && isTouch) { if (tiltZero == null) tiltZero = tilt; st = clamp(-(tilt - tiltZero) / 18, -1, 1) * (s.invertTilt ? -1 : 1); if (Math.abs(st) < 0.06) st = 0; }
  const kl = keys.ArrowLeft || keys.KeyA || touch.left, kr = keys.ArrowRight || keys.KeyD || touch.right;
  if (kl || kr) st = (kl ? 1 : 0) - (kr ? 1 : 0);
  c.steer = lerp(c.steer, st, 1 - Math.exp(-dt * (st === 0 ? 10 : 6)));
  const brk = keys.ArrowDown || keys.KeyS || keys.ShiftLeft || touch.brake;
  const gas = keys.ArrowUp || keys.KeyW || touch.gas || (s.autoGas && !brk);
  ct.brk = brk ? 1 : 0; ct.thr = gas && !brk ? 1 : 0;
  ct.nitro = !!(keys.Space || keys.KeyN || touch.nitro);
  const assist = [0, 0.9, 1.0][s.assist];
  ct.follow = assist; ct.steer = c.steer * 0.95; ct.yawX = -c.phi * [0, 1.0, 1.6][s.assist];
}

/* ================= RACE LOOP ================= */
function updateRace(dt) {
  const r = race, cars = r.cars, tr = r.tr, P = r.player;
  r.t += dt;
  if (r.state === 'intro') { if (r.introT === 0) showMsg(r.cfg.name.toUpperCase(), 2.6, 'gold'); r.introT += dt; if (r.introT > 3.6) { r.state = 'countdown'; r.camInit = false; } }
  else if (r.state === 'countdown') {
    r.cd -= dt; const n = Math.ceil(r.cd - 0.6);
    if (n !== r.cdLast && n >= 0) { r.cdLast = n; if (n > 0) { showMsg(String(n), 0.9, 'big'); Snd.beep(520, 0.25); } else { showMsg('GO!', 1.0, 'big go'); Snd.beep(1040, 0.5); r.state = 'racing'; r.raceT = 0; } }
  } else r.raceT += dt;
  // drafting
  for (const c of cars) { c.drafting = false; if (c.v < 25) continue; for (const o of cars) { if (o === c) continue; const g = o.dist - c.dist; if (g > 5 && g < 24 && Math.abs(o.d - c.d) < 2.3) { c.drafting = true; break; } } }
  for (const c of cars) { if (c.isPlayer && !c.finished) playerInput(c, dt); else aiDrive(c, dt); }
  const sub = 2, h = dt / sub;
  for (let k = 0; k < sub; k++) { for (const c of cars) stepCar(c, h); for (let i = 0; i < cars.length; i++) for (let j = i + 1; j < cars.length; j++) collide(cars[i], cars[j]); }
  // laps
  for (const c of cars) {
    const li = Math.floor(c.dist / tr.L);
    if (li > c.lapsDone) {
      c.lapsDone = li;
      if (li === 0) c.lapStart = r.raceT;
      else if (li >= 1) {
        const lt = r.raceT - c.lapStart; c.last = lt; c.lapStart = r.raceT;
        if (c.isPlayer) { if (lt < c.best) { c.best = lt; if (li > 1 || r.mode === 'hotlap') showMsg('BEST LAP ' + fmtTime(lt), 1.6, 'gold'); } const key = r.cfg.id; if (!save.best[key] || lt < save.best[key]) { if (save.best[key]) showMsg('TRACK RECORD! ' + fmtTime(lt), 2, 'gold'); save.best[key] = lt; persist(); } }
        else c.best = Math.min(c.best, lt);
        if (li >= r.laps && !c.finished) { c.finished = true; c.finishT = r.raceT; c.finishPos = ++r.finishOrder; if (c.isPlayer) playerFinished(); }
        else if (c.isPlayer && li === r.laps - 1 && r.laps > 1) showMsg('FINAL LAP', 1.6, 'red');
      }
    }
  }
  // positions
  const order = [...cars].sort((a, b) => (a.finished && b.finished) ? a.finishPos - b.finishPos : a.finished ? -1 : b.finished ? 1 : b.dist - a.dist);
  order.forEach((c, i) => c.place = i + 1);
  r.order = order;
  r.sparks.update(dt, 14, true); r.smoke.update(dt, -0.6, false); r.spray.update(dt, 3, false); updateDebris(dt);
  if (P.finished) { r.finishTimer += dt; if (r.finishTimer > 3 && r.state !== 'results') showResults(); }
  // sound
  const gearW = P.st.top / 5.6; const g = Math.min(6, 1 + Math.floor(P.v / gearW)); const fr = (P.v - (g - 1) * gearW) / gearW;
  P.gear = r.state !== 'racing' && !P.finished ? 'N' : g;
  if (r.state !== 'results') Snd.engine(r.state !== 'racing' ? 70 + (P.ctrl.thr ? 60 : 0) : 70 + clamp(fr, 0, 1.2) * 150 + g * 10, P.ctrl.thr ? 1 : 0.2, P.v);
}
function playerFinished() {
  const P = race.player; P.ctrl.thr = 0; showMsg(race.mode === 'hotlap' ? 'SESSION COMPLETE' : 'FINISH  P' + P.finishPos, 3, 'big gold');
  Snd.beep(880, 0.2); setTimeout(() => Snd.beep(1320, 0.4), 220);
}
const camTmp = new T.Vector3(), lookTmp = new T.Vector3();
function updateCamera(dt) {
  const r = race, c = r.player, h = c.heading, mode = r.camMode;
  r.camH += wrapA(h - r.camH) * (1 - Math.exp(-dt * (mode === 2 ? 30 : 5)));
  const fx = Math.sin(r.camH), fz = Math.cos(r.camH);
  const [back, up, ahead, lup] = mode === 0 ? [8.2, 3.0, 7, 1.2] : mode === 1 ? [14, 5.2, 9, 1.4] : [-0.5, 1.35, 30, 1.1];
  if (r.state === 'intro') {
    const t = clamp(r.introT / 3.6, 0, 1), e = t * t * (3 - 2 * t); const lead = r.cars.reduce((m, o) => o.dist > m.dist ? o : m, r.cars[0]);
    const sc = lerp(lead.s + 30, c.s - 9, e), dc = lerp(-10, 0, e), hc = lerp(7, 3.2, e); r.tr.frame(sc, F2);
    camera.position.set(F2.x + F2.nx * dc, surfY(F2.b, dc) + hc, F2.z + F2.nz * dc);
    lookTmp.set(lerp(lead.pos[0], c.pos[0], e), c.pos[1] + 0.8, lerp(lead.pos[2], c.pos[2], e)); camera.up.set(0, 1, 0); camera.lookAt(lookTmp);
    r.camH = h; camera.fov = 55; camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); r.sky.position.copy(camera.position);
    r.sunL.position.set(c.pos[0] + r.sunDir.x * 200, c.pos[1] + r.sunDir.y * 200, c.pos[2] + r.sunDir.z * 200); r.sunL.target.position.set(c.pos[0], c.pos[1], c.pos[2]);
    return;
  }
  if (mode === 2) { const hf = Math.sin(h), hz = Math.cos(h); camTmp.set(c.pos[0] + hf * 0.3, c.pos[1] + c.mesh.userData.camY, c.pos[2] + hz * 0.3); lookTmp.set(c.pos[0] + hf * 30, c.pos[1] + 1.0 + (c.bank || 0) * 0, c.pos[2] + hz * 30); camera.position.copy(camTmp); }
  else {
    camTmp.set(c.pos[0] - fx * back, c.pos[1] + up, c.pos[2] - fz * back);
    if (!r.camInit) { camera.position.copy(camTmp); r.camInit = true; }
    camera.position.lerp(camTmp, 1 - Math.exp(-dt * 12));
    lookTmp.set(c.pos[0] + fx * ahead, c.pos[1] + lup, c.pos[2] + fz * ahead);
  }
  if (r.shake > 0) { camera.position.x += rnd(-1, 1) * r.shake * 0.4; camera.position.y += rnd(-1, 1) * r.shake * 0.3; r.shake = Math.max(0, r.shake - dt * 2.5); }
  const rollAmt = (c.bank || 0) * (mode === 2 ? 0.9 : 0.35);
  camera.up.set(Math.sin(rollAmt) * Math.cos(h), Math.cos(rollAmt), -Math.sin(rollAmt) * Math.sin(h)).normalize();
  camera.lookAt(lookTmp);
  const tf = 60 + clamp(c.v / 90, 0, 1.2) * 12 + (c.nitroOn ? 7 : 0);
  camera.fov = lerp(camera.fov, tf, 1 - Math.exp(-dt * 3)); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  r.sky.position.copy(camera.position);
  r.sunL.position.set(c.pos[0] + r.sunDir.x * 200, c.pos[1] + r.sunDir.y * 200, c.pos[2] + r.sunDir.z * 200); r.sunL.target.position.set(c.pos[0], c.pos[1], c.pos[2]);
  // speed streaks
  const sp = clamp((c.v - 55) / 35, 0, 1) * 0.35 + (c.nitroOn ? 0.35 : 0); const lp = r.lines.geometry.attributes.position.array, adv = c.v * 1.6 * dt;
  r.lines.material.opacity = sp; r.lines.material.color.set(c.nitroOn ? 0x7fd8ff : 0xffffff);
  r.lineSeed.forEach((q, i) => { q.z += adv; if (q.z > -1) { q.z = rnd(-45, -30); q.a = rnd(0, TAU); q.r = rnd(2.4, 6); } const x = Math.cos(q.a) * q.r, y = Math.sin(q.a) * q.r * 0.6; lp.set([x, y, q.z, x, y, q.z - 2.5 - c.v * 0.05], i * 6); });
  r.lines.geometry.attributes.position.needsUpdate = true;
  nfx.style.opacity = c.nitroOn ? 1 : 0;
  if (r.rain) { r.rain.position.set(camera.position.x, camera.position.y - 6, camera.position.z); const rpA = r.rain.geometry.attributes.position.array; for (let i = 0; i < rpA.length; i += 6) { rpA[i + 1] -= 32 * dt; rpA[i + 4] -= 32 * dt; if (rpA[i + 1] < -5) { rpA[i + 1] += 45; rpA[i + 4] += 45; } } r.rain.geometry.attributes.position.needsUpdate = true; }
}
const nfx = document.getElementById('nfx');
function cycleCam() { if (!race) return; race.camMode = (race.camMode + 1) % 3; race_cam = race.camMode; race.camInit = false; Snd.click(); }

/* ================= HUD ================= */
const hud = { pos: $('hPos'), lap: $('hLap'), time: $('hTime'), best: $('hBest'), spd: $('hSpd'), gear: $('hGear'), nitro: $('nFill'), dmg: $('dFill'), draft: $('hDraft'), board: $('hBoard') };
let mini = $('mini'), mctx = mini.getContext('2d'), mpath = null;
function buildMinimap(tr) {
  let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let i = 0; i < tr.N; i++) { x0 = Math.min(x0, tr.px[i]); x1 = Math.max(x1, tr.px[i]); z0 = Math.min(z0, tr.pz[i]); z1 = Math.max(z1, tr.pz[i]); }
  const W2 = mini.width, H2 = mini.height, sc = Math.min((W2 - 16) / (x1 - x0), (H2 - 16) / (z1 - z0));
  mpath = { sc, cx: (x0 + x1) / 2, cz: (z0 + z1) / 2, W2, H2 };
  mpath.p = (x, z) => [W2 / 2 - (x - mpath.cx) * sc, H2 / 2 + (z - mpath.cz) * sc];
  mpath.pts = []; for (let i = 0; i < tr.N; i += 6) mpath.pts.push(mpath.p(tr.px[i], tr.pz[i]));
}
let hudLastTxt = {};
function setTxt(el, k, v) { if (hudLastTxt[k] !== v) { hudLastTxt[k] = v; el.textContent = v; } }
function updateHUD() {
  const r = race, P = r.player, n = r.cars.length;
  if (r.mode === 'hotlap') setTxt(hud.pos, 'pos', 'HOT LAP'); else setTxt(hud.pos, 'pos', 'P' + P.place + '/' + n);
  setTxt(hud.lap, 'lap', 'LAP ' + clamp(P.lapsDone + 1, 1, r.laps) + '/' + r.laps);
  setTxt(hud.time, 'time', fmtTime(Math.max(0, r.raceT - (P.lapsDone >= 0 ? P.lapStart : 0)) || 0.001));
  setTxt(hud.best, 'best', 'BEST ' + (isFinite(P.best) ? fmtTime(P.best) : '--'));
  setTxt(hud.spd, 'spd', String(Math.round(P.v * 3.6)));
  setTxt(hud.gear, 'gear', String(P.gear));
  hud.nitro.style.width = (P.nitro * 100).toFixed(1) + '%';
  hud.dmg.style.width = (P.damage * 100).toFixed(1) + '%';
  hud.draft.classList.toggle('on', P.drafting && r.state === 'racing');
  $('bNitro').classList.toggle('ready', P.nitro > 0.25);
  // leaderboard (top 4 + player)
  if (r.mode !== 'hotlap' && r.order && (r.t * 4 | 0) !== r._lb) {
    r._lb = r.t * 4 | 0;
    const rows = r.order.slice(0, 4); if (!rows.includes(P)) rows.push(P);
    hud.board.innerHTML = rows.map(c => `<div class="${c.isPlayer ? 'me' : ''}"><b>${c.place}</b><i style="background:${c.look.paint}"></i>${c.isPlayer ? 'YOU' : c.name}</div>`).join('');
  }
  // minimap
  if (mpath) {
    const g = mctx, { W2, H2 } = mpath; g.clearRect(0, 0, W2, H2);
    g.lineWidth = 7; g.strokeStyle = 'rgba(255,255,255,.18)'; g.beginPath(); mpath.pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.stroke();
    g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,.65)'; g.stroke();
    const f0 = r.tr.frame(0, F2); const s0 = mpath.p(f0.x, f0.z); g.fillStyle = '#fff'; g.fillRect(s0[0] - 1, s0[1] - 5, 3, 10);
    r.cars.forEach(c => { if (c.isPlayer) return; const p = mpath.p(c.pos[0], c.pos[2]); g.fillStyle = c.look.paint; g.beginPath(); g.arc(p[0], p[1], 3.5, 0, TAU); g.fill(); g.strokeStyle = '#000'; g.lineWidth = 1; g.stroke(); });
    const p = mpath.p(P.pos[0], P.pos[2]); g.fillStyle = '#ffd34d'; g.beginPath(); g.arc(p[0], p[1], 5.5, 0, TAU); g.fill(); g.strokeStyle = '#000'; g.lineWidth = 2; g.stroke();
  }
}
let msgTimer = 0;
function showMsg(t, dur, cls) { const m = $('msg'); m.textContent = t; m.className = 'show ' + (cls || ''); msgTimer = dur; }

/* ================= UI / SCREENS ================= */
let screen = 'home';
function show(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.toggle('on', s.id === id)); screen = id;
  document.body.classList.toggle('inRace', id === 'hud' || id === 'pause' || id === 'results' || id === 'standings');
  if (id === 'home') { $('homeCash').textContent = fmtCash(save.cash); showGarageCar(save.sel); }
}
document.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { Snd.init(); Snd.click(); } }, true);
$('bQuick').onclick = () => openTracks('quick');
$('bHot').onclick = () => openTracks('hotlap');
$('bChamp').onclick = () => startChamp();
$('bGarage').onclick = () => openGarage();
$('bSettings').onclick = () => openSettings();
document.querySelectorAll('[data-back]').forEach(b => b.onclick = () => show(b.dataset.back));

/* garage */
let gIdx = 0;
function openGarage() { gIdx = Math.max(0, CARS.findIndex(c => c.id === save.sel)); renderGarage(); show('garage'); }
function bar(v) { return `<span class="bar"><span style="width:${clamp(v, 0, 1) * 100}%"></span></span>`; }
function upCost(spec, lvl) { return Math.round((1500 + spec.price * 0.12) * (lvl + 1) / 100) * 100; }
function renderGarage() {
  const spec = CARS[gIdx], owned = save.owned.includes(spec.id), u = upg(spec.id), st = statsFor(spec, u), lk = looks(spec.id);
  if (gCarId !== spec.id || true) showGarageCar(spec.id, lk);
  $('gCash').textContent = fmtCash(save.cash);
  $('gName').textContent = spec.name; $('gCls').textContent = spec.cls + '  •  ' + (gIdx + 1) + '/' + CARS.length;
  $('gStats').innerHTML = `<div>TOP SPEED <em>${Math.round(st.top * 3.6)} km/h</em>${bar((st.top - 70) / 30)}</div><div>ACCELERATION <em>${st.acc.toFixed(1)}</em>${bar((st.acc - 12) / 13)}</div><div>HANDLING <em>${(st.grip * 100).toFixed(0)}</em>${bar((st.grip - 0.85) / 0.6)}</div><div>NITRO <em>${(st.ncap * 3.2).toFixed(1)} s</em>${bar((st.ncap - 0.8) / 1.4)}</div>`;
  const act = $('gAct');
  if (!owned) { act.textContent = 'BUY  ' + fmtCash(spec.price); act.disabled = save.cash < spec.price; act.className = 'btn gold'; }
  else if (save.sel === spec.id) { act.textContent = '✓ SELECTED'; act.disabled = true; act.className = 'btn'; }
  else { act.textContent = 'SELECT'; act.disabled = false; act.className = 'btn gold'; }
  $('gCustom').style.display = owned ? '' : 'none';
  $('gLocked').style.display = owned ? 'none' : '';
  const sw = (arr, cur, key) => arr.map(c => `<button class="sw ${c === cur ? 'on' : ''}" style="background:${c}" data-${key}="${c}"></button>`).join('');
  $('gPaint').innerHTML = sw(PAINTS, lk.paint, 'paint'); $('gStripe').innerHTML = sw(PAINTS, lk.stripe, 'stripe');
  $('gNum').textContent = lk.num;
  const names = { e: 'ENGINE', t: 'TYRES', n: 'NITRO' };
  $('gUp').innerHTML = ['e', 't', 'n'].map(k => { const l = u[k], c = upCost(spec, l); return `<div class="up"><span>${names[k]}</span><span class="pips">${[0, 1, 2].map(i => `<i class="${i < l ? 'on' : ''}"></i>`).join('')}</span>${l >= 3 ? '<button class="btn sm" disabled>MAX</button>' : `<button class="btn sm gold" data-up="${k}" ${save.cash < c ? 'disabled' : ''}>${fmtCash(c)}</button>`}</div>`; }).join('');
}
$('gPrev').onclick = () => { gIdx = (gIdx + CARS.length - 1) % CARS.length; renderGarage(); };
$('gNext').onclick = () => { gIdx = (gIdx + 1) % CARS.length; renderGarage(); };
$('gAct').onclick = () => { const spec = CARS[gIdx]; if (!save.owned.includes(spec.id)) { if (save.cash >= spec.price) { save.cash -= spec.price; save.owned.push(spec.id); save.sel = spec.id; persist(); toast('Purchased ' + spec.name + '!'); } } else { save.sel = spec.id; persist(); } renderGarage(); };
$('garage').addEventListener('click', e => {
  const spec = CARS[gIdx], t = e.target;
  if (t.dataset.paint) { save.paint[spec.id] = t.dataset.paint; persist(); renderGarage(); }
  if (t.dataset.stripe) { save.stripe[spec.id] = t.dataset.stripe; persist(); renderGarage(); }
  if (t.dataset.up) { const u = upg(spec.id), k = t.dataset.up, c = upCost(spec, u[k]); if (save.cash >= c && u[k] < 3) { save.cash -= c; u[k]++; persist(); toast(({ e: 'Engine', t: 'Tyres', n: 'Nitro' })[k] + ' upgraded!'); renderGarage(); } }
});
$('gNumM').onclick = () => { const s = CARS[gIdx]; save.num[s.id] = (looks(s.id).num + 99) % 100; persist(); renderGarage(); };
$('gNumP').onclick = () => { const s = CARS[gIdx]; save.num[s.id] = (looks(s.id).num + 1) % 100; persist(); renderGarage(); };
canvas.addEventListener('pointerdown', e => { if (screen === 'garage' || screen === 'home') gDrag = { x: e.clientX, r: gRot }; });
addEventListener('pointermove', e => { if (gDrag) gRot = gDrag.r + (e.clientX - gDrag.x) * 0.01; });
addEventListener('pointerup', () => gDrag = null);
let toastT = 0; function toast(t) { const el = $('toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), 1800); }

/* tracks */
let tMode = 'quick', tSel = 0, tLaps = 5;
function openTracks(mode) {
  tMode = mode; $('tTitle').textContent = mode === 'hotlap' ? 'HOT LAP' : 'QUICK RACE';
  $('tLapsRow').style.display = mode === 'hotlap' ? 'none' : '';
  renderTracks(); show('tracks');
}
function renderTracks() {
  $('tList').innerHTML = TRACKS.map((t, i) => { const th = THEMES[t.theme]; const sky = '#' + new T.Color(th.skyTop).getHexString(), hor = '#' + new T.Color(th.skyBot).getHexString(); return `<button class="tcard ${i === tSel ? 'on' : ''}" data-t="${i}" style="background:linear-gradient(160deg,${sky},${hor})"><svg viewBox="0 0 100 50">${trackSvg(t)}</svg><b>${t.name}</b><span>${t.type} • ${trackLengthMi(t)} mi • ${t.bank}°</span><span class="rec">Record ${save.best[t.id] ? fmtTime(save.best[t.id]) : '--'}</span></button>`; }).join('');
  document.querySelectorAll('#tLaps button').forEach(b => b.classList.toggle('on', +b.dataset.l === tLaps));
  document.querySelectorAll('#tDiff button').forEach(b => b.classList.toggle('on', +b.dataset.d === save.settings.diff));
}
function trackSvg(t) {
  const S = t.straight, R = t.radius, sc = 90 / (S + 2 * R), w = S * sc, r = R * sc, bx = 50 - w / 2, cy = 25, bl = t.bulge * sc;
  return `<path d="M${bx},${cy - r} L${bx + w},${cy - r} A${r},${r} 0 0 1 ${bx + w},${cy + r} ${bl ? `Q${50},${cy + r + bl * 2} ${bx},${cy + r}` : `L${bx},${cy + r}`} A${r},${r} 0 0 1 ${bx},${cy - r}Z" fill="none" stroke="#fff" stroke-width="3.5" opacity=".9"/>`;
}
$('tList').addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (b) { tSel = +b.dataset.t; renderTracks(); } });
$('tLaps').addEventListener('click', e => { const b = e.target.closest('[data-l]'); if (b) { tLaps = +b.dataset.l; renderTracks(); } });
$('tDiff').addEventListener('click', e => { const b = e.target.closest('[data-d]'); if (b) { save.settings.diff = +b.dataset.d; persist(); renderTracks(); } });
$('tGo').onclick = () => { if (tMode === 'hotlap') startRace(tSel, 'hotlap', 3, []); else startRace(tSel, 'quick', tLaps, makeRoster()); };

function makeRoster(n = 7, dIdx = save.settings.diff, boost = 0) {
  const pi = CARS.findIndex(c => c.id === save.sel), diff = [0.92, 0.96, 0.995][dIdx];
  const names = [...DRIVERS].sort(() => Math.random() - 0.5);
  const lanes = [-5, -2, 1, 4, -4, 0, 3];
  return Array.from({ length: n }, (_, i) => {
    const ci = clamp(pi + boost + Math.floor(rnd(-1, 2)), 0, CARS.length - 1), sp = CARS[ci];
    const paint = Math.random() < 0.5 ? sp.color : PAINTS[(Math.random() * PAINTS.length) | 0];
    let stripe = PAINTS[(Math.random() * PAINTS.length) | 0]; if (stripe === paint) stripe = '#ffffff';
    const lvl = Math.min(3, Math.floor(rnd(0, 1.4) + dIdx * 0.6));
    return { name: names[i], carId: sp.id, look: { paint, stripe, num: (Math.random() * 98 + 2) | 0 }, up: { e: lvl, t: lvl, n: lvl }, skill: diff * (n === 1 ? 1.0 : rnd(0.965, 1.005)), lane: n === 1 ? -3.2 : lanes[i] };
  });
}

/* career */
let careerIdx = -1;
const starsOf = i => save.career[i] || 0;
function openCareer() {
  const total = CAREER.reduce((a, _, i) => a + starsOf(i), 0);
  $('kStars').textContent = '★ ' + total + '/' + CAREER.length * 3;
  $('kList').innerHTML = CAREER.map((e, i) => { const lock = i > 0 && starsOf(i - 1) < 1, st = starsOf(i), t = TRACKS[e.t], th = THEMES[t.theme];
    return `<button class="kcard ${lock ? 'lock' : ''}" data-k="${i}" ${lock ? 'disabled' : ''} style="background:linear-gradient(160deg,#${new T.Color(th.skyTop).getHexString()},#${new T.Color(th.skyBot).getHexString()})"><span class="kn">${i + 1}</span><b>${e.n}</b><span>${t.name} • ${e.l} laps${e.duel ? ' • 1v1' : ''}</span><span>${['Easy', 'Normal', 'Hard'][e.d]} • ${fmtCash(e.b)}</span><span class="stars">${lock ? '🔒 Get 1★ in event ' + i : '★★★'.slice(0, st) + '<em>' + '★★★'.slice(0, 3 - st) + '</em>'}</span></button>`; }).join('');
  show('career');
}
$('kList').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b || b.disabled) return; careerIdx = +b.dataset.k; const ev = CAREER[careerIdx]; startRace(ev.t, 'career', ev.l, makeRoster(ev.duel ? 1 : 7, ev.d, ev.duel ? 2 : 0)); });
$('bCareer').onclick = () => openCareer();

/* daily reward */
const dayKey = d => d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
function checkDaily() {
  const today = dayKey(new Date()), dl = save.daily; if (dl.last === today) return;
  const y = new Date(); y.setDate(y.getDate() - 1); const streak = dl.last === dayKey(y) ? (dl.streak % 7) + 1 : 1;
  const amt = d => d === 7 ? 5000 : 500 * d;
  $('dDays').innerHTML = [1, 2, 3, 4, 5, 6, 7].map(d => `<div class="dday ${d < streak ? 'got' : d === streak ? 'now' : ''}"><small>DAY ${d}</small><b>${fmtCash(amt(d))}</b>${d === 7 ? '<i>🏆</i>' : ''}</div>`).join('');
  $('dGo').onclick = () => { save.cash += amt(streak); save.daily = { last: today, streak }; persist(); show('home'); toast('+' + fmtCash(amt(streak)) + ' daily bonus!'); confetti(); };
  $('dTitle').textContent = 'DAILY BONUS — DAY ' + streak; show('daily');
}
function confetti() {
  const box = $('confetti'); box.innerHTML = ''; const cols = ['#ffd34d', '#ff3b3b', '#48ff7a', '#62e0ff', '#ff7ad9', '#ffffff'];
  for (let i = 0; i < 90; i++) { const d = document.createElement('i'); d.style.cssText = `left:${Math.random() * 100}%;background:${cols[i % 6]};animation-delay:${Math.random() * 0.8}s;animation-duration:${2 + Math.random() * 1.8}s;transform:rotate(${Math.random() * 360}deg)`; box.appendChild(d); }
  box.classList.remove('on'); void box.offsetWidth; box.classList.add('on'); setTimeout(() => box.classList.remove('on'), 4200);
}

/* settings */
function openSettings() { renderSettings(); show('settings'); }
const SETS = [
  { k: 'steer', label: 'Steering', opts: [['buttons', 'Buttons'], ['tilt', 'Tilt phone']] },
  { k: 'invertTilt', label: 'Invert tilt', opts: [[0, 'Off'], [1, 'On']] },
  { k: 'autoGas', label: 'Auto accelerate', opts: [[1, 'On'], [0, 'Off']] },
  { k: 'assist', label: 'Steering assist', opts: [[0, 'Off'], [1, 'Medium'], [2, 'High']] },
  { k: 'diff', label: 'Difficulty', opts: [[0, 'Easy'], [1, 'Normal'], [2, 'Hard']] },
  { k: 'quality', label: 'Graphics', opts: [[0, 'Fast'], [1, 'High']] },
  { k: 'sound', label: 'Sound', opts: [[1, 'On'], [0, 'Off']] },
];
function renderSettings() {
  $('sList').innerHTML = SETS.map(s => `<div class="srow"><span>${s.label}</span><div class="chips">${s.opts.map(([v, l]) => `<button class="chip ${save.settings[s.k] === v ? 'on' : ''}" data-sk="${s.k}" data-sv="${v}">${l}</button>`).join('')}</div></div>`).join('') +
    `<div class="srow"><span>Progress</span><div class="chips"><button class="chip" id="sReset">Reset all</button></div></div>`;
  $('sReset').onclick = e => { const b = e.target; if (b.dataset.arm) { try { localStorage.removeItem(SAVE_KEY); } catch (er) { } location.reload(); } else { b.dataset.arm = 1; b.textContent = 'Tap again to reset'; b.classList.add('on'); } };
}
$('sList').addEventListener('click', e => {
  const b = e.target.closest('[data-sk]'); if (!b) return; const k = b.dataset.sk; let v = b.dataset.sv; if (k !== 'steer') v = +v;
  save.settings[k] = v; persist(); if (k === 'steer' && v === 'tilt') enableTilt(); if (k === 'quality') applyQuality(); if (k === 'sound') Snd.setMute(); renderSettings();
});

/* race start / end */
let champ = null;
function startRace(trackIdx, mode, laps, roster) {
  show('loading');
  setTimeout(() => {
    buildRace(trackIdx, mode, laps, roster);
    document.body.classList.toggle('touch', isTouch);
    document.body.classList.toggle('autogas', !!save.settings.autoGas);
    document.body.classList.toggle('tiltsteer', save.settings.steer === 'tilt' && isTouch);
    tiltZero = null; hudLastTxt = {}; $('hBoard').style.display = mode === 'hotlap' ? 'none' : '';
    show('hud'); Snd.init();
    if (isTouch && innerHeight > innerWidth) toast('Tip: rotate your phone for a wider view');
  }, 30);
}
function togglePause() {
  if (!race || race.state === 'results') return;
  race.paused = !race.paused; show(race.paused ? 'pause' : 'hud'); if (race.paused) Snd.stopEngine();
}
addEventListener('pointerdown', () => { if (race && race.state === 'intro') race.introT = 9; });
addEventListener('keydown', () => { if (race && race.state === 'intro') race.introT = 9; });
$('bPause').onclick = togglePause; $('bCam').onclick = cycleCam;
$('pResume').onclick = togglePause;
$('pRestart').onclick = () => { const r = race; startRace(r.trackIdx, r.mode, r.laps, r.rosterRef); };
$('pQuit').onclick = () => { champ = null; endRaceToHome(); };
function endRaceToHome() { Snd.stopEngine(); if (race) { disposeObj(race.scene); race = null; } renderer.toneMappingExposure = 1; show('home'); }
document.addEventListener('visibilitychange', () => { if (document.hidden && race && !race.paused && race.state !== 'results' && screen === 'hud') togglePause(); if (document.hidden) Snd.stopEngine(); });

function showResults() {
  const r = race; r.state = 'results'; Snd.stopEngine(); const P = r.player; $('msg').className = ''; msgTimer = 0;
  let prize = 0, html = '';
  if (r.mode === 'hotlap') {
    const laps = 3; prize = 500 * laps; const rec = save.best[r.cfg.id] && Math.abs(save.best[r.cfg.id] - P.best) < 1e-6; if (rec) prize += 2000;
    html = `<div class="big">${fmtTime(P.best)}</div><p>Best lap at ${r.cfg.name}${rec ? ' — <b class="g">Track record!</b>' : ''}</p>`;
  } else {
    const list = r.order;
    prize = Math.round(PRIZES[P.place - 1] * r.cfg.mult); const clean = P.damage < 0.1; if (clean) prize += 1000;
    html = `<div class="big">P${P.place}<small>/${list.length}</small></div><table>${list.map(c => { const gap = c.finished ? (c.finishPos === 1 ? fmtTime(c.finishT) : '+' + (c.finishT - list[0].finishT).toFixed(2) + 's') : '+' + Math.max(1, Math.round((list[0].dist - c.dist) / 1)).toString() + ' m'; return `<tr class="${c.isPlayer ? 'me' : ''}"><td>${c.place}</td><td><i style="background:${c.look.paint}"></i>${c.isPlayer ? 'YOU' : c.name}</td><td>${carById(c.carId).name}</td><td>${gap}</td></tr>`; }).join('')}</table>${clean ? '<p class="g">Clean race bonus +$1,000</p>' : ''}`;
    save.races++; if (P.place === 1) save.wins++;
  }
  if (r.mode === 'career') {
    const ev = CAREER[careerIdx], pl = P.place, st = ev.duel ? (pl === 1 ? 3 : 0) : pl === 1 ? 3 : pl <= 3 ? 2 : pl <= 6 ? 1 : 0, old = starsOf(careerIdx);
    let bonus = 0; if (st > old) { bonus = Math.round(ev.b * (st - old) / 3); save.career[careerIdx] = st; }
    prize += bonus;
    html += `<div class="stars big3">${'★★★'.slice(0, st)}<em>${'★★★'.slice(0, 3 - st)}</em></div>${bonus ? `<p class="g">Career bonus +${fmtCash(bonus)}</p>` : ''}${st === 0 ? '<p>Finish in the top 6 (win a duel) to earn a star.</p>' : ''}`;
  }
  if (P.place === 1 && r.mode !== 'hotlap') confetti();
  save.cash += prize; persist();
  $('rTitle').textContent = r.mode === 'hotlap' ? 'HOT LAP' : (champ ? `ROUND ${champ.round + 1}/${TRACKS.length} — ${r.cfg.name}` : r.mode === 'career' ? 'CAREER — ' + CAREER[careerIdx].n : r.cfg.name);
  $('rBody').innerHTML = html + `<div class="prize">+${fmtCash(prize)}</div>`;
  $('rNext').textContent = champ ? 'STANDINGS' : r.mode === 'career' ? 'CAREER ▶' : 'RACE AGAIN';
  show('results');
}
$('rNext').onclick = () => { if (champ) champStandings(); else if (race.mode === 'career') { endRaceToHome(); openCareer(); } else { const r = race; startRace(r.trackIdx, r.mode, r.laps, r.mode === 'hotlap' ? [] : makeRoster()); } };
$('rGarage').onclick = () => { champ = null; endRaceToHome(); openGarage(); };
$('rHome').onclick = () => { champ = null; endRaceToHome(); };

function startChamp() {
  champ = { round: 0, roster: makeRoster(), pts: {} };
  champ.roster.forEach(d => champ.pts[d.name] = 0); champ.pts.YOU = 0;
  $('cBody').innerHTML = `<p>4 rounds • 5 laps each • points 25-20-16-13-11-10-9-8</p><ol>${TRACKS.map(t => `<li>${t.name} <small>${t.type}</small></li>`).join('')}</ol><p class="g">Champion bonus: $25,000</p>`;
  $('cGo').textContent = 'START ROUND 1'; $('cGo').onclick = () => startRace(0, 'champ', 5, champ.roster); $('cHome').style.display = '';
  show('standings');
}
function champStandings() {
  const r = race; r.order.forEach((c, i) => { champ.pts[c.isPlayer ? 'YOU' : c.name] += POINTS[i] || 0; });
  champ.round++;
  const tab = Object.entries(champ.pts).sort((a, b) => b[1] - a[1]);
  const done = champ.round >= TRACKS.length; let extra = '';
  if (done) { const myPos = tab.findIndex(e => e[0] === 'YOU') + 1; if (myPos === 1) { save.cash += 25000; persist(); extra = '<p class="g big2">🏆 CHAMPION! +$25,000</p>'; } else extra = `<p>You finished P${myPos} in the championship.</p>`; }
  $('cBody').innerHTML = `${extra}<table>${tab.map(([n, p], i) => `<tr class="${n === 'YOU' ? 'me' : ''}"><td>${i + 1}</td><td>${n}</td><td>${p} pts</td></tr>`).join('')}</table>`;
  if (done) { $('cGo').textContent = 'FINISH'; $('cGo').onclick = () => { champ = null; endRaceToHome(); }; }
  else { const ti = champ.round; $('cGo').textContent = `ROUND ${ti + 1}: ${TRACKS[ti].name.toUpperCase()}`; $('cGo').onclick = () => startRace(ti, 'champ', 5, champ.roster); }
  $('cHome').style.display = done ? 'none' : '';
  show('standings');
}
$('cHome').onclick = () => { champ = null; endRaceToHome(); };

/* ================= MAIN LOOP ================= */
addEventListener('resize', () => { renderer.setSize(innerWidth, innerHeight, false); gCam.aspect = innerWidth / innerHeight; gCam.updateProjectionMatrix(); });
let last = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  let dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (msgTimer > 0) { msgTimer -= dt; if (msgTimer <= 0) $('msg').className = ''; }
  if (race && (screen === 'hud' || screen === 'results' || screen === 'standings' || screen === 'pause')) {
    if (!race.paused && screen !== 'standings') updateRace(dt);
    updateCamera(dt); if (screen === 'hud') updateHUD();
    renderer.render(race.scene, camera);
  } else {
    if (!gDrag) gRot += dt * 0.35; if (gCar) gCar.rotation.y = gRot;
    const narrow = innerWidth < innerHeight;
    const off = screen === 'garage' ? (narrow ? 0 : 1.6) : 0;
    gCam.position.set(narrow ? 9.5 : 7.5, narrow ? 4.2 : 2.8, narrow ? 10.5 : 8.2); gCam.aspect = innerWidth / innerHeight; gCam.fov = narrow ? 48 : 36; gCam.updateProjectionMatrix();
    gCam.lookAt(-off * 0.6, narrow && screen === 'garage' ? -3.2 : 0.55, off * 0.6);
    renderer.toneMappingExposure = 1;
    renderer.render(gScene, gCam);
  }
}
gCam.aspect = innerWidth / innerHeight; gCam.updateProjectionMatrix();
show('home'); requestAnimationFrame(frame); setTimeout(checkDaily, 600);
window.otBack = () => {
  if (screen === 'hud') { togglePause(); return true; }
  if (screen === 'pause') { togglePause(); return true; }
  if (['results', 'standings', 'loading'].includes(screen)) { champ = null; endRaceToHome(); return true; }
  if (screen !== 'home') { show('home'); return true; }
  return false;
};
window.__ot = { get race() { return race; }, startRace, makeRoster, save, show, sim(n, dt) { for (let i = 0; i < n; i++) updateRace(dt); }, keys, touch };
})();
