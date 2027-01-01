// Vehicles and riders modelled in Blender (see blender/ in the project). Each .glb holds named parts and named paints.
// On load every part is merged into one mesh, with its paint colour, shine and baked shading stored per vertex, so a jeepney costs one draw call.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

const MAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 1, envMapIntensity: 1, side: THREE.FrontSide });
MAT.onBeforeCompile = s => {
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 rm; varying vec2 vRM;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvRM = rm;\nvColor.rgb = color.rgb * color.rgb;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vRM;').replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vRM.x;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vRM.y;');
};
// where each moving part turns; same numbers as in the Blender scripts
const PIVOT = {
  scooter: { wheelF: [0, .28, -.74], wheelR: [0, .28, .6], steer: [0, .6, -.63] },
  bike: { wheelF: [0, .36, -.62], wheelR: [0, .36, .62], steer: [0, .84, -.47] },
  bigbike: { wheelF: [0, .31, -.8], wheelR: [0, .31, .66], steer: [0, .86, -.585] },
  trike: { wheelF: [-.5, .29, -.8], wheelR: [-.5, .29, .66], wheelS: [.86, .27, .35] },
  jeep: { wheelF: [0, .42, -1.95], wheelR: [0, .42, 1.75] }
};
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder), files = {}, parts = {}, ready = {};
export const loadModel = name => files[name] ??= loader.loadAsync(`./models/${name}.glb`).then(g => { g.scene.updateMatrixWorld(true); ready[name] = g.scene; }).catch(e => { delete files[name]; throw e; });
export const hasModel = name => !!ready[name];

function merge(root, tint, pivot) {
  let nv = 0, ni = 0; const list = [];
  root.traverse(o => { if (o.isMesh) { list.push(o); nv += o.geometry.attributes.position.count; ni += o.geometry.index.count; } });
  const P = new Float32Array(nv * 3), N = new Int8Array(nv * 3), C = new Uint8Array(nv * 3), R = new Uint8Array(nv * 2), I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni), v = new THREE.Vector3(), q = new THREE.Matrix3(), c = new THREE.Color(); let a = 0, b = 0;
  for (const o of list) { const g = o.geometry, p = g.attributes.position, n = g.attributes.normal, k = g.attributes.color, m = o.material, paint = tint?.[m.name]; paint ? c.set(paint) : c.copy(m.color); q.getNormalMatrix(o.matrixWorld);
    for (let i = 0; i < p.count; i++) { const j = a + i; v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); P[j * 3] = v.x - pivot[0]; P[j * 3 + 1] = v.y - pivot[1]; P[j * 3 + 2] = v.z - pivot[2]; v.fromBufferAttribute(n, i).applyMatrix3(q).normalize(); N[j * 3] = v.x * 127; N[j * 3 + 1] = v.y * 127; N[j * 3 + 2] = v.z * 127; const s = k ? k.getX(i) : 1;
      C[j * 3] = Math.sqrt(c.r * s) * 255; C[j * 3 + 1] = Math.sqrt(c.g * s) * 255; C[j * 3 + 2] = Math.sqrt(c.b * s) * 255; R[j * 2] = m.roughness * 255; R[j * 2 + 1] = m.metalness * 255; }
    const x = g.index; for (let i = 0; i < x.count; i++) I[b + i] = x.getX(i) + a; a += p.count; b += x.count; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3, true)); g.setAttribute('color', new THREE.BufferAttribute(C, 3, true)); g.setAttribute('rm', new THREE.BufferAttribute(R, 2, true)); g.setIndex(new THREE.BufferAttribute(I, 1)); g.computeBoundingSphere(); return g;
}
const cast = { v: true }; export const castVehicles = v => { cast.v = v; };
const mesh = g => { const m = new THREE.Mesh(g, MAT); m.castShadow = cast.v; m.receiveShadow = true; return m; };
// a street vehicle: one mesh per paint job, shared by every copy. Far away it swaps to a much lighter one.
const body = (name, tint, key) => parts[name + key] ??= merge(ready[name], tint, [0, 0, 0]);
export function traffic(name, tint, key) { const g = new THREE.Group(), a = mesh(body(name + '_lo', tint, key)), b = mesh(body(name + '_xs', tint, key)); b.visible = b.castShadow = false; g.add(a, b); g.userData.far = v => { if (b.visible !== v) { b.visible = v; a.visible = !v; } }; return g; }
// many people for a few draw calls: one instanced mesh per figure, with a lighter copy for anyone far away
function people(near, far, max, y) { const g = new THREE.Group(), d = new THREE.Object3D(), make = o => { const q = new THREE.InstancedMesh(parts['who' + near + o.name + o.parent.uuid] ??= merge(o, null, [0, 0, 0]), MAT, max); q.count = 0; q.frustumCulled = false; q.receiveShadow = true; q.userData.keep = true; g.add(q); return q; }, A = ready[near].children.map(make), B = ready[far]?.children.map(make) ?? A;
  g.userData.show = list => { for (const q of A) q.count = 0; for (const q of B) q.count = 0; for (const p of list) { const L = p.far ? B : A, q = L[p.k % L.length]; if (q.count >= max) continue; d.position.set(p.x, p.y ?? y, p.z); d.rotation.y = p.ry; d.scale.setScalar(p.h ?? 1); d.updateMatrix(); q.setMatrixAt(q.count++, d.matrix); } for (const q of g.children) { q.instanceMatrix.needsUpdate = true; q.visible = q.count > 0; } }; return g; }
export const crowd = (max = 40) => people('street', 'street_xs', max, .16);
export const dancers = max => people('tribe', 'tribe_xs', max, .02);
// a customer: body, head, eyes, lids, brows and one mouth per mood
export function figure(name) { const T = parts['fig' + name] ??= Object.fromEntries(ready[name].children.map(o => { const p = o.userData.pivot ?? [0, 0, 0]; return [o.name, { p, g: merge(o, null, p) }]; })), g = new THREE.Group(), head = new THREE.Group(), at = {}, hp = T.head.p;
  head.position.set(...hp); g.add(head); for (const n in T) { const q = mesh(T[n].g); at[n] = q; if (n === 'body') { g.add(q); continue; } q.position.set(T[n].p[0] - hp[0], T[n].p[1] - hp[1], T[n].p[2] - hp[2]); q.userData.y = q.position.y; head.add(q); if (n !== 'head') q.castShadow = false; } return { g, head, at }; }
// the player's vehicle: body plus turning wheels and handlebar
export function hero(name, tint) {
  const T = parts['hero' + name] ??= Object.fromEntries(ready[name].children.map(o => [o.name, merge(o, tint, PIVOT[name][o.name] ?? [0, 0, 0])])), g = new THREE.Group(), w = [], at = {};
  for (const n in T) { const m = mesh(T[n]), p = PIVOT[name][n]; if (p) m.position.set(...p); at[n] = m; if (n.startsWith('wheel')) w.push([m, p[1]]); }
  for (const n in at) if (n === 'wheelF' && at.steer) { at.wheelF.position.sub(at.steer.position); at.steer.add(at.wheelF); } else g.add(at[n]);
  return { g, spin(d) { for (const [m, r] of w) m.rotation.x = (m.rotation.x - d / r) % 6.2832; }, steer(a) { if (at.steer) at.steer.rotation.y = a; } };
}
