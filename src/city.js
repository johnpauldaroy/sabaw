// Builds a stretch of Iloilo City from a route file. Streets, buildings, rivers, street names and
// landmark positions are traced from OpenStreetMap; heights, colours and shops are invented.
import * as THREE from 'three';

export const ROAD = 7;        // half width of the main road
export const WALK = 9.4;      // outer edge of the sidewalk
const C = h => new THREE.Color(h);
export const rng = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// ---------- Mesher: collects quads and small shapes into one mesh ----------
export class Mesher {
  constructor() { this.p = []; this.n = []; this.u = []; this.c = []; }
  tri(a, b, c, n, ua, ub, uc, ca, cb, cc) {
    const e = [b[0]-a[0], b[1]-a[1], b[2]-a[2]], f = [c[0]-a[0], c[1]-a[1], c[2]-a[2]];
    const g = [e[1]*f[2]-e[2]*f[1], e[2]*f[0]-e[0]*f[2], e[0]*f[1]-e[1]*f[0]];
    if (g[0]*n[0] + g[1]*n[1] + g[2]*n[2] < 0) { [b, c] = [c, b]; [ub, uc] = [uc, ub]; [cb, cc] = [cc, cb]; }
    this.p.push(...a, ...b, ...c); this.n.push(...n, ...n, ...n); this.u.push(...ua, ...ub, ...uc);
    for (const k of [ca, cb, cc]) this.c.push(k.r, k.g, k.b);
  }
  // corners in order: bottom-left, bottom-right, top-right, top-left
  quad(a, b, c, d, n, uv, lo, hi = lo) {
    this.tri(a, b, c, n, uv[0], uv[1], uv[2], lo, lo, hi);
    this.tri(a, c, d, n, uv[0], uv[2], uv[3], lo, hi, hi);
  }
  mesh(mat) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    return new THREE.Mesh(g, mat);
  }
}
const UV = (w = 1, h = 1) => [[0, 0], [w, 0], [w, h], [0, h]];

// ---------- The look: rounded toy shapes, three-step shading, ink outlines ----------
export function rounded(w, h, d, r, seg = 1) { r = Math.min(r, w/2, h/2, d/2); const n = seg * 2 + 1, g = new THREE.BoxGeometry(1, 1, 1, n, n, n).toNonIndexed(), p = g.attributes.position, m = g.attributes.normal, b = [w/2-r, h/2-r, d/2-r], half = .5 / n, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { const q = [p.getX(i), p.getY(i), p.getZ(i)], s = q.map(Math.sign); v.set(...q.map((t, j) => Math.abs(t) < .4999 ? t - s[j] * half : t - s[j] * half)); v.normalize(); p.setXYZ(i, b[0]*s[0] + v.x*r, b[1]*s[1] + v.y*r, b[2]*s[2] + v.z*r); m.setXYZ(i, v.x, v.y, v.z); } return g; }
const ramp = new THREE.DataTexture(new Uint8Array([120, 190, 255]), 3, 1, THREE.RedFormat); ramp.needsUpdate = true;
export const toon = (o = {}) => new THREE.MeshToonMaterial({ gradientMap: ramp, vertexColors: true, ...o });
export function ink(k = 1) { const m = new THREE.MeshBasicMaterial({ color: '#2b1a14', side: THREE.BackSide }); m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', `float inkD = -(modelViewMatrix * vec4(position, 1.)).z; vec3 transformed = position + normal * clamp(inkD * .0024, .011, .05) * ${k.toFixed(2)};`); }; m.customProgramCacheKey = () => 'ink' + k; return m; }

// ---------- Kit: merges any geometries with flat colours (vehicles, people, landmarks) ----------
export const solid = new THREE.MeshLambertMaterial({ vertexColors: true });
export class Kit {
  constructor() { this.p = []; this.n = []; this.c = []; this.o = [0, 0, 0]; }
  add(g, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1) { x += this.o[0]; y += this.o[1]; z += this.o[2];
    const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)),
      Array.isArray(s) ? new THREE.Vector3(...s) : new THREE.Vector3(s, s, s));
    const q = (g.index ? g.toNonIndexed() : g.clone()).applyMatrix4(m); // keeps each shape's own normals, so curves stay smooth
    const a = q.attributes.position.array, b = q.attributes.normal.array, k = C(color);
    for (let i = 0; i < a.length; i++) { this.p.push(a[i]); this.n.push(b[i]); }
    for (let i = 0; i < a.length / 3; i++) this.c.push(k.r, k.g, k.b);
    return this;
  }
  box(w, h, d, color, x, y, z, rx, ry, rz) { return this.add(new THREE.BoxGeometry(w, h, d), color, x, y, z, rx, ry, rz); }
  rbox(w, h, d, r, color, x, y, z, rx, ry, rz) { return this.add(rounded(w, h, d, r), color, x, y, z, rx, ry, rz); }
  cap(r, l, color, x, y, z, rx, ry, rz) { return this.add(new THREE.CapsuleGeometry(r, l, 4, 10), color, x, y, z, rx, ry, rz); }
  cyl(r1, r2, h, n, color, x, y, z, rx, ry, rz) { return this.add(new THREE.CylinderGeometry(r1, r2, h, n), color, x, y, z, rx, ry, rz); }
  ball(r, color, x, y, z, s = 1, d = 1) { return this.add(new THREE.IcosahedronGeometry(r, d), color, x, y, z, 0, 0, 0, s); }
  geo() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    return g;
  }
  mesh() { const m = new THREE.Mesh(this.geo(), solid); m.castShadow = true; return m; }
}

// ---------- Canvas textures ----------
function canvas(w, h, draw, rep) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
// one window: recess, frame, glass that reflects the sky, curtain, sill and the stain under it
function win(x, a, b, w, h, o = {}) { const f = (X, Y, W, H, k) => { x.fillStyle = k; x.fillRect(X, Y, W, H); }, seed = rng(((a * 7 + b * 13 + w) | 0) + 11); f(a - 2, b - 2, w + 4, h + 4, '#00000030'); f(a, b, w, h, o.frame || '#d5d2ca'); const n = o.n || 2, pw = (w - 2) / n;
  for (let i = 0; i < n; i++) { const X = a + 1.2 + i * pw, W = pw - 1.4, Y = b + 1.4, H = h - 2.8, g = x.createLinearGradient(X, Y, X + W * .6, Y + H); g.addColorStop(0, o.top || '#7f97a1'); g.addColorStop(.45, '#39474d'); g.addColorStop(1, '#1b2225'); x.fillStyle = g; x.fillRect(X, Y, W, H); if (o.curtain && seed() < .6) { const q = pick2(seed, ['#c9b79a', '#a9b7a8', '#c08e86', '#b7bcc4']); x.globalAlpha = .55; f(X, Y, W * (.35 + seed() * .5), H, q); x.globalAlpha = .25; for (let k = 0; k < 5; k++) f(X + k * W * .15, Y, .7, H, '#000'); x.globalAlpha = 1; } if (o.jal) for (let k = 0; k < H / 3; k++) { f(X, Y + k * 3, W, 1.2, '#aebbbd90'); f(X, Y + k * 3 + 1.2, W, .7, '#0d121480'); } x.fillStyle = '#ffffff20'; x.beginPath(); x.moveTo(X + W * .15, Y + H); x.lineTo(X + W * .5, Y); x.lineTo(X + W * .72, Y); x.lineTo(X + W * .37, Y + H); x.fill(); }
  f(a, b, w, 3, '#00000050'); if (o.grille) { x.strokeStyle = o.grille; x.lineWidth = .9; for (let k = 0; k <= w; k += 5) { x.beginPath(); x.moveTo(a + k, b); x.lineTo(a + k, b + h); x.stroke(); } for (let k = 0; k <= h; k += h / 3) { x.beginPath(); x.moveTo(a, b + k); x.lineTo(a + w, b + k); x.stroke(); } }
  f(a - 3, b + h, w + 6, 3, '#c5c0b5'); f(a - 3, b + h + 3, w + 6, 2, '#00000035'); for (let k = 0; k < 6; k++) { const g = x.createLinearGradient(0, b + h + 4, 0, 128); g.addColorStop(0, '#3a342c38'); g.addColorStop(1, '#3a342c00'); x.fillStyle = g; x.fillRect(a - 3 + seed() * (w + 4), b + h + 4, 1 + seed() * 2.4, 124 - b - h); } }
const pick2 = (r, a) => a[Math.floor(r() * a.length)];
const wallBase = (x, k = '#f2efe8') => { x.fillStyle = k; x.fillRect(0, 0, 128, 128); x.fillStyle = '#0000001c'; x.fillRect(0, 126.4, 128, 1.6); };
const ac = (x, a, b) => { x.fillStyle = '#00000038'; x.fillRect(a + 2, b + 3, 25, 17); x.fillStyle = '#d9d8d1'; x.fillRect(a, b, 25, 17); x.fillStyle = '#7e8382'; x.beginPath(); x.arc(a + 9, b + 8.5, 6.6, 0, 7); x.fill(); x.strokeStyle = '#4e5352'; x.lineWidth = .7; for (let i = 1; i < 6; i += 1.6) { x.beginPath(); x.arc(a + 9, b + 8.5, i, 0, 7); x.stroke(); } x.fillStyle = '#5b493630'; x.fillRect(a + 4, b + 17, 5, 126 - b); };
const facades = [
  // sliding windows with a concrete canopy
  x => { wallBase(x); win(x, 20, 38, 88, 50, { n: 4, curtain: 1 }); x.fillStyle = '#d3cec3'; x.fillRect(12, 24, 104, 7); x.fillStyle = '#00000048'; x.fillRect(12, 31, 104, 8); },
  // grilles and an aircon
  x => { wallBase(x, '#efece4'); win(x, 12, 32, 58, 56, { n: 2, grille: '#e9e6de', curtain: 1 }); win(x, 88, 34, 24, 22, { n: 1, jal: 1 }); ac(x, 87, 66); },
  // balcony with a low wall and plants, as on Luna Street
  x => { wallBase(x, '#ebe7de'); x.fillStyle = '#2a2d2e'; x.fillRect(4, 16, 120, 78); win(x, 14, 26, 44, 66, { n: 2, curtain: 1 }); win(x, 72, 26, 42, 50, { n: 2, curtain: 1 }); const g = x.createLinearGradient(0, 16, 0, 60); g.addColorStop(0, '#000000b0'); g.addColorStop(1, '#00000000'); x.fillStyle = g; x.fillRect(4, 16, 120, 46); x.fillStyle = '#e6e1d6'; x.fillRect(0, 80, 128, 26); x.fillStyle = '#ffffff70'; x.fillRect(0, 80, 128, 2.4); x.fillStyle = '#00000038'; x.fillRect(0, 106, 128, 7); const r = rng(71); for (let i = 0; i < 90; i++) { x.fillStyle = pick2(r, ['#3f6431', '#5b8142', '#2e4a26', '#7a9a52']); x.beginPath(); x.ellipse(20 + r() * 60, 78 + r() * 11 - Math.abs(r() - .5) * 8, 3.4, 1.4, r() * 3, 0, 7); x.fill(); } },
  // older house: timber upper floor with capiz panes
  x => { wallBase(x, '#d9cbb4'); x.fillStyle = '#00000014'; for (let i = 0; i < 128; i += 8) x.fillRect(i, 0, .9, 128); x.fillStyle = '#4d3829'; x.fillRect(8, 24, 112, 72); const r = rng(9); for (let i = 0; i < 12; i++) for (let j = 0; j < 7; j++) { x.fillStyle = pick2(r, ['#cfc6ad', '#ded6bf', '#b9b199', '#e8e1cc', '#8f8a78']); x.fillRect(11 + i * 9, 27 + j * 9.6, 7.8, 8.4); } x.fillStyle = '#4d3829'; for (const a of [36, 63, 90]) x.fillRect(a, 24, 3, 72); x.fillStyle = '#6a4d37'; x.fillRect(2, 96, 124, 5); x.fillRect(2, 18, 124, 6); x.fillStyle = '#00000040'; x.fillRect(2, 101, 124, 4); },
  // Calle Real: arched windows, pilasters and mouldings
  (x) => { x.fillStyle = '#fffaf0'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#e4d8c0'; x.fillRect(0, 0, 128, 9); x.fillRect(0, 116, 128, 12); x.fillStyle = '#efe5d0'; x.fillRect(0, 9, 12, 107); x.fillRect(116, 9, 12, 107); x.fillStyle = '#2b1a1422'; x.fillRect(12, 9, 3, 107); x.fillRect(0, 9, 128, 3);
    x.fillStyle = '#e4d8c0'; x.beginPath(); x.arc(64, 52, 35, Math.PI, 0); x.lineTo(99, 104); x.lineTo(29, 104); x.fill(); x.fillStyle = '#2f5a56'; x.beginPath(); x.arc(64, 52, 28, Math.PI, 0); x.lineTo(92, 100); x.lineTo(36, 100); x.fill(); x.strokeStyle = '#f7efdc'; x.lineWidth = 4; for (const a of [50, 64, 78]) { x.beginPath(); x.moveTo(a, 28); x.lineTo(a, 100); x.stroke(); } x.beginPath(); x.moveTo(36, 54); x.lineTo(92, 54); x.stroke(); x.fillStyle = '#cbbb9a'; x.fillRect(24, 100, 80, 6); x.fillStyle = '#e4d8c0'; x.fillRect(58, 12, 12, 12); },
  // Diversion Road: glass and white bands
  (x) => { x.fillStyle = '#f4f6f5'; x.fillRect(0, 0, 128, 128); const g = x.createLinearGradient(0, 14, 128, 108); g.addColorStop(0, '#8fc4d2'); g.addColorStop(.5, '#4f8fa6'); g.addColorStop(1, '#2f6379'); x.fillStyle = g; x.fillRect(0, 14, 128, 94); x.fillStyle = '#ffffff55'; x.beginPath(); x.moveTo(20, 108); x.lineTo(70, 14); x.lineTo(92, 14); x.lineTo(42, 108); x.fill(); x.fillStyle = '#e3e8e8'; for (const a of [0, 42, 85]) x.fillRect(a, 14, 3, 94); x.fillRect(0, 60, 128, 3); }
];
function extra(x, i) { if (i < 4) { const r = rng(300 + i * 17); for (let k = 0; k < 9; k++) { const X = r() * 124, l = 20 + r() * 70, q = x.createLinearGradient(0, 0, 0, l); q.addColorStop(0, '#3d372e26'); q.addColorStop(1, '#3d372e00'); x.fillStyle = q; x.fillRect(X, 0, 1.5 + r() * 6, l); } return; } const sh = (a, b, w, h, c) => { x.fillStyle = c; x.fillRect(a, b, w, h); };
  if (i === 0) { sh(24, 96, 82, 5, '#2b1a1433'); sh(22, 24, 84, 4, '#c9bfae'); sh(22, 28, 84, 3, '#2b1a1426'); for (let k = 0; k < 4; k++) { sh(30 + k * 18, 86, 13, 9, '#b8583a'); x.fillStyle = k % 2 ? '#5a9a44' : '#77b04f'; x.beginPath(); x.arc(36 + k * 18, 82, 8, 0, 7); x.fill(); x.fillStyle = '#ef6aa0'; x.beginPath(); x.arc(33 + k * 18, 79, 2.2, 0, 7); x.fill(); } }
  if (i === 1) { sh(10, 26, 58, 5, '#c9bfae'); sh(10, 88, 58, 5, '#cfc6b4'); x.fillStyle = '#e8a1b0'; x.beginPath(); x.moveTo(16, 32); x.quadraticCurveTo(24, 60, 16, 86); x.lineTo(28, 86); x.quadraticCurveTo(34, 60, 38, 32); x.fill(); sh(78, 86, 38, 3, '#2b1a1430'); for (let k = 0; k < 5; k++) sh(84 + k * 4, 66, 2, 14, '#5e6463'); }
  if (i === 2) { sh(0, 30, 128, 6, '#d8cfbf'); sh(0, 36, 128, 4, '#2b1a1440'); sh(0, 95, 128, 4, '#2b1a1422'); sh(30, 38, 26, 14, '#e9d9b0'); sh(76, 38, 30, 9, '#e9d9b0'); }
  if (i === 3) { sh(8, 20, 112, 6, '#8a6244'); sh(8, 96, 112, 5, '#8a6244'); sh(12, 101, 104, 3, '#2b1a1430'); for (let k = 0; k < 8; k++) sh(14 + k * 13.4, 104, 5, 13, '#7d573c'); }
  const g = x.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, '#2b1a1412'); g.addColorStop(.12, '#2b1a1400'); g.addColorStop(1, '#2b1a1408'); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  const r = rng(300 + i * 17); for (let k = 0; k < 9; k++) { const X = r() * 124, Y = r() * 40, l = 30 + r() * 60, q = x.createLinearGradient(0, Y, 0, Y + l); q.addColorStop(0, '#4b433a30'); q.addColorStop(1, '#4b433a00'); x.fillStyle = q; x.fillRect(X, Y, 2 + r() * 5, l); } }
const SHOPS = 4;
function shopTex() {
  return canvas(1024, 256, x => {
    const done = () => { for (let i = 0; i < 4; i++) { const g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#0c0806c8'); g.addColorStop(.3, '#0c080660'); g.addColorStop(.75, '#0c080614'); g.addColorStop(1, '#0c080640'); x.fillStyle = g; x.fillRect(i * 256, 0, 256, 256); x.fillStyle = '#b5aea0'; x.fillRect(i * 256, 0, 7, 256); x.fillRect(i * 256 + 249, 0, 7, 256); x.fillStyle = '#00000055'; x.fillRect(i * 256 + 7, 0, 4, 256); } grain(x, 1024, 256, 26, 88, 60); };
    const goods = ['#e4572e', '#f3c53c', '#2f8f83', '#f7f3e8', '#3d6fb4', '#d8447a'];
    x.fillStyle = '#4b382c'; x.fillRect(0, 0, 256, 256); // sari-sari
    for (let j = 0; j < 4; j++) { x.fillStyle = '#7a5c44'; x.fillRect(8, 60 + j * 38, 240, 5); for (let i = 0; i < 14; i++) { x.fillStyle = goods[(i * 3 + j * 5) % 6]; x.fillRect(12 + i * 17, 36 + j * 38, 12, 24); } }
    for (let i = 0; i < 9; i++) { x.fillStyle = goods[i % 6]; x.fillRect(16 + i * 27, 0, 14, 28); } x.fillStyle = '#c9b394'; x.fillRect(0, 206, 256, 50);
    x.strokeStyle = '#d9d4c8'; x.lineWidth = 2; for (let i = 0; i < 12; i++) { x.beginPath(); x.moveTo(i * 23, 30); x.lineTo(i * 23, 206); x.stroke(); }
    x.fillStyle = '#a9b3b1'; x.fillRect(256, 0, 256, 256); for (let j = 0; j < 20; j++) { x.fillStyle = j % 2 ? '#98a3a1' : '#bcc5c3'; x.fillRect(264, 14 + j * 11, 240, 8); } x.fillStyle = '#d64a2b'; x.font = 'bold 40px sans-serif'; x.fillText('NO PARKING', 268, 140); // shutter
    x.fillStyle = '#e7ddc8'; x.fillRect(512, 0, 256, 256); x.fillStyle = '#ffdf9c'; x.fillRect(524, 20, 232, 120); x.fillStyle = '#c98a45'; for (let i = 0; i < 8; i++) for (let j = 0; j < 3; j++) { x.beginPath(); x.ellipse(542 + i * 28, 52 + j * 36, 11, 7, 0, 0, 7); x.fill(); } x.fillStyle = '#fff'; x.fillRect(524, 140, 232, 116); x.fillStyle = '#d64a2b'; x.fillRect(524, 160, 232, 14); // bakery
    x.fillStyle = '#5b2c20'; x.fillRect(768, 0, 256, 256); x.fillStyle = '#ffcf7a'; x.fillRect(780, 12, 232, 90); x.fillStyle = '#e7492f'; for (let i = 0; i < 3; i++) { x.fillRect(790 + i * 78, 150, 58, 10); x.fillRect(796 + i * 78, 160, 6, 60); x.fillRect(836 + i * 78, 160, 6, 60); } x.fillStyle = '#fff4d8'; for (let i = 0; i < 4; i++) x.fillRect(796 + i * 56, 28, 36, 50); done(); // eatery
  });
}
export const SIGNS = ['AMBOT TRADING', 'DIRA LANG HARDWARE', 'INDI KO BAKERY', 'LIWAT UKAY-UKAY', 'WALA SINSILYO STORE', 'KARON NA VULCANIZING', 'HALONG DRIVING SCHOOL', 'NAMIT-NAMIT EATERY', 'PALANGGA PAWNSHOP', 'GUTOM NA KO CARINDERIA',
  'TI ANO? SARI-SARI', 'SIGE LANG REVIEW CENTER', 'BUAS NA LANG LENDING', 'HINAY-HINAY CARWASH', 'DASIG-DASIG LAUNDRY', 'LIBRE TULOK OPTICAL', 'SARADO KON BUKAS', 'BASI MAY LOAD', 'TULOG PA BARBERSHOP', 'UTANG BUAS STORE',
  'ABI KO DENTIST', 'TAMBAY LANG CAFÉ', 'NAMI GID PARLOR', 'BATCHOYAN'];
const SC = [['#d8321f', '#fff'], ['#0d5c63', '#ffe39a'], ['#ffc933', '#7a1a10'], ['#fff6df', '#d8321f'], ['#1f4f9c', '#fff'], ['#2e7d4f', '#fff6df']];
function signTex() {
  return canvas(1024, 1536, x => SIGNS.forEach((s, i) => {
    const X = (i % 2) * 512, Y = (i >> 1) * 128, [b, f] = SC[(i * 5 + (i >> 2)) % 6];
    x.fillStyle = b; x.fillRect(X, Y, 512, 128); x.strokeStyle = f; x.lineWidth = 6; x.strokeRect(X + 9, Y + 9, 494, 110); x.fillStyle = f; x.textAlign = 'center'; x.textBaseline = 'middle';
    let z = 66; do { x.font = `900 ${z}px "Lilita One","Arial Black",sans-serif`; z -= 3; } while (x.measureText(s).width > 460); x.fillText(s, X + 256, Y + 68);
  }));
}

// Photos of the real places (credits in the menu), straightened into textures. Shared by every map.
const shots = {}, shot = n => { if (shots[n]) return shots[n]; const t = new THREE.TextureLoader().load(`${TEX}tex/${n}.webp`, () => waits[n]?.(), undefined, () => waits[n]?.()); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = ['stone', 'brick', 'coral'].includes(n) ? THREE.MirroredRepeatWrapping : n.startsWith('basa') ? THREE.MirroredRepeatWrapping : n.startsWith('villa') ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping; return shots[n] = t; };
const waits = {}, NAMES = ['jaro', 'jaro1', 'jaro2', 'stone', 'belf1', 'belf2', 'belf3', 'molo', 'molog', 'molob', 'coral', 'capitol', 'villac', 'villa3', 'basa1', 'basa2'];
// waits for every photo, but never blocks the game for more than 12 s on a slow line
export const loadPhotos = () => Promise.race([Promise.all(NAMES.map(n => new Promise(r => { waits[n] = r; shot(n); }))), new Promise(r => setTimeout(r, 12000))]);
const TEX = './', DAY = .34, lits = []; let lit = DAY;
const shotM = (n, o = {}) => { const m = new THREE.MeshLambertMaterial({ map: shot(n), color: '#d6d2ca', emissive: '#ffffff', emissiveMap: shot(n), ...o }); m.userData.shared = true; m.emissiveIntensity = lit; lits.push(new WeakRef(m)); return m; };
// leafy cards: many small painted leaves per card, lit as one round crown
function leafTex() { return canvas(512, 512, (x, W) => { const r = rng(523); for (let c = 0; c < 4; c++) { const X = (c % 2) * 256 + 128, Y = (c >> 1) * 256 + 128; for (let i = 0; i < 300; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * 104, l = 9 + r() * 9, v = .42 + (i / 300) * .5 + r() * .12; x.save(); x.translate(X + Math.cos(a) * d, Y + Math.sin(a) * d); x.rotate(a + (r() - .5) * 2.4); x.fillStyle = `rgb(${v * 235 | 0},${v * 255 | 0},${v * 205 | 0})`; x.beginPath(); x.moveTo(-l, 0); x.quadraticCurveTo(0, -l * .52, l, 0); x.quadraticCurveTo(0, l * .52, -l, 0); x.fill(); x.strokeStyle = '#00000030'; x.lineWidth = 1; x.beginPath(); x.moveTo(-l, 0); x.lineTo(l, 0); x.stroke(); x.restore(); } } }); }
const grassTex = () => canvas(512, 512, (x, W, H) => { x.fillStyle = '#b9c49a'; x.fillRect(0, 0, W, H); const r = rng(61); for (let i = 0; i < 9000; i++) { const X = r() * W, Y = r() * H, v = 120 + r() * 120; x.strokeStyle = `rgba(${v * .92 | 0},${v | 0},${v * .62 | 0},.55)`; x.lineWidth = 1.2; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + (r() - .5) * 7, Y - 3 - r() * 6); x.stroke(); } grain(x, W, H, 40, 14, 60); }, true);
function crown(m, R, x, y, z, rx, ry, n, size, cols) { for (let i = 0; i < n; i++) { const u = R() * 2 - .75, a = R() * 6.283, q = Math.sqrt(Math.max(0, 1 - Math.min(1, u * u))), d = [q * Math.cos(a), u, q * Math.sin(a)], f = .55 + R() * .45, c = [x + d[0] * rx * f, y + d[1] * ry * f, z + d[2] * rx * f], b = R() * 6.283, tl = (R() - .5) * 1.5, s = size * (.75 + R() * .5), U = [Math.cos(b) * s, 0, Math.sin(b) * s], V = [-Math.sin(b) * Math.sin(tl) * s, Math.cos(tl) * s, Math.cos(b) * Math.sin(tl) * s], t = [(R() * 2 | 0) / 2, (R() * 2 | 0) / 2], nn = [d[0] * .8, d[1] * .6 + .55, d[2] * .8], P = (i, j) => [c[0] + U[0]*i + V[0]*j, c[1] + V[1]*j, c[2] + U[2]*i + V[2]*j], k = cols[Math.min(cols.length - 1, Math.floor((u + .75) / 2 * cols.length + R() * .8))], lo = C(k).multiplyScalar(.62 + .4 * f + (u > 0 ? .1 : -.12)); m.quad(P(-1, -1), P(1, -1), P(1, 1), P(-1, 1), nn, [[t[0], t[1]], [t[0] + .5, t[1]], [t[0] + .5, t[1] + .5], [t[0], t[1] + .5]], lo); } }
// value noise used for the sky, concrete and grime
export function noise2(seed) { const n = 256, t = new Float32Array(n * n), r = rng(seed); for (let i = 0; i < n * n; i++) t[i] = r(); const at = (x, y) => t[((y % n + n) % n) * n + ((x % n + n) % n)], s = v => v * v * (3 - 2 * v); return (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = s(x - i), v = s(y - j); return (at(i, j) * (1-u) + at(i+1, j) * u) * (1-v) + (at(i, j+1) * (1-u) + at(i+1, j+1) * u) * v; }; }
const grain = (x, w, h, amt, seed, big = 40) => { const d = x.getImageData(0, 0, w, h), p = d.data, r = rng(seed), f = noise2(seed + 5); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const k = (j * w + i) * 4, v = (r() - .5) * amt + (f(i / w * 8 * (w / big / 8 | 0 || 1), j / h * 8 * (h / big / 8 | 0 || 1)) - .5) * amt * 1.3; p[k] += v; p[k+1] += v; p[k+2] += v; } x.putImageData(d, 0, 0); };
// 14.6 m wide, 18 m long: slabs, tyre tracks, oil, patches and cracks
function roadTex() { return canvas(1024, 1024, (x, W, H) => { const r = rng(4417); x.fillStyle = '#8d8f90'; x.fillRect(0, 0, W, H); const col = W / 4, row = H / 4; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const v = 134 + r() * 20; x.fillStyle = `rgb(${v},${v},${v - 3})`; x.fillRect(i * col, j * row, col, row); }
  for (let i = 0; i < 4; i++) for (const o of [.27, .73]) { const X = (i + o) * col, q = x.createLinearGradient(X - 46, 0, X + 46, 0); q.addColorStop(0, '#3a383600'); q.addColorStop(.5, '#3a38363a'); q.addColorStop(1, '#3a383600'); x.fillStyle = q; x.fillRect(X - 46, 0, 92, H); }
  for (let i = 0; i < 26; i++) { const X = r() * W, Y = 60 + r() * (H - 120), s = 8 + r() * 34, q = x.createRadialGradient(X, Y, 1, X, Y, s); q.addColorStop(0, `rgba(38,34,32,${.2 + r() * .25})`); q.addColorStop(1, '#26222000'); x.fillStyle = q; x.fillRect(X - s, Y - s, s * 2, s * 2); }
  for (const [X, Y, w, l] of [[96, 150, 70, 130], [610, 640, 120, 74]]) { x.fillStyle = '#6a696a90'; x.beginPath(); x.roundRect(X, Y, w, l, 10); x.fill(); x.strokeStyle = '#4a484a90'; x.lineWidth = 2; x.stroke(); }
  x.strokeStyle = '#4a4846'; x.lineWidth = 3; for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(i * col, 0); x.lineTo(i * col, H); x.stroke(); x.beginPath(); x.moveTo(0, i * row); x.lineTo(W, i * row); x.stroke(); }
  x.lineWidth = 1.2; x.strokeStyle = '#3d3a38b0'; for (let i = 0; i < 9; i++) { let X = r() * W, Y = 80 + r() * (H - 300), t = r() * 6; x.beginPath(); x.moveTo(X, Y); for (let k = 0; k < 14; k++) { t += (r() - .5) * 1.1; X += Math.cos(t) * 15; Y = Math.max(8, Math.min(H - 8, Y + Math.sin(t) * 15)); x.lineTo(X, Y); } x.stroke(); }
  grain(x, W, H, 30, 91); }, true); }
const dirtTex = () => canvas(512, 512, (x, W, H) => { x.fillStyle = '#d8d8d2'; x.fillRect(0, 0, W, H); const r = rng(77); for (let i = 0; i < 90; i++) { const X = 40 + r() * (W - 80), Y = 40 + r() * (H - 80), s = 10 + r() * 30, q = x.createRadialGradient(X, Y, 1, X, Y, s); const k = r() < .5 ? '96,112,62' : '110,96,78'; q.addColorStop(0, `rgba(${k},.13)`); q.addColorStop(1, `rgba(${k},0)`); x.fillStyle = q; x.fillRect(X - s, Y - s, s * 2, s * 2); } grain(x, W, H, 46, 12); }, true);

// ---------- Route: position and direction at any distance ----------
export class Route {
  constructor(pts) {
    this.p = pts; this.d = [0]; for (let i = 1; i < pts.length; i++) this.d.push(this.d[i-1] + Math.hypot(pts[i][0]-pts[i-1][0], pts[i][1]-pts[i-1][1]));
    this.length = this.d.at(-1); const n = Math.floor(this.length / 2), raw = [];
    for (let i = 0; i <= n; i++) raw.push(this.raw(i * 2));
    this.t = raw.map((_, i) => { const a = raw[Math.max(0, i-5)], b = raw[Math.min(n, i+5)], l = Math.hypot(b[0]-a[0], b[1]-a[1]); return [(b[0]-a[0])/l, (b[1]-a[1])/l]; });
    this.k = this.t.map((_, i) => { const a = this.t[Math.max(0, i-4)], b = this.t[Math.min(n, i+4)]; return Math.asin(Math.max(-1, Math.min(1, a[0]*b[1]-a[1]*b[0]))) / 16; });
  }
  raw(s) { let i = Math.min(this.p.length - 2, Math.max(0, Math.floor(s / this.length * (this.p.length - 1)))); while (i > 0 && this.d[i] > s) i--; while (i < this.p.length - 2 && this.d[i+1] < s) i++;
    const f = (s - this.d[i]) / (this.d[i+1] - this.d[i]), a = this.p[i], b = this.p[i+1]; return [a[0] + (b[0]-a[0])*f, a[1] + (b[1]-a[1])*f]; }
  dir(s) { const f = Math.max(0, Math.min(this.t.length - 1.001, s / 2)), i = f | 0, g = f - i, a = this.t[i], b = this.t[i+1], x = a[0]+(b[0]-a[0])*g, z = a[1]+(b[1]-a[1])*g, l = Math.hypot(x, z); return [x/l, z/l]; }
  curve(s) { return this.k[Math.max(0, Math.min(this.k.length - 1, Math.round(s / 2)))]; } // + = bends right
  at(s, x = 0) { const p = this.raw(s), t = this.dir(s); return { x: p[0] - t[1]*x, z: p[1] + t[0]*x, ry: Math.atan2(-t[0], -t[1]), t }; }
  near(x, z) { let best = 1e9, at = 0; for (let i = 0; i < this.p.length; i++) { const q = (this.p[i][0]-x)**2 + (this.p[i][1]-z)**2; if (q < best) { best = q; at = i; } }
    let D = 1e9, S = 0, side = 1; for (let s = Math.max(0, this.d[at]-7); s <= Math.min(this.length, this.d[at]+7); s += .5) { const p = this.raw(s), q = Math.hypot(p[0]-x, p[1]-z); if (q < D) { D = q; S = s; } }
    const p = this.raw(S), t = this.dir(S); side = ((x-p[0]) * -t[1] + (z-p[1]) * t[0]) >= 0 ? 1 : -1; return { d: D, s: S, side }; }
}

const inPoly = (x, z, g) => { let r = false; for (let i = 0, j = g.length - 2; i < g.length; j = i, i += 2) if ((g[i+1] > z) !== (g[j+1] > z) && x < (g[j]-g[i]) * (z-g[i+1]) / (g[j+1]-g[i+1]) + g[i]) r = !r; return r; };
const CLEAR = { jaro: 30, belfry: 12, molo: 27, capitol: 36, libertad: 15 };
// ---------- The city ----------
export function buildCity(scene, data, route, hi) {
  data = { ...data, lm: data.lm.map(l => { const q = route.near(l.x, l.z), D = { jaro: 27, molo: 24, capitol: 29, libertad: 15, belfry: 21 }[l.t], far = { jaro: 31, molo: 28, capitol: 29, libertad: 40, belfry: 21 }[l.t], s = l.t === 'belfry' ? route.length - 4 : l.t === 'jaro' ? Math.min(q.s, route.length - 8) : l.t === 'molo' ? Math.min(q.s, route.length + 2) : q.s, p = route.at(s, q.side * clamp(q.d - 8, D, far)); return { ...l, x: p.x, z: p.z, s, side: q.side }; }) };
  const lamps = [], glow = []; const R = rng(20270124), pick = a => a[Math.floor(R() * a.length)], city = new THREE.Group(); scene.add(city);
  const white = C('#fff');
  const flat = (hex, y, order) => { const m = new THREE.MeshLambertMaterial({ color: hex, polygonOffset: true, polygonOffsetFactor: -order, polygonOffsetUnits: -order }); return m; };
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(2600, 2600), (() => { const t = dirtTex(); t.repeat.set(180, 180); return new THREE.MeshLambertMaterial({ color: '#a3a48c', map: t }); })()); ground.rotation.x = -Math.PI/2; ground.position.y = -.06; ground.receiveShadow = true; city.add(ground);

  const poly = (pts, mat, y) => { const v = []; for (let i = 0; i < pts.length; i += 2) v.push(new THREE.Vector2(pts[i], pts[i+1])); const g = new THREE.ShapeGeometry(new THREE.Shape(v)); g.rotateX(Math.PI/2); g.translate(0, y, 0);
    mat.side = THREE.DoubleSide; const n = g.attributes.normal; for (let i = 0; i < n.count; i++) n.setXYZ(i, 0, -1, 0); const m = new THREE.Mesh(g, mat); m.receiveShadow = true; city.add(m); };
  const gt = grassTex(); gt.repeat.set(.16, .16); data.gr.forEach(g => { const m = flat('#8ea35c', 0, 1); m.map = gt; poly(g, m, -.03); }); data.wa.forEach(g => poly(g, flat('#5aa7b8', 0, 1), -.03));

  // side streets
  const st = new Mesher(), grey = C('#8d8a86');
  const cross = []; // where side streets touch the main road, so the sidewalk can open
  for (const r of data.st) { const w = r[0] / 2; for (let i = 1; i + 3 < r.length; i += 2) {
    const a = [r[i], r[i+1]], b = [r[i+2], r[i+3]], l = Math.hypot(b[0]-a[0], b[1]-a[1]) || 1, nx = -(b[1]-a[1])/l*w, nz = (b[0]-a[0])/l*w, ex = (b[0]-a[0])/l*w*.5, ez = (b[1]-a[1])/l*w*.5;
    st.quad([a[0]-nx-ex, 0, a[1]-nz-ez], [b[0]-nx+ex, 0, b[1]-nz+ez], [b[0]+nx+ex, 0, b[1]+nz+ez], [a[0]+nx-ex, 0, a[1]+nz-ez], [0, 1, 0], UV(), grey);
    for (let k = 0; k <= l; k += 2) { const x = a[0] + (b[0]-a[0])*k/l, z = a[1] + (b[1]-a[1])*k/l, q = route.near(x, z); if (q.d < 14) cross.push([q.s, q.side, w + 1]); } } }
  const sm = st.mesh(new THREE.MeshLambertMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); sm.position.y = -.01; sm.receiveShadow = true; city.add(sm);
  const open = (s, side) => cross.some(c => c[1] === side && Math.abs(c[0] - s) < c[2]);
  // bridges: wherever the traced river lies on both sides of the road
  const wetAt = new Set(); for (let s = 0; s < route.length; s += 4) { const n = [-1, 1].filter(k => [13, 20].some(d => { const p = route.at(s, k * d); return data.wa.some(g => inPoly(p.x, p.z, g)); })).length; if (n === 2) wetAt.add(s / 4 | 0); }
  const wet = s => wetAt.has(s / 4 | 0) || wetAt.has((s / 4 | 0) + 1) || wetAt.has((s / 4 | 0) - 1), shut = (s, side) => open(s, side) || wet(s);
  const old = s => data.id === 'callereal' && s > 1376, newer = s => data.id === 'molo' && s > 1290 && s < 2220;
  const nearLm = (x, z, m = 0) => data.lm.some(l => Math.hypot(x - l.x, z - l.z) < CLEAR[l.t] + m);

  // main road, lane paint, sidewalks
  const road = new Mesher(), walk = new Mesher(), asph = C('#ffffff'), worn = new Mesher(), paint = C('#f4efe1'), yel = C('#f2bd2e'), conc = C('#cfc6b6'), curb = C('#f2bd2e'), curb2 = C('#3a3839');
  const strip = (m, s0, s1, x0, x1, y, c) => { const a = route.at(s0, x0), b = route.at(s1, x0), d = route.at(s1, x1), e = route.at(s0, x1); m.quad([a.x, y, a.z], [b.x, y, b.z], [d.x, y, d.z], [e.x, y, e.z], [0, 1, 0], [[(x0 + 7.3) / 14.6, s0 / 18], [(x0 + 7.3) / 14.6, s1 / 18], [(x1 + 7.3) / 14.6, s1 / 18], [(x1 + 7.3) / 14.6, s0 / 18]], c); };
  for (let s = 0; s < route.length; s += 4) { const e = Math.min(route.length, s + 4);
    strip(road, s, e, -ROAD - .3, ROAD + .3, 0, asph); strip(worn, s, e, -.28, -.13, .02, yel); strip(worn, s, e, .13, .28, .02, yel);
    if ((s / 4) % 3 === 0) { strip(worn, s, e, 3.32, 3.46, .02, paint); strip(worn, s, e, -3.46, -3.32, .02, paint); }
    for (const side of [1, -1]) if (!open(s + 2, side)) { strip(walk, s, e, side * ROAD, side * WALK, .16, conc); const a = route.at(s, side * ROAD), b = route.at(e, side * ROAD); walk.quad([a.x, 0, a.z], [b.x, 0, b.z], [b.x, .16, b.z], [a.x, .16, a.z], [route.dir(s)[1] * side, 0, -route.dir(s)[0] * side], UV(), (s / 4) % 2 ? curb : curb2); } }
  const rt = roadTex(); const wn = worn.mesh(new THREE.MeshLambertMaterial({ vertexColors: true, map: canvas(256, 256, (x, W, H) => { x.fillStyle = '#e6e4de'; x.fillRect(0, 0, W, H); grain(x, W, H, 90, 31, 20); }, true), polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5 })); wn.position.y = .02; wn.receiveShadow = true; city.add(wn);
  const rm = road.mesh(new THREE.MeshStandardMaterial({ map: rt, vertexColors: true, roughness: .72, metalness: 0, envMapIntensity: .55, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); rm.position.y = .02; rm.receiveShadow = true; city.add(rm);
  const wm = walk.mesh(new THREE.MeshLambertMaterial({ vertexColors: true, map: canvas(256, 256, (x, W, H) => { x.fillStyle = '#e4e2dc'; x.fillRect(0, 0, W, H); grain(x, W, H, 50, 53, 24); }, true) })); wm.receiveShadow = true; city.add(wm);

  // buildings, grouped in 200 m chunks
  const fm = facades.map((f, i) => new THREE.MeshLambertMaterial({ map: canvas(512, 512, (x, w) => { x.save(); x.scale(4, 4); f(x); extra(x, i); x.restore(); grain(x, 512, 512, 20, 40 + i, 60); }, true), vertexColors: true }));
  const roofM = new THREE.MeshLambertMaterial({ map: canvas(64, 64, x => { x.fillStyle = '#fff'; x.fillRect(0, 0, 64, 64); x.fillStyle = '#d5d0c8'; for (let i = 0; i < 4; i++) x.fillRect(i * 16, 0, 6, 64); }, true), vertexColors: true, side: THREE.DoubleSide });
  const shopM = new THREE.MeshLambertMaterial({ map: shopTex(), vertexColors: true }), signM = new THREE.MeshLambertMaterial({ map: signTex(), vertexColors: true, emissive: '#fff', emissiveMap: null, emissiveIntensity: 0 });
  const chunks = {}, chunk = s => chunks[s / 200 | 0] ??= { f: facades.map(() => new Mesher()), r: new Mesher(), shop: new Mesher(), sign: new Mesher(), k: new Kit(), leaf: new Mesher(), ph: { villac: new Mesher(), villa3: new Mesher(), basa1: new Mesher(), basa2: new Mesher() } };
  const leafM = new THREE.MeshLambertMaterial({ map: leafTex(), vertexColors: true, alphaTest: .42, side: THREE.DoubleSide }); leafM.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n normal = normalize(vNormal);'); };
  const phM = Object.fromEntries(['villac', 'villa3', 'basa1', 'basa2'].map(n => [n, shotM(n, { vertexColors: true })]));
  const wall = ['#e6dcc6', '#c3d0c2', '#dcc0a2', '#b3c2c9', '#d8b6ac', '#cbc7bd', '#dfcd98', '#d8d3c8', '#afbda6', '#cba585', '#e9e4d8', '#bfb6a8'], roofC = ['#8f4634', '#566f5b', '#86644c', '#536a80', '#a39d92', '#7a4034', '#75807b', '#9a8f80'], awn = ['#d8321f', '#0d5c63', '#ffc933', '#2e7d4f', '#1f4f9c'];
  const leafFor = k => Object.values(chunks).find(c => c.k === k).leaf;
  let sign = 0; const front2 = [];
  // real buildings first, then infill where the traced street front is empty but the real one is built up
  const infill = function* () { for (const side of [1, -1]) for (let s = 12; s < route.length - 12;) { const w = 7.5 + R() * 5, m = s + w / 2; let ok = true; for (let q = s - 1; q <= s + w + 1; q += 1.5) if (shut(q, side) || front2.some(f => f[1] === side && Math.abs(f[0] - q) < 1.6)) { ok = false; break; } const D = 8 + R() * 5, p = route.at(m, side * (WALK + .9 + D / 2)); if (ok && (nearLm(p.x, p.z, 14) || data.gr.some(g => inPoly(p.x, p.z, g)) || Math.abs(m - route.length + 26) < 32 && data.id !== 'callereal' || R() > (newer(m) ? .4 : old(m) ? .97 : .72))) ok = false; if (ok) yield [0, p.x, p.z, w, D, Math.atan2(p.t[1], p.t[0])]; s += ok ? w + .25 : 3; } };
  const list = function* () { yield* data.b; yield* infill(); };
  for (const b of list()) {
    let ring, u, v, w, h2, box = b[0] === 0, cx, cz;
    if (box) { [, cx, cz, w, h2] = b; u = [Math.cos(b[5]), Math.sin(b[5])]; v = [-u[1], u[0]]; } else { ring = []; for (let i = 1; i < b.length; i += 2) ring.push([b[i], b[i+1]]); cx = ring.reduce((t, p) => t + p[0], 0) / ring.length; cz = ring.reduce((t, p) => t + p[1], 0) / ring.length; }
    const q0 = route.near(cx, cz); if (nearLm(cx, cz) || data.lm.some(l => l.t !== 'belfry' && l.side === q0.side && Math.abs(l.s - q0.s) < CLEAR[l.t] && q0.d < 62)) continue;
    const mk = () => box ? [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => [cx + u[0]*w/2*i + v[0]*h2/2*j, cz + u[1]*w/2*i + v[1]*h2/2*j]) : ring;
    let c = mk(), q = route.near(cx, cz), min = 1e9; const gap = () => { min = 1e9; if (q.d > 90) return; c.forEach((p, i) => { const n = c[(i+1) % c.length]; for (let k = 0; k <= 4; k++) min = Math.min(min, route.near(p[0] + (n[0]-p[0])*k/4, p[1] + (n[1]-p[1])*k/4).d); }); };
    gap(); if (min < WALK + .5) { const push = WALK + .5 - min; if (push > 7) continue; const t = route.dir(q.s), ox = -t[1]*q.side*push, oz = t[0]*q.side*push; cx += ox; cz += oz; if (!box) ring = ring.map(p => [p[0]+ox, p[1]+oz]); c = mk(); gap(); if (min < WALK) continue; }
    if (min < 22) c.forEach((p, i) => { const n = c[(i+1) % c.length]; for (let f = 0; f <= 1; f += .2) { const r = route.near(p[0] + (n[0]-p[0])*f, p[1] + (n[1]-p[1])*f); if (r.d < 26) front2.push([r.s, r.side]); } });
    const area = box ? w * h2 : 300, near = min < 26, ch = chunk(q.s), her = near && old(q.s), F = her ? 4 : newer(q.s) && min < 60 && area > 90 ? 5 : near ? pick([0, 0, 1, 1, 2, 2, 3]) : pick([0, 0, 1]);
    const kind = her ? pick(['basa1', 'basa2', 'villa', 'villa']) : null; const floors = her ? 2 + (R() < .45 ? 1 : 0) : area > 900 ? 2 + (R() * 2 | 0) : near ? 1 + (R() * 2.6 | 0) + (area > 120 ? 1 : 0) : 1 + (R() < .35 ? 1 : 0), H = her ? (kind === 'villa' ? 10.3 : 9) : Math.max(1, floors) * 3.2 + .4, col = C(pick(wall)).multiplyScalar(.92 + R() * .12), low = col.clone().multiplyScalar(.62);
    let front = -1, fd = 1e9; if (near) c.forEach((p, i) => { const n = c[(i+1) % c.length], d = route.near((p[0]+n[0])/2, (p[1]+n[1])/2).d; if (d < fd && Math.hypot(n[0]-p[0], n[1]-p[1]) > 3) { fd = d; front = i; } });
    c.forEach((p, i) => { const n = c[(i+1) % c.length], l = Math.hypot(n[0]-p[0], n[1]-p[1]); if (l < .3) return; let nx = (n[1]-p[1])/l, nz = -(n[0]-p[0])/l; if ((p[0]-cx + n[0]-cx)*nx + (p[1]-cz + n[1]-cz)*nz < 0) { nx = -nx; nz = -nz; }
      const reps = Math.max(1, Math.round(l / 3.2)), isF = i === front;
      const y0 = isF ? 3.1 : 0; if (isF && her) { let A = p, B = n; if ((B[0]-A[0])*nz - (B[1]-A[1])*nx < 0) [A, B] = [B, A]; const put = (t, a, b, r) => ch.ph[t].quad([A[0], a, A[1]], [B[0], a, B[1]], [B[0], b, B[1]], [A[0], b, A[1]], [nx, 0, nz], [[0, 0], [r, 0], [r, 1], [0, 1]], C('#fff').multiplyScalar(.9 + R() * .1)); if (kind === 'villa' || l < 5.5) { put('villac', 3.1, 6.9, Math.max(1, Math.round(l / 5))); put('villa3', 6.9, H, Math.max(1, Math.round(l / 3))); } else put(kind, 3.1, H, Math.max(1, Math.round(l / 9.5))); } else if (H - y0 > .5) ch.f[F].quad([p[0], y0, p[1]], [n[0], y0, n[1]], [n[0], H, n[1]], [p[0], H, p[1]], [nx, 0, nz], [[0, y0/3.2], [reps, y0/3.2], [reps, H/3.2], [0, H/3.2]], isF ? col : low, col);
      if (isF) { // shopfront, awning and a sign
        const nS = Math.max(1, Math.round(l / 4.5)); let L = p, Q = n; if ((Q[0]-L[0])*nz - (Q[1]-L[1])*nx < 0) [L, Q] = [Q, L]; // left to right as seen from the road
        for (let k = 0; k < nS; k++) { const a = [L[0]+(Q[0]-L[0])*k/nS, L[1]+(Q[1]-L[1])*k/nS], e = [L[0]+(Q[0]-L[0])*(k+1)/nS, L[1]+(Q[1]-L[1])*(k+1)/nS], t = R() * SHOPS | 0; ch.shop.quad([a[0], 0, a[1]], [e[0], 0, e[1]], [e[0], 3.1, e[1]], [a[0], 3.1, a[1]], [nx, 0, nz], [[t/4, 0], [(t+1)/4, 0], [(t+1)/4, 1], [t/4, 1]], white); }
        const o = 1.5, ac = C(pick(awn)); if (her) { const u2 = 2.05, cw = [(Q[0]-L[0])/l, (Q[1]-L[1])/l], ry = Math.atan2(-cw[1], cw[0]), nC = Math.max(1, Math.round(l / 3.3)), mx = (L[0]+Q[0])/2 + nx*u2/2, mz = (L[1]+Q[1])/2 + nz*u2/2; ch.k.box(l + .1, .42, u2 + .3, '#efe5d0', mx, 3.3, mz, 0, ry, 0); ch.k.box(l + .2, .14, u2 + .5, '#d9c9a6', mx, 3.56, mz, 0, ry, 0); ch.k.box(l + .2, .5, .5, '#efe5d0', (L[0]+Q[0])/2 + nx*.1, H + .2, (L[1]+Q[1])/2 + nz*.1, 0, ry, 0); ch.k.box(Math.min(3, l * .4), 1, .4, '#efe5d0', (L[0]+Q[0])/2 + nx*.1, H + .8, (L[1]+Q[1])/2 + nz*.1, 0, ry, 0); for (let k = 0; k <= nC; k++) { const px = L[0] + (Q[0]-L[0])*k/nC + nx*u2, pz = L[1] + (Q[1]-L[1])*k/nC + nz*u2; ch.k.cyl(.2, .23, 3, 10, '#f7efdc', px, 1.6, pz); ch.k.box(.56, .22, .56, '#d9c9a6', px, 3.02, pz, 0, ry, 0); ch.k.box(.56, .3, .56, '#d9c9a6', px, .3, pz, 0, ry, 0); } } else ch.r.quad([L[0]+nx*o, 2.55, L[1]+nz*o], [Q[0]+nx*o, 2.55, Q[1]+nz*o], [Q[0], 3.15, Q[1]], [L[0], 3.15, L[1]], [nx*.3, .95, nz*.3], UV(l / 1.6, 1), ac);
        if (l > 4 && R() < .85) { const W2 = Math.min(l * .92, 8.5), hh = W2 / 4.6, oS = her ? 2.35 : .25, m = [(L[0]+Q[0])/2 + nx*oS, (L[1]+Q[1])/2 + nz*oS], dx = (Q[0]-L[0])/l*W2/2, dz = (Q[1]-L[1])/l*W2/2, id = sign++ % (SIGNS.length - 1), U = (id % 2)/2, V = 1 - ((id >> 1) + 1)/12, y = her ? 3.7 : 3.25;
          ch.sign.quad([m[0]-dx, y, m[1]-dz], [m[0]+dx, y, m[1]+dz], [m[0]+dx, y+hh, m[1]+dz], [m[0]-dx, y+hh, m[1]-dz], [nx, 0, nz], [[U, V], [U+.5, V], [U+.5, V+1/12], [U, V+1/12]], white); } } });
    const rc = C(pick(roofC));
    if (box && area < 420 && !her && F !== 5 && !(near && floors > 2)) { // hip roof
      const lng = w >= h2, a = lng ? u : v, L = Math.max(w, h2), S = Math.min(w, h2), rh = Math.min(2.6, S * .3), e = (L - S) / 2, top = [[cx - a[0]*e, H + rh, cz - a[1]*e], [cx + a[0]*e, H + rh, cz + a[1]*e]], o = c.map(p => [p[0] + (p[0]-cx)*.09, H - .1, p[1] + (p[1]-cz)*.09]);
      o.forEach((p, i) => { const n = o[(i+1) % 4], mx = (p[0]+n[0])/2-cx, mz = (p[2]+n[2])/2-cz, ml = Math.hypot(mx, mz), nn = [mx/ml*.5, .85, mz/ml*.5], close = t => Math.hypot(t[0]-p[0], t[2]-p[2]) , pa = close(top[0]) < close(top[1]) ? top[0] : top[1], cn = t => Math.hypot(t[0]-n[0], t[2]-n[2]), nb = cn(top[0]) < cn(top[1]) ? top[0] : top[1], l = Math.hypot(n[0]-p[0], n[2]-p[2]) / 2;
        ch.r.tri(p, n, nb, nn, [0, 0], [l, 0], [l, 2], rc, rc, rc); if (pa !== nb) ch.r.tri(p, nb, pa, nn, [0, 0], [l, 2], [0, 2], rc, rc, rc); });
    } else { const tris = THREE.ShapeUtils.triangulateShape(c.map(p => new THREE.Vector2(...p)), []), g = C('#b7aea0'); for (const t of tris) ch.r.tri(...t.map(i => [c[i][0], H, c[i][1]]), [0, 1, 0], [0, 0], [1, 0], [0, 1], g, g, g);
      if (near && R() < .6) ch.k.cyl(.8, .8, 1.5, 8, pick(['#3d6fb4', '#c9c5bb', '#1f4f9c']), cx, H + 1.1, cz); }
  }

  // trees, poles, wires, banderitas, people
  const GREEN = [['#3f5a2b', '#587a38', '#7b9a4c', '#93ad5c'], ['#35522c', '#4c6f38', '#6b8f49', '#86a45a'], ['#46562a', '#66783a', '#8a964c', '#a5ab62']];
  const tree = (k, x, z, s) => { const g = pick(GREEN), m = leafFor(k), h = (3 + R() * .9) * s, q = R() * 6; k.cyl(.15 * s, .27 * s, h, 7, '#6b5a4a', x, h / 2, z); for (let i = 0; i < 4; i++) { const a = q + i * 1.6; k.cyl(.05 * s, .1 * s, 1.9 * s, 5, '#6b5a4a', x + Math.cos(a) * .6 * s, h + .45 * s, z + Math.sin(a) * .6 * s, Math.sin(a) * .75, 0, -Math.cos(a) * .75); } crown(m, R, x, h + 1.25 * s, z, 2.5 * s, 1.55 * s, 44, .98 * s, g); };
  const bush = (k, x, z, r, y = r * .6, g = pick(GREEN), n = 12) => crown(leafFor(k), R, x, y, z, r, r * .75, n, r * .62, g);
  const frond = new THREE.PlaneGeometry(.62, 3.1, 2, 6); { const p = frond.attributes.position; for (let i = 0; i < p.count; i++) { const f = p.getY(i) / 3.1 + .5, X = p.getX(i) * Math.sin(Math.min(1, f * 1.15 + .12) * Math.PI) ** .7; p.setXYZ(i, X, .55 * Math.sin(f * 2.1) - f * f * 1.5 - Math.abs(X) * .7, f * 3); } frond.computeVertexNormals(); }
  const palm = (k, x, z, s) => { for (let i = 0; i < 5; i++) k.cyl((.13 - i * .008) * s, (.19 - i * .012) * s, 1.3 * s, 8, i % 2 ? '#9a7d5c' : '#8a6d4e', x + i * i * .025, (.62 + i * 1.22) * s, z); for (let i = 0; i < 9; i++) { k.add(frond, i % 2 ? '#5aa04a' : '#418a43', x + .4, 6.15 * s, z, 0, i * .698, 0, s); k.add(frond, '#347538', x + .4, 6.12 * s, z, 0, i * .698, Math.PI, [s, -s, s]); } for (let i = 0; i < 4; i++) k.ball(.2 * s, '#c9a24a', x + .4 + Math.cos(i * 1.6) * .27, 5.85 * s, z + Math.sin(i * 1.6) * .27, 1, 1); };
  for (const g of data.gr) { const xs = g.filter((_, i) => i % 2 === 0), zs = g.filter((_, i) => i % 2), x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs); let n = 0;
    for (let i = 0; i < 120 && n < 22; i++) { const x = x0 + R() * (x1-x0), z = z0 + R() * (z1-z0); if (!inPoly(x, z, g) || nearLm(x, z, -3)) continue; const q = route.near(x, z); if (q.d < WALK + 2) continue; (R() < .75 ? tree : palm)(chunk(q.s).k, x, z, .9 + R() * .6); n++; } }
  // empty frontage: painted walls, plants and trees, as along the real street
  const taken = (s, side) => front2.some(f => f[1] === side && Math.abs(f[0] - s) < 4.5), green = (x, z) => data.gr.some(g => inPoly(x, z, g)), wl = ['#cfc6b2', '#b4c0b3', '#c9aea2', '#bdb9af', '#c9ba90', '#a9b5ba', '#d6d1c6'];
  for (const side of [1, -1]) { let col = pick(wl); for (let s = 4; s < route.length - 4; s += 5) { const p = route.at(s, side * (WALK + 1.4)), b = route.at(s, side * (WALK + 6)); if (R() < .14) col = pick(wl); if (shut(s, side) || taken(s, side) || green(b.x, b.z) || nearLm(p.x, p.z, 32)) continue; const k = chunk(s).k;
    if (R() < .82 && Math.abs(s - route.length + 30) > 34) { k.box(.22, 1.9, 5.05, col, p.x, .95, p.z, 0, p.ry, 0); k.box(.4, .14, 5.05, '#b7aa96', p.x, 1.95, p.z, 0, p.ry, 0); k.box(.36, 2.2, .36, '#c9bca6', p.x - p.t[0] * 2.5, 1.1, p.z - p.t[1] * 2.5, 0, p.ry, 0); }
    const r = R(); if (r < .3) tree(k, b.x, b.z, .9 + R() * .5); else if (r < .42) palm(k, b.x, b.z, .9 + R() * .4); else if (r < .8) { const v = route.at(s, side * (WALK + 2.2)), [d, l] = pick([['#4f8a3c', '#74ab4c'], ['#3f7a3b', '#5f9a43'], ['#c23a72', '#ef6aa0'], ['#d4622b', '#f59a4a']]); for (let i = 0; i < 4; i++) bush(k, v.x + v.t[0] * (i - 1.5) * 1.1, v.z + v.t[1] * (i - 1.5) * 1.1, .95 + R() * .3, 1.75, [d, d, l], 9); } } }
  const wires = []; let last = null;
  for (let s = 10; s < route.length - 8; s += 34) { const a = route.at(s, -WALK + .5), k = chunk(s).k; k.cyl(.12, .17, 8.6, 6, '#8b8074', a.x, 4.3, a.z); k.rbox(.3, .16, .8, .06, '#4a4a4a', a.x, 7.6, a.z, 0, a.ry, 0); k.box(2, .14, .14, '#6b6158', a.x, 7.9, a.z, 0, a.ry, 0); if (R() < .5) k.cyl(.36, .36, .95, 8, '#6f7a7c', a.x + .4, 6.9, a.z);
    const tips = [-.9, -.3, .3, .9].map(o => { const p = route.at(s, -WALK + .5 + o); return [p.x, 8, p.z]; }).concat([[a.x, 6.3, a.z], [a.x, 6, a.z], [a.x, 5.8, a.z]]);
    if (last) tips.forEach((p, i) => { const q = last[i], sag = i < 4 ? .7 : 1.1 + (i - 4) * .25; let o = q; for (let j = 1; j <= 5; j++) { const f = j / 5, r = [q[0]+(p[0]-q[0])*f, q[1]+(p[1]-q[1])*f - sag * 4 * f * (1-f), q[2]+(p[2]-q[2])*f]; wires.push(...o, ...r); o = r; } });
    last = tips; const o = route.at(s + 16, WALK - .7); lamps.push(a.x, 7.6, a.z); if (R() < (newer(s) ? .9 : .3) && !shut(s + 16, 1) && !old(s)) tree(k, o.x, o.z, .75); }
  bridges(); signs();
  const wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.Float32BufferAttribute(wires, 3)); city.add(new THREE.LineSegments(wg, new THREE.LineBasicMaterial({ color: '#3b3432' })));
  const flag = new Mesher(), fc = ['#e4322b', '#ffc933', '#1f8a7d', '#fff', '#2f6bc4', '#ef6aa0'].map(C);
  for (let s = 24; s < route.length - 14; s += (s < 330 || s > route.length - 470) ? 19 : 58) for (let j = 0; j < 22; j++) { const at = f => { const p = route.at(s, -WALK + f * 2 * WALK); return [p.x, 7.4 - 4 * f * (1-f) * 1.5, p.z]; }, a = at(j/22), b = at((j+.8)/22), m = [(a[0]+b[0])/2, (a[1]+b[1])/2 - .75, (a[2]+b[2])/2], t = route.dir(s); flag.tri(a, b, m, [-t[0], 0, -t[1]], [0, 0], [0, 0], [0, 0], fc[j % 6], fc[j % 6], fc[j % 6]); }
  city.add(flag.mesh(new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })));
  for (let s = 20; s < route.length - 70; s += 11 + R() * 16) { const side = R() < .5 ? 1 : -1; if (shut(s, side)) continue; const p = route.at(s, side * (ROAD + (old(s) ? 1 : 1 + R()))), k = chunk(s).k, sh = pick(['#d8321f', '#ffc933', '#1f8a7d', '#fff', '#2f6bc4', '#ef6aa0']); const sk = pick(['#a9714b', '#c08a62', '#8f5f3e']), pt = pick(['#37455e', '#6b4a33', '#8c3b4a', '#3f6b5c']), cs = Math.cos(p.ry), sn = Math.sin(p.ry); k.cap(.21, .42, sh, p.x, 1.22, p.z); for (const t of [-1, 1]) { k.cap(.085, .5, pt, p.x + t * .1 * cs, .5, p.z - t * .1 * sn); k.cap(.06, .42, sk, p.x + t * .27 * cs, 1.16, p.z - t * .27 * sn, 0, p.ry, t * .16); k.rbox(.13, .08, .26, .04, '#2f6bc4', p.x + t * .1 * cs, .2, p.z - t * .1 * sn, 0, p.ry, 0); } k.ball(.19, sk, p.x, 1.78, p.z, [1, 1.08, 1], 2); if (R() < .3) { k.cyl(.36, .38, .05, 14, '#e8cf8f', p.x, 1.9, p.z); k.cyl(.14, .2, .16, 12, '#e8cf8f', p.x, 1.99, p.z); } else k.ball(.2, '#221a18', p.x, 1.84, p.z, [1.03, .8, 1.03], 2); }

  const UM = [['#c8352b', '#e9e4d6'], ['#2f6bc4', '#e8c33a'], ['#2e8b57', '#e9e4d6'], ['#d8447a', '#3aa6b0'], ['#e07b2a', '#e9e4d6']];
  for (let s = 14; s < route.length - 20; s += 9 + R() * 8) { if (!old(s)) continue; const side = R() < .5 ? 1 : -1; if (shut(s, side)) continue; const p = route.at(s, side * (WALK - .55)), k = chunk(s).k, u = pick(UM); for (let i = 0; i < 8; i++) k.add(new THREE.ConeGeometry(1.25, .55, 1, 1, false, i * Math.PI/4, Math.PI/4), u[i % 2], p.x, 2.45, p.z); k.cyl(.03, .03, 2.4, 5, '#d9d6cc', p.x, 1.2, p.z); k.box(.8, .75, 1.6, pick(['#7a5c44', '#3d6fb4', '#8c8a84']), p.x, .52, p.z, 0, p.ry, 0); for (let i = 0; i < 7; i++) k.rbox(.18, .16, .18, .04, pick(['#d8a93a', '#b8442c', '#6f9a3c', '#e9e2d0', '#8a4b2a']), p.x + p.t[0] * (i - 3) * .2, .98, p.z + p.t[1] * (i - 3) * .2); }
  for (let s = 26; s < route.length - 10; s += 32) if (old(s)) for (const side of [1, -1]) { if (shut(s, side)) continue; const p = route.at(s, side * (ROAD + .45)), k = chunk(s).k; lantern(k, p.x, p.z, p.ry); lamps.push(p.x, 4.6, p.z); }
  for (const c of Object.values(chunks)) { for (const n in c.ph) if (c.ph[n].p.length) addM(c.ph[n].mesh(phM[n])); if (c.leaf.p.length) addM(c.leaf.mesh(leafM)); c.f.forEach((m, i) => m.p.length && addM(m.mesh(fm[i]))); addM(c.r.mesh(roofM)); if (c.shop.p.length) addM(c.shop.mesh(shopM)); if (c.sign.p.length) addM(c.sign.mesh(signM)); if (c.k.p.length) addM(c.k.mesh()); }
  function addM(m) { m.castShadow = m.receiveShadow = hi; city.add(m); }

  for (const l of data.lm) { const m = MARKS[l.t](), r = route.at(l.s, 0); m.position.set(l.x, 0, l.z); m.rotation.y = Math.atan2(-(r.x - l.x), -(r.z - l.z)); m.traverse(o => { if (o.isMesh) { o.castShadow = hi; o.receiveShadow = hi; } }); city.add(m); }

  function bridges() { for (let s = 0; s < route.length - 4; s += 4) { if (!wet(s)) continue; const k = chunk(s).k, c = route.at(s + 2, 0); k.box(WALK * 2 + .8, .9, 4.2, '#b9b2a4', c.x, -.5, c.z, 0, c.ry, 0); for (const side of [1, -1]) { const p = route.at(s + 2, side * WALK); k.rbox(.3, .28, 4.1, .06, '#f4ecd8', p.x, 1.25, p.z, 0, p.ry, 0); k.box(.2, .34, 4.1, '#d9cfb8', p.x, .34, p.z, 0, p.ry, 0); for (const d of [-1.5, -.5, .5, 1.5]) k.cyl(.09, .11, .8, 6, '#f4ecd8', p.x + p.t[0] * d, .8, p.z + p.t[1] * d); if ((s / 4) % 5 === 0) { k.rbox(.55, 1.7, .55, .08, '#e9dfc6', p.x, .85, p.z, 0, p.ry, 0); k.cyl(.07, .1, 3.4, 8, '#2f5a56', p.x, 3.3, p.z); k.ball(.3, '#fff4cf', p.x, 5.1, p.z, 1, 2); lamps.push(p.x, 5.1, p.z); } } } }
  // green street signs at the real corners, white boards for real public places
  function signs() { const board = (t, s, side, w, h, y, bg, fg, x = WALK - .5) => { const tex = canvas(512, Math.round(512 * h / w), (g, W, H) => { g.fillStyle = bg; g.fillRect(0, 0, W, H); g.strokeStyle = fg; g.lineWidth = 8; g.strokeRect(9, 9, W - 18, H - 18); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; const words = t.split(' '), two = t.length > 16; const L = two ? [words.slice(0, Math.ceil(words.length / 2)).join(' '), words.slice(Math.ceil(words.length / 2)).join(' ')] : [t]; let z = H * (two ? .34 : .56); do { g.font = `900 ${z}px "Lilita One","Arial Black",sans-serif`; z -= 2; } while (Math.max(...L.map(q => g.measureText(q).width)) > W - 50); L.forEach((q, i) => g.fillText(q, W / 2, H * (two ? .32 + i * .38 : .53))); });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: tex, emissive: '#fff', emissiveMap: tex, emissiveIntensity: .18 })), p = route.at(s, side * x); m.position.set(p.x, y, p.z); m.rotation.y = p.ry; city.add(m); const k = chunk(Math.max(0, s)).k; for (const d of w > 2.6 ? [-.4, .4] : [0]) { const q = route.at(s + .08, side * x + d * w); k.cyl(.06, .07, y + h / 2, 8, '#6d7472', q.x, (y + h / 2) / 2, q.z); } };
    for (const [s, n] of data.cross) board(n, s - 9, 1, 2.3, .56, 3.1, '#1d7a4a', '#fff'); for (const [s, side, n] of data.places) board(n, clamp(s - 14, 8, route.length - 40), side, 4.2, 1.35, 3.4, '#fff8e8', '#12507a', WALK + .4); for (const [s, n] of data.names) if (s > 30) board(n, s + 16, -1, 2.3, .56, 3.1, '#1d7a4a', '#fff'); }
  const drop = () => { scene.remove(city); city.traverse(o => { o.geometry?.dispose(); const m = o.material; if (m && m !== solid) { if (!m.userData.shared) m.map?.dispose(); m.dispose(); } }); };
  return { drop, lamps, lm: data.lm, night(v) { lit = v ? .16 : DAY; for (let i = lits.length; i--;) { const m = lits[i].deref(); if (m) m.emissiveIntensity = lit; else lits.splice(i, 1); } for (const m of [shopM, signM]) { m.emissive.set('#fff'); m.emissiveMap = m.map; m.emissiveIntensity = v ? .85 : 0; m.needsUpdate = true; } fm.forEach(m => { m.emissive.set('#ffd98a'); m.emissiveMap = m.map; m.emissiveIntensity = v ? .1 : 0; m.needsUpdate = true; }); } };
}
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function arch(k, w, h, color, x, y, z, ry = 0) { k.box(w, h, .3, color, x, y + h/2, z, 0, ry, 0); k.cyl(w/2, w/2, .3, 12, color, x, y + h, z, Math.PI/2, ry, 0); }

// twin-lantern iron post, as in front of Jaro Cathedral and along Calle Real
function lantern(k, x, z, ry = 0) { const d = '#2f3334', c = Math.cos(ry), s = Math.sin(ry); k.cyl(.17, .24, .6, 8, d, x, .3, z); k.cyl(.05, .08, 4.2, 8, d, x, 2.3, z); k.box(1.3, .05, .05, d, x, 4.05, z, 0, ry, 0); for (const t of [-1, 1]) { const X = x + t * .62 * c, Z = z - t * .62 * s; k.cyl(.19, .12, .46, 6, '#e9e3cc', X, 4.36, Z); k.add(new THREE.ConeGeometry(.24, .26, 6), d, X, 4.72, Z); k.cyl(.13, .05, .12, 6, d, X, 4.08, Z); } }
const WHITE = C('#fff');
// a flat photo that faces the road (front is -z); layers give a cut-out wall its thickness
const sheet = (n, w, h, y, z, layers = 1, o = {}) => { const g = new THREE.Group(), m = shotM(n, o); for (let i = 0; i < layers; i++) { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); p.rotation.y = Math.PI; p.position.set(0, y + h/2, z + i * .22); g.add(p); } return g; };
// a box in real stone or brick, with the texture kept at life size
const block = (n, w, h, d, x, y, z, s = 4, color = '#cfcac0') => { const g = new THREE.BoxGeometry(w, h, d), u = g.attributes.uv, D = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]]; for (let i = 0; i < u.count; i++) { const f = D[i >> 2]; u.setXY(i, u.getX(i) * f[0] / s, u.getY(i) * f[1] / s); } const m = new THREE.Mesh(g, shotM(n, { color })); m.position.set(x, y + h/2, z); return m; };
// the same photo on all four sides of a tower stage
const stage = (n, w, h, x, y, z, top = w) => { const g = new THREE.BoxGeometry(w, h, w); if (top !== w) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) p.setXYZ(i, p.getX(i) * top / w, p.getY(i), p.getZ(i) * top / w); g.computeVertexNormals(); } const m = new THREE.Mesh(g, shotM(n)); m.position.set(x, y + h/2, z); return m; };
// eight-sided stage: wide faces A, narrow faces B, each with its slice of the photo
const octo = (n, a, b, h, x, y, z, ua, ub) => { const m = new Mesher(), r = a/2 + b * Math.SQRT1_2, P = []; for (let i = 0; i < 4; i++) { const t = i * Math.PI/2, c = Math.cos(t), s = Math.sin(t), q = (u, v) => [u * c - v * s, u * s + v * c]; P.push(q(a/2, r), q(-a/2, r)); } for (let i = 0; i < 8; i++) { const A = P[i], B = P[(i+1) % 8], w = i % 2 ? ub : ua, nx = (A[0]+B[0]), nz = (A[1]+B[1]), l = Math.hypot(nx, nz); m.quad([B[0], 0, B[1]], [A[0], 0, A[1]], [A[0], h, A[1]], [B[0], h, B[1]], [nx/l, 0, nz/l], [[w[0], 0], [w[1], 0], [w[1], 1], [w[0], 1]], WHITE); } const o = m.mesh(shotM(n)); o.position.set(x, y, z); return o; };
const garden = (g, R, w, z, y = .8) => { const m = new Mesher(), cols = [['#35522c', '#4c6f38', '#7d9a4b'], ['#4c6f38', '#8a964c', '#c79a3a'], ['#7a2c4c', '#b84a7a', '#4c6f38']]; for (let x = -w/2; x <= w/2; x += 1.15) if (Math.abs(x) > 2.6) crown(m, R, x, y, z + (R() - .5) * .6, .95, .85, 11, .52, cols[R() * 3 | 0]); g.add(m.mesh(leafy())); }; let gardenM; const leafy = () => gardenM ??= (() => { const t = new THREE.MeshLambertMaterial({ map: leafTex(), vertexColors: true, alphaTest: .42, side: THREE.DoubleSide }); t.userData.shared = true; t.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n normal = normalize(vNormal);'); }; return t; })();
const gable = (w, h, d, color, y, z) => { const g = new THREE.CylinderGeometry(.01, w * .7071, h, 4, 1); g.rotateY(Math.PI/4); g.scale(1, 1, d / w); const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color })); m.position.set(0, y + h/2, z); return m; };

const MARKS = {
 // Jaro Cathedral: the real limestone front, with modelled bell towers, nave, lamps and garden
 jaro() { const g = new THREE.Group(), k = new Kit(), R = rng(31), cr = '#efe2ca', c2 = '#dccdb2', W = 27, u = W / 1064, Y = p => (1100 - p) * u;
  g.add(sheet('jaro', W, 720 * u, 0, -1.2, 6, { alphaTest: .5, side: THREE.DoubleSide }), block('stone', W - .4, 9.2, 4, 0, 0, 1.9), block('stone', 17, 9.6, 34, 0, 0, 20), gable(18.4, 5.4, 35, '#8d4a3c', 9.6, 20));
  for (const s of [-1, 1]) { const x = s * 9.1, z = 3.2; k.box(5.2, Y(690), 5.2, cr, x, Y(690)/2, z); g.add(stage('jaro1', 5.2, Y(505) - Y(690), x, Y(690), z), stage('jaro2', 3.6, Y(322) - Y(455), x, Y(455), z));
   k.box(5.9, .5, 5.9, c2, x, Y(490), z); k.box(5.6, .3, 5.6, cr, x, Y(505), z); for (const [dx, dz, w, d] of [[0, -2.8, 5.8, .22], [0, 2.8, 5.8, .22], [-2.8, 0, .22, 5.8], [2.8, 0, .22, 5.8]]) { k.box(w, .16, d, cr, x + dx, Y(456), z + dz); for (let i = -6; i <= 6; i++) k.cyl(.07, .1, .62, 6, cr, x + dx + (w > 1 ? i * .44 : 0), Y(473), z + dz + (d > 1 ? i * .44 : 0)); }
   k.box(4.3, .5, 4.3, c2, x, Y(312), z); k.cyl(2, 1.8, Y(255) - Y(302), 8, cr, x, (Y(255) + Y(302))/2, z, 0, Math.PI/8); k.cyl(2.1, 2.1, .14, 8, c2, x, Y(254), z, 0, Math.PI/8); k.add(new THREE.ConeGeometry(1.8, Y(48) - Y(255), 8), cr, x, (Y(48) + Y(255))/2, z, 0, Math.PI/8); k.box(.12, 1.3, .12, '#8b8f8e', x, Y(48) + .5, z); k.box(.9, .12, .12, '#8b8f8e', x, Y(48) + .75, z); }
  for (let i = -36/2; i < 36/2; i += 3) for (let j = 0; j < 7; j++) k.box(2.94, .08, 2.94, ['#a9a296', '#b3ac9f', '#9f988c'][(i * 7 + j * 5 & 0x7fff) % 3], i + 1.5, .0, -3 - j * 3); for (const x of [-11, -6.2, 6.2, 11]) lantern(k, x, -6.5); for (const x of [-9, -3.6, 3.6, 9]) k.cyl(.85, .6, 1.3, 14, '#a8452e', x, .65, -7.4); garden(g, R, 26, -4.4, .9); garden(g, R, 22, -7.4, 1.5); for (let i = 0; i < 9; i++) for (const s of [-1, 1]) k.box(.9, 6.4, .8, '#b9ac98', s * 8.6, 3.2, 6 + i * 3.8); g.add(k.mesh()); return g; },
 // Jaro Belfry: brick and limestone, square base and two eight-sided stages
 belfry() { const g = new THREE.Group(), k = new Kit(), w = '#cfcac0', d = '#6f6a64'; g.add(stage('belf1', 8.8, 10.6, 0, 0, 0, 8.2), octo('belf2', 4.7, 1.7, 8, 0, 11, 0, [0, 1], [0, .19]), octo('belf3', 4.1, 1.5, 6.8, 0, 19.2, 0, [0, 1], [0, .19]));
  k.box(9.1, .5, 9.1, d, 0, 10.75, 0); k.box(9.4, .16, 9.4, '#8d877f', 0, 11.02, 0); k.cyl(3.85, 3.7, .4, 8, w, 0, 19.1, 0, 0, Math.PI/8); k.cyl(3.5, 3.3, .5, 8, w, 0, 26.1, 0, 0, Math.PI/8); for (let i = 0; i < 8; i++) { const a = i * Math.PI/4 + Math.PI/8; k.box(.6, .7, .6, w, Math.cos(a) * 3.1, 26.6, Math.sin(a) * 3.1, 0, -a, 0); } k.add(new THREE.SphereGeometry(2, 18, 8, 0, 6.3, 0, 1.57), '#d8d4ca', 0, 26.2, 0); k.cyl(.8, .85, 1.4, 10, '#e2ded4', 0, 28.6, 0); k.add(new THREE.SphereGeometry(.85, 12, 6, 0, 6.3, 0, 1.57), '#d8d4ca', 0, 29.2, 0); k.box(.1, 1.7, .1, '#8b8f8e', 0, 30.6, 0); k.box(1, .1, .1, '#8b8f8e', 0, 30.9, 0);
  for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { k.box(1, 1, 1, '#9a5a45', x * 3.5, 11.5, z * 3.5); k.cyl(.2, .36, 1.7, 8, '#e4e1d9', x * 3.5, 12.8, z * 3.5); k.ball(.2, '#e4e1d9', x * 3.5, 13.8, z * 3.5); } g.add(k.mesh()); return g; },
 // Molo Church: coral-stone front in two tiers, eight-sided belfries and red spires
 molo() { const g = new THREE.Group(), k = new Kit(), R = rng(57), st = '#a39d84', dk = '#7d7864', rd = '#a62a33', W = 23, H = 13.8; g.add(sheet('molo', W, H, 0, -1.52), block('coral', W - .04, H, 5, 0, 0, 1, 5), block('coral', 14, 10.5, 34, 0, 0, 20, 5), gable(15.4, 5, 35, '#7d4338', 10.5, 20), sheet('molog', 8.6, 6.7, H - .15, -1.45, 5, { alphaTest: .45, side: THREE.DoubleSide }));
  for (const y of [7.9, H]) k.box(W + .7, .34, 5.8, dk, 0, y, 1); for (const x of [-11.3, 11.3]) g.add(block('coral', .9, H, .5, x, 0, -1.45, 3));
  for (const s of [-1, 1]) { const x = s * 7, z = 1.1; g.add(octo('molob', 2.2, 2.2, 4.8, x, H + .1, z, [0, .6], [.6, 1])); k.cyl(3.15, 3, .4, 8, dk, x, H + 5, z, 0, Math.PI/8); for (let i = 0; i < 8; i++) { const a = i * Math.PI/4 + Math.PI/8; k.box(.3, 5, .3, st, x + Math.cos(a) * 2.9, H + 2.5, z + Math.sin(a) * 2.9, 0, -a, 0); k.box(.34, .8, .34, dk, x + Math.cos(a) * 2.8, H + 5.5, z + Math.sin(a) * 2.8, 0, -a, 0); k.add(new THREE.ConeGeometry(.26, 1.1, 5), dk, x + Math.cos(a) * 2.8, H + 6.4, z + Math.sin(a) * 2.8); k.box(.07, 5, .07, '#a5343c', x + Math.cos(a) * 1.3, H + 7.6, z + Math.sin(a) * 1.3, Math.sin(a) * -.46, 0, Math.cos(a) * .46); }
   k.cyl(.36, 2.62, 4.9, 8, rd, x, H + 7.6, z, 0, Math.PI/8); k.cyl(.5, .4, 1.2, 8, '#7a1c25', x, H + 10.5, z); k.add(new THREE.ConeGeometry(.44, 2.3, 8), rd, x, H + 12.2, z); k.box(.06, .8, .06, dk, x, H + 13.6, z); }
  for (let i = -33/2; i < 33/2; i += 3) for (let j = 0; j < 6; j++) k.box(2.94, .08, 2.94, ['#a9a296', '#b3ac9f', '#9f988c'][(i * 7 + j * 5 & 0x7fff) % 3], i + 1.5, .0, -3 - j * 3); for (let i = 0; i < 3; i++) k.box(7 - i, .18, 1, '#9b9684', 0, .09 + i * .18, -3.4 + i * .6); for (const x of [-9.5, 9.5]) { k.cyl(.12, .16, 4.4, 10, '#e6e3da', x, 2.2, -7); k.ball(.36, '#f3f1e4', x, 4.7, -7, 1, 2); } for (const x of [-6, 6]) { k.cyl(.95, .4, 1, 14, '#dcd9d0', x, 1.6, -7); k.cyl(.55, .7, 1.1, 12, '#dcd9d0', x, .55, -7); } garden(g, R, 23, -3.4, .95); garden(g, R, 19, -7, 2.2); g.add(k.mesh()); return g; },
 // Provincial Capitol (Casa Real): white, one long hipped roof, colonnade and arcade
 capitol() { const g = new THREE.Group(), k = new Kit(), R = rng(83), w = '#e4e6e4', W = 42, H = 13; g.add(sheet('capitol', W, H, 0, -.02)); k.box(W - .02, H, 15, w, 0, H/2, 7.52); k.box(W + 3.4, .4, 18.4, '#eceeec', 0, H + .1, 7.5);
  const rf = new THREE.BufferGeometry(), a = [-23, -1.9], b = [23, 16.9], y = H + .3, t = H + 4.4, m = new Mesher(), rc = C('#57504a'), q = (p, n) => m.quad(...p, n, UV(), rc); q([[a[0], y, a[1]], [b[0], y, a[1]], [14, t, 7.5], [-14, t, 7.5]], [0, .8, -.6]); q([[a[0], y, b[1]], [b[0], y, b[1]], [14, t, 7.5], [-14, t, 7.5]], [0, .8, .6]); m.tri([a[0], y, a[1]], [a[0], y, b[1]], [-14, t, 7.5], [-.5, .8, 0], [0, 0], [1, 0], [0, 1], rc, rc, rc); m.tri([b[0], y, a[1]], [b[0], y, b[1]], [14, t, 7.5], [.5, .8, 0], [0, 0], [1, 0], [0, 1], rc, rc, rc); g.add(m.mesh(solid));
  for (let i = 0; i < 6; i++) k.cyl(.42, .5, 6.9, 14, '#eceeec', -11.3 + i * 4.52, 8.25, -.35); k.box(24, .3, 1, '#e4e6e4', 0, 4.75, -.4); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { k.box(.1, 4.6, 1.9, '#2a2f30', s * 21, 8, 3 + i * 4.5); k.box(.4, .16, 2.6, '#6d665f', s * 21.3, 10.5, 3 + i * 4.5); }
  for (let j = 0; j < 6; j++) for (let i = -21; i < 21; i += 3) k.box(2.94, .08, 2.94, (i + j) % 2 ? '#a9a296' : '#b3ac9f', i + 1.5, 0, -5.5 - j * 2.5); for (let i = -20; i <= 20; i += 1.25) if (Math.abs(i) > 4) { k.box(.08, .8, .08, '#e6e4dc', i, .45, -18.4); k.box(1.25, .06, .06, '#e6e4dc', i, .8, -18.4); } k.cyl(.07, .1, 12, 8, '#cfd4d2', -15, 6, -5); k.box(2.4, .62, .05, '#1f4f9c', -13.7, 11.5, -5); k.box(2.4, .62, .05, '#c8352b', -13.7, 10.88, -5); k.add(new THREE.ConeGeometry(.62, 1, 3), '#eee', -14.5, 11.2, -5.03, 0, 0, -Math.PI/2, [1, 1, .1]); garden(g, R, 38, -4, .9); g.add(k.mesh()); return g; },
 // Plaza Libertad: monument, lawn and paths
 libertad() { const k = new Kit(), lf = new Mesher(), Rn = rng(77), g = new THREE.Group(), t = '#e9dfc6'; k.cyl(13, 13, .16, 32, '#d8cdb2', 0, .02, 4); k.cyl(11, 11, .2, 32, '#7c8f50', 0, .04, 4); k.box(2.4, .26, 26, '#d8cdb2', 0, .06, 4); k.box(26, .26, 2.4, '#d8cdb2', 0, .06, 4); for (let i = 0; i < 4; i++) k.rbox(6 - i * 1.1, .4, 6 - i * 1.1, .06, t, 0, .3 + i * .4, 4); k.rbox(1.9, 3.6, 1.9, .12, t, 0, 3.4, 4); k.rbox(2.4, .4, 2.4, .1, '#cbbb9a', 0, 5.3, 4); k.cap(.34, 1, '#5b5a52', 0, 6.5, 4); k.ball(.26, '#5b5a52', 0, 7.6, 4, 1, 2); k.cap(.1, .8, '#5b5a52', .42, 7.1, 4, 0, 0, -.7); k.cyl(.05, .05, 2.6, 6, '#5b5a52', .75, 7.4, 4); for (let i = 0; i < 8; i++) { const a = i * .785 + .39; crown(lf, Rn, Math.sin(a) * 8.4, 3.9, 4 + Math.cos(a) * 8.4, 2, 1.5, 34, .85, ['#3f5a2b', '#587a38', '#7b9a4c']); k.cyl(.16, .24, 2.6, 7, '#7a5a40', Math.sin(a) * 8.4, 1.4, 4 + Math.cos(a) * 8.4); k.rbox(1.6, .14, .5, .05, '#a9582f', Math.sin(a + .39) * 6, .55, 4 + Math.cos(a + .39) * 6, 0, a + .39, 0); } g.add(k.mesh(), lf.mesh(leafy())); return g; }
};
