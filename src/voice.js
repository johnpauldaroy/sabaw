// Voice over. Lines listed in RECORDED play the real recording. Every other line plays the sing-song babble in sound.js,
// so a robot voice never answers a real one. To add a recording: put an mp3 in /voice and add its name to the list.
export const RECORDED = new Set(['baby-1', 'baby-4', 'baby-5', 'baby-happy', 'baby-isa-pa', 'boy-3', 'economy', 'buho', 'pating', 'pating-ngani', 'six-seven', 'ang-sabaw', 'isa-pa', 'sala-balay', 'sabaw']);
import { babble, duck, clip, clipStop } from './sound.js';

let muted = false, busyTill = 0, rank = 0;
export const muteVoice = v => { muted = v; if (v) hush(); };
export function hush() { rank = 0; busyTill = 0; clipStop(); duck(false); }
// sweet 0..1: angrier customers speak slower, higher and softer. prio: a line never cuts off a more important one.
export function say(id, who, text, sweet = 0, prio = 1) {
  if (muted) return; const now = performance.now(), rec = RECORDED.has(id); if (now < busyTill && prio < rank) return;
  const est = rec ? 2600 : 700 + text.length * (62 + sweet * 26); rank = prio; busyTill = now + est; const mine = busyTill, done = () => { if (busyTill === mine) { busyTill = 0; rank = 0; duck(false); } }; setTimeout(done, est + 300); duck(true);
  clipStop(); if (!rec) return babble(who, text, sweet); clip(id, done).catch(() => { if (busyTill === mine) babble(who, text, sweet); });
}
