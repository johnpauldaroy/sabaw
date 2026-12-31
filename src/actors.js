// Scooter, vehicles, customers, the bowl, faces. All drawn in code, no model files.
// Look: hand-painted toy jeepney art. Rounded shapes, three-step shading, ink outlines.
import * as THREE from 'three';
import { Kit, rounded, toon, ink } from './city.js';
import { hero, traffic } from './models.js';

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
export function makeVehicle(type, v) {
  const g = new THREE.Group();
  if (type === 'jeep') { const [a, b, c] = J[v % 5]; g.add(traffic('jeep_lo', { paintA: a, paintB: b, paintC: c }, v % 5)); signs(g, v);
    cache[v % 3] ??= (() => { const k = new Kit(); k.rbox(.95, .48, .9, .1, [c, '#c98a45', b][v % 3], .22, 2.96, 1.3); k.rbox(.96, .09, .91, .03, '#5a3a2c', .22, 2.96, 1.3); k.ball(.36, '#e9d3a0', -.42, 2.94, .3, [1, .8, 1], 2); k.ball(.32, '#d9bd84', -.38, 2.92, 1, [1, .75, 1], 2); return k.geo(); })(); if (v % 2) g.add(metal(cache[v % 3])); }
  if (type === 'car' || type === 'van') g.add(traffic(type + '_lo', { paintA: CAR[v % 5] }, v % 5));
  if (type === 'trike' || type === 'sofa') { const [a, b] = TRIKE[v % 3]; g.add(traffic('trike_lo', { paintA: a, paintB: b }, v % 3));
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
export function drawFace(x, S, who, mood, sweet = 0, bg = null, blink = false, on3d = false) { // mood: normal look happy meh side empty sweet
  const w = WHO[who], u = S / 100, el = (a, b, r, q, c) => { x.fillStyle = c; x.beginPath(); x.ellipse(a * u, b * u, r * u, q * u, 0, 0, 7); x.fill(); };
  x.clearRect(0, 0, S, S); x.lineCap = 'round'; const ln = (c, t, f) => { x.strokeStyle = c; x.lineWidth = t * u; x.beginPath(); f(); x.stroke(); }, M = (a, b) => x.moveTo(a * u, b * u), Q = (a, b, c, d) => x.quadraticCurveTo(a * u, b * u, c * u, d * u), LN = (a, b) => x.lineTo(a * u, b * u);
  if (bg) { x.fillStyle = bg; x.fillRect(0, 0, S, S); if (who === 'baby') { el(50, 104, 40, 24, '#ef6aa0'); for (const [a, b] of [[24, 94], [42, 90], [60, 95], [76, 91]]) el(a, b, 3.4, 3.4, '#ffe39a'); el(50, 44, 37, 35, w.hair); for (const [a, b] of [[22, 25], [38, 13], [58, 12], [77, 24], [85, 42], [15, 43]]) { el(a, b, 9, 8, '#ff8fb8'); el(a, b, 5, 4.4, '#ffc3d9'); } } else if (who === 'boy') { el(50, 106, 42, 26, '#2f9d8c'); for (const [p, q] of [[26, 94], [44, 99], [62, 95], [78, 98]]) el(p, q, 5, 3, '#fff3d6'); el(50, 88, 11, 14, w.skin); } else { el(50, 106, 42, 26, '#fbfaf5'); el(50, 88, 11, 14, w.skin); } }
  if (!on3d) el(50, 53, 31, 34, w.skin); if (who === 'dado' && !on3d) { el(20, 53, 6, 9, w.skin); el(80, 53, 6, 9, w.skin); for (const s of [-1, 1]) { el(50 + s * 29, 38, 6, 10, w.hair); } }
  if (who === 'boy' && !on3d) { el(50, 26, 32, 15, '#d8321f'); el(50, 34, 36, 5, '#b32715'); el(50, 22, 9, 6, '#fff3d6'); }
  const happy = mood === 'happy', look = mood === 'look', side = mood === 'side', empty = mood === 'empty', sw = mood === 'sweet' ? .4 + sweet * .6 : 0;
  if (sw || happy) { x.globalAlpha = .35 + sw * .4; el(32, 63, 7, 4.5, '#e8607a'); el(68, 63, 7, 4.5, '#e8607a'); x.globalAlpha = 1; }
  const ink = '#2a1c18';
  for (const s of [-1, 1]) { const X = 50 + s * 14;
    if (happy || mood === 'sweet' && sweet > .55 || blink) ln(ink, 3, () => { M(X - 6, 51); Q(X, happy || !blink ? 43 : 53, X + 6, 51); });
    else if (look) ln(ink, 3, () => { M(X - 6, 50); Q(X, 55, X + 6, 50); });
    else { el(X, 49, 7.6, empty ? 8.6 : 7, ink); el(X, 49, 6.6, empty ? 7.6 : 6, '#fff'); el(X + (side ? 3.4 : 0), 49.5 + (empty ? 2 : 0), empty ? 2 : 3.2, empty ? 2 : 3.9, ink); el(X + (side ? 3.4 : 0) + 1.2, 48 + (empty ? 2 : 0), 1.2, 1.3, '#fff'); if (side) { x.fillStyle = w.skin; x.fillRect((X - 8) * u, 41 * u, 16 * u, 6 * u); ln(ink, 2.4, () => { M(X - 7, 47); LN(X + 7, 47); }); } }
    const by = happy ? 34 : empty ? 32 : side ? 41 : 37; ln(who === 'dado' ? '#f4f1ea' : '#4a2e24', 3, () => { M(X - 7, by + (sw ? -1 : 0) + (mood === 'meh' && s > 0 ? -4 : 0)); Q(X, by - 3 - sw * 3, X + 7, by); }); }
  if (!on3d) ln('#9a6340', 2.4, () => { M(50, 53); Q(55, 61, 48, 61.5); });
  if (who === 'dado') { ln('#96603e', 1.6, () => { for (const q of [27, 30]) { M(38, q); Q(50, q - 3, 62, q); } }); for (const s of [-1, 1]) ln('#96603e', 1.6, () => { M(50 + s * 24, 47); LN(50 + s * 28, 45); M(50 + s * 24, 51); LN(50 + s * 28, 52); }); } if (who === 'dado' && !on3d) { x.fillStyle = '#f4f1ea'; x.beginPath(); x.moveTo(50 * u, 63 * u); x.quadraticCurveTo(34 * u, 63 * u, 32 * u, 71 * u); x.quadraticCurveTo(44 * u, 69 * u, 50 * u, 68 * u); x.quadraticCurveTo(56 * u, 69 * u, 68 * u, 71 * u); x.quadraticCurveTo(66 * u, 63 * u, 50 * u, 63 * u); x.fill(); }
  const my = who === 'dado' ? 75 : 71;
  if (happy) { x.fillStyle = '#8c2a22'; x.beginPath(); x.moveTo(37 * u, (my - 3) * u); x.quadraticCurveTo(50 * u, (my + 17) * u, 63 * u, (my - 3) * u); x.fill(); x.fillStyle = '#fff'; x.fillRect(42 * u, (my - 1) * u, 16 * u, 3.4 * u); }
  else if (empty) el(50, my + 1, 4.5, 6, '#8c2a22');
  else ln('#a83a35', 3.6, () => { M(40, my); if (sw) Q(50, my + 6 + sweet * 6, 60, my); else if (mood === 'meh') LN(60, my - 2); else if (side) Q(50, my - 5, 60, my + 1); else Q(50, my + 3, 60, my); });
  if (who === 'boy') { ln('#2a1f1c', 2.4, () => { M(43, my + 10); Q(50, my + 14, 57, my + 10); }); }
  if (who === 'baby') { ln('#8c2a22', 0, () => {}); el(63.5, 64.5, 1.3, 1.3, '#4a2e24'); } if (who === 'baby' && !on3d) { for (const s of [-1, 1]) ln('#d9a521', 2, () => { x.arc((50 + s * 14) * u, 50 * u, 10 * u, 0, 7); }); ln('#d9a521', 2, () => { M(46, 49); LN(54, 49); }); el(19, 62, 2.6, 2.6, '#ffc933'); el(81, 62, 2.6, 2.6, '#ffc933'); }
}

const floral = tex(512, 512, x => { x.fillStyle = '#ef6a9c'; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 30; i++) { const X = (i * 173) % 512, Y = (i * 97 + (i % 3) * 40) % 512, c = ['#fff3d6', '#ffc933', '#7fd0c0'][i % 3]; for (const [ox, oy] of [[0, 0], [-512, 0], [512, 0], [0, -512], [0, 512]]) { x.fillStyle = '#3f8f6a'; for (const q of [.6, 3.4]) { x.beginPath(); x.ellipse(X + ox + Math.cos(q) * 30, Y + oy + Math.sin(q) * 30, 15, 7, q, 0, 7); x.fill(); } x.fillStyle = c; for (let p = 0; p < 5; p++) { x.beginPath(); x.ellipse(X + ox + Math.cos(p * 1.257) * 14, Y + oy + Math.sin(p * 1.257) * 14, 13, 9, p * 1.257, 0, 7); x.fill(); } x.fillStyle = '#b8325e'; x.beginPath(); x.arc(X + ox, Y + oy, 7, 0, 7); x.fill(); } } });
const aloha = tex(512, 512, x => { x.fillStyle = '#2f9d8c'; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 22; i++) { const X = (i * 149) % 512, Y = (i * 211) % 512; x.save(); x.translate(X, Y); x.rotate(i); x.fillStyle = i % 2 ? '#1f7a6d' : '#fff3d6'; for (let p = -3; p < 4; p++) { x.beginPath(); x.ellipse(0, -18, 6, 26, p * .42, 0, 7); x.fill(); } x.restore(); } });
export function makeCustomer(who) {
  const g = new THREE.Group(), k = new Kit(), w = WHO[who], head = new THREE.Group(), V = a => a.map(p => new THREE.Vector2(...p)), G = TOON.gradientMap;
  const body = (pts, o) => { const q = new THREE.LatheGeometry(V(pts), 28), m = new THREE.Mesh(q, new THREE.MeshToonMaterial({ gradientMap: G, ...o })); m.castShadow = true; g.add(m, new THREE.Mesh(q, INK)); };
  if (who === 'baby') { body([[.5, .3], [.485, .34], [.42, .7], [.35, 1], [.335, 1.18], [.31, 1.36], [.2, 1.47], [.1, 1.5]], { map: floral }); k.add(new THREE.TorusGeometry(.485, .028, 6, 36), '#fff3d6', 0, .33, 0, Math.PI/2); k.add(new THREE.TorusGeometry(.17, .035, 6, 22), '#fff3d6', 0, 1.47, 0, Math.PI/2); for (let i = 0; i < 3; i++) k.ball(.024, '#fff3d6', 0, 1.36 - i * .11, -.318 - i * .01, 1, 1); for (let i = 0; i < 11; i++) k.ball(.026, '#fffdf4', Math.cos(i * .57) * .13, 1.5 - Math.abs(Math.sin(i * .57)) * .02, Math.sin(i * .57) * .13, 1, 1); }
  else if (who === 'boy') { body([[.34, .72], [.355, .8], [.36, 1.04], [.32, 1.28], [.26, 1.42], [.13, 1.47]], { map: aloha }); body([[.35, .42], [.34, .5], [.32, .8]], { color: '#e9d9b0' }); k.rbox(.17, .12, .08, .03, '#2b2626', 0, 1.3, -.345); k.cyl(.042, .048, .05, 14, '#7b8a90', 0, 1.3, -.4, Math.PI/2); for (const s of [-1, 1]) k.cap(.011, .14, '#2b2626', s * .085, 1.4, -.28, .5, 0, s * .3); }
  else { body([[.3, .74], [.31, .8], [.325, 1.02], [.3, 1.26], [.25, 1.4], [.14, 1.46]], { color: '#fffaf0' }); body([[.33, .44], [.325, .5], [.315, .76], [.3, .82]], { color: '#5f8a52' }); k.add(new THREE.TorusGeometry(.315, .025, 6, 24), '#3f6b3c', 0, .8, 0, Math.PI/2); for (const s of [-1, 1]) k.cap(.05, .16, '#fffaf0', s * .17, 1.44, 0, 0, 0, s * .55); k.rbox(.5, .2, .05, .02, '#e23a24', .0, .98, .3); }
  for (const s of [-1, 1]) { const sl = who === 'baby'; if (who === 'boy') k.ball(.125, '#2f9d8c', s * .3, 1.35, -.01, [1, 1.05, 1], 2); k.cap(.075, .34, w.skin, s * .14, .28, 0); k.rbox(.17, .05, .34, .025, sl ? '#ffc933' : '#2f6bc4', s * .14, .03, -.05); k.ball(.08, w.skin, s * .14, .09, -.07, [.95, .6, 1.5], 2); k.cap(.03, .1, '#fff8e8', s * .14, .12, -.1, 0, 0, Math.PI/2);
    if (sl) k.ball(.135, '#ef6a9c', s * .3, 1.35, -.01, [1, 1.05, 1], 2); k.cap(.072, .3, w.skin, s * .375, 1.17, -.08, .5, 0, s * .22); k.cap(.062, .3, w.skin, s * .32, 1.02, -.32, 1.4, 0, s * .42); k.ball(.08, w.skin, s * .235, 1.045, -.5, [.9, 1, 1.1], 2); for (let i = 0; i < 3; i++) k.cap(.021, .05, w.skin, s * .19, 1.02 + i * .04, -.56, 0, 0, Math.PI/2); if (sl) k.add(new THREE.TorusGeometry(.068, .015, 5, 12), '#ffc933', s * .27, 1.035, -.42, .2); }
  k.cyl(.09, .11, .2, 12, w.skin, 0, 1.52, 0); g.add(toy(k.geo()));
  const h = new Kit(); h.add(new THREE.SphereGeometry(.31, 26, 20), w.skin, 0, 0, 0, 0, 0, 0, [.98, 1.05, .92]);
  if (who === 'baby') { h.add(new THREE.SphereGeometry(.335, 22, 16), w.hair, 0, .075, .055, 0, 0, 0, [1, 1, .92]); const rg = new THREE.LatheGeometry([[.03, -.1], [.075, -.1], [.09, -.085], [.09, -.06], [.078, -.05], [.078, -.025], [.09, -.015], [.09, .015], [.078, .025], [.078, .05], [.09, .06], [.09, .085], [.075, .1], [.03, .1]].map(p => new THREE.Vector2(...p)), 16), roll = (x, y, z, r = 0) => { h.add(rg, '#ff8fb8', x, y, z, 0, 0, Math.PI/2 + r); h.cyl(.045, .045, .206, 10, '#7a4b38', x, y, z, 0, 0, Math.PI/2 + r); };
    roll(0, .385, -.1); roll(-.245, .31, -.09, .68); roll(.245, .31, -.09, -.68); roll(-.365, .09, .0, 1.32); roll(.365, .09, .0, -1.32); roll(-.125, .4, .13, .3); roll(.125, .4, .13, -.3); for (const s of [-1, 1]) h.ball(.036, '#ffc933', s * .305, -.12, -.03, 1, 2); }
  else if (who === 'boy') { h.add(new THREE.SphereGeometry(.33, 22, 12, 0, 7, 0, 1.45), '#d8321f', 0, .06, .03, .08); h.add(new THREE.CylinderGeometry(.3, .32, .03, 22, 1, false, 1.9, 2.5), '#b32715', 0, .11, -.13, .14, 0, 0, [1, 1, 1.25]); h.ball(.03, '#fff3d6', 0, .385, .03, 1, 1); h.rbox(.2, .13, .03, .02, '#fff3d6', 0, .25, -.26, -.5); h.ball(.12, w.hair, 0, -.02, .23, [2.1, 1, .7], 2); for (const s of [-1, 1]) h.ball(.08, w.skin, s * .305, -.01, 0, [.55, 1.1, .85], 2); }
  else { for (const s of [-1, 1]) { h.ball(.085, w.skin, s * .305, -.01, -.01, [.55, 1.1, .85], 2); for (let i = 0; i < 4; i++) h.ball(.085, w.hair, s * (.29 - i * .035), .1 - i * .06, .07 + i * .06, [.8, 1, 1], 2); } for (let i = 0; i < 5; i++) h.ball(.09, w.hair, -.16 + i * .08, -.03 + (i % 2) * .05, .26, 1, 2); for (let i = 0; i < 3; i++) h.cap(.009, .14, w.hair, -.05 + i * .05, .34, .04, .5, 0, -.3 + i * .3); }
  head.add(toy(h.geo())); const c = document.createElement('canvas'); c.width = c.height = 512; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const fg = new THREE.PlaneGeometry(.92, .92, 12, 12), fp = fg.attributes.position; for (let i = 0; i < fp.count; i++) { const X = fp.getX(i), Y = fp.getY(i), r = 1 - (X / .304) ** 2 - ((Y + .025) / .3255) ** 2; fp.setZ(i, r > 0 ? .2852 * Math.sqrt(r) + .012 : -.02); }
  const face = new THREE.Mesh(fg, new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false })); face.position.set(0, .025, 0); face.rotation.y = Math.PI; head.add(face);
  const nose = new Kit(); nose.ball(who === 'dado' ? .062 : .05, w.skin, 0, -.03, -.3, [1, .9, .9], 2); head.add(toy(nose.geo()));
  if (who === 'dado') { const m = new Kit(); for (const s of [-1, 1]) { m.ball(.075, '#fbf8f0', s * .055, -.1, -.292, [1.25, .55, .5], 2); m.ball(.05, '#fbf8f0', s * .135, -.115, -.262, [1.3, .5, .6], 2); } head.add(toy(m.geo())); } else if (who === 'baby') { const m = new Kit(); for (const s of [-1, 1]) { m.add(new THREE.TorusGeometry(.092, .011, 6, 26), '#e0a92a', s * .128, .038, -.3, 0, s * .32, 0); m.cap(.008, .22, '#e0a92a', s * .262, .04, -.17, Math.PI/2, s * .28); } m.cap(.009, .05, '#e0a92a', 0, .042, -.312, 0, 0, Math.PI/2); head.add(new THREE.Mesh(m.geo(), TOON)); }
  head.position.set(0, 1.86, -.01); head.scale.setScalar(1.08); g.add(head);
  const bowl = makeBowl(true); bowl.group.scale.setScalar(.21); bowl.group.position.set(0, 1.0, -.6); bowl.group.visible = false; g.add(bowl.group);
  const set = (m, s = 0, b = false) => { drawFace(c.getContext('2d'), 512, who, m, s, null, b, true); t.needsUpdate = true; }; set('normal');
  return { g, head, bowl, face: set };
}
