// Voice over. For each line the game tries, in order:
//   1. a real recording listed in RECORDED (best: ask a real tita and lolo)
//   2. a spoken voice provided by Claude, when the page offers it
//   3. the phone's or browser's own Filipino voice
//   4. the sing-song babble in sound.js
// To add a recording: put the file beside this one, e.g. voice/baby-3.mp3, and list it:
//   export const RECORDED = { 'baby-3': 'voice/baby-3.mp3' };
export const RECORDED = {};
import { babble, duck } from './sound.js';

const CAST = { // who sounds like what
  baby: { voice: 'airy', pitch: 1.3 }, dado: { voice: 'rounded', pitch: .7 }, boy: { voice: 'glassy', pitch: .9 }, rider: { voice: 'glassy', pitch: 1.05 }, caller: { voice: 'buttery', pitch: .95 }
};
let tts = null, muted = false, clip = null, busyTill = 0, rank = 0; const bad = new Set();
if (window.claude?.use) window.claude.use('tts').then(t => { tts = t; }).catch(() => {});
let local = null; const pickLocal = () => { const v = window.speechSynthesis?.getVoices?.() ?? []; local = ['fil', 'tl', 'ceb', 'id', 'ms', 'es'].map(l => v.find(x => x.lang.toLowerCase().replace('_', '-').split('-')[0] === l)).find(Boolean) ?? null; };
if (window.speechSynthesis) { pickLocal(); speechSynthesis.addEventListener?.('voiceschanged', pickLocal); }

export const muteVoice = v => { muted = v; if (v) hush(); };
export function hush() { rank = 0; busyTill = 0; try { tts?.stop(); } catch {} try { window.speechSynthesis?.cancel(); } catch {} if (clip) { clip.pause(); clip = null; } duck(false); }
// sweet 0..1: angrier customers speak slower, higher and softer. prio: a line never cuts off a more important one.
export function say(id, who, text, sweet = 0, prio = 1) {
  if (muted) return; const now = performance.now(); if (now < busyTill && prio < rank) return;
  const c = CAST[who], est = 700 + text.length * (62 + sweet * 26); rank = prio; busyTill = now + est; duck(true); const mine = busyTill, done = () => { if (busyTill === mine) { busyTill = 0; rank = 0; duck(false); } }; setTimeout(done, est + 600);
  if (RECORDED[id] && !bad.has(id)) { if (clip) clip.pause(); clip = new Audio(RECORDED[id]); clip.onended = done; clip.play().catch(() => { bad.add(id); speak(); }); return; }
  speak();
  function speak() { if (tts && !bad.has('tts')) { tts.speak(text, { voice: c.voice, rate: Math.max(.7, 1.08 - sweet * .3), language: 'fil' }).then(done, e => { if (e?.code === 'not_granted') bad.add('tts'); if (busyTill === mine && !['stopped', 'replaced', 'viewer_stopped', 'cancelled'].includes(e?.code)) device(); }); } else device(); }
  function device() { if (muted) return; if (!local) { babble(who, text, sweet); return; } speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text.replace('…', ', ')); u.voice = local; u.lang = local.lang; u.pitch = Math.min(2, c.pitch + sweet * .35); u.rate = 1.05 - sweet * .3; u.volume = 1 - sweet * .15; u.onend = done; speechSynthesis.speak(u); }
}
