// audio.js — synthesised WebAudio blips only. No samples, no network,
// nothing that can block a load. Silent when AudioContext is unavailable.
let ctx = null;

function audio() {
  if (ctx) return ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  } catch { return null; }
  return ctx;
}

function blip(freq, dur, type, gain) {
  const ac = audio();
  if (!ac) return;
  try {
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.type = type || 'square';
    o.frequency.value = freq;
    g.gain.setValueAtTime(gain || 0.05, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
    o.connect(g).connect(ac.destination);
    o.start();
    o.stop(ac.currentTime + dur);
  } catch { /* sound is decoration, never a failure */ }
}

export const sfx = {
  flip() { blip(220, 0.06, 'square', 0.04); },
  bumper() { blip(660, 0.08, 'triangle', 0.06); },
  ramp() { blip(440, 0.18, 'sine', 0.06); blip(880, 0.18, 'sine', 0.04); },
  jackpot() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => blip(f, 0.22, 'sine', 0.07), i * 70)); },
  drain() { blip(140, 0.3, 'sawtooth', 0.05); },
};
