// Twinlight Atlas — synthesised WebAudio sounds. No audio files, no network.
let ctx = null;
let muted = false;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = 'sine', gain = 0.16) {
  const ac = ensure(); if (!ac || muted) return;
  const t = ac.currentTime + at;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t); osc.stop(t + dur + 0.05);
}

export const sfx = {
  get muted() { return muted; },
  toggleMute() { muted = !muted; return muted; },
  unlock() { ensure(); },
  found(streak = 1) {
    const base = 660 + Math.min(5, streak - 1) * 60;
    tone(base, 0, 0.22, 'sine', 0.18);
    tone(base * 1.5, 0.07, 0.3, 'sine', 0.16);
    tone(base * 2, 0.14, 0.34, 'triangle', 0.1);
  },
  wrong() { tone(180, 0, 0.22, 'square', 0.06); tone(140, 0.05, 0.26, 'square', 0.05); },
  hint() { tone(1180, 0, 0.3, 'sine', 0.1); tone(1560, 0.1, 0.36, 'sine', 0.08); },
  click() { tone(520, 0, 0.08, 'triangle', 0.07); },
  complete() {
    [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.11, 0.42, 'triangle', 0.16));
    tone(1318, 0.46, 0.6, 'sine', 0.13);
  },
  timeup() { [392, 330, 262].forEach((f, i) => tone(f, i * 0.16, 0.34, 'triangle', 0.13)); },
};
