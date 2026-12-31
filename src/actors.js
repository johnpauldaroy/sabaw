// Scooter, vehicles, customers, the bowl, faces. All drawn in code, no model files.
// Look: hand-painted toy jeepney art. Rounded shapes, three-step shading, ink outlines.
import * as THREE from 'three';
import { Kit, rounded, toon, ink } from './city.js';
import { hero, traffic, figure, hasModel } from './models.js';

const INK = ink(1), TOON = toon();
const tex = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
// painted metal that reflects the sky; used for everything on wheels
const PAINT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .38, metalness: .12, envMapIntensity: .9 });
const metal = geo => { const g = new THREE.Group(), m = new THREE.Mesh(geo, PAINT); m.castShadow = m.receiveShadow = true; g.add(m); return g; };
// one inked toy: shaded mesh plus its outline
const toy = (geo, mat = TOON, line = INK) => { const g = new THREE.Group(), m = new THREE.Mesh(geo, mat); m.castShadow = true; g.add(m, new THREE.Mesh(geo, line)); return g; };
// the player's vehicle and its bowl; the models come from models.js and must be loaded first
const BOWL = { scooter: [0, 1.05, .87, .31], bike: [0, 1.05, .87, .31], bigbike: [0, 1.05, .87, .31], trike: [.32, 2, .2, .38], jeep: [0, 2.735, 1.9, .62] };
export function makeRide(id) { const h = hero(id), [x, y, z, s] = BOWL[id], bowl = makeBowl(false); bowl.group.scale.setScalar(s); bowl.group.position.set(x, y, z); h.g.add(bowl.group); if (id === 'jeep') signs(h.g, 1); return { ...h, bowl }; }

// ---- the batchoy bowl; unit radius about 1 ----
const china = tex(1024, 128, x => { x.fillStyle = '#fffaf0'; x.fillRect(0, 0, 1024, 128); x.fillStyle = '#e23a24'; x.fillRect(0, 0, 1024, 26); x.fillStyle = '#ffc933'; x.fillRect(0, 30, 1024, 5); x.fillRect(0, 112, 1024, 5);
  for (let i = 0; i < 10; i++) { const X = 51 + i * 102; x.strokeStyle = '#1f5fa8'; x.lineWidth = 4; x.beginPath(); x.moveTo(X - 44, 84); x.quadraticCurveTo(X - 22, 56, X, 76); x.quadraticCurveTo(X + 22, 96, X + 46, 74); x.stroke(); x.fillStyle = '#2f77c4'; for (let p = 0; p < 6; p++) { x.beginPath(); x.ellipse(X + Math.cos(p * 1.047) * 11, 72 + Math.sin(p * 1.047) * 11, 8, 5, p * 1.047, 0, 7); x.fill(); } x.fillStyle = '#ffc933'; x.beginPath(); x.arc(X, 72, 6, 0, 7); x.fill(); x.fillStyle = '#4a9a5a'; for (const q of [-34, 32]) { x.beginPath(); x.ellipse(X + q, 82, 9, 4, q, 0, 7); x.fill(); } } });
const broth = tex(256, 256, x => { const g = x.createRadialGradient(128, 128, 20, 128, 128, 128); g.addColorStop(0, '#d98a35'); g.addColorStop(.8, '#c9772a'); g.addColorStop(1, '#a95a1c'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 46; i++) { const r = 3 + (i * 7) % 9, X = 128 + Math.cos(i * 2.4) * (i * 2.5), Y = 128 + Math.sin(i * 2.4) * (i * 2.5); x.fillStyle = '#f4b65c88'; x.beginPath(); x.arc(X, Y, r, 0, 7); x.fill(); x.strokeStyle = '#ffe0a0aa'; x.lineWidth = 1.5; x.stroke(); } });
export function makeBowl(detail) {
  const group = new THREE.Group(), n = detail ? 44 : 22, V = a => a.map(p => new THREE.Vector2(...p));
  const shell = new THREE.LatheGeometry(V([[0, 0], [.42, 0], [.5, .03], [.52, .1], [.82, .34], [1.02, .7], [1.09, .96], [1.07, 1], [1.03, .97], [.95, .7], [.76, .38], [.45, .17], [0, .15]]), n);
  const bm = new THREE.MeshToonMaterial({ color: '#fffaf0', gradientMap: TOON.gradientMap, side: THREE.DoubleSide }); const sh = new THREE.Mesh(shell, bm); sh.castShadow = true; const rim = new THREE.LatheGeometry(V([[0, 0], [.42, 0], [.5, .03], [.52, .1], [.82, .34], [1.02, .7], [1.09, .96], [1.07, 1]]), n); group.add(sh); if (detail) group.add(new THREE.Mesh(rim, ink(1.5)));
  group.add(new THREE.Mesh(new THREE.LatheGeometry(V([[.79, .31], [.835, .34], [1.035, .7], [1.105, .97]]), n), new THREE.MeshToonMaterial({ map: china, gradientMap: TOON.gradientMap })));
  const base = new THREE.Mesh(new THREE.CircleGeometry(.5, n), bm); base.rotation.x = -Math.PI/2; base.position.y = .185; group.add(base);
  const soup = new THREE.Group(); group.add(soup);
  const disc = new THREE.Mesh(new THREE.CircleGeometry(1, n), new THREE.MeshLambertMaterial({ map: broth, emissive: '#8a4a14', emissiveIntensity: .3, side: THREE.DoubleSide })); disc.rotation.x = -Math.PI/2; soup.add(disc);
  const k = new Kit(), N = detail ? 9 : 3; for (let i = 0; i < N; i++) for (let j = 0; j < (detail ? 3 : 2); j++) k.add(new THREE.TorusGeometry(.17 + ((i + j) % 4) * .055, .024, 6, detail ? 26 : 12, 4.6), j % 2 ? '#ffe08a' : '#f3c95f', Math.cos(i * 2.1) * .36, .015 + j * .028, Math.sin(i * 2.1) * .36, Math.PI/2 + .16 * (j - 1), 0, i + j * 1.3);
  k.ball(.25, '#fffdf4', .36, .07, -.24, [1, .5, 1.22], 2); k.ball(.145, '#f28a1c', .36, .155, -.24, [1, .42, 1.12], 2); k.ball(.04, '#ffd27a', .32, .22, -.29, 1, 1); // egg
  for (const [x, z, r, q] of [[-.42, .26, .17, .4], [-.2, .47, .14, 1.4], [-.55, -.02, .13, 2.2], [.12, .54, .15, .9], [-.36, .5, .11, 0]]) { k.add(rounded(r * 1.9, r * .8, r * 1.3, r * .35), '#dd9a42', x, .1, z, .2, q, .15); k.add(rounded(r * 1.2, r * .5, r * .8, r * .22), '#f3c06a', x, .1 + r * .4, z, .2, q, .15); } // chicharon
  for (const [x, z, q] of [[-.12, -.5, .3], [-.34, -.38, 1], [.06, -.34, 2]]) k.add(rounded(.32, .07, .17, .03), '#9a5a3c', x, .08, z, .15, q, 0); // pork slices
  if (detail) for (const [x, z, q] of [[.5, .3, 0], [.38, .44, 1.2]]) k.add(new THREE.TorusGeometry(.12, .045, 6, 12, 5), '#c9785a', x, .07, z, Math.PI/2, 0, q);
  for (let i = 0; i < (detail ? 22 : 8); i++) k.add(new THREE.TorusGeometry(.042, .018, 5, 9), i % 3 ? '#4fa33c' : '#8fcf5a', Math.cos(i * 2.4) * (.12 + (i % 6) * .11), .1 + (i % 3) * .02, Math.sin(i * 2.4) * (.12 + (i % 6) * .11), Math.PI/2 + (i % 3 - 1) * .4, 0, 0);
  const bits = new THREE.Group(), bg = k.geo(); bits.add(new THREE.Mesh(bg, TOON)); if (detail) bits.add(new THREE.Mesh(bg, ink(.9))); soup.add(bits);
  const set = (level, tx, tz) => { const l = Math.max(0, level), y = .2 + l * .68, r = y < .38 ? .5 + (y - .17) * 1.3 : y < .7 ? .76 + (y - .38) * .55 : .94 + (y - .7) * .3; soup.position.y = y; disc.visible = l > .01; disc.scale.setScalar(r); bits.scale.set(Math.min(1, r * .98), 1, Math.min(1, r * .98)); const cap = .16 + (1 - l) * .35; soup.rotation.set(Math.max(-cap, Math.min(cap, tz)), 0, Math.max(-cap, Math.min(cap, tx))); };
  set(1, 0, 0); return { group, set };
}

// ---- vehicles; forward is -z ----
const plates = ['LUGAR LANG', 'PALANGGA KO', 'HALONG KAMO', 'JARO - LA PAZ', 'HINAY LANG', 'AMBOT LANG'], SIGN = '"Lilita One","Arial Black",sans-serif';
const lit = t => new THREE.MeshLambertMaterial({ map: t, emissive: '#fff', emissiveMap: t, emissiveIntensity: .22 });
const plateMat = plates.map((s, i) => lit(tex(256, 64, x => { x.fillStyle = ['#e23a24', '#12707a', '#1f4f9c'][i % 3]; x.fillRect(0, 0, 256, 64); x.strokeStyle = '#ffc933'; x.lineWidth = 5; x.strokeRect(5, 5, 246, 54); x.fillStyle = '#ffe39a'; x.font = `900 34px ${SIGN}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, 128, 34, 222); })));
const J = [['#f2ede0', '#e23a24', '#1f4f9c'], ['#1f9a8c', '#ffc933', '#e23a24'], ['#e23a24', '#ffe39a', '#12707a'], ['#2f6bc4', '#ffc933', '#ef6aa0'], ['#ffc933', '#e23a24', '#1f4f9c']], WORDS = ['ILOILO', 'LA PAZ', 'JARO', 'MOLO', 'DINAGYANG'];
// painted sides: sunburst, stripes, stars and a town name, each jeepney in its own colours
const sideMat = J.map(([a, b, c], i) => lit(tex(1024, 160, x => { x.fillStyle = a; x.fillRect(0, 0, 1024, 160); const X = 230 + i * 40; x.save(); x.beginPath(); x.rect(0, 22, 1024, 96); x.clip(); x.fillStyle = b; x.fillRect(0, 22, 1024, 96); x.fillStyle = c; for (let r = 0; r < 18; r++) { x.beginPath(); x.moveTo(X, 70); x.arc(X, 70, 900, r * .349, r * .349 + .17); x.fill(); } x.fillStyle = a; x.beginPath(); x.arc(X, 70, 42, 0, 7); x.fill(); x.fillStyle = '#ffe39a'; x.beginPath(); x.arc(X, 70, 32, 0, 7); x.fill(); x.restore();
  const star = (p, q, r, f) => { x.fillStyle = f; x.beginPath(); for (let j = 0; j < 10; j++) { const R = j % 2 ? r * .45 : r, t = j * .628 - 1.571; x.lineTo(p + Math.cos(t) * R, q + Math.sin(t) * R); } x.fill(); }; star(X, 71, 26, '#e23a24'); star(930, 70, 30, '#fff8e8'); star(870, 70, 17, '#fff8e8'); star(60, 70, 26, '#fff8e8');
  x.font = `900 88px ${SIGN}`; x.textBaseline = 'middle'; x.lineWidth = 14; x.lineJoin = 'round'; x.strokeStyle = '#2b1a14'; x.strokeText(WORDS[i], X + 110, 74, 400); x.fillStyle = '#fff8e8'; x.fillText(WORDS[i], X + 110, 74, 400); for (let j = 0; j < 32; j++) { x.fillStyle = [c, '#fff8e8', b][j % 3]; x.beginPath(); x.moveTo(j * 32, 124); x.lineTo(j * 32 + 32, 124); x.lineTo(j * 32 + 16, 150); x.fill(); } x.fillStyle = '#2b1a14'; x.fillRect(0, 18, 1024, 5); x.fillRect(0, 118, 1024, 5); })));
const cache = {};
export const SPEC = { jeep: { hw: .98, hl: 3 }, car: { hw: .88, hl: 2.05 }, trike: { hw: .92, hl: 1.3 }, van: { hw: .95, hl: 2.4 }, sofa: { hw: 1.35, hl: 1.4 } };
const CAR = ['#f1eee4', '#8fb7c9', '#3f4a55', '#b9281f', '#c9c7c0'], TRIKE = [['#1f8a5b', '#ffc933'], ['#2456b0', '#ef6aa0'], ['#d8321f', '#ffe39a']];
// name boards and painted panels on a jeepney
function signs(g, v) { const pl = (w, h, m, x, y, z, ry) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); p.position.set(x, y, z); p.rotation.y = ry; g.add(p); }; pl(1.5, .3, plateMat[v % 6], 0, 2.42, 3.045, 0); pl(1.4, .28, plateMat[(v + 3) % 6], 0, 2.46, -1.592, Math.PI); for (const s of [-1, 1]) pl(4.16, .72, sideMat[v % 5], s * .944, 1.0, .84, s * Math.PI/2); }
// soft dark patch under every vehicle; it grounds them even where real shadows are off
const SHADE = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), shadeM = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -8, polygonOffsetUnits: -8, map: (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), d = x.createImageData(64, 64), f = (i, j) => { const u = Math.abs(i / 31.5 - 1), v = Math.abs(j / 31.5 - 1), r = (u ** 3 + v ** 3) ** (1 / 3); let k = Math.min(1, Math.max(0, (1 - r) / .55)); return k * k * (3 - 2 * k); }; for (let j = 0; j < 64; j++) for (let i = 0; i < 64; i++) { const k = (j * 64 + i) * 4; d.data[k] = 30; d.data[k+1] = 22; d.data[k+2] = 22; d.data[k+3] = 150 * f(i, j); } x.putImageData(d, 0, 0); return new THREE.CanvasTexture(c); })() });
makeVehicle.shade = () => { const m = new THREE.Mesh(SHADE, shadeM); m.renderOrder = 1; return m; };
export function makeVehicle(type, v) {
  const g = new THREE.Group(), S = SPEC[type], sh = new THREE.Mesh(SHADE, shadeM); sh.scale.set(S.hw * 2.7, 1, S.hl * 2.35); sh.position.y = .035; sh.renderOrder = 1; g.add(sh);
  if (type === 'jeep') { const [a, b, c] = J[v % 5]; const t = traffic('jeep', { paintA: a, paintB: b, paintC: c }, v % 5); g.add(t); g.userData.far = t.userData.far; signs(g, v);
    cache[v % 3] ??= (() => { const k = new Kit(); k.rbox(.95, .48, .9, .1, [c, '#c98a45', b][v % 3], .22, 2.96, 1.3); k.rbox(.96, .09, .91, .03, '#5a3a2c', .22, 2.96, 1.3); k.ball(.36, '#e9d3a0', -.42, 2.94, .3, [1, .8, 1], 2); k.ball(.32, '#d9bd84', -.38, 2.92, 1, [1, .75, 1], 2); return k.geo(); })(); if (v % 2) g.add(metal(cache[v % 3])); }
  if (type === 'car' || type === 'van') { const t = traffic(type, { paintA: CAR[v % 5] }, v % 5); g.add(t); g.userData.far = t.userData.far; }
  if (type === 'trike' || type === 'sofa') { const [a, b] = TRIKE[v % 3]; const t = traffic('trike', { paintA: a, paintB: b }, v % 3); g.add(t); g.userData.far = t.userData.far;
    if (type === 'sofa') { cache.sofa ??= (() => { const k = new Kit(), p = '#d8658a', q = '#b94a70'; k.rbox(2.7, .36, 1.05, .15, q, 0, 2.18, .2); for (const x of [-.6, .6]) k.rbox(1.14, .26, .95, .12, p, x, 2.42, .12); k.rbox(2.7, .85, .32, .15, q, 0, 2.6, .68); for (const x of [-.6, .6]) k.rbox(1.1, .55, .2, .1, p, x, 2.68, .52); for (const s of [-1, 1]) { k.rbox(.34, .68, 1.1, .16, q, s * 1.26, 2.42, .2); k.cap(.018, 1.1, '#e9d3a0', s * .7, 2.3, -.36, .3); } return k.geo(); })(); g.add(metal(cache.sofa)); } }
  const br = new THREE.Mesh(new THREE.BoxGeometry(type === 'trike' || type === 'sofa' ? .5 : 1.7, .14, .05), new THREE.MeshBasicMaterial({ color: '#ff2a12' })); br.position.set(0, type === 'jeep' ? .76 : .95, SPEC[type].hl + .08); br.visible = false; g.add(br); g.userData.brake = br;
  return g;
}

// the sleeping aspin, curled up in the middle of the road
export function makeDog() { const k = new Kit(), a = '#d09a56', b = '#f3e0ba', c = '#a8713a';
  k.ball(.5, a, 0, .27, 0, [1.25, .56, .95], 3); k.ball(.3, c, -.2, .42, -.1, [1.2, .5, 1], 2); k.ball(.3, a, -.42, .27, .12, [1, .85, 1], 2); k.ball(.27, a, .52, .26, .3, [1.05, .88, .95], 3); k.ball(.15, b, .66, .2, .46, [1.1, .75, 1], 2); k.ball(.055, '#2b1a14', .74, .24, .57, [1.1, .8, .9], 1);
  for (const [x, z, r] of [[.38, .2, .5], [.62, .12, -.2]]) k.add(new THREE.ConeGeometry(.1, .2, 6), c, x, .5, z, .3, 0, r, [1, 1, .6]); for (const [x, z] of [[.52, .52], [.7, .38]]) k.cap(.014, .09, '#2b1a14', x, .32, z, 0, .7, Math.PI/2); // closed eyes
  for (let i = 0; i < 6; i++) k.ball(.085 - i * .007, i > 3 ? b : a, -.62 + i * .13 + i * i * .012, .13, .34 + Math.sin(i * .55) * .16, 1, 1); for (const x of [.1, .3]) k.cap(.07, .3, b, x, .09, .5, Math.PI/2, 0, .5); return toy(k.geo()); }
export function makeHole() { const g = new THREE.Group(), o = new THREE.Mesh(new THREE.CircleGeometry(.95, 9), new THREE.MeshLambertMaterial({ color: '#8b8480' })), i = new THREE.Mesh(new THREE.CircleGeometry(.72, 8), new THREE.MeshLambertMaterial({ color: '#2f2a2a' })); o.scale.y = .8; i.scale.y = .78; o.rotation.x = i.rotation.x = -Math.PI/2; o.position.y = .05; i.position.y = .07; g.add(o, i); return g; }
export function makeBird() { const g = new THREE.Group(), k = new Kit(); k.ball(.17, '#8f98a8', 0, 0, 0, [.8, .8, 1.5]); k.ball(.1, '#5d6b80', 0, .1, -.24); k.box(.03, .03, .08, '#f2a33a', 0, .09, -.36); g.add(new THREE.Mesh(k.geo(), TOON)); const w = [-1, 1].map(s => { const p = new THREE.Group(), m = new THREE.Mesh(new THREE.BoxGeometry(.42, .02, .2), new THREE.MeshLambertMaterial({ color: '#c3cad6' })); m.position.x = s * .24; p.add(m); g.add(p); return p; }); g.userData.w = w; return g; }

// ---- faces, drawn on canvas and used both in the chat bubble and on the 3D heads ----
export const WHO = {
  baby: { name: 'Nang Baby', skin: '#e0b088', hair: '#5a3a2c' },
  dado: { name: 'Lolo Dado', skin: '#b8815a', hair: '#efece4' },
  boy: { name: 'Sir Boy', skin: '#d9a878', hair: '#2a1f1c' }
};


// eyes [turn, look up], lids closed 0..1, brows raise, brows tilt, mouth
const MOOD = { normal: [0, 0, 0, 0, 0, 'normal'], look: [0, -.42, .3, .004, .04, 'normal'], happy: [0, 0, .28, .014, -.1, 'happy'], meh: [.22, 0, .2, 0, .06, 'meh'], side: [.42, .02, .36, -.004, .3, 'side'], empty: [0, -.3, .06, .013, -.24, 'empty'], sweet: [0, 0, .3, .008, -.16, 'sweet'] };
export function makeCustomer(who) {
  const g = new THREE.Group(), bowl = makeBowl(true); bowl.group.scale.setScalar(.21); bowl.group.position.set(0, 1.0, -.6); bowl.group.visible = false; g.add(bowl.group); let f = null, now = 'normal', blink = 2, shut = 0;
  const pose = () => { if (!f) return; const [t, u, l, b, k, mo] = MOOD[now] ?? MOOD.normal, lid = .78 - 1.5 * Math.max(l, shut); for (const n in f.at) { const m = f.at[n], s = n.endsWith('L') ? -1 : 1; if (n.startsWith('mouth_')) m.visible = n === 'mouth_' + mo; else if (n.startsWith('eye')) m.rotation.set(u, -t, 0); else if (n.startsWith('lid')) m.rotation.x = lid; else if (n.startsWith('brow')) { m.rotation.z = s * k; m.position.y = m.userData.y + b; } } };
  return { g, bowl, get head() { return f?.head ?? g.userData.h ?? (g.userData.h = new THREE.Object3D()); }, load() { if (f || !hasModel(who)) return; f = figure(who); g.add(f.g); pose(); }, face(m) { now = m; pose(); }, tick(dt) { if ((blink -= dt) < 0) blink = 2 + Math.random() * 3; const s = blink < .16 ? .5 : 0; if (s !== shut) { shut = s; pose(); } } };
}

