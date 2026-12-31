// Every sound is synthesised here. Swap babble() for recorded Hiligaynon voices when they are ready.
let A, out, eng, engG, slosh, sloshG, muted = false, noise, mus;
export function startAudio() {
  if (A) { A.resume(); return; } const X = window.AudioContext || window.webkitAudioContext; if (!X) return;
  A = new X(); out = A.createGain(); out.gain.value = muted ? 0 : .8; const c = A.createDynamicsCompressor(); out.connect(c); mus = A.createGain(); mus.connect(out); c.connect(A.destination);
  noise = A.createBuffer(1, A.sampleRate, A.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  eng = A.createOscillator(); eng.type = 'sawtooth'; const f = A.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 420; engG = A.createGain(); engG.gain.value = 0; eng.connect(f); f.connect(engG); engG.connect(out); eng.start();
  slosh = A.createBufferSource(); slosh.buffer = noise; slosh.loop = true; const g = A.createBiquadFilter(); g.type = 'bandpass'; g.frequency.value = 520; g.Q.value = 2.5; sloshG = A.createGain(); sloshG.gain.value = 0; slosh.connect(g); g.connect(sloshG); sloshG.connect(out); slosh.start();
}
export const mute = v => { muted = v; if (out) out.gain.setTargetAtTime(v ? 0 : .8, A.currentTime, .03); };
export const suspend = v => { if (A) v ? A.suspend() : A.resume(); };
const tone = (f0, f1, t, dur, type = 'sine', vol = .2) => { if (!A) return; const T = A.currentTime + t, o = A.createOscillator(), g = A.createGain(); o.type = type; o.frequency.setValueAtTime(f0, T); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), T + dur); g.gain.setValueAtTime(0, T); g.gain.linearRampToValueAtTime(vol, T + .012); g.gain.exponentialRampToValueAtTime(.001, T + dur); o.connect(g); g.connect(out); o.start(T); o.stop(T + dur + .02); };
const hiss = (t, dur, freq, vol, type = 'bandpass') => { if (!A) return; const T = A.currentTime + t, s = A.createBufferSource(), f = A.createBiquadFilter(), g = A.createGain(); s.buffer = noise; f.type = type; f.frequency.value = freq; g.gain.setValueAtTime(vol, T); g.gain.exponentialRampToValueAtTime(.001, T + dur); s.connect(f); f.connect(g); g.connect(out); s.start(T, Math.random() * .5); s.stop(T + dur + .02); };
export function drive(v, tilt, on) { if (!A) return; const T = A.currentTime; eng.frequency.setTargetAtTime(46 + v * 4.2 + Math.sin(T * 40) * 2, T, .06); engG.gain.setTargetAtTime(on ? .05 + v * .0016 : 0, T, .1); sloshG.gain.setTargetAtTime(on ? Math.min(.28, Math.max(0, tilt - .08) * .5) : 0, T, .05); }
export const fx = {
  horn() { tone(620, 610, 0, .16, 'square', .1); tone(780, 770, 0, .16, 'square', .08); tone(620, 610, .2, .22, 'square', .1); tone(780, 770, .2, .22, 'square', .08); },
  thunder() { hiss(0, 1.6, 180, .6, 'lowpass'); }, coin() { tone(988, 988, 0, .08, 'square', .09); tone(1319, 1319, .08, .3, 'square', .09); }, no() { tone(180, 150, 0, .18, 'square', .1); },
  splat() { hiss(0, .3, 700, .5, 'lowpass'); tone(260, 70, 0, .22, 'sine', .3); }, crash() { hiss(0, .5, 1400, .7); tone(140, 40, 0, .4, 'triangle', .5); tone(900, 300, .05, .3, 'square', .06); fx.splat(); },
  bump() { tone(120, 45, 0, .16, 'triangle', .5); hiss(0, .08, 300, .4, 'lowpass'); }, singit(n) { [0, 4, 7].forEach((s, i) => tone(520 * 2 ** ((s + n * 2) / 12), 540 * 2 ** ((s + n * 2) / 12), i * .055, .16, 'triangle', .22)); },
  bark() { tone(420, 180, 0, .12, 'sawtooth', .16); tone(460, 190, .2, .13, 'sawtooth', .16); }, brakes() { hiss(0, .45, 2600, .13); }, birds() { for (let i = 0; i < 16; i++) hiss(i * .05, .06, 1200 + Math.random() * 900, .3); },
  refill() { for (let i = 0; i < 6; i++) tone(300 + i * 70, 360 + i * 80, i * .07, .12, 'sine', .2); }, tick() { tone(1200, 1100, 0, .04, 'square', .05); },
  shark(k) { tone(62 - k * 3, 58 - k * 3, 0, .3, 'sawtooth', .34); tone(124 - k * 6, 116 - k * 6, 0, .25, 'triangle', .3); },
  win() { [0, 4, 7, 12, 7, 12, 16].forEach((s, i) => tone(392 * 2 ** (s / 12), 392 * 2 ** (s / 12), i * .11, .3, 'triangle', .26)); }, meh() { [0, -1].forEach((s, i) => tone(294 * 2 ** (s / 12), 290 * 2 ** (s / 12), i * .3, .32, 'triangle', .26)); }, sad() { [0, -1, -2, -3].forEach((s, i) => tone(294 * 2 ** (s / 12), (i === 3 ? 230 : 290) * 2 ** (s / 12), i * .32, i === 3 ? .9 : .32, 'sawtooth', .12)); }
};
// Angrier customers sound sweeter: higher, softer and more sing-song.
export function babble(who, text, sweet = 0) { const base = who === 'baby' ? 300 : who === 'boy' ? 190 : 135, n = Math.min(16, Math.ceil(text.length / 3.2)); for (let i = 0; i < n; i++) { const up = 1 + sweet * .55 + Math.sin(i * 1.3) * (.06 + sweet * .2) + (i === n - 1 ? .15 + sweet * .3 : 0); tone(base * up, base * up * (1.04 + sweet * .12), i * (.1 + sweet * .045), .09 + sweet * .07, sweet > .4 ? 'sine' : 'triangle', .2 - sweet * .06); } }
// ---- Music: original budots tracks in /music. Swap the files to change the songs. ----
// Each file repeats its first and last bar, so the loop points below never click.
const TRACKS = { fest: { url: './music/fest.mp3', bar: 240 / 132, bars: 16 }, ride: { url: './music/budots.mp3', bar: 240 / 140, bars: 36 }, menu: { url: './music/menu.mp3', bar: 240 / 128, bars: 16 } }, bufs = {};
let want = null, playing = null, node = null, musicVol = 1, dip = 1;
const setVol = (t = .1) => { if (mus) mus.gain.setTargetAtTime(musicVol * dip * .42, A.currentTime, t); };
export const duck = v => { dip = v === true ? .5 : v === false ? 1 : v; setVol(.08); };
export const musicOnOff = v => { musicVol = v ? 1 : 0; setVol(); };
export async function music(name) { want = name; if (!A) return; if (playing === name) return; if (node) { const n = node; n.g.gain.setTargetAtTime(0, A.currentTime, .12); setTimeout(() => { try { n.stop(); } catch {} }, 700); node = null; playing = null; } if (!name) return; const T = TRACKS[name];
  try { bufs[name] ??= fetch(T.url).then(r => r.arrayBuffer()).then(b => new Promise((ok, no) => A.decodeAudioData(b, ok, no))); const b = await bufs[name]; if (want !== name || playing === name) return; const n = A.createBufferSource(), g = A.createGain(); n.buffer = b; n.loop = true; n.loopStart = T.bar; n.loopEnd = T.bar * (T.bars + 1); n.connect(g); g.connect(mus); n.g = g; dip = 1; setVol(.02); n.start(A.currentTime + .03, T.bar); node = n; playing = name; n.t0 = A.currentTime + .03; n.bpm = 240 / T.bar; } catch { delete bufs[name]; } }
export const tempo = v => { if (node) node.playbackRate.setTargetAtTime(v, A.currentTime, .4); };

// quarter notes since the track started, so dancers and soup move with the drums
export const beat = clock => node?.t0 && playing === 'fest' && A.state === 'running' ? Math.max(0, A.currentTime - node.t0) * node.bpm / 60 : clock * 2.2;
// recorded lines, played through the same mixer: phones block a plain <audio> tag that no tap started
const lines = {}; let cur = null; const line = id => lines[id] ??= fetch(`./voice/${id}.mp3`).then(r => { if (!r.ok) throw new Error('voice'); return r.arrayBuffer(); }).then(b => new Promise((ok, no) => A.decodeAudioData(b, ok, no))).catch(e => { delete lines[id]; throw e; });
export const preload = ids => { if (A) for (const id of ids) line(id).catch(() => {}); };
export const clipStop = () => { if (cur) { const c = cur; cur = null; try { c.stop(); } catch {} } };
export async function clip(id, done) { if (!A) throw new Error('no audio'); const mine = {}; cur = { stop() {} }; const slot = cur, t = A.currentTime, b = await line(id); if (cur !== slot) return; if (A.currentTime - t > 1.5) { cur = null; return done?.(); } const s = A.createBufferSource(), g = A.createGain(); s.buffer = b; g.gain.value = 1.25; s.connect(g); g.connect(out); s.onended = () => { if (cur === s) { cur = null; done?.(); } }; cur = s; s.start(); }
