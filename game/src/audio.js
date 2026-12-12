// audio.js — WebAudio synth SFX + ember ambience, no audio files.
let ctx = null, muted = false, ambientNodes = null;
export function setMuted(m) { muted = m; if (m) stopAmbient(); }
export function isMuted() { return muted; }
function ac() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', vol = 0.16, slide = 0) {
  if (muted) return;
  try {
    const c = ac(), o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.value = freq;
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), c.currentTime + dur);
    g.gain.setValueAtTime(vol, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur);
    o.connect(g).connect(c.destination); o.start(); o.stop(c.currentTime + dur);
  } catch (e) { /* audio is decoration */ }
}
export const sfx = {
  play: () => tone(520, 0.12, 'triangle', 0.14, 260),
  hit: () => { tone(160, 0.16, 'sawtooth', 0.18, -90); tone(70, 0.2, 'sine', 0.22, -30); },
  block: () => tone(300, 0.14, 'square', 0.08, 60),
  burn: () => tone(880, 0.3, 'sawtooth', 0.06, -520),
  draw: () => tone(660, 0.07, 'triangle', 0.07, 180),
  gold: () => { tone(1180, 0.1, 'sine', 0.12); setTimeout(() => tone(1560, 0.14, 'sine', 0.12), 70); },
  hurt: () => tone(220, 0.22, 'sawtooth', 0.16, -120),
  win: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.34, 'triangle', 0.15), i * 130)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.4, 'triangle', 0.15), i * 170)),
  click: () => tone(740, 0.06, 'triangle', 0.08),
};
export function startAmbient() {
  if (muted || ambientNodes) return;
  try {
    const c = ac(), o = c.createOscillator(), g = c.createGain(), f = c.createBiquadFilter();
    o.type = 'sawtooth'; o.frequency.value = 55; f.type = 'lowpass'; f.frequency.value = 220;
    g.gain.value = 0.028; o.connect(f).connect(g).connect(c.destination); o.start();
    ambientNodes = { o, g };
  } catch (e) { /* decoration */ }
}
function stopAmbient() {
  if (ambientNodes) { try { ambientNodes.o.stop(); } catch (e) {} ambientNodes = null; }
}
